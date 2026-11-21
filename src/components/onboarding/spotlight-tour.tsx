"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { TourPlacement, TourStep } from "@/lib/onboarding/tour-steps";
import { ChevronLeftIcon, ArrowRightIcon, XMarkIcon, CompassIcon } from "@/components/icons";

type Rect = {
  top: number;
  left: number;
  width: number;
  height: number;
};

type TooltipPosition = {
  top: number;
  left: number;
  width: number;
  centered: boolean;
};

const CARD_MAX_WIDTH = 360;
const CARD_MIN_HEIGHT = 210;
const VIEWPORT_MARGIN = 16;
const TARGET_PADDING = 8;

function isElementVisible(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

function findVisibleTarget(target?: string): HTMLElement | null {
  if (!target || typeof document === "undefined") return null;
  const escaped =
    typeof CSS !== "undefined" && typeof CSS.escape === "function"
      ? CSS.escape(target)
      : target.replace(/[^a-zA-Z0-9_-]/g, "");
  const candidates = document.querySelectorAll(`[data-onboarding-target="${escaped}"]`);
  for (const el of candidates) {
    if (isElementVisible(el)) return el;
  }
  return null;
}

function computeTooltipPosition(
  rect: Rect | null,
  preferred: TourPlacement = "bottom",
  vw: number,
  vh: number,
): TooltipPosition {
  const cardWidth = Math.min(CARD_MAX_WIDTH, vw - VIEWPORT_MARGIN * 2);

  if (!rect || preferred === "center" || vw < 420) {
    return {
      top: Math.max(VIEWPORT_MARGIN, Math.round((vh - CARD_MIN_HEIGHT) / 2)),
      left: Math.round((vw - cardWidth) / 2),
      width: cardWidth,
      centered: !rect || preferred === "center",
    };
  }

  const gap = 14;
  const clampLeft = (l: number) =>
    Math.max(VIEWPORT_MARGIN, Math.min(vw - cardWidth - VIEWPORT_MARGIN, Math.round(l)));
  const clampTop = (t: number) =>
    Math.max(VIEWPORT_MARGIN, Math.min(vh - CARD_MIN_HEIGHT - VIEWPORT_MARGIN, Math.round(t)));

  const spaceBelow = vh - (rect.top + rect.height);
  const spaceAbove = rect.top;
  const spaceRight = vw - (rect.left + rect.width);
  const spaceLeft = rect.left;

  let placement: TourPlacement = preferred;
  if (placement === "right" && spaceRight < cardWidth + gap + VIEWPORT_MARGIN) {
    placement = spaceBelow >= CARD_MIN_HEIGHT + gap ? "bottom" : "center";
  } else if (placement === "left" && spaceLeft < cardWidth + gap + VIEWPORT_MARGIN) {
    placement = spaceBelow >= CARD_MIN_HEIGHT + gap ? "bottom" : "center";
  } else if (placement === "bottom" && spaceBelow < CARD_MIN_HEIGHT + gap && spaceAbove > spaceBelow) {
    placement = "top";
  } else if (placement === "top" && spaceAbove < CARD_MIN_HEIGHT + gap && spaceBelow > spaceAbove) {
    placement = "bottom";
  }

  if (placement === "right") {
    return {
      top: clampTop(rect.top + rect.height / 2 - CARD_MIN_HEIGHT / 2),
      left: clampLeft(rect.left + rect.width + gap),
      width: cardWidth,
      centered: false,
    };
  }
  if (placement === "left") {
    return {
      top: clampTop(rect.top + rect.height / 2 - CARD_MIN_HEIGHT / 2),
      left: clampLeft(rect.left - cardWidth - gap),
      width: cardWidth,
      centered: false,
    };
  }
  if (placement === "top") {
    return {
      top: clampTop(rect.top - CARD_MIN_HEIGHT - gap),
      left: clampLeft(rect.left + rect.width / 2 - cardWidth / 2),
      width: cardWidth,
      centered: false,
    };
  }
  if (placement === "bottom") {
    return {
      top: clampTop(rect.top + rect.height + gap),
      left: clampLeft(rect.left + rect.width / 2 - cardWidth / 2),
      width: cardWidth,
      centered: false,
    };
  }

  return {
    top: Math.max(VIEWPORT_MARGIN, Math.round((vh - CARD_MIN_HEIGHT) / 2)),
    left: Math.round((vw - cardWidth) / 2),
    width: cardWidth,
    centered: true,
  };
}

export function SpotlightTour({
  steps,
  isOpen,
  onClose,
  initialStepIndex = 0,
}: {
  steps: readonly TourStep[];
  isOpen: boolean;
  onClose: (completed: boolean) => void;
  initialStepIndex?: number;
}) {
  if (!isOpen || steps.length === 0) return null;
  return (
    <SpotlightTourDialog
      key={initialStepIndex}
      steps={steps}
      onClose={onClose}
      initialStepIndex={initialStepIndex}
    />
  );
}

function SpotlightTourDialog({
  steps,
  onClose,
  initialStepIndex,
}: {
  steps: readonly TourStep[];
  onClose: (completed: boolean) => void;
  initialStepIndex: number;
}) {
  const [stepIndex, setStepIndex] = useState(() =>
    Math.min(Math.max(0, initialStepIndex), Math.max(0, steps.length - 1)),
  );
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [viewport, setViewport] = useState({ vw: 1280, vh: 800 });
  const maskId = useId();
  const titleId = useId();
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  const safeIndex = Math.min(Math.max(0, stepIndex), Math.max(0, steps.length - 1));
  const currentStep = steps[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === steps.length - 1;

  const measureTarget = useCallback(() => {
    if (!currentStep) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport({ vw, vh });

    const el = findVisibleTarget(currentStep.target);
    if (!el) {
      setTargetRect(null);
      return;
    }

    const r = el.getBoundingClientRect();
    setTargetRect({
      top: Math.max(0, r.top - TARGET_PADDING),
      left: Math.max(0, r.left - TARGET_PADDING),
      width: Math.min(vw, r.width + TARGET_PADDING * 2),
      height: Math.min(vh, r.height + TARGET_PADDING * 2),
    });
  }, [currentStep]);

  useLayoutEffect(() => {
    if (!currentStep) return;
    const el = findVisibleTarget(currentStep.target);
    if (el) {
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      el.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "center",
        inline: "nearest",
      });
    }

    const rafId = window.requestAnimationFrame(measureTarget);
    const timer = window.setTimeout(measureTarget, 260);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [currentStep, measureTarget]);

  useEffect(() => {
    const onResizeOrScroll = () => measureTarget();
    window.addEventListener("resize", onResizeOrScroll, { passive: true });
    window.addEventListener("scroll", onResizeOrScroll, { passive: true });

    const el = findVisibleTarget(currentStep?.target);
    const ro = el && typeof ResizeObserver !== "undefined" ? new ResizeObserver(measureTarget) : null;
    if (el && ro) ro.observe(el);

    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll);
      ro?.disconnect();
    };
  }, [currentStep?.target, measureTarget]);

  useEffect(() => {
    nextButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (isLast) onClose(true);
        else setStepIndex((i) => Math.min(steps.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (!isFirst) setStepIndex((i) => Math.max(0, i - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFirst, isLast, steps.length, onClose]);

  if (!currentStep) return null;

  const pos = computeTooltipPosition(
    targetRect,
    currentStep.placement,
    viewport.vw,
    viewport.vh,
  );
  const progressPercent = Math.round(((safeIndex + 1) / steps.length) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-[90]"
    >
      {/* Calque d'assombrissement avec découpe SVG autour de l'élément ciblé */}
      <svg
        aria-hidden="true"
        className="fixed inset-0 h-full w-full"
        onClick={() => onClose(false)}
      >
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            {targetRect && !pos.centered && (
              <rect
                x={targetRect.left}
                y={targetRect.top}
                width={targetRect.width}
                height={targetRect.height}
                rx={12}
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(17, 17, 17, 0.58)"
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Anneau de focus visuel autour de l'élément ciblé */}
      {targetRect && !pos.centered && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-[12px] border-2 border-[#C2410C] shadow-[0_0_0_4px_rgba(194,65,12,0.18)] transition-all duration-200"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      {/* Carte d'explication interactive */}
      <div
        className="fixed z-[92] rounded-[14px] border border-[#EAEAEA] bg-white p-5 text-[#111111] shadow-[0_20px_50px_rgba(0,0,0,0.22)]"
        style={{
          top: pos.top,
          left: pos.left,
          width: pos.width,
        }}
      >
        {/* Barre de progression fine */}
        <div className="mb-3 h-1 w-full overflow-hidden rounded-full bg-[#F0EFEA]">
          <div
            className="h-full rounded-full bg-[#C2410C] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C2410C]/20 bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#C2410C]">
              <CompassIcon className="h-3 w-3" />
              <span>
                Étape {safeIndex + 1} / {steps.length}
              </span>
            </span>
            {currentStep.badge && (
              <span className="rounded-full border border-[#EAEAEA] bg-[#F7F6F3] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#52525B]">
                {currentStep.badge}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onClose(false)}
            aria-label="Fermer la visite guidée"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#EAEAEA] text-[#52525B] transition-colors hover:border-[#111111] hover:text-[#111111]"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>

        <h3 id={titleId} className="mt-3 text-base font-bold leading-snug text-[#111111]">
          {currentStep.title}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-[#52525B]">
          {currentStep.description}
        </p>

        {currentStep.actionHref && currentStep.actionLabel && (
          <div className="mt-3">
            <Link
              href={currentStep.actionHref}
              onClick={() => onClose(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] hover:underline"
            >
              <span>{currentStep.actionLabel}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3.5">
          <button
            type="button"
            onClick={() => onClose(false)}
            className="cursor-pointer text-[11px] font-medium text-[#52525B] hover:text-[#111111] hover:underline"
          >
            Passer
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-[8px] border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111]"
              >
                <ChevronLeftIcon className="h-3.5 w-3.5" />
                <span>Précédent</span>
              </button>
            )}

            <button
              ref={nextButtonRef}
              type="button"
              onClick={() => {
                if (isLast) onClose(true);
                else setStepIndex((i) => Math.min(steps.length - 1, i + 1));
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#C2410C] px-4 text-xs font-bold text-white transition-colors hover:bg-[#9A3412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
            >
              <span>{isLast ? "Terminer" : "Suivant"}</span>
              {!isLast && <ArrowRightIcon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
