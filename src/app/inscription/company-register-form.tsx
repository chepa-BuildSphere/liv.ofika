"use client";

import { useActionState, useState } from "react";
import { registerCompanyAction, type RegisterState } from "./actions";
import {
  PackageIcon,
  PhoneIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  SpinnerIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
} from "@/components/icons";

// text-base sur mobile pour éviter le zoom automatique d'iOS au focus (< 16px).
const baseInputClass =
  "h-12 w-full rounded-[8px] border bg-white text-base text-[#111111] placeholder:text-[#A1A1AA] transition-colors focus:border-[#C2410C] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/20 sm:h-11 sm:text-sm";

export function CompanyRegisterForm({ pricePerDelivery = 10 }: { pricePerDelivery?: number }) {
  const [state, action, pending] = useActionState<RegisterState, FormData>(
    registerCompanyAction,
    {},
  );
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");
  const formattedPrice = pricePerDelivery.toLocaleString("fr-FR");

  const errors = state.errors ?? {};
  const values = state.values ?? {};

  const isPasswordLongEnough = passwordValue.length >= 10;

  return (
    <form action={action} className="space-y-6">
      {/* 1. Informations de l'Entreprise */}
      <div className="space-y-4 sm:space-y-3.5">
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-bold text-white">
            1
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            Entreprise ou commerce
          </h2>
        </div>

        <div>
          <label
            htmlFor="company-name"
            className="block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold"
          >
            Nom de l&apos;entreprise ou boutique <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5 sm:mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
              <PackageIcon className="h-4 w-4" />
            </div>
            <input
              id="company-name"
              name="companyName"
              type="text"
              required
              defaultValue={values.companyName}
              placeholder="Ex : Ivoire Mode & Beauté"
              className={`${baseInputClass} pl-10 pr-3.5 ${
                errors.companyName ? "border-[#DC2626]" : "border-[#EAEAEA]"
              }`}
            />
          </div>
          {errors.companyName && (
            <p className="mt-1 text-xs text-[#DC2626]">{errors.companyName}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="company-phone"
            className="block text-sm font-medium text-[#787774] sm:text-xs sm:font-semibold"
          >
            Téléphone entreprise (facultatif)
          </label>
          <div className="relative mt-1.5 sm:mt-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
              <PhoneIcon className="h-4 w-4" />
            </div>
            <input
              id="company-phone"
              name="companyPhone"
              type="tel"
              inputMode="tel"
              defaultValue={values.companyPhone}
              placeholder="+225 27 20 00 00 00"
              className={`${baseInputClass} pl-10 pr-3.5 ${
                errors.companyPhone ? "border-[#DC2626]" : "border-[#EAEAEA]"
              }`}
            />
          </div>
          {errors.companyPhone && (
            <p className="mt-1 text-xs text-[#DC2626]">{errors.companyPhone}</p>
          )}
        </div>
      </div>

      {/* 2. Responsable / Administrateur */}
      <div className="space-y-4 sm:space-y-3.5">
        <div className="flex items-center gap-2 border-b border-[#EAEAEA] pb-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-bold text-white">
            2
          </span>
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#111111]">
            Compte administrateur
          </h2>
        </div>

        <div>
          <label
            htmlFor="admin-name"
            className="block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold"
          >
            Votre nom complet <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="admin-name"
            name="adminName"
            type="text"
            autoComplete="name"
            required
            defaultValue={values.adminName}
            placeholder="Ex : Awa Konan"
            className={`mt-1.5 sm:mt-1 ${baseInputClass} px-3.5 ${
              errors.adminName ? "border-[#DC2626]" : "border-[#EAEAEA]"
            }`}
          />
          {errors.adminName && (
            <p className="mt-1 text-xs text-[#DC2626]">{errors.adminName}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold"
            >
              Adresse e-mail <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative mt-1.5 sm:mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
                <MailIcon className="h-4 w-4" />
              </div>
              <input
                id="admin-email"
                name="adminEmail"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                required
                defaultValue={values.adminEmail}
                placeholder="contact@boutique.ci"
                className={`${baseInputClass} pl-10 pr-3.5 ${
                  errors.adminEmail ? "border-[#DC2626]" : "border-[#EAEAEA]"
                }`}
              />
            </div>
            {errors.adminEmail && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.adminEmail}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="admin-phone"
              className="block text-sm font-medium text-[#787774] sm:text-xs sm:font-semibold"
            >
              Téléphone mobile
            </label>
            <div className="relative mt-1.5 sm:mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
                <PhoneIcon className="h-4 w-4" />
              </div>
              <input
                id="admin-phone"
                name="adminPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                defaultValue={values.adminPhone}
                placeholder="07 00 00 00 00"
                className={`${baseInputClass} pl-10 pr-3.5 ${
                  errors.adminPhone ? "border-[#DC2626]" : "border-[#EAEAEA]"
                }`}
              />
            </div>
            {errors.adminPhone && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.adminPhone}</p>
            )}
          </div>
        </div>

        {/* Mot de passe et confirmation */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="register-password"
                className="block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold"
              >
                Mot de passe <span className="text-[#DC2626]">*</span>
              </label>
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="text-xs font-medium text-[#787774] hover:text-[#111111] sm:text-[11px]"
              >
                {showPassword ? "Masquer" : "Afficher"}
              </button>
            </div>
            <div className="relative mt-1.5 sm:mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
                <LockIcon className="h-4 w-4" />
              </div>
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                value={passwordValue}
                onChange={(e) => setPasswordValue(e.target.value)}
                placeholder="10 caractères min."
                className={`${baseInputClass} pl-10 pr-10 font-mono placeholder:font-sans ${
                  errors.password ? "border-[#DC2626]" : "border-[#EAEAEA]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Masquer" : "Afficher"}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#787774] hover:text-[#111111]"
              >
                {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.password}</p>
            )}
            <p className="mt-1 flex items-center gap-1 text-[11px] text-[#787774]">
              {isPasswordLongEnough ? (
                <CheckCircleIcon className="h-3 w-3 text-[#15803D]" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[#A1A1AA]" />
              )}
              <span>10 caractères minimum</span>
            </p>
          </div>

          <div>
            <label
              htmlFor="register-password-confirm"
              className="block text-sm font-medium text-[#111111] sm:text-xs sm:font-semibold"
            >
              Confirmer le mot de passe <span className="text-[#DC2626]">*</span>
            </label>
            <div className="relative mt-1.5 sm:mt-1">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-[#787774]">
                <LockIcon className="h-4 w-4" />
              </div>
              <input
                id="register-password-confirm"
                name="passwordConfirmation"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                placeholder="Répétez le mot de passe"
                className={`${baseInputClass} pl-10 pr-3.5 font-mono placeholder:font-sans ${
                  errors.passwordConfirmation ? "border-[#DC2626]" : "border-[#EAEAEA]"
                }`}
              />
            </div>
            {errors.passwordConfirmation && (
              <p className="mt-1 text-xs text-[#DC2626]">{errors.passwordConfirmation}</p>
            )}
          </div>
        </div>
      </div>

      {/* Case à cocher d'acceptation des conditions */}
      <div className="rounded-[8px] border border-[#EAEAEA] bg-[#FBFBFA] p-3.5">
        <label
          htmlFor="accept-terms"
          className="flex cursor-pointer items-start gap-3 text-sm leading-snug text-[#111111] sm:text-xs"
        >
          <input
            id="accept-terms"
            name="acceptTerms"
            type="checkbox"
            required
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded-[4px] border border-[#D4D4D4] accent-[#C2410C]"
          />
          <span>
            J&apos;accepte les conditions de service d&apos;Ofika Delivery ({formattedPrice} F CFA / livraison validée, sans abonnement ni engagement).{" "}
            <span className="text-[#DC2626]">*</span>
          </span>
        </label>
        {state.termsError && (
          <p className="mt-1.5 pl-7 text-xs text-[#DC2626]">{state.termsError}</p>
        )}
      </div>

      {state.generalError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[8px] bg-[#FDEBEC] p-3 text-sm text-[#9F2F2D] sm:text-xs"
        >
          <AlertTriangleIcon className="h-4 w-4 shrink-0" />
          <span className="font-medium">{state.generalError}</span>
        </div>
      )}

      {/* Bouton de création */}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] bg-[#111111] text-base font-medium text-white transition-all hover:bg-[#2F3437] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:h-11 sm:text-sm"
      >
        {pending ? (
          <>
            <SpinnerIcon className="h-4 w-4" />
            <span>Création du compte…</span>
          </>
        ) : (
          <span>Créer mon compte entreprise</span>
        )}
      </button>
    </form>
  );
}
