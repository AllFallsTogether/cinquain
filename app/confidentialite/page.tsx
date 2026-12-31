import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { ADSENSE_CLIENT } from "@/lib/ads";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { Fill, LegalPage } from "@/components/Legal";
import { ConsentLink } from "@/components/ConsentLink";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Privacy policy", "Politique de confidentialité"), alternates: await alts("/confidentialite") };
}

type Row = [string, string];
const PURPOSES: { what: Row; data: Row; basis: Row; keep: Row }[] = [
  { what: ["Running the game: editions, answers, scores, streak", "Faire fonctionner le jeu : éditions, réponses, scores, série"], data: ["Random identifier, answers, scores, time zone", "Identifiant aléatoire, réponses, scores, fuseau horaire"], basis: ["Performance of the terms of use (art. 6-1-b GDPR)", "Exécution des CGU (art. 6-1-b RGPD)"], keep: ["13 months after your last game (profile without account)", "13 mois après la dernière partie (profil sans compte)"] },
  { what: ["Optional account and sync across devices", "Compte facultatif et synchronisation"], data: ["Email, password hash (scrypt), acceptance date of the terms", "E-mail, empreinte du mot de passe (scrypt), date d'acceptation des CGU"], basis: ["Performance of the contract", "Exécution du contrat"], keep: ["Until deletion, or 3 years without any game", "Jusqu'à suppression, ou 3 ans sans partie"] },
  { what: ["Public profile and leaderboards", "Profil public et classements"], data: ["Nickname, avatar, bio, country, favourite game, scores", "Pseudo, avatar, bio, pays, jeu favori, scores"], basis: ["Performance of the contract (you choose to fill them in)", "Exécution du contrat (vous choisissez de les renseigner)"], keep: ["Same as the profile", "Comme le profil"] },
  { what: ["Premium subscription, billing, accounting", "Abonnement Premium, facturation, comptabilité"], data: ["Stripe customer and subscription references, Premium end date", "Références client et abonnement Stripe, date de fin de Premium"], basis: ["Contract; legal obligation (accounting)", "Contrat ; obligation légale (comptabilité)"], keep: ["Subscription duration, then 10 years for accounting records (held by Stripe)", "Durée de l'abonnement, puis 10 ans pour les pièces comptables (conservées par Stripe)"] },
  { what: ["Security, anti-cheat, anti-abuse", "Sécurité, anti-triche, anti-abus"], data: ["Daily salted hash of the IP address (never the IP itself), attempt counters", "Empreinte d'IP salée et renouvelée chaque jour (jamais l'IP elle-même), compteurs de tentatives"], basis: ["Legitimate interest (fair leaderboards, protecting accounts)", "Intérêt légitime (classements loyaux, protection des comptes)"], keep: ["Counters: 48 h. Hash: with the game it belongs to", "Compteurs : 48 h. Empreinte : avec la partie concernée"] },
  { what: ["Withdrawal from Premium (online function)", "Rétractation de Premium (fonction en ligne)"], data: ["Name, email, contract, date and time, refund", "Nom, e-mail, contrat, date et heure, remboursement"], basis: ["Legal obligation (Code of Economic Law, art. VI.61/2)", "Obligation légale (Code de droit économique, art. VI.61/2)"], keep: ["7 years (accounting records)", "7 ans (pièces comptables)"] },
  { what: ["Password reset emails", "E-mails de réinitialisation"], data: ["Email, single-use token (stored hashed)", "E-mail, jeton à usage unique (stocké haché)"], basis: ["Performance of the contract", "Exécution du contrat"], keep: ["1 hour (token), deleted the next day", "1 heure (jeton), supprimé le lendemain"] },
  { what: ["Moderation of reported profiles", "Modération des profils signalés"], data: ["Reported profile, reason, details, pseudonymous reporter hash", "Profil signalé, motif, précisions, empreinte pseudonyme de l'auteur"], basis: ["Legal obligation (EU Digital Services Act)", "Obligation légale (règlement européen sur les services numériques)"], keep: ["12 months after the decision", "12 mois après la décision"] },
  { what: ["Advertising (free players, outside games)", "Publicité (joueurs gratuits, hors des jeux)"], data: ["Cookies and identifiers set by Google", "Cookies et identifiants déposés par Google"], basis: ["Your consent (EU/UK/CH), revocable at any time", "Votre consentement (UE, Royaume-Uni, Suisse), retirable à tout moment"], keep: ["Up to 13 months (Google cookies)", "Jusqu'à 13 mois (cookies Google)"] },
];
const COOKIES: [string, Row, Row][] = [
  ["cq_pid", ["Keeps your progress (random identifier, HttpOnly)", "Retrouver votre progression (identifiant aléatoire, HttpOnly)"], ["13 months", "13 mois"]],
  ["cq_lang", ["Interface language", "Langue de l'interface"], ["13 months", "13 mois"]],
  ["cq_prefs", ["Theme, sound, music, accessibility settings", "Thème, son, musique, réglages d'accessibilité"], ["13 months", "13 mois"]],
  ["cq_tz", ["Your time zone, so the edition changes at your midnight", "Votre fuseau horaire, pour changer d'édition à votre minuit"], ["12 months", "12 mois"]],
  ["cq_app", ["Remembers that you use the Android app (store rules for purchases)", "Mémoriser que vous utilisez l'application Android (règles d'achat du store)"], ["13 months", "13 mois"]],
  ["cq_admin", ["Administrator session (site owner only)", "Session d'administration (éditeur uniquement)"], ["12 hours", "12 heures"]],
  ["localStorage cq:*", ["Answer drafts, badges and results already shown", "Brouillons de réponse, badges et résultats déjà affichés"], ["Until you clear your browser", "Jusqu'à l'effacement du navigateur"]],
  ["Cache Storage cq-v1", ["Offline page and the site's static files (never your data)", "Page hors ligne et fichiers statiques du site (jamais vos données)"], ["Until the next version of the site", "Jusqu'à la version suivante du site"]],
];
const PROCESSORS: [string, Row, Row][] = [
  ["Vercel Inc.", ["Website hosting", "Hébergement du site"], ["USA — EU-US Data Privacy Framework and standard contractual clauses", "États-Unis — Data Privacy Framework UE-États-Unis et clauses contractuelles types"]],
  ["Neon (Databricks)", ["Database", "Base de données"], ["Region chosen: EU (Frankfurt)", "Région choisie : UE (Francfort)"]],
  ["Stripe Payments Europe Ltd", ["Payments (Premium only)", "Paiement (Premium uniquement)"], ["Ireland; transfers framed by Stripe's binding rules", "Irlande ; transferts encadrés par les règles de Stripe"]],
  ["Resend", ["Transactional emails (password reset)", "E-mails transactionnels (mot de passe oublié)"], ["USA — standard contractual clauses", "États-Unis — clauses contractuelles types"]],
  ["Google Ireland Ltd (AdSense)", ["Advertising for free players, only with consent in the EU", "Publicité pour les joueurs gratuits, avec consentement dans l'UE"], ["Ireland / USA — Data Privacy Framework", "Irlande / États-Unis — Data Privacy Framework"]],
];

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const tt = (r: Row) => (fr ? r[1] : r[0]);
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Politique de confidentialité" : "Privacy policy"}
      lede={fr ? "En bref : nous collectons le strict nécessaire pour faire fonctionner le jeu. Pas de compte obligatoire, pas de revente, pas de pistage hors publicité consentie." : "In short: we collect only what the game needs. No mandatory account, no data sales, no tracking beyond consented advertising."}>
      <h2>{fr ? "1. Responsable du traitement" : "1. Data controller"}</h2>
      <p><Fill fr={fr} v={LEGAL.publisher} label={fr ? "Éditeur" : "Publisher"} />, <Fill fr={fr} v={LEGAL.address} label={fr ? "Adresse" : "Address"} />. {fr ? "Contact pour toute question sur vos données :" : "Contact for any data question:"} {mail}. {fr ? "Au vu de l'activité, aucun délégué à la protection des données n'est désigné." : "Given the scale of the activity, no data protection officer is appointed."}</p>

      <h2>{fr ? "2. Ce que nous traitons, pourquoi et combien de temps" : "2. What we process, why and for how long"}</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={fr ? "Finalités et durées" : "Purposes and retention"}><table>
        <thead><tr><th>{fr ? "Finalité" : "Purpose"}</th><th>{fr ? "Données" : "Data"}</th><th>{fr ? "Base légale" : "Legal basis"}</th><th>{fr ? "Conservation" : "Retention"}</th></tr></thead>
        <tbody>{PURPOSES.map((p) => <tr key={p.what[0]}><td>{tt(p.what)}</td><td>{tt(p.data)}</td><td>{tt(p.basis)}</td><td>{tt(p.keep)}</td></tr>)}</tbody>
      </table></div>
      <p className="small">{fr ? "Les durées sont appliquées automatiquement chaque nuit. Nous ne prenons aucune décision automatisée produisant des effets juridiques à votre égard ; seul un filtre anti-triche retire du classement les résultats physiquement impossibles." : "Retention periods are enforced automatically every night. We make no automated decision with legal effects on you; only an anti-cheat filter removes physically impossible results from the leaderboard."}</p>

      <h2>{fr ? "3. Cookies et stockage local" : "3. Cookies and local storage"}</h2>
      <p>{fr ? "Les éléments ci-dessous sont strictement nécessaires au service que vous demandez ou mémorisent vos choix : ils sont exemptés de consentement (art. 10/2 de la loi belge du 13 juin 2005 relative aux communications électroniques, qui transpose l'art. 5.3 de la directive « vie privée et communications électroniques »)." : "The items below are strictly necessary for the service you ask for or remember your choices: they need no consent."}</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={fr ? "Cookies" : "Cookies"}><table>
        <thead><tr><th>{fr ? "Nom" : "Name"}</th><th>{fr ? "Rôle" : "Purpose"}</th><th>{fr ? "Durée" : "Lifetime"}</th></tr></thead>
        <tbody>{COOKIES.map(([n, r, d]) => <tr key={n}><td><code>{n}</code></td><td>{tt(r)}</td><td>{tt(d)}</td></tr>)}</tbody>
      </table></div>
      <p>{ADSENSE_CLIENT
        ? (fr ? "Publicité : Google AdSense peut déposer des cookies pour les joueurs gratuits, hors des écrans de jeu. Dans l'Espace économique européen, au Royaume-Uni et en Suisse, ils ne sont déposés qu'après votre choix dans le bandeau de consentement certifié de Google. Vous pouvez changer d'avis à tout moment : " : "Advertising: Google AdSense may set cookies for free players, outside game screens. In the EEA, UK and Switzerland they are only set after your choice in Google's certified consent banner. You can change your mind at any time: ")
        : (fr ? "Publicité : les encarts ne présentent actuellement que Cinquain Premium et n'utilisent aucun cookie tiers." : "Advertising: ad blocks currently only promote Cinquain Premium and use no third-party cookie.")}
        {ADSENSE_CLIENT && <ConsentLink />}{ADSENSE_CLIENT && "."} {fr ? "Les membres Premium ne voient aucune publicité et aucun script publicitaire n'est chargé pour eux." : "Premium members see no ads and no ad script is loaded for them."}</p>

      <h2>{fr ? "4. Destinataires et sous-traitants" : "4. Recipients and processors"}</h2>
      <p>{fr ? "Vos données ne sont ni vendues ni louées. Elles ne sont accessibles qu'à l'éditeur et aux prestataires techniques suivants, liés par contrat :" : "Your data is never sold or rented. Only the publisher and the following contracted technical providers can access it:"}</p>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={fr ? "Sous-traitants" : "Processors"}><table>
        <thead><tr><th>{fr ? "Prestataire" : "Provider"}</th><th>{fr ? "Rôle" : "Role"}</th><th>{fr ? "Localisation et garanties" : "Location and safeguards"}</th></tr></thead>
        <tbody>{PROCESSORS.map(([n, r, w]) => <tr key={n}><td>{n}</td><td>{tt(r)}</td><td>{tt(w)}</td></tr>)}</tbody>
      </table></div>
      <p className="small">{fr ? "Les informations publiques (pseudo, avatar, bio, pays, scores) sont visibles par tous les visiteurs." : "Public information (nickname, avatar, bio, country, scores) is visible to every visitor."}</p>

      <h2>{fr ? "5. Vos droits" : "5. Your rights"}</h2>
      <ul>
        <li>{fr ? <>Accès et portabilité : bouton <b>« Télécharger mes données »</b> sur la page <Link href="/profil">Profil</Link> (fichier JSON).</> : <>Access and portability: <b>“Download my data”</b> on the <Link href="/profil">Profile</Link> page (JSON file).</>}</li>
        <li>{fr ? <>Rectification : modifiez votre profil à tout moment.</> : <>Rectification: edit your profile at any time.</>}</li>
        <li>{fr ? <>Effacement : <b>« Supprimer mon profil »</b> efface immédiatement toutes vos données de jeu et votre compte, et résilie Premium (site et application Android). Mode d'emploi, y compris sans accès à l'appli : <Link href="/supprimer-mon-compte">supprimer son compte</Link>.</> : <>Erasure: <b>“Delete my profile”</b> immediately erases all your game data and account, and cancels Premium (website and Android app). Step by step, including without access to the app: <Link href="/supprimer-mon-compte">delete your account</Link>.</>}</li>
        <li>{fr ? "Opposition, limitation, retrait du consentement publicitaire, directives post-mortem : écrivez-nous." : "Objection, restriction, withdrawing advertising consent, post-mortem instructions: write to us."}</li>
      </ul>
      <p>{fr ? "Nous répondons sous un mois. Vous pouvez introduire une plainte auprès de l'Autorité de protection des données (APD, rue de la Presse 35, 1000 Bruxelles — autoriteprotectiondonnees.be) ou de l'autorité de protection des données de votre pays de résidence." : "We answer within one month. You can lodge a complaint with the Belgian Data Protection Authority (APD/GBA, rue de la Presse 35, 1000 Brussels — dataprotectionauthority.be) or with the data protection authority of your country of residence."}</p>

      <h2>{fr ? "6. Mineurs" : "6. Children"}</h2>
      <p>{fr ? `Jouer ne demande aucune donnée identifiante. La création d'un compte est réservée aux ${LEGAL.minAge} ans et plus (art. 7 de la loi belge du 30 juillet 2018 ; l'âge plus élevé de votre pays s'applique le cas échéant), ou plus jeunes avec l'accord d'un parent. Un parent peut nous demander la suppression du profil de son enfant.` : `Playing requires no identifying data. Accounts are for people aged ${LEGAL.minAge}+ (or the higher age set in your country), or younger with a parent's consent. A parent can ask us to delete their child's profile.`}</p>

      <h2>{fr ? "7. Sécurité" : "7. Security"}</h2>
      <p>{fr ? <>Connexion chiffrée (HTTPS, HSTS), mots de passe hachés avec scrypt, jetons de réinitialisation hachés, limitation des tentatives, cloisonnement de l'administration, politique de sécurité du contenu. En cas de violation de données présentant un risque, nous prévenons l'Autorité de protection des données sous 72 h et les personnes concernées. Signaler une faille : <Link href="/securite">politique de divulgation</Link>.</> : <>Encrypted connection (HTTPS, HSTS), scrypt password hashing, hashed reset tokens, attempt limits, separate admin access, content security policy. In case of a risky data breach we notify the Belgian Data Protection Authority within 72 h and the people affected. Report a vulnerability: <Link href="/securite">disclosure policy</Link>.</>}</p>

      <h2>{fr ? "8. Modifications" : "8. Changes"}</h2>
      <p>{fr ? "Toute modification importante de cette politique est annoncée sur le site. La date de version figure en haut de page." : "Any important change to this policy is announced on the site. The version date is shown at the top."}</p>
    </LegalPage>
  );
}
