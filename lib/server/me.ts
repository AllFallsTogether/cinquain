import "server-only";
import { cookies } from "next/headers";
import type { Locale } from "../i18n";
import { levelFromXp, normalizeAvatar } from "../progression";
import { today as todayFor } from "./clock";
import { parsePrefs, PREFS_COOKIE } from "../prefs";
import { q } from "./db";
import { displayName } from "./stats";
import { applyFreezes, computeStreak, streakDates } from "./streak";

/** Résumé léger du joueur courant pour l'en-tête (série, niveau, Premium). */
export async function meSummary(pid: string | null, L: Locale) {
  if (!pid) return null;
  try {
    const [p] = await q<{ nickname: string | null; avatar: unknown; premium: boolean | null; has_account: boolean }>(
      "select p.nickname, p.avatar, (p.premium_until > now()) as premium, exists(select 1 from accounts a where a.player_id=p.id) as has_account from players p where p.id=$1", [pid]);
    if (!p) return null;
    await applyFreezes(pid);
    const { played, frozen } = await streakDates(pid);
    const today = await todayFor();
    const [x] = await q<{ xp: number | null; runs: string; bonus: string }>(
      `select (select sum(acc * 100 * case when mode='practice' then 0.5 else 1 end) from plays where player_id=$1 and done)::float as xp,
              (select count(*) from runs where player_id=$1 and mode='daily' and finished_at is not null)::text as runs,
              (select count(*) from runs where player_id=$1 and mode='bonus' and finished_at is not null)::text as bonus`, [pid]);
    const xp = Math.round((x?.xp ?? 0) + 50 * Number(x?.runs ?? 0) + 25 * Number(x?.bonus ?? 0));
    return {
      name: displayName(p.nickname, pid, L), avatar: normalizeAvatar(p.avatar), premium: !!p.premium,
      streak: computeStreak(played, frozen, today).current, ...(() => { const lv = levelFromXp(xp); return { level: lv.level, levelProgress: lv.progress, xpToNext: lv.next - xp }; })(), playedToday: played.includes(today), hasAccount: p.has_account,
    };
  } catch (e) { console.error("[me]", e); return null; }
}

export async function readPrefs() {
  return parsePrefs((await cookies()).get(PREFS_COOKIE)?.value);
}
