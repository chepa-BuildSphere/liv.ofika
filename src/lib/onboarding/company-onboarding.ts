import { eq, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { apiKeys, companyCouriers, deliveries, users } from "@/db/schema";
import { can, type Actor, type UserRole } from "@/lib/auth/permissions";
import type { Executor } from "@/lib/audit";
import { tenantScope } from "@/lib/tenant/scope";

export type OnboardingChecklistItem = {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  href: string;
  ctaLabel: string;
  optional?: boolean;
};

export type OnboardingCompanyStats = {
  couriersCount: number;
  deliveriesCount: number;
  deliveredCount: number;
  returnReceivedCount: number;
  apiKeysCount: number;
  teamCount: number;
};

export type CompanyOnboardingProgress = {
  companyId: string;
  userId: string;
  roles: readonly UserRole[];
  steps: OnboardingChecklistItem[];
  completedRequiredCount: number;
  totalRequiredCount: number;
  progressPercent: number;
  allRequiredComplete: boolean;
  stats: OnboardingCompanyStats;
};

/**
 * Construit les étapes d'onboarding adaptées aux rôles de l'utilisateur et aux
 * compteurs réels de l'entreprise. Fonction pure testable sans base de données.
 */
export function buildCompanyOnboardingProgress(params: {
  actor: Actor;
  companyId: string;
  userId: string;
  roles: readonly UserRole[];
  stats: OnboardingCompanyStats;
}): CompanyOnboardingProgress {
  const { actor, companyId, userId, roles, stats } = params;
  const companyRef = { companyId };

  const canCouriers = can(actor, "couriers.manage", companyRef).allowed;
  const canDeliveries = can(actor, "delivery.create", companyRef).allowed;
  const canReturns = can(actor, "return.receive", {
    companyId,
    status: "RETURNING",
    courierId: null,
  }).allowed;
  const canApiKeys = can(actor, "apiKeys.manage", companyRef).allowed;
  const canTeam = can(actor, "company.manageUsers", companyRef).allowed;

  const steps: OnboardingChecklistItem[] = [];

  if (canDeliveries || canCouriers) {
    steps.push({
      id: "account-created",
      title: "Compte entreprise activé",
      description: "Votre espace Ofika Delivery est prêt et cloisonné pour votre activité.",
      completed: true,
      href: "/dashboard",
      ctaLabel: "Tableau de bord",
    });

    if (canCouriers) {
      steps.push({
        id: "add-first-courier",
        title: "Ajouter votre premier livreur",
        description:
          "Enregistrez un livreur (salarié ou indépendant) et remettez-lui son code temporaire à 6 chiffres.",
        completed: stats.couriersCount > 0,
        href: "/dashboard/couriers",
        ctaLabel: stats.couriersCount > 0 ? "Voir la flotte" : "Ajouter un livreur",
      });
    }

    if (canDeliveries) {
      steps.push({
        id: "create-first-delivery",
        title: "Créer ou importer une première livraison",
        description:
          "Enregistrez un colis manuellement, importez un CSV ou créez une course test via l'API.",
        completed: stats.deliveriesCount > 0,
        href: "/dashboard/deliveries",
        ctaLabel: stats.deliveriesCount > 0 ? "Voir les livraisons" : "Créer une livraison",
      });

      steps.push({
        id: "complete-first-delivery",
        title: "Valider une première remise certifiée",
        description:
          "Complétez une livraison par QR code + code à 4 chiffres (ou simulez via votre clé ofk_test_).",
        completed: stats.deliveredCount > 0,
        href: "/dashboard/deliveries",
        ctaLabel: stats.deliveredCount > 0 ? "Consulter les preuves" : "Suivre mes colis",
      });
    }

    if (canApiKeys || canTeam) {
      const doneOptional = stats.apiKeysCount > 0 || stats.teamCount > 1;
      steps.push({
        id: "team-or-api",
        title: canApiKeys && canTeam ? "Inviter un collaborateur ou générer une clé API" : canApiKeys ? "Générer une clé API test/live" : "Inviter un collaborateur",
        description:
          canApiKeys && canTeam
            ? "Optionnel : ajoutez un gestionnaire/responsable retours ou branchez votre boutique en ligne."
            : canApiKeys
              ? "Optionnel : branchez votre boutique e-commerce via une clé ofk_test_ gratuite."
              : "Optionnel : déléguez le suivi terrain ou les retours à votre équipe.",
        completed: doneOptional,
        href: canApiKeys ? "/dashboard/api-keys" : "/dashboard/team",
        ctaLabel: canApiKeys ? "Clés API" : "Gérer l'équipe",
        optional: true,
      });
    }
  } else if (canReturns) {
    // Parcours dédié au Responsable Retours (RETURNS_OFFICER uniquement)
    steps.push(
      {
        id: "returns-account-ready",
        title: "Accès Responsable Retours activé",
        description:
          "Votre compte est configuré pour réceptionner physiquement les colis retournés au dépôt.",
        completed: true,
        href: "/dashboard",
        ctaLabel: "Tableau de bord",
      },
      {
        id: "receive-first-return",
        title: "Réceptionner les colis retournés au dépôt",
        description:
          "Scannez le bordereau QR d'un colis en retour pour libérer le livreur et mettre à jour le stock.",
        completed: stats.returnReceivedCount > 0,
        href: "/dashboard/returns",
        ctaLabel: "Ouvrir Retours au dépôt",
      },
    );
  }

  const requiredSteps = steps.filter((s) => !s.optional);
  const completedRequiredCount = requiredSteps.filter((s) => s.completed).length;
  const totalRequiredCount = requiredSteps.length;
  const progressPercent =
    totalRequiredCount > 0 ? Math.round((completedRequiredCount / totalRequiredCount) * 100) : 100;

  return {
    companyId,
    userId,
    roles,
    steps,
    completedRequiredCount,
    totalRequiredCount,
    progressPercent,
    allRequiredComplete: totalRequiredCount > 0 && completedRequiredCount === totalRequiredCount,
    stats,
  };
}

/**
 * Calcule la progression réelle d'onboarding de l'entreprise connectée.
 * Cloisonnement strict sur company_id via `tenantScope`.
 */
export async function getCompanyOnboardingProgress(
  actor: Actor,
  companyId: string,
  tx: Executor = db,
): Promise<CompanyOnboardingProgress> {
  if (actor.kind !== "user" || actor.companyId !== companyId) {
    throw new Error("Accès refusé : progression d'onboarding d'une autre entreprise");
  }

  const [courierRow, deliveryRows, apiKeyRow, teamRow] = await Promise.all([
    tx
      .select({ count: sql<number>`count(*)::int` })
      .from(companyCouriers)
      .where(tenantScope(tx, companyId).filter(companyCouriers, eq(companyCouriers.isActive, true))),
    tx
      .select({
        total: sql<number>`count(*)::int`,
        delivered: sql<number>`count(*) filter (where ${deliveries.status} = 'DELIVERED')::int`,
        returnReceived: sql<number>`count(*) filter (where ${deliveries.status} = 'RETURN_RECEIVED')::int`,
      })
      .from(deliveries)
      .where(tenantScope(tx, companyId).filter(deliveries)),
    tx
      .select({ count: sql<number>`count(*)::int` })
      .from(apiKeys)
      .where(tenantScope(tx, companyId).filter(apiKeys, isNull(apiKeys.revokedAt))),
    tx
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(tenantScope(tx, companyId).filter(users, eq(users.isActive, true))),
  ]);

  const stats: OnboardingCompanyStats = {
    couriersCount: courierRow[0]?.count ?? 0,
    deliveriesCount: deliveryRows[0]?.total ?? 0,
    deliveredCount: deliveryRows[0]?.delivered ?? 0,
    returnReceivedCount: deliveryRows[0]?.returnReceived ?? 0,
    apiKeysCount: apiKeyRow[0]?.count ?? 0,
    teamCount: teamRow[0]?.count ?? 1,
  };

  return buildCompanyOnboardingProgress({
    actor,
    companyId,
    userId: actor.id,
    roles: actor.roles,
    stats,
  });
}
