"use client";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { HZ_MAX, HZ_MIN, noteName } from "@/lib/games/diapason";
import { Verdict, type GameUIProps } from "./shared";
import { visualUrl } from "./Flash";
import { useT } from "../AppProvider";
import { haptic } from "@/lib/fx";

const LO = Math.log2(HZ_MIN), HI = Math.log2(HZ_MAX);
const toHz = (p: number) => Math.round(2 ** (LO + p * (HI - LO)) * 10) / 10;
const toPos = (hz: number) => (Math.log2(hz) - LO) / (HI - LO);

let ac: AudioContext | null = null;
function audioCtx() {
  try { ac ??= new (window.AudioContext || (window as any).webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; } catch { return null; }
}
/** Son du joueur, synthétisé localement (le son de la manche, lui, vient du serveur). */
function useSynth(wave: OscillatorType) {
  const node = useRef<{ o: OscillatorNode; g: GainNode } | null>(null);
  const stop = () => {
    const n = node.current, a = ac; node.current = null;
    if (!n || !a) return;
    n.g.gain.cancelScheduledValues(a.currentTime); n.g.gain.setTargetAtTime(0, a.currentTime, 0.03); n.o.stop(a.currentTime + 0.2);
  };
  const play = (hz: number, dur?: number) => {
    const a = audioCtx(); if (!a) return;
    if (node.current) { node.current.o.frequency.setTargetAtTime(hz, a.currentTime, 0.02); return; }
    const o = a.createOscillator(), g = a.createGain();
    o.type = wave; o.frequency.value = hz;
    g.gain.setValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime(0.16, a.currentTime + 0.03);
    o.connect(g).connect(a.destination); o.start();
    node.current = { o, g };
    if (dur) setTimeout(stop, dur * 1000);
  };
  useEffect(() => stop, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { play, stop };
}

async function playUrl(url: string) {
  const a = audioCtx(); if (!a) return false;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return false;
  const buf = await a.decodeAudioData(await res.arrayBuffer());
  const src = a.createBufferSource(); src.buffer = buf; src.connect(a.destination); src.start();
  return new Promise<boolean>((r) => { src.onended = () => r(true); });
}

export function DiapasonGame({ pub, gs, round, date, mode, start, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "diapason", round);
  const [p, setP] = useState(() => { const v = (st.answers[0] as number) ?? draft.get<number>(key); return v ? toPos(v) : 0.5; });
  const [touched, setTouched] = useState(st.done || draft.get<number>(key) !== null);
  const [listens, setListens] = useState(st.started ? 2 : 0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const synth = useSynth(r.wave);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const hz = st.done ? (st.answers[0] as number) : toHz(p);
  useEffect(() => { if (!st.done && touched) draft.set(key, hz); }, [hz, key, st.done, touched]);

  const listen = async () => {
    if (playing) return;
    setPlaying(true);
    if (listens === 0 && !(await start())) { setPlaying(false); return; }
    const ok = await playUrl(`${visualUrl("diapason", date, mode, round)}&t=${Date.now()}`);
    setListens((n) => (ok ? n + 1 : 2)); setPlaying(false); haptic(6);
  };
  const fromPointer = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    const np = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
    setP(np); setTouched(true); synth.play(toHz(np));
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.04 : 0.004;
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
    if (!d) return;
    e.preventDefault(); setTouched(true);
    setP((x) => { const n = Math.min(1, Math.max(0, x + d)); synth.play(toHz(n), 0.4); return n; });
  };
  const onSubmit = async () => {
    synth.stop(); setBusy(true);
    const ev = await submit(hz);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  const octaves = [200, 400, 800];
  const rv = st.reveal as any;
  const centsOff = (st.feedback as any)?.cents as number | undefined;

  return (
    <div>
      <p className="prompt">{t("Listen, then tune the slider to the same pitch.", "Écoutez, puis accordez le curseur sur la même hauteur.")}<span className="sub">{r.hint}</span></p>
      {!st.done && (
        <div className="listen-box">
          <button className={`listen-btn${playing ? " on" : ""}`} onClick={listen} disabled={playing || listens >= 2} aria-label={t("Play the tone", "Écouter le son")}>
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden><path d="M5 9v6h4l5 4V5L9 9z" fill="currentColor" /><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
          <p className="small muted">{listens >= 2 ? t("No listens left. Trust your ear.", "Plus d'écoute. Fiez-vous à votre oreille.") : t(`${2 - listens} listen${2 - listens > 1 ? "s" : ""} left · within 20 s`, `${2 - listens} écoute${2 - listens > 1 ? "s" : ""} restante${2 - listens > 1 ? "s" : ""} · sous 20 s`)}</p>
        </div>
      )}

      <div className="big-value" aria-live="polite">
        <div className="num">{touched ? `${Math.round(hz)} Hz` : "? Hz"}</div>
        <div className="unit">{touched ? noteName(hz, L) : t("drag to hear your tone", "glissez pour entendre votre son")}</div>
      </div>
      <div ref={ref} className="log-slider pitch"
        onPointerDown={(e) => { if (st.done) return; dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (dragging.current && !st.done) fromPointer(e); }}
        onPointerUp={() => { dragging.current = false; synth.stop(); }} onPointerCancel={() => { dragging.current = false; synth.stop(); }}>
        <div className="track" />
        <div className="fill" style={{ width: `${(st.done ? toPos(hz) : p) * 100}%` }} />
        {octaves.map((o) => <div key={o}><div className="tick" style={{ left: `${toPos(o) * 100}%` }} /><div className="tick-label" style={{ left: `${toPos(o) * 100}%` }}>{o} Hz</div></div>)}
        {st.done && <div className="truth" style={{ left: `${toPos(rv.hz) * 100}%` }}><span className="truth-label">{rv.hz} Hz</span></div>}
        <div className="thumb" role="slider" tabIndex={st.done ? -1 : 0} aria-label={t("Your pitch", "Votre hauteur")} aria-valuemin={HZ_MIN} aria-valuemax={HZ_MAX} aria-valuenow={Math.round(hz)}
          aria-valuetext={`${Math.round(hz)} Hz`} onKeyDown={onKey} style={{ left: `${(st.done ? toPos(hz) : p) * 100}%`, opacity: touched ? 1 : 0.55 }} />
      </div>

      {!st.done ? (
        <div className="actions">
          <button className="btn ghost" disabled={!touched} onClick={() => synth.play(hz, 1)}>{t("Hear mine", "Écouter le mien")}</button>
          <button className="btn game big" disabled={!touched || busy || listens === 0} onClick={onSubmit}>{busy ? "…" : t("Submit", "Valider")}</button>
        </div>
      ) : (
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={centsOff != null && centsOff > 15 && centsOff <= 60 ? t("Under a semitone — nice ear!", "Moins d'un demi-ton : belle oreille !") : null}
          extra={<>
            <p className="small" style={{ marginTop: 10 }}><b>{t("Tone", "Son")} : {rv.hz} Hz ({rv.note})</b> · {t("you", "vous")} : {Math.round(hz)} Hz{centsOff != null && <> · {(centsOff / 100).toFixed(1).replace(".", (L === "en" ? "." : ","))} {t("semitones off", "demi-tons d'écart")}</>}</p>
            <div className="row" style={{ gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <button className="btn ghost small" onClick={() => playUrl(`${visualUrl("diapason", date, mode, round)}&reveal=1`)}>{t("▶ Original", "▶ Original")}</button>
              <button className="btn ghost small" onClick={() => synth.play(hz, 1)}>{t("▶ Yours", "▶ Le vôtre")}</button>
            </div>
          </>}>
          {rv.context}
        </Verdict>
      )}
    </div>
  );
}
