// Mot de passe oublié (utilisateurs entreprise) sur la base réelle, chaque test annulé (rollback).
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { db, pool } from "@/db";
import { auditEvents, userAccessTokens } from "@/db/schema";
import type { Executor } from "@/lib/audit";
import { createCompanyWithAdmin } from "@/lib/companies/create-company";
import { hashToken } from "@/lib/security";
import { activateAccount } from "./activation";
import { getCompanyUserBySession, loginCompanyUser } from "./company-user";
import { resetThrottle } from "./login-throttle";
import { findPasswordReset, requestPasswordReset, resetPassword } from "./password-reset";
import { createPlatformAdmin } from "./platform-admin";

class Rollback extends Error {}
async function inRolledBackTx(fn: (tx: Executor) => Promise<void>) {
  await db
    .transaction(async (tx) => {
      await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

const uid = () => crypto.randomUUID();
const OLD = "ancien-mot-de-passe";
const NEW = "nouveau-mot-de-passe";
const meta = { ip: "203.0.113.40", userAgent: "Chrome" };

async function activeUser(tx: Executor) {
  const pa = await createPlatformAdmin(tx, { email: `pa.${uid()}@ofika.test`, name: "PA", password: "mot-de-passe-plateforme" });
  const email = `Awa.${uid()}@Ex.ci`;
  const c = await createCompanyWithAdmin(tx, { companyName: "Boutique Reset", adminName: "Awa", adminEmail: email }, pa.id);
  if (!c.ok) throw new Error("création");
  await activateAccount(tx, c.activationToken, OLD, OLD);
  return { email: email.toLowerCase(), activationToken: c.activationToken };
}

beforeAll(() => {
  if (process.env.NEON_BRANCH === "production") throw new Error("Tests base interdits sur production");
});
beforeEach(() => resetThrottle());
afterAll(async () => {
  await pool.end();
});

describe("mot de passe oublié (base réelle)", () => {
  it("parcours complet : demande, lien, nouveau mot de passe, sessions fermées", async () => {
    await inRolledBackTx(async (tx) => {
      const { email } = await activeUser(tx);
      const session = await loginCompanyUser(tx, email, OLD);
      expect(session.ok).toBe(true);
      if (!session.ok) return;

      // L'e-mail est reconnu même écrit autrement (majuscules, espaces)
      const req = await requestPasswordReset(tx, `  ${email.toUpperCase()} `, meta);
      expect(req).not.toBeNull();
      if (!req) return;
      const minutes = (req.expiresAt.getTime() - Date.now()) / 60_000;
      expect(minutes).toBeGreaterThan(59);
      expect(minutes).toBeLessThanOrEqual(60);
      expect(await findPasswordReset(tx, req.token)).toMatchObject({ ok: true, companyName: "Boutique Reset" });

      expect(await resetPassword(tx, req.token, "court", "court", meta)).toEqual({ ok: false, problem: "WEAK_PASSWORD" });
      expect(await resetPassword(tx, req.token, NEW, `${NEW}x`, meta)).toEqual({ ok: false, problem: "MISMATCH" });

      const done = await resetPassword(tx, req.token, NEW, NEW, meta);
      expect(done).toEqual({ ok: true, email, closedSessions: 1 });

      // Session ouverte fermée, ancien mot de passe refusé, nouveau accepté
      expect(await getCompanyUserBySession(tx, session.token)).toBeNull();
      expect((await loginCompanyUser(tx, email, OLD)).ok).toBe(false);
      expect((await loginCompanyUser(tx, email, NEW)).ok).toBe(true);

      // Lien à usage unique
      expect(await resetPassword(tx, req.token, "encore-un-autre-mdp", "encore-un-autre-mdp", meta)).toEqual({ ok: false, problem: "USED" });

      const events = await tx
        .select({ type: auditEvents.eventType })
        .from(auditEvents)
        .where(eq(auditEvents.ip, meta.ip));
      expect(events.map((e) => e.type)).toEqual(expect.arrayContaining(["PASSWORD_RESET_REQUESTED", "PASSWORD_RESET_COMPLETED"]));
    });
  });

  it("ne crée rien pour un e-mail inconnu ou un compte pas encore activé", async () => {
    await inRolledBackTx(async (tx) => {
      expect(await requestPasswordReset(tx, `inconnu.${uid()}@ex.ci`, meta)).toBeNull();

      const pa = await createPlatformAdmin(tx, { email: `pa.${uid()}@ofika.test`, name: "PA", password: "mot-de-passe-plateforme" });
      const email = `pending.${uid()}@ex.ci`;
      const c = await createCompanyWithAdmin(tx, { companyName: "Pas activée", adminName: "Kofi", adminEmail: email }, pa.id);
      if (!c.ok) throw new Error("création");
      expect(await requestPasswordReset(tx, email, meta)).toBeNull();
    });
  });

  it("un nouveau lien remplace l'ancien ; un lien expiré est refusé", async () => {
    await inRolledBackTx(async (tx) => {
      const { email } = await activeUser(tx);
      const first = await requestPasswordReset(tx, email, meta);
      const second = await requestPasswordReset(tx, email, meta);
      if (!first || !second) throw new Error("lien");
      expect(await findPasswordReset(tx, first.token)).toEqual({ ok: false, problem: "INVALID" });

      await tx
        .update(userAccessTokens)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(userAccessTokens.tokenHash, hashToken(second.token)));
      expect(await resetPassword(tx, second.token, NEW, NEW, meta)).toEqual({ ok: false, problem: "EXPIRED" });
    });
  });

  it("limite les demandes : 5 par e-mail sur 15 minutes", async () => {
    await inRolledBackTx(async (tx) => {
      const { email } = await activeUser(tx);
      for (let i = 0; i < 5; i++) expect(await requestPasswordReset(tx, email, { ip: null })).not.toBeNull();
      expect(await requestPasswordReset(tx, email, { ip: null })).toBeNull();
    });
  });
});
