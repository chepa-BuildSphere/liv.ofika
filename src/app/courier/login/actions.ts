"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { loginCourier, logoutCourier } from "@/lib/auth/courier";
import { clearCourierCookie, readCourierToken, setCourierCookie } from "@/lib/auth/courier-session";
import { emitDurationMs, emitMetric } from "@/lib/metrics";
import { getRequestMeta } from "@/lib/request-meta";

export type CourierLoginState = { error?: string; phone?: string };

export async function courierLoginAction(_prev: CourierLoginState, formData: FormData): Promise<CourierLoginState> {
  const startedAt = performance.now();
  const phone = String(formData.get("phone") ?? "");
  const pin = String(formData.get("pin") ?? "");
  let outcome: "success" | "locked" | "invalid" | "error" = "error";

  try {
    const result = await loginCourier(db, phone, pin, await getRequestMeta(formData.get("deviceSignals")));

    if (!result.ok) {
      outcome = result.error === "LOCKED" ? "locked" : "invalid";
      emitMetric("courier.login", 1, { outcome });
      if (result.error === "LOCKED") {
        const at = result.lockedUntil?.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Abidjan" });
        return { error: `Trop de codes faux : compte bloqué jusqu'à ${at}. Réessayez ensuite.`, phone };
      }
      return { error: "Numéro ou code PIN incorrect.", phone };
    }

    outcome = "success";
    emitMetric("courier.login", 1, { outcome: "success" });
    await setCourierCookie(result.token, result.expiresAt);
  } finally {
    emitDurationMs("courier.login.duration_ms", startedAt, { outcome });
  }

  redirect("/courier");
}

export async function courierLogoutAction() {
  emitMetric("courier.logout", 1);
  await logoutCourier(db, await readCourierToken(), await getRequestMeta());
  await clearCourierCookie();
  redirect("/courier/login");
}
