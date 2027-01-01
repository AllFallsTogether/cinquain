"use client";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { factorLabel, formatQuantity, sig, tickLabel } from "@/lib/format";
import { Verdict, type GameUIProps } from "./shared";
import { useT } from "../AppProvider";
import { sfx } from "@/lib/fx";

export function EchelleGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const lastDec = useRef(-99);
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "echelle", round);
  const lo = Math.log10(r.min), hi = Math.log10(r.max);
  const [p, setP] = useState<number>(() => {
    const v = (st.answers[0] as number) ?? draft.get<number>(key);
    return v ? (Math.log10(v) - lo) / (hi - lo) : 0.5;
  });
  const [touched, setTouched] = useState(st.done || draft.get<number>(key) !== null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const toValue = (pp: number) => {
    let v = sig(10 ** (lo + pp * (hi - lo)), 2);
    if (r.integer) v = Math.max(1, Math.round(v));
    return Math.min(r.max, Math.max(r.min, v));
  };
  const value = st.done ? (st.answers[0] as number) : toValue(p);
  const posOf = (v: number) => (Math.log10(v) - lo) / (hi - lo);

  useEffect(() => { if (!st.done && touched) draft.set(key, value); }, [value, key, st.done, touched]);

  const fromPointer = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    const np = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
    const dec = Math.floor(lo + np * (hi - lo));
    if (dec !== lastDec.current) { sfx.tick(); lastDec.current = dec; }
    setP(np);
    setTouched(true);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.05 : 0.005;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setP((x) => Math.min(1, x + step)); setTouched(true); e.preventDefault(); }
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setP((x) => Math.max(0, x - step)); setTouched(true); e.preventDefault(); }
  };
  const onSubmit = async () => {
    setBusy(true);
    const ev = await submit(value);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  const decades = Array.from({ length: Math.round(hi - lo) + 1 }, (_, i) => Math.round(lo) + i);
  const rv = st.reveal as any;
  const thumbPos = st.done ? posOf(value) : p;
  const crowd = community[round]?.typical;

  return (
    <div>
      <p className="prompt">{r.question}<span className="sub">{t(`In ${r.unit}. Each mark multiplies by 10.`, `En ${r.unit}. Chaque graduation multiplie par 10.`)}</span></p>

      <div className="big-value" aria-live="polite">
        <div className="num">{touched ? formatQuantity(value, L, 2) : "?"}</div>
        <div className="unit">{r.unit}</div>
      </div>

      <div ref={ref} className="log-slider"
        onPointerDown={(e) => { if (st.done) return; dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (dragging.current && !st.done) fromPointer(e); }}
        onPointerUp={() => (dragging.current = false)} onPointerCancel={() => (dragging.current = false)}>
        <div className="track" />
        <div className="fill" style={{ width: `${thumbPos * 100}%` }} />
        {decades.map((d) => {
          const x = ((d - lo) / (hi - lo)) * 100;
          return <div key={d}><div className="tick" style={{ left: `${x}%` }} /><div className="tick-label" style={{ left: `${x}%` }}>{tickLabel(d, L)}</div></div>;
        })}
        {st.done && crowd != null && <div className="truth" style={{ left: `${posOf(crowd) * 100}%`, background: "var(--muted)", width: 2, opacity: 0.7 }} title={t("Players\u2019 typical estimate", "Estimation typique des joueurs")} />}
        {st.done && (
          <div className="truth" style={{ left: `${posOf(rv.answer) * 100}%` }}>
            <span className="truth-label">{formatQuantity(rv.answer, L, 3)}</span>
          </div>
        )}
        <div className="thumb" role="slider" tabIndex={st.done ? -1 : 0} aria-label={t("Your estimate", "Votre estimation")}
          aria-valuemin={r.min} aria-valuemax={r.max} aria-valuenow={value} aria-valuetext={`${formatQuantity(value, L)} ${r.unit}`}
          onKeyDown={onKey} style={{ left: `${thumbPos * 100}%`, opacity: touched ? 1 : 0.55, transition: dragging.current ? "none" : "left .12s" }} />
      </div>

      {!st.done ? (
        <div className="actions"><button className="btn game big" disabled={!touched || busy} onClick={onSubmit}>{busy ? "…" : t("Submit", "Valider")}</button></div>
      ) : (
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={(() => { const f = Math.max(value / rv.answer, rv.answer / value); return f > 1.07 && f < 1.35 ? t("Bang on the right magnitude!", "Pile le bon ordre de grandeur !") : null; })()}
          extra={<>
            <p className="small" style={{ marginTop: 10 }}>
              <b>{t("Answer", "Réponse")} : {rv.approx ? t("about ", "environ ") : ""}{formatQuantity(rv.answer, L, 3)} {r.unit}</b> · {t("you", "vous")} : {factorLabel(value, rv.answer, L)}
              {crowd != null && <> · {t("players", "joueurs")} : {formatQuantity(crowd, L, 2)}</>}
            </p>
          </>}>
          {rv.context}
        </Verdict>
      )}
      {st.done && <p className="tiny muted center" style={{ marginTop: 10 }}>{t("Source:", "Source :")} {rv.source}</p>}
    </div>
  );
}
