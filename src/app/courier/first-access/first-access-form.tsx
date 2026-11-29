"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { firstAccessAction, type FirstAccessState } from "./actions";
import { PhoneIcon, KeyIcon, EyeIcon, EyeOffIcon, SpinnerIcon, CheckCircleIcon, AlertTriangleIcon } from "@/components/icons";

// text-base : évite le zoom automatique d'iOS au focus.
const inputClass =
  "h-12 w-full rounded-[8px] border border-[#EAEAEA] bg-white text-base text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20";

const pinClass = `${inputClass} px-3 text-center font-mono tracking-[0.3em] placeholder:font-sans placeholder:tracking-normal`;

const labelClass = "block text-sm font-medium text-[#111111]";

export function FirstAccessForm() {
  const [state, action, pending] = useActionState<FirstAccessState, FormData>(firstAccessAction, { status: "idle" });
  const [showPin, setShowPin] = useState(false);

  if (state.status === "done") {
    return (
      <div role="status" className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EDF3EC] text-[#346538]">
          <CheckCircleIcon className="h-6 w-6" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#111111]">PIN enregistré</h2>
          <p className="mt-1 text-sm text-[#787774]">
            Connectez-vous avec votre numéro et ce PIN.
          </p>
        </div>
        <Link
          href="/courier/login"
          className="inline-flex h-12 w-full items-center justify-center rounded-[8px] bg-[#C2410C] text-base font-semibold text-white transition-colors hover:bg-[#9A3412]"
        >
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="first-access-phone" className={labelClass}>
          Numéro de téléphone
        </label>
        <div className="relative mt-1.5">
          <PhoneIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787774]" />
          <input
            id="first-access-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            defaultValue={state.status === "error" ? state.phone : undefined}
            placeholder="07 00 00 00 00"
            className={`${inputClass} pl-10 pr-3.5 font-medium tabular-nums`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="first-access-code" className={labelClass}>
          Code reçu de l&apos;entreprise
        </label>
        <div className="relative mt-1.5">
          <KeyIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#787774]" />
          <input
            id="first-access-code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9 ]{6,7}"
            maxLength={7}
            required
            defaultValue={state.status === "error" ? state.code : undefined}
            placeholder="123 456"
            className={`${inputClass} pl-10 pr-3.5 font-mono tracking-widest placeholder:font-sans placeholder:tracking-normal`}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className={labelClass}>Nouveau PIN (6 chiffres)</span>
          <button
            type="button"
            onClick={() => setShowPin((v) => !v)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#787774] hover:text-[#111111]"
          >
            {showPin ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
            <span>{showPin ? "Masquer" : "Afficher"}</span>
          </button>
        </div>
        <div className="mt-1.5 grid grid-cols-2 gap-3">
          <input
            id="new-pin"
            name="pin"
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            autoComplete="new-password"
            pattern="\d{6}"
            maxLength={6}
            required
            aria-label="Nouveau code PIN"
            placeholder="PIN"
            className={pinClass}
          />
          <input
            id="confirm-pin"
            name="pinConfirmation"
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            autoComplete="new-password"
            pattern="\d{6}"
            maxLength={6}
            required
            aria-label="Confirmer le code PIN"
            placeholder="Confirmer"
            className={pinClass}
          />
        </div>
        <p className="mt-1.5 text-xs text-[#787774]">Évitez 123456 ou 000000.</p>
      </div>

      {state.status === "error" && (
        <div role="alert" className="flex items-start gap-2.5 rounded-[8px] bg-[#FDEBEC] p-3 text-sm text-[#9F2F2D]">
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span className="font-medium leading-relaxed">{state.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#C2410C] text-base font-semibold text-white transition-all duration-150 hover:bg-[#9A3412] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <SpinnerIcon className="h-4 w-4" />
            <span>Enregistrement…</span>
          </>
        ) : (
          <span>Enregistrer mon PIN</span>
        )}
      </button>
    </form>
  );
}
