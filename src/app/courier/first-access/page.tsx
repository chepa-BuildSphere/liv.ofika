import type { Metadata } from "next";
import { FirstAccessForm } from "./first-access-form";

export const metadata: Metadata = {
  title: "Premier accès livreur — Ofika Delivery",
  robots: { index: false, follow: false },
};

// Page accessible uniquement via le lien envoyé par l'entreprise (WhatsApp) :
// aucun bouton public n'y mène depuis la connexion livreur.
export default function FirstAccessPage() {
  return (
    <div className="mx-auto w-full max-w-[480px] rounded-[8px] bg-white px-5 py-7 sm:mt-4 sm:border sm:border-[#EAEAEA] sm:p-8">
      <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-[#111111]">
        Créer mon code PIN
      </h1>
      <p className="mt-1.5 text-sm leading-relaxed text-[#787774]">
        Entrez votre numéro et le code reçu de votre entreprise.
      </p>

      <div className="mt-7">
        <FirstAccessForm />
      </div>
    </div>
  );
}
