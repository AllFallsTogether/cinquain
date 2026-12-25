/** Préférences d'affichage, stockées dans un cookie (lu au rendu serveur). */
export const PREFS_COOKIE = "cq_prefs";
export interface Prefs { theme: "system" | "light" | "dark"; motion: "full" | "reduced"; sound: boolean; music: boolean; haptics: boolean; contrast: boolean; text: "m" | "l" | "xl"; readable: boolean }
export const DEFAULT_PREFS: Prefs = { theme: "system", motion: "full", sound: true, music: false, haptics: true, contrast: false, text: "m", readable: false };
export function normalizePrefs(p: any): Prefs {
  return {
    theme: p?.theme === "light" || p?.theme === "dark" ? p.theme : "system",
    motion: p?.motion === "reduced" ? "reduced" : "full",
    sound: p?.sound !== false,
    music: p?.music === true,
    haptics: p?.haptics !== false,
    contrast: p?.contrast === true,
    text: p?.text === "l" || p?.text === "xl" ? p.text : "m",
    readable: p?.readable === true,
  };
}
export function parsePrefs(raw: string | undefined): Prefs {
  if (!raw) return DEFAULT_PREFS;
  try { return normalizePrefs(JSON.parse(raw)); } catch { return DEFAULT_PREFS; }
}
