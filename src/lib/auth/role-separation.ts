import { and, eq, isNotNull, sql } from "drizzle-orm";
import { couriers, users } from "@/db/schema";
import type { Executor } from "@/lib/audit";
import { normalizePhone } from "@/lib/validation";

// Séparation stricte des profils (décision du 29/11/2026) :
// un livreur ne peut JAMAIS avoir de rôle dans une entreprise (admin, gestionnaire,
// responsable retours), et un membre d'équipe ne peut pas devenir livreur.
// Le lien se fait par le numéro de téléphone (identifiant du livreur).

export const COURIER_PHONE_MESSAGE =
  "Ce numéro est celui d'un compte livreur : un livreur ne peut pas avoir de rôle dans une entreprise.";
export const TEAM_PHONE_MESSAGE =
  "Ce numéro appartient à un membre d'une équipe entreprise : il ne peut pas devenir livreur.";

/** Numéro d'un compte livreur ? (comparaison sur le numéro normalisé). */
export async function isCourierPhone(db: Executor, phone: string | null | undefined): Promise<boolean> {
  const normalized = phone ? normalizePhone(phone) : null;
  if (!normalized) return false;
  // tenant-guard: global — le livreur est un compte de plateforme ; on lit seulement « existe ou non »
  const [row] = await db.select({ id: couriers.id }).from(couriers).where(eq(couriers.phone, normalized)).limit(1);
  return Boolean(row);
}

/**
 * Le numéro est-il celui d'un membre d'équipe (toutes entreprises) ? Les numéros des
 * utilisateurs sont stockés tels que saisis : on les normalise en SQL comme `normalizePhone`.
 */
export async function isCompanyUserPhone(db: Executor, phone: string | null | undefined): Promise<boolean> {
  const normalized = phone ? normalizePhone(phone) : null;
  if (!normalized) return false;
  const cleaned = sql`regexp_replace(${users.phone}, '[[:space:].()-]', '', 'g')`;
  const asE164 = sql`case
    when ${cleaned} like '00%' then '+' || substr(${cleaned}, 3)
    when ${cleaned} ~ '^0[0-9]{9}$' then '+225' || ${cleaned}
    else ${cleaned} end`;
  // tenant-guard: global — séparation livreur / équipe sur toute la plateforme ; on lit seulement « existe ou non »
  const [row] = await db
    .select({ id: users.id })
    .from(users)
    .where(and(isNotNull(users.phone), sql`${asE164} = ${normalized}`))
    .limit(1);
  return Boolean(row);
}
