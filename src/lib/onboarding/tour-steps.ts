export type TourPlacement = "top" | "bottom" | "left" | "right" | "center";

export type TourStep = {
  id: string;
  /** Sélecteur via data-onboarding-target="<target>". Si absent ou non visible, la carte se centre. */
  target?: string;
  badge?: string;
  title: string;
  description: string;
  placement?: TourPlacement;
  actionLabel?: string;
  actionHref?: string;
};

export type VisitorRoleId = "merchant" | "courier" | "developer";

export type VisitorRoleGuide = {
  id: VisitorRoleId;
  label: string;
  subtitle: string;
  summary: string;
  steps: {
    number: string;
    title: string;
    detail: string;
  }[];
  primaryCta: {
    label: string;
    href: string;
  };
  secondaryCta?: {
    label: string;
    href: string;
  };
};

export const VISITOR_ROLE_GUIDES: readonly VisitorRoleGuide[] = [
  {
    id: "merchant",
    label: "Commerçant & Boutique",
    subtitle: "Ventes WhatsApp, TikTok, Instagram ou magasin",
    summary:
      "Créez vos colis en quelques secondes, affectez vos livreurs et obtenez une preuve GPS + code à 4 chiffres sur chaque remise.",
    steps: [
      {
        number: "01",
        title: "Ouvrir votre espace entreprise",
        detail:
          "Inscrivez votre boutique en 2 minutes sans carte bancaire. Vous accédez immédiatement au tableau de bord.",
      },
      {
        number: "02",
        title: "Rattacher vos livreurs",
        detail:
          "Ajoutez vos motards salariés ou indépendants et remettez-leur leur code temporaire à 6 chiffres pour Chrome.",
      },
      {
        number: "03",
        title: "Créer ou importer vos commandes",
        detail:
          "Saisissez un colis ou importez un fichier Excel/CSV, puis imprimez le bordereau PDF avec QR de référence.",
      },
      {
        number: "04",
        title: "Suivre les remises & retours au dépôt",
        detail:
          "Chaque livraison validée est scellée (GPS + code 4 chiffres). Les colis refusés sont scannés au retour au dépôt à 0 F.",
      },
    ],
    primaryCta: {
      label: "Créer mon compte entreprise",
      href: "/register",
    },
    secondaryCta: {
      label: "Déjà inscrit ? Se connecter",
      href: "/login",
    },
  },
  {
    id: "courier",
    label: "Livreur & Coursier",
    subtitle: "Sans téléchargement Play Store, directement sur Chrome",
    summary:
      "Consultez votre tournée du jour, pointez votre arrivée devant le portail et protégez votre paie avec le code client à 4 chiffres.",
    steps: [
      {
        number: "01",
        title: "Activer votre premier accès",
        detail:
          "Ouvrez /courier/first-access avec votre numéro de téléphone et le code à 6 chiffres donné par votre entreprise pour choisir votre PIN.",
      },
      {
        number: "02",
        title: "Prendre en charge vos colis",
        detail:
          "Avant de démarrer la moto, confirmez la prise en charge des colis qui vous sont affectés.",
      },
      {
        number: "03",
        title: "Cliquer sur « Arrivé » sur place",
        detail:
          "Devant le client, appuyez sur Arrivé : votre téléphone enregistre votre position GPS et génère un QR code valable 3 minutes.",
      },
      {
        number: "04",
        title: "Saisir le code dicté par le client",
        detail:
          "Le client scanne le QR, voit un code secret à 4 chiffres et vous le dicte. Tapez-le : la course est prouvée et vous êtes couvert.",
      },
    ],
    primaryCta: {
      label: "Premier accès livreur (PIN)",
      href: "/courier/first-access",
    },
    secondaryCta: {
      label: "Connexion livreur",
      href: "/courier/login",
    },
  },
  {
    id: "developer",
    label: "Développeur & API",
    subtitle: "REST API v1, mode sandbox gratuit & webhooks HMAC",
    summary:
      "Branchez votre site e-commerce ou ERP sur Ofika en 15 minutes et simulez tout le cycle de livraison sans livreur physique.",
    steps: [
      {
        number: "01",
        title: "Créer une clé API de test (ofk_test_…)",
        detail:
          "Dans votre Espace Entreprise → Clés API, générez une clé sandbox gratuite et isolée de la facturation.",
      },
      {
        number: "02",
        title: "Créer une livraison via POST /v1/deliveries",
        detail:
          "Envoyez la référence, le destinataire et l'en-tête Idempotency-Key pour éviter les doublons.",
      },
      {
        number: "03",
        title: "Simuler l'avancement instantanément",
        detail:
          "Appelez POST /v1/test/deliveries/{id}/simulate pour faire passer la commande jusqu'à DELIVERED ou RETURNING.",
      },
      {
        number: "04",
        title: "Écouter les webhooks signés",
        detail:
          "Vérifiez l'en-tête X-Ofika-Signature (HMAC-SHA256) sur votre endpoint pour mettre à jour vos commandes en temps réel.",
      },
    ],
    primaryCta: {
      label: "Explorer la documentation Scalar",
      href: "/api/reference",
    },
    secondaryCta: {
      label: "Créer un compte pour mes clés API",
      href: "/register",
    },
  },
];

export const VISITOR_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "visitor-hero",
    target: "visitor-hero-cta",
    badge: "Bienvenue sur Ofika",
    title: "Choisissez votre point de départ",
    description:
      "Commerçant ou e-commerçant ? Créez votre espace entreprise en 2 minutes. Livreur ? Accédez directement à votre console mobile sans rien installer.",
    placement: "bottom",
  },
  {
    id: "visitor-demo",
    target: "visitor-live-demo",
    badge: "Traçabilité SHA-256",
    title: "Chaque course laisse une trace vérifiable",
    description:
      "De la création du colis jusqu'à la dictée du code secret à 4 chiffres devant le client, chaque étape est horodatée, géolocalisée et scellée.",
    placement: "top",
  },
  {
    id: "visitor-steps",
    target: "visitor-how-it-works",
    badge: "Méthode terrain",
    title: "3 étapes simples pensées pour Abidjan",
    description:
      "Importez vos commandes, le livreur pointe « Arrivé » devant le portail, le client scanne et dicte son code. Plus de parole contre parole.",
    placement: "top",
  },
  {
    id: "visitor-pricing",
    target: "visitor-pricing",
    badge: "Tarifs transparents",
    title: "Payez uniquement au colis livré",
    description:
      "Aucun abonnement mensuel. Si le client est absent ou refuse le colis, la course revient au dépôt à 0 F CFA.",
    placement: "top",
  },
  {
    id: "visitor-developers",
    target: "visitor-developers",
    badge: "Intégration API",
    title: "Connectez votre boutique ou app",
    description:
      "Utilisez nos clés ofk_test_ gratuites, notre simulateur d'états et nos webhooks signés HMAC-SHA256 pour automatiser vos expéditions.",
    placement: "top",
  },
  {
    id: "visitor-start",
    target: "visitor-final-cta",
    badge: "Prêt à démarrer",
    title: "Lancez votre première tournée sécurisée",
    description:
      "Créez votre compte gratuitement pour accéder à la liste de démarrage guidée dans votre tableau de bord.",
    placement: "top",
    actionLabel: "Créer mon compte entreprise",
    actionHref: "/register",
  },
];

export type EspacePermissionsFlags = {
  canDeliveries: boolean;
  canReturns: boolean;
  canCouriers: boolean;
  canTeam: boolean;
  canBilling: boolean;
  canCash?: boolean;
  canDisputes?: boolean;
};

export function buildEspaceTourSteps(permissions: EspacePermissionsFlags): TourStep[] {
  const steps: TourStep[] = [
    {
      id: "espace-welcome",
      target: "espace-header",
      badge: "Tableau de bord",
      title: "Pilotez toute votre activité du jour",
      description:
        "Ici vous suivez vos livraisons en cours, le taux de succès, les alertes de sécurité et les retours en attente au dépôt.",
      placement: "bottom",
    },
    {
      id: "espace-kpis",
      target: "espace-kpis",
      badge: "Indicateurs en direct",
      title: "4 compteurs pour savoir où vous en êtes",
      description:
        "Surveillez en un coup d'œil les colis livrés par QR, ceux en tournée sur moto et les retours à réceptionner le soir.",
      placement: "bottom",
    },
  ];

  if (permissions.canCouriers) {
    steps.push({
      id: "espace-couriers",
      target: "nav-couriers",
      badge: "Étape 1 recommandée",
      title: "Ajoutez vos livreurs (Flotte)",
      description:
        "Rattachez vos coursiers par téléphone et générez leur code de premier accès à 6 chiffres pour qu'ils se connectent depuis Chrome.",
      placement: "right",
      actionLabel: "Ouvrir Flotte Livreurs",
      actionHref: "/dashboard/couriers",
    });
  }

  if (permissions.canDeliveries) {
    steps.push({
      id: "espace-deliveries",
      target: "nav-deliveries",
      badge: "Étape 2 recommandée",
      title: "Créez ou importez vos livraisons",
      description:
        "Créez une livraison à l'unité ou importez un fichier CSV, affectez un livreur et téléchargez le bordereau PDF avec QR code.",
      placement: "right",
      actionLabel: "Ouvrir Livraisons",
      actionHref: "/dashboard/deliveries",
    });
  }

  if (permissions.canReturns) {
    steps.push({
      id: "espace-returns",
      target: "nav-returns",
      badge: "Contrôle dépôt",
      title: "Réceptionnez les retours en 5 secondes",
      description:
        "Le soir au dépôt, scannez les colis non livrés ici pour libérer le livreur de sa responsabilité et remettre votre stock à jour.",
      placement: "right",
      actionLabel: "Ouvrir Retours dépôt",
      actionHref: "/dashboard/returns",
    });
  }

  steps.push({
    id: "espace-api",
    target: "nav-api",
    badge: "Développeurs",
    title: "Clés API, Webhooks & Docs Scalar",
    description:
      "Si vous avez une boutique en ligne ou un logiciel, générez ici vos clés de test et de production ainsi que vos webhooks signés.",
    placement: "right",
    actionLabel: "Voir Clés API",
    actionHref: "/dashboard/api-keys",
  });

  if (permissions.canDeliveries) {
    steps.push({
      id: "espace-quick-action",
      target: "quick-create-delivery",
      badge: "Raccourci",
      title: "Créez un colis depuis n'importe quelle page",
      description:
        "Ce bouton reste toujours accessible dans la barre latérale pour enregistrer une nouvelle expédition en un clic.",
      placement: "right",
    });
  }

  return steps;
}

export const COURIER_TOUR_STEPS: readonly TourStep[] = [
  {
    id: "courier-kpis",
    target: "courier-kpis",
    badge: "Votre journée",
    title: "Vos chiffres de tournée en direct",
    description:
      "Voyez combien de colis il vous reste à livrer, combien sont déjà validés par QR et le total COD encaissé à remettre au dépôt.",
    placement: "bottom",
  },
  {
    id: "courier-list",
    target: "courier-deliveries-area",
    badge: "Vos courses",
    title: "Suivez l'ordre des boutons sur chaque colis",
    description:
      "1. « Prendre en charge » au dépôt · 2. « Arrivé » devant le client (capture GPS) · 3. « Afficher le QR code » · 4. Tapez les 4 chiffres dictés par le client.",
    placement: "top",
  },
  {
    id: "courier-pwa",
    target: "courier-pwa-status",
    badge: "Sans Play Store",
    title: "Gardez Ofika sur votre écran d'accueil",
    description:
      "Dans Chrome, touchez le menu (⋮) puis « Ajouter à l'écran d'accueil ». L'icône apparaît sur votre téléphone et reste rapide même avec peu de réseau.",
    placement: "bottom",
  },
];
