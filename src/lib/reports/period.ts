// Périodes des rapports d'activité. Côte d'Ivoire = UTC+0 toute l'année : un jour = une date UTC.
// Fonctions pures (sans base) pour pouvoir les tester facilement.

export type ReportPreset = "today" | "yesterday" | "week" | "month" | "quarter" | "custom";
export type Granularity = "day" | "week" | "month";

export type ReportPeriod = {
  preset: ReportPreset;
  /** Dates incluses, format AAAA-MM-JJ. */
  from: string;
  to: string;
  days: number;
  label: string;
  granularity: Granularity;
  prev: { from: string; to: string };
  /** null quand la période suivante serait entièrement dans le futur. */
  next: { from: string; to: string } | null;
};

/** Plage libre limitée à un an pour garder les rapports rapides. */
export const MAX_CUSTOM_DAYS = 366;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

export const toDateStr = (d: Date) => d.toISOString().slice(0, 10);
const parse = (s: string) => new Date(`${s}T00:00:00.000Z`);
const addDays = (s: string, n: number) => toDateStr(new Date(parse(s).getTime() + n * DAY_MS));
const daysBetween = (from: string, to: string) => Math.round((parse(to).getTime() - parse(from).getTime()) / DAY_MS) + 1;

function isValidDate(s: string | undefined | null): s is string {
  if (!s || !DATE_RE.test(s)) return false;
  return toDateStr(parse(s)) === s; // refuse 2026-02-30
}

function startOfWeek(s: string) {
  const dow = (parse(s).getUTCDay() + 6) % 7; // lundi = 0
  return addDays(s, -dow);
}
function startOfMonth(s: string) {
  return `${s.slice(0, 7)}-01`;
}
function endOfMonth(s: string) {
  const d = parse(startOfMonth(s));
  return toDateStr(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
}
function startOfQuarter(s: string) {
  const d = parse(s);
  const q = Math.floor(d.getUTCMonth() / 3) * 3;
  return toDateStr(new Date(Date.UTC(d.getUTCFullYear(), q, 1)));
}
function shiftMonths(s: string, n: number) {
  const d = parse(s);
  return toDateStr(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)));
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const fmtDay = (s: string) => {
  const d = parse(s);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export function granularityFor(days: number): Granularity {
  if (days <= 31) return "day";
  if (days <= 120) return "week";
  return "month";
}

/**
 * Lit la période demandée (paramètres d'URL) ; toute valeur invalide retombe sur « aujourd'hui ».
 * `today` est injectable pour les tests.
 */
export function resolveReportPeriod(
  input: { period?: string | null; from?: string | null; to?: string | null },
  today: string = toDateStr(new Date()),
): ReportPeriod {
  let preset = (input.period ?? "today") as ReportPreset;
  let from: string;
  let to: string;

  switch (preset) {
    case "yesterday":
      from = to = addDays(today, -1);
      break;
    case "week":
      from = startOfWeek(today);
      to = addDays(from, 6);
      break;
    case "month":
      from = startOfMonth(today);
      to = endOfMonth(today);
      break;
    case "quarter":
      from = startOfQuarter(today);
      to = endOfMonth(shiftMonths(from, 2));
      break;
    case "custom": {
      if (isValidDate(input.from) && isValidDate(input.to)) {
        [from, to] = input.from <= input.to ? [input.from, input.to] : [input.to, input.from];
        if (daysBetween(from, to) > MAX_CUSTOM_DAYS) to = addDays(from, MAX_CUSTOM_DAYS - 1);
      } else {
        preset = "today";
        from = to = today;
      }
      break;
    }
    default:
      preset = "today";
      from = to = today;
  }

  const days = daysBetween(from, to);

  // Période précédente / suivante : calendaire pour mois et trimestre, même longueur sinon.
  let prev: { from: string; to: string };
  let next: { from: string; to: string };
  if (preset === "month") {
    prev = { from: shiftMonths(from, -1), to: endOfMonth(shiftMonths(from, -1)) };
    next = { from: shiftMonths(from, 1), to: endOfMonth(shiftMonths(from, 1)) };
  } else if (preset === "quarter") {
    prev = { from: shiftMonths(from, -3), to: endOfMonth(shiftMonths(from, -1)) };
    next = { from: shiftMonths(from, 3), to: endOfMonth(shiftMonths(from, 5)) };
  } else {
    prev = { from: addDays(from, -days), to: addDays(from, -1) };
    next = { from: addDays(to, 1), to: addDays(to, days) };
  }

  const label =
    preset === "today"
      ? `Aujourd'hui, ${fmtDay(from)}`
      : preset === "yesterday"
        ? `Hier, ${fmtDay(from)}`
        : preset === "month"
          ? `${MONTHS[parse(from).getUTCMonth()].replace(/^./, (c) => c.toUpperCase())} ${parse(from).getUTCFullYear()}`
          : preset === "quarter"
            ? `${Math.floor(parse(from).getUTCMonth() / 3) + 1}e trimestre ${parse(from).getUTCFullYear()}`
            : from === to
              ? fmtDay(from)
              : `Du ${fmtDay(from)} au ${fmtDay(to)}`;

  return {
    preset,
    from,
    to,
    days,
    label,
    granularity: granularityFor(days),
    prev,
    next: next.from > today ? null : next,
  };
}

/** Bornes horaires incluses de la période (début du premier jour → fin du dernier). */
export function periodBounds(p: { from: string; to: string }) {
  return { start: parse(p.from), end: new Date(parse(p.to).getTime() + DAY_MS - 1) };
}

/** Début du « seau » (jour, semaine commençant lundi, mois) qui contient la date. */
export function bucketStart(date: string, g: Granularity): string {
  if (g === "day") return date;
  if (g === "week") return startOfWeek(date);
  return startOfMonth(date);
}

/** Tous les seaux de la période, dans l'ordre (y compris les vides). */
export function listBuckets(p: { from: string; to: string }, g: Granularity): string[] {
  const out: string[] = [];
  let cur = bucketStart(p.from, g);
  while (cur <= p.to) {
    out.push(cur);
    cur = g === "day" ? addDays(cur, 1) : g === "week" ? addDays(cur, 7) : shiftMonths(cur, 1);
  }
  return out;
}

export function bucketLabel(bucket: string, g: Granularity): string {
  const d = parse(bucket);
  if (g === "month") return `${MONTHS[d.getUTCMonth()].slice(0, 4)}. ${String(d.getUTCFullYear()).slice(2)}`;
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  return g === "week" ? `sem. ${dd}/${mm}` : `${dd}/${mm}`;
}
