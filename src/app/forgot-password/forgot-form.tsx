"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPasswordAction, type ForgotState } from "./actions";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<ForgotState, FormData>(forgotPasswordAction, { status: "idle" });

  if (state.status === "sent") {
    return (
      <div role="status" className="space-y-5">
        <p className="rounded-[8px] border border-[#dbe7d9] bg-[#edf3ec] px-4 py-3 text-[15px] leading-[1.6] text-[#346538]">
          Si un compte existe pour <strong className="font-medium">{state.email}</strong>, vous allez recevoir un e-mail avec un lien
          pour choisir un nouveau mot de passe. Pensez à regarder dans vos courriers indésirables.
        </p>
        <p className="text-sm text-[var(--muted)]">Le lien est valable 1 heure.</p>
        <Link href="/login" className="ofk-btn-ghost h-11 w-full text-sm">
          Retour à la connexion
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="forgot-email" className="ofk-label">
          Adresse e-mail du compte
        </label>
        <input
          id="forgot-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          required
          placeholder="contact@boutique.ci"
          className="ofk-input mt-1.5"
          aria-invalid={state.status === "error" ? true : undefined}
          aria-describedby={state.status === "error" ? "forgot-email-error" : undefined}
        />
        {state.status === "error" && (
          <p id="forgot-email-error" className="mt-1.5 text-sm text-[#9f2f2d]">
            {state.message}
          </p>
        )}
      </div>
      <button type="submit" disabled={pending} className="ofk-btn-primary h-12 w-full text-base disabled:opacity-60">
        {pending ? "Envoi…" : "Recevoir le lien"}
      </button>
    </form>
  );
}
