import { NextResponse } from "next/server";
import { dispatchMcpRequest } from "@/mcp/dispatcher";
import { MCP_PROTOCOL_VERSION, MCP_SERVER_NAME, MCP_SERVER_VERSION, type JsonRpcRequest } from "@/mcp/types";
import { extractBearerToken } from "@/lib/api-keys/api-keys";
import { emitDurationMs, emitMetric } from "@/lib/metrics";
import { checkRateLimit } from "@/lib/security/rate-limit";

const MAX_MCP_BODY_BYTES = 512 * 1024;

function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * Endpoint HTTP officiel du serveur MCP Ofika Delivery.
 * Permet aux agents distants d'interagir via le protocole MCP sur HTTP POST.
 */
export async function GET() {
  return NextResponse.json(
    {
      name: MCP_SERVER_NAME,
      version: MCP_SERVER_VERSION,
      protocolVersion: MCP_PROTOCOL_VERSION,
      status: "online",
      transports: ["stdio", "http"],
      endpoints: {
        http: "/api/mcp",
        stdio: "npx tsx src/mcp/server.ts",
        documentation: "/api/reference",
      },
      capabilities: {
        tools: true,
        resources: true,
        prompts: true,
      },
    },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

export async function POST(req: Request) {
  const startedAt = performance.now();
  let outcome = "error";

  const ip = getClientIp(req);
  const limitRes = checkRateLimit(`mcp:${ip}`, { limit: 60, windowMs: 60_000 });
  if (!limitRes.allowed) {
    outcome = "rate_limited";
    emitMetric("mcp.request", 1, { outcome });
    emitDurationMs("mcp.duration_ms", startedAt, { outcome });
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32000,
          message: "Trop de requetes MCP. Veuillez reessayer dans quelques instants.",
        },
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limitRes.retryAfterSeconds),
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  try {
    const authHeader = req.headers.get("authorization");
    const token = extractBearerToken(authHeader);

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_MCP_BODY_BYTES) {
      outcome = "payload_too_large";
      emitMetric("mcp.request", 1, { outcome });
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: "Charge utile JSON-RPC trop volumineuse.",
          },
        },
        {
          status: 413,
          headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
        },
      );
    }

    const body = JSON.parse(rawText) as JsonRpcRequest;

    if (!body || typeof body !== "object" || body.jsonrpc !== "2.0") {
      outcome = "client_error";
      emitMetric("mcp.request", 1, { outcome });
      return NextResponse.json(
        {
          jsonrpc: "2.0",
          id: null,
          error: {
            code: -32600,
            message: "Requete JSON-RPC 2.0 invalide. Le champ 'jsonrpc' doit valoir '2.0'.",
          },
        },
        {
          status: 400,
          headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
        },
      );
    }

    // Passe le jeton uniquement dans le contexte de cette requete (jamais via process.env).
    const response = await dispatchMcpRequest(body, {
      apiKeyToken: token,
      disableEnvFallback: true,
    });

    outcome = "success";
    emitMetric("mcp.request", 1, { outcome });

    if (response === null) {
      return new Response(null, { status: 204 });
    }

    return NextResponse.json(response, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "X-MCP-Protocol": MCP_PROTOCOL_VERSION,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    outcome = "parse_error";
    emitMetric("mcp.request", 1, { outcome });
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: "Requete JSON-RPC invalide ou malformee.",
        },
      },
      {
        status: 400,
        headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
      },
    );
  } finally {
    emitDurationMs("mcp.duration_ms", startedAt, { outcome });
  }
}
