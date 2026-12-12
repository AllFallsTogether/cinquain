"use client";
import Link from "next/link";
import type { PlayState } from "@/lib/server/play";
import { gameMeta } from "@/lib/games/meta";
import { sfx } from "@/lib/fx";
import { GameArt } from "./GameArt";
import { IconArrowRight } from "./Icons";
import { useT } from "./AppProvider";

/** Les tuiles des jeux d'une édition (accueil, archives, bonus). */
export function GameTiles({ state, base }: { state: PlayState; base: string }) {
  const { t, L } = useT();
  const href = (g: string) => (base ? `${base}/${g}` : `/jeu/${g}`);
  return (
    <section aria-label={t("Today's games", "Les jeux du jour")} className="tiles">
      {state.order.map((g, i) => {
        const m = gameMeta(g, L), p = state.progress[g];
        const inProgress = !p.done && p.rounds.some((r) => r.attempts || r.started);
        return (
          <Link key={g} href={href(g)} className="tile" data-game={g} data-done={p.done} style={{ ["--i" as any]: i }} onClick={() => sfx.tap()}>
            <div className="t-top">
              <span className="t-skill">{i + 1} · {m.skill}</span>
              {p.done && <span className="t-score num">{p.score}</span>}
            </div>
            <div>
              <div className="t-name">{m.name}</div>
              <p className="t-tag" style={{ marginTop: 6 }}>{m.tagline}</p>
            </div>
            <span className="t-state">{p.done ? t("✓ Done", "✓ Joué") : inProgress ? t("▶ Resume", "▶ Reprendre") : t("▶ Play", "▶ Jouer")}</span>
            <GameArt id={g} />
          </Link>
        );
      })}
    </section>
  );
}

/** Anneau de progression : un arc par jeu, rempli selon le score. */
export function ProgressRing({ state }: { state: PlayState }) {
  const { t } = useT();
  const R = 46, C = 2 * Math.PI * R, n = state.order.length, gap = 6, seg = C / n - gap;
  const done = state.order.filter((g) => state.progress[g].done).length;
  return (
    <div className="ring" aria-label={t(`${done} of ${n} games done`, `${done} jeux sur ${n} terminés`)}>
      <svg viewBox="0 0 110 110">
        {state.order.map((g, i) => {
          const p = state.progress[g];
          const fill = p.done ? Math.max(0.08, (p.score ?? 0) / 100) : 0;
          return (
            <g key={g} data-game={g}>
              <circle cx="55" cy="55" r={R} fill="none" stroke="var(--paper-2)" strokeWidth="11" strokeDasharray={`${seg} ${C - seg}`} strokeDashoffset={-i * (seg + gap)} strokeLinecap="round" />
              <circle className="seg-arc" cx="55" cy="55" r={R} fill="none" stroke="var(--g)" strokeWidth="11" strokeDasharray={`${seg * fill} ${C - seg * fill}`} strokeDashoffset={-i * (seg + gap)} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      <div className="ring-label"><div><b className="num">{state.total}</b><div className="tiny muted" style={{ fontWeight: 700 }}>/ {state.max}</div></div></div>
    </div>
  );
}

export function PlayCta({ state, base }: { state: PlayState; base: string }) {
  const { t, L } = useT();
  const next = state.order.find((g) => !state.progress[g].done);
  const started = state.order.some((g) => state.progress[g].rounds.some((r) => r.attempts > 0 || r.started));
  const href = (g: string) => (base ? `${base}/${g}` : `/jeu/${g}`);
  if (state.finished) return <Link className="btn gold block big" href={base || "/resultats"}>{t("See my result", "Voir mon résultat")} <IconArrowRight /></Link>;
  return (
    <Link className="btn block big game" data-game={next} href={href(next!)} onClick={() => sfx.tap()}>
      {started ? `${t("Continue", "Continuer")} : ${gameMeta(next!, L).name}` : t("Start playing", "Commencer")} <IconArrowRight />
    </Link>
  );
}
