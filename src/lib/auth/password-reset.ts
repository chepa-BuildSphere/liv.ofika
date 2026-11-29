import { and, eq, isNull } from "drizzle-orm";
import { companies, sessions, userAccessTokens, users } from "@/db/schema";
import { logEvent, type Executor } from "@/lib/audit";
import { hashSecret, hashToken, randomToken } from "@/lib/security";
import { MIN_PASSWORD_LENGTH } from "./activation";
import { isLocked, recordFailure } from "./login-throttle";
import { normalizeEmail } from "./platform-admin";

// Mot de passe oublié (utilisateurs entreprise).
//   1. La personne donne son e-mail : si un compte actif existe, un lien à usage
//      unique (1 h) est créé ; les liens précédents non utilisés sont révoqués.
//      La réponse affichée est TOUJOURS la même (on ne révèle pas qui a un compte).
//   2. Le lien permet de choisir un nouveau mot de passe ; toutes les sessions
//      ouvertes de l'utilisateur sont alors fermées.

export const PASSWORD_RESET_TTL_MS = 60 * 60_000;

export type ResetRequest = { token: string; expiresAt: Date; user: { name: string; email: string } } | null;

/**
 * Crée un lien de réinitialisation si l'e-mail correspond à un compte actif et déjà activé.
 * Retourne null sinon (ou si trop de demandes) : l'appelant affiche le même message dans tous les cas.
 */
export async function requestPasswordReset(
  db: Executor,
  emailInput: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): Promise<ResetRequest> {
  const email = normalizeEmail(emailInput);
  if (!email || !email.includes("@")) return null;

  // Anti-abus : 5 demandes max par e-mail et par IP sur 15 min (frein en mémoire).
  const keys = [`pwd-reset:email:${email}`, ...(meta.ip ? [`pwd-reset:ip:${meta.ip}`] : [])];
  if (keys.some((k) => isLocked(k))) return null;
  keys.forEach((k) => recordFailure(k));

  return db.transaction(async (tx) => {
    const [user] = await tx
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        companyId: users.companyId,
        isActive: users.isActive,
        activatedAt: users.activatedAt,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .for("update");
    // Compte pas encore activé : il doit utiliser son lien d'activation, pas ce parcours.
    if (!user || !user.isActive || !user.activatedAt || !user.passwordHash) return null;

    const now = new Date();
    await tx
      .update(userAccessTokens)
      .set({ revokedAt: now })
      .where(
        and(
          eq(userAccessTokens.userId, user.id),
          eq(userAccessTokens.purpose, "PASSWORD_RESET"),
          isNull(userAccessTokens.usedAt),
          isNull(userAccessTokens.revokedAt),
        ),
      );

    const token = randomToken(32);
    const expiresAt = new Date(now.getTime() + PASSWORD_RESET_TTL_MS);
    await tx.insert(userAccessTokens).values({
      userId: user.id,
      purpose: "PASSWORD_RESET",
      tokenHash: hashToken(token),
      expiresAt,
    });
    await logEvent(tx, {
      companyId: user.companyId,
      eventType: "PASSWORD_RESET_REQUESTED",
      actorType: "USER",
      actorId: user.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    return { token, expiresAt, user: { name: user.name, email: user.email } };
  });
}

export type ResetProblem = "INVALID" | "EXPIRED" | "USED";

async function lookup(db: Executor, token: string, forUpdate: boolean) {
  if (!token) return { ok: false as const, problem: "INVALID" as ResetProblem };
  const query = db
    .select({
      tokenId: userAccessTokens.id,
      expiresAt: userAccessTokens.expiresAt,
      usedAt: userAccessTokens.usedAt,
      revokedAt: userAccessTokens.revokedAt,
      userId: users.id,
      name: users.name,
      email: users.email,
      companyId: users.companyId,
      isActive: users.isActive,
      companyName: companies.name,
    })
    .from(userAccessTokens)
    .innerJoin(users, eq(users.id, userAccessTokens.userId))
    .innerJoin(companies, eq(companies.id, users.companyId))
    .where(and(eq(userAccessTokens.tokenHash, hashToken(token)), eq(userAccessTokens.purpose, "PASSWORD_RESET")))
    .limit(1);
  const [row] = forUpdate ? await query.for("update", { of: userAccessTokens }) : await query;

  if (!row || row.revokedAt || !row.isActive) return { ok: false as const, problem: "INVALID" as ResetProblem };
  if (row.usedAt) return { ok: false as const, problem: "USED" as ResetProblem };
  if (row.expiresAt <= new Date()) return { ok: false as const, problem: "EXPIRED" as ResetProblem };
  return { ok: true as const, row };
}

/** Pour afficher la page du lien (prénom, entreprise), sans rien modifier. */
export async function findPasswordReset(db: Executor, token: string) {
  const r = await lookup(db, token, false);
  return r.ok
    ? { ok: true as const, user: { name: r.row.name, email: r.row.email }, companyName: r.row.companyName }
    : r;
}

export type ResetResult =
  | { ok: true; email: string; closedSessions: number }
  | { ok: false; problem: ResetProblem | "WEAK_PASSWORD" | "MISMATCH" };

export async function resetPassword(
  db: Executor,
  token: string,
  password: string,
  confirmation: string,
  meta: { ip?: string | null; userAgent?: string | null } = {},
): Promise<ResetResult> {
  if (password.length < MIN_PASSWORD_LENGTH) return { ok: false, problem: "WEAK_PASSWORD" };
  if (password !== confirmation) return { ok: false, problem: "MISMATCH" };

  return db.transaction(async (tx) => {
    // FOR UPDATE : deux envois simultanés du même lien → un seul passe
    const found = await lookup(tx, token, true);
    if (!found.ok) return found;
    const { row } = found;

    const now = new Date();
    await tx.update(users).set({ passwordHash: await hashSecret(password) }).where(eq(users.id, row.userId));
    await tx.update(userAccessTokens).set({ usedAt: now }).where(eq(userAccessTokens.id, row.tokenId));
    const closed = await tx
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(eq(sessions.userId, row.userId), isNull(sessions.revokedAt)))
      .returning({ id: sessions.id });

    await logEvent(tx, {
      companyId: row.companyId,
      eventType: "PASSWORD_RESET_COMPLETED",
      actorType: "USER",
      actorId: row.userId,
      payload: { closedSessions: closed.length },
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
    return { ok: true, email: row.email, closedSessions: closed.length };
  });
}
