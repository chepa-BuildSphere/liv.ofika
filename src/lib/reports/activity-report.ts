import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import { auditEvents, couriers, deliveries } from "@/db/schema";
import type { Executor } from "@/lib/audit";
import { assertCan, type Actor } from "@/lib/auth/permissions";
import { describeDeliveryEvent } from "@/lib/deliveries/deliveries";
import { bucketStart, listBuckets, periodBounds, type Granularity } from "./period";

// Rapport d'activité d'une entreprise sur une période (jour, semaine, mois, trimestre, plage libre).
// « Ce qui s'est passé pendant la période » se lit dans le journal d'audit (horodatage serveur) ;
// les montants se lisent sur les livraisons (date d'encaissement, date de livraison).
// Livraisons de test (clés API ofk_test_) exclues.

/** Événements comptés dans le rapport (type d'événement → compteur). */
const COUNTED: Record<string, CounterKey> = {
  DELIVERY_CREATED: "created",
  DELIVERY_PICKED_UP: "pickedUp",
  DELIVERY_DELIVERED: "delivered",
  DELIVERY_FORCED_DELIVERED: "forced",
  DELIVERY_DELIVERY_FAILED: "failed",
  DELIVERY_FAILED: "failed",
  DELIVERY_RETURNING: "returning",
  DELIVERY_RETURN_RECEIVED: "returnReceived",
  DELIVERY_CANCELLED: "cancelled",
};

type CounterKey = "created" | "pickedUp" | "delivered" | "forced" | "failed" | "returning" | "returnReceived" | "cancelled";
export type ActivityCounters = Record<CounterKey, number>;

export type MoneyTotals = {
  /** Montant à encaisser des colis livrés pendant la période. */
  expected: number;
  /** Montant réellement encaissé pendant la période. */
  collected: number;
  /** Coût Ofika des livraisons réussies de la période. */
  billed: number;
};

export type ReportBucket = { bucket: string; counters: ActivityCounters; collected: number };

export type CourierReportLine = {
  courierId: string;
  name: string;
  counters: ActivityCounters;
  collected: number;
};

export type ReportActivity = {
  at: Date;
  deliveryId: string | null;
  reference: string | null;
  label: string;
  summary: string | null;
};

export type ActivityReport = {
  from: string;
  to: string;
  granularity: Granularity;
  counters: ActivityCounters;
  successRatePercent: number | null;
  money: MoneyTotals;
  byPaymentMethod: { method: string; amount: number; count: number }[];
  buckets: ReportBucket[];
  couriers: CourierReportLine[];
  /** Même période juste avant, pour comparer. */
  previous: { counters: ActivityCounters; money: MoneyTotals };
  activities: ReportActivity[];
  activitiesTruncated: boolean;
};

export const REPORT_ACTIVITY_LIMIT = 150;

const emptyCounters = (): ActivityCounters => ({
  created: 0,
  pickedUp: 0,
  delivered: 0,
  forced: 0,
  failed: 0,
  returning: 0,
  returnReceived: 0,
  cancelled: 0,
});

export function successRate(c: ActivityCounters): number | null {
  const done = c.delivered + c.forced;
  const total = done + c.failed;
  return total === 0 ? null : Math.round((done / total) * 100);
}


/** Compteurs d'événements par jour et par livreur (livreur actuel de la livraison). */
async function countEvents(db: Executor, companyId: string, start: Date, end: Date) {
  return db
    .select({
      eventType: auditEvents.eventType,
      day: sql<string>`to_char(${auditEvents.serverTime} at time zone 'UTC', 'YYYY-MM-DD')`,
      courierId: deliveries.courierId,
      n: sql<number>`count(*)::int`,
    })
    // tenant-guard: rapport entreprise — where() filtre company_id (journal et livraison)
    .from(auditEvents)
    .innerJoin(deliveries, eq(deliveries.id, auditEvents.deliveryId))
    .where(
      and(
        eq(auditEvents.companyId, companyId),
        eq(deliveries.companyId, companyId),
        eq(deliveries.isTest, false),
        gte(auditEvents.serverTime, start),
        lte(auditEvents.serverTime, end),
        inArray(auditEvents.eventType, Object.keys(COUNTED)),
        // « Livreur retiré » réutilise DELIVERY_CREATED : ce n'est pas une création.
        sql`coalesce(${auditEvents.payload}->>'unassigned', 'false') <> 'true'`,
      ),
    )
    .groupBy(auditEvents.eventType, sql`2`, deliveries.courierId);
}

async function moneyRows(db: Executor, companyId: string, start: Date, end: Date) {
  const collected = await db
    .select({
      day: sql<string>`to_char(${deliveries.paymentCollectedAt} at time zone 'UTC', 'YYYY-MM-DD')`,
      method: sql<string>`coalesce(${deliveries.paymentMethod}::text, 'OTHER')`,
      courierId: deliveries.courierId,
      amount: sql<number>`coalesce(sum(${deliveries.amountCollected}), 0)::int`,
      n: sql<number>`count(*)::int`,
    })
    // tenant-guard: rapport entreprise — where() filtre company_id (journal et livraison)
    .from(deliveries)
    .where(
      and(
        eq(deliveries.companyId, companyId),
        eq(deliveries.isTest, false),
        isNotNull(deliveries.paymentCollectedAt),
        gte(deliveries.paymentCollectedAt, start),
        lte(deliveries.paymentCollectedAt, end),
      ),
    )
    .groupBy(sql`1`, sql`2`, deliveries.courierId);

  const [delivered] = await db
    .select({
      expected: sql<number>`coalesce(sum(${deliveries.amountToCollect}), 0)::int`,
      billed: sql<number>`coalesce(sum(${deliveries.billedPrice}), 0)::int`,
    })
    // tenant-guard: rapport entreprise — where() filtre company_id (journal et livraison)
    .from(deliveries)
    .where(
      and(
        eq(deliveries.companyId, companyId),
        eq(deliveries.isTest, false),
        eq(deliveries.status, "DELIVERED"),
        gte(deliveries.deliveredAt, start),
        lte(deliveries.deliveredAt, end),
      ),
    );

  return { collected, expected: delivered?.expected ?? 0, billed: delivered?.billed ?? 0 };
}

async function totals(db: Executor, companyId: string, period: { from: string; to: string }) {
  const { start, end } = periodBounds(period);
  const [events, money] = await Promise.all([countEvents(db, companyId, start, end), moneyRows(db, companyId, start, end)]);
  const counters = emptyCounters();
  for (const e of events) counters[COUNTED[e.eventType]] += e.n;
  return {
    events,
    money,
    counters,
    moneyTotals: {
      expected: money.expected,
      collected: money.collected.reduce((s, r) => s + r.amount, 0),
      billed: money.billed,
    },
  };
}

export async function getActivityReport(
  db: Executor,
  actor: Actor,
  companyId: string,
  period: { from: string; to: string; granularity: Granularity; prev: { from: string; to: string } },
): Promise<ActivityReport> {
  assertCan(actor, "reports.view", { companyId });

  const [cur, prev] = await Promise.all([totals(db, companyId, period), totals(db, companyId, period.prev)]);
  const g = period.granularity;

  // Évolution dans le temps (seaux vides inclus)
  const buckets = new Map<string, ReportBucket>(
    listBuckets(period, g).map((b) => [b, { bucket: b, counters: emptyCounters(), collected: 0 }]),
  );
  for (const e of cur.events) {
    const b = buckets.get(bucketStart(e.day, g));
    if (b) b.counters[COUNTED[e.eventType]] += e.n;
  }
  for (const m of cur.money.collected) {
    const b = buckets.get(bucketStart(m.day, g));
    if (b) b.collected += m.amount;
  }

  // Par moyen de paiement
  const methods = new Map<string, { method: string; amount: number; count: number }>();
  for (const m of cur.money.collected) {
    const row = methods.get(m.method) ?? { method: m.method, amount: 0, count: 0 };
    row.amount += m.amount;
    row.count += m.n;
    methods.set(m.method, row);
  }

  // Par livreur
  const lines = new Map<string, CourierReportLine>();
  const line = (id: string) => {
    let l = lines.get(id);
    if (!l) {
      l = { courierId: id, name: "", counters: emptyCounters(), collected: 0 };
      lines.set(id, l);
    }
    return l;
  };
  for (const e of cur.events) if (e.courierId) line(e.courierId).counters[COUNTED[e.eventType]] += e.n;
  for (const m of cur.money.collected) if (m.courierId) line(m.courierId).collected += m.amount;

  const courierIds = [...lines.keys()];
  // tenant-guard: noms des livreurs déjà rattachés aux livraisons de l'entreprise (ids issus des requêtes filtrées)
  const names = courierIds.length
    ? await db.select({ id: couriers.id, name: couriers.name }).from(couriers).where(inArray(couriers.id, courierIds))
    : [];
  const nameMap = new Map(names.map((n) => [n.id, n.name]));
  for (const l of lines.values()) l.name = nameMap.get(l.courierId) ?? "Livreur";

  // Journal de la période (les plus récents d'abord)
  const { start, end } = periodBounds(period);
  const rows = await db
    .select({
      at: auditEvents.serverTime,
      eventType: auditEvents.eventType,
      fromStatus: auditEvents.fromStatus,
      toStatus: auditEvents.toStatus,
      payload: auditEvents.payload,
      deliveryId: auditEvents.deliveryId,
      reference: deliveries.reference,
    })
    // tenant-guard: rapport entreprise — where() filtre company_id (journal et livraison)
    .from(auditEvents)
    .innerJoin(deliveries, eq(deliveries.id, auditEvents.deliveryId))
    .where(
      and(
        eq(auditEvents.companyId, companyId),
        eq(deliveries.companyId, companyId),
        eq(deliveries.isTest, false),
        gte(auditEvents.serverTime, start),
        lte(auditEvents.serverTime, end),
      ),
    )
    .orderBy(desc(auditEvents.serverTime), desc(auditEvents.id))
    .limit(REPORT_ACTIVITY_LIMIT + 1);

  const activities = rows.slice(0, REPORT_ACTIVITY_LIMIT).map((r) => {
    const d = describeDeliveryEvent(r, nameMap);
    return { at: r.at, deliveryId: r.deliveryId, reference: r.reference, label: d.label, summary: d.summary };
  });

  return {
    from: period.from,
    to: period.to,
    granularity: g,
    counters: cur.counters,
    successRatePercent: successRate(cur.counters),
    money: cur.moneyTotals,
    byPaymentMethod: [...methods.values()].sort((a, b) => b.amount - a.amount),
    buckets: [...buckets.values()],
    couriers: [...lines.values()].sort((a, b) => b.counters.delivered + b.counters.forced - (a.counters.delivered + a.counters.forced)),
    previous: { counters: prev.counters, money: prev.moneyTotals },
    activities,
    activitiesTruncated: rows.length > REPORT_ACTIVITY_LIMIT,
  };
}

