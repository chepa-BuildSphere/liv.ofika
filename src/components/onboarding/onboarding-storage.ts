"use client";

import { useCallback, useSyncExternalStore } from "react";

export type OnboardingPrefs = {
  tourCompleted: boolean;
  checklistDismissed: boolean;
  checklistCollapsed: boolean;
  guidePromptDismissed: boolean;
  dismissedTips: Record<string, boolean>;
};

const DEFAULT_PREFS: OnboardingPrefs = {
  tourCompleted: false,
  checklistDismissed: false,
  checklistCollapsed: false,
  guidePromptDismissed: false,
  dismissedTips: {},
};

const PREFIX = "ofika_onboarding_v1_";
const PREFS_EVENT = "ofika:onboarding-prefs-changed";

const rawCache = new Map<string, { raw: string | null; parsed: OnboardingPrefs }>();

function sanitizeScope(scope: string): string {
  return scope.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
}

function parsePrefs(raw: string | null): OnboardingPrefs {
  if (!raw) return DEFAULT_PREFS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_PREFS;
    }
    const obj = parsed as Record<string, unknown>;
    const rawTips = obj.dismissedTips;
    const dismissedTips: Record<string, boolean> = {};
    if (rawTips && typeof rawTips === "object" && !Array.isArray(rawTips)) {
      for (const [k, v] of Object.entries(rawTips as Record<string, unknown>)) {
        if (typeof v === "boolean" && k.length <= 64) {
          dismissedTips[k] = v;
        }
      }
    }
    return {
      tourCompleted: Boolean(obj.tourCompleted),
      checklistDismissed: Boolean(obj.checklistDismissed),
      checklistCollapsed: Boolean(obj.checklistCollapsed),
      guidePromptDismissed: Boolean(obj.guidePromptDismissed),
      dismissedTips,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function readOnboardingPrefs(scope: string): OnboardingPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  const key = `${PREFIX}${sanitizeScope(scope)}`;
  try {
    const raw = window.localStorage.getItem(key);
    const cached = rawCache.get(key);
    if (cached && cached.raw === raw) {
      return cached.parsed;
    }
    const parsed = parsePrefs(raw);
    rawCache.set(key, { raw, parsed });
    return parsed;
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writeOnboardingPrefs(
  scope: string,
  patch: Partial<Omit<OnboardingPrefs, "dismissedTips">> & {
    dismissedTips?: Record<string, boolean>;
  },
): OnboardingPrefs {
  const current = readOnboardingPrefs(scope);
  const next: OnboardingPrefs = {
    tourCompleted: patch.tourCompleted ?? current.tourCompleted,
    checklistDismissed: patch.checklistDismissed ?? current.checklistDismissed,
    checklistCollapsed: patch.checklistCollapsed ?? current.checklistCollapsed,
    guidePromptDismissed: patch.guidePromptDismissed ?? current.guidePromptDismissed,
    dismissedTips: patch.dismissedTips
      ? { ...current.dismissedTips, ...patch.dismissedTips }
      : current.dismissedTips,
  };
  if (typeof window !== "undefined") {
    const key = `${PREFIX}${sanitizeScope(scope)}`;
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(key, serialized);
      rawCache.set(key, { raw: serialized, parsed: next });
      window.dispatchEvent(new CustomEvent(PREFS_EVENT, { detail: { scope } }));
    } catch {
      // Stockage local indisponible (mode privé ou quota) : ignorer sans bloquer l'UX.
    }
  }
  return next;
}

const subscribeNoop = () => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function useOnboardingPrefs(scope: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") return () => {};
      const onStorage = (e: StorageEvent) => {
        if (!e.key || e.key === `${PREFIX}${sanitizeScope(scope)}`) {
          onStoreChange();
        }
      };
      const onCustom = (e: Event) => {
        const detail = (e as CustomEvent<{ scope?: string }>).detail;
        if (!detail?.scope || detail.scope === scope) {
          onStoreChange();
        }
      };
      window.addEventListener("storage", onStorage);
      window.addEventListener(PREFS_EVENT, onCustom);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener(PREFS_EVENT, onCustom);
      };
    },
    [scope],
  );

  const prefs = useSyncExternalStore(
    subscribe,
    () => readOnboardingPrefs(scope),
    () => DEFAULT_PREFS,
  );

  const update = useCallback(
    (
      patch: Partial<Omit<OnboardingPrefs, "dismissedTips">> & {
        dismissedTips?: Record<string, boolean>;
      },
    ) => writeOnboardingPrefs(scope, patch),
    [scope],
  );

  return [prefs, update] as const;
}
