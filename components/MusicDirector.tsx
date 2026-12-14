"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { music } from "@/lib/fx";

/** Pages où l'on joue : la musique s'efface (et ne gêne jamais Diapason ou Écho). */
const isGamePage = (p: string) => /^\/(jeu|bonus)\/[^/]+/.test(p) || /^\/archives\/[^/]+\/[^/]+/.test(p);

/** Lance ou coupe la musique d'ambiance selon la page et le réglage (désactivée par défaut). */
export function MusicDirector({ enabled }: { enabled: boolean }) {
  const path = usePathname();
  const want = enabled && !isGamePage(path);
  useEffect(() => {
    if (!want) { music.stop(); return; }
    // les navigateurs n'autorisent le son qu'après une action de l'utilisateur
    const go = () => music.start();
    go();
    window.addEventListener("pointerdown", go, { once: true });
    window.addEventListener("keydown", go, { once: true });
    const vis = () => (document.hidden ? music.stop() : music.start());
    document.addEventListener("visibilitychange", vis);
    return () => { window.removeEventListener("pointerdown", go); window.removeEventListener("keydown", go); document.removeEventListener("visibilitychange", vis); };
  }, [want]);
  useEffect(() => () => music.stop(), []);
  return null;
}
