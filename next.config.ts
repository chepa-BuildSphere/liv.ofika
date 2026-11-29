import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Seule l'URL Realtime est exposée au navigateur, jamais NEON_REALTIME_SECRET.
  env: {
    NEXT_PUBLIC_NEON_REALTIME_URL: process.env.NEON_REALTIME_URL ?? "",
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=()" },
        ],
      },
    ];
  },
  // Toutes les adresses sont en anglais. Les anciennes adresses françaises
  // redirigent définitivement vers les nouvelles (liens déjà envoyés, favoris).
  async redirects() {
    const dashboard: [string, string][] = [
      ["livraisons", "deliveries"],
      ["livreurs", "couriers"],
      ["retours", "returns"],
      ["equipe", "team"],
      ["facturation", "billing"],
      ["encaissements", "collections"],
      ["litiges", "disputes"],
      ["cles-api", "api-keys"],
      ["parametres", "settings"],
    ];
    return [
      { source: "/inscription", destination: "/register", permanent: true },
      { source: "/connexion", destination: "/login", permanent: true },
      { source: "/activer/:token", destination: "/activate/:token", permanent: true },
      { source: "/livreur", destination: "/courier", permanent: true },
      { source: "/livreur/connexion", destination: "/courier/login", permanent: true },
      { source: "/livreur/premier-acces", destination: "/courier/first-access", permanent: true },
      { source: "/livreur/pin", destination: "/courier/pin", permanent: true },
      { source: "/admin/facturation", destination: "/admin/billing", permanent: true },
      { source: "/conditions", destination: "/terms", permanent: true },
      { source: "/confidentialite", destination: "/privacy", permanent: true },
      { source: "/espace/livraisons/:id/bordereau.pdf", destination: "/dashboard/deliveries/:id/label.pdf", permanent: true },
      { source: "/espace/livraisons/:id/preuve.pdf", destination: "/dashboard/deliveries/:id/proof.pdf", permanent: true },
      { source: "/dashboard/livraisons/:id/bordereau.pdf", destination: "/dashboard/deliveries/:id/label.pdf", permanent: true },
      { source: "/dashboard/livraisons/:id/preuve.pdf", destination: "/dashboard/deliveries/:id/proof.pdf", permanent: true },
      ...dashboard.flatMap(([fr, en]) => [
        { source: `/espace/${fr}/:path*`, destination: `/dashboard/${en}/:path*`, permanent: true },
        { source: `/dashboard/${fr}/:path*`, destination: `/dashboard/${en}/:path*`, permanent: true },
      ]),
      { source: "/espace", destination: "/dashboard", permanent: true },
      { source: "/espace/:path*", destination: "/dashboard/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
