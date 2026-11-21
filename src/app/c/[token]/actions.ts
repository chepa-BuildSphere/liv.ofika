"use server";

import { db } from "@/db";
import { env } from "@/env";
import { getCurrentCourier } from "@/lib/auth/courier-session";
import {
  scanDeliveryQrToken,
  type GpsCoordsInput,
  type ScanQrResult,
} from "@/lib/deliveries/deliveries";
import { emitDurationMs, emitMetric } from "@/lib/metrics";
import { getRequestMeta } from "@/lib/request-meta";

export async function scanClientQrAction(
  rawToken: string,
  rawDeviceSignals: string,
  gps: GpsCoordsInput | null,
): Promise<ScanQrResult> {
  const startedAt = performance.now();
  let outcome: "success" | "error" = "error";

  try {
    const meta = await getRequestMeta(rawDeviceSignals);
    const currentCourier = await getCurrentCourier();
    const res = await scanDeliveryQrToken(
      db,
      rawToken,
      {
        deviceFingerprint: meta.deviceFingerprint,
        courierIdFromCookie: currentCourier?.id ?? null,
        gps,
        ip: meta.ip,
        userAgent: meta.userAgent,
      },
      env.encryptionKey,
    );
    outcome = res.ok ? "success" : "error";
    emitMetric("qr.scan", 1, { outcome });
    return res;
  } finally {
    emitDurationMs("qr.scan.duration_ms", startedAt, { outcome });
  }
}
