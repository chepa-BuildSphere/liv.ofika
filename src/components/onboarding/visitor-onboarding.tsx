"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import {
  VISITOR_ROLE_GUIDES,
  VISITOR_TOUR_STEPS,
  type VisitorRoleId,
} from "@/lib/onboarding/tour-steps";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CompassIcon,
  PlayIcon,
  XMarkIcon,
} from "@/components/icons";
import { useIsClient, useOnboardingPrefs } from "./onboarding-storage";
import { QrHandoverSimulator } from "./qr-handover-simulator";
import { SpotlightTour } from "./spotlight-tour";

const VISITOR_SCOPE = "public_visitor";

type ModalTab = "roles" | "simulator";

export function VisitorOnboarding({
  variant = "floating",
  showFloatingPrompt = true,
}: {
  variant?: "floating" | "inline-button";
  showFloatingPrompt?: boolean;
}) {
  const isClient = useIsClient();
  const [prefs, updatePrefs] = useOnboardingPrefs(VISITOR_SCOPE);
  const [promptReady, setPromptReady] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<ModalTab>("roles");
  const [selectedRole, setSelectedRole] = useState<VisitorRoleId>("merchant");
  const [tourOpen, setTourOpen] = useState(false);
  const modalTitleId = useId();

  useEffect(() => {
    const timer = window.setTimeout(() => setPromptReady(true), 700);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    function handleOpenEvent(ev: Event) {
      const custom = ev as CustomEvent<{ tab?: ModalTab; tour?: boolean }>;
      if (custom.detail?.tour) {
        setModalOpen(false);
        setTourOpen(true);
        return;
      }
      if (custom.detail?.tab) {
        setModalTab(custom.detail.tab);
      }
      setModalOpen(true);
    }
    window.addEventListener("ofika:open-visitor-onboarding", handleOpenEvent);
    return () => window.removeEventListener("ofika:open-visitor-onboarding", handleOpenEvent);
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  if (variant === "inline-button") {
    return (
      <button
        type="button"
        onClick={() => {
          window.dispatchEvent(
            new CustomEvent("ofika:open-visitor-onboarding", { detail: { tab: "roles" } }),
          );
        }}
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-[6px] bg-white px-3 text-sm font-medium text-[#0a0a0a] transition-[background-color,color,transform] duration-150 hover:bg-[#0a0a0a] hover:text-white active:scale-[0.98]"
      >
        <CompassIcon className="h-4 w-4 shrink-0 text-[#C2410C]" />
        <span className="hidden xl:inline">Guide interactif</span>
        <span className="xl:hidden">Guide</span>
      </button>
    );
  }

  const promptVisible = promptReady && !prefs.guidePromptDismissed && !prefs.tourCompleted;

  function dismissPrompt() {
    updatePrefs({ guidePromptDismissed: true });
  }

  function startTour() {
    setModalOpen(false);
    updatePrefs({ guidePromptDismissed: true });
    setTourOpen(true);
  }

  function closeTour(completed: boolean) {
    setTourOpen(false);
    updatePrefs({
      tourCompleted: completed,
      guidePromptDismissed: true,
    });
  }

  const activeGuide =
    VISITOR_ROLE_GUIDES.find((g) => g.id === selectedRole) ?? VISITOR_ROLE_GUIDES[0];

  return (
    <>
      {/* Barre flottante discrète d'accueil pour nouveaux visiteurs */}
      {isClient && showFloatingPrompt && (
        <div className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
          {promptVisible ? (
            <div
              role="region"
              aria-label="Guide de démarrage Ofika"
              className="w-[340px] max-w-full rounded-[14px] border border-[#EAEAEA] bg-white p-4 shadow-[0_12px_36px_rgba(0,0,0,0.12)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#C2410C]">
                    <CompassIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#111111]">Nouveau sur Ofika Delivery ?</p>
                    <p className="text-[11px] text-[#52525B]">
                      Apprenez à utiliser la plateforme en 1 minute.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissPrompt}
                  aria-label="Fermer l'assistant d'accueil"
                  className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#52525B] hover:bg-[#F7F6F3] hover:text-[#111111]"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={startTour}
                  className="inline-flex h-8.5 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#C2410C] px-3 text-xs font-bold text-white hover:bg-[#9A3412]"
                >
                  <PlayIcon className="h-3.5 w-3.5" />
                  <span>Visite guidée</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updatePrefs({ guidePromptDismissed: true });
                    setModalTab("simulator");
                    setModalOpen(true);
                  }}
                  className="inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                >
                  <span>Tester le QR</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setModalTab("roles");
                setModalOpen(true);
              }}
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] shadow-[0_8px_24px_rgba(0,0,0,0.08)] transition-all hover:border-[#111111]"
            >
              <BookOpenIcon className="h-4 w-4 text-[#C2410C]" />
              <span>Comment utiliser le site</span>
            </button>
          )}
        </div>
      )}

      {/* Fenêtre modale d'onboarding par profil + simulateur QR */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[16px] border border-[#EAEAEA] bg-white p-5 sm:p-6 shadow-[0_24px_60px_rgba(0,0,0,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] pb-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C2410C]/20 bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
                  Onboarding Utilisateur
                </span>
                <h2 id={modalTitleId} className="mt-2 text-lg sm:text-xl font-extrabold text-[#111111]">
                  Apprenez à utiliser Ofika Delivery selon votre rôle
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Fermer le guide"
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#EAEAEA] text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>

            {/* Onglets principaux du guide */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 rounded-lg border border-[#EAEAEA] bg-[#F7F6F3] p-1">
                <button
                  type="button"
                  onClick={() => setModalTab("roles")}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    modalTab === "roles"
                      ? "bg-[#111111] text-white"
                      : "text-[#52525B] hover:text-[#111111]"
                  }`}
                >
                  Parcours par profil
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab("simulator")}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    modalTab === "simulator"
                      ? "bg-[#111111] text-white"
                      : "text-[#52525B] hover:text-[#111111]"
                  }`}
                >
                  Simulateur QR en direct
                </button>
              </div>

              <button
                type="button"
                onClick={startTour}
                className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                <CompassIcon className="h-3.5 w-3.5 text-[#C2410C]" />
                <span>Visite guidée de la page</span>
              </button>
            </div>

            {modalTab === "roles" ? (
              <div className="mt-5 space-y-5">
                {/* Sélecteur de rôle */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {VISITOR_ROLE_GUIDES.map((guide) => {
                    const isActive = guide.id === selectedRole;
                    return (
                      <button
                        key={guide.id}
                        type="button"
                        onClick={() => setSelectedRole(guide.id)}
                        className={`cursor-pointer rounded-xl border p-3 text-left transition-all ${
                          isActive
                            ? "border-[#C2410C] bg-[#FFF7ED]"
                            : "border-[#EAEAEA] bg-white hover:border-[#A1A1AA]"
                        }`}
                      >
                        <p
                          className={`text-xs font-bold ${
                            isActive ? "text-[#C2410C]" : "text-[#111111]"
                          }`}
                        >
                          {guide.label}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#52525B] line-clamp-2">
                          {guide.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Détail des 4 étapes du rôle choisi */}
                <div className="rounded-xl border border-[#EAEAEA] bg-[#FBFBFA] p-4 space-y-4">
                  <p className="text-xs leading-relaxed text-[#52525B]">{activeGuide.summary}</p>
                  <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {activeGuide.steps.map((step) => (
                      <li
                        key={step.number}
                        className="rounded-lg border border-[#EAEAEA] bg-white p-3.5 space-y-1"
                      >
                        <span className="font-mono text-[10px] font-bold text-[#C2410C]">
                          ÉTAPE {step.number}
                        </span>
                        <p className="text-xs font-bold text-[#111111]">{step.title}</p>
                        <p className="text-[11px] leading-relaxed text-[#52525B]">{step.detail}</p>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* CTA adaptés au profil */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAEAEA] pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={activeGuide.primaryCta.href}
                      onClick={() => setModalOpen(false)}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#C2410C] px-4 text-xs font-bold text-white hover:bg-[#9A3412]"
                    >
                      <span>{activeGuide.primaryCta.label}</span>
                      <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                    {activeGuide.secondaryCta && (
                      <Link
                        href={activeGuide.secondaryCta.href}
                        onClick={() => setModalOpen(false)}
                        className="inline-flex h-10 items-center rounded-lg border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                      >
                        {activeGuide.secondaryCta.label}
                      </Link>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setModalTab("simulator")}
                    className="cursor-pointer text-xs font-semibold text-[#C2410C] hover:underline"
                  >
                    Essayer le simulateur QR →
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5">
                <QrHandoverSimulator />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Visite guidée pas-à-pas sur la page d'accueil */}
      <SpotlightTour
        steps={VISITOR_TOUR_STEPS}
        isOpen={tourOpen}
        onClose={closeTour}
      />
    </>
  );
}
