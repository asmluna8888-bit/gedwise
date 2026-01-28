import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * GEDwise v1 — Local Storage
 * No accounts, no backend.
 * Stores practice sessions per subject.
 */

const keyForSubject = (subject) =>
  `practiceSessions:${String(subject || "").toLowerCase()}`;

async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function addPracticeSession(subject, session) {
  const key = keyForSubject(subject);
  const list = await readJson(key, []);

  const now = new Date().toISOString();
  const safeSession = {
    id:
      session?.id ||
      `ps_${Date.now()}_${Math.random().toString(16).slice(2)}`,
    createdAt: session?.createdAt || now,
    ...session,
  };

  const next = [safeSession, ...list];
  const capped = next.slice(0, 200);

  await writeJson(key, capped);
  return safeSession;
}

export async function getPracticeSessionsForSubject(subject) {
  const key = keyForSubject(subject);
  return await readJson(key, []);
}

export async function clearPracticeSessionsForSubject(subject) {
  const key = keyForSubject(subject);
  await AsyncStorage.removeItem(key);
}
