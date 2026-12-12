"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";

let landCache: any = null;
export async function loadLand() {
  if (!landCache) {
    const topo: any = (await import("world-atlas/land-110m.json")).default;
    landCache = feature(topo, topo.objects.land);
  }
  return landCache;
}

export interface LatLon { lat: number; lon: number }
export interface GlobeMarker extends LatLon { kind: "pin" | "truth" | "origin" | "crowd" }

/**
 * Globe 3D (projection orthographique) : glisser pour le faire tourner, toucher pour poser l'épingle.
 * Terres seules, sans frontières ni noms, à partir des données publiques Natural Earth.
 */
export function GlobeView({ markers = [], route, onPick, focus, size = 340, label, spin }: {
  markers?: GlobeMarker[]; route?: [LatLon, LatLon]; onPick?: (p: LatLon) => void; focus?: LatLon;
  size?: number; label: string; spin?: boolean;
}) {
  const [land, setLand] = useState<any>(landCache);
  const [rot, setRot] = useState<[number, number]>(() => (focus ? [-focus.lon, -focus.lat] : [-10, -25]));
  const [zoom, setZoom] = useState(1);
  const ref = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; r: [number, number]; moved: boolean } | null>(null);
  useEffect(() => { if (!land) loadLand().then(setLand).catch(() => {}); }, [land]);

  // animation douce vers le point à mettre en valeur (révélation)
  useEffect(() => {
    if (!focus) return;
    const target: [number, number] = [-focus.lon, -Math.max(-60, Math.min(60, focus.lat))];
    const reduced = document.documentElement.dataset.motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setRot(target); return; }
    let raf = 0; const t0 = performance.now(); let from: [number, number] | null = null;
    const step = (t: number) => {
      setRot((cur) => {
        from ??= cur;
        const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3;
        let dl = ((target[0] - from[0] + 540) % 360) - 180;
        return [from[0] + dl * e, from[1] + (target[1] - from[1]) * e];
      });
      if (t - t0 < 900) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [focus?.lat, focus?.lon]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!spin) return;
    let raf = 0;
    const step = () => { if (!drag.current) setRot(([l, p]) => [l + 0.15, p]); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [spin]);

  const r = size / 2 - 6;
  const proj = useMemo(() => geoOrthographic().rotate(rot).scale(r * zoom).translate([size / 2, size / 2]).clipAngle(90).precision(0.4), [rot, r, size, zoom]);
  const path = geoPath(proj);
  const arc = useMemo(() => {
    if (!route) return null;
    const ip = geoInterpolate([route[0].lon, route[0].lat], [route[1].lon, route[1].lat]);
    return { type: "LineString", coordinates: Array.from({ length: 65 }, (_, i) => ip(i / 64)) } as any;
  }, [route]);

  const toLocal = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    return [((e.clientX - b.left) / b.width) * size, ((e.clientY - b.top) / b.height) * size] as const;
  };
  const down = (e: React.PointerEvent) => {
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, r: rot, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (Math.hypot(dx, dy) > 5) d.moved = true;
    if (!d.moved) return;
    const k = 180 / (Math.PI * r * zoom) * (size / (ref.current?.getBoundingClientRect().width || size));
    setRot([d.r[0] + dx * k, Math.max(-85, Math.min(85, d.r[1] - dy * k))]);
  };
  const up = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null;
    if (!d || d.moved || !onPick) return;
    const [x, y] = toLocal(e);
    if (Math.hypot(x - size / 2, y - size / 2) > r * zoom) return;
    const ll = proj.invert?.([x, y]);
    if (ll) onPick({ lon: Math.round(ll[0] * 100) / 100, lat: Math.round(ll[1] * 100) / 100 });
  };
  const visible = (p: LatLon) => geoDistance([p.lon, p.lat], [-rot[0], -rot[1]]) < Math.PI / 2 - 0.01;

  return (
    <div className="globe-wrap">
      <svg ref={ref} viewBox={`0 0 ${size} ${size}`} className="globe" role="img" aria-label={label}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => (drag.current = null)}
        style={{ cursor: onPick ? "crosshair" : "grab", touchAction: "none" }}>
        <defs>
          <radialGradient id="globe-shade" cx="38%" cy="32%" r="75%">
            <stop offset="0" stopColor="var(--card)" stopOpacity="0" />
            <stop offset="1" stopColor="var(--ink)" stopOpacity=".18" />
          </radialGradient>
        </defs>
        <path d={path({ type: "Sphere" } as any) ?? ""} fill="var(--globe-sea)" />
        <path d={path(geoGraticule10()) ?? ""} fill="none" stroke="var(--ink)" strokeOpacity={0.07} strokeWidth={0.7} />
        {land && <path d={path(land) ?? ""} fill="var(--globe-land)" stroke="var(--ink)" strokeOpacity={0.25} strokeWidth={0.5} />}
        {arc && <path d={path(arc) ?? ""} fill="none" stroke="var(--g)" strokeWidth={2.4} strokeLinecap="round" className="globe-route" />}
        {markers.filter(visible).map((m, i) => {
          const p = proj([m.lon, m.lat]); if (!p) return null;
          if (m.kind === "crowd") return <circle key={i} cx={p[0]} cy={p[1]} r={3} fill="var(--muted)" opacity={0.6} />;
          if (m.kind === "origin") return <circle key={i} cx={p[0]} cy={p[1]} r={4.5} fill="var(--ink)" stroke="var(--card)" strokeWidth={1.5} />;
          const color = m.kind === "truth" ? "var(--g)" : "var(--ink)";
          return (
            <g key={i} transform={`translate(${p[0]},${p[1]})`} className="globe-pin">
              <path d="M0 0c-1.8-4.5-7-7.4-7-12.2a7 7 0 0 1 14 0c0 4.8-5.2 7.7-7 12.2z" fill={color} stroke="var(--card)" strokeWidth={1.5} />
              <circle cy={-12.3} r={2.6} fill="var(--card)" />
            </g>
          );
        })}
        <path d={path({ type: "Sphere" } as any) ?? ""} fill="url(#globe-shade)" stroke="var(--line)" strokeWidth={1} pointerEvents="none" />
      </svg>
      <div className="globe-zoom" role="group" aria-label="Zoom">
        <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.min(4, z * 1.5))} aria-label="Zoom in">+</button>
        <button type="button" className="icon-btn" onClick={() => setZoom((z) => Math.max(1, z / 1.5))} aria-label="Zoom out">−</button>
      </div>
    </div>
  );
}
