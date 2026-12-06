import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth/user-session";
import { CompanyRegisterForm } from "./company-register-form";
import { ofkFontVars } from "../ofk-fonts";
import { OfikaMark } from "@/components/wordmark";

export const metadata: Metadata = {
  title: "Inscription Business — Ofika Delivery",
  description:
    "Créez votre compte entreprise en 2 minutes. Gérez vos livreurs, éliminez les contestations de livraison et validez vos remises par QR code sécurisé.",
};

const NEXT_STEPS = [
  { n: "01", text: "Ajoutez vos livreurs : ils se connectent avec leur numéro et un code PIN." },
  { n: "02", text: "Saisissez vos commandes ou importez votre fichier Excel." },
  { n: "03", text: "Chaque remise est prouvée par QR code, code client et GPS." },
];

/* Inscription entreprise : même style minimaliste que la page d'accueil (`.ofk-min`). */
export default function RegisterCompanyPage() {
  return (
    <div className={`ofk-min flex flex-col ${ofkFontVars}`}>
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="ofk-serif inline-flex items-center gap-2.5 text-[26px] leading-none tracking-[-0.02em] text-[var(--ink)]">
            <OfikaMark className="h-7 w-7 shrink-0" />
            <span>
              Ofika<span className="text-[var(--accent)]">.</span>
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-[var(--muted)] sm:inline">Déjà un compte ?</span>
            <Link href="/login" className="ofk-btn-ghost h-9 px-3.5 text-sm">
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 px-5 pb-16 pt-10 sm:px-8 lg:pb-24 lg:pt-16">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Colonne de présentation */}
          <aside className="lg:col-span-5 lg:pt-4">
            <span className="ofk-tag ofk-tag-green">Compte entreprise</span>
            <h1 className="ofk-serif mt-6 text-[44px] leading-[1.04] tracking-[-0.03em] sm:text-[56px]">
              Ouvrez le compte de <em className="italic text-[var(--muted)]">votre boutique.</em>
            </h1>
            <p className="mt-5 max-w-[40ch] text-lg leading-[1.6] text-[var(--body)]">
              Quelques informations suffisent. Vous accédez à votre espace dès la validation du formulaire.
            </p>

            <div className="mt-10 hidden lg:block">
              <p className="ofk-eyebrow">Ensuite</p>
              <ol className="mt-4 border-t border-[var(--line)]">
                {NEXT_STEPS.map((step) => (
                  <li key={step.n} className="flex gap-4 border-b border-[var(--line)] py-4 text-[15px] leading-[1.55]">
                    <span className="ofk-mono pt-0.5 text-[12px] text-[var(--muted)]">{step.n}</span>
                    <span className="text-[var(--body)]">{step.text}</span>
                  </li>
                ))}
              </ol>

              <figure className="ofk-photo mt-10 aspect-[4/3]">
                <Image
                  src="/hero-delivery.jpg"
                  alt="Livreur présentant un QR code lors de la remise d'un colis à Abidjan"
                  width={1200}
                  height={800}
                  sizes="(min-width: 1024px) 440px, 100vw"
                  className="h-full w-full object-cover"
                />
              </figure>
            </div>
          </aside>

          {/* Formulaire */}
          <section aria-label="Formulaire d'inscription" className="lg:col-span-7">
            <div className="ofk-window">
              <div className="ofk-window-bar">
                <span className="flex gap-1.5" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="ofk-mono min-w-0 truncate text-[12px] text-[var(--muted)]">ofika.ci / inscription</span>
                <span className="w-[42px]" aria-hidden="true" />
              </div>
              <div className="p-5 sm:p-8">
                <CompanyRegisterForm />
              </div>
            </div>

            <p className="mt-6 text-center text-sm text-[var(--muted)]">
              Vous êtes livreur ?{" "}
              <Link href="/courier/login" className="ofk-arrowlink text-sm">
                Espace livreur
              </Link>
            </p>
          </section>
        </div>

        <Suspense fallback={null}>
          <RedirectIfLoggedIn />
        </Suspense>
      </main>

      <footer className="border-t border-[var(--line)] px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 text-sm text-[var(--muted)]">
          <span>Ofika Delivery · Abidjan</span>
          <Link href="/" className="ofk-navlink">Retour à l&apos;accueil</Link>
        </div>
      </footer>
    </div>
  );
}

async function RedirectIfLoggedIn() {
  if (await getCurrentUser()) redirect("/dashboard");
  return null;
}
