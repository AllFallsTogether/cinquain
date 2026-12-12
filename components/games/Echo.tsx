"use client";
import { useEffect, useRef, useState } from "react";
import { ECHO_PADS } from "@/lib/games/echo";
import { Verdict, type GameUIProps } from "./shared";
import { visualUrl } from "./Flash";
import { useT } from "../AppProvider";
import { haptic, sfx } from "@/lib/fx";

export const PAD_NOTES = [262, 294, 330, 392, 440]; // gamme pentatonique : aucune combinaison ne sonne faux

function Pads({ lit, onTap, disabled, marks }: { lit: number | null; onTap?: (i: number) => void; disabled?: boolean; marks?: (boolean | null)[] }) {
  return (
    <div className="echo-pads">
      {Array.from({ length: ECHO_PADS }, (_, i) => (
        <button key={i} type="button" className={`echo-pad${lit === i ? " lit" : ""}`} data-i={i} disabled={disabled}
          aria-label={`${i + 1}`} onPointerDown={(e) => { e.preventDefault(); onTap?.(i); }}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap?.(i); } }}>
          {marks?.[i] != null && <span className="mark">{marks[i] ? "✓" : ""}</span>}
        </button>
      ))}
    </div>
  );
}

export function EchoGame({ pub, gs, round, date, mode, start, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const [phase, setPhase] = useState<"ready" | "playing" | "input">(st.started ? "input" : "ready");
  const [plays, setPlays] = useState(st.started ? 2 : 0);
  const [lit, setLit] = useState<number | null>(null);
  const [input, setInput] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const flashPad = (i: number, ms: number) => {
    setLit(i); sfx.note(PAD_NOTES[i], ms / 1000);
    timers.current.push(window.setTimeout(() => setLit(null), ms));
  };
  const playSeq = (seq: number[], stepMs: number) => new Promise<void>((res) => {
    seq.forEach((p, k) => timers.current.push(window.setTimeout(() => flashPad(p, stepMs * 0.7), 500 + k * stepMs)));
    timers.current.push(window.setTimeout(res, 500 + seq.length * stepMs));
  });

  const watch = async () => {
    setPhase("playing"); setInput([]);
    if (plays === 0 && !(await start())) { setPhase("ready"); return; }
    const res = await fetch(`${visualUrl("echo", date, mode, round)}&t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) { setPlays(2); setPhase("input"); return; }
    const { seq, stepMs } = await res.json();
    setPlays((n) => n + 1);
    await playSeq(seq, stepMs);
    setPhase("input");
  };
  const tap = (i: number) => {
    if (phase !== "input" || input.length >= r.length) return;
    flashPad(i, 220); haptic(5);
    setInput((x) => [...x, i]);
  };
  const onSubmit = async () => { setBusy(true); await submit(input); setBusy(false); };

  if (st.done) {
    const rv = st.reveal as any, mine = st.answers[0] as number[];
    return (
      <div>
        <p className="prompt">{t("Play the sequence back.", "Rejouez la suite.")}<span className="sub">{r.hint}</span></p>
        <div className="seq-compare">
          <div><span className="tiny muted">{t("Sequence", "Suite")}</span><div className="seq">{rv.seq.map((p: number, k: number) => <i key={k} data-i={p} />)}</div></div>
          <div><span className="tiny muted">{t("You", "Vous")}</span><div className="seq">{mine.map((p, k) => <i key={k} data-i={p} className={p === rv.seq[k] ? "" : "off"} />)}</div></div>
        </div>
        <div className="actions" style={{ marginTop: 6 }}><button className="btn ghost small" onClick={() => playSeq(rv.seq, 520)}>{t("▶ Replay the sequence", "▶ Rejouer la suite")}</button></div>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={(st.acc ?? 0) >= 0.7 && (st.acc ?? 0) < 1 ? t("Just one note astray!", "Une seule note de travers !") : null}>
          {rv.context}
        </Verdict>
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{t("Watch, then play the sequence back.", "Regardez, puis rejouez la suite.")}<span className="sub">{r.hint}</span></p>
      <Pads lit={lit} onTap={tap} disabled={phase !== "input"} />
      <div className="seq-progress" aria-live="polite">
        {Array.from({ length: r.length }, (_, k) => <i key={k} data-i={input[k]} className={k < input.length ? "on" : ""} />)}
      </div>
      <div className="actions">
        {phase === "ready" && <button className="btn game big" onClick={watch} autoFocus>{t("Play the sequence", "Lancer la suite")}</button>}
        {phase === "playing" && <p className="muted" style={{ fontWeight: 700 }}>{t("Watch closely…", "Regardez bien…")}</p>}
        {phase === "input" && <>
          <button className="btn ghost" disabled={!input.length} onClick={() => setInput((x) => x.slice(0, -1))}>{t("Undo", "Annuler")}</button>
          {plays < 2 && input.length === 0 && <button className="btn ghost" onClick={watch}>{t("Watch again (1×)", "Revoir (1×)")}</button>}
          <button className="btn game big" disabled={input.length !== r.length || busy} onClick={onSubmit}>{busy ? "…" : t("Submit", "Valider")}</button>
        </>}
      </div>
    </div>
  );
}
