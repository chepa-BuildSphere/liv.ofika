"use client";

import Link from "next/link";
import { useState } from "react";
import type { CompanyOnboardingProgress } from "@/lib/onboarding/company-onboarding";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  CheckIcon,
  CompassIcon,
  PlayIcon,
  XMarkIcon,
} from "@/components/icons";
import { useEspaceOnboarding } from "./espace-onboarding-provider";
import { useIsClient, useOnboardingPrefs } from "./onboarding-storage";
import { QrHandoverSimulator } from "./qr-handover-simulator";

export function EspaceOnboardingCard({ progress }: { progress: CompanyOnboardingProgress }) {
  const ctx = useEspaceOnboarding();
  const isClient = useIsClient();
  const scope = `espace_${progress.companyId}_${progress.userId}`;
  const [prefs, updatePrefs] = useOnboardingPrefs(scope);
  const [simulatorOpen, setSimulatorOpen] = useState(false);

  if (!isClient || prefs.checklistDismissed) return null;

  const collapsed = prefs.checklistCollapsed;

  function handleDismiss() {
    updatePrefs({ checklistDismissed: true });
  }

  function handleToggleCollapse() {
    updatePrefs({ checklistCollapsed: !collapsed });
  }

  return (
    <>
      <section
        aria-label="Guide de démarrage de votre espace"
        className="rounded-xl border border-[#EAEAEA] bg-white p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C2410C]/20 bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                <CompassIcon className="h-3 w-3" />
                <span>Guide de démarrage</span>
              </span>
              <span className="font-mono text-xs font-bold text-[#111111]">
                {progress.completedRequiredCount} / {progress.totalRequiredCount} étapes ({progress.progressPercent}%)
              </span>
              {progress.allRequiredComplete && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#15803D]/20 bg-[#F0FDF4] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                  <CheckCircleIcon className="h-3 w-3" />
                  <span>Prêt pour le terrain</span>
                </span>
              )}
            </div>
            <h2 className="text-base font-bold text-[#111111]">
              {progress.allRequiredComplete
                ? "Bravo ! Votre espace entreprise est opérationnel."
                : "Configurez Ofika Delivery en quelques minutes"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {ctx && (
              <button
                type="button"
                onClick={ctx.openTour}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-[#C2410C] px-3 text-xs font-bold text-white transition-colors hover:bg-[#9A3412]"
              >
                <PlayIcon className="h-3.5 w-3.5" />
                <span>Visite guidée</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSimulatorOpen(true)}
              className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
            >
              <BookOpenIcon className="h-3.5 w-3.5 text-[#52525B]" />
              <span>Simuler le QR</span>
            </button>
            <button
              type="button"
              onClick={handleToggleCollapse}
              className="inline-flex h-8.5 cursor-pointer items-center rounded-lg border border-[#EAEAEA] bg-[#FBFBFA] px-2.5 text-xs font-medium text-[#52525B] hover:text-[#111111]"
            >
              {collapsed ? "Déplier" : "Réduire"}
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Masquer le guide de démarrage"
              className="inline-flex h-8.5 cursor-pointer items-center gap-1 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs font-medium text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
            >
              <XMarkIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Masquer</span>
            </button>
          </div>
        </div>

        {/* Barre de progression */}
        <div className="h-2 w-full overflow-hidden rounded-full bg-[#F0EFEA]">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              progress.allRequiredComplete ? "bg-[#15803D]" : "bg-[#C2410C]"
            }`}
            style={{ width: `${progress.progressPercent}%` }}
          />
        </div>

        {/* Étapes */}
        {!collapsed && (
          <ol className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {progress.steps.map((step) => (
              <li
                key={step.id}
                className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  step.completed
                    ? "border-[#15803D]/20 bg-[#F0FDF4]/50"
                    : "border-[#EAEAEA] bg-[#FBFBFA] hover:border-[#D4D4D4]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      step.completed
                        ? "border-[#15803D] bg-[#15803D] text-white"
                        : "border-[#A1A1AA] bg-white text-transparent"
                    }`}
                    aria-hidden="true"
                  >
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p
                        className={`text-xs font-bold ${
                          step.completed ? "text-[#15803D]" : "text-[#111111]"
                        }`}
                      >
                        {step.title}
                      </p>
                      {step.optional && (
                        <span className="rounded-full border border-[#EAEAEA] bg-white px-1.5 py-0.2 font-mono text-[9px] uppercase text-[#52525B]">
                          Optionnel
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#52525B]">{step.description}</p>
                  </div>
                </div>

                <Link
                  href={step.href}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${
                    step.completed
                      ? "border border-[#EAEAEA] bg-white text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
                      : "bg-[#111111] text-white hover:bg-[#333333]"
                  }`}
                >
                  <span>{step.ctaLabel}</span>
                  <ArrowRightIcon className="h-3 w-3" />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Modale simulateur QR */}
      {simulatorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Simulateur de preuve QR Ofika"
          className="fixed inset-0 z-[85] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setSimulatorOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[16px] border border-[#EAEAEA] bg-white p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#111111]">
                  Démonstration interactive : la remise par QR code
                </h3>
                <p className="text-xs text-[#52525B]">
                  Visualisez exactement ce que voient votre livreur et votre client sur le terrain.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSimulatorOpen(false)}
                aria-label="Fermer le simulateur"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#EAEAEA] text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>

            <QrHandoverSimulator />
          </div>
        </div>
      )}
    </>
  );
}
