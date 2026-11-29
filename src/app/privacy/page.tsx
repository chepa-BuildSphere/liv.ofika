import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Ofika Delivery",
  description: "Données personnelles collectées par Ofika Delivery, finalités, conservation et droits des personnes.",
};

// Texte de départ rédigé d'après les données réellement stockées par l'application : à faire relire par un juriste.
export default function ConfidentialitePage() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      updatedAt="29 novembre 2026"
      intro="Cette page explique quelles données Ofika Delivery collecte, pourquoi, combien de temps elles sont gardées et comment exercer vos droits."
    >
      <h2>1. Données collectées</h2>
      <ul>
        <li>
          <strong>Comptes entreprise :</strong> nom de l&apos;entreprise, nom, adresse e-mail et téléphone des membres de
          l&apos;équipe, mot de passe (stocké uniquement sous forme chiffrée).
        </li>
        <li>
          <strong>Livreurs :</strong> nom, numéro de téléphone, code PIN (stocké uniquement sous forme chiffrée) et empreinte de
          l&apos;appareil utilisé pour se connecter.
        </li>
        <li>
          <strong>Clients destinataires :</strong> nom, téléphone, adresse de livraison, description du colis et montant à
          encaisser, saisis par l&apos;entreprise.
        </li>
        <li>
          <strong>Preuve de remise :</strong> position GPS du livreur et, s&apos;il l&apos;autorise, du client au moment du scan,
          heure de chaque étape, adresse IP et type de navigateur.
        </li>
        <li>
          <strong>Sécurité :</strong> journaux de connexion (adresse IP, navigateur, date) et cookies de session.
        </li>
      </ul>

      <h2>2. Pourquoi nous les utilisons</h2>
      <ul>
        <li>Faire fonctionner le service : créer, affecter et suivre les livraisons.</li>
        <li>Prouver la remise d&apos;un colis en cas de contestation.</li>
        <li>Sécuriser les comptes et détecter les fraudes.</li>
        <li>Établir les relevés de facturation.</li>
      </ul>
      <p>Nous ne vendons pas vos données et ne les utilisons pas à des fins publicitaires.</p>

      <h2>3. Qui y a accès</h2>
      <p>
        Chaque entreprise ne voit que ses propres livraisons, livreurs et clients. L&apos;équipe Ofika Delivery peut y accéder pour
        le support, et chaque consultation est enregistrée. Nos prestataires techniques (hébergement de l&apos;application et de la
        base de données) traitent les données pour notre compte uniquement.
      </p>

      <h2>4. Cookies</h2>
      <p>
        Ofika Delivery utilise uniquement des cookies nécessaires au fonctionnement du service, pour garder votre session ouverte.
        Aucun cookie publicitaire ni de mesure d&apos;audience tiers n&apos;est déposé.
      </p>

      <h2>5. Durée de conservation</h2>
      <p>
        Les données sont conservées tant que le compte de l&apos;entreprise est actif, puis pendant la durée nécessaire au respect de
        nos obligations légales et à la gestion d&apos;éventuels litiges sur les livraisons.
      </p>

      <h2>6. Sécurité</h2>
      <p>
        Les échanges sont chiffrés, les mots de passe et codes PIN sont stockés sous forme chiffrée, et le journal des preuves est
        chaîné pour rendre toute modification détectable.
      </p>

      <h2>7. Vos droits</h2>
      <p>
        Conformément à la loi ivoirienne n° 2013-450 du 19 juin 2013 relative à la protection des données à caractère personnel,
        vous pouvez demander l&apos;accès à vos données, leur rectification ou leur suppression, et vous opposer à leur traitement.
        Si vous êtes client destinataire, adressez-vous d&apos;abord à l&apos;entreprise qui vous a livré : c&apos;est elle qui a
        saisi vos informations. Vous pouvez aussi saisir l&apos;autorité de protection des données de Côte d&apos;Ivoire (ARTCI).
      </p>
    </LegalPage>
  );
}
