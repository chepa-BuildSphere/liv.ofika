"use client";

import { useActionState, useState } from "react";
import { loginAction, type LoginState } from "../actions";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, SpinnerIcon } from "@/components/icons";

// text-base sur mobile : évite le zoom automatique d'iOS au focus.
const inputClass =
  "h-12 w-full rounded-[8px] border border-[#EAEAEA] bg-white pl-10 text-base text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 sm:h-11 sm:bg-[#FBFBFA] sm:text-sm sm:focus:bg-white";

const labelClass = "block text-sm font-medium text-[#111111] sm:text-xs sm:font-bold sm:uppercase sm:tracking-wider";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="flex flex-col gap-5 sm:gap-4">
      <div className="space-y-1.5">
        <label htmlFor="admin-email" className={labelClass}>
          E-mail
        </label>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787774]" />
          <input
            id="admin-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            required
            defaultValue={state.email ?? "krs@ofika.com"}
            placeholder="superadmin@ofika.ci"
            className={`${inputClass} pr-3.5`}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="admin-password" className={labelClass}>
          Mot de passe
        </label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787774]" />
          <input
            id="admin-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className={`${inputClass} pr-12`}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#787774] transition-colors hover:text-[#111111]"
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
          >
            {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {state.error && (
        <div role="alert" className="rounded-[8px] bg-[#FDEBEC] p-3 text-sm font-medium text-[#9F2F2D] sm:text-xs">
          {state.error}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[8px] bg-[#111111] text-base font-medium text-white transition-all hover:bg-[#2F3437] active:scale-[0.98] disabled:opacity-60 sm:h-11 sm:text-sm"
      >
        {pending ? (
          <>
            <SpinnerIcon className="h-4 w-4" />
            <span>Connexion…</span>
          </>
        ) : (
          <span>Se connecter</span>
        )}
      </button>
    </form>
  );
}
