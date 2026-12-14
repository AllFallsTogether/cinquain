import { q } from "@/lib/server/db";
import { stripe, verifyStripeSignature } from "@/lib/server/stripe";
import { applySubscription } from "@/lib/server/billing";

/**
 * Événements Stripe : la date de fin de Premium suit toujours la période payée.
 * L'abonnement est relu auprès de Stripe à chaque événement : l'ordre d'arrivée des événements
 * (non garanti par Stripe) n'a donc pas d'importance.
 */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Not configured", { status: 503 });
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) return new Response("Bad signature", { status: 400 });
  let event: any;
  try { event = JSON.parse(payload); } catch { return new Response("Bad payload", { status: 400 }); }
  const fresh = await q("insert into billing_events (id) values ($1) on conflict do nothing returning 1", [event.id]);
  if (!fresh.length) return new Response("ok"); // déjà traité

  const obj = event.data?.object ?? {};
  try {
    if (event.type === "checkout.session.completed" && obj.mode === "subscription" && obj.subscription) {
      const sub = await stripe(`subscriptions/${obj.subscription}`, undefined, "GET");
      await applySubscription(sub, obj.client_reference_id);
    } else if (event.type.startsWith("customer.subscription.") && obj.id) {
      const sub = await stripe(`subscriptions/${obj.id}`, undefined, "GET");
      await applySubscription(sub);
    } else if ((event.type === "invoice.paid" || event.type === "invoice.payment_failed") && (obj.subscription || obj.parent?.subscription_details?.subscription)) {
      const sub = await stripe(`subscriptions/${obj.subscription || obj.parent.subscription_details.subscription}`, undefined, "GET");
      await applySubscription(sub);
    }
  } catch (e) {
    console.error("[stripe webhook]", e);
    await q("delete from billing_events where id=$1", [event.id]); // Stripe réessaiera
    return new Response("Error", { status: 500 });
  }
  return new Response("ok");
}
