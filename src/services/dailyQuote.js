import AsyncStorage from "@react-native-async-storage/async-storage";

const CACHE_KEY = "@sigboy/daily-quote-v1";
const LOCAL_QUOTES = [
  "No hace falta tener todo resuelto para dar el próximo paso.",
  "Lo que hacés con constancia vale más que lo que esperás hacer perfecto.",
  "Hoy también cuenta, aunque avances de a poco.",
  "Podés volver a empezar las veces que necesites.",
  "Un día difícil no define todo lo que sos capaz de hacer.",
  "La paciencia también es una forma de seguir adelante.",
  "Tu ritmo está bien: seguí construyendo desde ahí.",
  "A veces avanzar es descansar y volver con más calma.",
  "Cada pequeño intento abre una posibilidad nueva.",
  "No tenés que compararte para reconocer tu propio crecimiento.",
  "Lo importante no es correr, sino no dejar de elegir tu camino.",
  "Hacé espacio para lo que te hace bien.",
  "Un paso sincero puede cambiar el tono de todo el día.",
  "Equivocarte también puede mostrarte por dónde seguir.",
  "La calma que buscás también puede empezar en una decisión pequeña.",
  "Date crédito por todo lo que ya atravesaste.",
  "No necesitás sentirte listo para comenzar algo bueno.",
  "Hoy podés elegir una cosa y hacerla con intención.",
  "Lo simple también puede ser profundamente valioso.",
  "Seguir cuidándote es una manera de avanzar.",
  "Tu historia todavía tiene lugar para algo lindo.",
];
const BIBLE_VERSES = [
  {
    text: "Todo lo puedo en Cristo que me fortalece.",
    reference: "Filipenses 4:13",
  },
  {
    text: "Esfuérzate y sé valiente; no temas ni desmayes.",
    reference: "Josué 1:9",
  },
  {
    text: "Jehová es mi pastor; nada me faltará.",
    reference: "Salmo 23:1",
  },
  {
    text: "Dios es nuestro amparo y fortaleza, nuestro pronto auxilio.",
    reference: "Salmo 46:1",
  },
  {
    text: "Fíate de Jehová de todo tu corazón.",
    reference: "Proverbios 3:5",
  },
  {
    text: "Encomienda a Jehová tu camino, y espera en él.",
    reference: "Salmo 37:5",
  },
  {
    text: "Los que esperan a Jehová tendrán nuevas fuerzas.",
    reference: "Isaías 40:31",
  },
  {
    text: "Venid a mí todos los que estáis trabajados y cargados.",
    reference: "Mateo 11:28",
  },
  {
    text: "Echando toda vuestra solicitud en él, porque él tiene cuidado de vosotros.",
    reference: "1 Pedro 5:7",
  },
  {
    text: "Mi socorro viene de Jehová, que hizo los cielos y la tierra.",
    reference: "Salmo 121:2",
  },
];

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function localQuoteFor(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const dayOfYear = Math.floor(
    (new Date(year, month - 1, day) - new Date(year, 0, 0)) / 86400000,
  );
  return LOCAL_QUOTES[(dayOfYear - 1) % LOCAL_QUOTES.length];
}

function bibleVerseFor(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  const dayOfYear = Math.floor(
    (new Date(year, month - 1, day) - new Date(year, 0, 0)) / 86400000,
  );
  return {
    ...BIBLE_VERSES[(dayOfYear - 1) % BIBLE_VERSES.length],
    version: "Reina-Valera 1909",
  };
}

async function readCache() {
  try {
    const value = await AsyncStorage.getItem(CACHE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

export async function getDailyQuote({ retry = false } = {}) {
  const date = localDateKey();
  const verse = bibleVerseFor(date);
  const cached = await readCache();
  if (!retry && cached?.date === date && cached.source === "gemini") {
    const result = { ...cached, verse };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(result)).catch(
      () => {},
    );
    return result;
  }

  const baseUrl = process.env.EXPO_PUBLIC_DAILY_QUOTE_API_URL?.trim();
  if (baseUrl) {
    try {
      const response = await fetch(
        `${baseUrl.replace(/\/$/, "")}/api/daily-quote?date=${date}`,
      );
      const payload = await response.json();
      if (
        response.ok &&
        typeof payload.quote === "string" &&
        payload.quote.trim()
      ) {
        const result = {
          date,
          text: payload.quote.trim(),
          source: "gemini",
          verse,
        };
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(result));
        return result;
      }
    } catch {
      // Keep the daily page useful when the phone has no network connection.
    }
  }

  if (!retry && cached?.date === date) {
    const result = { ...cached, verse };
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(result)).catch(
      () => {},
    );
    return result;
  }

  const result = {
    date,
    text: localQuoteFor(date),
    source: "offline",
    verse,
  };
  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(result)).catch(() => {});
  return result;
}
