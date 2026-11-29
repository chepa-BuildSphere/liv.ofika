import { db } from "@/db";
import type { AdminIdentity } from "@/lib/auth/platform-admin";
import { listTeam } from "@/lib/team/team";
import { UsersIcon } from "@/components/icons";
import { InviteForm } from "@/app/dashboard/team/invite-form";
import { MemberRow } from "@/app/dashboard/team/member-row";
import { adminInviteAction, adminRegenerateLinkAction, adminToggleActiveAction, adminUpdateRolesAction } from "./team-actions";

/**
 * Équipe et rôles d'une entreprise cliente, gérés par le super admin.
 * Mêmes écrans et mêmes règles que l'espace entreprise ; chaque changement est journalisé
 * au nom de l'admin plateforme.
 */
export async function AdminTeamSection({ admin, companyId }: { admin: AdminIdentity; companyId: string }) {
  const members = await listTeam(db, { kind: "platformAdmin", admin, companyId });
  const memberActions = {
    updateRoles: adminUpdateRolesAction.bind(null, companyId),
    toggleActive: adminToggleActiveAction.bind(null, companyId),
    regenerateLink: adminRegenerateLinkAction.bind(null, companyId),
  };

  return (
    <section aria-label="Équipe et rôles" className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAEAEA] bg-[#FBFBFA] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <UsersIcon className="h-4 w-4 text-[#111111]" />
          <h2 className="text-sm font-bold text-[#111111]">Équipe et rôles</h2>
          <span className="rounded-full bg-[#111111] px-2 py-0.5 font-mono text-[10px] font-bold text-white">{members.length}</span>
        </div>
        <span className="text-xs text-[#787774]">
          Rôles cumulables · au moins un admin actif · un livreur ne peut pas avoir de rôle
        </span>
      </div>

      <div className="border-b border-[#EAEAEA] p-5">
        <InviteForm action={adminInviteAction.bind(null, companyId)} />
      </div>

      <ul className="divide-y divide-[#EAEAEA]">
        {members.map((m) => (
          <MemberRow
            key={m.id}
            actions={memberActions}
            m={{
              id: m.id,
              name: m.name,
              email: m.email,
              phone: m.phone,
              roles: m.roles,
              isActive: m.isActive,
              activated: Boolean(m.activatedAt),
              pendingLinkExpiresAt: m.pendingLinkExpiresAt ? m.pendingLinkExpiresAt.toISOString() : null,
              isSelf: false,
            }}
          />
        ))}
      </ul>
    </section>
  );
}
