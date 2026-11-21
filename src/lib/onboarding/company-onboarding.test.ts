import { describe, expect, it } from "vitest";
import { userActor } from "@/lib/auth/permissions";
import { buildCompanyOnboardingProgress } from "./company-onboarding";
import { buildEspaceTourSteps } from "./tour-steps";

const COMPANY_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";

describe("onboarding entreprise (progression & rôles)", () => {
  it("calcule 1/4 pour un nouvel administrateur sans livreurs ni livraisons", () => {
    const actor = userActor({ id: USER_ID, companyId: COMPANY_ID, roles: ["COMPANY_ADMIN"] });
    const progress = buildCompanyOnboardingProgress({
      actor,
      companyId: COMPANY_ID,
      userId: USER_ID,
      roles: ["COMPANY_ADMIN"],
      stats: {
        couriersCount: 0,
        deliveriesCount: 0,
        deliveredCount: 0,
        returnReceivedCount: 0,
        apiKeysCount: 0,
        teamCount: 1,
      },
    });

    expect(progress.totalRequiredCount).toBe(4);
    expect(progress.completedRequiredCount).toBe(1);
    expect(progress.progressPercent).toBe(25);
    expect(progress.allRequiredComplete).toBe(false);
    expect(progress.steps.some((s) => s.id === "team-or-api" && s.optional)).toBe(true);
  });

  it("passe à 100% quand livreur, livraison et première remise validée existent", () => {
    const actor = userActor({ id: USER_ID, companyId: COMPANY_ID, roles: ["COMPANY_ADMIN"] });
    const progress = buildCompanyOnboardingProgress({
      actor,
      companyId: COMPANY_ID,
      userId: USER_ID,
      roles: ["COMPANY_ADMIN"],
      stats: {
        couriersCount: 2,
        deliveriesCount: 5,
        deliveredCount: 1,
        returnReceivedCount: 0,
        apiKeysCount: 0,
        teamCount: 1,
      },
    });

    expect(progress.completedRequiredCount).toBe(4);
    expect(progress.totalRequiredCount).toBe(4);
    expect(progress.progressPercent).toBe(100);
    expect(progress.allRequiredComplete).toBe(true);
    expect(progress.steps.find((s) => s.id === "team-or-api")?.completed).toBe(false);
  });

  it("adapte la liste aux droits du gestionnaire (sans étape admin optionnelle)", () => {
    const actor = userActor({ id: USER_ID, companyId: COMPANY_ID, roles: ["MANAGER"] });
    const progress = buildCompanyOnboardingProgress({
      actor,
      companyId: COMPANY_ID,
      userId: USER_ID,
      roles: ["MANAGER"],
      stats: {
        couriersCount: 1,
        deliveriesCount: 0,
        deliveredCount: 0,
        returnReceivedCount: 0,
        apiKeysCount: 0,
        teamCount: 2,
      },
    });

    expect(progress.totalRequiredCount).toBe(4);
    expect(progress.completedRequiredCount).toBe(2);
    expect(progress.progressPercent).toBe(50);
    expect(progress.steps.some((s) => s.id === "team-or-api")).toBe(false);
  });

  it("propose un parcours ciblé au responsable retours uniquement", () => {
    const actor = userActor({ id: USER_ID, companyId: COMPANY_ID, roles: ["RETURNS_OFFICER"] });
    const progress = buildCompanyOnboardingProgress({
      actor,
      companyId: COMPANY_ID,
      userId: USER_ID,
      roles: ["RETURNS_OFFICER"],
      stats: {
        couriersCount: 0,
        deliveriesCount: 0,
        deliveredCount: 0,
        returnReceivedCount: 0,
        apiKeysCount: 0,
        teamCount: 2,
      },
    });

    expect(progress.totalRequiredCount).toBe(2);
    expect(progress.completedRequiredCount).toBe(1);
    expect(progress.steps.map((s) => s.id)).toEqual(["returns-account-ready", "receive-first-return"]);
  });

  it("filtre les étapes de visite guidée selon les permissions", () => {
    const returnsSteps = buildEspaceTourSteps({
      canDeliveries: false,
      canReturns: true,
      canCouriers: false,
      canTeam: false,
      canBilling: false,
    });
    expect(returnsSteps.some((s) => s.id === "espace-couriers")).toBe(false);
    expect(returnsSteps.some((s) => s.id === "espace-deliveries")).toBe(false);
    expect(returnsSteps.some((s) => s.id === "espace-returns")).toBe(true);

    const adminSteps = buildEspaceTourSteps({
      canDeliveries: true,
      canReturns: true,
      canCouriers: true,
      canTeam: true,
      canBilling: true,
    });
    expect(adminSteps.some((s) => s.id === "espace-couriers")).toBe(true);
    expect(adminSteps.some((s) => s.id === "espace-deliveries")).toBe(true);
    expect(adminSteps.some((s) => s.id === "espace-quick-action")).toBe(true);
  });
});
