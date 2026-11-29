import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/legal-page";

export const metadata: Metadata = {
  title: "Conditions d'utilisation — Ofika Delivery",
  description: "Règles d'utilisation de la plateforme Ofika Delivery par les entreprises et leurs livreurs.",
};

// Texte de départ rédigé d'après le fonctionnement réel de l'application : à faire relire par un juriste.
export default function ConditionsPage() {
  return (
    <LegalPage
      title="Conditions d'utilisation"
      updatedAt="29 novembre 2026"
      intro="Ces conditions encadrent l'utilisation d'Ofika Delivery, la plateforme de gestion des livraisons avec preuve de remise, par les entreprises clientes, leurs équipes et leurs livreurs."
    >
      <h2>1. Le service</h2>
      <p>
        Ofika Delivery permet à une entreprise d&apos;enregistrer ses livraisons, de les confier à ses livreurs et de prouver chaque
        remise au client par un QR code, un code à 4 chiffres dicté par le client et la position GPS du livreur. Le service est
        accessible depuis un navigateur, sans application à installer, ainsi que par une API.
      </p>

      <h2>2. Compte entreprise</h2>
      <p>
        La personne qui crée le compte déclare être autorisée à engager l&apos;entreprise. Elle devient administrateur du compte et
        reste responsable des accès qu&apos;elle donne à son équipe et à ses livreurs. Les identifiants, codes PIN et clés d&apos;API
        sont personnels et doivent rester confidentiels.
      </p>

      <h2>3. Tarif et facturation</h2>
      <p>
        Le service est facturé à l&apos;usage : seules les livraisons remises au client sont facturées, au tarif en vigueur affiché sur
        le site au moment de la livraison. Il n&apos;y a ni abonnement ni engagement de durée. Les livraisons échouées, refusées ou
        retournées au magasin ne sont pas facturées, de même que les livraisons créées avec une clé d&apos;API de test. Un relevé
        mensuel est disponible dans l&apos;espace entreprise.
      </p>

      <h2>4. Obligations de l&apos;entreprise</h2>
      <ul>
        <li>Saisir des informations de livraison exactes et obtenues légalement auprès de ses clients.</li>
        <li>Informer ses clients et ses livreurs de l&apos;utilisation d&apos;Ofika Delivery et des données collectées lors de la remise.</li>
        <li>Ne pas utiliser le service pour transporter des biens interdits ni à des fins frauduleuses.</li>
      </ul>

      <h2>5. Preuve de livraison</h2>
      <p>
        Les éléments enregistrés lors de la remise (horodatage, position GPS, validation du code client) sont conservés dans un
        journal chaîné destiné à servir de preuve en cas de contestation. Ofika Delivery met en œuvre les moyens raisonnables pour
        assurer leur intégrité, sans garantir l&apos;absence totale d&apos;erreur de positionnement liée au téléphone ou au réseau.
      </p>

      <h2>6. Disponibilité</h2>
      <p>
        Nous faisons de notre mieux pour que le service soit disponible en continu. Des interruptions peuvent survenir pour
        maintenance ou en cas de panne d&apos;un fournisseur (hébergement, réseau mobile).
      </p>

      <h2>7. Suspension et résiliation</h2>
      <p>
        L&apos;entreprise peut cesser d&apos;utiliser le service à tout moment. Ofika Delivery peut suspendre un compte en cas
        d&apos;impayé, de fraude ou de non-respect des présentes conditions.
      </p>

      <h2>8. Données personnelles</h2>
      <p>
        Le traitement des données personnelles est décrit dans la{" "}
        <Link href="/privacy">politique de confidentialité</Link>.
      </p>

      <h2>9. Droit applicable</h2>
      <p>Ces conditions sont soumises au droit ivoirien.</p>
    </LegalPage>
  );
}
