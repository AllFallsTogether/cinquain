import { familyOf, type Family, type GameId } from "./types";
import type { Locale } from "../i18n";

interface MetaText { name: string; skill: string; tagline: string; rules: string[]; steps: [string, string, string] }
interface Meta { color: string; emoji: string; square: string; rounds: number; en: MetaText; fr: MetaText; nl: MetaText }

/** Métadonnées d'affichage (partagées client/serveur, sans aucune réponse). */
export const GAMES_META: Record<GameId, Meta> = {
  boussole: {
    color: "var(--c-boussole)", emoji: "🧭", square: "🟩", rounds: 3,
    en: { name: "Compass", skill: "Sense of direction", tagline: "Point the way — on a round Earth.",
      rules: ["You're standing in the first city.", "Turn the needle towards the second one, along the shortest path on the globe.", "Careful: flat maps lie."],
      steps: ["You're in Paris", "Aim at Tokyo", "The globe reveals the truth"] },
    fr: { name: "Boussole", skill: "Orientation", tagline: "Visez la bonne direction, sur une Terre ronde.",
      rules: ["Vous êtes dans la première ville.", "Orientez l'aiguille vers la seconde, en suivant le plus court chemin sur le globe.", "Attention : les cartes plates trompent."],
      steps: ["Vous êtes à Paris", "Visez Tokyo", "Le globe révèle la vérité"] },
    nl: { name: "Kompas", skill: "Richtingsgevoel", tagline: "Wijs de weg, op een ronde aarde.",
      rules: ["Je staat in de eerste stad.", "Draai de naald naar de tweede, langs de kortste weg over de wereldbol.", "Opgelet: platte kaarten liegen."],
      steps: ["Je bent in Parijs", "Mik op Tokio", "De wereldbol onthult de waarheid"] },
  },
  nuee: {
    color: "var(--c-nuee)", emoji: "✳️", square: "🟦", rounds: 3,
    en: { name: "Swarm", skill: "Perception", tagline: "Two seconds to size up a crowd of dots.",
      rules: ["An image flashes for 2 seconds, once.", "Guess how many dots it held.", "No time to count: trust your eye."],
      steps: ["A swarm appears", "Two seconds… gone", "Type your best guess"] },
    fr: { name: "Nuée", skill: "Perception", tagline: "Deux secondes pour estimer une foule de points.",
      rules: ["Une image apparaît pendant 2 secondes, une seule fois.", "Estimez combien de points elle contenait.", "Pas le temps de compter : fiez-vous à votre œil."],
      steps: ["Une nuée apparaît", "Deux secondes… disparue", "Tapez votre estimation"] },
    nl: { name: "Zwerm", skill: "Waarneming", tagline: "Twee seconden om een menigte stippen te schatten.",
      rules: ["Een beeld verschijnt 2 seconden, één keer.", "Raad hoeveel stippen erop stonden.", "Geen tijd om te tellen: vertrouw op je oog."],
      steps: ["Een zwerm verschijnt", "Twee seconden… weg", "Typ je beste schatting"] },
  },
  frise: {
    color: "var(--c-frise)", emoji: "🕰️", square: "🟨", rounds: 1,
    en: { name: "Timeline", skill: "Chronology", tagline: "Five moments in history, one right order.",
      rules: ["Sort the five events from oldest to newest.", "Drag the cards, or use the arrows.", "Every correctly ordered pair scores."],
      steps: ["Five shuffled events", "Drag them into order", "See the real dates"] },
    fr: { name: "Frise", skill: "Chronologie", tagline: "Cinq moments d'histoire, un seul bon ordre.",
      rules: ["Rangez les cinq événements du plus ancien au plus récent.", "Glissez les cartes, ou utilisez les flèches.", "Chaque paire bien ordonnée rapporte des points."],
      steps: ["Cinq événements mélangés", "Glissez-les dans l'ordre", "Découvrez les vraies dates"] },
    nl: { name: "Tijdlijn", skill: "Chronologie", tagline: "Vijf momenten uit de geschiedenis, één juiste volgorde.",
      rules: ["Zet de vijf gebeurtenissen van oudste naar recentste.", "Sleep de kaarten, of gebruik de pijltjes.", "Elk juist geordend paar levert punten op."],
      steps: ["Vijf geschudde gebeurtenissen", "Sleep ze in volgorde", "Ontdek de echte jaartallen"] },
  },
  echelle: {
    color: "var(--c-echelle)", emoji: "📏", square: "🟥", rounds: 3,
    en: { name: "Scale", skill: "Orders of magnitude", tagline: "Three questions, one rule: get the magnitude right.",
      rules: ["Slide to your estimate.", "The scale is logarithmic: each mark multiplies by 10.", "Within a factor of 2 is already great."],
      steps: ["A wild question", "Slide across powers of ten", "How close were you?"] },
    fr: { name: "Échelle", skill: "Ordres de grandeur", tagline: "Trois questions, une règle : le bon ordre de grandeur.",
      rules: ["Placez le curseur sur votre estimation.", "L'échelle est logarithmique : chaque graduation multiplie par 10.", "Viser juste à un facteur 2 près, c'est déjà très bien."],
      steps: ["Une question folle", "Glissez entre les puissances de dix", "À quel point étiez-vous proche ?"] },
    nl: { name: "Schaal", skill: "Grootteordes", tagline: "Drie vragen, één regel: zit juist qua grootteorde.",
      rules: ["Schuif naar je schatting.", "De schaal is logaritmisch: elke streep vermenigvuldigt met 10.", "Binnen een factor 2 is al heel goed."],
      steps: ["Een gekke vraag", "Schuif over de machten van tien", "Hoe dicht zat je?"] },
  },
  prisme: {
    color: "var(--c-prisme)", emoji: "🎨", square: "🟦", rounds: 3,
    en: { name: "Prism", skill: "Colour memory", tagline: "See a colour for a heartbeat. Mix it back from memory.",
      rules: ["A colour appears for a few seconds, once.", "Recreate it with the hue strip and the colour pad.", "The closer to the eye, the more points."],
      steps: ["A colour flashes", "Remember it…", "Mix it back"] },
    fr: { name: "Prisme", skill: "Mémoire des couleurs", tagline: "Une couleur, un battement de cils. Recréez-la de mémoire.",
      rules: ["Une couleur apparaît quelques secondes, une seule fois.", "Recréez-la avec la bande de teintes et le nuancier.", "Plus elle est fidèle à l'œil, plus vous marquez."],
      steps: ["Une couleur apparaît", "Retenez-la…", "Recréez-la"] },
    nl: { name: "Prisma", skill: "Kleurgeheugen", tagline: "Zie een kleur, heel even. Meng ze opnieuw uit je geheugen.",
      rules: ["Een kleur verschijnt enkele seconden, één keer.", "Maak ze opnieuw met de tintstrook en het kleurvlak.", "Hoe dichter bij het oog, hoe meer punten."],
      steps: ["Een kleur flitst op", "Onthoud ze…", "Meng ze opnieuw"] },
  },
  globe: {
    color: "var(--c-globe)", emoji: "🌍", square: "🟩", rounds: 3,
    en: { name: "Globe", skill: "Geography", tagline: "Spin the planet. Drop the pin.",
      rules: ["A city is named.", "Spin the globe and tap where you think it is — no borders, no labels.", "Within 75 km scores in full."],
      steps: ["A city is named", "Spin the globe", "Drop your pin"] },
    fr: { name: "Globe", skill: "Géographie", tagline: "Faites tourner la planète. Plantez l'épingle.",
      rules: ["Une ville est annoncée.", "Faites tourner le globe et touchez l'endroit où elle se trouve : ni frontières, ni noms.", "À moins de 75 km, le score est plein."],
      steps: ["Une ville est annoncée", "Faites tourner le globe", "Plantez l'épingle"] },
    nl: { name: "Globe", skill: "Aardrijkskunde", tagline: "Draai de planeet. Prik de speld.",
      rules: ["Er wordt een stad genoemd.", "Draai de wereldbol en tik waar je denkt dat ze ligt — geen grenzen, geen namen.", "Binnen 75 km krijg je de volle score."],
      steps: ["Er wordt een stad genoemd", "Draai de wereldbol", "Prik je speld"] },
  },
  diapason: {
    color: "var(--c-diapason)", emoji: "🎵", square: "🟦", rounds: 3,
    en: { name: "Pitch", skill: "Pitch memory", tagline: "Hear a tone once. Tune it back by ear.",
      rules: ["A tone plays — you can hear it twice at most.", "Slide to retune it: the slider plays your own tone.", "Within a semitone already scores well."],
      steps: ["Listen to the tone", "Slide to tune", "Compare the hertz"] },
    fr: { name: "Diapason", skill: "Mémoire des sons", tagline: "Un son, une fois. Retrouvez sa hauteur à l'oreille.",
      rules: ["Un son est joué : deux écoutes au maximum.", "Glissez pour le reproduire : le curseur joue votre propre son.", "À un demi-ton près, c'est déjà un bon score."],
      steps: ["Écoutez le son", "Glissez pour l'accorder", "Comparez les hertz"] },
    nl: { name: "Stemvork", skill: "Toongeheugen", tagline: "Hoor een toon één keer. Stem hem op het gehoor terug.",
      rules: ["Er klinkt een toon — je mag hem hoogstens twee keer horen.", "Schuif om hem na te bootsen: de schuifregelaar speelt je eigen toon.", "Binnen een halve toon scoor je al goed."],
      steps: ["Luister naar de toon", "Schuif om te stemmen", "Vergelijk de hertz"] },
  },
  millesime: {
    color: "var(--c-millesime)", emoji: "📅", square: "🟨", rounds: 3,
    en: { name: "Vintage", skill: "Dates", tagline: "One event, one year. How close can you get?",
      rules: ["An event is named.", "Set the year you think it happened.", "The tolerance grows with age: a recent date must be precise."],
      steps: ["An event is named", "Set the year", "See how far off you were"] },
    fr: { name: "Millésime", skill: "Dates", tagline: "Un événement, une année. À combien près ?",
      rules: ["Un événement est annoncé.", "Indiquez l'année où il a eu lieu.", "La tolérance grandit avec l'ancienneté : une date récente doit être précise."],
      steps: ["Un événement est annoncé", "Réglez l'année", "Mesurez l'écart"] },
    nl: { name: "Jaartal", skill: "Datums", tagline: "Eén gebeurtenis, één jaar. Hoe dichtbij kom je?",
      rules: ["Er wordt een gebeurtenis genoemd.", "Stel het jaar in waarin ze volgens jou plaatsvond.", "De marge groeit met de ouderdom: een recente datum moet precies zijn."],
      steps: ["Er wordt een gebeurtenis genoemd", "Stel het jaar in", "Zie hoe ver je ernaast zat"] },
  },
  duel: {
    color: "var(--c-duel)", emoji: "⚖️", square: "🟥", rounds: 3,
    en: { name: "Duel", skill: "Comparison", tagline: "Two quantities face off. Which wins — and by how much?",
      rules: ["Two questions, each with a hidden number.", "Pick the larger one.", "Then say by how much: the right gap doubles your points."],
      steps: ["Two quantities", "Pick the larger", "Guess the gap"] },
    fr: { name: "Duel", skill: "Comparaison", tagline: "Deux grandeurs s'affrontent. Laquelle gagne, et de combien ?",
      rules: ["Deux questions, chacune cache un nombre.", "Choisissez la plus grande.", "Puis l'écart : le bon écart double vos points."],
      steps: ["Deux grandeurs", "Choisissez la plus grande", "Estimez l'écart"] },
    nl: { name: "Duel", skill: "Vergelijken", tagline: "Twee grootheden nemen het tegen elkaar op. Welke wint, en met hoeveel?",
      rules: ["Twee vragen, elk met een verborgen getal.", "Kies de grootste.", "Zeg dan met hoeveel: het juiste verschil verdubbelt je punten."],
      steps: ["Twee grootheden", "Kies de grootste", "Raad het verschil"] },
  },
  mosaique: {
    color: "var(--c-mosaique)", emoji: "▦", square: "🟪", rounds: 3,
    en: { name: "Mosaic", skill: "Visual memory", tagline: "A pattern lights up. Rebuild it from memory.",
      rules: ["Some tiles light up for a few seconds.", "Tap the same tiles back.", "Every wrong tile costs a right one."],
      steps: ["Tiles light up", "Remember the pattern", "Rebuild it"] },
    fr: { name: "Mosaïque", skill: "Mémoire visuelle", tagline: "Un motif s'allume. Reconstruisez-le de mémoire.",
      rules: ["Des cases s'allument quelques secondes.", "Touchez les mêmes cases.", "Chaque case fausse annule une case juste."],
      steps: ["Des cases s'allument", "Retenez le motif", "Reconstruisez-le"] },
    nl: { name: "Mozaïek", skill: "Visueel geheugen", tagline: "Een patroon licht op. Bouw het na uit je geheugen.",
      rules: ["Enkele vakjes lichten een paar seconden op.", "Tik dezelfde vakjes opnieuw aan.", "Elk fout vakje kost een juist vakje."],
      steps: ["Vakjes lichten op", "Onthoud het patroon", "Bouw het na"] },
  },
  echo: {
    color: "var(--c-echo)", emoji: "◉", square: "🟪", rounds: 3,
    en: { name: "Echo", skill: "Sequence memory", tagline: "Lights and notes in a row. Play them back.",
      rules: ["Five pads play a sequence, light and sound.", "Play it back in the same order.", "It works muted too: follow the lights."],
      steps: ["Watch the sequence", "Hold it in mind", "Play it back"] },
    fr: { name: "Écho", skill: "Mémoire des suites", tagline: "Des lumières et des notes. Rejouez-les.",
      rules: ["Cinq touches jouent une suite, en lumière et en son.", "Rejouez-la dans le même ordre.", "Sans le son aussi : suivez les lumières."],
      steps: ["Regardez la suite", "Gardez-la en tête", "Rejouez-la"] },
    nl: { name: "Echo", skill: "Reeksgeheugen", tagline: "Lichtjes en noten na elkaar. Speel ze na.",
      rules: ["Vijf toetsen spelen een reeks, met licht en geluid.", "Speel ze in dezelfde volgorde na.", "Ook zonder geluid: volg de lichtjes."],
      steps: ["Bekijk de reeks", "Hou ze vast in je hoofd", "Speel ze na"] },
  },
};

/** Familles : nom et carré de partage communs à tous leurs jeux. */
export const FAMILY_META: Record<Family, { square: string; en: string; fr: string; nl: string }> = {
  lieux: { square: "🟩", en: "Places", fr: "Lieux", nl: "Plaatsen" },
  perception: { square: "🟦", en: "Perception", fr: "Perception", nl: "Waarneming" },
  temps: { square: "🟨", en: "Time", fr: "Temps", nl: "Tijd" },
  grandeurs: { square: "🟥", en: "Magnitudes", fr: "Grandeurs", nl: "Grootheden" },
  memoire: { square: "🟪", en: "Memory", fr: "Mémoire", nl: "Geheugen" },
};
export const familyName = (g: GameId, L: Locale) => FAMILY_META[familyOf(g)][L];

export const gameMeta = (g: GameId, L: Locale) => ({ ...GAMES_META[g], ...GAMES_META[g][L] });
export const gameName = (g: GameId, L: Locale) => GAMES_META[g][L].name;

/** Titres du jour selon le score total (sur 500), dans l'esprit d'un poème. */
export const TITLES = [
  { min: 470, id: "masterpiece", en: "Masterpiece", fr: "Chef-d'œuvre", nl: "Meesterwerk" },
  { min: 420, id: "sonnet", en: "Sonnet", fr: "Sonnet", nl: "Sonnet" },
  { min: 360, id: "ode", en: "Ode", fr: "Ode", nl: "Ode" },
  { min: 290, id: "stanza", en: "Stanza", fr: "Strophe", nl: "Strofe" },
  { min: 210, id: "rhyme", en: "Rhyme", fr: "Rime", nl: "Rijm" },
  { min: 120, id: "free-verse", en: "Free verse", fr: "Vers libre", nl: "Vrij vers" },
  { min: 0, id: "draft", en: "Draft", fr: "Brouillon", nl: "Kladversie" },
] as const;
export const titleOf = (total: number) => TITLES.find((t) => total >= t.min)!;
export const titleFor = (total: number, L: Locale = "en") => titleOf(total)[L];
