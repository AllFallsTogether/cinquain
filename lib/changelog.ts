/** Journal des nouveautés, affiché sur /nouveautes (le plus récent d'abord). */
import type { Locale } from "./i18n";
type Entry = { title: string; items: string[] };
/** Version de l'entrée dans la langue demandée ; le néerlandais retombe sur l'anglais s'il manque. */
export const pickEntry = (c: { en: Entry; fr: Entry; nl?: Entry }, L: Locale): Entry => (L === "fr" ? c.fr : L === "nl" ? (c.nl ?? c.en) : c.en);
export const CHANGELOG: { date: string; en: Entry; fr: Entry; nl?: Entry }[] = [
  {
    date: "2027-01-01",
    en: { title: "Belgian terms, a withdrawal button and Dutch", items: [
      "Cinquain now speaks Dutch: interface, games, questions and facts.",
      "Our terms now follow Belgian law, where Cinquain is published: Belgian consumer code, Data Protection Authority, consumer mediation service.",
      "New “Withdraw from contract here” function: within 14 days of subscribing, Premium is cancelled and the unused part refunded automatically, with an acknowledgement by email.",
      "Accounts can be created from age 13 (or the higher age set in your country).",
      "17 new events, 5 new questions and 3 new cities from Belgium: Atomium, Merckx, Lemaître, Magritte, the Smurfs…",
    ] },
    fr: { title: "Conditions belges, bouton de rétractation et néerlandais", items: [
      "Cinquain parle désormais néerlandais : interface, jeux, questions et anecdotes.",
      "Nos conditions suivent désormais le droit belge, pays d'édition de Cinquain : Code de droit économique, Autorité de protection des données, Service de médiation pour le consommateur.",
      "Nouvelle fonction « Se rétracter du contrat ici » : dans les 14 jours suivant la souscription, Premium est résilié et la période non utilisée remboursée automatiquement, avec un accusé de réception par e-mail.",
      "Création de compte dès 13 ans (ou l'âge plus élevé fixé dans votre pays).",
      "17 nouveaux événements, 5 nouvelles questions et 3 nouvelles villes venus de Belgique : Atomium, Merckx, Lemaître, Magritte, les Schtroumpfs…",
    ] },
    nl: { title: "Belgische voorwaarden, een herroepingsknop en Nederlands", items: [
      "Cinquain is nu ook in het Nederlands: interface, spellen, vragen en weetjes.",
      "Onze voorwaarden volgen voortaan het Belgische recht, het land waar Cinquain wordt uitgegeven: Wetboek van economisch recht, Gegevensbeschermingsautoriteit, Consumentenombudsdienst.",
      "Nieuwe functie “Hier herroepen”: binnen 14 dagen na je inschrijving wordt Premium opgezegd en het ongebruikte deel automatisch terugbetaald, met een ontvangstbevestiging per e-mail.",
      "Je kunt een account aanmaken vanaf 13 jaar (of de hogere leeftijd die in je land geldt).",
      "17 nieuwe gebeurtenissen, 5 nieuwe vragen en 3 nieuwe steden uit België: Atomium, Merckx, Lemaître, Magritte, de Smurfen…",
    ] },
  },
  {
    date: "2026-12-31",
    en: { title: "More to discover", items: [
      "59 new historical events, 37 new questions for Scale and Duel and 55 new cities: today's games repeat far less often.",
      "Smoother page loading: text no longer jumps when the fonts arrive.",
      "The Android app and the website no longer get mixed up when both are open.",
    ] },
    fr: { title: "Plus à découvrir", items: [
      "59 nouveaux événements historiques, 37 nouvelles questions pour Échelle et Duel et 55 nouvelles villes : les jeux du jour se répètent beaucoup moins souvent.",
      "Chargement plus fluide : le texte ne saute plus à l'arrivée des polices.",
      "L'application Android et le site ne se mélangent plus quand les deux sont ouverts.",
    ] },
    nl: { title: "Meer te ontdekken", items: [
      "59 nieuwe historische gebeurtenissen, 37 nieuwe vragen voor Schaal en Duel en 55 nieuwe steden: de spellen herhalen zich veel minder vaak.",
      "Vlotter laden: de tekst verspringt niet meer wanneer de lettertypes binnenkomen.",
      "De Android-app en de website raken niet meer in de war als ze allebei open staan.",
    ] },
  },
  {
    date: "2026-12-25",
    en: { title: "Open to everyone", items: [
      "Accessibility: every game can now be played with the keyboard alone (including the globe), larger text sizes and an easy-reading mode in Settings, visible focus everywhere, and a public accessibility statement.",
      "A page for each game (/jeux) with rules, scoring and tips, and a press kit.",
      "Report a profile that breaks the rules; moderation tools for the team.",
      "Complete legal pages: terms of use, terms of sale, privacy policy, legal notice, security policy.",
      "Fixes: Globe pins now appear exactly where you drop them; wording fixes in Compass and Globe.",
      "Install Cinquain on your phone's home screen; a clear offline page when the connection drops; a public page explaining how to delete your account.",
    ] },
    fr: { title: "Ouvert à tous", items: [
      "Accessibilité : tous les jeux se jouent désormais au clavier seul (globe compris), tailles de texte plus grandes et mode « lecture facilitée » dans les réglages, focus visible partout, et une déclaration d'accessibilité publique.",
      "Une page par jeu (/jeux) avec règles, calcul du score et conseils, et un espace presse.",
      "Signaler un profil qui enfreint les règles ; outils de modération pour l'équipe.",
      "Pages juridiques complètes : CGU, CGV, politique de confidentialité, mentions légales, politique de sécurité.",
      "Corrections : les épingles du Globe apparaissent exactement là où vous les plantez ; corrections de formulation dans Boussole et Globe.",
      "Installez Cinquain sur l'écran d'accueil de votre téléphone ; une page claire en cas de coupure réseau ; une page publique qui explique comment supprimer son compte.",
    ] },
    nl: { title: "Open voor iedereen", items: [
      "Toegankelijkheid: elk spel is nu volledig met het toetsenbord te spelen (ook de wereldbol), grotere tekstgroottes en een modus 'makkelijk lezen' in de instellingen, overal zichtbare focus en een openbare toegankelijkheidsverklaring.",
      "Een pagina per spel (/jeux) met regels, score en tips, en een persmap.",
      "Meld een profiel dat de regels overtreedt; moderatietools voor het team.",
      "Volledige juridische pagina's: gebruiksvoorwaarden, verkoopvoorwaarden, privacybeleid, juridische vermeldingen, veiligheidsbeleid.",
      "Verbeteringen: de spelden van Globe staan nu precies waar je ze prikt; tekstverbeteringen in Kompas en Globe.",
      "Installeer Cinquain op het startscherm van je telefoon; een duidelijke offlinepagina als de verbinding wegvalt; een openbare pagina die uitlegt hoe je je account verwijdert.",
    ] },
  },
  {
    date: "2026-12-14",
    en: { title: "Your midnight, wherever you are", items: [
      "Each new edition now arrives at midnight in your own time zone — players further east simply get it first.",
      "The last 7 editions are free to replay; Premium opens the full archive.",
      "Softer, richer sounds, and an optional ambient soundtrack (off by default, silent during games).",
      "Fixes: an end-of-game button that could be unreadable, better contrast and accessibility.",
    ] },
    fr: { title: "Votre minuit, où que vous soyez", items: [
      "Chaque nouvelle édition arrive désormais à minuit dans votre propre fuseau horaire : les joueurs plus à l'est la découvrent simplement plus tôt.",
      "Les 7 dernières éditions se rejouent gratuitement ; Premium ouvre l'archive complète.",
      "Des sons plus doux et plus riches, et une musique d'ambiance facultative (désactivée par défaut, muette pendant les jeux).",
      "Corrections : un bouton de fin de jeu parfois illisible, meilleurs contrastes et accessibilité.",
    ] },
    nl: { title: "Jouw middernacht, waar je ook bent", items: [
      "Elke nieuwe editie verschijnt nu om middernacht in je eigen tijdzone — wie verder naar het oosten woont, krijgt ze gewoon eerder.",
      "De laatste 7 edities kun je gratis opnieuw spelen; Premium opent het volledige archief.",
      "Zachtere, rijkere geluiden en een optionele achtergrondmuziek (standaard uit, stil tijdens de spellen).",
      "Verbeteringen: een knop op het eindscherm die onleesbaar kon zijn, beter contrast en betere toegankelijkheid.",
    ] },
  },
  {
    date: "2026-12-12",
    en: { title: "Eleven games that rotate", items: [
      "Five families — Places, Perception, Time, Magnitudes, Memory — with one game from each every day. The same game never comes back two days in a row.",
      "Six new games: Globe (pin a city on a 3D globe), Pitch (find a tone by ear), Vintage (guess the year), Duel (which is bigger, and by how much?), Mosaic (rebuild a pattern) and Echo (play a sequence back).",
      "Compass now reveals the real route on a 3D globe.",
      "Bonus challenges (Premium) are now three games that aren't in today's edition.",
      "Profile: build your own character, and new banners — some earned with badges.",
      "A calmer, more editorial look. Password reset by email, data export.",
    ] },
    fr: { title: "Onze jeux qui tournent", items: [
      "Cinq familles — Lieux, Perception, Temps, Grandeurs, Mémoire — et un jeu de chaque chaque jour. Un même jeu ne revient jamais deux jours de suite.",
      "Six nouveaux jeux : Globe (placer une ville sur un globe 3D), Diapason (retrouver un son à l'oreille), Millésime (deviner l'année), Duel (lequel est le plus grand, et de combien ?), Mosaïque (reconstruire un motif) et Écho (rejouer une suite).",
      "La Boussole révèle désormais le vrai trajet sur un globe 3D.",
      "Les défis bonus (Premium) sont maintenant trois jeux absents de l'édition du jour.",
      "Profil : créez votre personnage, et de nouvelles bannières, dont certaines se gagnent avec des badges.",
      "Un style plus sobre. Réinitialisation du mot de passe par e-mail, export de vos données.",
    ] },
    nl: { title: "Elf spellen die elkaar afwisselen", items: [
      "Vijf families — Plaatsen, Waarneming, Tijd, Grootheden, Geheugen — met elke dag één spel uit elke familie. Hetzelfde spel komt nooit twee dagen na elkaar terug.",
      "Zes nieuwe spellen: Globe (prik een stad op een 3D-wereldbol), Stemvork (vind een toon op het gehoor), Jaartal (raad het jaar), Duel (wat is groter, en met hoeveel?), Mozaïek (bouw een patroon na) en Echo (speel een reeks na).",
      "Kompas toont nu de echte route op een 3D-wereldbol.",
      "Bonusuitdagingen (Premium) zijn nu drie spellen die niet in de editie van vandaag zitten.",
      "Profiel: bouw je eigen personage, en nieuwe banners — sommige verdien je met badges.",
      "Een rustiger, redactioneler uiterlijk. Wachtwoord herstellen per e-mail, gegevens exporteren.",
    ] },
  },
  {
    date: "2026-12-01",
    en: { title: "Launch", items: ["Five daily games, scores out of 500, leaderboards, archives, streaks and Premium."] },
    fr: { title: "Lancement", items: ["Cinq jeux quotidiens, score sur 500, classements, archives, séries et Premium."] },
    nl: { title: "Lancering", items: [
      "Vijf dagelijkse spellen, scores op 500, klassementen, archief, reeksen en Premium.",
    ] },
  },
];
