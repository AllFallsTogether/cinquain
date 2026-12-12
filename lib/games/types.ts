import type { Rng } from "../rng";
import type { Locale } from "../i18n";

export type GameId = "boussole" | "nuee" | "frise" | "echelle" | "prisme";
export const GAME_ORDER: GameId[] = ["boussole", "nuee", "frise", "echelle", "prisme"];
/** Jeux à contenu illimité, utilisés pour les défis bonus (Premium). */
export const BONUS_ORDER: GameId[] = ["boussole", "nuee", "prisme"];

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
