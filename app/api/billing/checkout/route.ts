import { fail, handle, json } from "@/lib/server/http";
import { ensurePlayerId } from "@/lib/server/player";
import { demoBilling, stripe, stripeEnabled } from "@/lib/server/stripe";
import { grantPremium } from "@/lib/server/premium";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { SITE_URL } from "@/lib/site";

/** Démarre l'abonnement Premium (Stripe Checkout), ou l'active en mode démonstration. */
export async function POST() {
  return handle(async () => {
    const { t, L } = await getT();
    const pid = await ensurePlayerId();
    if (demoBilling()) {
      await grantPremium(pid, new Date(Date.now() + 30 * 86400_000));
      return json({ ok: true, demo: true });
    }
    if (!stripeEnabled()) return fail("billing", t("Payments are not configured yet.", "Le paiement n'est pas encore configuré."), 503);
    const [acc] = await q<{ email: string }>("select email from accounts where player_id=$1", [pid]);
    if (!acc) return fail("account", t("Create a free account first, so your subscription follows you on every device.", "Créez d'abord un compte gratuit, pour que votre abonnement vous suive sur tous vos appareils."), 401);
    const [p] = await q<{ stripe_customer: string | null }>("select stripe_customer from players where id=$1", [pid]);
    const session = await stripe("checkout/sessions", {
      mode: "subscription",
      line_items: { 0: { price: process.env.STRIPE_PRICE_ID, quantity: 1 } },
      client_reference_id: pid,
      ...(p?.stripe_customer ? { customer: p.stripe_customer } : { customer_email: acc.email }),
      allow_promotion_codes: "true",
      locale: L,
      subscription_data: { metadata: { player_id: pid } },
      success_url: `${SITE_URL}/premium?status=success`,
      cancel_url: `${SITE_URL}/premium?status=cancel`,
    });
    return json({ ok: true, url: session.url });
  });
}
