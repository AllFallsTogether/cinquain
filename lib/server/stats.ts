import "server-only";
import { addDays, editionDate, worldDates } from "../time";
import { playerTz, today as todayFor } from "./clock";
import { GAMES_META, titleFor } from "../games/meta";
import { GAME_ORDER, type GameId } from "../games/types";
import { plural, tr, type Locale } from "../i18n";
import { BADGES, levelFromXp, normalizeAvatar, type Avatar, type Metric } from "../progression";
import { q } from "./db";
import { applyFreezes, computeStreak, streakDates } from "./streak";

const cache = new Map<string, { at: number; value: unknown }>();
async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await fn();
  cache.set(key, { at: Date.now(), value });
  return value;
}

/** Une même empreinte d'IP au-delà de ce nombre de parties terminées est exclue du classement. */
const MAX_RUNS_PER_IP = 5;
const VISIBLE = `r.mode='daily' and r.finished_at is not null and not r.hidden
  and (r.ip_hash is null or (select count(*) from runs r2 where r2.date=r.date and r2.mode='daily' and r2.ip_hash=r.ip_hash and r2.finished_at is not null) <= ${MAX_RUNS_PER_IP})`;

export const displayName = (nickname: string | null, id: string, L: Locale) => nickname || `${tr(L, "Anonymous", "Anonyme")} ·${id.slice(0, 4)}`;

export interface RoundCommunity { game: string; round: number; players: number; avgAcc: number; typical: number | null }

export function dayStats(date: string) {
  return cached(`day:${date}`, 30_000, async () => {
    const [agg] = await q<{ players: string; avg: number | null; best: number | null }>(
      `select count(*)::text as players, avg(total)::float as avg, max(total) as best from runs r where r.date=$1::date and ${VISIBLE}`, [date]);
    const buckets = await q<{ b: number; n: string }>(
      `select least(floor(total/50),9)::int as b, count(*)::text as n from runs r where r.date=$1::date and ${VISIBLE} group by 1 order by 1`, [date]);
    const histogram = Array.from({ length: 10 }, (_, i) => Number(buckets.find((x) => x.b === i)?.n ?? 0));
    const rounds = await q<{ game: string; round: number; players: string; avg_acc: number }>(
      `select game, round, count(*)::text as players, avg(acc)::float as avg_acc from plays where date=$1::date and mode='daily' and done group by game, round`, [date]);
    const typical = new Map<string, number>();
    for (const r of await q<{ round: number; v: number }>(`select round, percentile_cont(0.5) within group (order by (answers->>-1)::float) as v from plays where date=$1::date and mode='daily' and done and game='nuee' group by round`, [date])) typical.set(`nuee:${r.round}`, Math.round(r.v));
    for (const r of await q<{ round: number; v: number }>(`select round, exp(avg(ln((answers->>-1)::float))) as v from plays where date=$1::date and mode='daily' and done and game='echelle' group by round`, [date])) typical.set(`echelle:${r.round}`, r.v);
    for (const r of await q<{ round: number; v: number }>(`select round, degrees(atan2(avg(sin(radians((answers->>-1)::float))), avg(cos(radians((answers->>-1)::float))))) as v from plays where date=$1::date and mode='daily' and done and game='boussole' group by round`, [date])) typical.set(`boussole:${r.round}`, ((r.v % 360) + 360) % 360);
    const perRound: RoundCommunity[] = rounds.map((r) => ({ game: r.game, round: r.round, players: Number(r.players), avgAcc: r.avg_acc, typical: typical.get(`${r.game}:${r.round}`) ?? null }));
    const gameAvg = await q<{ game: string; avg: number; n: string }>(
      `select game, avg(s)::float as avg, count(*)::text as n from (select player_id, game, 100*avg(acc) as s from plays where date=$1::date and mode='daily' and done group by player_id, game) t group by game`, [date]);
    const [playing] = await q<{ n: string }>(`select count(distinct player_id)::text as n from plays where date=$1::date and mode='daily'`, [date]);
    return {
      players: Number(agg?.players ?? 0), playing: Number(playing?.n ?? 0), average: agg?.avg ?? null, best: agg?.best ?? null, histogram, perRound,
      gameAverages: Object.fromEntries(gameAvg.map((g) => [g.game, Math.round(g.avg)])) as Partial<Record<GameId, number>>,
    };
  });
}

export async function percentile(date: string, total: number) {
  const [r] = await q<{ below: string; n: string }>(
    `select count(*) filter (where total < $2)::text as below, count(*)::text as n from runs r where r.date=$1::date and ${VISIBLE}`, [date, total]);
  const n = Number(r?.n ?? 0);
  return n > 1 ? Math.round((100 * Number(r.below)) / (n - 1 || 1)) : null;
}

/** Ligne publique : jamais l'identifiant du joueur (c'est son jeton d'accès). `handle` = pseudo, pour le profil public. */
export interface LeaderRow { rank: number; handle: string | null; name: string; score: number; sub: string; seconds?: number; me: boolean; friend: boolean; avatar: Avatar; premium: boolean }
type Scope = "all" | "friends";

async function friendSet(pid: string | null) {
  if (!pid) return new Set<string>();
  return new Set((await q<{ friend_id: string }>("select friend_id from follows where player_id=$1", [pid])).map((r) => r.friend_id));
}

function rankRows<T extends { score: number; tiebreak?: number }>(rows: T[]) {
  let rank = 0, prev = -1;
  return rows.map((r, i) => { if (r.score !== prev) { rank = i + 1; prev = r.score; } return { ...r, rank }; });
}

const strip = <T extends { id: string }>({ id: _id, ...rest }: T) => rest;

function finalize(rows: (Omit<LeaderRow, "rank" | "me" | "friend"> & { id: string })[], pid: string | null, friends: Set<string>, scope: Scope, limit: number) {
  const filtered = scope === "friends" ? rows.filter((r) => friends.has(r.id) || r.id === pid) : rows;
  const all: LeaderRow[] = rankRows(filtered).map((r) => ({ ...strip(r), me: r.id === pid, friend: friends.has(r.id) }));
  return { top: all.slice(0, limit), me: all.find((r) => r.me) ?? null, count: all.length };
}

const P_COLS = "p.id, p.nickname, p.avatar, (p.premium_until > now()) as premium";
interface PRow { id: string; nickname: string | null; avatar: unknown; premium: boolean | null }
const base = (r: PRow, L: Locale) => ({ id: r.id, handle: r.nickname, name: displayName(r.nickname, r.id, L), avatar: normalizeAvatar(r.avatar), premium: !!r.premium });

/** Classement d'une édition (score total), éventuellement limité aux amis. */
export async function leaderboard(date: string, pid: string | null, L: Locale, opts: { limit?: number; scope?: Scope } = {}) {
  const rows = await q<PRow & { total: number; secs: number }>(
    `select ${P_COLS}, r.total, extract(epoch from (r.finished_at - r.started_at))::float as secs
       from runs r join players p on p.id = r.player_id
      where r.date=$1::date and ${VISIBLE} order by r.total desc, secs asc limit 2000`, [date]);
  return finalize(rows.map((r) => ({ ...base(r, L), score: r.total, sub: titleFor(r.total, L), seconds: Math.round(r.secs) })), pid, await friendSet(pid), opts.scope ?? "all", opts.limit ?? 50);
}

/** Classement d'un jeu sur une édition. */
export async function gameLeaderboard(date: string, game: GameId, pid: string | null, L: Locale, opts: { limit?: number; scope?: Scope } = {}) {
  const rounds = GAMES_META[game].rounds;
  const rows = await q<PRow & { score: number }>(
    `select ${P_COLS}, round(100*avg(pl.acc))::int as score from plays pl join players p on p.id=pl.player_id
      left join runs r on r.player_id=pl.player_id and r.date=pl.date and r.mode='daily'
      where pl.date=$1::date and pl.mode='daily' and pl.game=$2 and pl.done and not coalesce(r.hidden,false)
      group by p.id having count(*) = $3 order by score desc limit 2000`, [date, game, rounds]);
  return finalize(rows.map((r) => ({ ...base(r, L), score: r.score, sub: "" })), pid, await friendSet(pid), opts.scope ?? "all", opts.limit ?? 50);
}

/** Classement sur une période : somme des scores (la régularité paie). */
export async function periodLeaderboard(from: string, to: string, pid: string | null, L: Locale, opts: { limit?: number; scope?: Scope } = {}) {
  const rows = await q<PRow & { sum: string; n: string; avg: number }>(
    `select ${P_COLS}, sum(r.total)::text as sum, count(*)::text as n, avg(r.total)::float as avg
       from runs r join players p on p.id=r.player_id
      where r.date between $1::date and $2::date and ${VISIBLE}
      group by p.id order by sum(r.total) desc limit 2000`, [from, to]);
  const fr = L === "fr";
  return finalize(rows.map((r) => ({ ...base(r, L), score: Number(r.sum), sub: `${r.n} ${plural(L, Number(r.n), "day", "days", "jour", "jours")} · ${tr(L, "avg", "moy.")} ${Math.round(r.avg)}` })), pid, await friendSet(pid), opts.scope ?? "all", opts.limit ?? 50);
}

/** Séries en cours les plus longues. */
export async function streakLeaderboard(pid: string | null, L: Locale, opts: { limit?: number; scope?: Scope } = {}) {
  const today = worldDates().earliest; // une série est vivante si elle a été jouée « hier » quelque part sur Terre
  const rows = await q<PRow & { n: string }>(
    `with d as (
        select player_id, date, true as played from runs where mode='daily' and finished_at is not null and not hidden
        union all select player_id, date, false from streak_freezes),
      g as (select player_id, date, played, date - (dense_rank() over (partition by player_id order by date))::int as grp from d),
      s as (select player_id, grp, count(*) filter (where played) as n, max(date) as last from g group by player_id, grp)
     select ${P_COLS}, s.n::text as n from s join players p on p.id=s.player_id
      where s.last >= $1::date and s.n > 0 order by s.n desc limit 2000`, [addDays(today, -1)]);
  const fr = L === "fr";
  return finalize(rows.map((r) => ({ ...base(r, L), score: Number(r.n), sub: tr(L, "days in a row", "jours de suite") })), pid, await friendSet(pid), opts.scope ?? "all", opts.limit ?? 50);
}

/** Meilleurs scores des N derniers jours. */
export function hallOfFame(days: number, L: Locale) {
  return cached(`hof:${days}:${L}`, 120_000, async () => {
    const from = addDays(worldDates().latest, -days + 1);
    const rows = await q<PRow & { date: string; total: number }>(
      `select ${P_COLS}, r.date::text as date, r.total from runs r join players p on p.id=r.player_id
        where r.date >= $1::date and ${VISIBLE} and p.nickname is not null order by r.total desc, r.finished_at asc limit 10`, [from]);
    return rows.map((r) => ({ ...strip(base(r, L)), date: r.date, total: r.total, title: titleFor(r.total, L) }));
  });
}

export function participation(days = 14) {
  return cached(`part:${days}`, 120_000, async () => {
    const from = addDays(worldDates().latest, -days + 1);
    const rows = await q<{ date: string; n: string; avg: number }>(
      `select r.date::text as date, count(*)::text as n, avg(total)::float as avg from runs r where r.date >= $1::date and ${VISIBLE} group by r.date order by r.date`, [from]);
    return Array.from({ length: days }, (_, i) => {
      const d = addDays(from, i), r = rows.find((x) => x.date === d);
      return { date: d, players: Number(r?.n ?? 0), average: r ? Math.round(r.avg) : null };
    });
  });
}

const hourIn = (d: Date, tz: string) => Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(d));
const dowOf = (date: string) => new Date(date + "T12:00:00Z").getUTCDay();

/** Tout ce qu'il faut pour la page profil et statistiques d'un joueur. */
export async function playerStats(pid: string | null, L: Locale) {
  if (!pid) return null;
  await applyFreezes(pid);
  const tz = await playerTz(), today = editionDate(new Date(), tz);
  const [p] = await q<PRow & { bio: string | null; country: string | null; fav_game: string | null; showcase: string[]; freezes: number; created_at: Date; premium_until: Date | null; email: string | null }>(
    `select ${P_COLS}, p.bio, p.country, p.fav_game, p.showcase, p.freezes, p.created_at, p.premium_until, a.email
       from players p left join accounts a on a.player_id=p.id where p.id=$1`, [pid]);
  if (!p) return null;
  const runs = await q<{ date: string; mode: string; total: number; started_at: Date; finished_at: Date }>(
    "select date::text as date, mode, total, started_at, finished_at from runs where player_id=$1 and finished_at is not null order by date", [pid]);
  const plays = await q<{ date: string; mode: string; game: GameId; round: number; acc: number }>(
    "select date::text as date, mode, game, round, acc from plays where player_id=$1 and done", [pid]);
  const daily = runs.filter((r) => r.mode === "daily");
  const { played, frozen } = await streakDates(pid);
  const streak = computeStreak(played, frozen, today);
  const totals = daily.map((r) => r.total);

  // scores par jeu et par édition (parties classées)
  const perGameDay = new Map<string, { sum: number; n: number }>();
  for (const x of plays) if (x.mode === "daily") {
    const k = `${x.game}|${x.date}`, v = perGameDay.get(k) ?? { sum: 0, n: 0 };
    v.sum += x.acc; v.n++; perGameDay.set(k, v);
  }
  const games = Object.fromEntries(GAME_ORDER.map((g) => {
    const days = [...perGameDay.entries()].filter(([k, v]) => k.startsWith(g + "|") && v.n === GAMES_META[g].rounds)
      .map(([k, v]) => ({ date: k.split("|")[1], score: Math.round((100 * v.sum) / v.n) })).sort((a, b) => a.date.localeCompare(b.date));
    const rounds = Array.from({ length: GAMES_META[g].rounds }, (_, i) => {
      const xs = plays.filter((x) => x.mode === "daily" && x.game === g && x.round === i);
      return xs.length ? Math.round((100 * xs.reduce((s, x) => s + x.acc, 0)) / xs.length) : null;
    });
    const scores = days.map((d) => d.score);
    return [g, { played: days.length, average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null, best: scores.length ? Math.max(...scores) : null, trend: days.slice(-30), rounds }];
  })) as Record<GameId, { played: number; average: number | null; best: number | null; trend: { date: string; score: number }[]; rounds: (number | null)[] }>;

  const xp = Math.round(plays.reduce((s, x) => s + x.acc * 100 * (x.mode === "practice" ? 0.5 : 1), 0) + 50 * daily.length + 25 * runs.filter((r) => r.mode === "bonus").length);
  const level = levelFromXp(xp);
  const hours = daily.map((r) => hourIn(new Date(r.finished_at), tz));
  const dows = Array.from({ length: 7 }, (_, d) => { const xs = daily.filter((r) => dowOf(r.date) === d).map((r) => r.total); return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null; });
  const durations = daily.map((r) => (new Date(r.finished_at).getTime() - new Date(r.started_at).getTime()) / 1000).filter((s) => s > 0 && s < 4 * 3600);
  const [friends] = await q<{ n: string }>("select count(*)::text as n from follows where player_id=$1", [pid]);

  const metrics: Record<Metric, number> = {
    played: daily.length, maxStreak: streak.max, perfectRounds: plays.filter((x) => x.acc >= 0.995).length,
    masterpieces: totals.filter((t) => t >= 470).length, bestTotal: totals.length ? Math.max(...totals) : 0,
    gamesMastered: GAME_ORDER.filter((g) => (games[g].best ?? 0) >= 90).length,
    practiceDays: runs.filter((r) => r.mode === "practice").length, friends: Number(friends?.n ?? 0),
    bonusDays: runs.filter((r) => r.mode === "bonus").length, earlyBird: hours.filter((h) => h < 8).length,
    nightOwl: hours.filter((h) => h >= 22).length, level: level.level,
  };
  const badges = BADGES.map((b) => ({ id: b.id, icon: b.icon, tier: b.tier, name: tr(L, b.en[0], b.fr[0]), desc: tr(L, b.en[1], b.fr[1]), goal: b.goal, value: Math.min(metrics[b.metric], b.goal), unlocked: metrics[b.metric] >= b.goal }));
  const titles: Record<string, number> = {};
  for (const t of totals) titles[titleFor(t, L)] = (titles[titleFor(t, L)] ?? 0) + 1;

  return {
    id: pid, nickname: p.nickname, name: displayName(p.nickname, pid, L), avatar: normalizeAvatar(p.avatar), bio: p.bio, country: p.country, favGame: p.fav_game,
    showcase: Array.isArray(p.showcase) ? p.showcase : [], premium: !!p.premium, premiumUntil: p.premium_until, email: p.email, memberSince: p.created_at,
    freezes: p.freezes, frozenDays: frozen.length, frozenDates: frozen.slice(-120),
    played: daily.length, streak: streak.current, maxStreak: streak.max, playedToday: played.includes(today),
    best: totals.length ? Math.max(...totals) : null, average: totals.length ? Math.round(totals.reduce((a, b) => a + b, 0) / totals.length) : null,
    roundsPlayed: plays.length, xp, level, badges, titles, games,
    history: daily.map((r) => ({ date: r.date, total: r.total })),
    detail: {
      dows, avgSeconds: durations.length ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : null,
      distribution: Array.from({ length: 10 }, (_, i) => totals.filter((t) => Math.min(9, Math.floor(t / 50)) === i).length),
      hours: Array.from({ length: 24 }, (_, h) => hours.filter((x) => x === h).length),
    },
  };
}
export type PlayerStats = NonNullable<Awaited<ReturnType<typeof playerStats>>>;

/** Comparaison avec la communauté et les amis (Premium). */
export async function comparison(pid: string, L: Locale) {
  const community = await cached("community:games", 300_000, async () => {
    const rows = await q<{ game: string; avg: number }>(
      `select game, avg(s)::float as avg from (select player_id, date, game, 100*avg(acc) as s from plays where mode='daily' and done group by 1,2,3) t group by game`);
    const avgs = await q<{ a: number }>(`select avg(total)::float as a from runs r where ${VISIBLE} group by player_id`);
    return { games: Object.fromEntries(rows.map((r) => [r.game, Math.round(r.avg)])), playerAverages: avgs.map((r) => r.a).sort((a, b) => a - b) };
  });
  const [mine] = await q<{ a: number | null }>("select avg(total)::float as a from runs where player_id=$1 and mode='daily' and finished_at is not null", [pid]);
  const myAvg = mine?.a ?? null;
  const n = community.playerAverages.length;
  const rank = myAvg == null || n < 2 ? null : Math.round((100 * community.playerAverages.filter((a) => a < myAvg).length) / (n - 1));
  const from = addDays(await todayFor(), -29);
  const friends = await q<PRow & { avg: number | null; n: string }>(
    `select ${P_COLS}, avg(r.total)::float as avg, count(r.total)::text as n from follows f join players p on p.id=f.friend_id
       left join runs r on r.player_id=p.id and r.mode='daily' and r.finished_at is not null and r.date >= $2::date
      where f.player_id=$1 group by p.id order by avg desc nulls last`, [pid, from]);
  return {
    communityGames: community.games as Partial<Record<GameId, number>>, myAverage: myAvg != null ? Math.round(myAvg) : null, betterThan: rank, players: n,
    friends: friends.map((f) => ({ ...strip(base(f, L)), average: f.avg != null ? Math.round(f.avg) : null, days: Number(f.n) })),
  };
}

/** Joueurs suivis (liste d'amis du profil). */
export async function friendList(pid: string | null, L: Locale) {
  if (!pid) return [];
  const rows = await q<PRow & { today: number | null }>(
    `select ${P_COLS}, r.total as today from follows f join players p on p.id=f.friend_id
       left join runs r on r.player_id=p.id and r.date=$2::date and r.mode='daily' and r.finished_at is not null
      where f.player_id=$1 order by lower(p.nickname)`, [pid, await todayFor()]);
  return rows.map((r) => ({ ...strip(base(r, L)), today: r.today }));
}

/** Profil public d'un joueur nommé : sans identifiant, e-mail ni données de facturation. */
export async function publicProfile(nickname: string, viewer: string | null, L: Locale) {
  const [p] = await q<{ id: string }>("select id from players where lower(nickname)=lower($1)", [nickname]);
  if (!p) return null;
  const s = await playerStats(p.id, L);
  if (!s) return null;
  const following = viewer ? (await q("select 1 from follows where player_id=$1 and friend_id=$2", [viewer, p.id])).length > 0 : false;
  const { id: _i, email: _e, premiumUntil: _p, history, detail: _d, ...rest } = s;
  return { ...rest, recent: history.slice(-14), isMe: viewer === p.id, following };
}
