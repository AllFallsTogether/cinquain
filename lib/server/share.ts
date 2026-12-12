import "server-only";
import { q } from "./db";
import { dayOrder, getOrCreateDay } from "./daily";

export async function sharedRun(id: string) {
  if (!/^[A-Za-z0-9_-]{6,16}$/.test(id)) return null;
  const [run] = await q<{ player_id: string; date: string; total: number; nickname: string | null }>(
    "select r.player_id, r.date::text as date, r.total, p.nickname from runs r join players p on p.id=r.player_id where r.share_id=$1 and r.finished_at is not null", [id]);
  if (!run) return null;
  const rows = await q<{ game: string; s: number }>("select game, round(100*avg(acc))::int as s from plays where player_id=$1 and date=$2::date and mode='daily' group by game", [run.player_id, run.date]);
  const day = await getOrCreateDay(run.date);
  return { ...run, number: day.number, order: dayOrder(day.payload), scores: Object.fromEntries(rows.map((r) => [r.game, r.s])) as Record<string, number> };
}

