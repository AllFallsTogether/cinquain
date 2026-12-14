import { ADSENSE_CLIENT } from "@/lib/ads";
/** ads.txt (IAB) : déclare le compte publicitaire autorisé. Vide tant qu'AdSense n'est pas configuré. */
export function GET() {
  const client = ADSENSE_CLIENT.replace(/^ca-/, "");
  const body = client ? `google.com, ${client}, DIRECT, f08c47fec0942fa0\n` : "# Aucun partenaire publicitaire configuré.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
