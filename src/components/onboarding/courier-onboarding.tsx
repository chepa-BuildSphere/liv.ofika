"use client";

import { useState } from "react";
import { COURIER_TOUR_STEPS } from "@/lib/onboarding/tour-steps";
import {
  CheckCircleIcon,
  CompassIcon,
  HelpCircleIcon,
  PlayIcon,
  XMarkIcon,
} from "@/components/icons";
import { useIsClient, useOnboardingPrefs } from "./onboarding-storage";
import { SpotlightTour } from "./spotlight-tour";

const COURIER_GUIDE_STEPS = [
  {
    num: "01",
    title: "Prendre en charge au dépôt",
    desc: "Appuyez sur « Prendre en charge » quand vous chargez le colis sur la moto.",
  },
  {
    num: "02",
    title: "Appuyer sur « Arrivé » sur place",
    desc: "Devant le client, cliquez sur Arrivé : votre position GPS est enregistrée comme preuve.",
  },
  {
    num: "03",
    title: "Montrer le QR code au client",
    desc: "Le client scanne votre écran avec son téléphone : un code à 4 chiffres s'affiche chez lui.",
  },
  {
    num: "04",
    title: "Taper les 4 chiffres & encaisser",
    desc: "Saisissez le code dicté par le client. La livraison est validée et vous êtes protégé à 100%.",
  },
] as const;

export function CourierOnboarding({ courierId }: { courierId: string }) {
  const scope = `courier_${courierId}`;
  const isClient = useIsClient();
  const [prefs, updatePrefs] = useOnboardingPrefs(scope);
  const [tourOpen, setTourOpen] = useState(false);

  if (!isClient) return null;

  const dismissed = prefs.guidePromptDismissed;

  function handleDismiss() {
    updatePrefs({ guidePromptDismissed: true });
  }

  function handleReopen() {
    updatePrefs({ guidePromptDismissed: false });
  }

  function handleTourClose(completed: boolean) {
    setTourOpen(false);
    if (completed) {
      updatePrefs({ tourCompleted: true, guidePromptDismissed: true });
    }
  }

  return (
    <>
      {dismissed ? (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleReopen}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <HelpCircleIcon className="h-4 w-4 text-[#C2410C]" />
            <span>Comment livrer ?</span>
          </button>
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <CompassIcon className="h-4 w-4 text-[#C2410C]" />
            <span>Visite guidée</span>
          </button>
        </div>
      ) : (
        <section
          aria-label="Guide rapide du livreur"
          className="rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:p-5 shadow-xs space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C2410C]/20 bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                <CompassIcon className="h-3 w-3" />
                <span>Guide Livreur Terrain</span>
              </span>
              <h2 className="text-sm sm:text-base font-extrabold text-[#111111]">
                4 étapes pour protéger chaque course sans discussion
              </h2>
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Masquer le guide livreur"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#EAEAEA] text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>

          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {COURIER_GUIDE_STEPS.map((step) => (
              <li
                key={step.num}
                className="rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] p-3 space-y-1"
              >
                <span className="font-mono text-[10px] font-bold text-[#C2410C]">
                  ÉTAPE {step.num}
                </span>
                <p className="text-xs font-bold text-[#111111]">{step.title}</p>
                <p className="text-[11px] leading-relaxed text-[#52525B]">{step.desc}</p>
              </li>
            ))}
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#15803D]/20 bg-[#F0FDF4] px-3.5 py-2.5 text-[11px] text-[#15803D]">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="h-4 w-4 shrink-0" />
              <span>
                Astuce Chrome : touchez <strong>⋮ → Ajouter à l&apos;écran d&apos;accueil</strong> pour garder Ofika en 1 clic.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setTourOpen(true)}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[#C2410C] px-3 text-xs font-bold text-white hover:bg-[#9A3412]"
            >
              <PlayIcon className="h-3.5 w-3.5" />
              <span>Visite guidée</span>
            </button>
          </div>
        </section>
      )}

      <SpotlightTour
        steps={COURIER_TOUR_STEPS}
        isOpen={tourOpen}
        onClose={handleTourClose}
      />
    </>
  );
}
