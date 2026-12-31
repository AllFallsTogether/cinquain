import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { LegalPage } from "@/components/Legal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Terms of use", "Conditions générales d'utilisation"), alternates: await alts("/cgu") };
}

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Conditions générales d'utilisation" : "Terms of use"}
      lede={fr ? "Les règles du jeu, au sens propre : ce que vous pouvez attendre de Cinquain, et ce que nous attendons des joueurs." : "The rules of the game, literally: what you can expect from Cinquain, and what we expect from players."}>
      {fr ? (<>
        <h2>1. Objet et acceptation</h2>
        <p>Les présentes conditions encadrent l'utilisation du site Cinquain (le « Service »), édité par la personne indiquée dans les <Link href="/mentions-legales">mentions légales</Link> (l'« Éditeur »). Jouer sans compte vaut acceptation des présentes ; la création d'un compte exige de les accepter expressément. L'abonnement Premium est en outre régi par les <Link href="/cgv">conditions générales de vente</Link>.</p>
        <h2>2. Le Service</h2>
        <p>Cinquain propose chaque jour une édition de cinq jeux originaux, identique pour tous les joueurs et renouvelée à minuit heure locale. Le jeu de base est gratuit et financé par une publicité discrète. Le Service est fourni « en l'état » : nous faisons de notre mieux pour qu'il soit disponible et exact, sans pouvoir garantir l'absence totale d'interruption ou d'erreur (maintenance, panne d'un prestataire, erreur dans une donnée de jeu). Une erreur de contenu avérée peut entraîner la correction ou l'annulation d'une manche pour tous.</p>
        <h2>3. Âge et compte</h2>
        <p>Le Service est ouvert à tous. La création d'un compte est réservée aux personnes de {LEGAL.minAge} ans et plus (âge fixé par la loi belge ; si la loi de votre pays prévoit un âge plus élevé, c'est celui-ci qui s'applique), ou plus jeunes avec l'accord d'un titulaire de l'autorité parentale. La souscription à Premium est réservée aux personnes majeures, ou aux mineurs avec l'accord de leur représentant légal. Vous êtes responsable de la confidentialité de votre mot de passe et de votre code d'appareil : toute action effectuée avec eux est réputée faite par vous. Signalez-nous sans délai toute utilisation non autorisée.</p>
        <h2>4. Pseudo, profil et contenus</h2>
        <p>Le pseudo, l'avatar, la bio, le pays et le jeu favori sont publics. Ils ne doivent pas : usurper l'identité d'une personne, être injurieux, haineux, discriminatoires, sexuels, violents, publicitaires, ni porter atteinte aux droits d'autrui. Vous restez propriétaire de ce que vous écrivez et nous accordez une licence gratuite, mondiale et limitée à la durée de votre inscription pour l'afficher dans le Service.</p>
        <h2>5. Signalement et modération</h2>
        <p>Chaque profil public comporte un bouton « Signaler ». Vous pouvez aussi écrire à {mail} en précisant le profil concerné, la raison et, si possible, la disposition légale en cause. Nous examinons chaque signalement avec diligence et de manière objective. Un contenu contraire aux présentes peut être masqué ou réinitialisé, et un compte suspendu en cas de manquements graves ou répétés. La personne concernée est informée de la mesure et de ses motifs lorsqu'elle a fourni une adresse e-mail, et peut la contester en répondant à ce message ; la décision est alors réexaminée par une personne. Aucune modération automatisée n'est appliquée hors du filtre de mots interdits au moment de la saisie.</p>
        <h2>6. Jeu loyal</h2>
        <p>Il est interdit de fausser les classements : comptes multiples pour jouer plusieurs fois la même édition classée, scripts ou robots, exploitation d'une faille, publication anticipée des solutions du jour avant minuit dans votre fuseau. Les résultats manifestement anormaux peuvent être retirés du classement sans préavis. Toute faille de sécurité doit être signalée selon notre <Link href="/securite">politique de divulgation</Link>.</p>
        <h2>7. Propriété intellectuelle</h2>
        <p>Les jeux, leurs mécaniques originales, les textes, illustrations, personnages, sons, le logo et la marque Cinquain sont protégés. Vous pouvez partager librement vos résultats et captures d'écran du jeu, y compris en vidéo sur les réseaux sociaux. Toute reproduction du Service ou de ses contenus à d'autres fins (copie des grilles, des banques de questions, du code) est interdite sans accord écrit.</p>
        <h2>8. Responsabilité</h2>
        <p>Cinquain est un divertissement : les informations utilisées dans les jeux (dates, quantités, distances) sont fournies à titre ludique. La responsabilité de l'Éditeur ne peut être engagée qu'en cas de faute prouvée et dans les limites prévues par la loi ; rien dans les présentes ne limite vos droits de consommateur.</p>
        <h2>9. Données personnelles</h2>
        <p>Voir la <Link href="/confidentialite">politique de confidentialité</Link>. Vous pouvez supprimer votre profil et toutes vos données à tout moment depuis la page Profil.</p>
        <h2>10. Évolution et fin du Service</h2>
        <p>Les jeux évoluent : nous pouvons ajouter, modifier ou retirer des jeux et fonctions. Toute modification substantielle des présentes est annoncée sur le site au moins 15 jours à l'avance. Si le Service devait fermer, nous l'annoncerions au moins 30 jours à l'avance, avec la possibilité de télécharger vos données et, pour Premium, le remboursement des périodes non consommées.</p>
        <h2>11. Contact, litiges et droit applicable</h2>
        <p>Contact : {mail}. Les présentes sont soumises au droit belge, sans vous priver des règles impératives de votre pays de résidence. En cas de litige, vous pouvez recourir gratuitement au Service de médiation pour le consommateur indiqué dans les <Link href="/cgv">CGV</Link>, et à défaut saisir le tribunal compétent ; un consommateur peut toujours agir devant le tribunal de son lieu de résidence.</p>
      </>) : (<>
        <h2>1. Purpose and acceptance</h2>
        <p>These terms govern the use of the Cinquain website (the “Service”), published by the person identified in the <Link href="/mentions-legales">legal notice</Link> (the “Publisher”). Playing without an account means you accept these terms; creating an account requires accepting them explicitly. The Premium subscription is also governed by the <Link href="/cgv">terms of sale</Link>.</p>
        <h2>2. The Service</h2>
        <p>Cinquain publishes a daily edition of five original games, the same for every player and renewed at midnight local time. The core game is free and funded by discreet advertising. The Service is provided “as is”: we do our best to keep it available and accurate, but cannot guarantee it will never be interrupted or contain an error (maintenance, provider outage, a mistake in game data). A confirmed content error may lead us to correct or void a round for everyone.</p>
        <h2>3. Age and account</h2>
        <p>Anyone may play. Accounts are for people aged {LEGAL.minAge} or over (the age set by Belgian law; if your country sets a higher age, that age applies), or younger with the consent of a parent or guardian. Premium is for adults, or minors with the consent of their legal guardian. You are responsible for keeping your password and device code secret: anything done with them is deemed done by you. Tell us immediately about any unauthorised use.</p>
        <h2>4. Nickname, profile and content</h2>
        <p>Your nickname, avatar, bio, country and favourite game are public. They must not impersonate anyone, be insulting, hateful, discriminatory, sexual, violent or promotional, or infringe anyone's rights. You keep ownership of what you write and grant us a free, worldwide licence, limited to the life of your profile, to display it in the Service.</p>
        <h2>5. Reporting and moderation</h2>
        <p>Every public profile has a “Report” button. You can also email {mail} with the profile, the reason and, if possible, the legal provision involved. We review each report diligently and objectively. Content that breaks these terms may be hidden or reset, and an account suspended for serious or repeated breaches. The person concerned is told about the measure and its reasons when they gave an email address, and may contest it by replying; the decision is then reviewed by a human. No automated moderation is used apart from the banned-word filter when you type.</p>
        <h2>6. Fair play</h2>
        <p>Do not distort the leaderboards: multiple accounts to play the same ranked edition several times, scripts or bots, exploiting a bug, or publishing the day's solutions before midnight in your time zone. Clearly abnormal results may be removed from the leaderboard without notice. Security issues must be reported under our <Link href="/securite">disclosure policy</Link>.</p>
        <h2>7. Intellectual property</h2>
        <p>The games and their original mechanics, texts, illustrations, characters, sounds, logo and the Cinquain brand are protected. You are free to share your results and screenshots, including in videos on social networks. Any other reproduction of the Service or its content (copying puzzles, question banks or code) requires our written consent.</p>
        <h2>8. Liability</h2>
        <p>Cinquain is entertainment: the facts used in games (dates, quantities, distances) are provided for fun. The Publisher is only liable for proven fault and within the limits set by law; nothing here limits your consumer rights.</p>
        <h2>9. Personal data</h2>
        <p>See the <Link href="/confidentialite">privacy policy</Link>. You can delete your profile and all your data at any time from the Profile page.</p>
        <h2>10. Changes and end of the Service</h2>
        <p>Games evolve: we may add, change or retire games and features. Any material change to these terms is announced on the site at least 15 days ahead. Should the Service close, we would announce it at least 30 days ahead, let you download your data and refund unused Premium periods.</p>
        <h2>11. Contact, disputes and governing law</h2>
        <p>Contact: {mail}. These terms are governed by Belgian law, without depriving you of the mandatory rules of your country of residence. In a dispute you may use the Belgian consumer mediation service named in the <Link href="/cgv">terms of sale</Link> free of charge, or else the competent court; consumers can always sue in the courts of their place of residence.</p>
      </>)}
    </LegalPage>
  );
}
