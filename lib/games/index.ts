import { boussole } from "./boussole";
import { diapason } from "./diapason";
import { duel } from "./duel";
import { echelle } from "./echelle";
import { echo } from "./echo";
import { frise } from "./frise";
import { globe } from "./globe";
import { millesime } from "./millesime";
import { mosaique } from "./mosaique";
import { nuee } from "./nuee";
import { prisme } from "./prisme";
import type { GameId, GameModule } from "./types";
export { GAME_ORDER, LEGACY_ORDER, FAMILIES, FAMILY_ORDER, familyOf, type GameId, type Family } from "./types";

export const GAMES: Record<GameId, GameModule> = { boussole, globe, nuee, prisme, diapason, frise, millesime, echelle, duel, mosaique, echo };
export const isGameId = (x: unknown): x is GameId => typeof x === "string" && Object.prototype.hasOwnProperty.call(GAMES, x);

/** Banque de contenus partagée : un jeu peut puiser dans la banque d'un autre (mêmes villes, événements, grandeurs). */
export const BANK_OF: Partial<Record<GameId, GameId>> = { globe: "boussole", millesime: "frise", duel: "echelle" };
export const bankGame = (g: GameId): GameId => BANK_OF[g] ?? g;

import { CITIES } from "../content/cities";
import { EVENTS } from "../content/events";
import { QUANTITIES } from "../content/quantities";
/**
 * Fenêtre anti-répétition (en jours) selon la taille de la banque :
 * on évite de reprendre un contenu tant que ~80 % du stock n'a pas tourné.
 * Les jeux d'une même famille partagent une banque et se relaient : on raisonne en contenus consommés
 * par jour pour la famille (Temps : 5 ou 3 événements, ~4/jour ; Grandeurs : 3 ou 6 grandeurs, ~4,5/jour).
 */
export function repeatWindow(id: GameId, extraCount = 0): number {
  if (id === "frise" || id === "millesime") return Math.max(7, Math.floor(((EVENTS.length + extraCount) / 4) * 0.8));
  if (id === "echelle") return Math.max(7, Math.floor(((QUANTITIES.length + extraCount) / 1.5) * 0.8)); // un jour sur deux, 3 grandeurs
  if (id === "duel") return 7;
  if (id === "globe") return Math.max(14, Math.floor(((CITIES.length + extraCount) / 1.5) * 0.8));
  if (id === "boussole") return 180;
  return 0;
}
