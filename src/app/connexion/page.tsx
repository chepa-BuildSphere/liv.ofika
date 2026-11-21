import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/user-session";
import { UserLoginForm } from "./user-login-form";
import { Wordmark } from "@/components/wordmark";
import { ShieldCheckIcon, ArrowRightIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Connexion Entreprise — Ofika Delivery",
  description: "Accès sécurisé pour les équipes et gestionnaires de livraison.",
};

export default function UserLoginPage() {
  return (
    <div className="relative flex min-h-[100svh] flex-col bg-white text-[#111111] sm:bg-[#FBFBFA]">
      {/* Texture subtile (desktop uniquement) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 hidden opacity-[0.03] sm:block"
        style={{
          background: "radial-gradient(720px circle at 50% 0%, #C2410C 0%, transparent 70%)",
        }}
      />

      <header className="relative z-10 px-5 py-4 sm:border-b sm:border-[#EAEAEA] sm:bg-[#FBFBFA]/80 sm:px-6 sm:backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link href="/" className="transition-opacity hover:opacity-85">
            <Wordmark className="text-base" />
          </Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-2.5 py-1 font-mono text-[11px] text-[#787774] sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
            Connexion sécurisée TLS 1.3
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 justify-center px-5 pb-8 pt-6 sm:items-center sm:px-6 sm:py-12">
        <div className="w-full max-w-[420px]">
          {/* Sur mobile : pas de carte, juste le contenu. Carte à partir de sm. */}
          <div className="sm:rounded-[12px] sm:border sm:border-[#EAEAEA] sm:bg-white sm:p-8 sm:shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <span className="hidden rounded-full border border-[#EAEAEA] bg-[#F7F6F3] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#787774] sm:inline-block">
              Espace Entreprise
            </span>
            <h1 className="text-[28px] font-semibold leading-tight tracking-tight sm:mt-1.5 sm:text-2xl">
              Connexion
            </h1>
            <p className="mt-1 text-sm text-[#787774] sm:text-xs">
              Accédez à votre espace entreprise.
            </p>

            <div className="mt-7 sm:mt-6">
              <UserLoginForm />
            </div>

            <p className="mt-6 text-center text-sm text-[#787774] sm:border-t sm:border-[#EAEAEA] sm:pt-4 sm:text-xs">
              Pas encore de compte ?{" "}
              <Link href="/register" className="font-semibold text-[#C2410C] hover:underline">
                Créer un compte
              </Link>
            </p>
          </div>

          {/* Accès livreur : simple lien sur mobile, encart sur desktop */}
          <Link
            href="/courier/login"
            className="mt-8 flex items-center justify-center gap-1.5 text-sm font-medium text-[#111111] underline decoration-[#111111]/20 underline-offset-4 sm:hidden"
          >
            Je suis livreur
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>

          <div className="mt-4 hidden rounded-[10px] border border-[#EAEAEA] bg-white p-4 transition-colors hover:border-[#D4D4D4] sm:block">
            <Link
              href="/courier/login"
              className="flex items-center justify-between text-xs font-medium text-[#111111]"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF7ED] text-[#C2410C]">
                  <ShieldCheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#111111]">Vous êtes livreur ou coursier ?</p>
                  <p className="text-[11px] text-[#787774]">Connectez-vous par téléphone et code PIN</p>
                </div>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-[#787774]" />
            </Link>
          </div>

          <Suspense fallback={null}>
            <RedirectIfLoggedIn />
          </Suspense>
        </div>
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
