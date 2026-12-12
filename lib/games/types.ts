import type { Rng } from "../rng";
import type { Locale } from "../i18n";

export type GameId = "boussole" | "globe" | "nuee" | "prisme" | "diapason" | "frise" | "millesime" | "echelle" | "duel" | "mosaique" | "echo";

/**
 * Familles de compétences : chaque édition propose UN jeu par famille, et le jeu change d'un jour à l'autre
 * (ex. Perception : les points un jour, les couleurs le lendemain, le son le surlendemain).
 */
export type Family = "lieux" | "perception" | "temps" | "grandeurs" | "memoire";
export const FAMILY_ORDER: Family[] = ["lieux", "perception", "temps", "grandeurs", "memoire"];
export const FAMILIES: Record<Family, GameId[]> = {
  lieux: ["boussole", "globe"],
  perception: ["nuee", "prisme", "diapason"],
  temps: ["frise", "millesime"],
  grandeurs: ["echelle", "duel"],
  memoire: ["mosaique", "echo"],
};
export const familyOf = (g: GameId): Family => FAMILY_ORDER.find((f) => FAMILIES[f].includes(g))!;
/** Tous les jeux (pages, statistiques, classements par jeu). */
export const GAME_ORDER: GameId[] = FAMILY_ORDER.flatMap((f) => FAMILIES[f]);
/** Composition des éditions figées avant la rotation (v1/v2). */
export const LEGACY_ORDER: GameId[] = ["boussole", "nuee", "frise", "echelle", "prisme"];
/** Nombre de jeux dans une édition et dans les défis bonus. */
export const DAILY_COUNT = 5, BONUS_COUNT = 3;

export interface GenContext {
  date: string;
  rng: Rng;
  /** Identifiants de contenus utilisés récemment (anti-répétition). */
  recentlyUsed: Set<string>;
  /** Contenus ajoutés par l'administration (en plus des banques intégrées). */
  extraBank: unknown[];
}

export interface Evaluation<F = unknown> {
  /** La manche est-elle terminée (plus aucune tentative) ? */
  done: boolean;
  /** Précision 0..1 (comptée seulement quand done). */
  acc: number;
  /** Retour intermédiaire (ex. Balance : formes justes). */
  feedback?: F;
}

export interface GameModule<Full = any, Public = any, Answer = any, Reveal = any> {
  id: GameId;
  /** Nombre de manches dans le jeu. */
  rounds(full: Full): number;
  generate(ctx: GenContext): Full;
  /** Version publique, SANS aucune réponse. */
  toPublic(full: Full, L?: Locale): Public;
  /** Valide/normalise une réponse brute venant du client ; null si invalide. */
  parseAnswer(full: Full, round: number, raw: unknown): Answer | null;
  evaluate(full: Full, round: number, answer: Answer, previous: Answer[]): Evaluation;
  /** Données révélées une fois la manche terminée. */
  reveal(full: Full, round: number, L?: Locale): Reveal;
  /** Contrôles éditoriaux (avertissements) pour l'admin. */
  verify(full: Full): string[];
  /** Identifiants de contenus utilisés (anti-répétition). */
  usedItems(full: Full): string[];
  /** La manche nécessite-t-elle un « démarrage » serveur (contenu à durée de vue limitée) ? */
  needsStart?: boolean;
}

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
