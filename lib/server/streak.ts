import "server-only";
import { addDays, diffDays, editionDate } from "../time";
import { today as todayFor } from "./clock";
import { q } from "./db";

/** Dates jouées (édition classée terminée) et dates couvertes par un gel de série. */
export async function streakDates(playerId: string) {
  const played = (await q<{ date: string }>("select date::text as date from runs where player_id=$1 and mode='daily' and finished_at is not null order by date", [playerId])).map((r) => r.date);
  const frozen = (await q<{ date: string }>("select date::text as date from streak_freezes where player_id=$1 order by date", [playerId])).map((r) => r.date);
  return { played, frozen };
}

/**
 * Utilise automatiquement les gels disponibles pour couvrir des jours manqués,
 * afin qu'une série ne soit pas perdue pour un oubli ponctuel.
 */
export async function applyFreezes(playerId: string): Promise<string[]> {
  const today = await todayFor();
  const { played, frozen } = await streakDates(playerId);
  const covered = new Set([...played, ...frozen]);
  const last = [...covered].sort().pop();
  if (!last || last >= addDays(today, -1)) return [];
  const missed: string[] = [];
  for (let d = addDays(last, 1); d < today; d = addDays(d, 1)) missed.push(d);
  const [p] = await q<{ freezes: number }>("select freezes from players where id=$1", [playerId]);
  if (!p || missed.length > p.freezes) return [];
  const ok = await q("update players set freezes = freezes - $2 where id=$1 and freezes >= $2 returning 1", [playerId, missed.length]);
  if (!ok.length) return [];
  for (const d of missed) await q("insert into streak_freezes (player_id, date) values ($1, $2::date) on conflict do nothing", [playerId, d]);
  return missed;
}

/** Série en cours (jours joués, les jours gelés font le lien sans compter) et record. */
export function computeStreak(played: string[], frozen: string[], today = editionDate()) {
  const set = new Set(played), cover = new Set([...played, ...frozen]);
  let cur = 0;
  let d = cover.has(today) ? today : addDays(today, -1);
  while (cover.has(d)) { if (set.has(d)) cur++; d = addDays(d, -1); }
  const all = [...cover].sort();
  let max = 0, run = 0, prev: string | null = null;
  for (const x of all) {
    run = prev && diffDays(x, prev) === 1 ? run + (set.has(x) ? 1 : 0) : set.has(x) ? 1 : 0;
    max = Math.max(max, run); prev = x;
  }
  return { current: cur, max: Math.max(max, cur) };
}

export async function currentStreak(playerId: string) {
  const { played, frozen } = await streakDates(playerId);
  return computeStreak(played, frozen, await todayFor()).current;
}
