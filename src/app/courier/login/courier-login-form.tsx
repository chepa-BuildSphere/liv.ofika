"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { collectBrowserDeviceSignals } from "@/lib/device-signals-client";
import { courierLoginAction, type CourierLoginState } from "./actions";
import { PhoneIcon, EyeIcon, EyeOffIcon, SpinnerIcon, AlertTriangleIcon } from "@/components/icons";

export function CourierLoginForm() {
  const [state, action, pending] = useActionState<CourierLoginState, FormData>(courierLoginAction, {});
  const [deviceSignals, setDeviceSignals] = useState("");
  const [pinValue, setPinValue] = useState("");
  const [showPin, setShowPin] = useState(false);
  const pinInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setDeviceSignals(collectBrowserDeviceSignals()));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  function handlePinChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPinValue(raw);
  }

  return (
    <form action={action} className="space-y-5 sm:space-y-6">
      <input type="hidden" name="deviceSignals" value={deviceSignals} />

      {/* Numéro de téléphone */}
      <div>
        <label htmlFor="courier-phone" className="block text-sm font-semibold text-[#0a0a0a]">
          Numéro de téléphone
        </label>
        <div className="relative mt-2">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#52525b]">
            <PhoneIcon className="h-4 w-4" />
          </div>
          <input
            id="courier-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            defaultValue={state.phone}
            placeholder="07 00 00 00 00"
            className="h-12 w-full rounded-[6px] border border-[#d4d8df] bg-[#eef0f3] pl-10 pr-4 text-base font-medium tabular-nums text-[#0a0a0a] placeholder:text-[#71717a] transition-[background-color,border-color] duration-150 focus:border-[#c2410c] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#c2410c]/20"
          />
        </div>
        <p className="mt-1.5 hidden text-sm text-[#52525b] sm:block">
          Format 10 chiffres (exemple : 07 07 07 07 07)
        </p>
      </div>

      {/* Code PIN 6 chiffres */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="courier-pin" className="block text-sm font-semibold text-[#0a0a0a]">
            Code PIN<span className="hidden sm:inline"> secret (6 chiffres)</span>
          </label>
          <button
            type="button"
            onClick={() => setShowPin((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#52525b] transition-colors duration-150 hover:text-[#0a0a0a]"
          >
            {showPin ? (
              <>
                <EyeOffIcon className="h-4 w-4" />
                <span>Masquer</span>
              </>
            ) : (
              <>
                <EyeIcon className="h-4 w-4" />
                <span>Afficher</span>
              </>
            )}
          </button>
        </div>

        <div className="relative mt-2.5" onClick={() => pinInputRef.current?.focus()}>
          <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const char = pinValue[idx];
              const isFilled = Boolean(char);
              const isCurrent = pinValue.length === idx;

              return (
                <div
                  key={idx}
                  className={`flex h-14 items-center justify-center rounded-[6px] text-xl font-semibold tabular-nums transition-[background-color,border-color,color] duration-150 ${
                    isCurrent
                      ? "border-2 border-[#c2410c] bg-[#fff7ed] text-[#c2410c]"
                      : isFilled
                        ? "border-2 border-[#0a0a0a] bg-white text-[#0a0a0a]"
                        : "border border-[#d4d8df] bg-[#eef0f3] text-[#71717a]"
                  }`}
                >
                  {isFilled ? (showPin ? char : "•") : ""}
                </div>
              );
            })}
          </div>

          <input
            ref={pinInputRef}
            id="courier-pin"
            name="pin"
            type={showPin ? "text" : "password"}
            inputMode="numeric"
            autoComplete="current-password"
            pattern="\d{6}"
            maxLength={6}
            required
            value={pinValue}
            onChange={handlePinChange}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Code PIN secret à 6 chiffres"
          />
        </div>
      </div>

      {state.error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[6px] bg-[#fef2f2] p-3.5 text-sm text-[#b91c1c]"
        >
          <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#b91c1c]" />
          <span className="font-medium leading-relaxed">{state.error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[6px] bg-[#c2410c] text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9a3412] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <SpinnerIcon className="h-5 w-5" />
            <span>Vérification…</span>
          </>
        ) : (
          <span>Ouvrir ma tournée</span>
        )}
      </button>
    </form>
  );
}
