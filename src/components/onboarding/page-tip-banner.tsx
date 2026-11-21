"use client";

import { HelpCircleIcon, XMarkIcon } from "@/components/icons";
import { useIsClient, useOnboardingPrefs } from "./onboarding-storage";

export type PageTipItem = {
  step: string;
  label: string;
};

export function PageTipBanner({
  tipKey,
  title,
  items,
}: {
  tipKey: string;
  title: string;
  items: readonly PageTipItem[];
}) {
  const isClient = useIsClient();
  const [prefs, updatePrefs] = useOnboardingPrefs("espace_page_tips");

  if (!isClient) return null;

  const dismissed = Boolean(prefs.dismissedTips[tipKey]);

  if (dismissed) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => updatePrefs({ dismissedTips: { [tipKey]: false } })}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-[11px] font-semibold text-[#52525B] hover:border-[#111111] hover:text-[#111111]"
        >
          <HelpCircleIcon className="h-3.5 w-3.5 text-[#C2410C]" />
          <span>Mode d&apos;emploi de cette page</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label={title}
      className="rounded-xl border border-[#EAEAEA] bg-[#F7F6F3] p-4 text-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#FFF7ED] text-[#C2410C]">
            <HelpCircleIcon className="h-3.5 w-3.5" />
          </span>
          <p className="font-bold text-[#111111]">{title}</p>
        </div>

        <button
          type="button"
          onClick={() => updatePrefs({ dismissedTips: { [tipKey]: true } })}
          aria-label="Masquer le mode d'emploi"
          className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[#52525B] hover:bg-white hover:text-[#111111]"
        >
          <XMarkIcon className="h-3.5 w-3.5" />
        </button>
      </div>

      <ol className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.step} className="rounded-lg border border-[#EAEAEA] bg-white px-3 py-2">
            <span className="font-mono text-[10px] font-bold text-[#C2410C]">{item.step}</span>
            <p className="mt-0.5 text-[11px] leading-relaxed text-[#52525B]">{item.label}</p>
          </li>
        ))}
      </ol>
    </aside>
  );
}
