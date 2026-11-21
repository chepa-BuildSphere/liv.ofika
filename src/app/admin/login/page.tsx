import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentAdmin } from "@/lib/auth/admin-session";
import { Wordmark } from "@/components/wordmark";
import { ShieldCheckIcon } from "@/components/icons";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion Super Admin — Ofika Platform" };

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-[100svh] flex-col bg-white px-5 pb-8 pt-8 text-[#111111] sm:items-center sm:justify-center sm:bg-[#FBFBFA] sm:px-4 sm:py-12">
      <div className="w-full sm:max-w-md">
        {/* Carte sur desktop uniquement */}
        <div className="sm:overflow-hidden sm:rounded-[12px] sm:border sm:border-[#EAEAEA] sm:bg-white sm:p-8 sm:shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div className="sm:border-b sm:border-[#EAEAEA] sm:pb-6 sm:text-center">
            <div className="hidden h-12 w-12 items-center justify-center rounded-xl bg-[#111111] text-white sm:mx-auto sm:flex">
              <ShieldCheckIcon className="h-6 w-6 text-[#C2410C]" />
            </div>
            <div className="flex items-center gap-2 sm:mt-4 sm:justify-center">
              <Wordmark className="text-base" />
              <span className="rounded-full bg-[#111111] px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                Admin
              </span>
            </div>
            <h1 className="mt-8 text-[28px] font-semibold leading-tight tracking-tight sm:mt-2 sm:text-xl sm:font-extrabold">
              Connexion
            </h1>
            <p className="mt-1 text-sm text-[#787774] sm:text-xs">
              Accès réservé au Super Administrateur.
            </p>
          </div>

          <div className="mt-7 sm:mt-6">
            <LoginForm />
          </div>

          <p className="mt-6 hidden border-t border-[#EAEAEA] pt-4 text-center text-[11px] text-[#787774] sm:block">
            Session sécurisée par cookie HTTP-Only · Abidjan, CI
          </p>
        </div>

        <div className="mt-8 text-center sm:mt-6">
          <Link
            href="/"
            className="text-sm font-medium text-[#787774] transition-colors hover:text-[#111111] sm:text-xs"
          >
            ← Retour au site
          </Link>
        </div>

        <Suspense fallback={null}>
          <RedirectIfLoggedIn />
        </Suspense>
      </div>
    </main>
  );
}

async function RedirectIfLoggedIn() {
  if (await getCurrentAdmin()) redirect("/admin");
  return null;
}
