"use client";
import { deviceTz } from "@/lib/time";
import { MusicDirector } from "./MusicDirector";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Toaster } from "./Toast";
import { ServiceWorker } from "./ServiceWorker";
import { AppModeSync } from "./AppModeSync";
import { useRouter } from "next/navigation";
import type { GameId } from "@/lib/games/types";
import { makeT, registerNl, type Locale, type T } from "@/lib/i18n";
import type { Prefs } from "@/lib/prefs";
import { setFxPrefs } from "@/lib/fx";
import type { Avatar } from "@/lib/progression";
import type { AppPlatform } from "@/lib/app-mode";

export interface TodayProgress { date: string; order: GameId[]; done: Partial<Record<GameId, boolean>>; total: number }
export interface Me { name: string; avatar: Avatar; premium: boolean; streak: number; level: number; levelProgress: number; xpToNext: number; playedToday: boolean; hasAccount: boolean }

interface Ctx {
  L: Locale; t: T; prefs: Prefs; me: Me | null;
  /** « android » dans l'appli Google Play (voir lib/app-mode.ts) */
  platform: AppPlatform;
  today: TodayProgress | null; setToday: (t: TodayProgress) => void;
  setLang: (L: Locale) => Promise<void>; setPrefs: (p: Partial<Prefs>) => Promise<void>; refreshMe: () => void;
}
const C = createContext<Ctx | null>(null);

export function applyTheme(p: Prefs) {
  const el = document.documentElement;
  const dark = p.theme === "dark" || (p.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  el.dataset.theme = dark ? "dark" : "light";
  el.dataset.motion = p.motion === "reduced" ? "reduced" : "full";
  el.dataset.contrast = p.contrast ? "high" : "normal";
  el.dataset.text = p.text;
  el.dataset.readable = p.readable ? "on" : "off";
}

export function AppProvider({ L, nl, prefs: initialPrefs, me, today: initialToday, serverTz, platform = "web", children }: { L: Locale; nl?: Record<string, string>; prefs: Prefs; me: Me | null; today: TodayProgress | null; serverTz?: string; platform?: AppPlatform; children: ReactNode }) {
  // dictionnaire néerlandais : envoyé par le serveur seulement quand la langue est le néerlandais
  if (nl) registerNl(nl);
  const router = useRouter();
  // Première visite (ou voyage) : la page a été rendue avec un autre fuseau que celui de l'appareil.
  // Le cookie cq_tz vient d'être posé par le script de <head> : on recharge les données du serveur.
  // Une seule fois par session, et seulement si le cookie a bien été accepté (sinon : boucle de rechargement).
  useEffect(() => {
    const z = deviceTz();
    if (!serverTz || serverTz === z || !document.cookie.includes(`cq_tz=${z}`)) return;
    try { if (sessionStorage.getItem("cq_tz_sync") === z) return; sessionStorage.setItem("cq_tz_sync", z); } catch { return; }
    router.refresh();
  }, [serverTz, router]);
  const [today, setToday] = useState(initialToday);
  const [prefs, setP] = useState(initialPrefs);
  useEffect(() => setToday(initialToday), [initialToday]);
  useEffect(() => {
    setFxPrefs(prefs); applyTheme(prefs);
    if (prefs.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme(prefs);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [prefs]);

  const save = useCallback(async (b: object) => {
    await fetch("/api/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).catch(() => {});
  }, []);
  const setLang = useCallback(async (next: Locale) => { await save({ lang: next }); router.refresh(); }, [save, router]);
  const setPrefs = useCallback(async (p: Partial<Prefs>) => { const n = { ...prefs, ...p }; setP(n); await save({ prefs: n }); }, [prefs, save]);
  const value = useMemo<Ctx>(() => ({ L, t: makeT(L), prefs, me, platform, today, setToday, setLang, setPrefs, refreshMe: () => router.refresh() }), [L, prefs, me, platform, today, setLang, setPrefs, router]);
  return <C.Provider value={value}>{children}<Toaster /><ServiceWorker /><AppModeSync platform={platform} /><MusicDirector enabled={prefs.music && prefs.sound} /></C.Provider>;
}
export function useApp() {
  const v = useContext(C);
  if (!v) throw new Error("useApp outside AppProvider");
  return v;
}
export const useT = () => { const { t, L } = useApp(); return { t, L }; };
