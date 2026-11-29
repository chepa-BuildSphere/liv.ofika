"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { resetPasswordAction, type ResetState } from "./actions";

export function ResetPasswordForm({ token, minLength }: { token: string; minLength: number }) {
  const [state, action, pending] = useActionState<ResetState, FormData>(resetPasswordAction.bind(null, token), {
    status: "idle",
  });
  const [show, setShow] = useState(false);
  const [password, setPassword] = useState("");
  const longEnough = password.length >= minLength;

  if (state.status === "done") {
    return (
      <div role="status" className="space-y-5">
        <p className="rounded-[8px] border border-[#dbe7d9] bg-[#edf3ec] px-4 py-3 text-[15px] leading-[1.6] text-[#346538]">
          Mot de passe modifié. Vous avez été déconnecté de tous vos appareils : connectez-vous avec le nouveau mot de passe.
        </p>
        <Link href="/login" className="ofk-btn-primary h-12 w-full text-base">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor="reset-password" className="ofk-label">
            Nouveau mot de passe
          </label>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            className="text-sm text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
          >
            {show ? "Masquer" : "Afficher"}
          </button>
        </div>
        <input
          id="reset-password"
          name="password"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={minLength}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="ofk-input ofk-mono mt-1.5"
        />
        <p className={`mt-1.5 text-sm ${longEnough ? "text-[#346538]" : "text-[var(--muted)]"}`}>
          {minLength} caractères minimum
        </p>
      </div>
      <div>
        <label htmlFor="reset-password-confirm" className="ofk-label">
          Confirmer le mot de passe
        </label>
        <input
          id="reset-password-confirm"
          name="passwordConfirmation"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          className="ofk-input ofk-mono mt-1.5"
        />
      </div>

      {state.status === "error" && (
        <p role="alert" className="rounded-[8px] border border-[#f3d4d5] bg-[#fdebec] px-4 py-3 text-sm text-[#9f2f2d]">
          {state.message}
        </p>
      )}

      <button type="submit" disabled={pending} className="ofk-btn-primary h-12 w-full text-base disabled:opacity-60">
        {pending ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>
    </form>
  );
}
