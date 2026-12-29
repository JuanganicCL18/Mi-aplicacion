import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { randomBytes, randomInt, timingSafeEqual } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.SIGBOY_BRIDGE_PORT || 19420);
const pin = String(randomInt(100000, 1000000));
let token = randomBytes(32).toString('hex');
let paired = false;
const pairingFailures = new Map();
const tokenDirectory = join(process.env.LOCALAPPDATA || here, 'SigboyBridge');
const tokenPath = join(tokenDirectory, 'device-token.txt');
await mkdir(tokenDirectory, { recursive: true });
try {
  token = (await readFile(tokenPath, 'utf8')).trim();
  if (token.length < 32) throw new Error('Token guardado inválido');
  paired = true;
} catch {
  await writeFile(tokenPath, token, { encoding: 'utf8', flag: 'wx' }).catch(async () => {
    token = (await readFile(tokenPath, 'utf8')).trim();
    paired = token.length >= 32;
  });
}
const mouse = spawn('powershell.exe', ['-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', join(here, 'mouse-worker.ps1')], { stdio: ['pipe', 'ignore', 'pipe'], windowsHide: true });
mouse.stderr.on('data', (chunk) => console.error('[mouse worker]', chunk.toString().trim()));
mouse.on('error', (error) => console.error('No se pudo iniciar el control del mouse:', error.message));

const addresses = Object.values(networkInterfaces()).flat().filter((item) => item && item.family === 'IPv4' && !item.internal).map((item) => item.address);
const page = (await readFile(join(here, 'index.html'), 'utf8')).replaceAll('__PIN__', pin).replaceAll('__IPS__', addresses.map((address) => `<li><code>http://${address}:${port}</code></li>`).join('') || '<li>Conectá la PC a Wi-Fi y reiniciá Bridge.</li>');

function send(res, status, data, contentType = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': contentType, 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Cache-Control': 'no-store' });
  res.end(typeof data === 'string' ? data : JSON.stringify(data));
}
async function body(req) {
  let value = '';
  for await (const chunk of req) { value += chunk; if (value.length > 2048) throw new Error('Solicitud demasiado grande'); }
  return value ? JSON.parse(value) : {};
}
function authorized(req) {
  const candidate = Buffer.from((req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
  const expected = Buffer.from(token);
  return paired && candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
function clientAddress(req) {
  return (req.socket.remoteAddress || '').replace(/^::ffff:/, '');
}
function isLocalRequest(req) {
  const address = clientAddress(req);
  return address === '127.0.0.1' || address === '::1';
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, '');
  const path = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
  try {
    if (req.method === 'GET' && path === '/') {
      if (!isLocalRequest(req)) return send(res, 403, { error: 'Abrí la pantalla de Bridge desde la PC.' });
      return send(res, 200, page, 'text/html; charset=utf-8');
    }
    if (req.method === 'GET' && path === '/api/info') return send(res, 200, { name: 'Sigboy Bridge', version: 1, connected: paired });
    if (req.method === 'POST' && path === '/api/pair') {
      const address = clientAddress(req);
      const record = pairingFailures.get(address);
      if (record && record.until > Date.now()) return send(res, 429, { error: 'Hubo varios intentos. Esperá unos minutos antes de probar de nuevo.' });
      const data = await body(req);
      if (String(data.pin || '').trim() !== pin) {
        const failures = (record?.count || 0) + 1;
        pairingFailures.set(address, { count: failures, until: failures >= 5 ? Date.now() + 5 * 60 * 1000 : 0 });
        return send(res, 401, { error: 'Ese código no coincide. Revisalo en Sigboy Bridge, en la PC.' });
      }
      pairingFailures.delete(address);
      paired = true;
      return send(res, 200, { token, name: 'Esta PC' });
    }
    if (req.method === 'POST' && path === '/api/status') {
      if (!authorized(req)) return send(res, 401, { error: 'Volvé a vincular Sigboy con esta PC.' });
      return send(res, 200, { connected: true });
    }
    if (req.method === 'POST' && path.startsWith('/api/')) {
      if (!authorized(req)) return send(res, 401, { error: 'La sesión venció. Vinculá de nuevo la PC.' });
      const data = await body(req);
      if (path === '/api/move') {
        const dx = Math.round(Number(data.dx)); const dy = Math.round(Number(data.dy));
        if (!Number.isFinite(dx) || !Number.isFinite(dy)) return send(res, 400, { error: 'Movimiento inválido.' });
        mouse.stdin.write(`move|${Math.max(-250, Math.min(250, dx))}|${Math.max(-250, Math.min(250, dy))}\n`);
      } else if (path === '/api/click') {
        mouse.stdin.write(`click|${data.button === 'right' ? 'right' : 'left'}\n`);
      } else if (path === '/api/scroll') {
        const amount = Math.round(Number(data.amount));
        if (!Number.isFinite(amount)) return send(res, 400, { error: 'Desplazamiento inválido.' });
        mouse.stdin.write(`scroll|${Math.max(-1200, Math.min(1200, amount))}\n`);
      } else return send(res, 404, { error: 'Acción desconocida.' });
      return send(res, 200, { ok: true });
    }
    return send(res, 404, { error: 'No se encontró esa dirección.' });
  } catch (error) {
    return send(res, 400, { error: error.message || 'Solicitud inválida.' });
  }
});

server.on('error', (error) => { console.error(`No se pudo iniciar Sigboy Bridge en el puerto ${port}: ${error.message}`); process.exitCode = 1; });
server.listen(port, '0.0.0.0', () => console.log(`Sigboy Bridge activo en http://localhost:${port}`));
function shutdown() { server.close(); if (mouse.stdin.writable) mouse.stdin.end(); mouse.kill(); }
process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
