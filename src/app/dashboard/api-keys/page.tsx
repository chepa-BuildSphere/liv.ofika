import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { ApiKeyError, listApiKeys } from "@/lib/api-keys/api-keys";
import { requireUser } from "@/lib/auth/user-session";
import { PageTipBanner } from "@/components/onboarding/page-tip-banner";
import { ApiKeysClient } from "./api-keys-client";

export const metadata: Metadata = { title: "Clés API — Ofika Delivery" };

export default function ApiKeysPage() {
  return (
    <>
      <Link href="/dashboard" className="text-sm text-ink-muted hover:underline">
        ← Accueil
      </Link>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">Clés API</h1>
      <p className="mt-2 mb-6 text-sm text-ink-muted">
        Authentifiez votre site ou boutique via l&apos;en-tête{" "}
        <code className="font-mono text-xs">Authorization: Bearer &lt;clé&gt;</code>.
      </p>
      <PageTipBanner
        tipKey="espace_api_keys"
        title="Démarrer avec l'API Ofika en toute sécurité"
        items={[
          {
            step: "01 · CLÉ TEST",
            label: "Commencez avec une clé ofk_test_ : 0 F facturé, aucun livreur alerté, simulation libre.",
          },
          {
            step: "02 · SAUVEGARDE",
            label: "Copiez la clé complète dès sa création : par sécurité, elle n'est affichée qu'une seule fois.",
          },
          {
            step: "03 · PASSAGE LIVE",
            label: "Quand votre intégration est prête, créez une clé ofk_live_ et configurez vos webhooks HMAC.",
          },
        ]}
      />
      <Suspense fallback={<p className="mt-6 text-sm text-ink-muted">Chargement des clés API…</p>}>
        <ApiKeysContent />
      </Suspense>
    </>
  );
}

async function ApiKeysContent() {
  const user = await requireUser();

  let keys: Awaited<ReturnType<typeof listApiKeys>> | null = null;
  let forbiddenMessage: string | null = null;
  try {
    keys = await listApiKeys(db, user);
  } catch (e) {
    if (e instanceof ApiKeyError && e.code === "FORBIDDEN") {
      forbiddenMessage = e.message;
    } else {
      throw e;
    }
  }

  if (forbiddenMessage !== null) {
    return (
      <p role="alert" className="mt-6 rounded-lg border border-warning/30 bg-warning-soft p-4 text-sm text-warning">
        {forbiddenMessage}
      </p>
    );
  }

  return <ApiKeysClient keys={keys ?? []} />;
}
