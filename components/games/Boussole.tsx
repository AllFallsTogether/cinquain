"use client";
import { tr } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { geoAzimuthalEquidistant, geoGraticule10, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import { draft } from "@/lib/client";
import { compassName, angleDiff } from "@/lib/games/geo";
import { Verdict, type GameUIProps } from "./shared";
import { useT } from "../AppProvider";
import { sfx, haptic } from "@/lib/fx";
import { geoInterpolate } from "d3-geo";
import { GlobeView } from "./GlobeView";

const R = 150; // rayon du cadran (unités SVG)

let landCache: any = null;
async function loadLand() {
  if (!landCache) {
    const topo: any = (await import("world-atlas/land-110m.json")).default;
    landCache = feature(topo, topo.objects.land);
  }
  return landCache;
}

function polar(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [Math.sin(a) * r, -Math.cos(a) * r] as const;
}

function Needle({ angle, color, width = 5, dashed, len = R - 18 }: { angle: number; color: string; width?: number; dashed?: boolean; len?: number }) {
  const [x, y] = polar(angle, len);
  const [hx1, hy1] = polar(angle - 5, len - 18), [hx2, hy2] = polar(angle + 5, len - 18);
  return (
    <g style={{ transition: "transform .2s" }}>
      <line x1={0} y1={0} x2={x} y2={y} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "2 9" : undefined} />
      {!dashed && <path d={`M${x},${y} L${hx1},${hy1} L${hx2},${hy2} Z`} fill={color} />}
      <circle r={9} fill="var(--card)" stroke={color} strokeWidth={3} />
    </g>
  );
}

function MapDisc({ from, to, distance }: { from: { lat: number; lon: number }; to: { lat: number; lon: number }; distance: number }) {
  const [land, setLand] = useState<any>(landCache);
  useEffect(() => { if (!land) loadLand().then(setLand).catch(() => {}); }, [land]);
  const deg = (distance / 6371.0088) * (180 / Math.PI);
  const clip = Math.min(178, deg + Math.max(14, deg * 0.28));
  const inner = R - 16;
  const proj = geoAzimuthalEquidistant().rotate([-from.lon, -from.lat]).clipAngle(clip).scale(inner / ((clip * Math.PI) / 180)).translate([0, 0]).precision(0.3);
  const path = geoPath(proj);
  const route = path({ type: "LineString", coordinates: [[from.lon, from.lat], [to.lon, to.lat]] });
  const dest = proj([to.lon, to.lat]);
  return (
    <g style={{ animation: "fadein .7s var(--ease) both" }}>
      <circle r={inner} fill="var(--tint)" />
      <path d={path(geoGraticule10()) ?? ""} fill="none" stroke="var(--g)" strokeOpacity={0.12} strokeWidth={0.7} />
      {land && <path d={path(land) ?? ""} fill="var(--g)" fillOpacity={0.22} stroke="var(--g)" strokeOpacity={0.45} strokeWidth={0.6} />}
      {route && <path d={route} fill="none" stroke="var(--g)" strokeWidth={2.2} strokeDasharray="1 5" strokeLinecap="round" />}
      {dest && <g transform={`translate(${dest[0]},${dest[1]})`}><circle r={6} fill="var(--g)" /><circle r={11} fill="none" stroke="var(--g)" strokeWidth={1.5} /></g>}
    </g>
  );
}

export function BoussoleGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const LETTERS = [["N", 0], ["E", 90], ["S", 180], [tr(L, "W", "O"), 270]] as const;
  const lastTick = useRef(0);
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "boussole", round);
  const [angle, setAngle] = useState<number>(() => (st.answers[0] as number) ?? draft.get<number>(key) ?? 0);
  const [touched, setTouched] = useState(st.done || draft.get<number>(key) !== null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const done = st.done;
  const reveal = st.reveal as any;

  useEffect(() => { if (!done && touched) draft.set(key, angle); }, [angle, done, key, touched]);

  const setFromPointer = (e: React.PointerEvent) => {
    const el = ref.current; if (!el) return;
    const b = el.getBoundingClientRect();
    const dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
    if (Math.hypot(dx, dy) < 8) return;
    let a = (Math.atan2(dx, -dy) * 180) / Math.PI;
    a = (a + 360) % 360;
    const v = Math.round(a);
    if (Math.floor(v / 15) !== Math.floor(lastTick.current / 15)) { sfx.tick(); haptic(4); }
    lastTick.current = v;
    setAngle(v); setTouched(true);
  };
  const nudge = (d: number) => { setAngle((a) => (a + d + 360) % 360); setTouched(true); };

  const onSubmit = async () => {
    setBusy(true);
    const ev = await submit(angle);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  const mine = done ? (st.answers[0] as number) : angle;
  const err = done ? angleDiff(mine, reveal.bearing) : 0;
  const crowd = community[round]?.typical;

  return (
    <div>
      <p className="prompt">
        {t("From", "Depuis")} <strong>{r.from.name}</strong>, {t("aim at", "visez")} <strong>{r.to.name}</strong>.
        <span className="sub">{r.from.country} → {r.to.country} · {r.kind === "piege" ? t("Don't trust your mental map.", "Méfiez-vous de votre carte mentale.") : r.kind === "proche" ? t("Warm-up.", "Échauffement.") : t("Long haul.", "Longue distance.")}</span>
      </p>

      <div
        ref={ref}
        className="dial-wrap"
        onPointerDown={(e) => { if (done) return; dragging.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); setFromPointer(e); }}
        onPointerMove={(e) => { if (dragging.current && !done) setFromPointer(e); }}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        style={{ cursor: done ? "default" : "pointer" }}
      >
        <svg viewBox={`${-R - 22} ${-R - 22} ${2 * R + 44} ${2 * R + 44}`} role="img" aria-label={done ? t(`True bearing ${Math.round(reveal.bearing)} degrees, your answer ${Math.round(mine)} degrees`, `Cap réel ${Math.round(reveal.bearing)} degrés, votre réponse ${Math.round(mine)} degrés`) : t(`Dial: ${angle} degrees`, `Cadran : ${angle} degrés`)}>
          <circle r={R} fill="var(--card)" stroke="var(--ink)" strokeWidth={2.5} />
          {done && <MapDisc from={reveal.from} to={reveal.to} distance={reveal.distance} />}
          {Array.from({ length: 72 }, (_, i) => {
            const a = i * 5, long = a % 90 === 0, mid = a % 30 === 0;
            const [x1, y1] = polar(a, R - (long ? 16 : mid ? 11 : 6)), [x2, y2] = polar(a, R - 1);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--ink-2)" strokeOpacity={long ? 0.9 : mid ? 0.55 : 0.25} strokeWidth={long ? 2 : 1.2} />;
          })}
          {LETTERS.map(([l, a]) => { const [x, y] = polar(a, R + 13); return <text key={l} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily="var(--display)" fontWeight={800} fontSize={16} fill={l === "N" ? "var(--g)" : "var(--ink-2)"}>{l}</text>; })}
          {!done && <><line x1={-R + 20} y1={0} x2={R - 20} y2={0} stroke="var(--line-soft)" strokeWidth={2} /><line x1={0} y1={-R + 20} x2={0} y2={R - 20} stroke="var(--line-soft)" strokeWidth={2} /></>}
          {done && err > 1 && (() => {
            const a1 = mine, a2 = reveal.bearing;
            let d = ((a2 - a1 + 540) % 360) - 180;
            const [sx, sy] = polar(a1, 46), [ex, ey] = polar(a1 + d, 46);
            return <path d={`M${sx},${sy} A46,46 0 0 ${d > 0 ? 1 : 0} ${ex},${ey}`} fill="none" stroke="var(--g)" strokeWidth={3} strokeOpacity={0.5} />;
          })()}
          {done && crowd != null && <Needle angle={crowd} color="var(--muted)" width={2} dashed len={R - 30} />}
          <Needle angle={mine} color="var(--ink)" width={done ? 3 : 6} />
          {done && <Needle angle={reveal.bearing} color="var(--g)" width={5} />}
          {!done && touched === false && <text y={R * 0.55} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--muted)">{t("Tap or drag on the dial", "Touchez ou glissez sur le cadran")}</text>}
        </svg>
      </div>

      {!done ? (
        <>
          <div className="dial-readout"><span className="num">{angle}°</span> <span className="muted">· {compassName(angle, L)}</span></div>
          <div className="fine" role="group" aria-label={t("Fine tuning", "Ajustement fin")}>
            <button className="icon-btn" onClick={() => nudge(-10)} aria-label={t("Turn 10 degrees left", "Tourner de 10 degrés vers la gauche")}>−10</button>
            <button className="icon-btn" onClick={() => nudge(-1)} aria-label={t("Turn 1 degree left", "Tourner de 1 degré vers la gauche")}>−1</button>
            <button className="icon-btn" onClick={() => nudge(1)} aria-label={t("Turn 1 degree right", "Tourner de 1 degré vers la droite")}>+1</button>
            <button className="icon-btn" onClick={() => nudge(10)} aria-label={t("Turn 10 degrees right", "Tourner de 10 degrés vers la droite")}>+10</button>
          </div>
          <div className="actions">
            <button className="btn game big" disabled={!touched || busy} onClick={onSubmit}>{busy ? "…" : t("Lock this bearing", "Valider ce cap")}</button>
          </div>
        </>
      ) : (
        <>
        <div className="globe-reveal">
          <GlobeView size={300} label={t(`Shortest route from ${r.from.name} to ${r.to.name} on the globe`, `Plus court chemin de ${r.from.name} à ${r.to.name} sur le globe`)}
            route={[reveal.from, reveal.to]} markers={[{ ...reveal.from, kind: "origin" }, { ...reveal.to, kind: "truth" }]}
            focus={(() => { const [lon, lat] = geoInterpolate([reveal.from.lon, reveal.from.lat], [reveal.to.lon, reveal.to.lat])(0.5); return { lat, lon }; })()} />
          <p className="tiny muted center">{t("The real shortest path, on a round Earth. Drag to explore.", "Le vrai plus court chemin, sur une Terre ronde. Glissez pour explorer.")}</p>
        </div>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={err > 2 && err <= 6 ? t(`So close — only ${Math.round(err)}° off!`, `Si près : seulement ${Math.round(err)}° d'écart !`) : null}
          extra={<p className="small" style={{ marginTop: 10 }}>
            <b>{t("True bearing", "Cap réel")} {Math.round(reveal.bearing)}°</b> · {t("you", "vous")} : {Math.round(mine)}° · {t("off by", "écart")} {Math.round(err)}°
            {crowd != null && <> · {t("players", "joueurs")} : {Math.round(crowd)}°</>}
          </p>}>
          {reveal.context}
        </Verdict>
        </>
      )}
    </div>
  );
}
