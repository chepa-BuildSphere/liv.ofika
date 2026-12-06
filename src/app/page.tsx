import Link from "next/link";
import Image from "next/image";
import { ofkFontVars } from "./ofk-fonts";
import { OfikaMark } from "@/components/wordmark";
import { getCachedPlatformPrice } from "@/lib/billing/public-price";
import {
  RevealOnScroll,
  MobileMenu,
  LiveDeliveryDemo,
  ApiSnippet,
  WindowChrome,
} from "./minimalist-home-client";

/* Page d'accueil : style minimaliste éditorial (skill minimalist-ui).
   Palette monochrome chaude, orange réservé aux actions principales. */


const GITHUB_URL = "https://github.com/chepa-BuildSphere/liv.ofika";

function buildFaq(price: string | null) {
  return [
    {
      q: "Combien coûte le service ?",
      a: `${price ? `${price} F CFA par livraison remise au client. ` : "Vous payez uniquement les livraisons remises au client. "}Pas d'abonnement, pas de frais d'installation, pas d'engagement. Si le client est absent ou refuse le colis, la course ne vous est pas facturée.`,
    },
    {
      q: "Comment le livreur est-il protégé ?",
      a: "Pour clôturer une remise, le client scanne le QR code et dicte un code à 4 chiffres au livreur. Avec la position GPS d'arrivée, ce code prouve que le colis a bien été remis en main propre.",
    },
    {
      q: "Et si le client refuse le colis ?",
      a: "Le livreur indique le motif depuis son téléphone et le colis part en retour. Le soir, le gérant scanne le QR du colis rapporté au magasin : la responsabilité du livreur est levée.",
    },
    {
      q: "Faut-il installer une application ?",
      a: "Non. Ofika s'ouvre dans Google Chrome sur n'importe quel téléphone Android, avec le numéro du livreur et son code PIN à 6 chiffres. Une petite connexion mobile suffit.",
    },
    {
      q: "Combien de temps pour démarrer ?",
      a: "Quelques minutes. Créez le compte de votre boutique, ajoutez vos livreurs, puis saisissez vos commandes ou importez votre fichier Excel.",
    },
    {
      q: "Livreurs salariés et indépendants ?",
      a: "Les deux. Chaque entreprise gère ses livreurs et ne voit que ses propres colis : les données de chaque boutique restent séparées.",
    },
  ];
}

const STEPS = [
  {
    n: "01",
    title: "Enregistrer",
    text: "Saisissez la commande reçue sur WhatsApp ou importez votre fichier Excel. Chaque colis reçoit son bordereau avec QR code.",
  },
  {
    n: "02",
    title: "Pointer",
    text: "Le livreur ouvre Ofika dans Chrome, sans rien installer. Devant le portail, un appui enregistre sa position GPS.",
  },
  {
    n: "03",
    title: "Remettre",
    text: "Le client scanne le QR code et dicte son code à 4 chiffres. La remise est prouvée, le livreur est couvert.",
  },
];

const BEFORE_AFTER = [
  {
    before: "Le client dit n'avoir rien reçu et réclame un remboursement.",
    after: "Le code dicté par le client prouve la remise, heure à l'appui.",
  },
  {
    before: "Le livreur est accusé à tort dès qu'une remise est contestée.",
    after: "La preuve enregistrée protège le travail et la paie du livreur.",
  },
  {
    before: "Impossible de savoir si le livreur s'est vraiment déplacé.",
    after: "La position GPS et l'heure d'arrivée sont enregistrées sur place.",
  },
  {
    before: "Les colis refusés traînent plusieurs jours au fond du sac.",
    after: "Les retours sont scannés au magasin en deux minutes.",
  },
  {
    before: "Les comptes du soir prennent plus d'une heure.",
    after: "Un relevé clair par livreur et par mode d'encaissement.",
  },
];

export default async function Home() {
  const pricePerDelivery = await getCachedPlatformPrice();
  // Prix lu uniquement en base (platform_settings). Absent = on n'affiche aucun chiffre.
  const price = pricePerDelivery === null ? null : pricePerDelivery.toLocaleString("fr-FR");
  const faq = buildFaq(price);

  const pricingRows = [
    { label: "Abonnement mensuel", value: "0 F CFA" },
    { label: "Colis refusés ou retournés", value: "Non facturés" },
    { label: "Livreurs et membres d'équipe", value: "Illimités" },
    { label: "Preuve de remise", value: "QR + code à 4 chiffres + GPS" },
    { label: "Bordereaux PDF et API", value: "Inclus" },
  ];

  return (
    <div className={`ofk-min ${ofkFontVars}`}>
      <div className="ofk-ambient" aria-hidden="true" />

      {/* ── Navigation ── */}
      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
          <Link href="/" className="ofk-serif inline-flex items-center gap-2.5 text-[26px] leading-none tracking-[-0.02em] text-[var(--ink)]">
            <OfikaMark className="h-7 w-7 shrink-0" />
            <span>
              Ofika<span className="text-[var(--accent)]">.</span>
            </span>
          </Link>

          <nav aria-label="Navigation principale" className="hidden items-center gap-8 text-sm text-[var(--muted)] lg:flex">
            <a href="#how-it-works" className="ofk-navlink">Fonctionnement</a>
            <a href="#pricing" className="ofk-navlink">Tarifs</a>
            <a href="#developers" className="ofk-navlink">Développeurs</a>
            <a href="#faq" className="ofk-navlink">Questions</a>
            <Link href="/courier/login" className="ofk-navlink">Livreurs</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/login" className="ofk-navlink hidden px-3 text-sm text-[var(--ink)] sm:inline-flex">
              Connexion
            </Link>
            <Link href="/register" className="ofk-btn-primary hidden h-10 px-4 text-sm sm:inline-flex">
              Créer un compte
            </Link>
            <MobileMenu />
          </div>
        </div>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="px-5 pb-20 pt-20 sm:px-8 lg:pb-28 lg:pt-28">
          <div className="mx-auto max-w-5xl">
            <RevealOnScroll index={0}>
              <span className="ofk-tag ofk-tag-green">Abidjan · Preuve de livraison</span>
            </RevealOnScroll>
            <RevealOnScroll index={1}>
              <h1 className="ofk-serif mt-7 max-w-[16ch] text-[52px] leading-[1.02] tracking-[-0.03em] text-[var(--ink)] sm:text-[72px] lg:text-[92px]">
                Livrez sans <em className="italic text-[var(--muted)]">palabres.</em>
              </h1>
            </RevealOnScroll>
            <RevealOnScroll index={2} className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-end">
              <p className="max-w-[46ch] text-lg leading-[1.6] text-[var(--body)] lg:col-span-7">
                Chaque remise est prouvée par un QR code, un code à 4 chiffres dicté par le client et la position GPS du livreur. Le commerçant est rassuré, le livreur est protégé.
              </p>
              <div data-onboarding-target="visitor-hero-cta" className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
                <Link href="/register" className="ofk-btn-primary h-12 px-6">
                  Créer mon compte
                </Link>
                <Link href="/courier/login" className="ofk-btn-ghost h-12 px-5">
                  Accès livreur
                </Link>
              </div>
            </RevealOnScroll>
            <RevealOnScroll index={3}>
              <p className="ofk-mono mt-8 text-[12px] uppercase tracking-[0.06em] text-[var(--muted)]">
                {price ? `${price} F CFA par livraison réussie · ` : ""}sans abonnement · sans carte bancaire
              </p>
            </RevealOnScroll>
          </div>

          <RevealOnScroll index={4} className="mx-auto mt-16 max-w-6xl lg:mt-20">
            <figure className="ofk-photo aspect-[16/9] sm:aspect-[21/9]">
              <Image
                src="/abidjan-street-dispatch.jpg"
                alt="Livreur à moto sur une avenue d'Abidjan"
                width={1400}
                height={788}
                priority
                sizes="(min-width: 1152px) 1152px, 100vw"
                className="h-full w-full object-cover"
              />
            </figure>
          </RevealOnScroll>
        </section>

        {/* ── Fonctionnement ── */}
        <section
          id="how-it-works"
          data-onboarding-target="visitor-how-it-works"
          className="border-t border-[var(--line)] px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="mx-auto max-w-5xl">
            <RevealOnScroll className="max-w-2xl">
              <p className="ofk-eyebrow">Fonctionnement</p>
              <h2 className="ofk-h2 mt-4">Trois gestes, une preuve.</h2>
              <p className="mt-5 text-lg leading-[1.6] text-[var(--body)]">
                La boutique enregistre la course, le livreur pointe devant le client, le client dicte son code.
              </p>
            </RevealOnScroll>

            <ol className="mt-16 grid gap-0 md:grid-cols-3 md:gap-10">
              {STEPS.map((step, i) => (
                <RevealOnScroll as="li" key={step.n} index={i} className="border-t border-[var(--ink)] pb-10 pt-5 md:pb-0">
                  <span className="ofk-mono text-[12px] text-[var(--muted)]">{step.n}</span>
                  <h3 className="ofk-serif mt-3 text-[30px] leading-[1.1] tracking-[-0.02em]">{step.title}</h3>
                  <p className="mt-3 leading-[1.6] text-[var(--body)]">{step.text}</p>
                </RevealOnScroll>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Bento : démo + preuves ── */}
        <section
          id="showcase"
          data-onboarding-target="visitor-live-demo"
          className="bg-[var(--bone)] px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="mx-auto max-w-6xl">
            <RevealOnScroll className="mx-auto max-w-5xl">
              <p className="ofk-eyebrow">Essayez</p>
              <h2 className="ofk-h2 mt-4 max-w-[18ch]">Du message WhatsApp à la remise prouvée.</h2>
            </RevealOnScroll>

            <div className="mt-14 grid gap-4 lg:grid-cols-12">
              <RevealOnScroll index={0} className="min-w-0 lg:col-span-7 lg:row-span-2">
                <LiveDeliveryDemo />
              </RevealOnScroll>

              <RevealOnScroll index={1} className="ofk-card lg:col-span-5">
                <span className="ofk-tag ofk-tag-blue">Code client</span>
                <h3 className="ofk-h3 mt-5">Quatre chiffres, et la discussion est close.</h3>
                <p className="mt-3 leading-[1.6] text-[var(--body)]">
                  Le code n&apos;est connu que du client. Tant qu&apos;il ne l&apos;a pas dicté, la livraison n&apos;est pas validée.
                </p>
                <div className="mt-6 flex gap-2" aria-hidden="true">
                  {["4", "8", "2", "9"].map((d) => (
                    <kbd key={d} className="ofk-kbd ofk-kbd-lg">{d}</kbd>
                  ))}
                </div>
              </RevealOnScroll>

              <RevealOnScroll index={2} className="ofk-card lg:col-span-5">
                <span className="ofk-tag ofk-tag-yellow">Position GPS</span>
                <h3 className="ofk-h3 mt-5">Le déplacement est enregistré.</h3>
                <p className="ofk-mono mt-4 text-sm text-[var(--body)]">
                  5.3498° N, 3.9874° O · ±11 m
                  <br />
                  09:41:07 · Cocody Ambassades
                </p>
              </RevealOnScroll>

              <RevealOnScroll index={3} className="ofk-card lg:col-span-4">
                <span className="ofk-tag ofk-tag-green">Sans application</span>
                <h3 className="ofk-h3 mt-5">Chrome suffit.</h3>
                <p className="mt-3 leading-[1.6] text-[var(--body)]">
                  Numéro de téléphone et code PIN. Fonctionne sur les petits téléphones Android et en 3G.
                </p>
              </RevealOnScroll>

              <RevealOnScroll index={4} className="lg:col-span-4">
                <figure className="ofk-photo h-full min-h-[240px]">
                  <Image
                    src="/parcel-handover-closeup.jpg"
                    alt="Commerçante préparant un colis sur un comptoir à Abidjan"
                    width={1200}
                    height={900}
                    sizes="(min-width: 1024px) 380px, 100vw"
                    className="h-full w-full object-cover"
                  />
                </figure>
              </RevealOnScroll>

              <RevealOnScroll index={5} className="ofk-card lg:col-span-4">
                <span className="ofk-tag ofk-tag-red">Retours</span>
                <h3 className="ofk-h3 mt-5">Rien ne se perd au fond du sac.</h3>
                <p className="mt-3 leading-[1.6] text-[var(--body)]">
                  Le gérant scanne le colis rapporté au magasin et libère le livreur de sa responsabilité.
                </p>
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* ── Avant / après ── */}
        <section className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-5xl">
            <RevealOnScroll className="max-w-2xl">
              <p className="ofk-eyebrow">Avant, après</p>
              <h2 className="ofk-h2 mt-4">Fini la parole contre parole.</h2>
            </RevealOnScroll>

            <RevealOnScroll index={1} className="mt-14">
              <div className="hidden grid-cols-2 gap-10 border-b border-[var(--ink)] pb-3 text-sm md:grid">
                <span className="text-[var(--muted)]">Carnet et WhatsApp</span>
                <span className="font-medium text-[var(--ink)]">Avec Ofika</span>
              </div>
              <ul>
                {BEFORE_AFTER.map((row) => (
                  <li key={row.before} className="grid gap-2 border-b border-[var(--line)] py-5 md:grid-cols-2 md:gap-10">
                    <p className="text-[var(--muted)] line-through decoration-[var(--line-strong)] decoration-1">{row.before}</p>
                    <p className="text-[var(--ink)]">{row.after}</p>
                  </li>
                ))}
              </ul>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── Vidéo ── */}
        <section className="bg-[var(--bone)] px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto max-w-5xl">
            <RevealOnScroll className="grid gap-6 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-6">
                <p className="ofk-eyebrow">En vidéo</p>
                <h2 className="ofk-h2 mt-4">Abidjan en vingt secondes.</h2>
              </div>
              <p className="leading-[1.6] text-[var(--body)] lg:col-span-6">
                Du retrait au magasin jusqu&apos;au code dicté devant le portail : le circuit complet, sans application à installer.
              </p>
            </RevealOnScroll>
            <RevealOnScroll index={1} className="mt-12">
              <WindowChrome title="ofika-promo-20s.mp4">
                <video
                  src="/ofika-promo-20s.mp4"
                  poster="/abidjan-street-dispatch.jpg"
                  controls
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full bg-[var(--bone)] object-cover"
                >
                  Votre navigateur ne lit pas cette vidéo.
                </video>
              </WindowChrome>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── Tarifs ── */}
        <section
          id="pricing"
          data-onboarding-target="visitor-pricing"
          className="px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="mx-auto grid max-w-5xl gap-14 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-5">
              <p className="ofk-eyebrow">Tarifs</p>
              <h2 className="ofk-h2 mt-4">Un seul prix, par livraison réussie.</h2>
              <p className="mt-5 leading-[1.6] text-[var(--body)]">
                Vous payez uniquement les colis remis au client. Absences, refus et retours au magasin ne sont pas facturés.
              </p>
            </RevealOnScroll>

            <RevealOnScroll index={1} className="ofk-card lg:col-span-7">
              {price ? (
                <div className="flex items-baseline gap-3">
                  <span className="ofk-serif text-[72px] leading-none tracking-[-0.03em] tabular-nums">{price}</span>
                  <span className="text-[var(--muted)]">F CFA / livraison</span>
                </div>
              ) : (
                <p className="ofk-serif text-[40px] leading-[1.1] tracking-[-0.02em]">Tarif bientôt affiché</p>
              )}
              <dl className="mt-8 border-t border-[var(--line)]">
                {pricingRows.map((row) => (
                  <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-[var(--line)] py-4 text-sm sm:text-base">
                    <dt className="text-[var(--body)]">{row.label}</dt>
                    <dd className="text-right font-medium">{row.value}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/register" className="ofk-btn-primary mt-8 h-12 w-full">
                Créer un compte
              </Link>
              <p className="mt-3 text-center text-sm text-[var(--muted)]">Sans carte bancaire. Sans engagement.</p>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── Développeurs ── */}
        <section
          id="developers"
          data-onboarding-target="visitor-developers"
          className="border-t border-[var(--line)] bg-[var(--bone)] px-5 py-24 sm:px-8 lg:py-32"
        >
          <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-12 lg:items-center">
            <RevealOnScroll className="lg:col-span-5">
              <p className="ofk-eyebrow">Développeurs</p>
              <h2 className="ofk-h2 mt-4">Une API REST, branchée en un après-midi.</h2>
              <p className="mt-5 leading-[1.6] text-[var(--body)]">
                Créez des livraisons depuis votre boutique en ligne et recevez les remises par webhooks signés. Clés de test gratuites, requêtes idempotentes contre les doublons en réseau instable.
              </p>
              <ul className="mt-8 space-y-3 text-sm">
                <li>
                  <Link href="/api/reference" target="_blank" className="ofk-arrowlink">Documentation de l&apos;API</Link>
                </li>
                <li>
                  <Link href="/dashboard/documentation" className="ofk-arrowlink">Guide de démarrage</Link>
                </li>
                <li>
                  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="ofk-arrowlink">Code source sur GitHub</a>
                </li>
              </ul>
            </RevealOnScroll>
            <RevealOnScroll index={1} className="min-w-0 lg:col-span-7">
              <ApiSnippet />
            </RevealOnScroll>
          </div>
        </section>

        {/* ── Questions fréquentes ── */}
        <section id="faq" className="px-5 py-24 sm:px-8 lg:py-32">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-12">
            <RevealOnScroll className="lg:col-span-4">
              <p className="ofk-eyebrow">Questions</p>
              <h2 className="ofk-h2 mt-4">Questions fréquentes</h2>
            </RevealOnScroll>
            <RevealOnScroll index={1} className="lg:col-span-8">
              <div className="border-t border-[var(--line)]">
                {faq.map((item) => (
                  <details key={item.q} className="ofk-faq group border-b border-[var(--line)]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg text-[var(--ink)]">
                      {item.q}
                      <span aria-hidden="true" className="ofk-faq-icon" />
                    </summary>
                    <p className="max-w-[60ch] pb-6 leading-[1.6] text-[var(--body)]">{item.a}</p>
                  </details>
                ))}
              </div>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── Appel final ── */}
        <section className="px-5 pb-24 sm:px-8 lg:pb-32">
          <RevealOnScroll
            className="mx-auto max-w-6xl rounded-[12px] border border-[var(--line)] bg-[var(--bone)] px-6 py-16 text-center sm:px-12 lg:py-24"
          >
            <div data-onboarding-target="visitor-final-cta">
              <h2 className="ofk-serif mx-auto max-w-[18ch] text-[44px] leading-[1.05] tracking-[-0.03em] sm:text-[60px]">
                Votre prochaine livraison, prouvée.
              </h2>
              <p className="mx-auto mt-5 max-w-[44ch] leading-[1.6] text-[var(--body)]">
                Créez le compte de votre boutique, ajoutez vos livreurs et lancez votre première course aujourd&apos;hui.
              </p>
              <div className="mt-9 flex flex-wrap justify-center gap-3">
                <Link href="/register" className="ofk-btn-primary h-12 px-6">Créer mon compte entreprise</Link>
                <Link href="/login" className="ofk-btn-ghost h-12 px-5">J&apos;ai déjà un compte</Link>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* ── Pied de page ── */}
      <footer className="border-t border-[var(--line)] px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="ofk-serif inline-flex items-center gap-2.5 text-[30px] leading-none tracking-[-0.02em]">
              <OfikaMark className="h-8 w-8 shrink-0" />
              <span>
                Ofika<span className="text-[var(--accent)]">.</span>
              </span>
            </p>
            <p className="mt-4 max-w-[30ch] text-sm leading-[1.6] text-[var(--muted)]">
              Gestion des livraisons avec preuve de remise. Abidjan, Côte d&apos;Ivoire.
            </p>
          </div>
          <FooterColumn
            title="Entreprise"
            links={[
              { href: "/register", label: "Créer un compte" },
              { href: "/login", label: "Connexion" },
              { href: "#pricing", label: "Tarifs" },
            ]}
          />
          <FooterColumn
            title="Terrain"
            links={[
              { href: "/courier/login", label: "Espace livreur" },
              { href: "/courier/first-access", label: "Premier accès" },
              { href: "/admin/login", label: "Back-office" },
            ]}
          />
          <FooterColumn
            title="Développeurs"
            links={[
              { href: "/api/reference", label: "Documentation API" },
              { href: "/dashboard/documentation", label: "Guide de démarrage" },
              { href: GITHUB_URL, label: "GitHub", external: true },
            ]}
          />
        </div>
        <div className="mx-auto mt-14 flex max-w-6xl flex-wrap justify-between gap-4 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
          <span className="flex flex-wrap gap-x-5 gap-y-2">
            <span>Ofika Delivery · Abidjan</span>
            <Link href="/terms" className="ofk-navlink">Conditions d&apos;utilisation</Link>
            <Link href="/privacy" className="ofk-navlink">Confidentialité</Link>
          </span>
          {price && <span className="ofk-mono text-[12px] tabular-nums">{price} F CFA / livraison réussie</span>}
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string; external?: boolean }[];
}) {
  return (
    <div className="md:col-span-2">
      <p className="text-sm font-medium text-[var(--ink)]">{title}</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            {link.external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="ofk-navlink">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="ofk-navlink">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
