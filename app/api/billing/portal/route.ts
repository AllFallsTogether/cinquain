import { appPlatform } from "@/lib/server/appmode";
import { fail, handle, json } from "@/lib/server/http";
import { readPlayerId } from "@/lib/server/player";
import { demoBilling, stripe, stripeEnabled } from "@/lib/server/stripe";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { SITE_URL } from "@/lib/site";

/** Gestion de l'abonnement (moyen de paiement, factures, résiliation en un clic). */
export async function POST() {
  return handle(async () => {
    const { t, L } = await getT();
    if ((await appPlatform()) === "android") return fail("app", t("Not available in the Android app.", "Indisponible dans l'application Android."), 403);
    const pid = await readPlayerId();
    if (!pid) return fail("auth", "Unknown player.", 401);
    if (demoBilling()) {
      await q("update players set premium_until = null where id=$1", [pid]);
      return json({ ok: true, demo: true, cancelled: true });
    }
    const [p] = await q<{ stripe_customer: string | null }>("select stripe_customer from players where id=$1", [pid]);
    if (!stripeEnabled() || !p?.stripe_customer) return fail("billing", t("No subscription found.", "Aucun abonnement trouvé."), 404);
    const s = await stripe("billing_portal/sessions", { customer: p.stripe_customer, return_url: `${SITE_URL}/premium`, locale: L });
    return json({ ok: true, url: s.url });
  });
}
