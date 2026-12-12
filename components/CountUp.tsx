"use client";
import { useEffect, useRef, useState } from "react";

/** Nombre qui défile jusqu'à sa valeur (respecte le mouvement réduit). */
export function CountUp({ to, ms = 900, onTick }: { to: number; ms?: number; onTick?: () => void }) {
  const [v, setV] = useState(0);
  const last = useRef(0);
  useEffect(() => {
    const reduced = document.documentElement.dataset.motion === "reduced" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || to === 0) { setV(to); return; }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      const val = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (onTick && Math.floor(val / 10) !== Math.floor(last.current / 10)) onTick();
      last.current = val; setV(val);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return <>{v}</>;
}
