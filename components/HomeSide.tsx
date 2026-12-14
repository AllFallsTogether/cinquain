"use client";
import Link from "next/link";
import type { PlayState } from "@/lib/server/play";
import { levelName } from "@/lib/progression";
import { plural } from "@/lib/i18n";
import { useApp } from "./AppProvider";
import { Countdown } from "./Countdown";
import { PlayCta, ProgressRing } from "./DayOverview";
import { Avatar } from "./Avatar";

export function HomeSide({ state, playing, finished }: { state: PlayState; playing: number; finished: number }) {
  const { t, L, me } = useApp();
  const left = state.order.filter((g) => !state.progress[g].done).length;
  return (
    <div className="stack" style={{ ["--gap" as any]: "18px" }}>
      <section className="card pad">
        <div className="ring-card">
          <ProgressRing state={state} />
          <div>
            <div className="eyebrow">{t("Your game", "Votre partie")}</div>
            <p style={{ fontWeight: 800, fontSize: "1.15rem", marginTop: 4 }}>
              {state.finished ? `« ${state.title} »` : left === 5 ? t("Five fresh games await.", "Cinq jeux tout neufs vous attendent.") : t(`${left} to go — you're on a roll.`, `Encore ${left} : vous êtes lancé.`)}
            </p>
            {me && me.streak > 0 && !me.playedToday && <p className="small" style={{ marginTop: 6, fontWeight: 700, color: "var(--c-echelle)" }}>🔥 {t(`Keep your ${me.streak}-day streak alive today!`, `Gardez votre série de ${me.streak} jours en jouant aujourd'hui !`)}</p>}
          </div>
        </div>
        <div style={{ marginTop: 18 }}><PlayCta state={state} base="" /></div>
        <p className="small center muted" style={{ marginTop: 14, fontWeight: 700 }}>
          <span className="live-dot" /> {playing > 0 ? t(`${playing} ${plural(L, playing, "player", "players", "joueur", "joueurs")} today`, `${playing} ${plural(L, playing, "player", "players", "joueur", "joueurs")} aujourd'hui`) : t("Be the first player today", "Soyez le premier joueur du jour")}
          {finished > 0 && <> · {finished} {t("finished", "ont terminé")}</>}
        </p>
      </section>

      {me && (
        <Link href="/profil" className="card pad" style={{ textDecoration: "none", display: "block" }}>
          <div className="row" style={{ gap: 14 }}>
            <Avatar a={me.avatar} size={52} premium={me.premium} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="row between"><b>{me.name}</b><span className="chip">{t("Lvl", "Niv.")} {me.level}</span></div>
              <div className="tiny muted" style={{ fontWeight: 700, margin: "2px 0 8px" }}>{levelName(me.level, L)} · {t(`${me.xpToNext} XP to level ${me.level + 1}`, `${me.xpToNext} XP avant le niveau ${me.level + 1}`)}</div>
              <div className="xp-bar"><i style={{ width: `${Math.max(3, me.levelProgress * 100)}%` }} /></div>
            </div>
          </div>
        </Link>
      )}

      <section className="card pad center">
        <div className="eyebrow">{t("Next edition in", "Prochaine édition dans")}</div>
        <Countdown />
        <p className="tiny muted" style={{ marginTop: 4 }}>{t("Five new games at midnight, your local time.", "Cinq nouveaux jeux à minuit, heure locale.")}</p>
      </section>

      <section className="card pad bonus-card">
        <div className="stars" aria-hidden>{[[12, 18, "#f4b316"], [80, 22, "#b04fd8"], [64, 70, "#4461f2"], [26, 76, "#1f9d6b"], [90, 60, "#ee5a3c"]].map(([x, y, c], i) => <i key={i} style={{ left: `${x}%`, top: `${y}%`, background: c as string, animationDelay: `${i * 0.4}s` }} />)}</div>
        <div className="eyebrow" style={{ color: "var(--gold-text)" }}>✦ {t("Bonus challenges", "Défis bonus")}</div>
        <p style={{ fontWeight: 800, fontSize: "1.1rem", margin: "6px 0 12px" }}>{t("Still hungry? Three extra games every day.", "Encore faim ? Trois jeux en plus chaque jour.")}</p>
        <Link href={me?.premium ? "/bonus" : "/premium"} className="btn gold small">{me?.premium ? t("Play the bonus", "Jouer le bonus") : t("Discover Premium", "Découvrir Premium")}</Link>
      </section>
    </div>
  );
}
