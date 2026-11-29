"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { userLoginAction, type UserLoginState } from "./actions";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, SpinnerIcon, AlertTriangleIcon } from "@/components/icons";

// text-base sur mobile : évite le zoom automatique d'iOS au focus (< 16px).
const inputClass =
  "h-12 w-full rounded-[8px] border border-[#EAEAEA] bg-white pl-10 text-base text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 sm:h-11 sm:text-sm";

const labelClass = "block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold sm:uppercase sm:tracking-wider sm:text-[#787774]";

export function UserLoginForm() {
  const [state, action, pending] = useActionState<UserLoginState, FormData>(userLoginAction, {});
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={action} className="space-y-5 sm:space-y-4">
      <div>
        <label htmlFor="user-email" className={labelClass}>
          E-mail
        </label>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
            <MailIcon className="h-4 w-4" />
          </div>
          <input
            id="user-email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            required
            defaultValue={state.email}
            placeholder="vous@entreprise.ci"
            className={`${inputClass} pr-3.5`}
          />
        </div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label htmlFor="user-password" className={labelClass}>
            Mot de passe
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-[#C2410C] hover:underline sm:text-xs">
            Mot de passe oublié ?
          </Link>
        </div>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
            <LockIcon className="h-4 w-4" />
          </div>
          <input
            id="user-password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className={`${inputClass} pr-12 font-mono placeholder:font-sans`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-[#787774] transition-colors hover:text-[#111111]"
          >
            {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {state.error && (
        <div role="alert" className="flex items-start gap-2.5 rounded-[8px] bg-[#FDEBEC] p-3 text-sm text-[#9F2F2D] sm:text-xs">
          <AlertTriangleIcon className="h-4 w-4 shrink-0" />
          <span className="font-medium">{state.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#111111] text-base font-medium text-white transition-all duration-150 hover:bg-[#2F3437] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:text-sm"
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
