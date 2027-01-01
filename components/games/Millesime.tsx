"use client";
import { intlLocale, tr, type Locale } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { Verdict, type GameUIProps } from "./shared";
import { useT } from "../AppProvider";
import { sfx } from "@/lib/fx";

export const fmtYear = (y: number, L: Locale) => (y < 0 ? `${Math.abs(y).toLocaleString(intlLocale(L as Locale))} ${tr(L, "BC", "av. J.-C.")}` : String(y));

export function MillesimeGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "millesime", round);
  const span = r.max - r.min;
  const [year, setYear] = useState<number>(() => (st.answers[0] as number) ?? draft.get<number>(key) ?? Math.round(r.min + span / 2));
  const [touched, setTouched] = useState(st.done || draft.get<number>(key) !== null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const lastTick = useRef(0);
  useEffect(() => { if (!st.done && touched) draft.set(key, year); }, [year, key, st.done, touched]);

  const clamp = (y: number) => Math.min(r.max, Math.max(r.min, Math.round(y)));
  const set = (y: number) => { setYear(clamp(y)); setTouched(true); };
  const step = span <= 300 ? 1 : span <= 1000 ? 5 : 50;
  const fromPointer = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    const np = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width));
    const y = clamp(Math.round((r.min + np * span) / step) * step);
    if (Math.floor(y / (step * 10)) !== Math.floor(lastTick.current / (step * 10))) sfx.tick();
    lastTick.current = y; set(y);
  };
  const pos = (y: number) => ((y - r.min) / span) * 100;
  const tickEvery = span <= 300 ? 50 : span <= 1000 ? 200 : span <= 3000 ? 500 : 2000;
  const ticks: number[] = [];
  for (let y = Math.ceil(r.min / tickEvery) * tickEvery; y <= r.max; y += tickEvery) ticks.push(y);
  const nudges = span <= 300 ? [1, 10] : span <= 1000 ? [5, 50] : [50, 500];

  const onSubmit = async () => {
    setBusy(true);
    const ev = await submit(year);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };
  const rv = st.reveal as any;
  const shown = st.done ? (st.answers[0] as number) : year;
  const crowd = community[round]?.typical;

  return (
    <div>
      <p className="prompt">{t("In what year?", "En quelle année ?")}<span className="sub" style={{ fontSize: "1.05rem", color: "var(--ink)", fontWeight: 600 }}>{r.label}</span></p>
      <div className="big-value" aria-live="polite"><div className="num">{touched ? fmtYear(shown, L) : "?"}</div></div>
      <div ref={ref} className="log-slider"
        onPointerDown={(e) => { if (st.done) return; dragging.current = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); fromPointer(e); }}
        onPointerMove={(e) => { if (dragging.current && !st.done) fromPointer(e); }}
        onPointerUp={() => (dragging.current = false)} onPointerCancel={() => (dragging.current = false)}>
        <div className="track" />
        <div className="fill" style={{ width: `${pos(shown)}%` }} />
        {ticks.map((y) => <div key={y}><div className="tick" style={{ left: `${pos(y)}%` }} /><div className="tick-label" style={{ left: `${pos(y)}%` }}>{y < 0 ? `-${Math.abs(y)}` : y}</div></div>)}
        {st.done && crowd != null && <div className="truth" style={{ left: `${pos(crowd)}%`, background: "var(--muted)", width: 2, opacity: 0.7 }} />}
        {st.done && <div className="truth" style={{ left: `${pos(rv.year)}%` }}><span className="truth-label">{rv.display}</span></div>}
        <div className="thumb" role="slider" tabIndex={st.done ? -1 : 0} aria-label={t("Year", "Année")} aria-valuemin={r.min} aria-valuemax={r.max} aria-valuenow={shown}
          onKeyDown={(e) => { const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0; if (d) { e.preventDefault(); set(year + d * (e.shiftKey ? nudges[1] : nudges[0])); } }}
          style={{ left: `${pos(shown)}%`, opacity: touched ? 1 : 0.55 }} />
      </div>
      {!st.done ? (
        <>
          <div className="fine" role="group" aria-label={t("Fine tuning", "Ajustement fin")}>
            {[-nudges[1], -nudges[0], nudges[0], nudges[1]].map((d) => <button key={d} className="icon-btn" onClick={() => set(year + d)}>{d > 0 ? `+${d}` : `−${-d}`}</button>)}
          </div>
          <div className="actions"><button className="btn game big" disabled={!touched || busy} onClick={onSubmit}>{busy ? "…" : t("Submit", "Valider")}</button></div>
        </>
      ) : (
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={(() => { const off = Math.abs(shown - rv.year); return off > 0 && (st.acc ?? 0) >= 0.85 && (st.acc ?? 0) < 1 ? t(`Only ${off} year${off > 1 ? "s" : ""} off!`, `Seulement ${off} an${off > 1 ? "s" : ""} d'écart !`) : null; })()}
          extra={<p className="small" style={{ marginTop: 10 }}><b>{rv.display}</b> · {t("you", "vous")} : {fmtYear(shown, L)} · {t("off by", "écart")} {Math.abs(shown - rv.year).toLocaleString(intlLocale(L as Locale))} {t("yrs", "ans")}</p>}>
          {rv.context}
        </Verdict>
      )}
    </div>
  );
}
