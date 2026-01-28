import { getPracticeSessionsForSubject } from "./storage";

/**
 * GEDwise v1 readiness
 * - No accounts
 * - No backend
 * - Readiness is derived from local practice history only
 *
 * v1 logic:
 * - If no sessions: 0%
 * - Otherwise: weighted accuracy from recent sessions (recency bias)
 */

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function toNumber(x, fallback = 0) {
  const n = Number(x);
  return Number.isFinite(n) ? n : fallback;
}

export async function computeReadinessPercent(subject) {
  const sessions = await getPracticeSessionsForSubject(subject);
  if (!Array.isArray(sessions) || sessions.length === 0) return 0;

  // storage.js keeps newest first; take last 10
  const recent = sessions.slice(0, 10);

  let weightedCorrect = 0;
  let weightedTotal = 0;

  for (let i = 0; i < recent.length; i++) {
    const s = recent[i] || {};
    const correct = toNumber(s.correctCount, 0);
    const total = toNumber(s.totalCount, 0);
    if (total <= 0) continue;

    // weights: 1.0, 0.9, 0.8 ... (min 0.1)
    const weight = clamp(1 - i * 0.1, 0.1, 1);
    weightedCorrect += correct * weight;
    weightedTotal += total * weight;
  }

  if (weightedTotal <= 0) return 0;
  const pct = Math.round((weightedCorrect / weightedTotal) * 100);
  return clamp(pct, 0, 100);
}
