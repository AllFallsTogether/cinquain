import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { CONTACT_EMAIL, FREE_ARCHIVE_DAYS, LEGAL, PREMIUM_PRICE } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { Fill, LegalPage } from "@/components/Legal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Terms of sale", "Conditions générales de vente"), alternates: await alts("/cgv") };
}

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  const seller = <><Fill fr={fr} v={LEGAL.publisher} label={fr ? "Nom ou raison sociale" : "Name or company"} />, <Fill fr={fr} v={LEGAL.address} label={fr ? "Adresse" : "Address"} />, {fr ? "numéro d'entreprise " : "enterprise number "}<Fill fr={fr} v={LEGAL.enterprise} label={fr ? "Numéro BCE" : "CBE number"} />{LEGAL.vat && <>, {fr ? "TVA " : "VAT "}{LEGAL.vat}</>}</>;
  const vat = LEGAL.vat ? (fr ? `TVA incluse (n° ${LEGAL.vat})` : `VAT included (no. ${LEGAL.vat})`) : (fr ? "régime particulier de franchise des petites entreprises, TVA non applicable" : "special small-business exemption scheme, no VAT charged");
  const mediator = <>{LEGAL.mediator}{LEGAL.mediatorUrl && <> — <a href={LEGAL.mediatorUrl} rel="noopener">{LEGAL.mediatorUrl.replace(/^https?:\/\//, "")}</a></>}</>;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Conditions générales de vente" : "Terms of sale"}
      lede={fr ? "Abonnement Cinquain Premium. Sans engagement, résiliable en deux clics." : "Cinquain Premium subscription. No commitment, cancel in two clicks."}>
      {fr ? (<>
        <h2>1. Vendeur</h2>
        <p>{seller}. Contact : {mail}{LEGAL.phone && <>, {LEGAL.phone}</>}. Les présentes s'appliquent à toute souscription de Cinquain Premium par un consommateur.</p>
        <h2>2. Offre</h2>
        <p>Cinquain est gratuit. Premium est un abonnement mensuel facultatif à un contenu numérique qui comprend : la suppression des publicités, l'archive complète des éditions passées (les {FREE_ARCHIVE_DAYS} derniers jours restent gratuits), trois jeux bonus par jour, les statistiques détaillées et comparatives, l'historique complet et des options de personnalisation du profil. Premium ne donne aucun avantage au classement principal. Les caractéristiques essentielles sont décrites sur la page <Link href="/premium">Premium</Link> avant toute commande.</p>
        <h2>3. Prix</h2>
        <p>{PREMIUM_PRICE.fr} TTC ({vat}), payable mensuellement et d'avance. Le prix applicable est celui affiché au moment de la commande. Toute évolution est annoncée par e-mail au moins 30 jours à l'avance et ne s'applique qu'à la période suivante ; vous pouvez résilier avant son entrée en vigueur.</p>
        <h2>4. Commande et paiement</h2>
        <p>La commande nécessite un compte gratuit. Vous cochez la case d'acceptation des présentes et de démarrage immédiat, puis payez sur la page sécurisée de notre prestataire Stripe Payments Europe Ltd (carte bancaire et moyens proposés par Stripe). Cinquain n'a jamais accès à vos données bancaires. Le contrat est conclu à la confirmation du paiement ; un reçu vous est adressé par e-mail par Stripe. En cas d'échec de paiement d'une échéance, l'accès reste ouvert quelques jours le temps d'une nouvelle tentative, puis Premium est suspendu sans frais.</p>
        <h2>5. Durée, renouvellement et résiliation</h2>
        <p>L'abonnement est conclu pour un mois et se renouvelle tacitement chaque mois. Vous pouvez le résilier à tout moment, sans frais ni justification, depuis la page <Link href="/premium">Premium</Link> → « Résilier ou gérer mon abonnement », ou en nous écrivant. La résiliation prend effet à la fin de la période en cours, déjà payée ; aucune nouvelle échéance n'est prélevée. Supprimer votre profil résilie immédiatement l'abonnement.</p>
        <h2>6. Droit de rétractation</h2>
        <p>Vous disposez de 14 jours à compter de la souscription pour vous rétracter, sans motif (Code de droit économique, art. VI.47). Premium étant un contenu numérique fourni immédiatement, vous demandez expressément, en cochant la case prévue, que l'exécution commence avant la fin de ce délai. La loi permettrait d'exclure la rétractation si vous y renonciez expressément (art. VI.53, 13°) ; nous ne vous le demandons pas : si vous vous rétractez dans les 14 jours, nous vous remboursons le montant payé au prorata de la période non utilisée, dans les 14 jours suivant votre demande, par le moyen de paiement initial.</p>
        <p>Le plus simple : la fonction <Link href="/retractation"><b>Se rétracter du contrat ici</b></Link>, disponible en permanence (art. VI.61/2). Vous indiquez votre nom, le contrat et l'adresse e-mail où recevoir l'accusé de réception, puis vous confirmez. Vous pouvez aussi envoyer une déclaration dénuée d'ambiguïté à {mail}, par exemple à l'aide du modèle ci-dessous.</p>
        <div className="panel" style={{ padding: "14px 18px", marginTop: 10 }}>
          <p className="small"><b>Formulaire de rétractation</b> (à compléter et renvoyer uniquement si vous souhaitez vous rétracter)</p>
          <p className="small">À l'attention de {LEGAL.publisher || "[éditeur]"}, {LEGAL.address || "[adresse]"}, {CONTACT_EMAIL} :<br />
          Je vous notifie par la présente ma rétractation du contrat portant sur l'abonnement Cinquain Premium.<br />
          Souscrit le : …………… · Nom : …………… · Adresse e-mail du compte : ……………<br />
          Date : …………… · Signature (uniquement en cas d'envoi sur papier)</p>
        </div>
        <h2>7. Garantie légale de conformité</h2>
        <p>Vous bénéficiez de la garantie légale de conformité des contenus et services numériques (Code civil, art. 1701/1 et suivants) pendant toute la durée de l'abonnement. En cas de défaut, écrivez-nous : nous mettons le contenu en conformité ou, à défaut, réduisons le prix ou mettons fin au contrat avec remboursement. Nous n'imposons aucune exigence technique autre qu'un navigateur récent.</p>
        <h2>8. Données personnelles</h2>
        <p>Les données nécessaires à l'abonnement sont traitées selon la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
        <h2>9. Réclamations et médiation</h2>
        <p>Pour toute réclamation, écrivez d'abord à {mail} ; nous répondons sous 7 jours ouvrés. Si le différend persiste, vous pouvez saisir gratuitement le {mediator} (Code de droit économique, livre XVI), qui traite la demande ou la transmet à l'entité de règlement extrajudiciaire compétente. Nous coopérons à toute médiation. Si vous résidez dans un autre pays de l'Union, l'organisme de médiation de votre pays ou le Centre européen des consommateurs peut aussi vous aider (eccbelgium.be).</p>
        <h2>10. Droit applicable</h2>
        <p>Les présentes sont soumises au droit belge, sans vous priver de la protection des règles impératives de votre pays de résidence. À défaut d'accord amiable, le litige peut être porté devant la juridiction compétente ; en tant que consommateur, vous pouvez toujours agir devant le tribunal de votre domicile.</p>
      </>) : (<>
        <h2>1. Seller</h2>
        <p>{seller}. Contact: {mail}{LEGAL.phone && <>, {LEGAL.phone}</>}. These terms apply to every Cinquain Premium subscription taken out by a consumer.</p>
        <h2>2. Offer</h2>
        <p>Cinquain is free. Premium is an optional monthly subscription to digital content that includes: no ads, the full archive of past editions (the last {FREE_ARCHIVE_DAYS} days stay free), three bonus games a day, detailed and comparative statistics, full history and profile customisation. Premium gives no advantage on the main leaderboard. Its main features are described on the <Link href="/premium">Premium</Link> page before you order.</p>
        <h2>3. Price</h2>
        <p>{PREMIUM_PRICE.en} all taxes included ({vat}), billed monthly in advance. The price is the one shown when you order. Any change is emailed at least 30 days ahead and applies only from the following period; you may cancel before it takes effect.</p>
        <h2>4. Order and payment</h2>
        <p>Ordering requires a free account. You tick the box accepting these terms and the immediate start, then pay on the secure page of our provider Stripe Payments Europe Ltd. Cinquain never sees your card details. The contract is formed when payment is confirmed; Stripe emails you a receipt. If a renewal payment fails, access stays open for a few days while it is retried, then Premium is paused at no cost.</p>
        <h2>5. Term, renewal and cancellation</h2>
        <p>The subscription lasts one month and renews automatically each month. Cancel at any time, free and without giving a reason, from the <Link href="/premium">Premium</Link> page → “Cancel or manage my subscription”, or by writing to us. Cancellation takes effect at the end of the current, already paid period; no further payment is taken. Deleting your profile cancels the subscription immediately.</p>
        <h2>6. Right of withdrawal</h2>
        <p>You have 14 days from subscribing to withdraw without giving a reason. Because Premium is digital content provided immediately, you expressly ask, by ticking the box, for it to start before that period ends. The law would let us exclude withdrawal if you expressly waived it; we don't ask you to: if you withdraw within 14 days we refund the amount paid pro rata to the unused period, within 14 days of your request, using the original payment method.</p>
        <p>The easiest way: the <Link href="/retractation"><b>Withdraw from contract here</b></Link> function, always available. You give your name, the contract and the email address for the acknowledgement of receipt, then confirm. You can also send a clear statement to {mail}, for example using this model.</p>
        <div className="panel" style={{ padding: "14px 18px", marginTop: 10 }}>
          <p className="small"><b>Model withdrawal form</b> (complete and return only if you wish to withdraw)</p>
          <p className="small">To {LEGAL.publisher || "[publisher]"}, {LEGAL.address || "[address]"}, {CONTACT_EMAIL}:<br />
          I hereby give notice that I withdraw from my contract for the Cinquain Premium subscription.<br />
          Subscribed on: …………… · Name: …………… · Account email: ……………<br />
          Date: …………… · Signature (only if sent on paper)</p>
        </div>
        <h2>7. Legal guarantee of conformity</h2>
        <p>You benefit from the legal guarantee of conformity for digital content and services for the whole subscription. If something is wrong, write to us: we will fix it or, failing that, reduce the price or end the contract with a refund. The only technical requirement is a recent browser.</p>
        <h2>8. Personal data</h2>
        <p>Data needed for the subscription is handled as described in the <Link href="/confidentialite">privacy policy</Link>.</p>
        <h2>9. Complaints and mediation</h2>
        <p>Write first to {mail}; we answer within 7 working days. If the dispute continues, you can refer it free of charge to the Belgian consumer mediation service ({mediator}), which handles it or forwards it to the competent out-of-court body. We cooperate with any mediation. If you live elsewhere in the EU, your national body or the European Consumer Centre can also help (eccbelgium.be).</p>
        <h2>10. Governing law</h2>
        <p>These terms are governed by Belgian law, without depriving you of the mandatory protections of your country of residence. Failing an amicable settlement, the dispute may be brought before the competent court; as a consumer you can always sue in the courts of your home.</p>
      </>)}
    </LegalPage>
  );
}
