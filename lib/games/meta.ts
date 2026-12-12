import type { GameId } from "./types";
import type { Locale } from "../i18n";

interface MetaText { name: string; skill: string; tagline: string; rules: string[]; steps: [string, string, string] }
interface Meta { color: string; emoji: string; square: string; rounds: number; en: MetaText; fr: MetaText }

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
  },
  nuee: {
    color: "var(--c-nuee)", emoji: "✳️", square: "🟦", rounds: 3,
    en: { name: "Swarm", skill: "Perception", tagline: "Two seconds to size up a crowd of dots.",
      rules: ["An image flashes for 2 seconds, once.", "Guess how many dots it held.", "No time to count: trust your eye."],
      steps: ["A swarm appears", "Two seconds… gone", "Type your best guess"] },
    fr: { name: "Nuée", skill: "Perception", tagline: "Deux secondes pour estimer une foule de points.",
      rules: ["Une image apparaît pendant 2 secondes, une seule fois.", "Estimez combien de points elle contenait.", "Pas le temps de compter : fiez-vous à votre œil."],
      steps: ["Une nuée apparaît", "Deux secondes… disparue", "Tapez votre estimation"] },
  },
  frise: {
    color: "var(--c-frise)", emoji: "🕰️", square: "🟨", rounds: 1,
    en: { name: "Timeline", skill: "Chronology", tagline: "Five moments in history, one right order.",
      rules: ["Sort the five events from oldest to newest.", "Drag the cards, or use the arrows.", "Every correctly ordered pair scores."],
      steps: ["Five shuffled events", "Drag them into order", "See the real dates"] },
    fr: { name: "Frise", skill: "Chronologie", tagline: "Cinq moments d'histoire, un seul bon ordre.",
      rules: ["Rangez les cinq événements du plus ancien au plus récent.", "Glissez les cartes, ou utilisez les flèches.", "Chaque paire bien ordonnée rapporte des points."],
      steps: ["Cinq événements mélangés", "Glissez-les dans l'ordre", "Découvrez les vraies dates"] },
  },
  echelle: {
    color: "var(--c-echelle)", emoji: "📏", square: "🟥", rounds: 3,
    en: { name: "Scale", skill: "Orders of magnitude", tagline: "Three questions, one rule: get the magnitude right.",
      rules: ["Slide to your estimate.", "The scale is logarithmic: each mark multiplies by 10.", "Within a factor of 2 is already great."],
      steps: ["A wild question", "Slide across powers of ten", "How close were you?"] },
    fr: { name: "Échelle", skill: "Ordres de grandeur", tagline: "Trois questions, une règle : le bon ordre de grandeur.",
      rules: ["Placez le curseur sur votre estimation.", "L'échelle est logarithmique : chaque graduation multiplie par 10.", "Viser juste à un facteur 2 près, c'est déjà très bien."],
      steps: ["Une question folle", "Glissez entre les puissances de dix", "À quel point étiez-vous proche ?"] },
  },
  prisme: {
    color: "var(--c-prisme)", emoji: "🎨", square: "🟪", rounds: 3,
    en: { name: "Prism", skill: "Colour memory", tagline: "See a colour for a heartbeat. Mix it back from memory.",
      rules: ["A colour appears for a few seconds, once.", "Recreate it with the hue strip and the colour pad.", "The closer to the eye, the more points."],
      steps: ["A colour flashes", "Remember it…", "Mix it back"] },
    fr: { name: "Prisme", skill: "Mémoire des couleurs", tagline: "Une couleur, un battement de cils. Recréez-la de mémoire.",
      rules: ["Une couleur apparaît quelques secondes, une seule fois.", "Recréez-la avec la bande de teintes et le nuancier.", "Plus elle est fidèle à l'œil, plus vous marquez."],
      steps: ["Une couleur apparaît", "Retenez-la…", "Recréez-la"] },
  },
};

export const gameMeta = (g: GameId, L: Locale) => ({ ...GAMES_META[g], ...GAMES_META[g][L] });
export const gameName = (g: GameId, L: Locale) => GAMES_META[g][L].name;

/** Titres du jour selon le score total (sur 500), dans l'esprit d'un poème. */
export const TITLES = [
  { min: 470, id: "masterpiece", en: "Masterpiece", fr: "Chef-d'œuvre" },
  { min: 420, id: "sonnet", en: "Sonnet", fr: "Sonnet" },
  { min: 360, id: "ode", en: "Ode", fr: "Ode" },
  { min: 290, id: "stanza", en: "Stanza", fr: "Strophe" },
  { min: 210, id: "rhyme", en: "Rhyme", fr: "Rime" },
  { min: 120, id: "free-verse", en: "Free verse", fr: "Vers libre" },
  { min: 0, id: "draft", en: "Draft", fr: "Brouillon" },
] as const;
export const titleOf = (total: number) => TITLES.find((t) => total >= t.min)!;
export const titleFor = (total: number, L: Locale = "en") => titleOf(total)[L];
