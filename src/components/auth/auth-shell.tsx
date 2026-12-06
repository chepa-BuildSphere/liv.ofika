import Link from "next/link";
import type { ReactNode } from "react";
import { ofkFontVars } from "@/app/ofk-fonts";
import { OfikaMark } from "@/components/wordmark";

// Cadre des petites pages d'authentification (mot de passe oublié, réinitialisation), style `.ofk-min`.
export function AuthShell({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className={`ofk-min flex flex-col ${ofkFontVars}`}>
      <header className="border-b border-[var(--line)]">
        <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="ofk-serif inline-flex items-center gap-2.5 text-[26px] leading-none tracking-[-0.02em] text-[var(--ink)]">
            <OfikaMark className="h-7 w-7 shrink-0" />
            <span>
              Ofika<span className="text-[var(--accent)]">.</span>
            </span>
          </Link>
          <Link href="/login" className="ofk-navlink text-sm">
            Connexion
          </Link>
        </div>
      </header>
      <main className="flex flex-1 justify-center px-5 py-16 sm:px-8 sm:py-24">
        <div className="w-full max-w-[420px]">
          <h1 className="ofk-serif text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[48px]">{title}</h1>
          {intro && <div className="mt-4 text-[15px] leading-[1.6] text-[var(--body)]">{intro}</div>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
