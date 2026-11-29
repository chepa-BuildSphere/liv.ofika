"use client";

import { useActionState, useState, type ReactNode } from "react";
import { registerCompanyAction, type RegisterState } from "./actions";

/* Formulaire d'inscription entreprise (style `.ofk-min`, classes dans globals.css).
   text-base sur mobile pour éviter le zoom automatique d'iOS au focus (< 16px). */

function Field({
  id,
  label,
  optional,
  error,
  hint,
  action,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="ofk-label">
          {label}
          {optional && <span className="ml-1.5 font-normal text-[var(--muted)]">facultatif</span>}
        </label>
        {action}
      </div>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-[#9f2f2d]">
          {error}
        </p>
      ) : (
        hint
      )}
    </div>
  );
}

export function CompanyRegisterForm() {
  const [state, action, pending] = useActionState<RegisterState, FormData>(registerCompanyAction, {});
  const [showPassword, setShowPassword] = useState(false);
  const [passwordValue, setPasswordValue] = useState("");

  const errors = state.errors ?? {};
  const values = state.values ?? {};
  const isPasswordLongEnough = passwordValue.length >= 10;
  // Relie chaque champ en erreur à son message (lecteurs d'écran).
  const invalid = (key: keyof typeof errors, id: string) =>
    errors[key] ? { "aria-invalid": true as const, "aria-describedby": `${id}-error` } : {};

  return (
    <form action={action} className="space-y-10">
      {/* 1. Entreprise */}
      <fieldset className="space-y-5">
        <legend className="flex w-full items-baseline gap-3 border-b border-[var(--line)] pb-3">
          <span className="ofk-mono text-[12px] text-[var(--muted)]">01</span>
          <span className="text-base font-medium text-[var(--ink)]">Votre entreprise</span>
        </legend>

        <Field id="company-name" label="Nom de l'entreprise ou de la boutique" error={errors.companyName}>
          <input
            id="company-name"
            name="companyName"
            type="text"
            required
            autoComplete="organization"
            defaultValue={values.companyName}
            placeholder="Ivoire Mode & Beauté"
            className="ofk-input"
            {...invalid("companyName", "company-name")}
          />
        </Field>

        <Field id="company-phone" label="Téléphone de l'entreprise" optional error={errors.companyPhone}>
          <input
            id="company-phone"
            name="companyPhone"
            type="tel"
            inputMode="tel"
            defaultValue={values.companyPhone}
            placeholder="+225 27 20 00 00 00"
            className="ofk-input"
            {...invalid("companyPhone", "company-phone")}
          />
        </Field>
      </fieldset>

      {/* 2. Administrateur */}
      <fieldset className="space-y-5">
        <legend className="flex w-full items-baseline gap-3 border-b border-[var(--line)] pb-3">
          <span className="ofk-mono text-[12px] text-[var(--muted)]">02</span>
          <span className="text-base font-medium text-[var(--ink)]">Votre compte administrateur</span>
        </legend>

        <Field id="admin-name" label="Nom complet" error={errors.adminName}>
          <input
            id="admin-name"
            name="adminName"
            type="text"
            autoComplete="name"
            required
            defaultValue={values.adminName}
            placeholder="Awa Konan"
            className="ofk-input"
            {...invalid("adminName", "admin-name")}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="admin-email" label="Adresse e-mail" error={errors.adminEmail}>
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
              className="ofk-input"
              {...invalid("adminEmail", "admin-email")}
            />
          </Field>

          <Field id="admin-phone" label="Téléphone mobile" optional error={errors.adminPhone}>
            <input
              id="admin-phone"
              name="adminPhone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              defaultValue={values.adminPhone}
              placeholder="07 00 00 00 00"
              className="ofk-input"
              {...invalid("adminPhone", "admin-phone")}
            />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            id="register-password"
            label="Mot de passe"
            error={errors.password}
            action={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-controls="register-password register-password-confirm"
                className="text-sm text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
              >
                {showPassword ? "Masquer" : "Afficher"}
              </button>
            }
            hint={
              <p className="mt-1.5 flex items-center gap-2 text-sm text-[var(--muted)]">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-[1px] ${isPasswordLongEnough ? "bg-[#346538]" : "bg-[var(--line-strong)]"}`}
                />
                <span className={isPasswordLongEnough ? "text-[#346538]" : undefined}>10 caractères minimum</span>
              </p>
            }
          >
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={10}
              value={passwordValue}
              onChange={(e) => setPasswordValue(e.target.value)}
              className="ofk-input ofk-mono"
              {...invalid("password", "register-password")}
            />
          </Field>

          <Field id="register-password-confirm" label="Confirmer le mot de passe" error={errors.passwordConfirmation}>
            <input
              id="register-password-confirm"
              name="passwordConfirmation"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              className="ofk-input ofk-mono"
              {...invalid("passwordConfirmation", "register-password-confirm")}
            />
          </Field>
        </div>
      </fieldset>

      {/* Conditions */}
      <div className="border-t border-[var(--line)] pt-6">
        <label htmlFor="accept-terms" className="flex cursor-pointer items-start gap-3 text-[15px] leading-[1.55] text-[var(--body)]">
          <input
            id="accept-terms"
            name="acceptTerms"
            type="checkbox"
            required
            // Après une erreur serveur, on garde la case cochée si elle l'était.
            defaultChecked={Boolean(state.values) && !state.termsError}
            className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--ink)]"
          />
          <span>
            J&apos;accepte les{" "}
            <a href="/terms" target="_blank" rel="noopener" className="ofk-inline-link">
              conditions d&apos;utilisation
            </a>{" "}
            et la{" "}
            <a href="/privacy" target="_blank" rel="noopener" className="ofk-inline-link">
              politique de confidentialité
            </a>{" "}
            d&apos;Ofika Delivery.
          </span>
        </label>
        {state.termsError && <p className="mt-2 pl-7 text-sm text-[#9f2f2d]">{state.termsError}</p>}
      </div>

      {state.generalError && (
        <div role="alert" className="rounded-[8px] border border-[#f3d4d5] bg-[#fdebec] px-4 py-3 text-sm text-[#9f2f2d]">
          {state.generalError}
        </div>
      )}

      <button type="submit" disabled={pending} className="ofk-btn-primary h-12 w-full text-base disabled:cursor-not-allowed disabled:opacity-60">
        {pending ? "Création du compte…" : "Créer mon compte entreprise"}
      </button>
    </form>
  );
}
