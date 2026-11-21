import "server-only";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { getRequestMeta } from "@/lib/request-meta";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { authenticateApiKey, type AuthenticatedApiKey } from "./api-keys";
import type { V1JsonResult } from "./v1-handlers";

const MAX_JSON_BODY_BYTES = 512 * 1024;

const AUTH_ERROR_MESSAGE = {
  INVALID_KEY: "Clé API manquante ou invalide (attendu : Authorization: Bearer <clé>).",
  REVOKED_KEY: "Cette clé API a été révoquée.",
  COMPANY_SUSPENDED: "L'entreprise associée à cette clé API est suspendue.",
} as const;

function readClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function requireV1ApiKey(
  req: Request,
): Promise<{ ok: true; apiKey: AuthenticatedApiKey } | { ok: false; response: NextResponse }> {
  const ip = readClientIp(req);
  const ipLimit = checkRateLimit(`v1:ip:${ip}`, { limit: 180, windowMs: 60_000 });
  if (!ipLimit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Trop de requêtes API. Veuillez réessayer dans quelques instants.",
          },
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(ipLimit.retryAfterSeconds),
          },
        },
      ),
    };
  }

  const auth = await authenticateApiKey(db, req.headers.get("authorization"));
  if (!auth.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: auth.error,
            message: AUTH_ERROR_MESSAGE[auth.error],
          },
        },
        {
          status: auth.error === "COMPANY_SUSPENDED" ? 403 : 401,
          headers: { "Cache-Control": "no-store" },
        },
      ),
    };
  }

  const keyLimit = checkRateLimit(`v1:key:${auth.apiKey.id}`, { limit: 120, windowMs: 60_000 });
  if (!keyLimit.allowed) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Limite de requêtes atteinte pour cette clé API.",
          },
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(keyLimit.retryAfterSeconds),
          },
        },
      ),
    };
  }

  return { ok: true, apiKey: auth.apiKey };
}

export async function readJsonBody(
  req: Request,
): Promise<
  | { ok: true; body: Record<string, unknown>; rawBody: string }
  | { ok: false; response: NextResponse }
> {
  const rawBody = await req.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_JSON_BODY_BYTES) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "PAYLOAD_TOO_LARGE",
            message: "Le corps de la requête dépasse la taille maximale autorisée (512 Ko).",
          },
        },
        { status: 413, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
  if (!rawBody.trim()) {
    return { ok: true, body: {}, rawBody: "" };
  }
  try {
    const parsed = JSON.parse(rawBody) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        ok: false,
        response: NextResponse.json(
          {
            error: {
              code: "INVALID_JSON",
              message: "Le corps de la requête doit être un objet JSON.",
            },
          },
          { status: 400, headers: { "Cache-Control": "no-store" } },
        ),
      };
    }
    return { ok: true, body: parsed as Record<string, unknown>, rawBody };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: {
            code: "INVALID_JSON",
            message: "Corps JSON invalide.",
          },
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      ),
    };
  }
}

export async function readV1RequestContext(req: Request) {
  const meta = await getRequestMeta();
  return {
    idempotencyKey: req.headers.get("idempotency-key"),
    meta: { ip: meta.ip, userAgent: meta.userAgent },
  };
}

export function jsonV1Response(result: V1JsonResult): NextResponse {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (result.replayed) {
    headers["X-Idempotency-Replayed"] = "true";
  }
  return NextResponse.json(result.body, { status: result.status, headers });
}
