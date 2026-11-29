import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCurrentCourier } from "@/lib/auth/courier-session";
import { CourierLoginForm } from "./courier-login-form";

export const metadata: Metadata = {
  title: "Connexion Livreur — Ofika Delivery",
  description: "Accès mobile à la tournée et validation des colis par QR code.",
};

export default function CourierLoginPage() {
  return (
    <div className="ofika-editorial rounded-[8px]">
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Source+Serif+4:ital,wght@0,400;0,600;1,400;1,600&display=swap"
      />

      <div className="grid grid-cols-1 gap-2 md:grid-cols-12">
        {/* Formulaire : seul bloc visible sur mobile */}
        <section className="flex flex-col justify-between rounded-[8px] bg-[#ffffff] px-5 py-7 sm:p-10 md:order-2 md:col-span-7">
          <div>
            <h1 className="text-[30px] leading-[1.05] tracking-[-0.02em] text-[#0a0a0a] sm:text-[42px]">
              Ouvrir ma tournée.
            </h1>
            <p className="mt-2 max-w-[42ch] text-base leading-[1.45] text-[#52525b] sm:mt-3 sm:text-[18px] sm:text-[#0a0a0a]">
              Numéro et code PIN à 6 chiffres.
            </p>

            <div className="mt-7 sm:mt-8">
              <CourierLoginForm />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#eef0f3] pt-5 text-sm text-[#52525b] sm:justify-between sm:border-0 sm:pt-4">
            <Link
              href="/login"
              className="font-medium text-[#0a0a0a] underline decoration-[#0a0a0a]/30 underline-offset-4 transition-opacity duration-150 hover:opacity-70"
            >
              Connexion entreprise
            </Link>
            <Link href="/" className="hidden transition-colors duration-150 hover:text-[#0a0a0a] sm:inline">
              Retour à l&apos;accueil
            </Link>
          </div>
        </section>

        {/* Colonne éditoriale : desktop uniquement */}
        <aside className="hidden flex-col justify-between gap-4 rounded-[8px] bg-[#0a0a0a] p-2 text-white md:order-1 md:col-span-5 md:flex">
          <div>
            <div className="ofika-shutter-frame overflow-hidden rounded-[6px] bg-[#141417]">
              <Image
                src="/abidjan-street-dispatch.jpg"
                alt="Livreur Ofika Delivery circulant à Abidjan Plateau"
                width={1000}
                height={625}
                className="ofika-shutter-img aspect-[16/10] w-full object-cover grayscale contrast-[1.06]"
              />
            </div>

            <div className="p-4 sm:p-5">
              <h2 className="text-[24px] leading-[1.15] text-white sm:text-[28px]">
                Protégé à chaque remise.
              </h2>
              <ul className="mt-4 space-y-2.5 text-base leading-[1.5] text-[#d4d4d8]">
                <li>Pointage GPS enregistré devant le client.</li>
                <li>QR code temporaire validé par code à 4 chiffres.</li>
                <li>Directement dans Google Chrome, sans appli.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <Suspense fallback={null}>
        <RedirectIfLoggedIn />
      </Suspense>
    </div>
  );
}

async function RedirectIfLoggedIn() {
  if (await getCurrentCourier()) redirect("/courier");
  return null;
}
