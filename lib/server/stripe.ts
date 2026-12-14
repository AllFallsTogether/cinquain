import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Client Stripe minimal (API REST, sans dépendance). */
export const stripeEnabled = () => !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_PRICE_ID;
/** Mode démonstration : active Premium sans paiement (développement, ou BILLING_DEMO=1). */
export const demoBilling = () => !stripeEnabled() && (process.env.NODE_ENV !== "production" || process.env.BILLING_DEMO === "1");

function form(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}[${k}]` : k;
    if (v === undefined || v === null) return [];
    if (typeof v === "object") return form(v as Record<string, unknown>, key);
    return [`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`];
  });
}

export async function stripe<T = any>(path: string, params?: Record<string, unknown>, method = "POST"): Promise<T> {
  // STRIPE_API_BASE : uniquement pour les tests (faux serveur Stripe local). Ne pas définir en production.
  const base = process.env.STRIPE_API_BASE || "https://api.stripe.com";
  const res = await fetch(`${base}/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : form(params ?? {}).join("&"),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Stripe: ${data?.error?.message ?? res.status}`);
  return data as T;
}

/** Vérifie l'en-tête Stripe-Signature (HMAC-SHA256, tolérance 5 min). */
export function verifyStripeSignature(payload: string, header: string | null, secret: string, toleranceSec = 300) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  const sigs = header.split(",").filter((p) => p.startsWith("v1=")).map((p) => p.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(Buffer.from(s), Buffer.from(expected)));
}
