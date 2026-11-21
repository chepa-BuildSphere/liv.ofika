import { metric } from "@vercel/functions";

/**
 * Émet une métrique applicative Vercel Custom Metrics (synchrone, sans await).
 * Respecte une faible cardinalité sur les tags (aucun ID, e-mail, téléphone ou URL brute).
 */
export function emitMetric(
  name: string,
  value: number,
  tags?: Record<string, string>,
): void {
  if (!name || name.startsWith("vercel.") || !Number.isFinite(value)) {
    return;
  }

  try {
    metric(name, value, tags);
  } catch {
    // No-op hors runtime Vercel si le collecteur est indisponible
  }
}

/**
 * Mesure et émet la durée écoulée en millisecondes depuis `startedAt = performance.now()`.
 */
export function emitDurationMs(
  name: string,
  startedAt: number,
  tags?: Record<string, string>,
): void {
  const duration = Math.max(0, Math.round((performance.now() - startedAt) * 100) / 100);
  emitMetric(name, duration, tags);
}
