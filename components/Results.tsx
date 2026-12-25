"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, type PlayState } from "@/lib/client";
import { gameMeta } from "@/lib/games/meta";
import { shareText } from "@/lib/share";
import { formatDateLong } from "@/lib/time";
import { plural } from "@/lib/i18n";
import { confetti, sfx } from "@/lib/fx";
import { Countdown } from "./Countdown";
import { CountUp } from "./CountUp";
import { GameIcon, IconArrowRight } from "./Icons";
import { ShareBox } from "./ShareBox";
import { AdSlot } from "./AdSlot";
import { useApp } from "./AppProvider";

const seenKey = (date: string, mode: string) => `cq:celebrated:${date}:${mode}`;

export function Results({ state, base, siteUrl }: { state: PlayState; base: string; siteUrl: string }) {
  const { t, L, me, platform } = useApp();
  const [stats, setStats] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [first, setFirst] = useState(false);
  const [newBadges, setNewBadges] = useState<any[]>([]);
  const done = useRef(false);
  useEffect(() => {
    if (state.mode === "daily") api.stats(state.date).then(setStats).catch(() => {});
    api.profile().then((p) => {
      setProfile(p.stats);
      // badges débloqués depuis la dernière visite
      try {
        const unlocked: string[] = (p.stats?.badges ?? []).filter((b: any) => b.unlocked).map((b: any) => b.id);
        const known: string[] | null = JSON.parse(localStorage.getItem("cq:badges") || "null");
        if (known) setNewBadges((p.stats?.badges ?? []).filter((b: any) => b.unlocked && !known.includes(b.id)));
        localStorage.setItem("cq:badges", JSON.stringify(unlocked));
      } catch { /* */ }
    }).catch(() => {});
  }, [state.date, state.mode]);
  // première visite de la page de résultat pour cette édition : célébration
  useEffect(() => {
    if (!state.finished || done.current) return;
    done.current = true;
    try {
      if (!localStorage.getItem(seenKey(state.date, state.mode))) {
        localStorage.setItem(seenKey(state.date, state.mode), "1");
        setFirst(true);
        setTimeout(() => { confetti(state.total >= 360 ? 200 : 100); sfx.fanfare(); }, 700);
      }
    } catch { /* */ }
  }, [state.finished, state.date, state.mode, state.total]);

  const scores = Object.fromEntries(state.order.map((g) => [g, state.progress[g].score]));
  const href = (g: string) => (base ? `${base}/${g}` : `/jeu/${g}`);
  const shareUrl = state.shareId ? `${siteUrl}/r/${state.shareId}` : siteUrl;
  const text = shareText({ order: state.order, number: state.number, scores, total: state.total, url: shareUrl, practice: state.mode === "practice", streak: profile?.streak, L });
  const bucket = Math.min(9, Math.floor(state.total / 50));
  const maxH = stats ? Math.max(1, ...stats.histogram) : 1;

  if (!state.finished) {
    const next = state.order.find((g) => !state.progress[g].done)!;
    return (
      <div className="col result-hero">
        <h1>{t("Not done yet!", "Pas encore fini !")}</h1>
        <p className="muted" style={{ margin: "12px 0 24px" }}>{t("A few games left before your result.", "Il vous reste des jeux avant de découvrir votre résultat.")}</p>
        <Link className="btn big game" data-game={next} href={href(next)}>{t("Continue", "Continuer")} : {gameMeta(next, L).name} <IconArrowRight /></Link>
      </div>
    );
  }

  const best = state.order.reduce((a, g) => ((state.progress[g].score ?? 0) > (state.progress[a].score ?? 0) ? g : a), state.order[0]);

  return (
    <div className="col">
      <section className="result-hero">
        <div className="eyebrow">Cinquain #{state.number} · {formatDateLong(state.date, L)}{state.mode === "practice" ? ` · ${t("practice", "entraînement")}` : ""}</div>
        <div className="result-total num" style={{ marginTop: 14 }}>{first ? <CountUp to={state.total} ms={1400} onTick={sfx.tick} /> : state.total}<small>/500</small></div>
        <div className="title-stamp">{state.title}</div>
        {stats?.myPercentile != null && stats.players > 1 && (
          <p style={{ marginTop: 18, fontWeight: 700 }}>{t("Better than", "Mieux que")} <b style={{ background: "var(--c-frise)", color: "#1b1712", padding: "0 6px", borderRadius: 6 }}>{stats.myPercentile}%</b> {t(`of today's ${stats.players} players`, `des ${stats.players} joueurs du jour`)}</p>
        )}
        <p className="muted small" style={{ marginTop: 8 }}>{t("Best game today", "Meilleur jeu du jour")} : <b>{gameMeta(best, L).name}</b> ({state.progress[best].score})</p>
      </section>

      {profile && state.mode === "daily" && (
        <section className="stat-grid" style={{ marginTop: 18 }}>
          <div className="stat" style={{ ["--i" as any]: 0 }}><span className="num">🔥 {profile.streak}</span><span className="tiny">{t("day streak", "jours de suite")}</span></div>
          <div className="stat" style={{ ["--i" as any]: 1 }}><span className="num">{profile.level.level}</span><span className="tiny">{t("level", "niveau")} · {profile.xp} XP</span></div>
          <div className="stat" style={{ ["--i" as any]: 2 }}><span className="num">{profile.best ?? "—"}</span><span className="tiny">{t("personal best", "record perso")}</span></div>
          <div className="stat" style={{ ["--i" as any]: 3 }}><span className="num">🧊 {profile.freezes}</span><span className="tiny">{t("streak freezes", "gels de série")}</span></div>
        </section>
      )}
      {newBadges.length > 0 && (
        <div className="unlock" style={{ marginTop: 16 }}>
          <span className="big-ico">{newBadges[0].icon}</span>
          <div><b>{t("Badge", "Badge")} : {newBadges[0].name}</b><div className="small muted">{newBadges[0].desc}</div></div>
          <Link href="/profil#badges" className="btn small ghost" style={{ marginLeft: "auto" }}>{t("All badges", "Tous les badges")}</Link>
        </div>
      )}

      <section className="card pad" style={{ marginTop: 22 }}>
        <div className="score-rows">
          {state.order.map((g, i) => (
            <Link key={g} href={href(g)} className="score-row" data-game={g} style={{ ["--i" as any]: i }} title={t(`Review ${gameMeta(g, L).name}`, `Revoir ${gameMeta(g, L).name}`)}>
              <span className="ico"><GameIcon id={g} style={{ color: "var(--on-g)" }} /></span>
              <span>
                <span className="row between"><span className="gname">{gameMeta(g, L).name}</span>
                  {stats?.gameAverages?.[g] != null && <span className="tiny muted" style={{ fontWeight: 700 }}>{t("avg", "moy.")} {stats.gameAverages[g]}</span>}</span>
                <span className="bar" style={{ display: "block", marginTop: 6, ["--i" as any]: i }}><i style={{ width: `${Math.max(2, state.progress[g].score ?? 0)}%` }} /></span>
              </span>
              <span className="num">{state.progress[g].score}</span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ marginTop: 30 }}>
        <h2 style={{ marginBottom: 14 }}>{t("Challenge your friends", "Défiez vos amis")}</h2>
        <ShareBox text={text} url={shareUrl} image={state.shareId ? `/api/og/r/${state.shareId}` : undefined} />
      </section>

      {state.mode === "daily" && stats && stats.players > 0 && (
        <section className="card pad" style={{ marginTop: 30 }}>
          <div className="row between" style={{ marginBottom: 14 }}>
            <h3>{t("Today's players", "Les joueurs du jour")}</h3>
            <Link href={`/classement?date=${state.date}`} className="small" style={{ fontWeight: 700 }}>{t("Full leaderboard →", "Classement complet →")}</Link>
          </div>
          <div className="histo" aria-label={t("Score distribution", "Répartition des scores")}>
            {stats.histogram.map((v: number, i: number) => <i key={i} data-me={i === bucket} style={{ height: `${Math.max(4, (v / maxH) * 100)}%`, ["--i" as any]: i }} title={`${i * 50}–${i * 50 + 49} : ${v}`} />)}
          </div>
          <div className="row between tiny muted" style={{ marginTop: 6, fontWeight: 700 }}><span>0</span><span>250</span><span>500</span></div>
          <p className="small muted" style={{ marginTop: 10 }}>{stats.players} {plural(L, stats.players, "player", "players", "joueur", "joueurs")} · {t("average", "moyenne")} {Math.round(stats.average ?? 0)} · {t("best", "meilleur")} {stats.best}</p>
          {stats.leaderboard?.top?.length > 0 && (
            <ol className="small" style={{ margin: "12px 0 0", paddingLeft: 20 }}>
              {stats.leaderboard.top.slice(0, 3).map((r: any, i: number) => <li key={r.handle ?? i}><b>{r.name}</b> — {r.score}</li>)}
            </ol>
          )}
        </section>
      )}

      {!me?.premium ? platform !== "android" && (
        <section className="card pad bonus-card" style={{ marginTop: 26 }}>
          <div className="eyebrow" style={{ color: "var(--gold-text)" }}>✦ Premium</div>
          <p style={{ fontWeight: 800, fontSize: "1.15rem", margin: "6px 0 12px" }}>{t("Done already? Three bonus games are waiting — plus detailed stats and no ads.", "Déjà fini ? Trois jeux bonus vous attendent — avec stats détaillées et sans pub.")}</p>
          <Link href="/premium" className="btn gold small">{t("See Premium", "Voir Premium")}</Link>
        </section>
      ) : state.mode === "daily" && (
        <section className="card pad bonus-card" style={{ marginTop: 26 }}>
          <div className="eyebrow" style={{ color: "var(--gold-text)" }}>✦ {t("Bonus", "Bonus")}</div>
          <p style={{ fontWeight: 800, fontSize: "1.15rem", margin: "6px 0 12px" }}>{t("Your three bonus games are ready.", "Vos trois jeux bonus sont prêts.")}</p>
          <Link href="/bonus" className="btn gold small">{t("Play the bonus", "Jouer le bonus")}</Link>
        </section>
      )}

      <section className="center" style={{ marginTop: 36 }}>
        <p className="eyebrow">{t("Next edition", "Prochaine édition")}</p>
        <Countdown />
        <p className="muted small" style={{ marginTop: 6 }}>{t("Until then:", "D'ici là :")} <Link href="/archives">{t("replay a past edition", "rejouez une ancienne édition")}</Link>.</p>
      </section>
      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_RESULTS} />
    </div>
  );
}
