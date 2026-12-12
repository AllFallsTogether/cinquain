import { createRng } from "../rng";
import { diffDays } from "../time";
import { FAMILIES, FAMILY_ORDER, GAME_ORDER, BONUS_COUNT, type Family, type GameId } from "./types";

const ANCHOR = "2026-01-01";

/** Permutation déterministe des jeux d'une famille pour un « cycle » donné. */
function cyclePerm(secret: string, family: Family, cycle: number): GameId[] {
  const rng = createRng(`${secret}|lineup|${family}|${cycle}`);
  const games = [...FAMILIES[family]];
  for (let i = games.length - 1; i > 0; i--) { const j = rng.int(0, i); [games[i], games[j]] = [games[j], games[i]]; }
  return games;
}

/** Jeu d'une famille pour un jour : chaque jeu revient une fois par cycle, jamais deux jours de suite. */
export function familyGame(secret: string, family: Family, date: string): GameId {
  const games = FAMILIES[family], n = games.length;
  const day = diffDays(date, ANCHOR);
  if (n === 1) return games[0];
  if (n === 2) { // deux jeux : alternance stricte, phase propre à chaque déploiement
    const phase = createRng(`${secret}|lineup|${family}`).int(0, 1);
    return games[(((day + phase) % 2) + 2) % 2];
  }
  const cycle = Math.floor(day / n), pos = ((day % n) + n) % n;
  const perm = cyclePerm(secret, family, cycle);
  // le dernier jeu du cycle précédent n'est jamais modifié (seules les positions 0 et 1 le sont)
  if (perm[0] === cyclePerm(secret, family, cycle - 1)[n - 1]) [perm[0], perm[1]] = [perm[1], perm[0]];
  return perm[pos];
}

/** Les cinq jeux d'une édition, dans l'ordre des familles. */
export function lineupFor(secret: string, date: string): GameId[] {
  return FAMILY_ORDER.map((f) => familyGame(secret, f, date));
}

/** Défis bonus (Premium) : trois jeux ABSENTS de l'édition du jour, de familles différentes. */
export function bonusFor(secret: string, date: string, order: GameId[]): GameId[] {
  const rng = createRng(`${secret}|bonus-lineup|${date}`);
  const pool = GAME_ORDER.filter((g) => !order.includes(g));
  const byFamily = FAMILY_ORDER.map((f) => pool.filter((g) => FAMILIES[f].includes(g))).filter((x) => x.length);
  for (let i = byFamily.length - 1; i > 0; i--) { const j = rng.int(0, i); [byFamily[i], byFamily[j]] = [byFamily[j], byFamily[i]]; }
  const picked = byFamily.slice(0, BONUS_COUNT).map((xs) => xs[rng.int(0, xs.length - 1)]);
  return GAME_ORDER.filter((g) => picked.includes(g));
}
