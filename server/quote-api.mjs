import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map();
const requestTimes = new Map();
const RATE_LIMIT = 8;
const RATE_WINDOW_MS = 60 * 60 * 1000;

async function loadLocalSecrets() {
  try {
    const contents = await readFile(path.join(here, ".env"), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
      }
    }
  } catch {
    // Environment variables can be supplied by the hosting provider instead.
  }
}

function respond(response, status, payload) {
  response.writeHead(status, {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(payload));
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

async function generateQuote(date) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("AI_NOT_CONFIGURED");

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Escribí una sola frase original, breve y alentadora en español rioplatense para el día ${date}, inspirada en esperanza, perseverancia y confianza. Máximo 18 palabras. No la presentes como cita bíblica ni inventes referencias. Sin explicación ni hashtags.`,
                },
              ],
            },
          ],
          generationConfig: { temperature: 0.9, maxOutputTokens: 60 },
        }),
        signal: controller.signal,
      },
    );
    if (!response.ok) throw new Error(`GEMINI_${response.status}`);
    const payload = await response.json();
    const quote = payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join(" ")
      .trim()
      .replace(/^['"“”]+|['"“”]+$/g, "");
    if (!quote) throw new Error("EMPTY_RESPONSE");
    return quote.slice(0, 220);
  } finally {
    clearTimeout(timeout);
  }
}

await loadLocalSecrets();

const server = createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return response.end();
  }
  const url = new URL(request.url || "/", "http://localhost");
  if (request.method !== "GET" || url.pathname !== "/api/daily-quote") {
    return respond(response, 404, { error: "No encontrado." });
  }

  const date = url.searchParams.get("date");
  if (!validDate(date)) {
    return respond(response, 400, { error: "La fecha no es válida." });
  }
  if (cache.has(date)) return respond(response, 200, cache.get(date));

  const now = Date.now();
  const ip = request.socket.remoteAddress || "unknown";
  const recent = (requestTimes.get(ip) || []).filter(
    (time) => now - time < RATE_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT) {
    return respond(response, 429, { error: "Probá de nuevo más tarde." });
  }
  recent.push(now);
  requestTimes.set(ip, recent);

  try {
    const payload = { date, quote: await generateQuote(date) };
    cache.set(date, payload);
    return respond(response, 200, payload);
  } catch (error) {
    const status = error.message === "AI_NOT_CONFIGURED" ? 503 : 502;
    return respond(status, {
      error:
        status === 503
          ? "La conexión segura con la IA todavía no está configurada."
          : "No se pudo generar la frase. Intentá más tarde.",
    });
  }
});

const port = Number(process.env.PORT || 8787);
server.listen(port, "0.0.0.0", () => {
  console.log(`Sigboy daily-quote API escuchando en el puerto ${port}.`);
});
