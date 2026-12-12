import "server-only";
import { BONUS_ORDER, GAMES, GAME_ORDER, repeatWindow, type GameId } from "../games";
import type { Locale } from "../i18n";
import { createRng } from "../rng";
import { addDays, editionDate, editionNumber, isValidDate } from "../time";
import { q } from "./db";

export interface DayPayload {
  version: 1 | 2;
  games: Record<GameId, any>;
  used: Record<GameId, string[]>;
  /** Défis bonus (Premium) : jeux à contenu illimité, générés avec un autre sel. */
  bonus?: Partial<Record<GameId, any>>;
}
export interface DayRecord { date: string; number: number; payload: DayPayload; status: string; notes: string | null }

/** Nombre max de jours générables à l'avance. */
export const MAX_FUTURE_DAYS = 90;

function seedSecret() {
  const s = process.env.SEED_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SEED_SECRET manquant en production");
  return s || "dev-seed";
}

async function bankFor(game: GameId): Promise<unknown[]> {
  const rows = await q<{ data: unknown }>("select data from bank_items where game = $1 and active order by created_at", [game]);
  return rows.map((r) => r.data);
}

async function recentlyUsed(date: string, game: GameId, extraCount: number): Promise<Set<string>> {
  const win = repeatWindow(game, extraCount);
  if (!win) return new Set();
  const rows = await q<{ used: string[] | null }>(
    "select payload->'used'->$3::text as used from days where date < $1::date and date >= $2::date",
    [date, addDays(date, -win), game],
  );
  return new Set(rows.flatMap((r) => r.used ?? []));
}

export async function generateGame(date: string, game: GameId, salt = "") {
  const extra = await bankFor(game);
  const full = GAMES[game].generate({
    date, rng: createRng(`${seedSecret()}|${date}|${game}${salt ? "|" + salt : ""}`),
    recentlyUsed: await recentlyUsed(date, game, extra.length), extraBank: extra,
  });
  return full;
}

export async function buildPayload(date: string): Promise<DayPayload> {
  const games = {} as Record<GameId, any>, used = {} as Record<GameId, string[]>;
  for (const id of GAME_ORDER) {
    games[id] = await generateGame(date, id);
    used[id] = GAMES[id].usedItems(games[id]);
  }
  return { version: 2, games, used, bonus: await buildBonus(date) };
}

async function buildBonus(date: string) {
  const bonus: Partial<Record<GameId, any>> = {};
  for (const id of BONUS_ORDER) bonus[id] = await generateGame(date, id, "bonus");
  return bonus;
}

const SELECT = "select date::text as date, number, payload, status, notes from days";

export async function readDay(date: string): Promise<DayRecord | null> {
  const rows = await q<DayRecord>(`${SELECT} where date = $1::date`, [date]);
  return rows[0] ?? null;
}

/**
 * Renvoie la journée, en la générant et en la figeant si nécessaire.
 * L'insertion « on conflict do nothing » garantit qu'en cas de requêtes simultanées,
 * une seule version est conservée et servie à tous.
 */
export async function getOrCreateDay(date: string): Promise<DayRecord> {
  if (!isValidDate(date)) throw new Error("Date invalide");
  const existing = await readDay(date);
  if (existing) return upgradeDay(existing);
  const payload = await buildPayload(date);
  await q("insert into days (date, number, payload) values ($1::date, $2, $3::jsonb) on conflict (date) do nothing", [date, editionNumber(date), JSON.stringify(payload)]);
  return (await readDay(date))!;
}

/**
 * Mise à niveau d'une journée figée par une version antérieure (jeu ajouté, défis bonus) :
 * on complète sans jamais modifier un jeu existant.
 */
async function upgradeDay(day: DayRecord): Promise<DayRecord> {
  const missing = GAME_ORDER.filter((g) => !day.payload.games?.[g]);
  const needsBonus = !day.payload.bonus || BONUS_ORDER.some((g) => !day.payload.bonus![g]);
  if (!missing.length && !needsBonus) return day;
  const payload = { ...day.payload, games: { ...day.payload.games }, used: { ...day.payload.used } };
  for (const g of missing) {
    payload.games[g] = await generateGame(day.date, g);
    payload.used[g] = GAMES[g].usedItems(payload.games[g]);
  }
  if (needsBonus) payload.bonus = { ...(await buildBonus(day.date)), ...(day.payload.bonus ?? {}) };
  payload.version = 2;
  await q("update days set payload = $2::jsonb, updated_at = now() where date = $1::date", [day.date, JSON.stringify(payload)]);
  return { ...day, payload };
}

/** Pré-génère une plage de journées, dans l'ordre (l'anti-répétition dépend des jours précédents). */
export async function ensureDays(from: string, count: number) {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = addDays(from, i);
    if (addDays(editionDate(), MAX_FUTURE_DAYS) < d) break;
    await getOrCreateDay(d);
    out.push(d);
  }
  return out;
}

export function verifyPayload(p: DayPayload) {
  const warnings: string[] = [];
  for (const id of GAME_ORDER) {
    try { warnings.push(...GAMES[id].verify(p.games[id]).map((w) => `[${id}] ${w}`)); }
    catch (e) { warnings.push(`[${id}] contenu illisible : ${(e as Error).message}`); }
  }
  return warnings;
}

export function publicDay(day: DayRecord, L: Locale, bonus = false) {
  const games = {} as Record<GameId, unknown>;
  const order = bonus ? BONUS_ORDER : GAME_ORDER;
  const src = bonus ? day.payload.bonus ?? {} : day.payload.games;
  for (const id of order) games[id] = GAMES[id].toPublic(src[id], L);
  return { date: day.date, number: day.number, games };
}
