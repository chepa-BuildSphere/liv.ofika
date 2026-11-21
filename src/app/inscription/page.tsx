import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/user-session";
import { getCachedPlatformPrice } from "@/lib/billing/public-price";
import { CompanyRegisterForm } from "./company-register-form";
import { Wordmark } from "@/components/wordmark";
import { ShieldCheckIcon, CheckCircleIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Inscription Business — Ofika Delivery",
  description:
    "Créez votre compte entreprise en 2 minutes. Gérez vos livreurs, éliminez les contestations de livraison et validez vos remises par QR code sécurisé.",
};

export default async function RegisterCompanyPage() {
  const pricePerDelivery = await getCachedPlatformPrice();
  const formattedPrice = pricePerDelivery.toLocaleString("fr-FR");

  return (
    <div className="relative flex min-h-[100svh] flex-col bg-white text-[#111111] sm:bg-[#FBFBFA]">
      {/* Texture douce (desktop uniquement) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden opacity-[0.03] sm:block"
        style={{
          background: "radial-gradient(720px circle at 50% 0%, #C2410C 0%, transparent 70%)",
        }}
      />

      {/* Header */}
      <header className="relative z-10 px-5 py-4 sm:border-b sm:border-[#EAEAEA] sm:bg-[#FBFBFA]/80 sm:px-6 sm:backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="transition-opacity hover:opacity-85">
            <Wordmark className="text-base" />
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <span className="hidden text-[#787774] sm:inline">Vous avez déjà un compte ?</span>
            <Link
              href="/login"
              className="inline-flex h-8.5 items-center justify-center rounded-[6px] border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
            >
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto w-full max-w-xl flex-1 px-5 pb-10 pt-4 sm:px-6 sm:py-10">
        <div className="space-y-6">
          {/* Titre et proposition de valeur */}
          <div className="space-y-1.5 sm:space-y-2">
            <div className="hidden items-center gap-1.5 rounded-full border border-[#C2410C]/20 bg-[#FFF7ED] px-3 py-1 font-mono text-[11px] font-semibold text-[#C2410C] sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C2410C]" />
              Ouverture de compte Business instantanée
            </div>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[#111111] sm:text-3xl sm:font-extrabold">
              Créer un compte entreprise
            </h1>
            <p className="text-sm leading-relaxed text-[#787774]">
              {formattedPrice} F CFA / livraison validée · 0 F d&apos;abonnement · Sans engagement.
            </p>
          </div>

          {/* Avantages clés sous forme de chips (desktop uniquement) */}
          <div className="hidden grid-cols-3 gap-2 text-xs sm:grid">
            <div className="flex items-center gap-2 rounded-[8px] border border-[#EAEAEA] bg-white p-2.5">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
              <span className="font-medium text-[#111111]">{formattedPrice} F CFA / livraison livrée</span>
            </div>
            <div className="flex items-center gap-2 rounded-[8px] border border-[#EAEAEA] bg-white p-2.5">
              <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#15803D]" />
              <span className="font-medium text-[#111111]">0 F d&apos;abonnement mensuel</span>
            </div>
            <div className="flex items-center gap-2 rounded-[8px] border border-[#EAEAEA] bg-white p-2.5">
              <ShieldCheckIcon className="h-4 w-4 shrink-0 text-[#C2410C]" />
              <span className="font-medium text-[#111111]">Preuve QR code infalsifiable</span>
            </div>
          </div>

          {/* Formulaire : sans carte sur mobile, carte sur desktop */}
          <div className="sm:rounded-[12px] sm:border sm:border-[#EAEAEA] sm:bg-white sm:p-8 sm:shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <CompanyRegisterForm pricePerDelivery={pricePerDelivery} />
          </div>

          {/* Redirection vers le portail livreur */}
          <div className="pt-2 text-center sm:rounded-[10px] sm:border sm:border-[#EAEAEA] sm:bg-[#FBFBFA] sm:p-4">
            <p className="text-sm text-[#787774] sm:text-xs">
              Vous êtes livreur ?{" "}
              <Link
                href="/courier/login"
                className="font-semibold text-[#C2410C] hover:underline"
              >
                Accéder à l&apos;espace livreur →
              </Link>
            </p>
          </div>
        </div>

        <Suspense fallback={null}>
          <RedirectIfLoggedIn />
        </Suspense>
      </main>

      <footer className="relative z-10 hidden border-t border-[#EAEAEA] py-4 text-center text-xs text-[#787774] sm:block">
        <div className="mx-auto max-w-5xl px-4">
          Ofika Delivery · Plateforme logistique B2B sécurisée · Abidjan, Côte d&apos;Ivoire
        </div>
      </footer>
    </div>
  );
}

async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/dashboard");
  return null;
}
