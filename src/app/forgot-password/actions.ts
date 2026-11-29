"use server";

import { after } from "next/server";
import { db } from "@/db";
import { env } from "@/env";
import { requestPasswordReset } from "@/lib/auth/password-reset";
import { passwordResetEmail, sendEmail } from "@/lib/email/send-email";
import { emitMetric } from "@/lib/metrics";
import { getRequestMeta } from "@/lib/request-meta";

export type ForgotState = { status: "idle" } | { status: "sent"; email: string } | { status: "error"; message: string };

export async function forgotPasswordAction(_prev: ForgotState, formData: FormData): Promise<ForgotState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email.includes("@") || email.length > 254) {
    return { status: "error", message: "Saisissez une adresse e-mail valide." };
  }
  const meta = await getRequestMeta();

  // Tout le travail (base + e-mail) se fait APRÈS la réponse : même délai et même
  // message que le compte existe ou non, pour ne pas révéler qui est inscrit.
  after(async () => {
    try {
      const request = await requestPasswordReset(db, email, meta);
      emitMetric("auth.password_reset_requested", 1, { outcome: request ? "issued" : "ignored" });
      if (!request) return;
      const link = `${env.appUrl}/reset-password/${request.token}`;
      await sendEmail({ to: request.user.email, ...passwordResetEmail({ name: request.user.name, link }) });
    } catch (e) {
      console.error("[mot de passe oublié] échec du traitement", e);
    }
  });

  return { status: "sent", email };
}
