import type { Metadata } from "next";
import Link from "next/link";
import { getT } from "@/lib/i18n/server";
import { readPlayerId } from "@/lib/server/player";
import { q } from "@/lib/server/db";
import { stripe, stripeEnabled } from "@/lib/server/stripe";
import { WITHDRAWAL_DAYS } from "@/lib/server/withdrawal";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { formatDateLong } from "@/lib/time";
import { LegalPage } from "@/components/Legal";
import { WithdrawalForm } from "@/components/WithdrawalForm";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Withdraw from the contract", "Se rétracter du contrat"), robots: { index: false, follow: true } };
}

/** Fonction de rétractation en ligne (Code de droit économique, art. VI.61/2), accessible sans connexion. */
export default async function Page() {
  const { t, L } = await getT();
  const fr = L === "fr", nl = L === "nl";
  const pid = await readPlayerId();
  const [acc] = pid ? await q<{ email: string }>("select email from accounts where player_id=$1", [pid]) : [];
  const [p] = pid ? await q<{ stripe_sub: string | null; nickname: string | null }>("select stripe_sub, nickname from players where id=$1", [pid]) : [];
  let since: string | null = null;
  if (p?.stripe_sub && stripeEnabled()) {
    try { const sub = await stripe(`subscriptions/${encodeURIComponent(p.stripe_sub)}`, undefined, "GET"); if (sub.start_date) since = new Date(sub.start_date * 1000).toISOString().slice(0, 10); } catch { /* formulaire quand même */ }
  }
  const contract = since
    ? t(`Cinquain Premium subscription taken out on ${formatDateLong(since, L)}`, `Abonnement Cinquain Premium souscrit le ${formatDateLong(since, L)}`)
    : t("Cinquain Premium subscription", "Abonnement Cinquain Premium");
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage fr={fr} translated updated={formatDateLong(LEGAL.termsVersion, L)} title={t("Withdraw from the contract", "Se rétracter du contrat")}
      lede={t(`You have ${WITHDRAWAL_DAYS} days from subscribing to Premium to withdraw, without giving a reason.`, `Vous disposez de ${WITHDRAWAL_DAYS} jours à compter de la souscription à Premium pour vous rétracter, sans motif.`)}>
      <p>{nl
        ? <>Vul je verklaring in en bevestig ze. Gaat ze over het abonnement van dit profiel, dan wordt het <b>meteen opgezegd</b> en krijg je het bedrag van de ongebruikte periode <b>automatisch terugbetaald</b>. Anders verwerken we ze binnen 14 dagen. Je krijgt in elk geval een ontvangstbevestiging per e-mail, met de inhoud en de datum van je verklaring.</>
        : fr
        ? <>Remplissez puis confirmez votre déclaration. Si elle concerne l'abonnement de ce profil, il est <b>résilié immédiatement</b> et le montant de la période non utilisée vous est <b>remboursé automatiquement</b>. Sinon, nous la traitons sous 14 jours. Dans tous les cas, vous recevez un accusé de réception par e-mail, avec le contenu de votre déclaration et sa date.</>
        : <>Fill in and confirm your statement. If it concerns this profile's subscription, it is <b>cancelled immediately</b> and the unused part of the period is <b>refunded automatically</b>. Otherwise we process it within 14 days. Either way you get an acknowledgement by email with the content and date of your statement.</>}</p>
      <WithdrawalForm name={p?.nickname ?? ""} email={acc?.email ?? ""} contract={contract} />
      <p className="small muted" style={{ marginTop: 16 }}>{nl
        ? <>Je kunt ook het modelformulier in de <Link href="/cgv">verkoopvoorwaarden</Link> gebruiken en het mailen naar {mail}. Wil je alleen de verlenging stoppen, zonder terugbetaling? <Link href="/premium">Zeg op via de Premium-pagina</Link>.</>
        : fr
        ? <>Vous pouvez aussi utiliser le formulaire type des <Link href="/cgv">CGV</Link> et l'envoyer à {mail}. Vous souhaitez seulement arrêter le renouvellement, sans remboursement ? <Link href="/premium">Résiliez depuis la page Premium</Link>.</>
        : <>You can also use the model form in the <Link href="/cgv">terms of sale</Link> and email it to {mail}. Only want to stop the renewal, without a refund? <Link href="/premium">Cancel from the Premium page</Link>.</>}</p>
    </LegalPage>
  );
}
