import { and, desc, eq, inArray, isNotNull, isNull, ne } from "drizzle-orm";
import { companies, sessions, userAccessTokens, userRoles, users } from "@/db/schema";
import { logEvent, type Executor } from "@/lib/audit";
import { issueActivationToken, type IssuedBy } from "@/lib/auth/activation";
import type { CompanyUserIdentity, UserRole } from "@/lib/auth/company-user";
import { can, platformAdminActor, userActor, type Actor } from "@/lib/auth/permissions";
import { normalizeEmail, type AdminIdentity } from "@/lib/auth/platform-admin";
import { COURIER_PHONE_MESSAGE, isCourierPhone } from "@/lib/auth/role-separation";
import { tenantScope } from "@/lib/tenant/scope";
import { EMAIL_RE, PHONE_HINT, PHONE_RE } from "@/lib/validation";

// Gestion de l'équipe d'une entreprise (mvp.md §4.2, « Gérer les utilisateurs de l'entreprise ») :
//   - par l'admin de l'entreprise, pour SA seule entreprise ;
//   - par l'admin plateforme (super admin), pour n'importe quelle entreprise, depuis le back-office.
// Règles communes : rôles cumulables (admin, gestionnaire, responsable retours) ; au moins un admin
// actif par entreprise ; on ne modifie pas son propre accès ; un livreur ne reçoit jamais de rôle.
// Une cible d'une autre entreprise est traitée comme introuvable (on ne révèle pas qu'elle existe).

export const ROLES: readonly UserRole[] = ["COMPANY_ADMIN", "MANAGER", "RETURNS_OFFICER"];

export type TeamErrorCode = "FORBIDDEN" | "NOT_FOUND" | "LAST_ADMIN" | "SELF" | "INVALID" | "ALREADY_ACTIVE";

export class TeamError extends Error {
  constructor(
    readonly code: TeamErrorCode,
    message: string,
    readonly fields?: Partial<Record<"name" | "email" | "phone" | "roles", string>>,
  ) {
    super(message);
    this.name = "TeamError";
  }
}

/** Qui gère l'équipe : un utilisateur de l'entreprise, ou le super admin pour une entreprise donnée. */
export type TeamManager = CompanyUserIdentity | { kind: "platformAdmin"; admin: AdminIdentity; companyId: string };

type Ctx = {
  companyId: string;
  actor: Actor;
  audit: { actorType: "USER" | "PLATFORM_ADMIN"; actorId: string };
  issuedBy: IssuedBy;
  /** Utilisateur qui agit (pour la règle « pas sur soi-même ») ; null pour le super admin. */
  selfUserId: string | null;
};

function context(m: TeamManager): Ctx {
  if ("kind" in m) {
    return {
      companyId: m.companyId,
      actor: platformAdminActor(m.admin),
      audit: { actorType: "PLATFORM_ADMIN", actorId: m.admin.id },
      issuedBy: { platformAdminId: m.admin.id },
      selfUserId: null,
    };
  }
  return {
    companyId: m.companyId,
    actor: userActor(m),
    audit: { actorType: "USER", actorId: m.id },
    issuedBy: { userId: m.id },
    selfUserId: m.id,
  };
}

/** Droit vérifié par la garde unique (permissions.ts, ligne « Gérer les utilisateurs »). */
function assertCanManage(ctx: Ctx) {
  if (!can(ctx.actor, "company.manageUsers", { companyId: ctx.companyId }).allowed) {
    throw new TeamError("FORBIDDEN", "Réservé à l'admin de l'entreprise ou à l'admin plateforme.");
  }
}

function cleanRoles(input: string[]): UserRole[] {
  return [...new Set(input)].filter((r): r is UserRole => (ROLES as string[]).includes(r));
}

/** La cible, si elle appartient à l'entreprise gérée ; sinon NOT_FOUND. */
async function loadTarget(db: Executor, companyId: string, userId: string) {
  const [target] = await db
    .select({ id: users.id, name: users.name, phone: users.phone, isActive: users.isActive, activatedAt: users.activatedAt })
    .from(users)
    .where(tenantScope(db, companyId).filter(users, eq(users.id, userId)))
    .limit(1)
    .for("update");
  if (!target) throw new TeamError("NOT_FOUND", "Utilisateur introuvable.");
  return target;
}

/**
 * Verrouille l'entreprise jusqu'à la fin de la transaction : deux admins qui se
 * retirent leur rôle en même temps passent l'un après l'autre, et le second
 * voit que le premier n'est plus admin (jamais zéro admin). Vérifie aussi qu'elle existe.
 */
async function lockCompany(db: Executor, companyId: string) {
  const [c] = await db.select({ id: companies.id }).from(companies).where(eq(companies.id, companyId)).for("update");
  if (!c) throw new TeamError("NOT_FOUND", "Entreprise introuvable.");
}

/**
 * Nombre d'admins actifs ET activés de l'entreprise, hors `excludeUserId`. Un admin invité
 * qui n'a pas encore choisi son mot de passe ne compte pas : il n'a peut-être jamais reçu son lien.
 */
async function otherActiveAdmins(db: Executor, companyId: string, excludeUserId: string) {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .innerJoin(userRoles, and(eq(userRoles.userId, users.id), eq(userRoles.role, "COMPANY_ADMIN")))
    .where(
      tenantScope(db, companyId).filter(users, eq(users.isActive, true), isNotNull(users.activatedAt), ne(users.id, excludeUserId)),
    );
  return rows.length;
}

// ─── Lecture ──────────────────────────────────────────────────────────────────

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  roles: UserRole[];
  isActive: boolean;
  activatedAt: Date | null;
  /** Lien d'activation encore valable (pour un compte pas encore activé). */
  pendingLinkExpiresAt: Date | null;
};

export async function listTeam(db: Executor, manager: TeamManager): Promise<TeamMember[]> {
  const ctx = context(manager);
  assertCanManage(ctx);
  const members = await db
    .select({ id: users.id, name: users.name, email: users.email, phone: users.phone, isActive: users.isActive, activatedAt: users.activatedAt })
    .from(users)
    .where(tenantScope(db, ctx.companyId).filter(users))
    .orderBy(users.createdAt);
  if (members.length === 0) return [];

  const ids = members.map((m) => m.id);
  const [roles, tokens] = await Promise.all([
    db.select().from(userRoles).where(inArray(userRoles.userId, ids)),
    db
      .select({ userId: userAccessTokens.userId, expiresAt: userAccessTokens.expiresAt })
      .from(userAccessTokens)
      .where(
        and(
          inArray(userAccessTokens.userId, ids),
          eq(userAccessTokens.purpose, "ACTIVATION"),
          isNull(userAccessTokens.usedAt),
          isNull(userAccessTokens.revokedAt),
        ),
      )
      .orderBy(desc(userAccessTokens.createdAt)),
  ]);
  const now = new Date();
  return members.map((m) => {
    const link = tokens.find((t) => t.userId === m.id && t.expiresAt > now);
    return {
      ...m,
      roles: ROLES.filter((r) => roles.some((x) => x.userId === m.id && x.role === r)),
      pendingLinkExpiresAt: m.activatedAt ? null : (link?.expiresAt ?? null),
    };
  });
}

// ─── Invitation ───────────────────────────────────────────────────────────────

export type InviteInput = { name: string; email: string; phone?: string; roles: string[] };

export async function inviteUser(db: Executor, manager: TeamManager, input: InviteInput) {
  const ctx = context(manager);
  assertCanManage(ctx);

  const fields: NonNullable<TeamError["fields"]> = {};
  const name = input.name.trim();
  const email = normalizeEmail(input.email);
  const phone = input.phone?.trim() || null;
  const roles = cleanRoles(input.roles);
  if (name.length < 2 || name.length > 100) fields.name = "Entre 2 et 100 caractères.";
  if (!EMAIL_RE.test(email)) fields.email = "E-mail invalide.";
  if (phone && !PHONE_RE.test(phone)) fields.phone = PHONE_HINT;
  if (roles.length === 0) fields.roles = "Choisissez au moins un rôle.";
  if (Object.keys(fields).length) throw new TeamError("INVALID", "Formulaire incomplet.", fields);

  return db.transaction(async (tx) => {
    await lockCompany(tx, ctx.companyId);
    if (await isCourierPhone(tx, phone)) {
      throw new TeamError("INVALID", COURIER_PHONE_MESSAGE, { phone: COURIER_PHONE_MESSAGE });
    }
    // tenant-guard: global — l'e-mail est l'identifiant de connexion, unique sur
    // toute la plateforme ; on lit seulement « existe ou non », jamais la ligne.
    const [taken] = await tx.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (taken) throw new TeamError("INVALID", "Cet e-mail est déjà utilisé.", { email: "Cet e-mail est déjà utilisé par un autre compte." });

    const [created] = await tenantScope(tx, ctx.companyId).insert(users, { name, email, phone });
    const user = { id: created.id, name: created.name, email: created.email, phone: created.phone };
    await tx.insert(userRoles).values(roles.map((role) => ({ userId: user.id, role })));

    const { token, expiresAt } = await issueActivationToken(tx, user.id, ctx.issuedBy);
    await logEvent(tx, {
      companyId: ctx.companyId,
      eventType: "USER_INVITED",
      ...ctx.audit,
      payload: { userId: user.id, email, roles },
    });
    return { user, token, expiresAt };
  });
}

// ─── Rôles ────────────────────────────────────────────────────────────────────

export async function updateUserRoles(db: Executor, manager: TeamManager, userId: string, rolesInput: string[]) {
  const ctx = context(manager);
  assertCanManage(ctx);
  const roles = cleanRoles(rolesInput);
  if (roles.length === 0) throw new TeamError("INVALID", "Choisissez au moins un rôle.");

  return db.transaction(async (tx) => {
    await lockCompany(tx, ctx.companyId);
    const target = await loadTarget(tx, ctx.companyId, userId);
    if (await isCourierPhone(tx, target.phone)) throw new TeamError("INVALID", COURIER_PHONE_MESSAGE);
    const before = (await tx.select({ role: userRoles.role }).from(userRoles).where(eq(userRoles.userId, target.id))).map((r) => r.role);

    // Un admin peut passer la main (quitter le rôle) tant qu'un autre admin actif reste en place.
    const losesAdmin = before.includes("COMPANY_ADMIN") && !roles.includes("COMPANY_ADMIN");
    if (losesAdmin && target.isActive && (await otherActiveAdmins(tx, ctx.companyId, target.id)) === 0) {
      throw new TeamError("LAST_ADMIN", "L'entreprise doit garder au moins un admin actif.");
    }

    await tx.delete(userRoles).where(eq(userRoles.userId, target.id));
    await tx.insert(userRoles).values(roles.map((role) => ({ userId: target.id, role })));
    await logEvent(tx, {
      companyId: ctx.companyId,
      eventType: "USER_ROLES_CHANGED",
      ...ctx.audit,
      payload: { userId: target.id, before, after: roles },
    });
    return roles;
  });
}

// ─── Activation / désactivation du compte ─────────────────────────────────────

export async function setUserActive(db: Executor, manager: TeamManager, userId: string, active: boolean) {
  const ctx = context(manager);
  assertCanManage(ctx);
  if (userId === ctx.selfUserId) throw new TeamError("SELF", "Vous ne pouvez pas modifier votre propre accès.");

  return db.transaction(async (tx) => {
    await lockCompany(tx, ctx.companyId);
    const target = await loadTarget(tx, ctx.companyId, userId);
    if (target.isActive === active) return;

    if (!active) {
      const isAdmin = (await tx.select().from(userRoles).where(and(eq(userRoles.userId, target.id), eq(userRoles.role, "COMPANY_ADMIN")))).length > 0;
      if (isAdmin && (await otherActiveAdmins(tx, ctx.companyId, target.id)) === 0) {
        throw new TeamError("LAST_ADMIN", "L'entreprise doit garder au moins un admin actif.");
      }
    }

    await tenantScope(tx, ctx.companyId).update(users, { isActive: active }, eq(users.id, target.id));
    if (!active) {
      // Coupe tout de suite ses sessions et ses liens d'activation en cours
      const now = new Date();
      await tx.update(sessions).set({ revokedAt: now }).where(and(eq(sessions.userId, target.id), isNull(sessions.revokedAt)));
      await tx
        .update(userAccessTokens)
        .set({ revokedAt: now })
        .where(and(eq(userAccessTokens.userId, target.id), isNull(userAccessTokens.usedAt), isNull(userAccessTokens.revokedAt)));
    }
    await logEvent(tx, {
      companyId: ctx.companyId,
      eventType: active ? "USER_REACTIVATED" : "USER_DEACTIVATED",
      ...ctx.audit,
      payload: { userId: target.id },
    });
  });
}

// ─── Nouveau lien d'activation ────────────────────────────────────────────────

export async function regenerateTeamLink(db: Executor, manager: TeamManager, userId: string) {
  const ctx = context(manager);
  assertCanManage(ctx);
  return db.transaction(async (tx) => {
    const target = await loadTarget(tx, ctx.companyId, userId);
    if (target.activatedAt) throw new TeamError("ALREADY_ACTIVE", "Ce compte est déjà activé.");
    if (!target.isActive) throw new TeamError("INVALID", "Réactivez d'abord ce compte.");

    const issued = await issueActivationToken(tx, target.id, ctx.issuedBy);
    await logEvent(tx, {
      companyId: ctx.companyId,
      eventType: "ACTIVATION_LINK_REGENERATED",
      ...ctx.audit,
      payload: { userId: target.id },
    });
    return { ...issued, name: target.name };
  });
}
