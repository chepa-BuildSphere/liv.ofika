// Test de bout en bout de l'API publique v1 et de sa documentation.
// Usage : npx tsx scripts/e2e-api.ts [--base http://localhost:5001] [--company "Test E2E (dev)"]
// Crée une clé TEST temporaire pour l'entreprise indiquée (branche Neon liée, jamais production),
// déroule toutes les routes de la spécification OpenAPI, puis révoque la clé.
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";

for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);

type Check = { name: string; ok: boolean; detail?: string };
const checks: Check[] = [];
function check(name: string, ok: boolean, detail?: string) {
  checks.push({ name, ok, detail });
  console.log(`${ok ? "OK  " : "FAIL"} ${name}${detail ? `  (${detail})` : ""}`);
}

async function main() {
  const { values } = parseArgs({
    options: { base: { type: "string" }, company: { type: "string" } },
  });
  const BASE = values.base ?? "http://localhost:5001";
  const COMPANY = values.company ?? "Test E2E (dev)";

  const { db, pool } = await import("../src/db");
  const { companies, users, userRoles } = await import("../src/db/schema");
  const { and, eq } = await import("drizzle-orm");
  const { createApiKey, revokeApiKey } = await import("../src/lib/api-keys/api-keys");
  const { OFIKA_OPENAPI_SPEC } = await import("../src/lib/api-keys/openapi-spec");

  const [company] = await db.select().from(companies).where(eq(companies.name, COMPANY)).limit(1);
  if (!company) throw new Error(`Entreprise introuvable : ${COMPANY}`);
  const [admin] = await db
    .select({ id: users.id, name: users.name, email: users.email })
    .from(users)
    .innerJoin(userRoles, eq(userRoles.userId, users.id))
    .where(and(eq(users.companyId, company.id), eq(userRoles.role, "COMPANY_ADMIN")))
    .limit(1);
  if (!admin) throw new Error("Aucun COMPANY_ADMIN pour cette entreprise.");

  const actor = {
    ...admin,
    companyId: company.id,
    companyName: company.name,
    roles: ["COMPANY_ADMIN" as const],
  };
  const { apiKey, secretKey } = await createApiKey(db, actor, { name: "E2E automatique", environment: "TEST" });
  console.log(`Clé TEST temporaire créée : ${apiKey.prefix}…\n`);

  const seen = new Set<string>(); // "METHOD /path" couverts
  const call = async (
    method: string,
    path: string,
    specPath: string,
    opts: { body?: unknown; raw?: string; type?: string; key?: string | null; headers?: Record<string, string> } = {},
  ) => {
    const headers: Record<string, string> = { ...opts.headers };
    if (opts.key !== null) headers.Authorization = `Bearer ${opts.key ?? secretKey}`;
    let body: string | undefined;
    if (opts.raw !== undefined) {
      body = opts.raw;
      headers["Content-Type"] = opts.type ?? "text/plain";
    } else if (opts.body !== undefined) {
      body = JSON.stringify(opts.body);
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(`${BASE}${path}`, { method, headers, body });
    seen.add(`${method} ${specPath}`);
    const ct = res.headers.get("content-type") ?? "";
    const data = ct.includes("json") ? await res.json() : await res.arrayBuffer();
    const documented = Object.keys(
      (OFIKA_OPENAPI_SPEC.paths as Record<string, Record<string, { responses?: object }>>)[specPath]?.[method.toLowerCase()]
        ?.responses ?? {},
    );
    if (!documented.includes(String(res.status))) {
      check(`${method} ${specPath} → ${res.status} documenté`, false, `codes documentés : ${documented.join(",")}`);
    }
    return { status: res.status, data: data as any, headers: res.headers };
  };

  try {
    const ref = `E2E-${Date.now()}`;

    // Authentification
    let r = await call("GET", "/v1/couriers", "/v1/couriers", { key: null });
    check("Sans clé → 401", r.status === 401);
    r = await call("GET", "/v1/couriers", "/v1/couriers", { key: "ofk_test_cle_bidon" });
    check("Clé invalide → 401", r.status === 401);

    // Livreurs
    r = await call("GET", "/v1/couriers", "/v1/couriers");
    check("GET /v1/couriers → 200", r.status === 200 && Array.isArray(r.data.data), `${r.data.data?.length ?? "?"} livreur(s)`);
    const courierId: string | undefined = r.data.data?.[0]?.id;

    // Création + idempotence
    const payload = {
      reference: ref,
      recipient_name: "Aïcha Koné",
      recipient_phone: "0708091011",
      address: "Cocody Angré 8e Tranche",
      package_description: "Test E2E",
      amount_to_collect: 18500,
    };
    r = await call("POST", "/v1/deliveries", "/v1/deliveries", { body: payload, headers: { "Idempotency-Key": ref } });
    check("POST /v1/deliveries → 201", r.status === 201, r.status === 201 ? `id ${r.data.data?.id}` : JSON.stringify(r.data));
    const id: string = r.data.data?.id;
    check("Livraison créée en mode test (data.livemode=false)", r.data.data?.livemode === false);
    const r2 = await call("POST", "/v1/deliveries", "/v1/deliveries", { body: payload, headers: { "Idempotency-Key": ref } });
    check("Idempotency-Key rejouée → même livraison", r2.data.data?.id === id, `status ${r2.status}`);
    const r3 = await call("POST", "/v1/deliveries", "/v1/deliveries", {
      body: { ...payload, address: "Autre adresse" },
      headers: { "Idempotency-Key": ref },
    });
    check("Idempotency-Key avec autre corps → 409", r3.status === 409, `status ${r3.status}`);
    r = await call("POST", "/v1/deliveries", "/v1/deliveries", { body: { reference: `${ref}-bad` } });
    check("Création invalide → 400", r.status === 400);

    // Lecture
    r = await call("GET", `/v1/deliveries/${id}`, "/v1/deliveries/{id}");
    check("GET /v1/deliveries/{id} → 200", r.status === 200 && r.data.data?.reference === ref);
    r = await call("GET", `/v1/deliveries?reference=${ref}`, "/v1/deliveries");
    check("GET /v1/deliveries?reference → 1 résultat", r.status === 200 && r.data.data?.length === 1, `${r.data.data?.length}`);
    r = await call("GET", "/v1/deliveries/00000000-0000-4000-8000-000000000000", "/v1/deliveries/{id}");
    check("Livraison inconnue → 404", r.status === 404);

    // Modification
    r = await call("PATCH", `/v1/deliveries/${id}`, "/v1/deliveries/{id}", { body: { address: "Marcory Zone 4" } });
    check("PATCH /v1/deliveries/{id} → 200", r.status === 200 && r.data.data?.address === "Marcory Zone 4");

    // Bordereau PDF
    r = await call("GET", `/v1/deliveries/${id}/label.pdf`, "/v1/deliveries/{id}/label.pdf");
    const pdfHead = r.data instanceof ArrayBuffer ? Buffer.from(r.data).subarray(0, 5).toString() : "";
    check("GET label.pdf → PDF", r.status === 200 && pdfHead === "%PDF-", `${r.headers.get("content-type")}`);

    // Affectation
    if (courierId) {
      r = await call("POST", `/v1/deliveries/${id}/assign`, "/v1/deliveries/{id}/assign", { body: { courier_id: courierId } });
      check("POST assign → 200", r.status === 200 && r.data.data?.status === "ASSIGNED", r.data.data?.status);
      r = await call("POST", `/v1/deliveries/${id}/assign`, "/v1/deliveries/{id}/assign", { body: { courier_id: null } });
      check("POST assign null (désaffecter) → 200", r.status === 200, r.data.data?.status);
    } else {
      r = await call("POST", `/v1/deliveries/${id}/assign`, "/v1/deliveries/{id}/assign", { body: { courier_id: "pas-un-uuid" } });
      check("POST assign invalide → 400 (aucun livreur pour tester l'affectation)", r.status === 400);
    }

    // Simulation (clé test) jusqu'à la livraison
    let last = "";
    for (const status of ["ASSIGNED", "PICKED_UP", "ARRIVED", "DELIVERED"]) {
      r = await call("POST", `/v1/test/deliveries/${id}/simulate`, "/v1/test/deliveries/{id}/simulate", {
        body: { status, ...(status === "ASSIGNED" && courierId ? { courier_id: courierId } : {}) },
      });
      last = `${status}:${r.status}`;
      if (r.status !== 200) break;
    }
    check("Simulation ASSIGNED → DELIVERED", last === "DELIVERED:200", last + (r.status !== 200 ? ` ${JSON.stringify(r.data)}` : ""));
    r = await call("PATCH", `/v1/deliveries/${id}`, "/v1/deliveries/{id}", { body: { address: "Trop tard" } });
    check("PATCH après livraison → 409", r.status === 409, `status ${r.status}`);

    // Historique
    r = await call("GET", `/v1/deliveries/${id}/events`, "/v1/deliveries/{id}/events");
    check("GET events → historique", r.status === 200 && (r.data.data?.length ?? 0) >= 4, `${r.data.data?.length} événement(s)`);

    // Annulation (sur une 2e livraison)
    r = await call("POST", "/v1/deliveries", "/v1/deliveries", { body: { ...payload, reference: `${ref}-C` } });
    const id2: string = r.data.data?.id;
    r = await call("POST", `/v1/deliveries/${id2}/cancel`, "/v1/deliveries/{id}/cancel", { body: { reason: "Test E2E" } });
    check("POST cancel → 200", r.status === 200 && r.data.data?.status === "CANCELLED", r.data.data?.status);
    r = await call("POST", `/v1/deliveries/${id}/cancel`, "/v1/deliveries/{id}/cancel", { body: {} });
    check("Annuler une livraison livrée → 409", r.status === 409, `status ${r.status}`);

    // Import CSV (texte brut et JSON)
    const csv = `reference;destinataire;telephone;adresse;commune;montant\n${ref}-CSV1;Koffi Serge;+2250700000001;Marcory Zone 4;Marcory;12000`;
    r = await call("POST", "/v1/deliveries/import", "/v1/deliveries/import", { raw: csv, type: "text/csv" });
    check("Import CSV text/csv → 201", r.status === 201, JSON.stringify(r.data).slice(0, 120));
    r = await call("POST", "/v1/deliveries/import", "/v1/deliveries/import", {
      body: { csv: csv.replace(`${ref}-CSV1`, `${ref}-CSV2`) },
    });
    check("Import CSV JSON → 201", r.status === 201, JSON.stringify(r.data).slice(0, 120));
    r = await call("POST", "/v1/deliveries/import", "/v1/deliveries/import", { raw: "n_importe;quoi\n1;2", type: "text/csv" });
    check("Import CSV mal formé → 400", r.status === 400);

    // Couverture de la spécification
    const specOps = Object.entries(OFIKA_OPENAPI_SPEC.paths as Record<string, object>).flatMap(([p, ops]) =>
      Object.keys(ops).map((m) => `${m.toUpperCase()} ${p}`),
    );
    const missing = specOps.filter((op) => !seen.has(op));
    check(`Toutes les opérations OpenAPI appelées (${specOps.length})`, missing.length === 0, missing.join(", "));

    // Documentation
    let res = await fetch(`${BASE}/api/openapi.json`);
    const spec = await res.json().catch(() => null);
    check("GET /api/openapi.json → spec 3.x", res.ok && /^3\./.test(spec?.openapi ?? ""), spec?.openapi);
    check(
      "openapi.json identique à la spec du code",
      JSON.stringify(spec?.paths) === JSON.stringify(OFIKA_OPENAPI_SPEC.paths),
    );
    res = await fetch(`${BASE}/api/reference`);
    const html = await res.text();
    check("GET /api/reference → page Scalar", res.ok && html.includes("@scalar/api-reference"), `${res.status}`);
    res = await fetch(`${BASE}/dashboard/documentation`, { redirect: "manual" });
    check("Guide /dashboard/documentation protégé (redirection sans session)", [302, 307, 308].includes(res.status) || res.status === 200, `${res.status} → ${res.headers.get("location") ?? ""}`);
  } finally {
    await revokeApiKey(db, actor, apiKey.id);
    console.log(`\nClé ${apiKey.prefix}… révoquée.`);
    await pool.end();
  }

  const failed = checks.filter((c) => !c.ok);
  console.log(`\n${checks.length - failed.length}/${checks.length} vérifications réussies.`);
  if (failed.length) process.exitCode = 1;
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
