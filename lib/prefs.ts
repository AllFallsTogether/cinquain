/** Préférences d'affichage, stockées dans un cookie (lu au rendu serveur). */
export const PREFS_COOKIE = "cq_prefs";
export interface Prefs { theme: "system" | "light" | "dark"; motion: "full" | "reduced"; sound: boolean; haptics: boolean; contrast: boolean }
export const DEFAULT_PREFS: Prefs = { theme: "system", motion: "full", sound: true, haptics: true, contrast: false };
export function normalizePrefs(p: any): Prefs {
  return {
    theme: p?.theme === "light" || p?.theme === "dark" ? p.theme : "system",
    motion: p?.motion === "reduced" ? "reduced" : "full",
    sound: p?.sound !== false,
    haptics: p?.haptics !== false,
    contrast: p?.contrast === true,
  };
}
export function parsePrefs(raw: string | undefined): Prefs {
  if (!raw) return DEFAULT_PREFS;
  try { return normalizePrefs(JSON.parse(raw)); } catch { return DEFAULT_PREFS; }
}
