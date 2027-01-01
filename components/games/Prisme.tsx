"use client";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { colorName, fromHex, hsvToRgb, rgbToHsv, toHex } from "@/lib/games/color";
import { sfx, haptic } from "@/lib/fx";
import { Verdict, type GameUIProps } from "./shared";
import { FlashFrame } from "./Flash";
import { useT } from "../AppProvider";

type HSV = [number, number, number];

export function PrismeGame({ pub, gs, round, date, mode, start, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "prisme", round);
  const [hidden, setHidden] = useState(st.started);
  const [hsv, setHsv] = useState<HSV>(() => {
    const d = draft.get<HSV>(key);
    return d ?? [(round * 137 + 40) % 360, 45, 62];
  });
  const [touched, setTouched] = useState(!!draft.get(key));
  const [busy, setBusy] = useState(false);
  const pad = useRef<HTMLDivElement>(null), hue = useRef<HTMLDivElement>(null);
  const drag = useRef<"pad" | "hue" | null>(null);
  const lastTick = useRef(0);

  useEffect(() => { if (!st.done && touched) draft.set(key, hsv); }, [hsv, key, st.done, touched]);
  const hex = toHex(hsvToRgb(hsv[0], hsv[1], hsv[2]));

  const move = (e: React.PointerEvent) => {
    const which = drag.current; if (!which) return;
    const el = (which === "pad" ? pad : hue).current!; const b = el.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)), y = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
    setTouched(true);
    if (Date.now() - lastTick.current > 70) { sfx.tick(); lastTick.current = Date.now(); }
    setHsv((c) => (which === "pad" ? [c[0], Math.round(x * 100), Math.round((1 - y) * 100)] : [Math.round(x * 359), c[1], c[2]]));
  };
  const down = (which: "pad" | "hue") => (e: React.PointerEvent) => { drag.current = which; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); move(e); haptic(5); };
  const up = () => (drag.current = null);
  const key2 = (which: "pad" | "hue") => (e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 10 : 2;
    const m: Record<string, [number, number, number]> = which === "hue"
      ? { ArrowLeft: [-d, 0, 0], ArrowRight: [d, 0, 0] }
      : { ArrowLeft: [0, -d, 0], ArrowRight: [0, d, 0], ArrowUp: [0, 0, d], ArrowDown: [0, 0, -d] };
    const v = m[e.key]; if (!v) return;
    e.preventDefault(); setTouched(true);
    setHsv((c) => [(c[0] + v[0] + 360) % 360, Math.min(100, Math.max(0, c[1] + v[1])), Math.min(100, Math.max(0, c[2] + v[2]))]);
  };

  const onSubmit = async () => {
    setBusy(true);
    const ev = await submit(hex);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  if (st.done) {
    const rv = st.reveal as any, mine = st.answers[0] as string;
    const dE = (st.feedback as any)?.deltaE as number | undefined;
    const [th, ts, tv] = rgbToHsv(fromHex(rv.hex)), [mh, ms, mv] = rgbToHsv(fromHex(mine));
    const dh = ((mh - th + 540) % 360) - 180;
    const tips: string[] = [];
    if (Math.abs(dh) > 12 && ts > 15) tips.push(dh > 0 ? t("hue too far along the strip", "teinte trop loin sur la bande") : t("hue not far enough along the strip", "teinte trop tôt sur la bande"));
    if (Math.abs(ms - ts) > 12) tips.push(ms > ts ? t("too saturated", "trop saturée") : t("too washed out", "trop terne"));
    if (Math.abs(mv - tv) > 12) tips.push(mv > tv ? t("too bright", "trop claire") : t("too dark", "trop sombre"));
    return (
      <div>
        <p className="prompt">{t("How close was your colour?", "Votre couleur était-elle fidèle ?")}</p>
        <div className="swatches" style={{ marginTop: 18 }}>
          <div style={{ background: rv.hex }}><span className="lab">{t("Target", "Cible")} · {rv.name}</span></div>
          <div style={{ background: mine }}><span className="lab">{t("Yours", "La vôtre")} · {colorName(fromHex(mine), L)}</span></div>
        </div>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={dE != null && dE > 3 && dE < 8 ? t("Almost indistinguishable!", "Presque indiscernable !") : null}
          extra={<p className="small" style={{ marginTop: 10 }}>
            <b>{t("Colour distance", "Écart perceptuel")} : {dE != null ? Math.round(dE) : "—"}</b> {t("(0 = identical, 10 = noticeable, 40 = another colour)", "(0 = identique, 10 = visible, 40 = autre couleur)")}
            {tips.length > 0 && <><br />{t("Yours was", "La vôtre était")} : {tips.join(", ")}.</>}
          </p>}>
          {rv.context}
        </Verdict>
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{t("Remember this colour.", "Retenez cette couleur.")}<span className="sub">{r.hint}</span></p>
      {!hidden ? (
        <FlashFrame game="prisme" date={date} mode={mode} round={round} seconds={r.seconds} started={st.started} start={start}
          onHidden={() => setHidden(true)} alt={t("The colour to remember", "La couleur à retenir")} />
      ) : st.started && !touched ? <p className="muted small" style={{ marginTop: 12, fontWeight: 700 }}>{t("The colour has been shown. Mix it from memory:", "La couleur a été montrée. Recréez-la de mémoire :")}</p> : null}
      {hidden && (
        <>
          <div className="picker" onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <div className="mix-preview" style={{ background: touched ? hex : `repeating-linear-gradient(45deg, var(--paper-2) 0 10px, var(--card) 10px 20px)` }} aria-label={t("Your mix", "Votre mélange")} />
            <div ref={pad} className="pad" style={{ ["--h" as any]: hsv[0] }} onPointerDown={down("pad")} tabIndex={0} role="slider"
              aria-label={t("Saturation (left–right) and brightness (up–down)", "Saturation (gauche-droite) et luminosité (haut-bas)")} aria-valuetext={`${hsv[1]} / ${hsv[2]}`} onKeyDown={key2("pad")}>
              <span className="knob" style={{ left: `${hsv[1]}%`, top: `${100 - hsv[2]}%`, background: hex }} />
            </div>
            <div ref={hue} className="hue" onPointerDown={down("hue")} tabIndex={0} role="slider" aria-label={t("Hue", "Teinte")}
              aria-valuemin={0} aria-valuemax={359} aria-valuenow={hsv[0]} onKeyDown={key2("hue")}>
              <span className="knob" style={{ left: `${(hsv[0] / 359) * 100}%`, background: `hsl(${hsv[0]} 100% 50%)` }} />
            </div>
          </div>
          <div className="actions"><button className="btn game big" disabled={!touched || busy} onClick={onSubmit}>{busy ? "…" : t("This is my colour", "C'est ma couleur")}</button></div>
        </>
      )}
    </div>
  );
}
