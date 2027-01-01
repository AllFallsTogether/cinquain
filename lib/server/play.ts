import { tr } from "../i18n";
import "server-only";
import { randomBytes } from "node:crypto";
import { GAMES, type GameId } from "../games";
import { titleFor } from "../games/meta";
import type { Locale } from "../i18n";
import { addDays, editionDate, rankedWindowOpen } from "../time";
import { FREE_ARCHIVE_DAYS } from "../site";
import { playerTz } from "./clock";
import { dayBonusOrder, dayOrder, getOrCreateDay, publicDay, type DayRecord } from "./daily";
import { q } from "./db";
import { isPremium } from "./premium";

export type Mode = "daily" | "practice" | "bonus";
export const isMode = (m: unknown): m is Mode => m === "daily" || m === "practice" || m === "bonus";
export class PlayError extends Error { constructor(public code: string, msg: string, public status = 400) { super(msg); } }

/** Une édition passée hors de la fenêtre gratuite (FREE_ARCHIVE_DAYS) se rejoue avec Premium. */
export function archiveLocked(date: string, today: string, premium: boolean) {
  return !premium && date < addDays(today, -FREE_ARCHIVE_DAYS);
}
const archiveError = (fr: boolean) => new PlayError("premium-archive", fr
  ? `Les ${FREE_ARCHIVE_DAYS} dernières éditions se rejouent gratuitement ; l'archive complète est réservée aux membres Premium.`
  : `The last ${FREE_ARCHIVE_DAYS} editions are free to replay; the full archive is for Premium members.`, 402);

interface PlayRow { game: GameId; round: number; started_at: Date | null; answers: unknown[]; done: boolean; acc: number | null; image_views: number }
interface RunRow { started_at: Date; finished_at: Date | null; total: number | null; share_id: string | null }

export interface RoundState { done: boolean; acc: number | null; attempts: number; started: boolean; answers: unknown[]; feedback?: unknown; reveal?: unknown }
export interface GameState { rounds: RoundState[]; done: boolean; score: number | null }

export const gameScore = (rounds: { acc: number | null; done: boolean }[]) =>
  rounds.every((r) => r.done) ? Math.round((100 * rounds.reduce((s, r) => s + (r.acc ?? 0), 0)) / rounds.length) : null;

export const gamesFor = (day: DayRecord, mode: Mode) => (mode === "bonus" ? dayBonusOrder(day.payload) : dayOrder(day.payload));
const contentFor = (day: DayRecord, mode: Mode) => (mode === "bonus" ? day.payload.bonus ?? {} : day.payload.games) as Record<GameId, any>;

async function loadRows(playerId: string | null, date: string, mode: Mode) {
  if (!playerId) return { plays: [] as PlayRow[], run: null as RunRow | null };
  const plays = await q<PlayRow>("select game, round, started_at, answers, done, acc, image_views from plays where player_id=$1 and date=$2::date and mode=$3", [playerId, date, mode]);
  const run = (await q<RunRow>("select started_at, finished_at, total, share_id from runs where player_id=$1 and date=$2::date and mode=$3", [playerId, date, mode]))[0] ?? null;
  return { plays, run };
}

function buildProgress(day: DayRecord, mode: Mode, plays: PlayRow[], L: Locale) {
  const progress = {} as Record<GameId, GameState>;
  const content = contentFor(day, mode);
  for (const id of gamesFor(day, mode)) {
    const full = content[id];
    const mod = GAMES[id];
    const rounds: RoundState[] = [];
    for (let r = 0; r < mod.rounds(full); r++) {
      const row = plays.find((p) => p.game === id && p.round === r);
      const answers = row?.answers ?? [];
      const st: RoundState = { done: !!row?.done, acc: row?.done ? row.acc : null, attempts: answers.length, started: !!row?.started_at, answers };
      if (answers.length) st.feedback = mod.evaluate(full, r, answers[answers.length - 1], answers.slice(0, -1)).feedback;
      if (st.done) st.reveal = mod.reveal(full, r, L);
      rounds.push(st);
    }
    progress[id] = { rounds, done: rounds.every((x) => x.done), score: gameScore(rounds) };
  }
  return progress;
}

export function resolveMode(date: string, run: RunRow | null, tz: string, now = new Date()): Mode | null {
  const today = editionDate(now, tz);
  if (date > today) return null;
  if (rankedWindowOpen(date, run?.started_at ?? null, now, tz)) return "daily";
  return "practice";
}

export async function getState(playerId: string | null, date: string, requested: Mode | undefined, L: Locale) {
  const tz = await playerTz();
  const today = editionDate(new Date(), tz);
  if (date > today) throw new PlayError("future", tr(L, "This edition isn't out yet.", "Cette édition n'est pas encore publiée."), 404);
  const day = await getOrCreateDay(date);
  const dailyRows = await loadRows(playerId, date, "daily");
  const canDaily = resolveMode(date, dailyRows.run, tz) === "daily";
  let mode: Mode = requested ?? (canDaily ? "daily" : "practice");
  if (mode === "daily" && !canDaily && !dailyRows.run?.finished_at) mode = "practice";
  if (mode === "practice" && date === today) mode = "daily"; // pas d'entraînement sur l'édition du jour
  if (mode === "practice" && archiveLocked(date, today, await isPremium(playerId))) throw archiveError(L === "fr");
  const { plays, run } = mode === "daily" ? dailyRows : await loadRows(playerId, date, mode);
  const progress = buildProgress(day, mode, plays, L);
  const order = gamesFor(day, mode);
  const finished = order.every((g) => progress[g].done);
  const total = order.reduce((s, g) => s + (progress[g].score ?? 0), 0);
  return {
    ...publicDay(day, L, mode === "bonus"), mode, order, max: order.length * 100, today, progress, total, finished,
    title: finished && mode !== "bonus" ? titleFor(total, L) : null,
    shareId: mode === "daily" ? run?.share_id ?? null : null,
    rankedOpen: mode === "daily" && canDaily,
    dailyFinished: !!dailyRows.run?.finished_at,
  };
}
export type PlayState = Awaited<ReturnType<typeof getState>>;

async function guard(playerId: string, date: string, mode: Mode, L: Locale) {
  const fr = L === "fr";
  const tz = await playerTz();
  const today = editionDate(new Date(), tz);
  if (date > today) throw new PlayError("future", tr(L, "Edition not published.", "Édition non publiée."), 404);
  const run = (await q<RunRow>("select started_at, finished_at, total, share_id from runs where player_id=$1 and date=$2::date and mode=$3", [playerId, date, mode]))[0] ?? null;
  if (mode === "daily" && !rankedWindowOpen(date, run?.started_at ?? null, new Date(), tz)) throw new PlayError("closed", tr(L, "This edition is over: you can replay it in practice mode.", "Cette édition est terminée : vous pouvez la rejouer en entraînement."), 409);
  if (mode === "practice" && date === today) throw new PlayError("no-practice-today", tr(L, "Today's edition is played in ranked mode.", "L'édition du jour se joue en mode classé."), 409);
  if (mode === "practice" && archiveLocked(date, today, await isPremium(playerId))) throw archiveError(fr);
  if (mode === "bonus" && !(await isPremium(playerId))) throw new PlayError("premium", tr(L, "Bonus challenges are for Premium members.", "Les défis bonus sont réservés aux membres Premium."), 402);
  const day = await getOrCreateDay(date);
  return { day, run };
}

function checkOrder(day: DayRecord, mode: Mode, plays: PlayRow[], game: GameId, round: number, L: Locale) {
  if (!gamesFor(day, mode).includes(game)) throw new PlayError("game", tr(L, "Game not available in this mode.", "Jeu indisponible dans ce mode."));
  const n = GAMES[game].rounds(contentFor(day, mode)[game]);
  if (!Number.isInteger(round) || round < 0 || round >= n) throw new PlayError("round", tr(L, "Invalid round.", "Manche invalide."));
  for (let r = 0; r < round; r++) if (!plays.find((p) => p.game === game && p.round === r && p.done)) throw new PlayError("order", tr(L, "Finish the previous round first.", "Terminez d'abord la manche précédente."), 409);
}

export async function startRound(playerId: string, date: string, mode: Mode, game: GameId, round: number, L: Locale) {
  const { day } = await guard(playerId, date, mode, L);
  const { plays } = await loadRows(playerId, date, mode);
  checkOrder(day, mode, plays, game, round, L);
  await q("insert into runs (player_id, date, mode) values ($1, $2::date, $3) on conflict do nothing", [playerId, date, mode]);
  await q(`insert into plays (player_id, date, mode, game, round, started_at) values ($1,$2::date,$3,$4,$5, now())
           on conflict (player_id, date, mode, game, round) do update set started_at = coalesce(plays.started_at, now())`, [playerId, date, mode, game, round]);
}

/** Autorise (ou non) l'affichage de l'image d'une manche à vue limitée (Nuée, Prisme). */
export async function canViewImage(playerId: string, date: string, mode: Mode, game: GameId, round: number) {
  const row = (await q<PlayRow>("select game, round, started_at, answers, done, acc, image_views from plays where player_id=$1 and date=$2::date and mode=$3 and game=$4 and round=$5", [playerId, date, mode, game, round]))[0];
  if (!row?.started_at) return false;
  if (row.done) return true; // révélation
  const fresh = Date.now() - new Date(row.started_at).getTime() < 20_000;
  if (!fresh || row.image_views >= 2) return false;
  await q("update plays set image_views = image_views + 1 where player_id=$1 and date=$2::date and mode=$3 and game=$4 and round=$5", [playerId, date, mode, game, round]);
  return true;
}

export async function submit(playerId: string, date: string, mode: Mode, game: GameId, round: number, raw: unknown, ipHash: string, L: Locale) {
  const fr = L === "fr";
  const { day } = await guard(playerId, date, mode, L);
  const { plays } = await loadRows(playerId, date, mode);
  checkOrder(day, mode, plays, game, round, L);
  const full = contentFor(day, mode)[game];
  const mod = GAMES[game];
  const row = plays.find((p) => p.game === game && p.round === round);
  if (row?.done) throw new PlayError("done", tr(L, "Round already played.", "Manche déjà jouée."), 409);
  if (mod.needsStart && !row?.started_at) throw new PlayError("not-started", tr(L, "Round not started.", "Manche non démarrée."), 409);
  const answer = mod.parseAnswer(full, round, raw);
  if (answer === null) throw new PlayError("invalid", tr(L, "Invalid answer.", "Réponse invalide."));
  const previous = row?.answers ?? [];
  const ev = mod.evaluate(full, round, answer, previous);

  await q("insert into runs (player_id, date, mode, ip_hash) values ($1, $2::date, $3, $4) on conflict (player_id, date, mode) do update set ip_hash = coalesce(runs.ip_hash, excluded.ip_hash)", [playerId, date, mode, ipHash]);
  // verrou optimiste : la mise à jour ne passe que si personne n'a répondu entre-temps
  const updated = await q(
    `insert into plays (player_id, date, mode, game, round, answers, done, acc, updated_at)
       values ($1,$2::date,$3,$4,$5,$6::jsonb,$7,$8, now())
     on conflict (player_id, date, mode, game, round) do update
       set answers = plays.answers || $9::jsonb, done = $7, acc = $8, updated_at = now()
       where not plays.done and jsonb_array_length(plays.answers) = $10
     returning 1`,
    [playerId, date, mode, game, round, JSON.stringify([answer]), ev.done, ev.done ? ev.acc : null, JSON.stringify([answer]), previous.length],
  );
  if (!updated.length) throw new PlayError("conflict", tr(L, "Answer already recorded.", "Réponse déjà enregistrée."), 409);

  let state = await getState(playerId, date, mode, L);
  let rewards: { freeze?: boolean } = {};
  if (state.finished) {
    const [run] = await q<{ finished_at: Date | null; started_at: Date }>("select finished_at, started_at from runs where player_id=$1 and date=$2::date and mode=$3", [playerId, date, mode]);
    if (!run?.finished_at) {
      const duration = Date.now() - new Date(run.started_at).getTime();
      const [pl] = await q<{ banned: boolean }>("select banned from players where id=$1", [playerId]);
      // résultat trop rapide pour être humain, ou joueur suspendu par la modération : hors classement
      const suspicious = (mode === "daily" && state.total >= 450 && duration < 90_000) || !!pl?.banned;
      await q("update runs set finished_at = now(), total = $4, share_id = $5, hidden = $6 where player_id=$1 and date=$2::date and mode=$3 and finished_at is null",
        [playerId, date, mode, state.total, mode === "daily" ? randomBytes(6).toString("base64url") : null, suspicious]);
      if (mode === "daily") rewards = await awardStreakFreeze(playerId);
      state = await getState(playerId, date, mode, L);
    }
  }
  return { state, evaluation: { done: ev.done, acc: ev.done ? ev.acc : null, feedback: ev.feedback }, rewards };
}

/** Un gel de série est offert tous les 7 jours de série (2 au maximum, 3 en Premium). */
async function awardStreakFreeze(playerId: string) {
  const { currentStreak } = await import("./streak");
  const streak = await currentStreak(playerId);
  if (streak > 0 && streak % 7 === 0) {
    const max = (await isPremium(playerId)) ? 3 : 2;
    const r = await q("update players set freezes = freezes + 1 where id=$1 and freezes < $2 returning 1", [playerId, max]);
    return { freeze: r.length > 0 };
  }
  return {};
}

export async function resetPractice(playerId: string, date: string) {
  await q("delete from plays where player_id=$1 and date=$2::date and mode='practice'", [playerId, date]);
  await q("delete from runs where player_id=$1 and date=$2::date and mode='practice'", [playerId, date]);
}

