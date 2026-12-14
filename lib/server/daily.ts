import "server-only";
import { GAMES, LEGACY_ORDER, bankGame, repeatWindow, type GameId } from "../games";
import { bonusFor, lineupFor } from "../games/lineup";
import type { Locale } from "../i18n";
import { createRng } from "../rng";
import { addDays, editionDate, editionNumber, isValidDate, worldDates } from "../time";
import { q } from "./db";

export interface DayPayload {
  version: 1 | 2 | 3;
  /** Les cinq jeux de l'édition (un par famille), dans l'ordre de jeu. Absent avant la v3 : LEGACY_ORDER. */
  order?: GameId[];
  /** Les trois défis bonus (jeux absents de l'édition). */
  bonusOrder?: GameId[];
  games: Partial<Record<GameId, any>>;
  used: Partial<Record<GameId, string[]>>;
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

export const dayOrder = (p: DayPayload): GameId[] => p.order ?? LEGACY_ORDER;
export const dayBonusOrder = (p: DayPayload): GameId[] =>
  p.bonusOrder ?? (p.bonus ? (Object.keys(p.bonus) as GameId[]).filter((g) => GAMES[g]) : []);

async function bankFor(game: GameId): Promise<unknown[]> {
  const rows = await q<{ data: unknown }>("select data from bank_items where game = $1 and active order by created_at", [bankGame(game)]);
  return rows.map((r) => r.data);
}

/**
 * Contenus déjà servis récemment, TOUS jeux confondus (les identifiants sont préfixés par le jeu) :
 * Frise et Millésime partagent les événements, Échelle et Duel les grandeurs, Boussole et Globe les villes.
 */
async function recentlyUsed(date: string, game: GameId, extraCount: number): Promise<Set<string>> {
  const win = repeatWindow(game, extraCount);
  if (!win) return new Set();
  const rows = await q<{ used: Record<string, string[]> | null }>(
    "select payload->'used' as used from days where date < $1::date and date >= $2::date",
    [date, addDays(date, -win)],
  );
  return new Set(rows.flatMap((r) => Object.values(r.used ?? {}).flat()));
}

export async function generateGame(date: string, game: GameId, salt = "", sameDay: string[] = []) {
  const extra = await bankFor(game);
  const recent = await recentlyUsed(date, game, extra.length);
  for (const x of sameDay) recent.add(x);
  return GAMES[game].generate({
    date, rng: createRng(`${seedSecret()}|${date}|${game}${salt ? "|" + salt : ""}`),
    recentlyUsed: recent, extraBank: extra,
  });
}

export async function buildPayload(date: string): Promise<DayPayload> {
  const order = lineupFor(seedSecret(), date);
  const games: DayPayload["games"] = {}, used: DayPayload["used"] = {};
  for (const id of order) {
    games[id] = await generateGame(date, id);
    used[id] = GAMES[id].usedItems(games[id]);
  }
  const bonusOrder = bonusFor(seedSecret(), date, order);
  return { version: 3, order, bonusOrder, games, used, bonus: await buildBonus(date, bonusOrder, Object.values(used).flat() as string[]) };
}

async function buildBonus(date: string, ids: GameId[], sameDay: string[], existing: DayPayload["bonus"] = {}) {
  const bonus: Partial<Record<GameId, any>> = { ...existing };
  for (const id of ids) if (!bonus[id]) bonus[id] = await generateGame(date, id, "bonus", sameDay);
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
 * Mise à niveau d'une journée figée par une version antérieure : on fixe sa composition
 * (LEGACY_ORDER pour les éditions d'avant la rotation) et on complète les défis bonus,
 * sans jamais modifier un jeu déjà servi.
 */
async function upgradeDay(day: DayRecord): Promise<DayRecord> {
  const p = day.payload;
  const order = dayOrder(p);
  const missing = order.filter((g) => !p.games?.[g]);
  const bonusOrder = p.bonusOrder ?? bonusFor(seedSecret(), day.date, order);
  const needsBonus = bonusOrder.some((g) => !p.bonus?.[g]);
  if (p.version === 3 && p.order && p.bonusOrder && !missing.length && !needsBonus) return day;
  const payload: DayPayload = { ...p, order, bonusOrder, games: { ...p.games }, used: { ...p.used } };
  for (const g of missing) {
    payload.games[g] = await generateGame(day.date, g);
    payload.used[g] = GAMES[g].usedItems(payload.games[g]);
  }
  payload.bonus = await buildBonus(day.date, bonusOrder, Object.values(payload.used).flat() as string[], p.bonus ?? {});
  payload.version = 3;
  await q("update days set payload = $2::jsonb, updated_at = now() where date = $1::date", [day.date, JSON.stringify(payload)]);
  return { ...day, payload };
}

/** Pré-génère une plage de journées, dans l'ordre (l'anti-répétition dépend des jours précédents). */
export async function ensureDays(from: string, count: number) {
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = addDays(from, i);
    if (addDays(worldDates().latest, MAX_FUTURE_DAYS) < d) break;
    await getOrCreateDay(d);
    out.push(d);
  }
  return out;
}

export function verifyPayload(p: DayPayload) {
  const warnings: string[] = [];
  for (const id of dayOrder(p)) {
    try { warnings.push(...GAMES[id].verify(p.games[id]).map((w) => `[${id}] ${w}`)); }
    catch (e) { warnings.push(`[${id}] contenu illisible : ${(e as Error).message}`); }
  }
  return warnings;
}

export function publicDay(day: DayRecord, L: Locale, bonus = false) {
  const games = {} as Record<GameId, unknown>;
  const order = bonus ? dayBonusOrder(day.payload) : dayOrder(day.payload);
  const src = bonus ? day.payload.bonus ?? {} : day.payload.games;
  for (const id of order) games[id] = GAMES[id].toPublic(src[id], L);
  return { date: day.date, number: day.number, games, lineup: dayOrder(day.payload) };
}

/** Prochain jour (après `from`) où un jeu figure dans l'édition : la composition est déterministe. */
export function nextAppearance(game: GameId, from: string): string | null {
  for (let i = 1; i <= 14; i++) { const d = addDays(from, i); if (lineupFor(seedSecret(), d).includes(game)) return d; }
  return null;
}
/** Composition des prochains jours (jeux seulement, jamais les contenus). */
export const upcomingLineups = (from: string, n: number) => Array.from({ length: n }, (_, i) => ({ date: addDays(from, i + 1), order: lineupFor(seedSecret(), addDays(from, i + 1)) }));
/** Composition d'une journée sans la générer : celle figée en base si elle existe (éditions v1/v2 comprises), sinon la rotation. */
export async function lineupOf(date: string): Promise<GameId[]> {
  const day = await readDay(date);
  return day ? dayOrder(day.payload) : lineupFor(seedSecret(), date);
}
