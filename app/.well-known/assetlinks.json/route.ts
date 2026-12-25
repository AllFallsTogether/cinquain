/**
 * Digital Asset Links : prouve à Android que l'appli Google Play (Trusted Web Activity) et le site
 * appartiennent au même éditeur. Sans ce fichier, l'appli affiche une barre d'adresse Chrome.
 * ANDROID_PACKAGE : identifiant de l'appli (par défaut app.cinquain.twa).
 * ANDROID_CERT_SHA256 : empreinte(s) SHA-256 du certificat de signature, séparées par des virgules.
 *   Avec la signature des applis par Google Play, mettre l'empreinte de la clé « de signature de l'application »
 *   (Play Console → Intégrité de l'application) ET celle de la clé d'importation pour les tests locaux.
 */
export const dynamic = "force-dynamic";

export function GET() {
  const pkg = process.env.ANDROID_PACKAGE || "app.cinquain.twa";
  const prints = (process.env.ANDROID_CERT_SHA256 || "").split(",").map((s) => s.trim().toUpperCase()).filter((s) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(s));
  if (!prints.length) return new Response("[]", { status: 404, headers: { "Content-Type": "application/json" } });
  const body = [{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: pkg, sha256_cert_fingerprints: prints } }];
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
