import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimits } from "./rate-limit";

describe("rate-limit fenêtre glissante", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("autorise jusqu'à la limite puis bloque avec Retry-After", () => {
    const base = 1_000_000;
    for (let i = 0; i < 3; i++) {
      const res = checkRateLimit("api:key1", { limit: 3, windowMs: 60_000, now: base + i * 100 });
      expect(res.allowed).toBe(true);
    }

    const blocked = checkRateLimit("api:key1", { limit: 3, windowMs: 60_000, now: base + 500 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(59);

    // Une fois la fenêtre expirée, les requêtes passent de nouveau
    const after = checkRateLimit("api:key1", { limit: 3, windowMs: 60_000, now: base + 61_000 });
    expect(after.allowed).toBe(true);
  });

  it("isole les clés de clients différents", () => {
    const base = 2_000_000;
    checkRateLimit("api:a", { limit: 1, windowMs: 60_000, now: base });
    expect(checkRateLimit("api:a", { limit: 1, windowMs: 60_000, now: base + 10 }).allowed).toBe(false);
    expect(checkRateLimit("api:b", { limit: 1, windowMs: 60_000, now: base + 10 }).allowed).toBe(true);
  });
});
