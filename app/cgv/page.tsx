import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, PREMIUM_PRICE } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Terms of sale", "Conditions générales de vente"), alternates: { canonical: "/cgv" } };
}
export default async function Page() {
  const { t } = await getT();
  return (
    <div className="col">
      <section className="hero" style={{ paddingBottom: 12 }}><h1>{t("Terms of sale", "Conditions générales de vente")}</h1><p className="lede">{t("Cinquain Premium subscription. Template to be reviewed by the publisher before launch.", "Abonnement Cinquain Premium. Modèle à faire valider par l'éditeur avant la mise en ligne.")}</p></section>
      <div className="prose">
        <h2>1. {t("Service", "Objet")}</h2>
        <p>{t("Cinquain is free. Premium is an optional monthly subscription that removes ads and adds detailed statistics, full history, three bonus games a day, comparative statistics and profile customisation. It gives no advantage on the main leaderboard.", "Cinquain est gratuit. Premium est un abonnement mensuel facultatif qui retire les publicités et ajoute statistiques détaillées, historique complet, trois jeux bonus par jour, statistiques comparatives et personnalisation du profil. Il ne donne aucun avantage au classement principal.")}</p>
        <h2>2. {t("Price", "Prix")}</h2>
        <p>{t(`${PREMIUM_PRICE.en}, all taxes included, billed monthly in advance via Stripe. Any price change is announced at least 30 days ahead and applies only from the next period.`, `${PREMIUM_PRICE.fr} TTC, facturé mensuellement et d'avance via Stripe. Toute évolution de prix est annoncée au moins 30 jours à l'avance et ne s'applique qu'à la période suivante.`)}</p>
        <h2>3. {t("Duration and cancellation", "Durée et résiliation")}</h2>
        <p>{t("The subscription renews every month until cancelled. You can cancel in one click from the", "L'abonnement se renouvelle chaque mois jusqu'à résiliation. Vous pouvez résilier en un clic depuis la page")} <Link href="/premium">Premium</Link> {t("page; Premium stays active until the end of the period already paid. No fee, no justification.", " ; Premium reste actif jusqu'à la fin de la période payée. Sans frais ni justification.")}</p>
        <h2>4. {t("Right of withdrawal", "Droit de rétractation")}</h2>
        <p>{t("Under EU consumer law you have 14 days to withdraw. Because Premium starts immediately, you're asked to agree to immediate performance; if you withdraw within 14 days, write to us and we refund the unused part of the period.", "Conformément au Code de la consommation, vous disposez de 14 jours pour vous rétracter. Premium commençant immédiatement, vous acceptez son exécution immédiate ; en cas de rétractation dans les 14 jours, écrivez-nous et nous remboursons la part non consommée de la période.")}</p>
        <h2>5. {t("Account", "Compte")}</h2>
        <p>{t("A free account (email and password) is required so the subscription follows you on every device.", "Un compte gratuit (e-mail et mot de passe) est nécessaire pour que l'abonnement vous suive sur tous vos appareils.")}</p>
        <h2>6. {t("Contact and disputes", "Contact et litiges")}</h2>
        <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. {t("In case of dispute you may use a consumer mediator free of charge. French law applies.", "En cas de litige, vous pouvez recourir gratuitement à un médiateur de la consommation. Droit français applicable.")}</p>
      </div>
    </div>
  );
}
