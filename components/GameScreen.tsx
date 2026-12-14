"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, ApiError, type PlayState } from "@/lib/client";
import { gameMeta } from "@/lib/games/meta";
import type { GameId } from "@/lib/games/types";
import { confetti, sfx } from "@/lib/fx";
import { GameIcon, IconArrowLeft, IconArrowRight } from "./Icons";
import { useApp } from "./AppProvider";
import { Toast } from "./Toast";
import { CountUp } from "./CountUp";
import { HowTo } from "./GameArt";
import { BoussoleGame } from "./games/Boussole";
import { NueeGame } from "./games/Nuee";
import { FriseGame } from "./games/Frise";
import { EchelleGame } from "./games/Echelle";
import { PrismeGame } from "./games/Prisme";
import { GlobeGame } from "./games/Globe";
import { DiapasonGame } from "./games/Diapason";
import { MillesimeGame } from "./games/Millesime";
import { DuelGame } from "./games/Duel";
import { MosaiqueGame } from "./games/Mosaique";
import { EchoGame } from "./games/Echo";
import type { GameUIProps, Community } from "./games/shared";

const UI: Record<GameId, (p: GameUIProps) => React.ReactNode> = {
  boussole: BoussoleGame, globe: GlobeGame, nuee: NueeGame, prisme: PrismeGame, diapason: DiapasonGame,
  frise: FriseGame, millesime: MillesimeGame, echelle: EchelleGame, duel: DuelGame, mosaique: MosaiqueGame, echo: EchoGame,
};

/** base : "" (édition du jour), "/archives/AAAA-MM-JJ" (entraînement) ou "/bonus" (défis bonus). */
export function GameScreen({ initial, game, base }: { initial: PlayState; game: GameId; base: string }) {
  const { t, L, setToday, refreshMe } = useApp();
  const [state, setState] = useState(initial);
  const [toast, setToast] = useState<{ m: string; reward?: boolean } | null>(null);
  const [closed, setClosed] = useState(false);
  const [fresh, setFresh] = useState<number | null>(null);
  const meta = gameMeta(game, L);
  const gs = state.progress[game];
  const n = gs.rounds.length;
  const firstOpen = gs.rounds.findIndex((r) => !r.done);
  const anyProgress = gs.rounds.some((r) => r.attempts > 0 || r.started);
  const [view, setView] = useState<number | "intro" | "summary">(gs.done ? "summary" : anyProgress ? firstOpen : "intro");
  const [community, setCommunity] = useState<Community>({});
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const y = (topRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 70;
    if (window.scrollY > y) window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
  }, [view]);

  const publish = useCallback((s: PlayState) => {
    setState(s);
    if (s.mode === "daily" && s.date === s.today) {
      setToday({ date: s.date, total: s.total, order: s.order, done: Object.fromEntries(s.order.map((g) => [g, s.progress[g].done])) });
    }
  }, [setToday]);

  const loadCommunity = useCallback(async () => {
    if (state.mode !== "daily") return;
    try {
      const st = await api.stats(state.date);
      const c: Community = {};
      for (const r of st.perRound ?? []) if (r.game === game) c[r.round] = { typical: r.typical, avgAcc: r.avgAcc, players: r.players };
      setCommunity(c);
    } catch { /* non bloquant */ }
  }, [state.date, state.mode, game]);
  useEffect(() => { if (gs.rounds.some((r) => r.done)) loadCommunity(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onError = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.code === "closed") setClosed(true);
    setToast({ m: e instanceof Error ? e.message : t("Unexpected error.", "Erreur inattendue.") });
    return null;
  }, [t]);

  const submit = useCallback(async (round: number, answer: unknown) => {
    try {
      const r = await api.play({ date: state.date, mode: state.mode, game, round, answer });
      if (r.evaluation.done) setFresh(round);
      publish(r.state);
      if (r.evaluation.done) loadCommunity();
      if (r.state.finished) { refreshMe(); }
      if (r.rewards?.freeze) { sfx.reward(); setToast({ m: t("🧊 Streak freeze earned! It will save your streak if you miss a day.", "🧊 Gel de série gagné ! Il protégera votre série si vous manquez un jour."), reward: true }); }
      return r.evaluation;
    } catch (e) {
      if (e instanceof ApiError && (e.code === "done" || e.code === "conflict")) {
        try { publish(await api.state(state.date, state.mode)); } catch { /* */ }
      }
      return onError(e);
    }
  }, [state.date, state.mode, game, publish, loadCommunity, onError, refreshMe, t]);

  const start = useCallback(async (round: number) => {
    try { await api.start({ date: state.date, mode: state.mode, game, round }); return true; }
    catch (e) { onError(e); return false; }
  }, [state.date, state.mode, game, onError]);

  const nextGame = useMemo(() => {
    const order = state.order;
    const idx = order.indexOf(game);
    return [...order.slice(idx + 1), ...order.slice(0, idx)].find((g) => !state.progress[g].done) ?? null;
  }, [state, game]);
  const gameHref = (g: GameId) => (base === "" ? `/jeu/${g}` : `${base}/${g}`);
  const resultsHref = base === "" ? "/resultats" : base;
  const backLabel = base === "" ? t("Today", "Aujourd'hui") : base === "/bonus" ? t("Bonus", "Bonus") : `#${state.number}`;

  // célébration à la fin du dernier jeu
  const celebrated = useRef(false);
  useEffect(() => {
    if (view === "summary" && fresh !== null && !celebrated.current) {
      celebrated.current = true;
      if (state.finished) { confetti(160); sfx.fanfare(); }
      else { sfx.gameDone(); if ((gs.score ?? 0) >= 80) confetti(70); }
    }
  }, [view, fresh, state.finished, gs.score]);

  const Comp = UI[game];
  const viewRound = typeof view === "number" ? view : 0;
  const roundDots = gs.rounds.map((r, i) => (r.done ? "done" : view === i ? "current" : "todo"));
  const modeChip = state.mode === "practice" ? t("Practice", "Entraînement") : state.mode === "bonus" ? t("Bonus · Premium", "Bonus · Premium") : null;

  return (
    <div className="col" data-game={game} ref={topRef}>
      <div className="game-top">
        <Link href={base || "/"} className="back"><IconArrowLeft />{backLabel}</Link>
        <div className="row" style={{ gap: 12 }}>
          {modeChip && <span className="chip">{modeChip}</span>}
          {n > 1 && <div className="round-dots" role="img" aria-label={t(`Round ${Math.min(viewRound + 1, n)} of ${n}`, `Manche ${Math.min(viewRound + 1, n)} sur ${n}`)}>{roundDots.map((s, i) => <span key={i} data-state={s} />)}</div>}
        </div>
      </div>

      <div className="game-title">
        <span className="game-badge" aria-hidden><GameIcon id={game} style={{ color: "var(--on-g)" }} /></span>
        <div>
          <div className="eyebrow">{meta.skill}{n > 1 && typeof view === "number" ? ` · ${t("round", "manche")} ${view + 1}/${n}` : ""}</div>
          <h1>{meta.name}</h1>
        </div>
      </div>

      {closed && (
        <div className="warn" style={{ marginBottom: 14 }}>
          {t("This edition is over.", "Cette édition est terminée.")} <Link href={`/archives/${state.date}/${game}`}>{t("Replay it in practice", "La rejouer en entraînement")}</Link> {t("or", "ou")} <Link href="/">{t("play today's", "jouer celle du jour")}</Link>.
        </div>
      )}

      {view === "intro" && (
        <div className="game-stage">
          <p className="prompt">{meta.tagline}</p>
          <HowTo id={game} steps={meta.steps} />
          <ul className="rules">{meta.rules.map((r) => <li key={r}>{r}</li>)}</ul>
          <div className="score-legend">
            <span className="chip soft">{n} {n > 1 ? t("rounds", "manches") : t("round", "manche")}</span>
            <span className="chip soft">{t("100 points max", "100 points max")}</span>
            <span className="chip soft">⏱ {game === "frise" ? "1 min" : "1–2 min"}</span>
          </div>
          <div className="actions">
            <button className="btn game big" onClick={() => { sfx.tap(); setView(firstOpen === -1 ? "summary" : firstOpen); }} autoFocus>{t("Let's play", "C'est parti")} <IconArrowRight /></button>
          </div>
        </div>
      )}

      {typeof view === "number" && (
        <div className="game-stage" key={view}>
          <Comp
            pub={state.games[game]} gs={gs} round={view} date={state.date} mode={state.mode}
            community={community} fresh={fresh === view}
            submit={(a) => submit(view, a)} start={() => start(view)}
            isLast={view === n - 1}
            onNext={() => setView(view === n - 1 ? "summary" : view + 1)}
          />
        </div>
      )}

      {view === "summary" && (
        <div className="game-stage game-summary">
          <div className="eyebrow">{t("Score", "Score")} · {meta.name}</div>
          <div className="big num">{fresh !== null ? <CountUp to={gs.score ?? 0} onTick={sfx.tick} /> : gs.score ?? 0}<span style={{ fontSize: "1.4rem", color: "var(--muted)" }}>/100</span></div>
          {n > 1 && (
            <div className="mini-rounds">
              {gs.rounds.map((r, i) => <span key={i}><small>{t("Round", "Manche")} {i + 1}</small>{Math.round((r.acc ?? 0) * 100)}</span>)}
            </div>
          )}
          {state.finished && <p style={{ marginTop: 16, fontWeight: 800 }}>{t("That's all five! 🎉", "Les cinq sont bouclés ! 🎉")}</p>}
          {!state.finished && nextGame && <p className="muted small" style={{ marginTop: 14 }}>{t(`${state.order.filter((g) => !state.progress[g].done).length} game(s) left — keep the rhythm!`, `Encore ${state.order.filter((g) => !state.progress[g].done).length} jeu(x) : gardez le rythme !`)}</p>}
          <div className="actions">
            {nextGame ? (
              <Link className="btn big" href={gameHref(nextGame)} onClick={() => sfx.tap()}>{t("Next", "Suivant")} : {gameMeta(nextGame, L).name} <IconArrowRight /></Link>
            ) : (
              <Link className="btn gold big" href={resultsHref}>{t("See my result", "Voir mon résultat")} <IconArrowRight /></Link>
            )}
            <button className="btn ghost" onClick={() => setView(0)}>{t("Review answers", "Revoir les réponses")}</button>
          </div>
        </div>
      )}
      {toast && <Toast message={toast.m} reward={toast.reward} onDone={() => setToast(null)} ms={toast.reward ? 5000 : 3200} />}
    </div>
  );
}
