import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { OfikaMark } from "@/components/wordmark";
import { PwaStatus } from "./pwa-status";

export const viewport: Viewport = {
  themeColor: "#C2410C",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  title: "Espace livreur — Ofika Delivery",
  appleWebApp: {
    capable: true,
    title: "Ofika Livreur",
    statusBarStyle: "default",
  },
};

export default function CourierLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-[100svh] flex-1 flex-col bg-[#eef0f3] text-[#0a0a0a]">
      {/* Barre supérieure compacte et tactile pour mobile et desktop */}
      <header className="sticky top-0 z-30 bg-[#eef0f3] p-2">
        <div className="mx-auto flex max-w-5xl items-stretch gap-2">
          <Link
            href="/"
            className="flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-[8px] bg-[#0a0a0a] px-3 text-base font-semibold tracking-tight text-white transition-opacity duration-150 hover:opacity-90 sm:h-12 sm:px-3.5 sm:text-lg"
          >
            <OfikaMark className="h-6 w-6 shrink-0" />
            <span>
              Ofika <span className="ml-1 text-[#ea580c]">Delivery</span>
            </span>
          </Link>

          <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-[8px] bg-[#e2e5ea] px-3.5 sm:px-5">
            <Link
              href="/courier"
              className="hidden whitespace-nowrap text-sm font-medium text-[#0a0a0a] transition-opacity duration-150 hover:opacity-70 sm:inline"
            >
              Portail livreur
            </Link>
            <div data-onboarding-target="courier-pwa-status" className="ml-auto">
              <PwaStatus />
            </div>
          </div>
        </div>
      </header>

      {/* Conteneur principal fluide */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-2 pb-10 pt-1 sm:px-4 sm:pt-2">
        {children}
      </main>
    </div>
  );
}
