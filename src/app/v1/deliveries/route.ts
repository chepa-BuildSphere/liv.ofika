import { db } from "@/db";
import {
  handleV1CreateDelivery,
  handleV1ListDeliveries,
} from "@/lib/api-keys/v1-handlers";
import {
  jsonV1Response,
  readJsonBody,
  readV1RequestContext,
  requireV1ApiKey,
} from "@/lib/api-keys/v1-http";
import { emitDurationMs, emitMetric } from "@/lib/metrics";

export async function GET(req: Request) {
  const startedAt = performance.now();
  let outcome = "error";
  let envTag = "unknown";

  try {
    const auth = await requireV1ApiKey(req);
    if (!auth.ok) {
      outcome = "auth_error";
      emitMetric("api.v1.request", 1, { route: "/v1/deliveries", method: "GET", outcome, env: envTag });
      return auth.response;
    }

    envTag = auth.apiKey.isTest ? "test" : "live";
    const { searchParams } = new URL(req.url);
    const res = await handleV1ListDeliveries(db, auth.apiKey, {
      status: searchParams.get("status"),
      courierId: searchParams.get("courier_id") ?? searchParams.get("courierId"),
      date: searchParams.get("date"),
      from: searchParams.get("from"),
      to: searchParams.get("to"),
      reference: searchParams.get("reference"),
    });
    outcome = res.status < 400 ? "success" : "client_error";
    emitMetric("api.v1.request", 1, { route: "/v1/deliveries", method: "GET", outcome, env: envTag });
    return jsonV1Response(res);
  } finally {
    emitDurationMs("api.v1.duration_ms", startedAt, { route: "/v1/deliveries", method: "GET", outcome, env: envTag });
  }
}

export async function POST(req: Request) {
  const startedAt = performance.now();
  let outcome = "error";
  let envTag = "unknown";

  try {
    const auth = await requireV1ApiKey(req);
    if (!auth.ok) {
      outcome = "auth_error";
      emitMetric("api.v1.request", 1, { route: "/v1/deliveries", method: "POST", outcome, env: envTag });
      return auth.response;
    }

    envTag = auth.apiKey.isTest ? "test" : "live";
    const parsed = await readJsonBody(req);
    if (!parsed.ok) {
      outcome = "client_error";
      emitMetric("api.v1.request", 1, { route: "/v1/deliveries", method: "POST", outcome, env: envTag });
      return parsed.response;
    }

    const ctx = await readV1RequestContext(req);
    const res = await handleV1CreateDelivery(db, auth.apiKey, parsed.body, {
      idempotencyKey: ctx.idempotencyKey,
      rawBody: parsed.rawBody,
      meta: ctx.meta,
    });
    outcome = res.status < 400 ? "success" : "client_error";
    emitMetric("api.v1.request", 1, { route: "/v1/deliveries", method: "POST", outcome, env: envTag });
    return jsonV1Response(res);
  } finally {
    emitDurationMs("api.v1.duration_ms", startedAt, { route: "/v1/deliveries", method: "POST", outcome, env: envTag });
  }
}
