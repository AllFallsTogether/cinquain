import type { Metadata } from "next";
import Link from "next/link";
import { alts } from "@/lib/i18n/seo";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { LegalPage } from "@/components/Legal";

/**
 * Page publique « suppression du compte et des données », exigée par Google Play pour toute appli
 * qui permet de créer un compte (lien à déclarer dans la Play Console, rubrique Sécurité des données).
 */
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Delete your account and data", "Supprimer son compte et ses données"), alternates: await alts("/supprimer-mon-compte") };
}

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const mail = CONTACT_EMAIL;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Supprimer son compte et ses données" : "Delete your account and data"}
      lede={fr ? "Cinquain (site et application Android) : comment effacer votre profil, votre compte et vos données, à tout moment et gratuitement." : "Cinquain (website and Android app): how to erase your profile, account and data, at any time and free of charge."}>
      <h2>{fr ? "Dans l'application ou sur le site (immédiat)" : "In the app or on the website (immediate)"}</h2>
      <ol>
        <li>{fr ? "Ouvrez Cinquain et connectez-vous à votre compte si vous en avez un." : "Open Cinquain and sign in to your account if you have one."}</li>
        <li>{fr ? <>Allez dans <Link href="/profil">Profil</Link>, tout en bas de la page.</> : <>Go to <Link href="/profil">Profile</Link>, at the very bottom of the page.</>}</li>
        <li>{fr ? "Ouvrez « Supprimer mon profil », puis confirmez." : "Open “Delete my profile”, then confirm."}</li>
      </ol>
      <p>{fr ? "La suppression est immédiate et définitive. Un abonnement Premium en cours est résilié au même moment : aucun nouveau paiement n'est prélevé." : "Deletion is immediate and permanent. An active Premium subscription is cancelled at the same time: no further payment is taken."}</p>

      <h2>{fr ? "Sans accès à l'application" : "Without access to the app"}</h2>
      <p>{fr ? <>Écrivez à <a href={`mailto:${mail}?subject=Suppression%20de%20compte`}>{mail}</a> depuis l'adresse e-mail de votre compte, avec l'objet « Suppression de compte ». Nous supprimons le compte sous 30 jours au plus (en pratique, sous quelques jours) et vous le confirmons par e-mail.</> : <>Email <a href={`mailto:${mail}?subject=Account%20deletion`}>{mail}</a> from your account's email address with the subject “Account deletion”. We delete the account within 30 days at most (usually a few days) and confirm by email.</>}</p>

      <h2>{fr ? "Ce qui est supprimé" : "What is deleted"}</h2>
      <ul>
        <li>{fr ? "Le compte : adresse e-mail, mot de passe (haché), date d'acceptation des CGU." : "The account: email address, (hashed) password, date you accepted the terms."}</li>
        <li>{fr ? "Le profil public : pseudo, avatar, bannière, biographie, abonnements à d'autres joueurs." : "The public profile: nickname, avatar, banner, bio, players you follow."}</li>
        <li>{fr ? "L'historique de jeu : parties, scores, séries, badges, statistiques et réglages ; vos lignes disparaissent des classements." : "Game history: plays, scores, streaks, badges, statistics and settings; your rows leave the leaderboards."}</li>
      </ul>

      <h2>{fr ? "Ce qui est conservé, et pourquoi" : "What is kept, and why"}</h2>
      <ul>
        <li>{fr ? "Les justificatifs de paiement d'un abonnement Premium (montant, date, référence), conservés par notre prestataire de paiement et dans notre comptabilité pendant 10 ans : c'est une obligation légale en Belgique (Code de droit économique, art. III.86, et délai de conservation fiscal de 10 ans). Ils ne sont plus liés à aucun profil de jeu." : "Payment records for a Premium subscription (amount, date, reference), kept by our payment provider and in our accounts for 10 years as required by Belgian law (Code of Economic Law, art. III.86, and the 10-year tax retention period). They are no longer linked to any game profile."}</li>
        <li>{fr ? "Les signalements de modération qui vous visaient sont supprimés avec le profil ; ceux que vous avez faits sont anonymes." : "Moderation reports about you are deleted with the profile; those you made are anonymous."}</li>
        <li>{fr ? "Les sauvegardes techniques de la base de données disparaissent d'elles-mêmes à la fin du délai de rétention de notre hébergeur de base de données." : "Technical database backups expire on their own at the end of our database host's retention period."}</li>
      </ul>

      <h2>{fr ? "Seulement quelques données ?" : "Just some of your data?"}</h2>
      <p>{fr ? <>Depuis le <Link href="/profil">Profil</Link>, vous pouvez aussi télécharger toutes vos données (export), modifier ou effacer votre pseudo, votre biographie et votre avatar, sans supprimer le compte. Sans compte, les données d'un profil anonyme inactif sont effacées automatiquement après 13 mois. Détails : <Link href="/confidentialite">politique de confidentialité</Link>.</> : <>From your <Link href="/profil">Profile</Link> you can also download all your data (export), and edit or erase your nickname, bio and avatar without deleting the account. Without an account, an inactive anonymous profile is erased automatically after 13 months. Details: <Link href="/confidentialite">privacy policy</Link>.</>}</p>
    </LegalPage>
  );
}
