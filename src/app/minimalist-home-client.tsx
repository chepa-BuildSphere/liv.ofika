"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CheckCircleIcon, ArrowRightIcon, DocumentTextIcon, GitHubIcon } from "@/components/icons";

export function RevealOnScroll({
  children,
  index = 0,
  className = "",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(
    () => typeof window !== "undefined" && typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible ? "true" : "false"}
      style={{ "--stagger-idx": index } as CSSProperties}
      className={`ofika-rise ${className}`}
    >
      {children}
    </div>
  );
}

export function EditorialMobileMenu({
  guideTrigger,
}: {
  guideTrigger?: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="ofika-mobile-drawer"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[6px] bg-[#e2e5ea] px-3.5 text-sm font-medium text-[#0a0a0a] transition-[background-color,color] duration-150 hover:bg-[#0a0a0a] hover:text-white"
      >
        {open ? "Fermer" : "Menu"}
      </button>

      {open && (
        <div
          id="ofika-mobile-drawer"
          className="fixed inset-x-2 top-[76px] z-40 rounded-[8px] bg-[#0a0a0a] p-5 text-white"
        >
          <nav aria-label="Menu mobile" className="flex flex-col gap-3 text-base">
            <a
              href="#how-it-works"
              onClick={() => setOpen(false)}
              className="py-1.5 text-white transition-opacity duration-150 hover:opacity-75"
            >
              Fonctionnement
            </a>
            <a
              href="#pricing"
              onClick={() => setOpen(false)}
              className="py-1.5 text-white transition-opacity duration-150 hover:opacity-75"
            >
              Tarifs
            </a>
            <a
              href="#developers"
              onClick={() => setOpen(false)}
              className="py-1.5 text-white transition-opacity duration-150 hover:opacity-75"
            >
              Développeurs
            </a>
            <Link
              href="/courier/login"
              onClick={() => setOpen(false)}
              className="py-1.5 text-white transition-opacity duration-150 hover:opacity-75"
            >
              Espace livreur
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="py-1.5 text-white transition-opacity duration-150 hover:opacity-75"
            >
              Connexion
            </Link>
            {guideTrigger && (
              <div className="pt-2" onClick={() => setOpen(false)}>
                {guideTrigger}
              </div>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}

type DispatchPreset = {
  id: string;
  label: string;
  rawInput: string;
  reference: string;
  merchant: string;
  recipient: string;
  zone: string;
  codAmount: string;
  courier: string;
  gps: string;
  handoverCode: string;
};

const DISPATCH_PRESETS: readonly DispatchPreset[] = [
  {
    id: "cocody",
    label: "Cocody · Mode",
    rawInput: "Client: Aïcha Koné (+225 07 08 09 10)\nZone: Cocody Ambassades\nColis: Robe Wax Kora · COD 18 500 F CFA",
    reference: "CMD-2026-0842",
    merchant: "Maison Kora Mode",
    recipient: "Aïcha Koné",
    zone: "Cocody Ambassades",
    codAmount: "18 500 F CFA",
    courier: "Koffi Kouamé",
    gps: "5.3498, -3.9874 (±11 m)",
    handoverCode: "4829",
  },
  {
    id: "marcory",
    label: "Marcory · Tech",
    rawInput: "Client: Moussa Traoré (+225 05 44 12 88)\nZone: Marcory Zone 4, Rue Pierre et Marie Curie\nColis: Écouteurs Pro · COD 32 000 F CFA",
    reference: "CMD-2026-0849",
    merchant: "Zone 4 Électronique",
    recipient: "Moussa Traoré",
    zone: "Marcory Zone 4",
    codAmount: "32 000 F CFA",
    courier: "Sékou Bamba",
    gps: "5.2914, -3.9781 (±9 m)",
    handoverCode: "7315",
  },
  {
    id: "yopougon",
    label: "Yopougon · Beauté",
    rawInput: "Client: Nadège Yao (+225 01 02 90 14)\nZone: Yopougon Niangon Sud\nColis: Coffret Karité Pur · COD 12 000 F CFA",
    reference: "CMD-2026-0854",
    merchant: "Atelier Ébène Abidjan",
    recipient: "Nadège Yao",
    zone: "Yopougon Niangon",
    codAmount: "12 000 F CFA",
    courier: "Brice N'Guessan",
    gps: "5.3321, -4.0842 (±14 m)",
    handoverCode: "6042",
  },
];

function extractField(raw: string, prefix: string, fallback: string): string {
  const line = raw
    .split(/\r?\n/)
    .find((entry) => entry.toLowerCase().startsWith(prefix.toLowerCase()));
  if (!line) return fallback;
  const idx = line.indexOf(":");
  if (idx === -1) return fallback;
  const val = line.slice(idx + 1).trim();
  return val || fallback;
}

export function LiveBordereauShowcase() {
  const [presetId, setPresetId] = useState<string>(DISPATCH_PRESETS[0].id);
  const [rawText, setRawText] = useState<string>(DISPATCH_PRESETS[0].rawInput);
  const [verified, setVerified] = useState<boolean>(true);

  const preset = DISPATCH_PRESETS.find((item) => item.id === presetId) ?? DISPATCH_PRESETS[0];

  const parsedRecipient = extractField(rawText, "client", preset.recipient).split("(")[0].trim() || preset.recipient;
  const parsedZone = extractField(rawText, "zone", preset.zone);
  const parsedParcel = extractField(rawText, "colis", preset.codAmount);

  const auditSteps = [
    {
      label: `Commande enregistrée · ${preset.merchant}`,
      meta: `08:14 · Import direct · ${preset.reference}`,
      status: "CRÉÉE",
    },
    {
      label: `Affectée au coursier ${preset.courier}`,
      meta: `08:27 · Bordereau généré · ${parsedZone}`,
      status: "AFFECTÉE",
    },
    {
      label: "Arrivée devant le client",
      meta: `09:41 · GPS certifié ${preset.gps}`,
      status: "ARRIVÉ · QR ACTIF",
    },
    {
      label: verified
        ? `Code ${preset.handoverCode} dicté par ${parsedRecipient}`
        : `En attente du scan client chez ${parsedRecipient}`,
      meta: verified
        ? "09:42 · Échange bilatéral scellé SHA-256"
        : "09:41 · Fenêtre QR valide 3 min",
      status: verified ? "LIVRÉE · PREUVE SCELLÉE" : "EN ATTENTE CODE",
    },
  ];

  return (
    <section
      id="showcase"
      data-onboarding-target="visitor-live-demo"
      className="grid grid-cols-1 lg:grid-cols-2"
    >
      {/* Moitié gauche sombre : texte WhatsApp brut modifiable */}
      <div className="flex flex-col justify-between bg-[#0a0a0a] px-4 py-12 text-white sm:px-8 lg:min-h-[82svh] lg:px-12 lg:py-16">
        <RevealOnScroll index={0} className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {DISPATCH_PRESETS.map((item) => {
              const active = item.id === presetId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPresetId(item.id);
                    setRawText(item.rawInput);
                  }}
                  className={`cursor-pointer rounded-[6px] px-3 py-1.5 text-sm transition-[background-color,color,transform] duration-150 active:scale-[0.98] ${
                    active
                      ? "bg-[#c2410c] text-white"
                      : "bg-[#1c1c1f] text-[#d4d4d8] hover:bg-[#27272a] hover:text-white"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-4 lg:max-w-[40ch] lg:pt-8">
            <label htmlFor="ofika-raw-dispatch" className="block text-sm text-[#a1a1aa]">
              Message brut reçu du client (modifiable en direct)
            </label>
            <textarea
              id="ofika-raw-dispatch"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              rows={4}
              className="mt-3 w-full rounded-[6px] bg-[#141417] p-4 text-base leading-[1.55] text-white outline-none focus-visible:ring-2 focus-visible:ring-[#c2410c]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setVerified((v) => !v)}
              className="inline-flex h-11 cursor-pointer items-center justify-center rounded-[6px] bg-white px-5 text-sm font-semibold text-[#0a0a0a] transition-[background-color,color,transform] duration-150 hover:bg-[#c2410c] hover:text-white active:scale-[0.98]"
            >
              {verified
                ? `Code ${preset.handoverCode} validé · Revenir avant remise`
                : `Simuler la remise (code ${preset.handoverCode})`}
            </button>
          </div>
        </RevealOnScroll>

        <h2 className="mt-10 text-[30px] leading-[0.98] text-white lg:text-[42px]">
          Brut sur WhatsApp,
        </h2>
      </div>

      {/* Moitié droite claire : fragment d'interface réel data-ui */}
      <div className="flex flex-col justify-between bg-[#ffffff] px-4 py-12 text-[#0a0a0a] sm:px-8 lg:min-h-[82svh] lg:px-12 lg:py-16">
        <RevealOnScroll index={1} className="flex items-start justify-center lg:pt-6">
          <div data-ui="bordereau-card" className="w-full max-w-[520px] overflow-hidden">
            <div className="ofika-ui-divider flex items-center justify-between gap-3 bg-[#f7f8fa] px-5 py-3.5 text-sm">
              <span className="font-semibold text-[#0a0a0a]">{preset.reference}</span>
              <span
                className={`rounded-[6px] px-2.5 py-1 text-sm font-semibold ${
                  verified
                    ? "bg-[#edf3ec] text-[#15803d]"
                    : "bg-[#fff7ed] text-[#c2410c]"
                }`}
              >
                {verified ? "Livrée · Preuve certifiée" : "Arrivé · QR actif"}
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-[#52525b]">Expéditeur</dt>
                  <dd className="mt-0.5 font-semibold text-[#0a0a0a]">{preset.merchant}</dd>
                </div>
                <div>
                  <dt className="text-[#52525b]">Destinataire</dt>
                  <dd className="mt-0.5 font-semibold text-[#0a0a0a]">{parsedRecipient}</dd>
                </div>
                <div>
                  <dt className="text-[#52525b]">Commune</dt>
                  <dd className="mt-0.5 text-[#0a0a0a]">{parsedZone}</dd>
                </div>
                <div>
                  <dt className="text-[#52525b]">Colis &amp; COD</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums text-[#0a0a0a]">
                    {parsedParcel}
                  </dd>
                </div>
              </dl>

              <ol className="mt-5">
                {auditSteps.map((step) => (
                  <li
                    key={step.status + step.label}
                    className="ofika-ui-row flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0a0a0a]">{step.label}</p>
                      <p className="text-sm text-[#52525b]">{step.meta}</p>
                    </div>
                    <span className="w-fit shrink-0 text-sm font-semibold text-[#52525b]">
                      {step.status}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </RevealOnScroll>

        <p
          aria-hidden="true"
          className="ofika-display mt-10 text-[30px] leading-[0.98] text-[#0a0a0a] lg:text-right lg:text-[42px]"
        >
          scellé sur Ofika.
        </p>
      </div>
    </section>
  );
}

const DESKTOP_GRID_SQUARES = (() => {
  const squares: Array<{ x: number; y: number; fill: string }> = [];
  const scatterOffsets = [
    [22, 18], [58, 42], [92, 12], [118, 72], [44, 108], [148, 34], [186, 86], [76, 148],
    [134, 128], [212, 22], [248, 66], [28, 168], [164, 166], [234, 140], [278, 104], [296, 36],
    [318, 152], [268, 180], [98, 182], [194, 184], [48, 74], [116, 48], [224, 96], [264, 18],
    [152, 92], [308, 72], [72, 114], [182, 54], [242, 168], [336, 122], [18, 128], [344, 48],
  ];
  for (let i = 0; i < scatterOffsets.length; i += 1) {
    const [x, y] = scatterOffsets[i];
    squares.push({
      x,
      y,
      fill: i % 2 === 0 ? "#cbd2dc" : "#9aa3b2",
    });
  }

  for (let col = 0; col < 15; col += 1) {
    for (let row = 0; row < 3; row += 1) {
      squares.push({
        x: 410 + col * 20,
        y: 84 + row * 18,
        fill: "#0a0a0a",
      });
    }
  }

  for (let col = 0; col < 10; col += 1) {
    for (let row = 0; row < 4; row += 1) {
      squares.push({
        x: 780 + col * 30,
        y: 54 + row * 28,
        fill: "#c2410c",
      });
    }
  }

  return squares;
})();

export function ManyIntoOneDiagram() {
  return (
    <div className="mt-10">
      <RevealOnScroll index={0}>
        <svg
          viewBox="0 0 1100 220"
          fill="none"
          role="img"
          aria-label="Diagramme montrant la transformation des commandes éparses en ruban horodaté puis en livraisons certifiées"
          className="w-full"
        >
          {DESKTOP_GRID_SQUARES.map((sq, idx) => (
            <rect
              key={`${sq.x}-${sq.y}-${idx}`}
              x={sq.x}
              y={sq.y}
              width={12}
              height={12}
              rx={1}
              fill={sq.fill}
            />
          ))}
        </svg>
      </RevealOnScroll>

      <ol className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <li>
          <RevealOnScroll index={1}>
            <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Affecter</h3>
            <p className="mt-2 text-base leading-[1.55] text-[#52525b]">
              Importez vos commandes WhatsApp ou votre fichier Excel en un clic. Chaque colis reçoit son bordereau QR.
            </p>
          </RevealOnScroll>
        </li>
        <li>
          <RevealOnScroll index={2}>
            <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Pointer</h3>
            <p className="mt-2 text-base leading-[1.55] text-[#52525b]">
              Sur sa moto, le livreur ouvre Chrome sans rien télécharger. Un appui devant le portail enregistre la position GPS.
            </p>
          </RevealOnScroll>
        </li>
        <li>
          <RevealOnScroll index={3}>
            <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Sceller</h3>
            <p className="mt-2 text-base leading-[1.55] text-[#52525b]">
              Le client scanne le QR code et dicte le code secret à 4 chiffres. Le vendeur est rassuré, le livreur est libéré.
            </p>
          </RevealOnScroll>
        </li>
      </ol>
    </div>
  );
}

const CODE_SNIPPETS = {
  curl: {
    id: "curl",
    label: "cURL",
    buildCode: (isTest: boolean, withIdempotency: boolean) => `curl -X POST https://ofika.ci/v1/deliveries \\
  -H "Authorization: Bearer ${isTest ? "ofk_test_51Nx8...42" : "ofk_live_98Kp2...19"}" \\
  -H "Content-Type: application/json" \\${
    withIdempotency ? `\n  -H "Idempotency-Key: cart-2026-0842" \\` : ""
  }
  -d '{
    "recipient_name": "Aïcha Koné",
    "recipient_phone": "+2250708091011",
    "delivery_address": "Cocody Angré 8e Tranche, Abidjan",
    "package_description": "Colis Mode & Beauté #CMD-0842"
  }'`,
  },
  typescript: {
    id: "typescript",
    label: "TypeScript",
    buildCode: (isTest: boolean, withIdempotency: boolean) => `export async function createDelivery(order: CustomerOrder) {
  const res = await fetch("https://ofika.ci/v1/deliveries", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.${isTest ? "OFIKA_TEST_KEY" : "OFIKA_LIVE_KEY"}}\`,
      "Content-Type": "application/json",${
        withIdempotency ? `\n      "Idempotency-Key": \`order_\${order.id}\`,` : ""
      }
    },
    body: JSON.stringify({
      recipient_name: order.customer.name,
      recipient_phone: order.customer.phone,
      delivery_address: order.shippingAddress,
      package_description: \`Commande \${order.reference}\`,
    }),
  });
  return res.json();
}`,
  },
  python: {
    id: "python",
    label: "Python",
    buildCode: (isTest: boolean, withIdempotency: boolean) => `import os, requests

def dispatch_ofika_delivery(order_id, recipient, phone, address):
    headers = {
        "Authorization": f"Bearer {os.getenv('${isTest ? "OFIKA_TEST_KEY" : "OFIKA_LIVE_KEY"}')}",${
          withIdempotency ? `\n        "Idempotency-Key": f"order_{order_id}",` : ""
        }
    }
    payload = {
        "recipient_name": recipient,
        "recipient_phone": phone,
        "delivery_address": address,
    }
    res = requests.post("https://ofika.ci/v1/deliveries", json=payload, headers=headers, timeout=10)
    res.raise_for_status()
    return res.json()`,
  },
  webhooks: {
    id: "webhooks",
    label: "Webhooks",
    buildCode: () => `import { createHmac, timingSafeEqual } from "crypto";

export async function POST(req: Request) {
  const signature = req.headers.get("x-ofika-signature") ?? "";
  const payload = await req.text();
  const [tPart, vPart] = signature.split(",");
  const expected = createHmac("sha256", process.env.OFIKA_WEBHOOK_SECRET!)
    .update(\`\${tPart.split("=")[1]}.\${payload}\`)
    .digest("hex");

  if (!timingSafeEqual(Buffer.from(vPart.split("=")[1]), Buffer.from(expected))) {
    return new Response("Signature invalide", { status: 401 });
  }
  return new Response("OK");
}`,
  },
} as const;

type SnippetKey = keyof typeof CODE_SNIPPETS;

export function DeveloperCodeShowcase({
  activeTab,
  onTabChange,
  isTestEnv,
  withIdempotency,
}: {
  activeTab: SnippetKey;
  onTabChange: (tab: SnippetKey) => void;
  isTestEnv: boolean;
  withIdempotency: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const codeText = CODE_SNIPPETS[activeTab].buildCode(isTestEnv, withIdempotency);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Presse-papiers indisponible
    }
  };

  return (
    <div data-ui="api-terminal" className="w-full max-w-[560px] overflow-hidden">
      <div className="ofika-ui-bar flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(CODE_SNIPPETS) as SnippetKey[]).map((key) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  onTabChange(key);
                  setCopied(false);
                }}
                className={`cursor-pointer rounded-[6px] px-2.5 py-1 text-sm font-medium transition-[background-color,color] duration-150 ${
                  active
                    ? "bg-[#c2410c] text-white"
                    : "text-[#d4d4d8] hover:bg-white/10 hover:text-white"
                }`}
              >
                {CODE_SNIPPETS[key].label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer rounded-[6px] bg-white/10 px-3 py-1 text-sm text-white transition-[background-color] duration-150 hover:bg-white/20"
        >
          {copied ? "Copié" : "Copier"}
        </button>
      </div>

      <div className="overflow-x-auto bg-[#0a0c10] p-5 text-sm leading-[1.65]">
        <pre className="text-[#e4e4e7]">
          <code>{codeText}</code>
        </pre>
      </div>

      <div className="ofika-ui-status flex items-center justify-between px-4 py-2.5 text-sm text-[#a1a1aa]">
        <span>{isTestEnv ? "Mode bac à sable · 0 F CFA" : "Production sécurisée"}</span>
        <span className="font-semibold text-[#34d399]">201 Created</span>
      </div>
    </div>
  );
}

export function LiveApiSandbox() {
  const [activeTab, setActiveTab] = useState<SnippetKey>("curl");
  const [isTestEnv, setIsTestEnv] = useState(true);
  const [withIdempotency, setWithIdempotency] = useState(true);

  return (
    <section
      id="developers"
      data-onboarding-target="visitor-developers"
      className="grid grid-cols-1 lg:grid-cols-12"
    >
      {/* Colonne gauche fixe : fragment API interactif */}
      <div className="flex items-center justify-center bg-[#0a0a0a] px-4 py-12 sm:px-8 lg:sticky lg:top-0 lg:col-span-6 lg:h-[100svh] lg:px-10">
        <DeveloperCodeShowcase
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isTestEnv={isTestEnv}
          withIdempotency={withIdempotency}
        />
      </div>

      {/* Colonne droite : lecture et contrôles directs */}
      <div className="bg-[#ffffff] px-4 py-14 sm:px-8 lg:col-span-6 lg:px-14 lg:py-24">
        <div className="space-y-10 lg:max-w-[44ch]">
          <RevealOnScroll index={0}>
            <h2 className="text-[30px] leading-[1.02] text-[#0a0a0a] lg:text-[42px]">
              API prête en 15 min.
            </h2>
            <p className="mt-4 text-base leading-[1.55] text-[#52525b]">
              Intégrez la preuve de livraison QR, le pointage GPS et les webhooks signés dans WooCommerce, Shopify, Next.js, Flutter ou Python sans réécrire votre suivi terrain.
            </p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-1">
            <RevealOnScroll index={1} className="space-y-3">
              <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">
                Clés de test sans facturation
              </h3>
              <p className="text-base leading-[1.55] text-[#52525b]">
                Basculez entre le bac à sable gratuit et la production avec une simple variable d&apos;environnement.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTestEnv(true)}
                  className={`cursor-pointer rounded-[6px] px-4 py-2.5 text-sm font-medium transition-[background-color,color] duration-150 ${
                    isTestEnv
                      ? "bg-[#0a0a0a] text-white"
                      : "bg-[#eef0f3] text-[#0a0a0a] hover:bg-[#e2e5ea]"
                  }`}
                >
                  Bac à sable (ofk_test)
                </button>
                <button
                  type="button"
                  onClick={() => setIsTestEnv(false)}
                  className={`cursor-pointer rounded-[6px] px-4 py-2.5 text-sm font-medium transition-[background-color,color] duration-150 ${
                    !isTestEnv
                      ? "bg-[#c2410c] text-white"
                      : "bg-[#eef0f3] text-[#0a0a0a] hover:bg-[#e2e5ea]"
                  }`}
                >
                  Production (ofk_live)
                </button>
              </div>
            </RevealOnScroll>

            <RevealOnScroll index={2} className="space-y-3">
              <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">
                Requêtes idempotentes anti-doublons
              </h3>
              <p className="text-base leading-[1.55] text-[#52525b]">
                En réseau mobile instable, renvoyez la même commande avec sa clé d&apos;idempotence sans jamais créer deux courses.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  role="switch"
                  aria-checked={withIdempotency}
                  onClick={() => setWithIdempotency((v) => !v)}
                  className={`cursor-pointer rounded-[6px] px-4 py-2.5 text-sm font-medium transition-[background-color,color] duration-150 ${
                    withIdempotency
                      ? "bg-[#0a0a0a] text-white"
                      : "bg-[#eef0f3] text-[#0a0a0a] hover:bg-[#e2e5ea]"
                  }`}
                >
                  {withIdempotency ? "En-tête Idempotency-Key activé" : "Activer Idempotency-Key"}
                </button>
              </div>
            </RevealOnScroll>
          </div>

          <RevealOnScroll index={3} className="space-y-3">
            <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">
              Documentation &amp; code ouvert
            </h3>
            <p className="text-base leading-[1.55] text-[#52525b]">
              Explorez les schémas OpenAPI dans Scalar ou testez chaque route REST et webhook HMAC-SHA256 depuis votre espace.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/api/reference"
                target="_blank"
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-[#0a0a0a] px-5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#c2410c] active:scale-[0.98]"
              >
                <span>Documentation Scalar</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                href="/espace/documentation"
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-[#eef0f3] px-4 text-sm font-medium text-[#0a0a0a] transition-[background-color] duration-150 hover:bg-[#e2e5ea]"
              >
                <DocumentTextIcon className="h-4 w-4" />
                <span>Guide 15 minutes</span>
              </Link>
              <a
                href="https://github.com/chepa-BuildSphere/liv.ofika"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-[#eef0f3] px-4 text-sm font-medium text-[#0a0a0a] transition-[background-color] duration-150 hover:bg-[#e2e5ea]"
              >
                <GitHubIcon className="h-4 w-4 fill-current" />
                <span>GitHub</span>
              </a>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}

export function FieldComparisonChecklist() {
  const withoutOfika = [
    "Le client prétend n'avoir rien reçu ou dit de laisser au gardien, puis réclame un remboursement.",
    "Sans preuve horodatée, le livreur est accusé à tort dès qu'un client conteste la remise.",
    "Impossible de vérifier si le coursier s'est réellement déplacé devant l'adresse indiquée.",
    "Des colis refusés restent plusieurs jours au fond du sac sans retour comptabilisé.",
    "Les comptes du soir entre espèces, Wave et Orange Money prennent plus d'une heure.",
  ];

  const withOfika = [
    "Le client scanne le QR code et dicte 4 chiffres. Aucune contestation possible après remise.",
    "Dès le code validé, la preuve certifie le travail du livreur et protège sa rémunération.",
    "La position GPS exacte et l'heure d'arrivée sont enregistrées devant le domicile du client.",
    "Au retour au dépôt, le gestionnaire scanne les retours en deux minutes et libère le coursier.",
    "Relevé clair par livreur et par mode d'encaissement, sans calcul manuel en fin de journée.",
  ];

  return (
    <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
      <RevealOnScroll index={0} className="rounded-[8px] bg-[#e2e5ea] p-6 sm:p-10">
        <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Sans Ofika Delivery</h3>
        <ul className="mt-6 space-y-4 text-base leading-[1.55] text-[#52525b]">
          {withoutOfika.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      </RevealOnScroll>

      <RevealOnScroll index={1} className="rounded-[8px] bg-[#ffffff] p-6 sm:p-10">
        <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Avec Ofika Delivery</h3>
        <ul className="mt-6 space-y-4 text-base leading-[1.55] text-[#0a0a0a]">
          {withOfika.map((text) => (
            <li key={text} className="flex items-start gap-3">
              <CheckCircleIcon className="mt-1 h-4 w-4 shrink-0 text-[#c2410c]" />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </RevealOnScroll>
    </div>
  );
}
