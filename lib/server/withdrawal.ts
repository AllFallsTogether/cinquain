import "server-only";
import type { Locale } from "../i18n";
import { randomUUID } from "node:crypto";
import { q } from "./db";
import { applySubscription } from "./billing";
import { sendMail } from "./mail";
import { demoBilling, stripe, stripeEnabled } from "./stripe";
import { CONTACT_EMAIL, LEGAL, SITE_NAME } from "@/lib/site";

/** Délai légal de rétractation (Code de droit économique, art. VI.47). */
export const WITHDRAWAL_DAYS = 14;

export type WithdrawalResult = {
  id: string;
  at: string;
  /** auto = résilié et remboursé tout de suite ; pending = traité à la main par l'éditeur sous 14 jours. */
  status: "auto" | "pending";
  refundCents: number | null;
  currency: string | null;
  mailed: boolean;
};

/** Date de début, fin de période et montant payé de l'abonnement Stripe, quelle que soit la version d'API. */
function period(sub: any) {
  const item = sub.items?.data?.[0] ?? {};
  return {
    start: Number(sub.start_date ?? sub.created ?? 0),
    from: Number(sub.current_period_start ?? item.current_period_start ?? 0),
    to: Number(sub.current_period_end ?? item.current_period_end ?? 0),
  };
}

/** Retrouve le paiement de la dernière facture (payment_intent ou charge, selon la version d'API Stripe). */
async function lastPayment(sub: any): Promise<{ amount: number; currency: string; pi?: string; charge?: string } | null> {
  const invId = typeof sub.latest_invoice === "string" ? sub.latest_invoice : sub.latest_invoice?.id;
  if (!invId) return null;
  // Les versions récentes de l'API listent les paiements dans « payments » ; les anciennes refusent ce champ.
  const path = `invoices/${encodeURIComponent(invId)}`;
  const inv = await stripe(`${path}?expand[]=payments`, undefined, "GET").catch(() => stripe(path, undefined, "GET"));
  const fromList = inv.payments?.data?.find((p: any) => p.status === "paid" || p.payment?.payment_intent)?.payment;
  const pi = (typeof inv.payment_intent === "string" ? inv.payment_intent : inv.payment_intent?.id) || fromList?.payment_intent;
  const charge = (typeof inv.charge === "string" ? inv.charge : inv.charge?.id) || fromList?.charge;
  if (!inv.amount_paid || (!pi && !charge)) return null;
  return { amount: Number(inv.amount_paid), currency: String(inv.currency || "eur"), pi: pi || undefined, charge: charge || undefined };
}

/**
 * Enregistre une rétractation et l'exécute quand c'est possible : abonnement Stripe du joueur souscrit
 * depuis moins de 14 jours → résiliation immédiate et remboursement au prorata de la période non utilisée
 * (CGV, art. 6). Sinon (pas de compte reconnu, délai à vérifier, erreur Stripe), la demande est enregistrée
 * et l'éditeur la traite à la main. Dans tous les cas, un accusé de réception est envoyé par e-mail
 * avec le contenu de la déclaration, la date et l'heure (art. VI.61/2).
 */
export async function recordWithdrawal(input: { playerId: string | null; name: string; email: string; contract: string; L: Locale }): Promise<WithdrawalResult> {
  const id = randomUUID();
  const at = new Date();
  let status: "auto" | "pending" = "pending";
  let refundCents: number | null = null, currency: string | null = null, note: string | null = null;

  const [p] = input.playerId
    ? await q<{ stripe_sub: string | null; premium_until: string | null }>("select stripe_sub, premium_until from players where id=$1", [input.playerId])
    : [];
  try {
    if (p && demoBilling() && p.premium_until && new Date(p.premium_until) > at) {
      await q("update players set premium_until = null where id=$1", [input.playerId]);
      status = "auto"; refundCents = 0; note = "démo : aucun paiement réel";
    } else if (p?.stripe_sub && stripeEnabled()) {
      const sub = await stripe(`subscriptions/${encodeURIComponent(p.stripe_sub)}`, undefined, "GET");
      const { start, from, to } = period(sub);
      const inTime = start > 0 && at.getTime() / 1000 - start <= WITHDRAWAL_DAYS * 86400;
      if (!inTime) note = "souscription de plus de 14 jours : à vérifier";
      else if (sub.status === "canceled") note = "abonnement déjà résilié : remboursement à vérifier";
      else {
        const pay = await lastPayment(sub);
        const cancelled = await stripe(`subscriptions/${encodeURIComponent(sub.id)}`, {}, "DELETE");
        await applySubscription({ ...cancelled, status: "canceled" }, input.playerId);
        if (pay && to > from) {
          const unused = Math.max(0, Math.min(1, (to - at.getTime() / 1000) / (to - from)));
          refundCents = Math.round(pay.amount * unused);
          currency = pay.currency;
          if (refundCents > 0) {
            await stripe("refunds", { ...(pay.pi ? { payment_intent: pay.pi } : { charge: pay.charge }), amount: refundCents, reason: "requested_by_customer", metadata: { withdrawal_id: id } });
          }
          status = "auto";
        } else note = "résilié ; paiement introuvable : remboursement à faire à la main";
      }
    } else if (input.playerId) note = "aucun abonnement Stripe rattaché à ce profil";
    else note = "déclaration sans profil reconnu";
  } catch (e) {
    console.error("[withdrawal]", e);
    note = `erreur automatique, à traiter : ${String((e as Error)?.message ?? e).slice(0, 200)}`;
  }

  await q("insert into withdrawals (id, player_id, name, email, contract, status, refund_cents, note, created_at) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
    [id, input.playerId, input.name, input.email, input.contract, status, refundCents, note, at.toISOString()]);

  const fr = input.L === "fr", nl = input.L === "nl";
  const when = at.toLocaleString(fr ? "fr-BE" : nl ? "nl-BE" : "en-GB", { dateStyle: "full", timeStyle: "long", timeZone: "Europe/Brussels" });
  const money = refundCents != null && currency ? `${(refundCents / 100).toFixed(2).replace(".", fr || nl ? "," : ".")} ${currency.toUpperCase()}` : null;
  const text = nl
    ? `Hallo ${input.name},\n\nWe bevestigen de ontvangst van je herroeping.\n\nInhoud van je verklaring:\n“Ik herroep het volgende contract: ${input.contract}”\nNaam: ${input.name}\nE-mail: ${input.email}\nVerstuurd op: ${when} (Brusselse tijd)\nReferentie: ${id}\n\n`
      + (status === "auto"
        ? `Je abonnement is met onmiddellijke ingang opgezegd.${money ? ` Terugbetaling: ${money}, via je oorspronkelijke betaalmiddel (reken op enkele bankdagen).` : ""}\n`
        : `We verwerken je verzoek, en een eventuele terugbetaling, binnen 14 dagen via je oorspronkelijke betaalmiddel.\n`)
      + `\nVragen: ${CONTACT_EMAIL}.\n\n${LEGAL.publisher || SITE_NAME}`
    : fr
    ? `Bonjour ${input.name},\n\nNous accusons réception de votre rétractation.\n\nContenu de votre déclaration :\n« Je me rétracte du contrat suivant : ${input.contract} »\nNom : ${input.name}\nE-mail : ${input.email}\nEnvoyée le : ${when} (heure de Bruxelles)\nRéférence : ${id}\n\n`
      + (status === "auto"
        ? `Votre abonnement est résilié dès maintenant.${money ? ` Remboursement : ${money}, sur le moyen de paiement utilisé (délai bancaire de quelques jours).` : ""}\n`
        : `Nous traitons votre demande et procédons au remboursement éventuel dans les 14 jours, sur le moyen de paiement utilisé.\n`)
      + `\nPour toute question : ${CONTACT_EMAIL}.\n\n${LEGAL.publisher || SITE_NAME}`
    : `Hello ${input.name},\n\nWe acknowledge receipt of your withdrawal.\n\nYour statement:\n"I withdraw from the following contract: ${input.contract}"\nName: ${input.name}\nEmail: ${input.email}\nSent on: ${when} (Brussels time)\nReference: ${id}\n\n`
      + (status === "auto"
        ? `Your subscription is cancelled with immediate effect.${money ? ` Refund: ${money}, to the original payment method (allow a few banking days).` : ""}\n`
        : `We will process your request and any refund within 14 days, to the original payment method.\n`)
      + `\nQuestions: ${CONTACT_EMAIL}.\n\n${LEGAL.publisher || SITE_NAME}`;
  const mailed = await sendMail(input.email, fr ? `Accusé de réception de votre rétractation — ${SITE_NAME}` : nl ? `Ontvangstbevestiging van je herroeping — ${SITE_NAME}` : `Withdrawal acknowledgement — ${SITE_NAME}`, text);
  // Copie à l'éditeur, pour qu'aucune demande ne passe inaperçue.
  if (process.env.NODE_ENV === "production") await sendMail(CONTACT_EMAIL, `[Rétractation] ${status} — ${id}`, `${text}\n\nStatut : ${status}${note ? `\nNote : ${note}` : ""}`);
  return { id, at: at.toISOString(), status, refundCents, currency, mailed };
}
