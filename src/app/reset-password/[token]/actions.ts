"use server";

import { db } from "@/db";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/activation";
import { resetPassword, type ResetResult } from "@/lib/auth/password-reset";
import { emitMetric } from "@/lib/metrics";
import { getRequestMeta } from "@/lib/request-meta";

export type ResetState = { status: "idle" } | { status: "error"; message: string } | { status: "done" };

const MESSAGES: Record<Exclude<ResetResult, { ok: true }>["problem"], string> = {
  INVALID: "Ce lien n'est pas valide. Il a peut-être été remplacé par un lien plus récent.",
  EXPIRED: "Ce lien a expiré (il est valable 1 heure). Demandez-en un nouveau.",
  USED: "Ce lien a déjà été utilisé. Demandez-en un nouveau si besoin.",
  WEAK_PASSWORD: `Le mot de passe doit comporter au moins ${MIN_PASSWORD_LENGTH} caractères.`,
  MISMATCH: "Les deux mots de passe ne sont pas identiques.",
};

export async function resetPasswordAction(token: string, _prev: ResetState, formData: FormData): Promise<ResetState> {
  const result = await resetPassword(
    db,
    token,
    String(formData.get("password") ?? ""),
    String(formData.get("passwordConfirmation") ?? ""),
    await getRequestMeta(),
  );
  emitMetric("auth.password_reset_completed", 1, { outcome: result.ok ? "success" : result.problem.toLowerCase() });
  return result.ok ? { status: "done" } : { status: "error", message: MESSAGES[result.problem] };
}
