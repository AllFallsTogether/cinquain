import { tr } from "@/lib/i18n";
import Link from "next/link";
import { alts } from "@/lib/i18n/seo";
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { readPlayerId } from "@/lib/server/player";
import { premiumUntil } from "@/lib/server/premium";
import { demoBilling, stripeEnabled } from "@/lib/server/stripe";
import { syncCheckoutSession } from "@/lib/server/billing";
import { q } from "@/lib/server/db";
import { formatDateLong } from "@/lib/time";
import { PREMIUM_PRICE } from "@/lib/site";
import { PremiumCta } from "@/components/PremiumCta";
import { appPlatform } from "@/lib/server/appmode";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: "Premium", description: t("Cinquain is free. Premium removes ads and adds detailed stats, full history, bonus challenges and profile customisation.", "Cinquain est gratuit. Premium retire les publicités et ajoute statistiques détaillées, historique complet, défis bonus et personnalisation du profil."), alternates: await alts("/premium") };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; session_id?: string }> }) {
  const { status, session_id } = await searchParams;
  const { t, L } = await getT();
  const pid = await readPlayerId();
  // Retour de Stripe : active tout de suite, sans attendre le webhook.
  if (status === "success" && session_id && pid && stripeEnabled()) await syncCheckoutSession(session_id, pid);
  const until = await premiumUntil(pid);
  // Appli Google Play : aucun achat ni prix hors Google Play Billing (lib/app-mode.ts)
  const inApp = (await appPlatform()) === "android";
  const premium = !!until && until > new Date();
  const hasAccount = pid ? (await q("select 1 from accounts where player_id=$1", [pid])).length > 0 : false;
  const demo = demoBilling();
  const free = [t("All daily games", "Tous les jeux quotidiens"), t("Results and scores", "Résultats et scores"), t("Overall leaderboard", "Classement général"), t("Last 7 days of archives", "Archives des 7 derniers jours"), t("Discreet ads", "Publicités discrètes")];
  const pro = [t("No ads", "Suppression des publicités"), t("Detailed statistics", "Statistiques détaillées"), t("Full archive and history", "Archives et historique complets"), t("Extra challenges — 3 bonus games a day", "Défis supplémentaires — 3 jeux bonus par jour"), t("Comparative statistics", "Statistiques comparatives"), t("Profile customisation", "Personnalisation du profil")];
  const faqAll: [string, string][] = [
    [t("Is Cinquain still free?", "Cinquain reste-t-il gratuit ?"), t("Yes. The five daily games, scores, streaks and the leaderboard are free and always will be. Premium is optional.", "Oui. Les cinq jeux du jour, les scores, les séries et le classement sont gratuits et le resteront. Premium est facultatif.")],
    [t("Does Premium give an advantage in the ranking?", "Premium donne-t-il un avantage au classement ?"), t("No. Bonus games don't count towards the main leaderboard: everyone competes on the same five games.", "Non. Les jeux bonus ne comptent pas au classement principal : tout le monde concourt sur les cinq mêmes jeux.")],
    [t("How do I cancel?", "Comment résilier ?"), t("In one click from this page (“Cancel or manage my subscription”). You keep Premium until the end of the paid period. No questions asked.", "En un clic depuis cette page (« Résilier ou gérer mon abonnement »). Vous gardez Premium jusqu'à la fin de la période payée. Sans justification.")],
    [t("Why do I need an account?", "Pourquoi un compte ?"), t("So your subscription follows you on every device, and so we can send your receipts. Only an email and password are required.", "Pour que l'abonnement vous suive sur tous vos appareils et pour vos reçus. Seuls un e-mail et un mot de passe sont demandés.")],
    [t("Is payment secure?", "Le paiement est-il sécurisé ?"), t("Payments are handled by Stripe. Cinquain never sees or stores your card number.", "Les paiements sont traités par Stripe. Cinquain ne voit ni ne stocke jamais votre numéro de carte.")],
  ];
  // dans l'appli : pas de questions sur l'achat ou la résiliation hors Google Play
  const faq = inApp ? faqAll.slice(0, 2) : faqAll;
  return (
    <div className="wrap">
      <section className="hero center" style={{ paddingBottom: 26 }}>
        <span className="eyebrow">Premium</span>
        <h1>{t("Free to play.", "Gratuit pour jouer.")} <span className="accent">{t("Premium to go further.", "Premium pour aller plus loin.")}</span></h1>
        <p className="lede" style={{ margin: "12px auto 0" }}>{t("Support an independent, ad-light daily game — and get more out of every edition.", "Soutenez un jeu quotidien indépendant et sobre en publicité — et profitez davantage de chaque édition.")}</p>
      </section>

      {status === "success" && premium && <div className="unlock" style={{ marginBottom: 18 }}><span className="big-ico">✦</span><div><b>{t("Thank you! Premium is active.", "Merci ! Premium est actif.")}</b><div className="small">{t("Stripe emails you a receipt for each payment.", "Stripe vous envoie un reçu par e-mail à chaque paiement.")}</div></div></div>}
      {status === "success" && !premium && <div className="unlock" style={{ marginBottom: 18 }}><span className="big-ico">✦</span><div><b>{t("Thank you! Your Premium is being activated.", "Merci ! Votre Premium est en cours d'activation.")}</b><div className="small">{t("It can take a few seconds. Refresh if needed.", "Cela peut prendre quelques secondes. Actualisez si besoin.")}</div></div></div>}
      {status === "cancel" && <div className="warn" style={{ marginBottom: 18 }}>{t("Payment cancelled — nothing was charged.", "Paiement annulé — rien n'a été prélevé.")}</div>}

      <div className="plans">
        <section className="card plan">
          <div className="eyebrow">Free</div>
          <div className="price">{tr(L, "€0", "0 €")}</div>
          <ul className="feature-list">{free.map((f) => <li key={f}>{f}</li>)}</ul>
          {!premium && <span className="chip" style={{ justifySelf: "start" }}>{t("Your current plan", "Votre formule actuelle")}</span>}
        </section>
        <section className="card plan premium">
          <span className="ribbon">{t("Optional", "Optionnel")}</span>
          <div className="eyebrow" style={{ color: "var(--gold-on-ink)" }}>Premium ✦</div>
          {!inApp && <div className="price">{tr(L, "€2.99", "2,99 €")} <small>/ {t("month", "mois")}</small></div>}
          <ul className="feature-list">{pro.map((f) => <li key={f}>{f}</li>)}</ul>
          {premium && until && <p className="small"><b>{t("Active", "Actif")}</b> — {t("until", "jusqu'au")} {formatDateLong(until.toISOString().slice(0, 10), L)}</p>}
          {inApp ? (
            <p className="small" data-testid="premium-app-note">{premium
              ? t("Your subscription is managed where you took it out.", "Votre abonnement se gère là où vous l'avez souscrit.")
              : t("Premium can't be purchased in the Android app yet. If you already have it, sign in to your account: your benefits apply here too.", "Premium ne peut pas encore être souscrit dans l'application Android. Si vous l'avez déjà, connectez-vous à votre compte : vos avantages s'appliquent ici aussi.")}
            </p>
          ) : <>
            <PremiumCta premium={premium} demo={demo} hasAccount={hasAccount} />
            {premium && <p className="small"><Link href="/retractation" data-testid="withdraw-link">{t("Withdraw from contract here", "Se rétracter du contrat ici")}</Link> <span className="muted">{t("(within 14 days of subscribing, refunded)", "(dans les 14 jours suivant la souscription, avec remboursement)")}</span></p>}
            <p className="tiny muted">{t(`${PREMIUM_PRICE.en}, VAT included. Cancel anytime.`, `${PREMIUM_PRICE.fr} TTC. Résiliable à tout moment.`)} <Link href="/cgv" style={{ color: "inherit" }}>{t("Terms of sale", "CGV")}</Link></p>
          </>}
        </section>
      </div>

      <section style={{ marginTop: 44 }}>
        <h2>{t("Questions", "Questions")}</h2>
        <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
          {faq.map(([qq, a]) => <details key={qq} className="card pad"><summary style={{ fontWeight: 800, cursor: "pointer" }}>{qq}</summary><p className="small" style={{ marginTop: 8 }}>{a}</p></details>)}
        </div>
      </section>
    </div>
  );
}
