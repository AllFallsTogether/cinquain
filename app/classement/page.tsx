import { today as todayFor } from "@/lib/server/clock";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { dayStats, gameLeaderboard, hallOfFame, leaderboard, participation, periodLeaderboard, streakLeaderboard } from "@/lib/server/stats";
import { readPlayerId } from "@/lib/server/player";
import { getT } from "@/lib/i18n/server";
import { addDays, editionDate, EPOCH, formatDateLong, formatDateShort, isValidDate, editionNumber } from "@/lib/time";
import { gameMeta } from "@/lib/games/meta";
import { GAME_ORDER, type GameId } from "@/lib/games/types";
import { lineupOf } from "@/lib/server/daily";
import { isGameId } from "@/lib/games";
import { LeaderBoard } from "@/components/LeaderBoard";
import { GameIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Leaderboard", "Classement"), description: t("Daily, weekly, monthly and all-time rankings, streaks and hall of fame.", "Classements du jour, de la semaine, du mois et de tous les temps, séries et palmarès."), alternates: await alts("/classement") };
}

const TABS = ["day", "week", "month", "all", "streak"] as const;
type Tab = (typeof TABS)[number];

export default async function Page({ searchParams }: { searchParams: Promise<{ date?: string; tab?: string; game?: string; scope?: string }> }) {
  const sp = await searchParams;
  const { t, L } = await getT();
  const today = (await todayFor());
  const date = isValidDate(sp.date) && sp.date <= today && sp.date >= EPOCH ? sp.date : today;
  const tab: Tab = (TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as Tab) : "day";
  const dayGames = tab === "day" ? await lineupOf(date) : [];
  const game: GameId | null = tab === "day" && isGameId(sp.game) && dayGames.includes(sp.game) ? sp.game : null;
  const scope = sp.scope === "friends" ? "friends" : "all";
  const pid = await readPlayerId();
  const opts = { limit: 50, scope } as const;

  const href = (p: Partial<{ tab: Tab; date: string; game: string | null; scope: string }>) => {
    const u = new URLSearchParams();
    const nt = p.tab ?? tab, nd = p.date ?? date, ng = p.game === undefined ? game : p.game, ns = p.scope ?? scope;
    if (nt !== "day") u.set("tab", nt);
    if (nt === "day" && nd !== today) u.set("date", nd);
    if (nt === "day" && ng) u.set("game", ng);
    if (ns === "friends") u.set("scope", ns);
    const s = u.toString();
    return s ? `/classement?${s}` : "/classement";
  };

  const board =
    tab === "day" ? (game ? await gameLeaderboard(date, game, pid, L, opts) : await leaderboard(date, pid, L, opts))
    : tab === "week" ? await periodLeaderboard(addDays(today, -6), today, pid, L, opts)
    : tab === "month" ? await periodLeaderboard(addDays(today, -29), today, pid, L, opts)
    : tab === "all" ? await periodLeaderboard(EPOCH, today, pid, L, opts)
    : await streakLeaderboard(pid, L, opts);

  const [stats, hof, part] = await Promise.all([dayStats(date), hallOfFame(30, L), participation(14)]);
  const maxP = Math.max(1, ...part.map((p) => p.players));
  const prev = addDays(date, -1), next = addDays(date, 1);
  const tabLabel: Record<Tab, string> = { day: t("Day", "Jour"), week: t("7 days", "7 jours"), month: t("30 days", "30 jours"), all: t("All time", "Depuis le début"), streak: t("Streaks", "Séries") };
  const explain: Record<Tab, string> = {
    day: game ? t(`Best ${gameMeta(game, L).name} scores of the day.`, `Meilleurs scores ${gameMeta(game, L).name} du jour.`) : t("Total out of 500. Ties are broken by time.", "Total sur 500. À égalité, le plus rapide passe devant."),
    week: t("Sum of daily scores over the last 7 days — showing up pays.", "Somme des scores sur les 7 derniers jours : la régularité paie."),
    month: t("Sum of daily scores over the last 30 days.", "Somme des scores sur les 30 derniers jours."),
    all: t("Sum of every ranked score since edition #1.", "Somme de tous les scores classés depuis l'édition #1."),
    streak: t("Longest active streaks (freezes included).", "Plus longues séries en cours (gels compris)."),
  };
  const emptyMsg = scope === "friends" ? t("None of your friends here yet. Follow players from your profile!", "Aucun ami ici pour l'instant. Suivez des joueurs depuis votre profil !") : t("Nobody ranked yet — be the first!", "Personne n'est encore classé : soyez le premier !");

  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 18 }}>
        <span className="eyebrow">{t("Leaderboard", "Classement")}</span>
        <h1>{t("Who's on top", "Qui mène")} <span className="accent">{t("today?", "aujourd'hui ?")}</span></h1>
        <p className="lede">{explain[tab]}</p>
      </section>

      <div className="filters">
        <nav className="seg" aria-label={t("Period", "Période")}>
          {TABS.map((x) => <Link key={x} href={href({ tab: x, game: null })} aria-current={x === tab ? "page" : undefined}>{tabLabel[x]}</Link>)}
        </nav>
        <div className="row" style={{ gap: 10, flexWrap: "wrap" }}>
          <nav className="seg" aria-label={t("Scope", "Portée")}>
            <Link href={href({ scope: "all" })} aria-current={scope === "all" ? "page" : undefined}>🌍 {t("Everyone", "Tout le monde")}</Link>
            <Link href={href({ scope: "friends" })} aria-current={scope === "friends" ? "page" : undefined}>🤝 {t("Friends", "Amis")}</Link>
          </nav>
          {tab === "day" && (
            <div className="row" style={{ gap: 12, fontWeight: 700 }}>
              {prev >= EPOCH && <Link href={href({ date: prev })} className="small">← {formatDateShort(prev, L)}</Link>}
              <span className="chip ink">#{editionNumber(date)}</span>
              {date < today && <Link href={href({ date: next })} className="small">{formatDateShort(next, L)} →</Link>}
            </div>
          )}
        </div>
        {tab === "day" && (
          <div className="game-chips" aria-label={t("Game", "Jeu")}>
            <Link href={href({ game: null })} aria-current={!game ? "page" : undefined}><span className="chip">★ {t("Overall", "Général")}</span></Link>
            {dayGames.map((g) => (
              <Link key={g} href={href({ game: g })} aria-current={game === g ? "page" : undefined} data-game={g}>
                <span className="chip"><GameIcon id={g} width={16} height={16} style={{ color: "var(--g)" }} /> {gameMeta(g, L).name}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="home-grid">
        <section className="card pad">
          {tab === "day" && <div className="eyebrow" style={{ marginBottom: 12 }}>{formatDateLong(date, L)}</div>}
          <LeaderBoard data={board} L={L} empty={emptyMsg} showTime={tab === "day" && !game} unit={tab === "streak" ? t("d", "j") : undefined} />
          {!pid && <p className="small muted" style={{ marginTop: 14 }}>{t("Play today's edition to appear here.", "Jouez l'édition du jour pour apparaître ici.")} <Link href="/">{t("Play", "Jouer")} →</Link></p>}
        </section>

        <aside className="stack" style={{ ["--gap" as any]: "18px" }}>
          <section className="card pad">
            <h3>{t("This edition", "Cette édition")} · #{editionNumber(date)}</h3>
            <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginTop: 12 }}>
              <div className="stat" style={{ ["--i" as any]: 0 }}><span className="num">{stats.players}</span><span className="tiny">{t("finished", "terminé")}</span></div>
              <div className="stat" style={{ ["--i" as any]: 1 }}><span className="num">{stats.average != null ? Math.round(stats.average) : "—"}</span><span className="tiny">{t("average", "moyenne")}</span></div>
              <div className="stat" style={{ ["--i" as any]: 2 }}><span className="num">{stats.best ?? "—"}</span><span className="tiny">{t("best", "meilleur")}</span></div>
            </div>
            {stats.players > 0 && (
              <>
                <div className="histo" style={{ marginTop: 16 }} aria-label={t("Score distribution", "Répartition des scores")}>
                  {stats.histogram.map((n, i) => <i key={i} style={{ height: `${Math.max(4, (100 * n) / Math.max(1, ...stats.histogram))}%`, ["--i" as any]: i }} title={`${i * 50}–${i * 50 + 49} : ${n}`} />)}
                </div>
                <div className="row between tiny muted" style={{ fontWeight: 700, marginTop: 4 }}><span>0</span><span>250</span><span>500</span></div>
                <div style={{ marginTop: 14, display: "grid", gap: 6 }}>
                  {GAME_ORDER.map((g) => stats.gameAverages[g] != null && (
                    <div key={g} data-game={g} className="row" style={{ gap: 8 }}>
                      <span className="tiny" style={{ width: 84, fontWeight: 700 }}>{gameMeta(g, L).name}</span>
                      <div className="acc-bar grow" style={{ marginTop: 0 }}><i style={{ width: `${stats.gameAverages[g]}%`, background: "var(--g)" }} /></div>
                      <span className="tiny num" style={{ width: 28, textAlign: "right", fontWeight: 800 }}>{stats.gameAverages[g]}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="card pad">
            <h3>{t("Players, last 14 days", "Joueurs, 14 derniers jours")}</h3>
            <div className="bars14" style={{ gridTemplateColumns: `repeat(${part.length}, 1fr)`, marginTop: 12 }}>
              {part.map((p, i) => <i key={p.date} data-on={p.date === date} style={{ height: `${Math.max(4, (100 * p.players) / maxP)}%`, ["--i" as any]: i }} title={`${formatDateShort(p.date, L)} : ${p.players}`} />)}
            </div>
          </section>

          <section className="card pad">
            <h3>🏆 {t("Hall of fame · 30 days", "Palmarès · 30 jours")}</h3>
            {hof.length === 0 ? <p className="small muted" style={{ marginTop: 8 }}>{t("No named player yet. Pick a nickname in your profile!", "Aucun joueur nommé pour l'instant. Choisissez un pseudo dans votre profil !")}</p> : (
              <ol style={{ margin: "10px 0 0", paddingLeft: 22, display: "grid", gap: 6 }}>
                {hof.map((h, i) => (
                  <li key={i} className="small">
                    <b>{h.handle ? <Link href={`/u/${encodeURIComponent(h.handle)}`}>{h.name}</Link> : h.name}</b> — <span className="num" style={{ fontWeight: 800 }}>{h.total}</span> <span className="muted">« {h.title} » · {formatDateShort(h.date, L)}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
