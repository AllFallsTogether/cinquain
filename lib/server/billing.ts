import "server-only";
import { q } from "./db";
import { stripe } from "./stripe";

/** Statuts Stripe qui donnent accès à Premium (past_due : Stripe retente le paiement). */
const ACTIVE = ["active", "trialing", "past_due"];

/**
 * Aligne Premium sur l'état d'un abonnement Stripe : actif jusqu'à la fin de la période payée
 * (+ 2 jours de marge pour les retards de renouvellement), sinon terminé.
 */
export async function applySubscription(sub: any, playerId?: string | null) {
  const pid = playerId || sub.metadata?.player_id;
  const end = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
  const active = ACTIVE.includes(sub.status);
  const until = active && end ? new Date(end * 1000 + 2 * 86400_000) : new Date();
  if (pid) await q("update players set stripe_customer=$2, stripe_sub=$3, premium_until=$4 where id=$1", [pid, sub.customer, sub.id, until.toISOString()]);
  else await q("update players set premium_until=$3 where stripe_customer=$1 and stripe_sub=$2", [sub.customer, sub.id, until.toISOString()]);
  return active;
}

/**
 * Au retour de Stripe Checkout : vérifie la session auprès de Stripe et active Premium sans attendre
 * le webhook (qui reste la source de vérité pour les renouvellements et résiliations).
 * Ne fait rien si la session n'appartient pas à ce joueur ou n'est pas payée.
 */
export async function syncCheckoutSession(sessionId: string, playerId: string): Promise<boolean> {
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  try {
    const s = await stripe(`checkout/sessions/${sessionId}`, undefined, "GET");
    if (s.client_reference_id !== playerId || s.status !== "complete" || !s.subscription) return false;
    const sub = await stripe(`subscriptions/${typeof s.subscription === "string" ? s.subscription : s.subscription.id}`, undefined, "GET");
    return await applySubscription(sub, playerId);
  } catch (e) { console.error("[billing] sync", e); return false; }
}
