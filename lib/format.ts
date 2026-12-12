import { intlLocale, type Locale } from "./i18n";

const SUP: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
const sup = (e: number) => String(e).split("").map((c) => SUP[c]).join("");
export const nf = (n: number, digits = 0, L: Locale = "en") =>
  n.toLocaleString(intlLocale(L), { maximumFractionDigits: digits, minimumFractionDigits: 0 }).replace(/ /g, " ");
/** Entier avec séparateur de milliers lisible dans toutes les polices. */
export const fmtInt = (n: number, L: Locale = "en") => nf(Math.round(n), 0, L);

/** Arrondi à n chiffres significatifs. */
export function sig(n: number, digits = 3) {
  if (n === 0) return 0;
  const p = Math.pow(10, digits - Math.ceil(Math.log10(Math.abs(n))));
  return Math.round(n * p) / p;
}

/** Affichage lisible des grandeurs, de 0,001 à 10⁸⁰. */
export function formatQuantity(n: number, L: Locale = "en", digits = 3): string {
  if (!Number.isFinite(n)) return "—";
  const v = sig(n, digits);
  const fr = L === "fr";
  if (v >= 1e15) {
    const e = Math.floor(Math.log10(v));
    return `${nf(sig(v / 10 ** e, 2), 1, L)} × 10${sup(e)}`;
  }
  if (v >= 1e12) return fr ? `${nf(v / 1e9, 0, L)} milliards` : `${nf(v / 1e12, 1, L)} trillion`;
  if (v >= 1e9) return fr ? `${nf(v / 1e9, 1, L)} milliard${v >= 2e9 ? "s" : ""}` : `${nf(v / 1e9, 1, L)} billion`;
  if (v >= 1e6) return fr ? `${nf(v / 1e6, 1, L)} million${v >= 2e6 ? "s" : ""}` : `${nf(v / 1e6, 1, L)} million`;
  if (v >= 100) return nf(v, 0, L);
  if (v >= 1) return nf(v, 1, L);
  return nf(v, 3, L);
}

/** Libellé court des graduations : 1, 10, 100, 1k, 1M, 1B / 1 Md… */
export function tickLabel(exp: number, L: Locale = "en") {
  if (exp < 0) return nf(10 ** exp, 3, L);
  if (exp < 3) return String(10 ** exp);
  if (exp < 6) return `${10 ** (exp - 3)}k`;
  if (exp < 9) return `${10 ** (exp - 6)}M`;
  if (exp < 12) return `${10 ** (exp - 9)}${L === "fr" ? " Md" : "B"}`;
  return `10${sup(exp)}`;
}

export function factorLabel(guess: number, truth: number, L: Locale = "en") {
  const r = guess / truth;
  if (Math.abs(Math.log10(r)) < 0.02) return L === "fr" ? "dans le mille" : "spot on";
  const f = r >= 1 ? r : 1 / r;
  const fs = f < 10 ? nf(sig(f, 2), 1, L) : formatQuantity(f, L, 2);
  return L === "fr" ? `${r >= 1 ? "trop haut" : "trop bas"}, ×${fs}` : `${r >= 1 ? "too high" : "too low"}, ×${fs}`;
}
export const pct = (x: number) => `${Math.round(x * 100)}%`;
