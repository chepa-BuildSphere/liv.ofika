"use server";

import { refresh } from "next/cache";
import { db } from "@/db";
import { activationUrl } from "@/lib/app-url";
import { requireAdmin } from "@/lib/auth/admin-session";
import { inviteUser, regenerateTeamLink, setUserActive, TeamError, updateUserRoles, type TeamManager } from "@/lib/team/team";
import type { InviteState, MemberActionState } from "@/app/dashboard/team/actions";

// Gestion de l'équipe d'une entreprise cliente par le super admin (back-office).
// `companyId` est lié côté serveur (bind) ; la session admin plateforme est relue à chaque action.
// Les règles (au moins un admin, livreur exclu, journalisation) sont dans lib/team/team.ts.

async function manager(companyId: string): Promise<TeamManager> {
  const admin = await requireAdmin();
  return { kind: "platformAdmin", admin, companyId };
}

export async function adminInviteAction(companyId: string, _prev: InviteState, formData: FormData): Promise<InviteState> {
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    roles: formData.getAll("roles").map(String),
  };
  try {
    const { user, token, expiresAt } = await inviteUser(db, await manager(companyId), values);
    refresh();
    return { status: "done", url: activationUrl(token), expiresAt: expiresAt.toISOString(), name: user.name, phone: user.phone };
  } catch (e) {
    if (e instanceof TeamError) return { status: "error", message: e.fields ? undefined : e.message, fields: e.fields ?? {}, values };
    throw e;
  }
}

export async function adminUpdateRolesAction(companyId: string, _prev: MemberActionState, formData: FormData): Promise<MemberActionState> {
  try {
    await updateUserRoles(db, await manager(companyId), String(formData.get("userId") ?? ""), formData.getAll("roles").map(String));
    refresh();
    return { status: "saved" };
  } catch (e) {
    if (e instanceof TeamError) return { status: "error", message: e.message };
    throw e;
  }
}

export async function adminToggleActiveAction(companyId: string, _prev: MemberActionState, formData: FormData): Promise<MemberActionState> {
  try {
    await setUserActive(db, await manager(companyId), String(formData.get("userId") ?? ""), formData.get("active") === "true");
    refresh();
    return { status: "saved" };
  } catch (e) {
    if (e instanceof TeamError) return { status: "error", message: e.message };
    throw e;
  }
}

export async function adminRegenerateLinkAction(companyId: string, _prev: MemberActionState, formData: FormData): Promise<MemberActionState> {
  try {
    const r = await regenerateTeamLink(db, await manager(companyId), String(formData.get("userId") ?? ""));
    refresh();
    return { status: "link", url: activationUrl(r.token), expiresAt: r.expiresAt.toISOString(), name: r.name };
  } catch (e) {
    if (e instanceof TeamError) return { status: "error", message: e.message };
    throw e;
  }
}
