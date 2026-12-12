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
  { id: "polymath", icon: "✺", metric: "gamesMastered", goal: 5, tier: 3, en: ["Polymath", "Score 90+ in five different games"], fr: ["Touche-à-tout", "Faire 90+ dans cinq jeux différents"] },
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
/**
 * Bannières : certaines gratuites, d'autres Premium, d'autres gagnées avec un badge
 * (accessibles à tous, Premium ou non : on récompense le jeu, pas seulement l'abonnement).
 */
export const BANNERS = ["paper", "boussole", "nuee", "frise", "echelle", "prisme", "night", "rainbow", "dawn", "grid", "waves", "topo", "aurora", "ink", "gold", "orbit"] as const;
export type BannerId = (typeof BANNERS)[number];
export type Unlock = { by: "free" } | { by: "premium" } | { by: "badge"; badge: string };
export const BANNER_UNLOCK: Record<BannerId, Unlock> = {
  paper: { by: "free" }, boussole: { by: "free" }, dawn: { by: "free" }, grid: { by: "free" },
  nuee: { by: "premium" }, frise: { by: "premium" }, echelle: { by: "premium" }, prisme: { by: "premium" },
  night: { by: "premium" }, rainbow: { by: "premium" }, waves: { by: "premium" }, aurora: { by: "premium" },
  topo: { by: "badge", badge: "week" }, ink: { by: "badge", badge: "regular" },
  gold: { by: "badge", badge: "masterpiece" }, orbit: { by: "badge", badge: "polymath" },
};
export const FREE_BANNERS = 4;

/** Personnage (« bonhomme ») dessiné en SVG : chaque trait est un index dans une liste fixe. */
export const SKINS = ["#f6d7c3", "#eac0a0", "#d9a07a", "#b97c55", "#8d5a3b", "#5f3b26"];
export const HAIR_COLORS = ["#2a211c", "#5a3a22", "#a8692d", "#d9b36a", "#b8b8b8", "#c0392b", "#3d5a99", "#7d4fb3"];
export const FACE_PARTS = { hair: 9, eyes: 5, mouth: 5, acc: 6 } as const;
/** Gratuit : toutes les carnations (aucune n'est « premium »), 5 coiffures, 5 couleurs, 3 yeux, 3 bouches, 2 accessoires. */
export const FREE_FACE = { hair: 5, hairColor: 5, eyes: 3, mouth: 3, acc: 2 } as const;
export interface Face { skin: number; hair: number; hairColor: number; eyes: number; mouth: number; acc: number }
export const DEFAULT_FACE: Face = { skin: 1, hair: 1, hairColor: 0, eyes: 0, mouth: 0, acc: 0 };

export interface Avatar { color: string; glyph: string; frame: (typeof FRAMES)[number]; banner: BannerId; kind: "glyph" | "face"; face: Face }
export const DEFAULT_AVATAR: Avatar = { color: AVATAR_COLORS[0], glyph: AVATAR_GLYPHS[0], frame: "none", banner: "paper", kind: "face", face: DEFAULT_FACE };
const idx = (v: unknown, n: number, d: number) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < n ? (v as number) : d);
export function normalizeAvatar(a: any): Avatar {
  const f = a?.face ?? {};
  return {
    color: AVATAR_COLORS.includes(a?.color) ? a.color : DEFAULT_AVATAR.color,
    glyph: AVATAR_GLYPHS.includes(a?.glyph) ? a.glyph : DEFAULT_AVATAR.glyph,
    frame: (FRAMES as readonly string[]).includes(a?.frame) ? a.frame : "none",
    banner: (BANNERS as readonly string[]).includes(a?.banner) ? a.banner : "paper",
    // les profils créés avant les personnages gardent leur symbole
    kind: a?.kind === "face" ? "face" : a?.kind === "glyph" || a?.glyph ? "glyph" : "face",
    face: {
      skin: idx(f.skin, SKINS.length, DEFAULT_FACE.skin), hair: idx(f.hair, FACE_PARTS.hair, DEFAULT_FACE.hair),
      hairColor: idx(f.hairColor, HAIR_COLORS.length, 0), eyes: idx(f.eyes, FACE_PARTS.eyes, 0),
      mouth: idx(f.mouth, FACE_PARTS.mouth, 0), acc: idx(f.acc, FACE_PARTS.acc, 0),
    },
  };
}
export function bannerAvailable(b: BannerId, premium: boolean, badges: string[]) {
  const u = BANNER_UNLOCK[b];
  return u.by === "free" || (u.by === "premium" && premium) || (u.by === "badge" && badges.includes(u.badge));
}
/** Un avatar n'utilise que des options auxquelles le joueur a droit (gratuites, Premium, ou gagnées). */
export function avatarAllowed(a: Avatar, premium: boolean, badges: string[] = []) {
  if (!bannerAvailable(a.banner, premium, badges)) return false;
  if (premium) return true;
  const f = a.face;
  return AVATAR_COLORS.indexOf(a.color) < FREE_COLORS && AVATAR_GLYPHS.indexOf(a.glyph) < FREE_GLYPHS && FRAMES.indexOf(a.frame) < FREE_FRAMES
    && f.hair < FREE_FACE.hair && f.hairColor < FREE_FACE.hairColor && f.eyes < FREE_FACE.eyes && f.mouth < FREE_FACE.mouth && f.acc < FREE_FACE.acc;
}
