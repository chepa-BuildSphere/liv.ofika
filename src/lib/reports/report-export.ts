import { and, asc, eq, sql } from "drizzle-orm";
import { auditEvents, couriers, deliveries } from "@/db/schema";
import type { Executor } from "@/lib/audit";
import { assertCan, type Actor } from "@/lib/auth/permissions";
import { deliveryStatusLabel } from "@/lib/deliveries/transitions";
import { periodBounds } from "./period";

// Export CSV (Excel FR : séparateur « ; », BOM UTF-8) des livraisons qui ont bougé pendant la période.

const PAYMENT_LABEL: Record<string, string> = {
  CASH: "Espèces",
  WAVE: "Wave",
  ORANGE_MONEY: "Orange Money",
  MTN_MOMO: "MTN Mobile Money",
  MOOV_MONEY: "Moov Money",
  OTHER: "Autre",
};

/** Cellule CSV sûre : guillemets doublés, et pas de formule exécutable par le tableur (=, +, -, @). */
export function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const dt = (d: Date | null) =>
  d ? d.toLocaleString("fr-FR", { timeZone: "Africa/Abidjan", dateStyle: "short", timeStyle: "short" }) : "";

export async function buildReportCsv(db: Executor, actor: Actor, companyId: string, period: { from: string; to: string }) {
  assertCan(actor, "reports.view", { companyId });
  const { start, end } = periodBounds(period);

  const rows = await db
    .select({
      reference: deliveries.reference,
      createdAt: deliveries.createdAt,
      status: deliveries.status,
      proofMethod: deliveries.proofMethod,
      courier: couriers.name,
      recipient: deliveries.recipientName,
      address: deliveries.address,
      district: deliveries.district,
      amountToCollect: deliveries.amountToCollect,
      amountCollected: deliveries.amountCollected,
      paymentMethod: deliveries.paymentMethod,
      paymentCollectedAt: deliveries.paymentCollectedAt,
      deliveredAt: deliveries.deliveredAt,
      billedPrice: deliveries.billedPrice,
      cancelledAt: deliveries.cancelledAt,
    })
    // tenant-guard: rapport entreprise — where() filtre company_id, sous-requête du journal aussi
    .from(deliveries)
    .leftJoin(couriers, eq(couriers.id, deliveries.courierId))
    .where(
      and(
        eq(deliveries.companyId, companyId),
        eq(deliveries.isTest, false),
        sql`exists (select 1 from ${auditEvents} e where e.delivery_id = ${deliveries.id} and e.company_id = ${companyId} and e.server_time >= ${start} and e.server_time <= ${end})`,
      ),
    )
    .orderBy(asc(deliveries.createdAt));

  const header = [
    "Référence",
    "Créée le",
    "Statut actuel",
    "Livreur",
    "Destinataire",
    "Adresse",
    "Commune",
    "À encaisser (F CFA)",
    "Encaissé (F CFA)",
    "Mode de paiement",
    "Encaissé le",
    "Livrée le",
    "Coût Ofika (F CFA)",
    "Annulée le",
  ];
  const lines = rows.map((r) =>
    [
      r.reference,
      dt(r.createdAt),
      deliveryStatusLabel(r.status, r.proofMethod),
      r.courier,
      r.recipient,
      r.address,
      r.district,
      r.amountToCollect,
      r.amountCollected,
      r.paymentMethod ? (PAYMENT_LABEL[r.paymentMethod] ?? r.paymentMethod) : "",
      dt(r.paymentCollectedAt),
      dt(r.deliveredAt),
      r.billedPrice,
      dt(r.cancelledAt),
    ]
      .map(csvCell)
      .join(";"),
  );
  return { csv: String.fromCharCode(0xfeff) + [header.map(csvCell).join(";"), ...lines].join("\r\n") + "\r\n", count: rows.length };
}

