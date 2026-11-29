import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { can, userActor } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/user-session";
import { getActivityReport, type ActivityCounters, type ActivityReport } from "@/lib/reports/activity-report";
import { bucketLabel, MAX_CUSTOM_DAYS, resolveReportPeriod, type ReportPeriod } from "@/lib/reports/period";

export const metadata: Metadata = { title: "Rapports d'activité — Ofika Delivery" };

type Search = Promise<{ period?: string; from?: string; to?: string }>;

const PRESETS: { key: string; label: string }[] = [
  { key: "today", label: "Aujourd'hui" },
  { key: "yesterday", label: "Hier" },
  { key: "week", label: "Cette semaine" },
  { key: "month", label: "Ce mois" },
  { key: "quarter", label: "Ce trimestre" },
];

const PAYMENT_LABEL: Record<string, string> = {
  CASH: "Espèces",
  WAVE: "Wave",
  ORANGE_MONEY: "Orange Money",
  MTN_MOMO: "MTN Mobile Money",
  MOOV_MONEY: "Moov Money",
  OTHER: "Autre",
};

const fcfa = (n: number) => `${n.toLocaleString("fr-FR")} F`;
const qs = (p: { period?: string; from?: string; to?: string }) => new URLSearchParams(p as Record<string, string>).toString();

export default function ReportsPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="text-sm text-ink-muted">Calcul du rapport…</p>}>
      <ReportView searchParams={searchParams} />
    </Suspense>
  );
}

async function ReportView({ searchParams }: { searchParams: Search }) {
  const user = await requireUser();
  const actor = userActor(user);
  if (!can(actor, "reports.view", { companyId: user.companyId }).allowed) {
    return <p className="rounded-lg border border-[#EAEAEA] bg-white p-6 text-sm text-ink-muted">Les rapports sont réservés à l&apos;administrateur et au gestionnaire.</p>;
  }

  const sp = await searchParams;
  const period = resolveReportPeriod(sp);
  const report = await getActivityReport(db, actor, user.companyId, period);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Rapports d&apos;activité</h1>
        <p className="text-sm text-ink-muted">
          Tout ce qui s&apos;est passé sur la période : colis envoyés, livrés, retournés, et l&apos;argent encaissé. Heure d&apos;Abidjan.
        </p>
      </header>

      <PeriodBar period={period} />
      <Kpis report={report} />
      <MoneyBlock report={report} />
      {report.buckets.length > 1 && (
      <div className="grid gap-4 lg:grid-cols-2">
        <BarChart
          title="Colis livrés"
          unit="colis"
          report={report}
          value={(c) => c.delivered + c.forced}
        />
        <BarChart title="Montant encaissé" unit="F CFA" report={report} value={(_, collected) => collected} money />
      </div>
      )}
      <TimelineTable report={report} />
      <CourierTable report={report} />
      <ActivityJournal report={report} />
    </div>
  );
}

// ─── Choix de la période ──────────────────────────────────────────────────────

function PeriodBar({ period }: { period: ReportPeriod }) {
  const exportHref = `/dashboard/reports/export?${qs({ period: "custom", from: period.from, to: period.to })}`;
  return (
    <section aria-label="Période" className="space-y-3 rounded-xl border border-[#EAEAEA] bg-white p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {PRESETS.map((p) => (
          <Link
            key={p.key}
            href={`/dashboard/reports?${qs({ period: p.key })}`}
            aria-current={period.preset === p.key ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              period.preset === p.key ? "bg-[#111111] text-white" : "border border-[#EAEAEA] text-[#555] hover:bg-[#F7F6F3]"
            }`}
          >
            {p.label}
          </Link>
        ))}
        <form method="get" action="/dashboard/reports" className="ml-auto flex flex-wrap items-center gap-1.5 text-xs">
          <input type="hidden" name="period" value="custom" />
          <label className="flex items-center gap-1.5 text-[#555]">
            Du
            <input type="date" name="from" required defaultValue={period.from} className="h-8 rounded-lg border border-[#EAEAEA] px-2 text-ink" />
          </label>
          <label className="flex items-center gap-1.5 text-[#555]">
            au
            <input type="date" name="to" required defaultValue={period.to} className="h-8 rounded-lg border border-[#EAEAEA] px-2 text-ink" />
          </label>
          <button type="submit" className={`h-8 rounded-lg px-3 font-semibold ${period.preset === "custom" ? "bg-[#111111] text-white" : "border border-[#111111] text-ink hover:bg-[#F7F6F3]"}`}>
            Afficher
          </button>
        </form>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] pt-3">
        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/reports?${qs({ period: "custom", ...period.prev })}`}
            aria-label="Période précédente"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-ink hover:bg-[#F7F6F3]"
          >
            ‹
          </Link>
          <p className="text-sm font-semibold text-ink">{period.label}</p>
          {period.next ? (
            <Link
              href={`/dashboard/reports?${qs({ period: "custom", ...period.next })}`}
              aria-label="Période suivante"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-ink hover:bg-[#F7F6F3]"
            >
              ›
            </Link>
          ) : (
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#EAEAEA] text-[#C8C7C3]">›</span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-ink-muted">
          <span>Plage libre : {MAX_CUSTOM_DAYS} jours maximum</span>
          <a href={exportHref} className="rounded-lg border border-[#111111] px-3 py-1.5 font-semibold text-ink hover:bg-[#F7F6F3]">
            Exporter (Excel / CSV)
          </a>
        </div>
      </div>
    </section>
  );
}

// ─── Chiffres clés ────────────────────────────────────────────────────────────

function Delta({ now, before, money = false }: { now: number; before: number; money?: boolean }) {
  if (now === before) return <span className="text-[11px] text-ink-muted">= période précédente</span>;
  const diff = now - before;
  const sign = diff > 0 ? "+" : "−";
  const abs = Math.abs(diff);
  return (
    <span className="text-[11px] text-ink-muted">
      {sign}
      {money ? fcfa(abs) : abs.toLocaleString("fr-FR")} vs période précédente
    </span>
  );
}

function Kpis({ report }: { report: ActivityReport }) {
  const c = report.counters;
  const p = report.previous.counters;
  const items: { label: string; value: number; before: number; hint?: string }[] = [
    { label: "Colis créés", value: c.created, before: p.created },
    { label: "Colis envoyés", value: c.pickedUp, before: p.pickedUp, hint: "pris en charge au dépôt" },
    { label: "Colis livrés", value: c.delivered + c.forced, before: p.delivered + p.forced, hint: c.forced ? `dont ${c.forced} « Livré forcé »` : "preuve QR" },
    { label: "Échecs", value: c.failed, before: p.failed },
    { label: "Partis en retour", value: c.returning, before: p.returning },
    { label: "Retours reçus au magasin", value: c.returnReceived, before: p.returnReceived },
    { label: "Annulés", value: c.cancelled, before: p.cancelled },
  ];
  return (
    <section aria-label="Chiffres clés" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
        <p className="text-xs font-medium text-ink-muted">Taux de réussite</p>
        <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{report.successRatePercent === null ? "—" : `${report.successRatePercent} %`}</p>
        <p className="text-[11px] text-ink-muted">livrés / (livrés + échecs)</p>
      </div>
      {items.map((i) => (
        <div key={i.label} className="rounded-xl border border-[#EAEAEA] bg-white p-4">
          <p className="text-xs font-medium text-ink-muted">{i.label}</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-ink">{i.value.toLocaleString("fr-FR")}</p>
          {i.hint && <p className="text-[11px] text-ink-muted">{i.hint}</p>}
          <Delta now={i.value} before={i.before} />
        </div>
      ))}
    </section>
  );
}

function MoneyBlock({ report }: { report: ActivityReport }) {
  const m = report.money;
  const gap = m.expected - m.collected;
  return (
    <section aria-label="Argent" className="grid gap-3 lg:grid-cols-3">
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-4 lg:col-span-2">
        <h2 className="text-sm font-semibold text-ink">Encaissements</h2>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <p className="text-xs text-ink-muted">Encaissé</p>
            <p className="text-xl font-bold tabular-nums text-ink">{fcfa(m.collected)}</p>
            <Delta now={m.collected} before={report.previous.money.collected} money />
          </div>
          <div>
            <p className="text-xs text-ink-muted">Attendu (colis livrés)</p>
            <p className="text-xl font-bold tabular-nums text-ink">{fcfa(m.expected)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-muted">Écart</p>
            <p className={`text-xl font-bold tabular-nums ${gap > 0 ? "text-[#9F2F2D]" : "text-ink"}`}>{gap > 0 ? `−${fcfa(gap)}` : fcfa(Math.abs(gap))}</p>
            <p className="text-[11px] text-ink-muted">{gap > 0 ? "manque à encaisser" : "rien ne manque"}</p>
          </div>
        </div>
        <table className="mt-4 w-full text-left text-xs">
          <caption className="sr-only">Encaissé par mode de paiement</caption>
          <thead className="text-ink-muted">
            <tr className="border-b border-[#EAEAEA]">
              <th className="py-2 font-medium">Mode de paiement</th>
              <th className="py-2 text-right font-medium">Colis</th>
              <th className="py-2 text-right font-medium">Montant</th>
            </tr>
          </thead>
          <tbody>
            {report.byPaymentMethod.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-3 text-ink-muted">Aucun encaissement sur la période.</td>
              </tr>
            ) : (
              report.byPaymentMethod.map((r) => (
                <tr key={r.method} className="border-b border-[#F1F0ED] last:border-0">
                  <td className="py-2 text-ink">{PAYMENT_LABEL[r.method] ?? r.method}</td>
                  <td className="py-2 text-right tabular-nums">{r.count}</td>
                  <td className="py-2 text-right font-semibold tabular-nums text-ink">{fcfa(r.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-[#EAEAEA] bg-white p-4">
        <h2 className="text-sm font-semibold text-ink">Coût Ofika</h2>
        <p className="mt-3 text-xl font-bold tabular-nums text-ink">{fcfa(m.billed)}</p>
        <p className="text-[11px] text-ink-muted">livraisons réussies facturées sur la période</p>
        <Delta now={m.billed} before={report.previous.money.billed} money />
      </div>
    </section>
  );
}

// ─── Graphiques (une seule série par graphique, une seule échelle) ───────────

function BarChart({
  title,
  unit,
  report,
  value,
  money = false,
}: {
  title: string;
  unit: string;
  report: ActivityReport;
  value: (c: ActivityCounters, collected: number) => number;
  money?: boolean;
}) {
  const points = report.buckets.map((b) => ({ label: bucketLabel(b.bucket, report.granularity), v: value(b.counters, b.collected) }));
  const max = Math.max(1, ...points.map((p) => p.v));
  const every = Math.ceil(points.length / 10);
  const fmt = (v: number) => (money ? fcfa(v) : `${v.toLocaleString("fr-FR")} ${unit}`);
  return (
    <figure className="rounded-xl border border-[#EAEAEA] bg-white p-4">
      <figcaption className="flex items-baseline justify-between">
        <span className="text-sm font-semibold text-ink">{title}</span>
        <span className="text-[11px] text-ink-muted">
          par {report.granularity === "day" ? "jour" : report.granularity === "week" ? "semaine" : "mois"} · max {fmt(max === 1 && points.every((p) => p.v === 0) ? 0 : max)}
        </span>
      </figcaption>
      <div className="mt-4 flex h-40 items-end gap-[2px] border-b border-[#EAEAEA]" role="img" aria-label={`${title} : ${points.map((p) => `${p.label} ${fmt(p.v)}`).join(", ")}`}>
        {points.map((p) => (
          <div key={p.label} className="group relative flex h-full max-w-12 flex-1 items-end">
            <div
              className="w-full rounded-t-[4px] bg-[#2F3437] transition-colors group-hover:bg-[#C2410C]"
              style={{ height: p.v === 0 ? "0" : `${Math.max(3, (p.v / max) * 100)}%` }}
            />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#111111] px-2 py-1 text-[11px] text-white group-hover:block">
              {p.label} · {fmt(p.v)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex h-4 gap-[2px] text-[10px] text-ink-muted" aria-hidden="true">
        {points.map((p, i) => (
          <span key={p.label} className="relative max-w-12 flex-1">
            {i % every === 0 && (
              <span className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap">{p.label}</span>
            )}
          </span>
        ))}
      </div>
    </figure>
  );
}

function TimelineTable({ report }: { report: ActivityReport }) {
  const unit = report.granularity === "day" ? "Jour" : report.granularity === "week" ? "Semaine du" : "Mois";
  return (
    <details className="rounded-xl border border-[#EAEAEA] bg-white p-4">
      <summary className="cursor-pointer text-sm font-semibold text-ink">Détail {unit === "Jour" ? "jour par jour" : unit === "Mois" ? "mois par mois" : "semaine par semaine"}</summary>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead className="text-ink-muted">
            <tr className="border-b border-[#EAEAEA]">
              <th className="py-2 font-medium">{unit}</th>
              <th className="py-2 text-right font-medium">Créés</th>
              <th className="py-2 text-right font-medium">Envoyés</th>
              <th className="py-2 text-right font-medium">Livrés</th>
              <th className="py-2 text-right font-medium">Échecs</th>
              <th className="py-2 text-right font-medium">Retours reçus</th>
              <th className="py-2 text-right font-medium">Annulés</th>
              <th className="py-2 text-right font-medium">Encaissé</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {report.buckets.map((b) => (
              <tr key={b.bucket} className="border-b border-[#F1F0ED] last:border-0">
                <td className="py-1.5 text-ink">{bucketLabel(b.bucket, report.granularity)}</td>
                <td className="py-1.5 text-right">{b.counters.created}</td>
                <td className="py-1.5 text-right">{b.counters.pickedUp}</td>
                <td className="py-1.5 text-right">{b.counters.delivered + b.counters.forced}</td>
                <td className="py-1.5 text-right">{b.counters.failed}</td>
                <td className="py-1.5 text-right">{b.counters.returnReceived}</td>
                <td className="py-1.5 text-right">{b.counters.cancelled}</td>
                <td className="py-1.5 text-right font-semibold text-ink">{fcfa(b.collected)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

function CourierTable({ report }: { report: ActivityReport }) {
  return (
    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4">
      <h2 className="text-sm font-semibold text-ink">Par livreur</h2>
      {report.couriers.length === 0 ? (
        <p className="mt-3 text-xs text-ink-muted">Aucune activité de livreur sur la période.</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-xs">
            <thead className="text-ink-muted">
              <tr className="border-b border-[#EAEAEA]">
                <th className="py-2 font-medium">Livreur</th>
                <th className="py-2 text-right font-medium">Envoyés</th>
                <th className="py-2 text-right font-medium">Livrés</th>
                <th className="py-2 text-right font-medium">Échecs</th>
                <th className="py-2 text-right font-medium">Retours reçus</th>
                <th className="py-2 text-right font-medium">Encaissé</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {report.couriers.map((l) => (
                <tr key={l.courierId} className="border-b border-[#F1F0ED] last:border-0">
                  <td className="py-2 font-medium text-ink">{l.name}</td>
                  <td className="py-2 text-right">{l.counters.pickedUp}</td>
                  <td className="py-2 text-right">{l.counters.delivered + l.counters.forced}</td>
                  <td className="py-2 text-right">{l.counters.failed}</td>
                  <td className="py-2 text-right">{l.counters.returnReceived}</td>
                  <td className="py-2 text-right font-semibold text-ink">{fcfa(l.collected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ActivityJournal({ report }: { report: ActivityReport }) {
  const time = (d: Date) =>
    d.toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" });
  return (
    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-ink">Journal de la période</h2>
        <span className="text-[11px] text-ink-muted">
          {report.activitiesTruncated ? `${report.activities.length} derniers événements · tout est dans l'export` : `${report.activities.length} événements`}
        </span>
      </div>
      {report.activities.length === 0 ? (
        <p className="mt-3 text-xs text-ink-muted">Aucune activité sur la période.</p>
      ) : (
        <ol className="mt-3 divide-y divide-[#F1F0ED]">
          {report.activities.map((a, i) => (
            <li key={`${a.at.toISOString()}-${i}`} className="flex flex-col gap-0.5 py-2 text-xs sm:flex-row sm:items-baseline sm:gap-3">
              <span className="w-24 shrink-0 font-mono tabular-nums text-ink-muted">{time(a.at)}</span>
              {a.deliveryId ? (
                <Link href={`/dashboard/deliveries/${a.deliveryId}`} className="w-40 shrink-0 truncate font-mono text-ink underline-offset-2 hover:underline">
                  {a.reference}
                </Link>
              ) : (
                <span className="w-40 shrink-0" />
              )}
              <span className="text-ink">
                <span className="font-medium">{a.label}</span>
                {a.summary && <span className="text-ink-muted"> · {a.summary}</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
