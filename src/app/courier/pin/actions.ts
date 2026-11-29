"use server";

import { db } from "@/db";
import { changeCourierPin, type ChangePinResult } from "@/lib/auth/courier";
import { readCourierToken, requireCourier } from "@/lib/auth/courier-session";
import { emitMetric } from "@/lib/metrics";
import { getRequestMeta } from "@/lib/request-meta";

export type ChangePinState = { status: "idle" } | { status: "error"; message: string } | { status: "done"; message: string };

const MESSAGES: Record<Exclude<ChangePinResult, { ok: true }>["problem"], string> = {
  WRONG_CURRENT: "Votre code PIN actuel est incorrect.",
  LOCKED: "Trop de codes faux : réessayez dans 15 minutes.",
  SAME: "Le nouveau code PIN doit être différent de l'actuel.",
  FORMAT: "Le nouveau code PIN doit faire exactement 6 chiffres.",
  WEAK: "Ce code PIN est trop facile à deviner (ex. 123456, 000000). Choisissez-en un autre.",
  MISMATCH: "Les deux nouveaux codes PIN ne sont pas identiques.",
};

export async function changePinAction(_prev: ChangePinState, formData: FormData): Promise<ChangePinState> {
  const courier = await requireCourier();
  const result = await changeCourierPin(
    db,
    courier.id,
    {
      currentPin: String(formData.get("currentPin") ?? ""),
      newPin: String(formData.get("newPin") ?? ""),
      newPinConfirmation: String(formData.get("newPinConfirmation") ?? ""),
    },
    await readCourierToken(),
    await getRequestMeta(),
  );

  if (!result.ok) {
    emitMetric("courier.pin_change", 1, { outcome: result.problem.toLowerCase() });
    return { status: "error", message: MESSAGES[result.problem] };
  }
  emitMetric("courier.pin_change", 1, { outcome: "success" });
  return {
    status: "done",
    message:
      result.revokedSessions > 0
        ? "Code PIN modifié. Vos autres appareils ont été déconnectés."
        : "Code PIN modifié. Utilisez-le à votre prochaine connexion.",
  };
}
