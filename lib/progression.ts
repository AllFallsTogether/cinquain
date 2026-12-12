/** Progression partagée client/serveur : niveaux, badges. */
import type { Locale } from "./i18n";

/** XP cumulée nécessaire pour atteindre le niveau n (niveau 1 = 0). */
export const xpForLevel = (n: number) => 150 * n * (n - 1);
export function levelFromXp(xp: number) {
  let n = 1;
  while (xpForLevel(n + 1) <= xp) n++;
  const base = xpForLevel(n), next = xpForLevel(n + 1);
  return { level: n, xp, base, next, progress: (xp - base) / (next - base) };
}
export function levelName(level: number, L: Locale) {
  const names: [number, string, string][] = [[1, "Apprentice", "Apprenti"], [3, "Rhymer", "Rimailleur"], [6, "Versifier", "Versificateur"], [10, "Poet", "Poète"],
    [15, "Bard", "Barde"], [21, "Laureate", "Lauréat"], [30, "Muse", "Muse"], [45, "Legend", "Légende"]];
  const n = [...names].reverse().find(([min]) => level >= min)!;
  return L === "fr" ? n[2] : n[1];
}

export type Metric = "played" | "maxStreak" | "perfectRounds" | "masterpieces" | "gamesMastered" | "practiceDays" | "friends" | "bonusDays" | "earlyBird" | "nightOwl" | "bestTotal" | "level";
export interface BadgeDef { id: string; icon: string; metric: Metric; goal: number; tier: 1 | 2 | 3; en: [string, string]; fr: [string, string] }

export const BADGES: BadgeDef[] = [
  { id: "first", icon: "✦", metric: "played", goal: 1, tier: 1, en: ["First verse", "Finish your first edition"], fr: ["Premier vers", "Terminer une première édition"] },
  { id: "week", icon: "🔥", metric: "maxStreak", goal: 7, tier: 1, en: ["Seven days", "Reach a 7-day streak"], fr: ["Sept jours", "Atteindre une série de 7 jours"] },
  { id: "month", icon: "🔥", metric: "maxStreak", goal: 30, tier: 2, en: ["Monthly ritual", "Reach a 30-day streak"], fr: ["Rituel mensuel", "Atteindre une série de 30 jours"] },
  { id: "century", icon: "🔥", metric: "maxStreak", goal: 100, tier: 3, en: ["Centurion", "Reach a 100-day streak"], fr: ["Centurion", "Atteindre une série de 100 jours"] },
  { id: "perfect", icon: "◎", metric: "perfectRounds", goal: 1, tier: 1, en: ["Bullseye", "Score 100 on a round"], fr: ["Dans le mille", "Marquer 100 sur une manche"] },
  { id: "perfect25", icon: "◎", metric: "perfectRounds", goal: 25, tier: 2, en: ["Sharpshooter", "Score 100 on 25 rounds"], fr: ["Fine gâchette", "Marquer 100 sur 25 manches"] },
  { id: "sonnet", icon: "❦", metric: "bestTotal", goal: 420, tier: 2, en: ["Sonneteer", "Score 420+ in one edition"], fr: ["Sonnettiste", "Faire 420+ sur une édition"] },
  { id: "masterpiece", icon: "♛", metric: "masterpieces", goal: 1, tier: 3, en: ["Masterpiece", "Score 470+ in one edition"], fr: ["Chef-d'œuvre", "Faire 470+ sur une édition"] },
  { id: "polymath", icon: "✺", metric: "gamesMastered", goal: 5, tier: 3, en: ["Polymath", "Score 90+ in all five games"], fr: ["Touche-à-tout", "Faire 90+ dans les cinq jeux"] },
  { id: "regular", icon: "❖", metric: "played", goal: 25, tier: 2, en: ["Regular", "Finish 25 editions"], fr: ["Habitué", "Terminer 25 éditions"] },
  { id: "archivist", icon: "⌘", metric: "practiceDays", goal: 5, tier: 1, en: ["Archivist", "Replay 5 past editions"], fr: ["Archiviste", "Rejouer 5 éditions passées"] },
  { id: "social", icon: "☍", metric: "friends", goal: 3, tier: 1, en: ["Circle", "Follow 3 players"], fr: ["Le cercle", "Suivre 3 joueurs"] },
  { id: "early", icon: "☀", metric: "earlyBird", goal: 5, tier: 1, en: ["Early bird", "Finish 5 editions before 8 am"], fr: ["Lève-tôt", "Finir 5 éditions avant 8 h"] },
  { id: "owl", icon: "☾", metric: "nightOwl", goal: 5, tier: 1, en: ["Night owl", "Finish 5 editions after 10 pm"], fr: ["Oiseau de nuit", "Finir 5 éditions après 22 h"] },
  { id: "bonus", icon: "✚", metric: "bonusDays", goal: 10, tier: 2, en: ["Encore!", "Complete 10 bonus challenges"], fr: ["Rappel !", "Finir 10 défis bonus"] },
  { id: "level10", icon: "✶", metric: "level", goal: 10, tier: 2, en: ["Poet", "Reach level 10"], fr: ["Poète", "Atteindre le niveau 10"] },
];

/** Personnalisation du profil : tout est déclaratif, validé côté serveur. */
export const AVATAR_COLORS = ["#1f8a5b", "#3d5afe", "#f2a516", "#e8513b", "#b648d6", "#17140f", "#0ea5b7", "#ff7aa8", "#7a5c3e", "#5b6b2f", "#ff9f1c", "#2b2d42"];
export const FREE_COLORS = 5;
export const AVATAR_GLYPHS = ["✦", "☀", "☾", "★", "♣", "♠", "♥", "♦", "✿", "❦", "⚑", "⌘", "☂", "♞", "☕", "✈", "⚓", "☘", "♪", "⚡", "🦊", "🐙", "🦉", "🐝", "🌵", "🍄", "🪐", "🧩"];
export const FREE_GLYPHS = 10;
export const FRAMES = ["none", "ring", "double", "dashed", "sun", "laurel"] as const;
export const FREE_FRAMES = 2;
export const BANNERS = ["paper", "boussole", "nuee", "frise", "echelle", "prisme", "night", "rainbow"] as const;
export const FREE_BANNERS = 2;
export interface Avatar { color: string; glyph: string; frame: (typeof FRAMES)[number]; banner: (typeof BANNERS)[number] }
export const DEFAULT_AVATAR: Avatar = { color: AVATAR_COLORS[0], glyph: AVATAR_GLYPHS[0], frame: "none", banner: "paper" };
export function normalizeAvatar(a: any): Avatar {
  return {
    color: AVATAR_COLORS.includes(a?.color) ? a.color : DEFAULT_AVATAR.color,
    glyph: AVATAR_GLYPHS.includes(a?.glyph) ? a.glyph : DEFAULT_AVATAR.glyph,
    frame: (FRAMES as readonly string[]).includes(a?.frame) ? a.frame : "none",
    banner: (BANNERS as readonly string[]).includes(a?.banner) ? a.banner : "paper",
  };
}
/** Un avatar ne peut utiliser que des options gratuites sans Premium. */
export function avatarAllowed(a: Avatar, premium: boolean) {
  if (premium) return true;
  return AVATAR_COLORS.indexOf(a.color) < FREE_COLORS && AVATAR_GLYPHS.indexOf(a.glyph) < FREE_GLYPHS
    && FRAMES.indexOf(a.frame) < FREE_FRAMES && BANNERS.indexOf(a.banner) < FREE_BANNERS;
}
