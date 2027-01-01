import { today as todayFor } from "@/lib/server/clock";
import Link from "next/link";
import type { Metadata } from "next";
import { comparison, playerStats } from "@/lib/server/stats";
import { readPlayerId } from "@/lib/server/player";
import { getT } from "@/lib/i18n/server";
import { addDays, editionDate, EPOCH, formatDateShort, diffDays } from "@/lib/time";
import { gameMeta } from "@/lib/games/meta";
import { GAME_ORDER } from "@/lib/games/types";
import { Spark } from "@/components/Spark";
import { GameIcon } from "@/components/Icons";
import { Avatar } from "@/components/Avatar";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("My stats", "Mes statistiques"), robots: { index: false } };
}

function Locked({ on, children, t }: { on: boolean; children: ReactNode; t: (en: string, fr: string) => string }) {
  if (!on) return <>{children}</>;
  return (
    <div className="locked">
      <div className="lock-content" aria-hidden>{children}</div>
      <div className="lock-veil"><div><div style={{ fontSize: "1.6rem" }}>🔒</div><p style={{ fontWeight: 800, margin: "6px 0 10px" }}>{t("Premium statistics", "Statistiques Premium")}</p><Link href="/premium" className="btn gold small">{t("Unlock", "Débloquer")}</Link></div></div>
    </div>
  );
}

export default async function Page() {
  const { t, L } = await getT();
  const pid = await readPlayerId();
  const s = await playerStats(pid, L);
  if (!s || s.played + s.roundsPlayed === 0) {
    return (
      <div className="wrap hero center">
        <div style={{ fontSize: "3rem" }}>📊</div>
        <h1>{t("No stats yet", "Pas encore de statistiques")}</h1>
        <p className="lede" style={{ margin: "12px auto 22px" }}>{t("Finish today's five games and your numbers will show up here — streak, averages, best scores and more.", "Terminez les cinq jeux du jour et vos chiffres apparaîtront ici : série, moyennes, records et plus encore.")}</p>
        <Link href="/" className="btn big">{t("Play today's edition", "Jouer l'édition du jour")}</Link>
        <p className="small muted" style={{ marginTop: 18 }}>{t("Played on another device?", "Vous avez joué sur un autre appareil ?")} <Link href="/profil#account">{t("Log in or restore your progress", "Connectez-vous ou restaurez votre progression")}</Link>.</p>
      </div>
    );
  }
  const locked = !s.premium;
  const cmp = s.premium && pid ? await comparison(pid, L) : null;
  const today = (await todayFor());
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((d) => ({ d, total: s.history.find((h) => h.date === d)?.total ?? null }));
  const trend = s.history.slice(-30).map((h) => h.total);
  const dowNames = L === "fr" ? ["D", "L", "M", "M", "J", "V", "S"] : L === "nl" ? ["Z", "M", "D", "W", "D", "V", "Z"] : ["S", "M", "T", "W", "T", "F", "S"];
  // carte de chaleur : 26 semaines, colonnes = semaines (lundi en haut)
  const start = (() => { let d = addDays(today, -7 * 26 + 1); while (new Date(d + "T12:00:00Z").getUTCDay() !== 1) d = addDays(d, -1); return d; })();
  const heat = Array.from({ length: diffDays(today, start) + 1 }, (_, i) => addDays(start, i)).map((d) => {
    const h = s.history.find((x) => x.date === d);
    return { d, l: h ? (h.total >= 400 ? "3" : h.total >= 250 ? "2" : "1") : s.frozenDates.includes(d) ? "f" : "0", total: h?.total };
  });
  const maxDist = Math.max(1, ...s.detail.distribution);
  const maxHour = Math.max(1, ...s.detail.hours);
  const fmtSecs = (x: number | null) => (x == null ? "—" : `${Math.floor(x / 60)} min ${String(x % 60).padStart(2, "0")}`);

  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 18 }}>
        <span className="eyebrow">{t("My stats", "Mes statistiques")}</span>
        <h1>{s.streak > 0 ? <>🔥 {t(`${s.streak}-day streak`, `Série de ${s.streak} jours`)}</> : t("Your numbers", "Vos chiffres")}</h1>
        <p className="lede">{s.playedToday ? t("Today's edition is in the bag. See you tomorrow!", "L'édition du jour est dans la poche. À demain !") : <>{t("You haven't played today yet.", "Vous n'avez pas encore joué aujourd'hui.")} <Link href="/">{t("Keep the streak going →", "Prolongez la série →")}</Link></>}</p>
      </section>

      <div className="stat-grid">
        {[
          [s.played, t("editions played", "éditions jouées")],
          [s.streak, t("current streak", "série en cours")],
          [s.maxStreak, t("longest streak", "plus longue série")],
          [s.freezes, t("streak freezes 🧊", "gels de série 🧊")],
          [s.average ?? "—", t("average /500", "moyenne /500")],
          [s.best ?? "—", t("best /500", "record /500")],
          [`${t("Lvl", "Niv.")} ${s.level.level}`, `${s.xp} XP`],
          [s.badges.filter((b) => b.unlocked).length + "/" + s.badges.length, t("badges", "badges")],
        ].map(([v, l], i) => <div key={i} className="stat" style={{ ["--i" as any]: i }}><span className="num">{v}</span><span className="tiny">{l}</span></div>)}
      </div>
      <p className="tiny muted" style={{ marginTop: 8, fontWeight: 700 }}>🧊 {t("You earn a freeze every 7 days in a row. It saves your streak automatically if you miss a day.", "Vous gagnez un gel tous les 7 jours d'affilée. Il sauve automatiquement votre série si vous manquez un jour.")}</p>

      <div className="home-grid" style={{ marginTop: 26 }}>
        <section className="card pad">
          <h3>{t("Last 14 days", "14 derniers jours")}</h3>
          <div className="bars14" style={{ gridTemplateColumns: "repeat(14, 1fr)", marginTop: 12, height: 110 }}>
            {last14.map((x, i) => <i key={x.d} data-on={x.total != null} style={{ height: `${x.total != null ? Math.max(6, x.total / 5) : 4}%`, ["--i" as any]: i }} title={`${formatDateShort(x.d, L)} : ${x.total ?? "—"}`} />)}
          </div>
          <div className="row between tiny muted" style={{ fontWeight: 700, marginTop: 4 }}><span>{formatDateShort(last14[0].d, L)}</span><span>{t("today", "aujourd'hui")}</span></div>
        </section>
        <section className="card pad">
          <h3>{t("By game", "Par jeu")}</h3>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {GAME_ORDER.map((g) => { const x = s.games[g]; return (
              <div key={g} data-game={g} className="row" style={{ gap: 10 }}>
                <GameIcon id={g} width={20} height={20} style={{ color: "var(--g)", flex: "none" }} />
                <span className="small" style={{ width: 86, fontWeight: 800 }}>{gameMeta(g, L).name}</span>
                <div className="acc-bar grow" style={{ marginTop: 0 }}><i style={{ width: `${x.average ?? 0}%` }} /></div>
                <span className="small num" style={{ width: 64, textAlign: "right" }}><b>{x.average ?? "—"}</b> <span className="tiny muted">/ {x.best ?? "—"}</span></span>
              </div>
            ); })}
          </div>
          <p className="tiny muted" style={{ marginTop: 8, fontWeight: 700 }}>{t("average / best, out of 100", "moyenne / record, sur 100")}</p>
        </section>
      </div>

      <h2 style={{ margin: "38px 0 6px" }}>{t("Detailed statistics", "Statistiques détaillées")} <span className="chip">★ Premium</span></h2>
      <p className="muted small" style={{ marginBottom: 16 }}>{t("Trends, habits, full history and how you compare with everyone else.", "Tendances, habitudes, historique complet et comparaison avec les autres joueurs.")}</p>

      <Locked on={locked} t={t}>
        <div className="stack" style={{ ["--gap" as any]: "18px" }}>
          <div className="home-grid">
            <section className="card pad">
              <h3>{t("Trend · last 30 editions", "Tendance · 30 dernières éditions")}</h3>
              <Spark values={trend} max={500} color="var(--c-nuee)" label={t("Not enough data yet", "Pas encore assez de données")} />
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginTop: 12 }}>
                {GAME_ORDER.map((g) => (
                  <div key={g} data-game={g}>
                    <div className="tiny" style={{ fontWeight: 800 }}>{gameMeta(g, L).name}</div>
                    <Spark values={s.games[g].trend.map((x) => x.score)} label="—" />
                    <div className="tiny muted">{t("rounds", "manches")} : {s.games[g].rounds.map((r) => r ?? "—").join(" · ")}</div>
                  </div>
                ))}
              </div>
            </section>
            <section className="card pad">
              <h3>{t("Score distribution", "Répartition de vos scores")}</h3>
              <div className="histo" style={{ marginTop: 12 }}>{s.detail.distribution.map((n, i) => <i key={i} style={{ height: `${Math.max(4, (100 * n) / maxDist)}%`, ["--i" as any]: i }} title={`${i * 50}–${i * 50 + 49} : ${n}`} />)}</div>
              <div className="row between tiny muted" style={{ fontWeight: 700, marginTop: 4 }}><span>0</span><span>250</span><span>500</span></div>
              <h3 style={{ marginTop: 18 }}>{t("Titles earned", "Titres obtenus")}</h3>
              <div className="row" style={{ flexWrap: "wrap", gap: 6, marginTop: 8 }}>{Object.entries(s.titles).map(([k, v]) => <span key={k} className="chip">{k} ×{v}</span>)}</div>
              <p className="small" style={{ marginTop: 14 }}>⏱ {t("Average time per edition", "Temps moyen par édition")} : <b>{fmtSecs(s.detail.avgSeconds)}</b></p>
            </section>
          </div>

          <div className="home-grid">
            <section className="card pad">
              <h3>{t("Activity · 26 weeks", "Activité · 26 semaines")}</h3>
              <div className="heat" style={{ marginTop: 12 }}>
                {heat.map((h) => <i key={h.d} data-l={h.d < EPOCH ? undefined : h.l} title={`${formatDateShort(h.d, L)}${h.total != null ? ` : ${h.total}` : h.l === "f" ? " : 🧊" : ""}`} style={h.d < EPOCH ? { opacity: 0.35 } : undefined} />)}
              </div>
              <div className="row tiny muted" style={{ gap: 10, marginTop: 6, fontWeight: 700 }}><span>{t("lighter = lower score", "clair = score faible")}</span><span>🧊 = {t("freeze", "gel")}</span></div>
            </section>
            <section className="card pad">
              <h3>{t("Your habits", "Vos habitudes")}</h3>
              <div className="tiny muted" style={{ fontWeight: 700, marginTop: 10 }}>{t("Average by weekday", "Moyenne par jour de la semaine")}</div>
              <div className="bars14" style={{ gridTemplateColumns: "repeat(7, 1fr)", height: 70, marginTop: 6 }}>
                {[1, 2, 3, 4, 5, 6, 0].map((d, i) => <i key={d} data-on style={{ height: `${Math.max(4, (s.detail.dows[d] ?? 0) / 5)}%`, ["--i" as any]: i }} title={`${s.detail.dows[d] ?? "—"}`} />)}
              </div>
              <div className="row between tiny muted" style={{ fontWeight: 700 }}>{[1, 2, 3, 4, 5, 6, 0].map((d) => <span key={d}>{dowNames[d]}</span>)}</div>
              <div className="tiny muted" style={{ fontWeight: 700, marginTop: 14 }}>{t("When you finish (hour)", "Heure à laquelle vous terminez")}</div>
              <div className="bars14" style={{ gridTemplateColumns: "repeat(24, 1fr)", height: 60, marginTop: 6, gap: 2 }}>
                {s.detail.hours.map((n, h) => <i key={h} data-on={n > 0} style={{ height: `${Math.max(4, (100 * n) / maxHour)}%`, ["--i" as any]: h }} title={`${h}h : ${n}`} />)}
              </div>
              <div className="row between tiny muted" style={{ fontWeight: 700 }}><span>0h</span><span>12h</span><span>23h</span></div>
            </section>
          </div>

          <section className="card pad">
            <h3>{t("How you compare", "Votre position")}</h3>
            {cmp ? (
              <>
                <p style={{ marginTop: 8, fontWeight: 700 }}>{cmp.betterThan != null ? t(`Your average beats ${cmp.betterThan}% of the ${cmp.players} regular players.`, `Votre moyenne dépasse celle de ${cmp.betterThan} % des ${cmp.players} joueurs réguliers.`) : t("Not enough players yet to compare.", "Pas encore assez de joueurs pour comparer.")}</p>
                <table className="table" style={{ marginTop: 10 }}>
                  <thead><tr><th>{t("Game", "Jeu")}</th><th className="r">{t("You", "Vous")}</th><th className="r">{t("Everyone", "Tous")}</th><th className="r">Δ</th></tr></thead>
                  <tbody>{GAME_ORDER.map((g, i) => { const me = s.games[g].average, all = cmp.communityGames[g] ?? null; const d = me != null && all != null ? me - all : null; return (
                    <tr key={g} data-game={g} style={{ ["--i" as any]: i }}><td><b>{gameMeta(g, L).name}</b></td><td className="r num">{me ?? "—"}</td><td className="r num">{all ?? "—"}</td><td className="r num" style={{ fontWeight: 800, color: d == null ? undefined : d >= 0 ? "var(--c-boussole)" : "var(--c-echelle)" }}>{d == null ? "—" : (d > 0 ? "+" : "") + d}</td></tr>
                  ); })}</tbody>
                </table>
                {cmp.friends.length > 0 && (
                  <>
                    <h3 style={{ marginTop: 16 }}>{t("Friends · 30-day average", "Amis · moyenne 30 jours")}</h3>
                    <div style={{ display: "grid", gap: 8, marginTop: 8 }}>
                      {[{ name: s.name, avatar: s.avatar, premium: true, average: cmp.myAverage, me: true, handle: null as string | null }, ...cmp.friends.map((f) => ({ ...f, me: false }))].sort((a, b) => (b.average ?? -1) - (a.average ?? -1)).map((f, i) => (
                        <div key={i} className="row" style={{ gap: 10, fontWeight: f.me ? 800 : 600 }}><Avatar a={f.avatar} size={28} premium={f.premium} /><span className="grow">{f.me ? t("You", "Vous") : f.name}</span><span className="num">{f.average ?? "—"}</span></div>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <table className="table"><tbody>{GAME_ORDER.map((g) => <tr key={g}><td>{gameMeta(g, L).name}</td><td className="r">62</td><td className="r">58</td><td className="r">+4</td></tr>)}</tbody></table>
            )}
          </section>

          <section className="card pad">
            <h3>{t("Full history", "Historique complet")}</h3>
            <table className="table" style={{ marginTop: 8 }}>
              <thead><tr><th>{t("Edition", "Édition")}</th><th className="r">{t("Score", "Score")}</th><th></th></tr></thead>
              <tbody>{[...s.history].reverse().slice(0, locked ? 5 : 400).map((h, i) => (
                <tr key={h.date} style={{ ["--i" as any]: Math.min(i, 20) }}><td><b>#{diffDays(h.date, EPOCH) + 1}</b> <span className="tiny muted">{formatDateShort(h.date, L)}</span></td><td className="r num" style={{ fontWeight: 800 }}>{h.total}</td><td className="r"><Link className="small" href={h.date === today ? "/resultats" : `/archives/${h.date}`}>{t("open", "voir")} →</Link></td></tr>
              ))}</tbody>
            </table>
          </section>
        </div>
      </Locked>
    </div>
  );
}
