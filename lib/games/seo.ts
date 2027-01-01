import type { Locale } from "../i18n";
import { GAME_SEO_NL } from "./seo.nl";
import type { GameId } from "./types";

type Bi = { en: string; fr: string };
interface GameSeo { title: Bi; intro: Bi; scoring: Bi; tips: { en: string[]; fr: string[] }; keywords: Bi }

/**
 * Contenu éditorial des pages /jeux/[jeu] : de quoi répondre aux recherches
 * (« jeu de géographie quotidien », « deviner une année », « jeu de mémoire en ligne »…)
 * sans jamais dévoiler une réponse du jour.
 */
export const GAME_SEO: Record<GameId, GameSeo> = {
  boussole: {
    title: { en: "Compass — a daily sense-of-direction game", fr: "Boussole — le jeu d'orientation quotidien" },
    intro: { en: "From one city, point a needle at another. Sounds easy until you remember the Earth is round: the shortest route from Paris to Los Angeles sets off north-west and flies over Greenland, not due west across the Atlantic. Compass trains the mental globe that flat maps quietly distort.", fr: "Depuis une ville, pointez l'aiguille vers une autre. Facile… jusqu'à ce qu'on se souvienne que la Terre est ronde : le plus court chemin de Paris à Los Angeles part vers le nord-ouest et survole le Groenland, pas plein ouest au-dessus de l'Atlantique. Boussole entraîne le globe mental que les cartes plates déforment en silence." },
    scoring: { en: "100 points within 2° of the true great-circle bearing, falling steadily to 0 at 90° off. Three rounds: a warm-up, a long haul and a trap.", fr: "100 points à 2° ou moins du vrai cap orthodromique, puis le score baisse régulièrement jusqu'à 0 à 90° d'écart. Trois manches : un échauffement, une longue distance et un piège." },
    tips: { en: ["Picture the cities on a globe, not on a map.", "Long east–west trips in the northern hemisphere bend towards the pole.", "Use the ±1° buttons for the final adjustment."], fr: ["Imaginez les villes sur un globe, pas sur une carte.", "Les longs trajets est-ouest de l'hémisphère nord s'incurvent vers le pôle.", "Utilisez les boutons ±1° pour le réglage final."] },
    keywords: { en: "geography game, compass game, bearing quiz, daily geography puzzle", fr: "jeu de géographie, jeu d'orientation, quiz boussole, jeu quotidien géographie" },
  },
  globe: {
    title: { en: "Globe — find the city on a 3D Earth", fr: "Globe — retrouvez la ville sur une Terre en 3D" },
    intro: { en: "A city name, a blank spinning globe with no borders and no labels. Turn it, zoom, and drop your pin as close as you can. A pure test of how well you really know the world map.", fr: "Un nom de ville, un globe sans frontières ni noms qui tourne sous vos doigts. Faites-le pivoter, zoomez, et plantez votre épingle au plus près. Un test pur de votre connaissance de la carte du monde." },
    scoring: { en: "100 points within 75 km, 0 beyond 2,000 km, with a smooth curve in between.", fr: "100 points à moins de 75 km, 0 au-delà de 2 000 km, avec une courbe progressive entre les deux." },
    tips: { en: ["Find the coastline or river the city sits on first.", "Zoom in before dropping the pin.", "With a keyboard: arrows rotate, Enter drops the pin under the crosshair."], fr: ["Repérez d'abord la côte ou le fleuve sur lequel se trouve la ville.", "Zoomez avant de planter l'épingle.", "Au clavier : les flèches font tourner, Entrée plante l'épingle sous le réticule."] },
    keywords: { en: "map game, find the city, globe quiz, geoguessing game", fr: "jeu de carte, trouver la ville, quiz globe, jeu de géolocalisation" },
  },
  nuee: {
    title: { en: "Swarm — estimate a crowd in two seconds", fr: "Nuée — estimez une foule en deux secondes" },
    intro: { en: "A cloud of dots flashes for two seconds, once. No time to count: your brain's “number sense” has to do the work. Swarm measures the intuition we use every day to judge a queue, a crowd or a handful of coins.", fr: "Un nuage de points apparaît deux secondes, une seule fois. Pas le temps de compter : votre « sens du nombre » doit travailler seul. Nuée mesure l'intuition qui nous sert chaque jour à juger une file d'attente, une foule ou une poignée de pièces." },
    scoring: { en: "Error is measured as a ratio, so guessing double or half costs the same. 0 points beyond ×2.5.", fr: "L'écart est mesuré en proportion : se tromper du double ou de moitié coûte autant. 0 point au-delà d'un facteur 2,5." },
    tips: { en: ["Look at density, not individual dots.", "Mentally split the frame in four and estimate one quarter.", "People tend to underestimate large swarms."], fr: ["Regardez la densité, pas les points un à un.", "Coupez mentalement l'image en quatre et estimez un quart.", "On a tendance à sous-estimer les grandes nuées."] },
    keywords: { en: "estimation game, number sense, perception test, how many dots", fr: "jeu d'estimation, sens du nombre, test de perception, combien de points" },
  },
  prisme: {
    title: { en: "Prism — remember a colour, rebuild it", fr: "Prisme — mémorisez une couleur, recréez-la" },
    intro: { en: "A colour appears for a few seconds. Then rebuild it from memory with a hue strip and a colour pad. Colour memory is notoriously slippery: we drift towards “typical” shades, and Prism shows you exactly how far.", fr: "Une couleur apparaît quelques secondes. Recréez-la de mémoire avec une bande de teintes et un nuancier. La mémoire des couleurs est notoirement glissante : on dérive vers des teintes « typiques », et Prisme montre exactement de combien." },
    scoring: { en: "The difference is measured with CIEDE2000, the standard model of human colour perception. A nearly invisible difference scores 100.", fr: "L'écart est mesuré avec CIEDE2000, le modèle de référence de la perception humaine des couleurs. Une différence quasi invisible vaut 100." },
    tips: { en: ["Name the colour in your head (“dusty teal”).", "Set the hue first, then brightness and saturation.", "Keyboard: the hue and colour pad are sliders driven by arrow keys."], fr: ["Nommez la couleur dans votre tête (« bleu canard poudré »).", "Réglez d'abord la teinte, puis la luminosité et la saturation.", "Au clavier : la teinte et le nuancier se pilotent aux flèches."] },
    keywords: { en: "colour memory game, colour matching game, hue test", fr: "jeu de mémoire des couleurs, jeu de couleur, test de teinte" },
  },
  diapason: {
    title: { en: "Diapason — match a pitch by ear", fr: "Diapason — retrouvez une note à l'oreille" },
    intro: { en: "Listen to a tone, then find it again on a slider. No music theory required: just your ear. Three rounds: a pure tone, a richer timbre and a very short note.", fr: "Écoutez un son, puis retrouvez-le sur un curseur. Aucun solfège nécessaire : seulement votre oreille. Trois manches : un son pur, un timbre plus riche et une note très brève." },
    scoring: { en: "Measured in cents (a semitone = 100 cents): 100 within ±15 cents, 0 beyond 400.", fr: "Mesuré en cents (un demi-ton = 100 cents) : 100 à ±15 cents, 0 au-delà de 400." },
    tips: { en: ["Hum the note before moving the slider.", "Use headphones in a quiet place.", "Fine-tune with the arrow keys."], fr: ["Fredonnez la note avant de bouger le curseur.", "Utilisez un casque dans un endroit calme.", "Affinez avec les flèches du clavier."] },
    keywords: { en: "pitch game, ear training game, perfect pitch test", fr: "jeu d'oreille, entraînement auditif, test d'oreille absolue" },
  },
  frise: {
    title: { en: "Timeline — put five events in order", fr: "Frise — remettez cinq événements dans l'ordre" },
    intro: { en: "Five moments from history, science and culture, shuffled. Drag them into chronological order. Some are centuries apart; others only a few years — and those are the ones that hurt.", fr: "Cinq moments d'histoire, de science et de culture, mélangés. Remettez-les dans l'ordre chronologique. Certains sont séparés par des siècles ; d'autres par quelques années — ce sont eux qui font mal." },
    scoring: { en: "10 points for each pair of events in the right order (10 pairs, 100 points).", fr: "10 points par paire d'événements dans le bon ordre (10 paires, 100 points)." },
    tips: { en: ["Anchor the one you're sure of, then place the others around it.", "Think about what had to exist first.", "Use the Up/Down buttons if dragging is awkward."], fr: ["Ancrez celui dont vous êtes sûr, puis placez les autres autour.", "Demandez-vous ce qui devait exister avant.", "Utilisez les boutons Monter/Descendre si le glisser est peu pratique."] },
    keywords: { en: "timeline game, history quiz, chronology game", fr: "jeu de frise chronologique, quiz histoire, jeu de chronologie" },
  },
  millesime: {
    title: { en: "Vintage — guess the year", fr: "Millésime — devinez l'année" },
    intro: { en: "One event, one slider, one year to find. From antiquity to last decade, Vintage asks the simplest question in history: when?", fr: "Un événement, un curseur, une année à trouver. De l'Antiquité à la décennie dernière, Millésime pose la question la plus simple de l'histoire : quand ?" },
    scoring: { en: "The tolerance follows the era: about a year for recent history, about a century for antiquity.", fr: "La tolérance suit l'époque : environ un an pour l'histoire récente, environ un siècle pour l'Antiquité." },
    tips: { en: ["Place the event relative to something you know for sure.", "Arrow keys move the year one by one."], fr: ["Situez l'événement par rapport à un repère sûr.", "Les flèches déplacent l'année une par une."] },
    keywords: { en: "guess the year game, history date quiz", fr: "jeu deviner l'année, quiz dates histoire" },
  },
  echelle: {
    title: { en: "Scale — estimate real-world quantities", fr: "Échelle — estimez des grandeurs réelles" },
    intro: { en: "How tall is it? How heavy? How many? Scale asks for one number on a logarithmic slider, where being ten times off is the real danger. A game about orders of magnitude, with sources after every answer.", fr: "Quelle hauteur ? Quel poids ? Combien ? Échelle demande un nombre sur un curseur logarithmique, où se tromper d'un facteur dix est le vrai danger. Un jeu d'ordres de grandeur, avec la source après chaque réponse." },
    scoring: { en: "Error is measured as a ratio. 0 points beyond ×10.", fr: "L'écart est mesuré en proportion. 0 point au-delà d'un facteur 10." },
    tips: { en: ["Find the right order of magnitude first, then refine.", "Compare with a quantity you know (a bus, a litre, a city)."], fr: ["Trouvez d'abord le bon ordre de grandeur, puis affinez.", "Comparez avec une grandeur connue (un bus, un litre, une ville)."] },
    keywords: { en: "estimation quiz, order of magnitude game, numbers game", fr: "quiz d'estimation, jeu des ordres de grandeur, jeu de chiffres" },
  },
  duel: {
    title: { en: "Duel — which is bigger, and by how much?", fr: "Duel — lequel est le plus grand, et de combien ?" },
    intro: { en: "Two questions, each hiding a number: the height of a tower, the population of a country, the speed of an animal. Pick the larger one, then say by how much. Easy to call the winner; much harder to judge the gap.", fr: "Deux questions, chacune cache un nombre : la hauteur d'une tour, la population d'un pays, la vitesse d'un animal. Choisissez la plus grande, puis dites de combien. Désigner le gagnant est facile ; juger l'écart l'est beaucoup moins." },
    scoring: { en: "Half the points for the right side, the rest for the right gap, with partial credit for a neighbouring one.", fr: "La moitié des points pour le bon côté, le reste pour le bon écart, avec une partie des points pour un écart voisin." },
    tips: { en: ["Trust your first instinct for the side; think harder about the factor."], fr: ["Fiez-vous à votre instinct pour le côté ; réfléchissez davantage au facteur."] },
    keywords: { en: "comparison game, higher or lower game, which is bigger quiz", fr: "jeu de comparaison, plus ou moins, quiz lequel est le plus grand" },
  },
  mosaique: {
    title: { en: "Mosaic — memorise the lit tiles", fr: "Mosaïque — mémorisez les cases allumées" },
    intro: { en: "A grid lights up for a few seconds, then goes dark. Tap the same tiles back. Visual working memory, the kind that lets you remember where you put your keys.", fr: "Une grille s'allume quelques secondes, puis s'éteint. Touchez les mêmes cases. La mémoire de travail visuelle, celle qui vous rappelle où sont vos clés." },
    scoring: { en: "Right tiles minus wrong tiles, over the number of lit tiles.", fr: "Cases justes moins cases fausses, rapportées au nombre de cases allumées." },
    tips: { en: ["Look for shapes: a corner, a line, a letter.", "Every wrong tile cancels a right one, so don't guess wildly."], fr: ["Cherchez des formes : un coin, une ligne, une lettre.", "Chaque case fausse annule une juste : ne tentez pas au hasard."] },
    keywords: { en: "memory game, visual memory test, pattern memory", fr: "jeu de mémoire, test de mémoire visuelle, mémoire des motifs" },
  },
  echo: {
    title: { en: "Echo — repeat the sequence", fr: "Écho — répétez la séquence" },
    intro: { en: "Five pads light up and sing in sequence. Play it back. Each round is longer than the last. Sight and sound together make the sequence easier to hold — or harder, when they don't line up in your head.", fr: "Cinq touches s'allument et chantent l'une après l'autre. Rejouez la suite. Chaque manche est plus longue que la précédente. L'image et le son ensemble aident à retenir — ou embrouillent quand ils se mélangent dans la tête." },
    scoring: { en: "100 for the exact sequence; otherwise the longest run of notes in the right order, minus a small penalty.", fr: "100 pour la suite exacte ; sinon la plus longue suite de notes dans le bon ordre, moins une petite pénalité." },
    tips: { en: ["Group the notes in twos or threes.", "Playable with keyboard: Tab to a pad, Enter to play it."], fr: ["Regroupez les notes par deux ou trois.", "Jouable au clavier : Tab jusqu'à une touche, Entrée pour la jouer."] },
    keywords: { en: "sequence memory game, simon game online, memory span test", fr: "jeu de mémoire de séquence, jeu de simon en ligne, test d'empan" },
  },
};

/** Textes de la page d'un jeu dans la langue demandée (le néerlandais vient de seo.nl.ts). */
export function seoText(g: GameId, L: Locale) {
  if (L === "nl") return GAME_SEO_NL[g];
  const s = GAME_SEO[g];
  return { title: s.title[L], intro: s.intro[L], scoring: s.scoring[L], keywords: s.keywords[L], tips: s.tips[L] };
}
