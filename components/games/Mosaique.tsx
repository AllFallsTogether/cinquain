"use client";
import { useEffect, useRef, useState } from "react";
import { Verdict, type GameUIProps } from "./shared";
import { visualUrl } from "./Flash";
import { useT } from "../AppProvider";
import { haptic, sfx } from "@/lib/fx";

function Grid({ size, on, onTap, truth, disabled }: { size: number; on: Set<number>; onTap?: (i: number) => void; truth?: Set<number>; disabled?: boolean }) {
  return (
    <div className="mosaic" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
      {Array.from({ length: size * size }, (_, i) => {
        const cls = truth ? (on.has(i) && truth.has(i) ? "hit" : on.has(i) ? "wrong" : truth.has(i) ? "miss" : "") : on.has(i) ? "on" : "";
        return <button key={i} type="button" className={`tile-cell ${cls}`} disabled={disabled} aria-pressed={on.has(i)} aria-label={`${Math.floor(i / size) + 1}-${(i % size) + 1}`} onClick={() => onTap?.(i)} />;
      })}
    </div>
  );
}

export function MosaiqueGame({ pub, gs, round, date, mode, start, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const [phase, setPhase] = useState<"ready" | "countdown" | "showing" | "input">(st.started ? "input" : "ready");
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [count, setCount] = useState(3);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const go = async () => {
    setPhase("countdown"); setCount(3); sfx.tick();
    if (!(await start())) { setPhase("ready"); return; }
    const data = fetch(`${visualUrl("mosaique", date, mode, round)}&t=${Date.now()}`, { cache: "no-store" }).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    for (const n of [2, 1]) timers.current.push(window.setTimeout(() => { setCount(n); sfx.tick(); }, (3 - n) * 600));
    timers.current.push(window.setTimeout(async () => {
      const d = await data;
      if (!d) { setPhase("input"); return; }
      setShown(new Set(d.cells)); setPhase("showing"); sfx.flash(); haptic(8);
      timers.current.push(window.setTimeout(() => { setShown(new Set()); setPhase("input"); }, r.seconds * 1000));
    }, 1800));
  };
  const tap = (i: number) => {
    if (phase !== "input") return;
    setSel((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else if (n.size < r.count) n.add(i); return n; });
    sfx.place();
  };

  if (st.done) {
    const rv = st.reveal as any, mine = new Set(st.answers[0] as number[]);
    const hits = [...mine].filter((x) => rv.cells.includes(x)).length;
    return (
      <div>
        <p className="prompt">{t(`Rebuild the ${r.count} tiles.`, `Reconstruisez les ${r.count} cases.`)}</p>
        <Grid size={r.size} on={mine} truth={new Set(rv.cells)} disabled />
        <p className="tiny muted center" style={{ marginTop: 6 }}><span className="legend hit" /> {t("found", "trouvée")} · <span className="legend miss" /> {t("missed", "oubliée")} · <span className="legend wrong" /> {t("wrong", "fausse")}</p>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={hits === r.count - 1 ? t("Only one tile missing!", "Une seule case manquante !") : null}
          extra={<p className="small" style={{ marginTop: 10 }}><b>{hits}/{r.count}</b> {t("tiles found", "cases trouvées")} · {mine.size - hits} {t("wrong", "fausse(s)")}</p>}>
          {rv.context}
        </Verdict>
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{t(`Remember the ${r.count} lit tiles.`, `Retenez les ${r.count} cases allumées.`)}<span className="sub">{t(`Shown once, for ${r.seconds} seconds.`, `Affichage unique, ${String(r.seconds).replace(".", ",")} secondes.`)}</span></p>
      <div className="mosaic-stage">
        <Grid size={r.size} on={phase === "showing" ? shown : sel} onTap={tap} disabled={phase !== "input"} />
        {phase === "ready" && <div className="mosaic-cover"><button className="btn game big" onClick={go} autoFocus>{t("I'm ready", "Je suis prêt")}</button></div>}
        {phase === "countdown" && <div className="mosaic-cover"><span className="get-ready" key={count}>{count}</span></div>}
      </div>
      {phase === "input" && (
        <div className="actions">
          <span className="muted small" style={{ alignSelf: "center" }}>{sel.size}/{r.count}</span>
          <button className="btn game big" disabled={busy || sel.size === 0} onClick={async () => { setBusy(true); await submit([...sel]); setBusy(false); }}>{busy ? "…" : t("Submit", "Valider")}</button>
        </div>
      )}
    </div>
  );
}
