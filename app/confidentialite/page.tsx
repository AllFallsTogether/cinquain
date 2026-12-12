import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Privacy policy", "Politique de confidentialité"), alternates: { canonical: "/confidentialite" } };
}
export default async function Page() {
  const { t } = await getT();
  const ads = !!process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  return (
    <div className="col">
      <section className="hero" style={{ paddingBottom: 12 }}><h1>{t("Privacy", "Confidentialité")}</h1><p className="lede">{t("Short version: we collect what the game needs to work, nothing more.", "Version courte : nous collectons le strict nécessaire au fonctionnement du jeu.")}</p></section>
      <div className="prose">
        <h2>{t("What we store", "Ce que nous enregistrons")}</h2>
        <ul>
          <li><b>{t("A random identifier", "Un identifiant aléatoire")}</b> {t("in a technical cookie (cq_pid, 13 months) to keep your progress, streak and scores. It's not tied to your identity.", "dans un cookie technique (cq_pid, 13 mois), pour retrouver votre progression, votre série et vos scores. Il n'est lié à aucune identité.")}</li>
          <li><b>{t("Preferences", "Vos préférences")}</b> {t("(language, theme, sound) in two cookies, cq_lang and cq_prefs.", "(langue, thème, son) dans deux cookies, cq_lang et cq_prefs.")}</li>
          <li><b>{t("Your answers and scores", "Vos réponses et scores")}</b>, {t("to compute leaderboards and community statistics.", "pour calculer les classements et les statistiques de la communauté.")}</li>
          <li><b>{t("Profile", "Le profil")}</b> : {t("nickname, avatar, bio, country and favourite game — only if you fill them in. Your nickname and profile are public.", "pseudo, avatar, bio, pays et jeu préféré — seulement si vous les renseignez. Le pseudo et le profil sont publics.")}</li>
          <li><b>{t("Account (optional)", "Le compte (facultatif)")}</b> : {t("your email and a password hash (scrypt). We never store the password itself.", "votre e-mail et une empreinte du mot de passe (scrypt). Le mot de passe lui-même n'est jamais conservé.")}</li>
          <li><b>{t("Subscription", "L'abonnement")}</b> : {t("payments are processed by Stripe; we keep only a Stripe customer and subscription reference and the end date of your Premium. We never see your card.", "les paiements sont traités par Stripe ; nous ne conservons qu'une référence client et abonnement Stripe et la date de fin de votre Premium. Nous ne voyons jamais votre carte.")}</li>
          <li><b>{t("A hashed IP fingerprint", "Une empreinte d'adresse IP")}</b>, {t("salted and changing every day, to limit cheating. The IP address itself isn't stored.", "hachée avec un sel qui change chaque jour, pour limiter la triche. L'adresse IP elle-même n'est pas conservée.")}</li>
          <li>{t("Answer drafts and the list of badges already seen, in your browser's local storage.", "Des brouillons de réponse et la liste des badges déjà vus, dans le stockage local du navigateur.")}</li>
        </ul>
        <h2>{t("Advertising", "Publicité")}</h2>
        <p>{ads ? t("Free players see a discreet ad block served by Google AdSense, outside of games. Google may use cookies; in the EU these are only set with your consent via the consent banner. Premium members never see ads.", "Les joueurs gratuits voient un encart publicitaire discret fourni par Google AdSense, en dehors des jeux. Google peut utiliser des cookies ; dans l'UE ils ne sont déposés qu'avec votre consentement via le bandeau prévu. Les membres Premium ne voient jamais de publicité.") : t("Ad blocks currently only promote Cinquain Premium and use no third-party cookie.", "Les encarts publicitaires ne présentent actuellement que Cinquain Premium et n'utilisent aucun cookie tiers.")}</p>
        <h2>{t("What we don't do", "Ce que nous ne faisons pas")}</h2>
        <p>{t("No mandatory account, no data resale, no manipulative notifications.", "Pas de compte obligatoire, pas de revente de données, pas de notification manipulatrice.")}</p>
        <h2>{t("Retention and rights", "Durée et droits")}</h2>
        <p>{t("Game data is kept while the service exists, under a pseudonym. You can delete your profile at any time from the Profile page, or write to", "Les données de jeu sont conservées tant que le service existe, sous forme pseudonyme. Vous pouvez supprimer votre profil à tout moment depuis la page Profil, ou écrire à")} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. {t("You have the rights granted by the GDPR (access, rectification, erasure, portability) and may complain to your data protection authority (CNIL in France).", "Vous disposez des droits prévus par le RGPD (accès, rectification, effacement, portabilité) et pouvez saisir la CNIL.")}</p>
      </div>
    </div>
  );
}
