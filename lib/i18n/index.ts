/** Deux langues : anglais par défaut, français en option (choix enregistré dans un cookie). */
export type Locale = "en" | "fr";
export const LOCALES: Locale[] = ["en", "fr"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "cq_lang";
export const isLocale = (x: unknown): x is Locale => x === "en" || x === "fr";

/** Choisit le texte de la langue : t(L, "English", "Français"). */
export const tr = (L: Locale, en: string, fr: string) => (L === "fr" ? fr : en);
export type T = (en: string, fr: string) => string;
export const makeT = (L: Locale): T => (en, fr) => (L === "fr" ? fr : en);

export const intlLocale = (L: Locale) => (L === "fr" ? "fr-FR" : "en-GB");
/** Pluriel simple : plural(L, n, "player", "players", "joueur", "joueurs"). */
export function plural(L: Locale, n: number, en1: string, enN: string, fr1: string, frN: string) {
  if (L === "fr") return Math.abs(n) >= 2 ? frN : fr1;
  return Math.abs(n) === 1 ? en1 : enN;
}
/** Ordinal court : 1st / 1ʳᵉ… */
export function ordinal(L: Locale, n: number) {
  if (L === "fr") return n === 1 ? "1ʳᵉ" : `${n}ᵉ`;
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${n % 10 > 3 ? "th" : s}`;
}
