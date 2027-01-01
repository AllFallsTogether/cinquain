/**
 * Trois langues : anglais par défaut, français et néerlandais en option (choix enregistré dans un cookie).
 * Le code écrit chaque texte en anglais et en français : t("English", "Français"). Le néerlandais est
 * un dictionnaire indexé par le texte anglais (lib/i18n/nl.ts) ; un texte absent retombe sur l'anglais.
 * Les textes à variables (`Day ${n}`) sont des modèles « Day {0} » dans le dictionnaire.
 *
 * Le dictionnaire n'est pas importé ici, pour ne pas alourdir le JavaScript des visiteurs anglophones et
 * francophones : le serveur l'enregistre (lib/i18n/server.ts), et le navigateur ne le reçoit que si la
 * langue choisie est le néerlandais (AppProvider).
 */
export type Locale = "en" | "fr" | "nl";
export const LOCALES: Locale[] = ["en", "fr", "nl"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "cq_lang";
export const isLocale = (x: unknown): x is Locale => x === "en" || x === "fr" || x === "nl";
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", fr: "Français", nl: "Nederlands" };

let NL: Record<string, string> = {};
/** Modèles « … {0} … » du dictionnaire, compilés une fois en expressions régulières. */
let PATTERNS: { re: RegExp; nl: string }[] = [];
/** Enregistre le dictionnaire néerlandais (une fois par environnement). */
export function registerNl(dict: Record<string, string>) {
  if (dict === NL) return;
  NL = dict;
  PATTERNS = Object.entries(NL)
    .filter(([k]) => /\{\d\}/.test(k))
    .map(([k, nl]) => ({ re: new RegExp("^" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\{(\d)\\\}/g, "(?<v$1>[\\s\\S]*?)") + "$"), nl }));
}

/** Traduction néerlandaise d'un texte anglais (ou le texte anglais si elle manque). */
export function toNl(en: string): string {
  const hit = NL[en];
  if (hit !== undefined) return hit;
  for (const p of PATTERNS) {
    const m = p.re.exec(en);
    if (m) return p.nl.replace(/\{(\d)\}/g, (_, i) => m.groups?.[`v${i}`] ?? "");
  }
  return en;
}

/** Choisit le texte de la langue : tr(L, "English", "Français"). */
export const tr = (L: Locale, en: string, fr: string) => (L === "fr" ? fr : L === "nl" ? toNl(en) : en);
export type T = (en: string, fr: string) => string;
export const makeT = (L: Locale): T => (en, fr) => tr(L, en, fr);

/** Texte multilingue stocké en objet ; `nl` facultatif (sinon dictionnaire, puis anglais). */
export type Txt = { en: string; fr: string; nl?: string };
export function pick<V extends string = string>(o: { en: V; fr: V; nl?: V }, L: Locale): V {
  return L === "fr" ? o.fr : L === "nl" ? (o.nl ?? (toNl(o.en) as V)) : o.en;
}

export const intlLocale = (L: Locale) => (L === "fr" ? "fr-FR" : L === "nl" ? "nl-BE" : "en-GB");
/** Pluriel simple : plural(L, n, "player", "players", "joueur", "joueurs"). */
export function plural(L: Locale, n: number, en1: string, enN: string, fr1: string, frN: string) {
  if (L === "fr") return Math.abs(n) >= 2 ? frN : fr1;
  const en = Math.abs(n) === 1 ? en1 : enN;
  return L === "nl" ? toNl(en) : en;
}
/** Ordinal court : 1st / 1ʳᵉ / 1e… */
export function ordinal(L: Locale, n: number) {
  if (L === "fr") return n === 1 ? "1ʳᵉ" : `${n}ᵉ`;
  if (L === "nl") return `${n}e`;
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${n % 10 > 3 ? "th" : s}`;
}
/** Paire [anglais, français] stockée en tableau : pair(L, ["Hello", "Bonjour"]). */
export const pair = (L: Locale, p: readonly [string, string]) => tr(L, p[0], p[1]);
