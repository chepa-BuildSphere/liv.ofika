import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { db } from "@/db";
import { AuthShell } from "@/components/auth/auth-shell";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/activation";
import { findPasswordReset } from "@/lib/auth/password-reset";
import { ResetPasswordForm } from "./reset-form";

export const metadata: Metadata = {
  title: "Nouveau mot de passe — Ofika Delivery",
  // Le jeton est dans l'URL : ne pas l'envoyer à d'autres sites ni l'indexer
  referrer: "no-referrer",
  robots: { index: false, follow: false },
};

const PROBLEM_TEXT = {
  INVALID: "Ce lien n'est pas valide. Il a peut-être été remplacé par un lien plus récent.",
  EXPIRED: "Ce lien a expiré : il est valable 1 heure.",
  USED: "Ce lien a déjà été utilisé.",
} as const;

export default function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <AuthShell title="Nouveau mot de passe">
      <Suspense fallback={<p className="text-sm text-[var(--muted)]">Vérification du lien…</p>}>
        <Reset params={params} />
      </Suspense>
    </AuthShell>
  );
}

async function Reset({ params }: { params: Promise<{ token: string }> }) {
  await connection(); // validité du lien = heure actuelle + base : toujours à la requête
  const { token } = await params;
  const found = await findPasswordReset(db, token);

  if (!found.ok) {
    return (
      <div className="space-y-5">
        <p role="alert" className="rounded-[8px] border border-[#f1e2b8] bg-[#fbf3db] px-4 py-3 text-[15px] leading-[1.6] text-[#956400]">
          {PROBLEM_TEXT[found.problem]}
        </p>
        <Link href="/forgot-password" className="ofk-btn-primary h-12 w-full text-base">
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-6 text-[15px] leading-[1.6] text-[var(--body)]">
        Bonjour <strong className="font-medium text-[var(--ink)]">{found.user.name}</strong>, choisissez un nouveau mot de passe pour
        votre compte <strong className="font-medium text-[var(--ink)]">{found.companyName}</strong>.
      </p>
      <ResetPasswordForm token={token} minLength={MIN_PASSWORD_LENGTH} />
    </>
  );
}
