"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { buildEspaceTourSteps, type EspacePermissionsFlags } from "@/lib/onboarding/tour-steps";
import { writeOnboardingPrefs } from "./onboarding-storage";
import { SpotlightTour } from "./spotlight-tour";

type EspaceOnboardingContextValue = {
  openTour: () => void;
  reopenChecklist: () => void;
  checklistResetSignal: number;
};

const EspaceOnboardingContext = createContext<EspaceOnboardingContextValue | null>(null);

const DEFAULT_PERMISSIONS: EspacePermissionsFlags = {
  canDeliveries: true,
  canReturns: true,
  canCouriers: true,
  canTeam: true,
  canBilling: true,
};

export function EspaceOnboardingProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [tourOpen, setTourOpen] = useState(false);
  const [permissions, setPermissions] = useState<EspacePermissionsFlags>(DEFAULT_PERMISSIONS);
  const [scope, setScope] = useState<string>("espace_default");
  const [checklistResetSignal, setChecklistResetSignal] = useState(0);

  // Écoute les permissions transmises par EspaceSidebarNav sans casser la coquille statique du layout.
  useEffect(() => {
    function handleRegister(ev: Event) {
      const detail = (
        ev as CustomEvent<{ scope?: string; permissions?: EspacePermissionsFlags }>
      ).detail;
      if (detail?.scope) setScope(detail.scope);
      if (detail?.permissions) setPermissions(detail.permissions);
    }
    window.addEventListener("ofika:register-espace-onboarding", handleRegister);
    return () => window.removeEventListener("ofika:register-espace-onboarding", handleRegister);
  }, []);

  const openTour = useCallback(() => {
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    const isOnDashboard = currentPath === "/dashboard" || currentPath === "/dashboard";
    if (!isOnDashboard) {
      router.push("/dashboard?tour=1");
      return;
    }
    setTourOpen(true);
  }, [router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const currentPath = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    if (params.get("tour") === "1" && (currentPath === "/dashboard" || currentPath === "/dashboard")) {
      params.delete("tour");
      const nextSearch = params.toString();
      const cleanUrl = `${currentPath}${nextSearch ? `?${nextSearch}` : ""}`;
      window.history.replaceState({}, "", cleanUrl);
      const timer = window.setTimeout(() => setTourOpen(true), 0);
      return () => window.clearTimeout(timer);
    }
  }, []);

  const reopenChecklist = useCallback(() => {
    writeOnboardingPrefs(scope, {
      checklistDismissed: false,
      checklistCollapsed: false,
    });
    setChecklistResetSignal((n) => n + 1);
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    const isOnDashboard = currentPath === "/dashboard" || currentPath === "/dashboard";
    if (!isOnDashboard) {
      router.push("/dashboard");
    }
  }, [router, scope]);

  const handleTourClose = useCallback(
    (completed: boolean) => {
      setTourOpen(false);
      if (completed) {
        writeOnboardingPrefs(scope, { tourCompleted: true });
      }
    },
    [scope],
  );

  const tourSteps = useMemo(() => buildEspaceTourSteps(permissions), [permissions]);

  const value = useMemo(
    () => ({
      openTour,
      reopenChecklist,
      checklistResetSignal,
    }),
    [openTour, reopenChecklist, checklistResetSignal],
  );

  return (
    <EspaceOnboardingContext.Provider value={value}>
      {children}
      <SpotlightTour steps={tourSteps} isOpen={tourOpen} onClose={handleTourClose} />
    </EspaceOnboardingContext.Provider>
  );
}

export function useEspaceOnboarding() {
  return useContext(EspaceOnboardingContext);
}
