import { NextResponse } from "next/server";
import { db } from "@/db";
import { handleV1ImportDeliveries } from "@/lib/api-keys/v1-handlers";
import {
  jsonV1Response,
  readV1RequestContext,
  requireV1ApiKey,
} from "@/lib/api-keys/v1-http";
import { emitDurationMs, emitMetric } from "@/lib/metrics";

const MAX_CSV_BODY_BYTES = 2 * 1024 * 1024;

export async function POST(req: Request) {
  const startedAt = performance.now();
  let outcome = "error";
  let envTag = "unknown";

  try {
    const auth = await requireV1ApiKey(req);
    if (!auth.ok) {
      outcome = "auth_error";
      emitMetric("api.v1.request", 1, { route: "/v1/deliveries/import", method: "POST", outcome, env: envTag });
      return auth.response;
    }

    envTag = auth.apiKey.isTest ? "test" : "live";
    const rawBody = await req.text();
    if (Buffer.byteLength(rawBody, "utf8") > MAX_CSV_BODY_BYTES) {
      outcome = "payload_too_large";
      emitMetric("api.v1.request", 1, { route: "/v1/deliveries/import", method: "POST", outcome, env: envTag });
      return NextResponse.json(
        {
          error: {
            code: "PAYLOAD_TOO_LARGE",
            message: "Le fichier CSV dépasse la taille maximale autorisée (2 Mo).",
          },
        },
        { status: 413, headers: { "Cache-Control": "no-store" } },
      );
    }
    const contentType = req.headers.get("content-type") ?? "";
    let csvText = rawBody;

    if (contentType.includes("application/json")) {
      try {
        const parsed = JSON.parse(rawBody || "{}") as Record<string, unknown>;
        const rawCsv = parsed.csv ?? parsed.csv_text ?? parsed.csvText;
        csvText = typeof rawCsv === "string" ? rawCsv : "";
      } catch {
        outcome = "client_error";
        emitMetric("api.v1.request", 1, { route: "/v1/deliveries/import", method: "POST", outcome, env: envTag });
        return NextResponse.json(
          { error: { code: "INVALID_JSON", message: "Corps JSON invalide." } },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        );
      }
    }

    const ctx = await readV1RequestContext(req);
    const res = await handleV1ImportDeliveries(db, auth.apiKey, csvText, {
      idempotencyKey: ctx.idempotencyKey,
      rawBody,
      meta: ctx.meta,
    });
    outcome = res.status < 400 ? "success" : "client_error";
    emitMetric("api.v1.request", 1, { route: "/v1/deliveries/import", method: "POST", outcome, env: envTag });
    return jsonV1Response(res);
  } finally {
    emitDurationMs("api.v1.duration_ms", startedAt, { route: "/v1/deliveries/import", method: "POST", outcome, env: envTag });
  }
}
