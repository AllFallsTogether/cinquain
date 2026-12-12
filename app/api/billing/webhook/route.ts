import { q } from "@/lib/server/db";
import { stripe, verifyStripeSignature } from "@/lib/server/stripe";

/** Événements Stripe : la date de fin de Premium suit toujours la période payée. */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Not configured", { status: 503 });
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(payload);
  const fresh = await q("insert into billing_events (id) values ($1) on conflict do nothing returning 1", [event.id]);
  if (!fresh.length) return new Response("ok"); // déjà traité

  const obj = event.data?.object ?? {};
  const setFromSubscription = async (sub: any, playerId?: string | null) => {
    const pid = playerId || sub.metadata?.player_id;
    const end = sub.current_period_end ?? sub.items?.data?.[0]?.current_period_end;
    const active = ["active", "trialing", "past_due"].includes(sub.status);
    const until = active && end ? new Date(end * 1000 + 2 * 86400_000) : new Date();
    if (pid) await q("update players set stripe_customer=$2, stripe_sub=$3, premium_until=$4 where id=$1", [pid, sub.customer, sub.id, until.toISOString()]);
    else await q("update players set premium_until=$3 where stripe_customer=$1 and stripe_sub=$2", [sub.customer, sub.id, until.toISOString()]);
  };
  try {
    if (event.type === "checkout.session.completed" && obj.mode === "subscription" && obj.subscription) {
      const sub = await stripe(`subscriptions/${obj.subscription}`, undefined, "GET");
      await setFromSubscription(sub, obj.client_reference_id);
    } else if (event.type.startsWith("customer.subscription.")) {
      await setFromSubscription(obj);
    }
  } catch (e) {
    console.error("[stripe webhook]", e);
    await q("delete from billing_events where id=$1", [event.id]); // Stripe réessaiera
    return new Response("Error", { status: 500 });
  }
  return new Response("ok");
}
