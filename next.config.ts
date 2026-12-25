import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
const ads = !!process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
/**
 * Politique de sécurité du contenu. Sans publicité, tout vient du site lui-même.
 * Avec AdSense, Google charge des scripts, des cadres et des images depuis de nombreux
 * domaines qui changent sans préavis : on les autorise en HTTPS uniquement (recommandation
 * de Google pour les sites qui n'utilisent pas de nonce). 'unsafe-inline' sert au script
 * de thème (évite le flash clair/sombre) et aux scripts d'hydratation de Next.js.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${ads ? " https:" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${ads ? " https:" : ""}`,
  "font-src 'self' data:",
  `connect-src 'self'${ads ? " https:" : ""}${dev ? " ws:" : ""}`,
  `frame-src ${ads ? "https:" : "'none'"}`,
  "media-src 'self' blob: data:",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // seulement si le site est servi en HTTPS (sinon « npm start » en local casserait)
  ...((process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://") ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "postgres"],
  poweredByHeader: false,
  // pas de fichiers générés automatiquement dans le dépôt
  agentRules: false,
  experimental: { agentUpgrade: false },
  outputFileTracingIncludes: { "/api/og/**": ["./assets/fonts/**"] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
        ],
      },
      // le service worker doit toujours être revérifié (sinon une ancienne version reste active)
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }, { key: "Service-Worker-Allowed", value: "/" }] },
      { source: "/offline.html", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};
export default nextConfig;
