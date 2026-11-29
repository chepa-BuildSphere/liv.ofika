import { db } from "@/db";
import { can, userActor } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/user-session";
import { resolveReportPeriod } from "@/lib/reports/period";
import { buildReportCsv } from "@/lib/reports/report-export";

// Téléchargement du rapport de la période au format CSV (ouvrable dans Excel).
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return new Response("Connexion requise.", { status: 401 });
  const actor = userActor(user);
  if (!can(actor, "reports.view", { companyId: user.companyId }).allowed) {
    return new Response("Accès réservé à l'administrateur et au gestionnaire.", { status: 403 });
  }

  const url = new URL(request.url);
  const period = resolveReportPeriod({
    period: url.searchParams.get("period"),
    from: url.searchParams.get("from"),
    to: url.searchParams.get("to"),
  });
  const { csv } = await buildReportCsv(db, actor, user.companyId, period);
  const name = period.from === period.to ? `ofika-rapport-${period.from}.csv` : `ofika-rapport-${period.from}-au-${period.to}.csv`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
