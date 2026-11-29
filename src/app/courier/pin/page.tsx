import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireCourier } from "@/lib/auth/courier-session";
import { ChangePinForm } from "./change-pin-form";

export const metadata: Metadata = { title: "Changer mon code PIN — Ofika Livreur" };

// Le livreur connecté change son code PIN (il doit connaître l'actuel).
export default function ChangePinPage() {
  return (
    <div className="mx-auto max-w-md space-y-4 pt-2">
      <Link href="/courier" className="inline-block text-sm font-medium text-[#52525b] hover:text-[#0a0a0a]">
        ← Mes livraisons
      </Link>
      <div className="rounded-[8px] bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0a0a0a]">Changer mon code PIN</h1>
        <p className="mt-2 text-sm leading-relaxed text-[#52525b]">
          Saisissez votre code actuel puis choisissez-en un nouveau. Vos autres téléphones connectés seront déconnectés.
        </p>
        <div className="mt-6">
          <Suspense fallback={<div className="h-72" aria-hidden="true" />}>
            <AuthenticatedForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

async function AuthenticatedForm() {
  await requireCourier();
  return <ChangePinForm />;
}
