import { describe, expect, it } from "vitest";
import { bucketStart, listBuckets, resolveReportPeriod } from "./period";

const TODAY = "2026-11-29"; // un dimanche

describe("périodes des rapports", () => {
  it("aujourd'hui et hier", () => {
    expect(resolveReportPeriod({}, TODAY)).toMatchObject({ preset: "today", from: TODAY, to: TODAY, days: 1, next: null });
    expect(resolveReportPeriod({ period: "yesterday" }, TODAY)).toMatchObject({ from: "2026-11-28", to: "2026-11-28" });
  });

  it("semaine du lundi au dimanche", () => {
    const w = resolveReportPeriod({ period: "week" }, TODAY);
    expect(w).toMatchObject({ from: "2026-11-23", to: "2026-11-29", days: 7, granularity: "day" });
    expect(w.prev).toEqual({ from: "2026-11-16", to: "2026-11-22" });
    expect(w.next).toBeNull();
  });

  it("mois et trimestre calendaires, avec mois précédent correct", () => {
    const m = resolveReportPeriod({ period: "month" }, TODAY);
    expect(m).toMatchObject({ from: "2026-11-01", to: "2026-11-30", label: "Novembre 2026" });
    expect(m.prev).toEqual({ from: "2026-10-01", to: "2026-10-31" });
    const q = resolveReportPeriod({ period: "quarter" }, TODAY);
    expect(q).toMatchObject({ from: "2026-10-01", to: "2026-12-31", granularity: "week", label: "4e trimestre 2026" });
    expect(q.prev).toEqual({ from: "2026-07-01", to: "2026-09-30" });
    expect(resolveReportPeriod({ period: "month" }, "2027-03-15").prev).toEqual({ from: "2027-02-01", to: "2027-02-28" });
  });

  it("plage libre : ordre corrigé, dates invalides refusées, plafond d'un an", () => {
    expect(resolveReportPeriod({ period: "custom", from: "2026-11-10", to: "2026-11-01" }, TODAY)).toMatchObject({
      from: "2026-11-01",
      to: "2026-11-10",
      days: 10,
    });
    expect(resolveReportPeriod({ period: "custom", from: "2026-02-30", to: "2026-03-01" }, TODAY).preset).toBe("today");
    const long = resolveReportPeriod({ period: "custom", from: "2024-01-01", to: "2026-11-29" }, TODAY);
    expect(long.days).toBe(366);
    expect(long.granularity).toBe("month");
    expect(resolveReportPeriod({ period: "n'importe quoi" }, TODAY).preset).toBe("today");
  });

  it("seaux : jours, semaines (lundi), mois, sans trou", () => {
    expect(listBuckets({ from: "2026-11-27", to: "2026-11-29" }, "day")).toEqual(["2026-11-27", "2026-11-28", "2026-11-29"]);
    expect(bucketStart("2026-11-29", "week")).toBe("2026-11-23");
    expect(listBuckets({ from: "2026-10-01", to: "2026-12-31" }, "month")).toEqual(["2026-10-01", "2026-11-01", "2026-12-01"]);
    expect(listBuckets({ from: "2026-10-01", to: "2026-12-31" }, "week")).toHaveLength(14);
  });
});
