import { appPlatform } from "@/lib/server/appmode";
import { body, fail, handle, json } from "@/lib/server/http";
import { ensurePlayerId } from "@/lib/server/player";
import { demoBilling, stripe, stripeEnabled } from "@/lib/server/stripe";
import { grantPremium } from "@/lib/server/premium";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { SITE_URL } from "@/lib/site";

/**
 * Démarre l'abonnement Premium (Stripe Checkout), ou l'active en mode démonstration.
 * Exige l'accord exprès du joueur : acceptation des CGV et demande d'exécution immédiate
 * (Code de droit économique, art. VI.53, 13° : rétractation), conservé dans les métadonnées de l'abonnement Stripe.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const { t, L } = await getT();
    if ((await appPlatform()) === "android") return fail("app", t("Not available in the Android app.", "Indisponible dans l'application Android."), 403);
    const b = await body(req);
    if (b.consent !== true) return fail("consent", t("Please accept the terms of sale and the immediate start of Premium.", "Merci d'accepter les CGV et le démarrage immédiat de Premium."), 400);
    const pid = await ensurePlayerId();
    if (demoBilling()) {
      await grantPremium(pid, new Date(Date.now() + 30 * 86400_000));
      return json({ ok: true, demo: true });
    }
    if (!stripeEnabled()) return fail("billing", t("Payments are not configured yet.", "Le paiement n'est pas encore configuré."), 503);
    const [acc] = await q<{ email: string }>("select email from accounts where player_id=$1", [pid]);
    if (!acc) return fail("account", t("Create a free account first, so your subscription follows you on every device.", "Créez d'abord un compte gratuit, pour que votre abonnement vous suive sur tous vos appareils."), 401);
    const [p] = await q<{ stripe_customer: string | null }>("select stripe_customer from players where id=$1", [pid]);
    const consentAt = new Date().toISOString();
    const tax = process.env.STRIPE_AUTOMATIC_TAX === "1";
    const session = await stripe("checkout/sessions", {
      mode: "subscription",
      line_items: { 0: { price: process.env.STRIPE_PRICE_ID, quantity: 1 } },
      client_reference_id: pid,
      ...(p?.stripe_customer ? { customer: p.stripe_customer, ...(tax ? { customer_update: { address: "auto" } } : {}) } : { customer_email: acc.email }),
      allow_promotion_codes: "true",
      locale: L,
      ...(tax ? { automatic_tax: { enabled: "true" }, billing_address_collection: "required" } : {}),
      subscription_data: { metadata: { player_id: pid, terms_accepted_at: consentAt, immediate_start_requested_at: consentAt } },
      metadata: { player_id: pid },
      custom_text: { submit: { message: t(
        "Premium starts immediately, as you requested. Renews monthly until cancelled; cancel anytime from the Premium page.",
        "Premium démarre immédiatement, à votre demande. Renouvellement mensuel jusqu'à résiliation, possible à tout moment depuis la page Premium.") } },
      success_url: `${SITE_URL}/premium?status=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE_URL}/premium?status=cancel`,
    });
    return json({ ok: true, url: session.url });
  });
}
