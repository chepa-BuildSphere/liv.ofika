import Link from "next/link";
import Image from "next/image";
import { getCachedPlatformPrice } from "@/lib/billing/public-price";
import {
  RevealOnScroll,
  EditorialMobileMenu,
  LiveBordereauShowcase,
  ManyIntoOneDiagram,
  LiveApiSandbox,
  FieldComparisonChecklist,
} from "./minimalist-home-client";

function buildFaqEntries(pricePerDelivery: number) {
  const formattedPrice = pricePerDelivery.toLocaleString("fr-FR");
  return [
    {
      question: "Combien coûte le service ?",
      answer: `Seulement ${formattedPrice} F CFA par livraison validée au client. Il n'y a aucun abonnement mensuel, aucun frais d'installation et aucun engagement. Si le client est absent ou refuse le colis, la course revient au dépôt sans frais.`,
    },
    {
      question: "Comment protéger le livreur ?",
      answer:
        "Pour clôturer une remise, le client scanne le QR code et dicte un code secret à 4 chiffres au livreur. Associé au point GPS d'arrivée, ce code prouve de façon irréfutable que le colis a bien été remis en main propre.",
    },
    {
      question: "Et si le client refuse le colis ?",
      answer:
        "Le livreur déclare le motif d'échec directement depuis son téléphone et le colis passe en retour au dépôt. Le soir au magasin, le gérant scanne le QR code du colis retourné pour libérer immédiatement la responsabilité du livreur.",
    },
    {
      question: "Faut-il installer une appli ?",
      answer:
        "Non, rien à télécharger. Ofika s'ouvre directement dans Google Chrome sur n'importe quel téléphone Android avec le numéro du livreur et son code PIN à 6 chiffres, même avec une petite connexion mobile.",
    },
    {
      question: "Quel délai pour démarrer ?",
      answer:
        "Deux minutes. Créez votre compte entreprise avec le nom de votre boutique et votre adresse e-mail, ajoutez vos livreurs puis saisissez ou importez vos commandes Excel ou WhatsApp.",
    },
    {
      question: "Salariés et indépendants ?",
      answer:
        "Oui. Chaque entreprise gère ses livreurs salariés et peut également rattacher des coursiers multi-entreprises. Chaque commerçant garde une visibilité strictement cloisonnée sur ses propres colis.",
    },
  ];
}

export default async function Home() {
  const pricePerDelivery = await getCachedPlatformPrice();
  const formattedPrice = pricePerDelivery.toLocaleString("fr-FR");
  const faqEntries = buildFaqEntries(pricePerDelivery);

  const pricingRows = [
    {
      label: "Abonnement mensuel",
      manual: "Aucun, mais pertes non suivies",
      ofika: "0 F CFA",
    },
    {
      label: "Colis refusés ou retournés",
      manual: "Souvent égarés ou contestés",
      ofika: "Gratuit et scanné",
    },
    {
      label: "Livreurs et membres d'équipe",
      manual: "Appels multiples",
      ofika: "Illimités",
    },
    {
      label: "Preuve légale de remise",
      manual: "Parole contre parole",
      ofika: "QR 3 min + code 4 chiffres + GPS",
    },
    {
      label: "Bordereaux PDF et API REST",
      manual: "Non inclus",
      ofika: "Inclus dès l'ouverture",
    },
  ];

  return (
    <div className="ofika-editorial min-h-[100svh] bg-[#eef0f3] text-[#0a0a0a]">
      <link
        rel="stylesheet"
        precedence="default"
        href="https://fonts.googleapis.com/css2?family=Young+Serif&family=Source+Serif+4:ital,wght@0,400;0,600;1,400;1,600&display=swap"
      />

      {/* ── TOP ROW (8px outer margin, 8px gaps, tactile flat tiles) ── */}
      <header className="sticky top-0 z-30 bg-[#eef0f3] p-2">
        <div className="flex items-stretch gap-1.5 sm:gap-2">
          <Link
            href="/"
            className="flex h-11 shrink-0 items-center whitespace-nowrap rounded-[8px] bg-[#0a0a0a] px-3 text-base font-semibold tracking-tight text-white transition-opacity duration-150 hover:opacity-90 sm:h-12 sm:px-4 sm:text-xl"
          >
            Ofika <span className="ml-1.5 text-[#ea580c]">Delivery</span>
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden min-w-0 flex-1 items-center justify-between gap-4 rounded-[8px] bg-[#e2e5ea] px-5 lg:flex"
          >
            <div className="flex items-center gap-6">
              <a
                href="#how-it-works"
                className="whitespace-nowrap text-sm text-[#0a0a0a] transition-opacity duration-150 hover:opacity-65"
              >
                Fonctionnement
              </a>
              <a
                href="#pricing"
                className="whitespace-nowrap text-sm text-[#0a0a0a] transition-opacity duration-150 hover:opacity-65"
              >
                Tarifs
              </a>
              <a
                href="#developers"
                className="whitespace-nowrap text-sm text-[#0a0a0a] transition-opacity duration-150 hover:opacity-65"
              >
                Développeurs
              </a>
              <Link
                href="/courier/login"
                className="whitespace-nowrap text-sm text-[#0a0a0a] transition-opacity duration-150 hover:opacity-65"
              >
                Livreurs
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="whitespace-nowrap text-sm font-semibold text-[#0a0a0a] transition-opacity duration-150 hover:opacity-65"
              >
                Connexion
              </Link>
            </div>
          </nav>

          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2 lg:flex-none">
            <EditorialMobileMenu />
            <Link
              href="/register"
              className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-[8px] bg-[#c2410c] px-3.5 text-sm font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9a3412] active:scale-[0.98] sm:h-12 sm:px-5"
            >
              Créer un compte
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* ── HERO : TWO-BY-TWO BOARD (editorial-report) ── */}
        <section className="px-2 pb-2">
          <div className="grid grid-cols-1 gap-2 lg:min-h-[calc(100svh-72px)] lg:grid-cols-12">
            {/* Case haut gauche : Titre + énoncé + action */}
            <div className="flex flex-col justify-between rounded-[8px] bg-[#ffffff] p-6 sm:p-8 lg:col-span-6">
              <div className="pt-2 sm:pt-4">
                <h1 className="text-[40px] leading-[0.96] tracking-[-0.03em] text-[#0a0a0a] lg:text-[68px]">
                  Livrez sans palabres.
                </h1>
                <p className="mt-5 max-w-[42ch] text-[20px] leading-[1.45] text-[#52525b]">
                  Chaque remise à Abidjan est prouvée par QR code, code secret à 4 chiffres et point GPS. Le commerçant est rassuré, le livreur est protégé.
                </p>
              </div>

              <div
                data-onboarding-target="visitor-hero-cta"
                className="mt-8 flex flex-wrap items-center gap-5"
              >
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center rounded-[8px] bg-[#c2410c] px-6 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#9a3412] active:scale-[0.98]"
                >
                  Créer mon compte
                </Link>
                <Link
                  href="/courier/login"
                  className="text-base font-semibold text-[#0a0a0a] underline decoration-[#0a0a0a]/35 underline-offset-4 transition-opacity duration-150 hover:opacity-70"
                >
                  Accès livreur terrain
                </Link>
              </div>
            </div>

            {/* Case haut droite : Photographie Abidjan Plateau avec mouvement signature Image Shutter */}
            <div className="ofika-shutter-frame relative min-h-[260px] overflow-hidden rounded-[8px] bg-[#0a0a0a] lg:col-span-6">
              <Image
                src="/abidjan-street-dispatch.jpg"
                alt="Coursier à moto circulant sur une avenue ensoleillée d'Abidjan Plateau"
                width={1400}
                height={788}
                priority
                className="ofika-shutter-img h-full w-full object-cover grayscale contrast-[1.06]"
              />
            </div>

            {/* Case bas gauche : Photographie remise de colis */}
            <div className="relative min-h-[260px] overflow-hidden rounded-[8px] bg-[#e2e5ea] lg:col-span-6">
              <Image
                src="/hero-delivery.jpg"
                alt="Livreur Ofika Delivery présentant son écran QR code lors de la remise d'un colis à Abidjan"
                width={1200}
                height={800}
                priority
                className="h-full w-full object-cover grayscale contrast-[1.06]"
              />
            </div>

            {/* Case bas droite : Deux tuiles carrées côte à côte */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-6">
              <RevealOnScroll
                index={0}
                className="flex flex-col justify-between rounded-[8px] bg-[#0a0a0a] p-6 text-white sm:p-7"
              >
                <p className="text-[20px] leading-[1.35] text-white">
                  Le client scanne, dicte 4 chiffres. Parole contre parole disparaît des comptes du soir.
                </p>
                <p className="mt-6 text-sm text-[#a1a1aa]">
                  Preuve horodatée · Chaîne d&apos;audit SHA-256
                </p>
              </RevealOnScroll>

              <RevealOnScroll
                index={1}
                className="flex flex-col justify-between rounded-[8px] bg-[#c2410c] p-6 text-white sm:p-7"
              >
                <p className="text-[20px] leading-[1.35] text-white tabular-nums">
                  {formattedPrice} F CFA par course livrée. Zéro abonnement, zéro frais sur les retours.
                </p>
                <p className="mt-6 text-sm text-white">
                  Inscription en 2 minutes sans carte bancaire
                </p>
              </RevealOnScroll>
            </div>
          </div>
        </section>

        {/* ── SECTION 1 : SHOWCASE INTERACTIF (INPUT HALF / OUTPUT HALF) ── */}
        <LiveBordereauShowcase />

        {/* ── SPOT FILM 20 SECONDES (IMAGE ANIMÉE DU PROJET) ── */}
        <section className="bg-[#0a0a0a] px-4 py-20 text-white sm:px-8 lg:py-28">
          <div className="mx-auto max-w-6xl">
            <RevealOnScroll index={0} className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h2 className="text-[30px] leading-[1.02] text-white lg:text-[42px]">
                  Abidjan en vingt secondes.
                </h2>
              </div>
              <div className="lg:col-span-6">
                <p className="text-base leading-[1.55] text-[#d4d4d8]">
                  De l&apos;enlèvement au magasin jusqu&apos;à la validation du code client devant le portail, voyez le circuit complet sans application lourde.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll index={1} className="mt-10 overflow-hidden rounded-[8px] bg-black">
              <video
                src="/ofika-promo-20s.mp4"
                poster="/abidjan-street-dispatch.jpg"
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full object-cover"
              >
                Votre navigateur ne supporte pas la lecture vidéo HTML5.
              </video>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── SECTION 2 : FONCTIONNEMENT (AXE 42% + DIAGRAMME MANY-INTO-ONE) ── */}
        <section
          id="how-it-works"
          data-onboarding-target="visitor-how-it-works"
          className="bg-[#eef0f3] px-4 py-24 sm:px-8 lg:py-36"
        >
          <div className="mx-auto max-w-6xl">
            <RevealOnScroll index={0} className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-[30px] leading-[1.02] text-[#0a0a0a] lg:text-[42px]">
                  Trois gestes nets.
                </h2>
                <p className="mt-5 text-base leading-[1.55] text-[#52525b] lg:max-w-[38ch]">
                  L&apos;entreprise enregistre la course, le livreur pointe devant le client dans Google Chrome, le client lit son code.
                </p>
              </div>

              <div className="lg:col-span-7">
                <figure>
                  <div className="overflow-hidden rounded-[8px] bg-[#e2e5ea]">
                    <Image
                      src="/parcel-handover-closeup.jpg"
                      alt="Mains d'une commerçante préparant un colis kraft scellé sur un comptoir en bois à Abidjan"
                      width={1200}
                      height={900}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover grayscale contrast-[1.05]"
                    />
                  </div>
                  <figcaption className="mt-3 text-sm text-[#52525b]">
                    Préparation des commandes au comptoir avant remise au coursier.
                  </figcaption>
                </figure>
              </div>
            </RevealOnScroll>

            <ManyIntoOneDiagram />

            <FieldComparisonChecklist />
          </div>
        </section>

        {/* ── SECTION 3 : TARIFICATION (GRANDE TABLE COMPARATIVE + PHOTO COMMERÇANTE) ── */}
        <section
          id="pricing"
          data-onboarding-target="visitor-pricing"
          className="bg-[#ffffff] px-4 py-24 sm:px-8 lg:py-36"
        >
          <div className="mx-auto max-w-6xl">
            <RevealOnScroll index={0} className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h2 className="text-[30px] leading-[1.02] text-[#0a0a0a] lg:text-[42px]">
                  Un tarif par livraison.
                </h2>
                <p className="mt-5 text-base leading-[1.55] text-[#52525b] lg:max-w-[44ch]">
                  Vous réglez uniquement les livraisons confirmées par le client final. Les échecs, absences et retours au magasin restent gratuits.
                </p>
              </div>

              <div className="lg:col-span-6">
                <figure>
                  <div className="overflow-hidden rounded-[8px] bg-[#eef0f3]">
                    <Image
                      src="/pricing-payment.jpg"
                      alt="Commerçante abidjanaise consultant son relevé mensuel transparent sur tablette"
                      width={1000}
                      height={750}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="mt-3 text-sm text-[#52525b]">
                    Relevé mensuel détaillé accessible en temps réel pour chaque boutique.
                  </figcaption>
                </figure>
              </div>
            </RevealOnScroll>

            {/* Blocs empilés dédiés téléphone (< md) */}
            <div className="mt-12 space-y-6 md:hidden">
              <RevealOnScroll index={1} className="rounded-[8px] bg-[#eef0f3] p-6">
                <h3 className="text-[20px] leading-[1.35] text-[#0a0a0a]">Carnet et WhatsApp</h3>
                <p className="mt-1 text-base text-[#52525b]">Gestion manuelle</p>
                <dl className="mt-6 space-y-4 text-base">
                  {pricingRows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-sm text-[#52525b]">{row.label}</dt>
                      <dd className="mt-0.5 font-semibold text-[#0a0a0a]">{row.manual}</dd>
                    </div>
                  ))}
                </dl>
              </RevealOnScroll>

              <RevealOnScroll index={2} className="rounded-[8px] bg-[#c2410c] p-6 text-white">
                <h3 className="text-[20px] leading-[1.35] text-white">Ofika Delivery</h3>
                <p className="mt-1 text-[20px] tabular-nums text-white">
                  {formattedPrice} F CFA / course réussie
                </p>
                <dl className="mt-6 space-y-4 text-base">
                  {pricingRows.map((row) => (
                    <div key={row.label}>
                      <dt className="text-sm text-white/90">{row.label}</dt>
                      <dd className="mt-0.5 font-semibold text-white">{row.ofika}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-6">
                  <Link
                    href="/register"
                    className="inline-flex h-12 w-full items-center justify-center rounded-[6px] bg-[#0a0a0a] px-5 text-base font-semibold text-white"
                  >
                    Créer un compte
                  </Link>
                </div>
              </RevealOnScroll>
            </div>

            {/* Grande table typographique bureau (>= md) */}
            <RevealOnScroll index={1} className="mt-14 hidden overflow-hidden rounded-[8px] md:block">
              <table className="ofika-pricing-table w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-[40%] bg-[#eef0f3] p-6 align-top text-base font-semibold text-[#0a0a0a]">
                      Ce que vous comparez
                    </th>
                    <th className="w-[30%] bg-[#eef0f3] p-6 align-top text-[20px] font-semibold text-[#0a0a0a]">
                      Carnet et WhatsApp
                    </th>
                    <th className="w-[30%] bg-[#c2410c] p-6 align-top text-[20px] font-semibold tabular-nums text-white">
                      Ofika · {formattedPrice} F CFA
                    </th>
                  </tr>
                </thead>
                <tbody className="text-base">
                  {pricingRows.map((row, idx) => {
                    const rowBg = idx % 2 === 0 ? "bg-[#ffffff]" : "bg-[#eef0f3]";
                    return (
                      <tr key={row.label}>
                        <td className={`${rowBg} p-5 font-semibold text-[#0a0a0a]`}>{row.label}</td>
                        <td className={`${rowBg} p-5 text-[#52525b]`}>{row.manual}</td>
                        <td className="bg-[#c2410c] p-5 font-semibold text-white">{row.ofika}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td className="bg-[#eef0f3] p-5" />
                    <td className="bg-[#eef0f3] p-5 text-sm text-[#52525b]">
                      Sans traçabilité ni garantie
                    </td>
                    <td className="bg-[#c2410c] p-5">
                      <Link
                        href="/register"
                        className="inline-flex h-12 w-full items-center justify-center rounded-[6px] bg-[#0a0a0a] px-5 text-base font-semibold text-white transition-[background-color,color,transform] duration-150 hover:bg-[#ffffff] hover:text-[#0a0a0a] active:scale-[0.98]"
                      >
                        Créer un compte
                      </Link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </RevealOnScroll>
          </div>
        </section>

        {/* ── SECTION 4 : DÉVELOPPEURS (FIXED OUTPUT, LIVE CONTROLS) ── */}
        <LiveApiSandbox />

        {/* ── SECTION 5 : FAQ (BANDES PLEINE LARGEUR ALTERNÉES) ── */}
        <section id="faq">
          <div className="flex min-h-[30svh] items-end bg-[#c2410c] px-4 py-12 text-white sm:px-8">
            <div className="mx-auto w-full max-w-6xl">
              <RevealOnScroll index={0}>
                <h2 className="text-[30px] leading-[0.98] text-white lg:text-[42px]">
                  Questions fréquentes
                </h2>
              </RevealOnScroll>
            </div>
          </div>

          {faqEntries.map((item, idx) => {
            const bgClass = idx % 2 === 0 ? "bg-[#ffffff]" : "bg-[#eef0f3]";
            return (
              <div key={item.question} className={`${bgClass} px-4 py-12 sm:px-8 lg:py-14`}>
                <RevealOnScroll
                  index={idx}
                  className="mx-auto grid max-w-6xl grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-10"
                >
                  <h3 className="text-[20px] leading-[1.3] text-[#0a0a0a] lg:col-span-5">
                    {item.question}
                  </h3>
                  <p className="text-base leading-[1.55] text-[#52525b] lg:col-span-7">
                    {item.answer}
                  </p>
                </RevealOnScroll>
              </div>
            );
          })}
        </section>
      </main>

      {/* ── FOOTER (INVERSÉ SOMBRE, COLONNES EN HAUT, WORDMARK PLEINE LARGEUR EN BAS) ── */}
      <footer className="flex min-h-[82svh] flex-col justify-between bg-[#0a0a0a] px-4 pb-6 pt-16 text-white sm:px-8 lg:pt-24">
        <div className="mx-auto w-full max-w-6xl">
          <RevealOnScroll
            index={0}
            className="grid grid-cols-1 items-end gap-8 pb-16 lg:grid-cols-12"
          >
            <div className="lg:col-span-7" data-onboarding-target="visitor-final-cta">
              <h2 className="text-[30px] leading-[1.02] text-white lg:text-[42px]">
                Passez à la preuve QR.
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4 lg:col-span-5 lg:justify-end">
              <Link
                href="/register"
                className="inline-flex h-12 items-center justify-center rounded-[8px] bg-[#c2410c] px-7 text-base font-semibold text-white transition-[background-color,transform] duration-150 hover:bg-[#ea580c] active:scale-[0.98]"
              >
                Créer mon compte entreprise
              </Link>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-2 gap-8 text-base md:grid-cols-4">
            <div>
              <p className="font-semibold text-white">Ofika Delivery</p>
              <ul className="mt-3 space-y-2 text-sm text-[#a1a1aa]">
                <li>Abidjan, Côte d&apos;Ivoire</li>
                <li>Preuve QR et GPS</li>
                <li className="tabular-nums">{formattedPrice} F CFA / course réussie</li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-white">Entreprise</p>
              <ul className="mt-3 space-y-2 text-sm text-[#a1a1aa]">
                <li>
                  <Link href="/register" className="text-white hover:text-[#ea580c]">
                    Créer un compte
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="hover:text-white">
                    Connexion entreprise
                  </Link>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-white">
                    Tarifs transparents
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-white">Terrain</p>
              <ul className="mt-3 space-y-2 text-sm text-[#a1a1aa]">
                <li>
                  <Link href="/courier/login" className="hover:text-white">
                    Espace livreur
                  </Link>
                </li>
                <li>
                  <Link href="/courier/first-access" className="hover:text-white">
                    Premier accès PIN
                  </Link>
                </li>
                <li>
                  <Link href="/admin/login" className="hover:text-white">
                    Back-office
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-semibold text-white">Développeurs</p>
              <ul className="mt-3 space-y-2 text-sm text-[#a1a1aa]">
                <li>
                  <Link href="/api/reference" target="_blank" className="hover:text-white">
                    Documentation Scalar
                  </Link>
                </li>
                <li>
                  <Link href="/espace/documentation" className="hover:text-white">
                    Guide 15 minutes
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/chepa-BuildSphere/liv.ofika"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white"
                  >
                    GitHub Open Source
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-16 w-full max-w-6xl">
          <svg
            viewBox="0 0 1200 175"
            aria-label="Ofika Delivery"
            role="img"
            className="w-full"
          >
            <text
              x="0"
              y="142"
              fontFamily="'Young Serif', Georgia, 'Times New Roman', serif"
              fontSize="148"
              letterSpacing="-4"
              fill="#ffffff"
            >
              Ofika{" "}
              <tspan fill="#ea580c">Delivery</tspan>
            </text>
          </svg>
          <p className="mt-2 text-sm text-[#a1a1aa]">
            Ofika Delivery. Plateforme logistique B2B sécurisée à Abidjan. Photographies éditoriales locales du projet.
          </p>
        </div>
      </footer>
    </div>
  );
}
