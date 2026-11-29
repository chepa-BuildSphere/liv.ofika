"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────────────
 * Composants interactifs de la page d'accueil (style minimaliste éditorial).
 * Les styles vivent dans globals.css sous le bloc `.ofk-min`.
 * ───────────────────────────────────────────────────────────────────────── */

/** Apparition douce à l'entrée dans l'écran (IntersectionObserver, jamais de scroll listener). */
export function RevealOnScroll({
  children,
  index = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  index?: number;
  className?: string;
  as?: "div" | "li" | "article";
}) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(
    () => typeof window !== "undefined" && typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      data-visible={visible ? "true" : "false"}
      style={{ "--index": index } as CSSProperties}
      className={`ofk-reveal ${className}`}
    >
      {children}
    </Tag>
  );
}

const NAV_LINKS = [
  { href: "#how-it-works", label: "Fonctionnement" },
  { href: "#pricing", label: "Tarifs" },
  { href: "#developers", label: "Développeurs" },
  { href: "#faq", label: "Questions" },
];

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="ofk-mobile-menu"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen((v) => !v)}
        className="ofk-btn-ghost h-10 w-10 p-0"
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
          {open ? (
            <path d="M5 5l10 10M15 5L5 15" />
          ) : (
            <path d="M3 6.5h14M3 13.5h14" />
          )}
        </svg>
      </button>

      {open && (
        <div id="ofk-mobile-menu" className="fixed inset-x-0 top-[61px] z-40 border-b border-[var(--line)] bg-white px-5 pb-6 pt-2">
          <nav aria-label="Menu mobile" className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="border-b border-[var(--line)] py-4 text-base text-[var(--ink)]"
              >
                {link.label}
              </a>
            ))}
            <Link href="/courier/login" onClick={() => setOpen(false)} className="border-b border-[var(--line)] py-4 text-base text-[var(--ink)]">
              Espace livreur
            </Link>
            <Link href="/login" onClick={() => setOpen(false)} className="py-4 text-base text-[var(--ink)]">
              Connexion entreprise
            </Link>
            <Link href="/register" onClick={() => setOpen(false)} className="ofk-btn-primary mt-2 w-full">
              Créer un compte
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}

/** Petite fenêtre type « OS » : barre blanche + trois pastilles grises. */
export function WindowChrome({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`ofk-window ${className}`}>
      <div className="ofk-window-bar">
        <span className="flex gap-1.5" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="ofk-mono min-w-0 truncate text-[12px] text-[var(--muted)]">{title}</span>
        <span className="w-[42px]" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}

type DemoOrder = {
  id: string;
  label: string;
  reference: string;
  merchant: string;
  recipient: string;
  zone: string;
  parcel: string;
  amount: string;
  courier: string;
  gps: string;
  code: string;
};

const DEMO_ORDERS: readonly DemoOrder[] = [
  {
    id: "cocody",
    label: "Cocody",
    reference: "CMD-2026-0842",
    merchant: "Maison Kora Mode",
    recipient: "Aïcha Koné",
    zone: "Cocody Ambassades",
    parcel: "Robe wax Kora",
    amount: "18 500 F CFA",
    courier: "Koffi Kouamé",
    gps: "5.3498, -3.9874",
    code: "4829",
  },
  {
    id: "marcory",
    label: "Marcory",
    reference: "CMD-2026-0849",
    merchant: "Zone 4 Électronique",
    recipient: "Moussa Traoré",
    zone: "Marcory Zone 4",
    parcel: "Écouteurs Pro",
    amount: "32 000 F CFA",
    courier: "Sékou Bamba",
    gps: "5.2914, -3.9781",
    code: "7315",
  },
  {
    id: "yopougon",
    label: "Yopougon",
    reference: "CMD-2026-0854",
    merchant: "Atelier Ébène",
    recipient: "Nadège Yao",
    zone: "Yopougon Niangon",
    parcel: "Coffret karité",
    amount: "12 000 F CFA",
    courier: "Brice N'Guessan",
    gps: "5.3321, -4.0842",
    code: "6042",
  },
];

/** Démo interactive : un bordereau qui passe de « arrivé » à « livré ». */
export function LiveDeliveryDemo() {
  const [orderId, setOrderId] = useState(DEMO_ORDERS[0].id);
  const [delivered, setDelivered] = useState(false);
  const order = DEMO_ORDERS.find((o) => o.id === orderId) ?? DEMO_ORDERS[0];

  const steps = [
    { time: "08:14", label: `Commande enregistrée par ${order.merchant}`, done: true },
    { time: "08:27", label: `Confiée à ${order.courier}`, done: true },
    { time: "09:41", label: `Arrivé devant le client · GPS ${order.gps}`, done: true },
    {
      time: delivered ? "09:42" : "--:--",
      label: delivered ? `Code ${order.code} dicté par ${order.recipient}` : "En attente du code client",
      done: delivered,
    },
  ];

  return (
    <WindowChrome title={`ofika.ci / livraisons / ${order.reference}`}>
      <div className="p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Exemples de commandes" className="flex flex-wrap gap-1">
            {DEMO_ORDERS.map((o) => {
              const active = o.id === orderId;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setOrderId(o.id);
                    setDelivered(false);
                  }}
                  className={`ofk-seg ${active ? "is-active" : ""}`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
          <span className={`ofk-tag ${delivered ? "ofk-tag-green" : "ofk-tag-yellow"}`}>
            {delivered ? "Livrée" : "Arrivé · QR actif"}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-[var(--line)] py-5 text-sm">
          <div>
            <dt className="text-[var(--muted)]">Destinataire</dt>
            <dd className="mt-0.5 font-medium">{order.recipient}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">Commune</dt>
            <dd className="mt-0.5 font-medium">{order.zone}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">Colis</dt>
            <dd className="mt-0.5 font-medium">{order.parcel}</dd>
          </div>
          <div>
            <dt className="text-[var(--muted)]">À encaisser</dt>
            <dd className="ofk-mono mt-0.5 font-medium tabular-nums">{order.amount}</dd>
          </div>
        </dl>

        <ol className="mt-4">
          {steps.map((step) => (
            <li key={step.time + step.label} className="flex items-start gap-4 py-2.5 text-sm">
              <span className="ofk-mono w-11 shrink-0 tabular-nums text-[var(--muted)]">{step.time}</span>
              <span aria-hidden="true" className={`mt-[5px] h-2 w-2 shrink-0 rounded-[2px] ${step.done ? "bg-[var(--ink)]" : "border border-[var(--line-strong)]"}`} />
              <span className={step.done ? "text-[var(--ink)]" : "text-[var(--muted)]"}>{step.label}</span>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-5">
          <span className="text-sm text-[var(--muted)]">Code client</span>
          <span className="flex gap-1.5" aria-label={`Code ${order.code}`}>
            {order.code.split("").map((digit, i) => (
              <kbd key={i} className="ofk-kbd">{delivered ? digit : "·"}</kbd>
            ))}
          </span>
          <button
            type="button"
            onClick={() => setDelivered((v) => !v)}
            className="ofk-btn-dark ml-auto h-10 px-4 text-sm"
          >
            {delivered ? "Revenir avant la remise" : "Simuler la remise"}
          </button>
        </div>
      </div>
    </WindowChrome>
  );
}

const SNIPPETS = {
  curl: {
    label: "cURL",
    code: (test: boolean) => `curl -X POST https://ofika.ci/v1/deliveries \\
  -H "Authorization: Bearer ${test ? "ofk_test_51Nx8...42" : "ofk_live_98Kp2...19"}" \\
  -H "Idempotency-Key: cart-2026-0842" \\
  -H "Content-Type: application/json" \\
  -d '{
    "recipient_name": "Aïcha Koné",
    "recipient_phone": "+2250708091011",
    "address": "Cocody Angré 8e Tranche",
    "package_description": "Commande CMD-0842",
    "reference": "CMD-0842"
  }'`,
  },
  typescript: {
    label: "TypeScript",
    code: (test: boolean) => `const res = await fetch("https://ofika.ci/v1/deliveries", {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.${test ? "OFIKA_TEST_KEY" : "OFIKA_LIVE_KEY"}}\`,
    "Idempotency-Key": \`order_\${order.id}\`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    recipient_name: order.customer.name,
    recipient_phone: order.customer.phone,
    address: order.shippingAddress,
  }),
});`,
  },
  python: {
    label: "Python",
    code: (test: boolean) => `import os, requests

res = requests.post(
    "https://ofika.ci/v1/deliveries",
    headers={
        "Authorization": f"Bearer {os.getenv('${test ? "OFIKA_TEST_KEY" : "OFIKA_LIVE_KEY"}')}",
        "Idempotency-Key": f"order_{order_id}",
    },
    json={
        "recipient_name": recipient,
        "recipient_phone": phone,
        "address": address,
    },
    timeout=10,
)`,
  },
} as const;

type SnippetKey = keyof typeof SNIPPETS;

/** Extrait de code de l'API, avec onglets et bascule test / production. */
export function ApiSnippet() {
  const [tab, setTab] = useState<SnippetKey>("curl");
  const [test, setTest] = useState(true);
  const [copied, setCopied] = useState(false);
  const code = SNIPPETS[tab].code(test);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Presse-papiers indisponible : on ne fait rien.
    }
  };

  return (
    <WindowChrome title="POST /v1/deliveries">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-2.5">
        <div role="tablist" aria-label="Langage" className="flex gap-1">
          {(Object.keys(SNIPPETS) as SnippetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`ofk-seg ${tab === key ? "is-active" : ""}`}
            >
              {SNIPPETS[key].label}
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} className="ofk-seg">
          {copied ? "Copié" : "Copier"}
        </button>
      </div>
      <pre className="ofk-mono overflow-x-auto bg-[var(--bone)] p-5 text-[13px] leading-[1.7] text-[var(--ink)]">
        <code>{code}</code>
      </pre>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] px-4 py-3 text-sm">
        <div className="flex gap-1" role="group" aria-label="Environnement">
          <button type="button" aria-pressed={test} onClick={() => setTest(true)} className={`ofk-seg ${test ? "is-active" : ""}`}>
            Bac à sable
          </button>
          <button type="button" aria-pressed={!test} onClick={() => setTest(false)} className={`ofk-seg ${!test ? "is-active" : ""}`}>
            Production
          </button>
        </div>
        <span className="ofk-tag ofk-tag-green">201 Created</span>
      </div>
    </WindowChrome>
  );
}
