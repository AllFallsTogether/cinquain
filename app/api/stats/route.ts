import { today as todayFor } from "@/lib/server/clock";
import { fail, handle, json } from "@/lib/server/http";
import { dayStats, leaderboard, percentile } from "@/lib/server/stats";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { editionDate, isValidDate } from "@/lib/time";

export async function GET(req: Request) {
  return handle(async () => {
    const date = new URL(req.url).searchParams.get("date") || (await todayFor());
    if (!isValidDate(date) || date > (await todayFor())) return fail("date", "Invalid date.");
    const L = await getLocale();
    const pid = await readPlayerId();
    // statistiques de la communauté par manche : seulement pour les manches déjà jouées (ou les jours passés)
    let myTotal: number | null = null;
    const doneRounds = new Set<string>();
    if (pid) {
      for (const r of await q<{ game: string; round: number }>("select game, round from plays where player_id=$1 and date=$2::date and done", [pid, date])) doneRounds.add(`${r.game}:${r.round}`);
      const [r] = await q<{ total: number | null }>("select total from runs where player_id=$1 and date=$2::date and mode='daily' and finished_at is not null", [pid, date]);
      myTotal = r?.total ?? null;
    }
    const stats = await dayStats(date);
    const isPast = date < (await todayFor());
    return json({
      date, ...stats,
      perRound: isPast ? stats.perRound : stats.perRound.filter((r) => doneRounds.has(`${r.game}:${r.round}`)),
      myTotal, myPercentile: myTotal !== null ? await percentile(date, myTotal) : null,
      leaderboard: await leaderboard(date, pid, L, { limit: 10 }),
    });
  });
}
