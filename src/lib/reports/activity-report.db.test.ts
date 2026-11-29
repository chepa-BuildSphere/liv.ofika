// Rapport d'activité sur la base réelle : une journée type, chaque test annulé (rollback).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { db, pool } from "@/db";
import { companies, userRoles, users } from "@/db/schema";
import type { Executor } from "@/lib/audit";
import type { CompanyUserIdentity } from "@/lib/auth/company-user";
import type { CourierIdentity } from "@/lib/auth/courier";
import { userActor } from "@/lib/auth/permissions";
import { addCourier } from "@/lib/couriers/couriers";
import {
  assignCourier,
  cancelDelivery,
  confirmCourierPickup,
  createDelivery,
  declareCourierArrived,
  issueDeliveryQrToken,
  scanDeliveryQrToken,
  verifyDeliveryHandoverCode,
} from "@/lib/deliveries/deliveries";
import { chooseCourierAfterFailure, declareCourierFailure, receiveDeliveryReturn } from "@/lib/deliveries/failure-return";
import { getActivityReport } from "./activity-report";
import { resolveReportPeriod } from "./period";
import { buildReportCsv, csvCell } from "./report-export";

class Rollback extends Error {}
async function inRolledBackTx(fn: (tx: Executor) => Promise<void>) {
  await db
    .transaction(async (tx) => {
      await fn(tx);
      throw new Rollback();
    })
    .catch((e) => {
      if (!(e instanceof Rollback)) throw e;
    });
}

const uid = () => crypto.randomUUID();
const KEY = Buffer.alloc(32, 7);

async function company(tx: Executor, name: string, role: "COMPANY_ADMIN" | "RETURNS_OFFICER" = "COMPANY_ADMIN") {
  const [c] = await tx.insert(companies).values({ name, slug: `${name.toLowerCase()}-${uid()}`, pricePerDelivery: 200 }).returning();
  const [u] = await tx
    .insert(users)
    .values({ companyId: c.id, name: `Admin ${name}`, email: `${uid()}@ex.ci`, activatedAt: new Date(), isActive: true })
    .returning();
  await tx.insert(userRoles).values({ userId: u.id, role });
  const actor: CompanyUserIdentity = { id: u.id, name: u.name, email: u.email, companyId: c.id, companyName: c.name, roles: [role] };
  return actor;
}

beforeAll(() => {
  if (process.env.NEON_BRANCH === "production") throw new Error("Tests base interdits sur production");
});
afterAll(async () => {
  await pool.end();
});

describe("rapport d'activité (base réelle)", () => {
  it("résume une journée : envoyés, livrés, encaissé par mode, échec + retour reçu, annulé, par livreur", async () => {
    await inRolledBackTx(async (tx) => {
      const a = await company(tx, "Alpha");
      const c = await addCourier(tx, a, { name: "Koffi Rapport", phone: `07 9${String(Date.now()).slice(-7)}`, employmentType: "EMPLOYEE" });
      const courier: CourierIdentity = { id: c.courierId, name: c.name, phone: c.phone, deviceFingerprint: "fp-l", companies: [{ id: a.companyId, name: a.companyName }] };
      const mk = (ref: string, amount?: number) =>
        createDelivery(tx, a, { reference: ref, recipientName: "Awa", recipientPhone: "07 81 22 33 44", address: "Cocody", amountToCollect: amount ?? null });

      // 1) Livrée et payée par Wave (18 500 attendus, 18 000 encaissés)
      const d1 = await mk("R-OK", 18_500);
      // 2) Échec puis retour reçu au magasin
      const d2 = await mk("R-RET", 12_000);
      // 3) Annulée avant départ ; 4) simplement créée
      const d3 = await mk("R-ANN");
      await mk("R-NEW");

      for (const d of [d1, d2]) await assignCourier(tx, a, d.id, c.courierId);
      await confirmCourierPickup(tx, courier, [d1.id, d2.id]);

      await declareCourierArrived(tx, courier, d1.id, { lat: 5.35, lng: -3.98, accuracy: 10 });
      const qr = await issueDeliveryQrToken(tx, courier, d1.id);
      const scan = await scanDeliveryQrToken(tx, qr.token, { deviceFingerprint: "fp-client", gps: { lat: 5.35, lng: -3.98 } }, KEY);
      if (!scan.ok || scan.state !== "CODE_ISSUED") throw new Error("scan");
      const ok = await verifyDeliveryHandoverCode(
        tx,
        courier,
        { deliveryId: d1.id, code: scan.handoverCode, gps: { lat: 5.35, lng: -3.98 }, amountCollected: 18_000, paymentMethod: "WAVE" },
        KEY,
      );
      expect(ok.ok).toBe(true);

      await declareCourierArrived(tx, courier, d2.id, { lat: 5.3, lng: -4.0, accuracy: 10 });
      await declareCourierFailure(tx, courier, { deliveryId: d2.id, failureReason: "RECIPIENT_ABSENT", gps: { lat: 5.3, lng: -4.0 } });
      await chooseCourierAfterFailure(tx, courier, d2.id, "RETURN_TO_DEPOT");
      await receiveDeliveryReturn(tx, a, { deliveryId: d2.id, condition: "GOOD" });

      await cancelDelivery(tx, a, d3.id, "Client a annulé");

      const period = resolveReportPeriod({ period: "today" });
      const r = await getActivityReport(tx, userActor(a), a.companyId, period);

      expect(r.counters).toMatchObject({
        created: 4,
        pickedUp: 2,
        delivered: 1,
        failed: 1,
        returning: 1,
        returnReceived: 1,
        cancelled: 1,
      });
      expect(r.successRatePercent).toBe(50);
      expect(r.money).toEqual({ expected: 18_500, collected: 18_000, billed: 200 });
      expect(r.byPaymentMethod).toEqual([{ method: "WAVE", amount: 18_000, count: 1 }]);
      expect(r.couriers).toHaveLength(1);
      expect(r.couriers[0]).toMatchObject({ name: "Koffi Rapport", collected: 18_000 });
      expect(r.couriers[0].counters).toMatchObject({ delivered: 1, failed: 1, returnReceived: 1 });
      expect(r.buckets).toHaveLength(1);
      expect(r.buckets[0].counters.delivered).toBe(1);
      expect(r.activities.length).toBeGreaterThan(10);
      expect(r.activities.some((x) => x.reference === "R-OK" && x.label === "Livraison effectuée")).toBe(true);

      // Export : 4 livraisons, en-tête Excel, montants et libellés en français
      const { csv, count } = await buildReportCsv(tx, userActor(a), a.companyId, period);
      expect(count).toBe(4);
      expect(csv.charCodeAt(0)).toBe(0xfeff); // BOM : Excel lit bien les accents
      expect(csv.slice(1).startsWith("Référence;")).toBe(true);
      const okLine = csv.split(/\r?\n/).find((x) => x.startsWith("R-OK;")) ?? "";
      expect(okLine).toContain(";Livré;Koffi Rapport;");
      expect(okLine).toContain(";18500;18000;Wave;");

      // Hier : rien
      const y = await getActivityReport(tx, userActor(a), a.companyId, resolveReportPeriod({ period: "yesterday" }));
      expect(y.counters.created).toBe(0);
      expect(y.money.collected).toBe(0);
    });
  });

  it("cloisonnement : une autre entreprise ne voit rien ; le responsable retours n'a pas accès", async () => {
    await inRolledBackTx(async (tx) => {
      const a = await company(tx, "Alpha");
      const b = await company(tx, "Beta");
      await createDelivery(tx, a, { reference: "R-A", recipientName: "Awa", recipientPhone: "07 81 22 33 44", address: "Cocody" });
      const period = resolveReportPeriod({ period: "week" });

      const rb = await getActivityReport(tx, userActor(b), b.companyId, period);
      expect(rb.counters.created).toBe(0);
      expect(rb.activities).toHaveLength(0);

      await expect(getActivityReport(tx, userActor(b), a.companyId, period)).rejects.toThrow();

      const returns = await company(tx, "Gamma", "RETURNS_OFFICER");
      await expect(getActivityReport(tx, userActor(returns), returns.companyId, period)).rejects.toThrow();
    });
  });
});

describe("export CSV", () => {
  it("neutralise les formules et échappe les séparateurs", () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell("-12")).toBe("'-12");
    expect(csvCell("Cocody; Angré")).toBe('"Cocody; Angré"');
    expect(csvCell(null)).toBe("");
    expect(csvCell(18500)).toBe("18500");
  });
});
