import Link from "next/link";
import type { ReactNode } from "react";
import { ofkFontVars } from "@/app/ofk-fonts";
import { OfikaMark } from "@/components/wordmark";

// Mise en page commune des pages légales (style minimaliste `.ofk-min`).
export function LegalPage({
  title,
  updatedAt,
  intro,
  children,
}: {
  title: string;
  updatedAt: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <div className={`ofk-min flex flex-col ${ofkFontVars}`}>
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="ofk-serif inline-flex items-center gap-2.5 text-[26px] leading-none tracking-[-0.02em] text-[var(--ink)]">
            <OfikaMark className="h-7 w-7 shrink-0" />
            <span>
              Ofika<span className="text-[var(--accent)]">.</span>
            </span>
          </Link>
          <nav aria-label="Pages légales" className="flex gap-5 text-sm">
            <Link href="/terms" className="ofk-navlink">Conditions</Link>
            <Link href="/privacy" className="ofk-navlink">Confidentialité</Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 px-5 py-16 sm:px-8 lg:py-24">
        <article className="ofk-legal mx-auto max-w-[68ch]">
          <p className="ofk-eyebrow">Mis à jour le {updatedAt}</p>
          <h1 className="ofk-serif mt-4 text-[44px] leading-[1.05] tracking-[-0.03em] sm:text-[56px]">{title}</h1>
          <p className="mt-6 text-lg leading-[1.6] text-[var(--body)]">{intro}</p>
          <div className="mt-12">{children}</div>
        </article>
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
