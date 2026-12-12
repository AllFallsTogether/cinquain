import { boussole } from "./boussole";
import { echelle } from "./echelle";
import { frise } from "./frise";
import { nuee } from "./nuee";
import { prisme } from "./prisme";
import type { GameId, GameModule } from "./types";
export { GAME_ORDER, BONUS_ORDER, type GameId } from "./types";

export const GAMES: Record<GameId, GameModule> = { boussole, nuee, frise, echelle, prisme };
export const isGameId = (x: unknown): x is GameId => typeof x === "string" && x in GAMES;

import { EVENTS } from "../content/events";
import { QUANTITIES } from "../content/quantities";
/**
 * Fenêtre anti-répétition (en jours) selon la taille de la banque :
 * on évite de reprendre un contenu tant que ~80 % du stock n'a pas tourné.
 */
export function repeatWindow(id: GameId, extraCount = 0): number {
  if (id === "frise") return Math.max(7, Math.floor(((EVENTS.length + extraCount) / 5) * 0.8));
  if (id === "echelle") return Math.max(7, Math.floor(((QUANTITIES.length + extraCount) / 3) * 0.8));
  if (id === "boussole") return 180;
  return 0;
}
