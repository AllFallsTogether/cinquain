"use client";
import { useEffect, useRef, useState } from "react";
import { sfx, haptic } from "@/lib/fx";
import { useT } from "../AppProvider";

type Phase = "ready" | "countdown" | "showing" | "after";

export function currentTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
export const visualUrl = (game: string, date: string, mode: string, round: number) => `/api/visual?game=${game}&date=${date}&mode=${mode}&round=${round}&theme=${currentTheme()}`;

/**
 * Cadre à vue unique : compte à rebours 3-2-1, affichage pendant `seconds`, puis masquage.
 * L'image n'est demandée au serveur qu'après le démarrage de la manche (et deux fois au plus).
 */
export function FlashFrame({ game, date, mode, round, seconds, started, start, onHidden, alt }: {
  game: string; date: string; mode: string; round: number; seconds: number; started: boolean;
  start(): Promise<boolean>; onHidden(): void; alt: string;
}) {
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>(started ? "after" : "ready");
  const [count, setCount] = useState(3);
  const [src, setSrc] = useState<string | null>(null);
  const [seenNow, setSeenNow] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const go = async () => {
    setPhase("countdown"); setCount(3); sfx.tick();
    if (!(await start())) { setPhase("ready"); return; }
    const img = new Image();
    const loaded = new Promise<boolean>((res) => { img.onload = () => res(true); img.onerror = () => res(false); });
    img.src = `${visualUrl(game, date, mode, round)}&t=${Date.now()}`;
    for (const n of [2, 1]) timers.current.push(window.setTimeout(() => { setCount(n); sfx.tick(); }, (3 - n) * 600));
    timers.current.push(window.setTimeout(async () => {
      const ok = await loaded;
      if (!ok) { setPhase("after"); onHidden(); return; }
      setSrc(img.src); setPhase("showing"); setSeenNow(true); sfx.flash(); haptic(8);
      timers.current.push(window.setTimeout(() => { setPhase("after"); setSrc(null); onHidden(); }, seconds * 1000));
    }, 1800));
  };

  return (
    <div className="flash-frame" aria-live="polite">
      {phase === "showing" && src && (
        <>
          <img src={src} alt={alt} draggable={false} onContextMenu={(e) => e.preventDefault()} />
          <div className="flash-timer" style={{ animation: `grow ${seconds}s linear reverse both` }} />
        </>
      )}
      {phase !== "showing" && (
        <div className="flash-cover">
          {phase === "ready" && (
            <div className="stack" style={{ ["--gap" as any]: "14px", justifyItems: "center" }}>
              <p className="muted" style={{ fontWeight: 700 }}>{t(`Shown once, for ${String(seconds)} seconds.`, `Affichage unique, ${String(seconds).replace(".", ",")} secondes.`)}</p>
              <button className="btn game big" onClick={go} autoFocus>{t("I'm ready", "Je suis prêt")}</button>
            </div>
          )}
          {phase === "countdown" && <span className="get-ready" key={count}>{count}</span>}
          {phase === "after" && <p className="muted" style={{ fontWeight: 700 }}>{seenNow ? t("Gone! What did you see?", "Disparu ! Qu'avez-vous vu ?") : t("Already shown. Trust your memory.", "Déjà affiché. Faites confiance à votre souvenir.")}</p>}
        </div>
      )}
    </div>
  );
}
