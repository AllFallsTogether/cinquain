import { pair, tr } from "../i18n";
import type { Locale } from "../i18n";
import { clamp01, type GameModule } from "./types";

export type Wave = "sine" | "triangle" | "square";
export type DiapasonKind = "pur" | "timbre" | "bref";
export interface DiapasonRound { kind: DiapasonKind; hz: number; wave: Wave; seconds: number }
export interface DiapasonFull { rounds: DiapasonRound[] }
export interface DiapasonPublic { rounds: { kind: DiapasonKind; wave: Wave; seconds: number; hint: string }[] }
export interface DiapasonReveal { hz: number; note: string; context: string }

export const HZ_MIN = 150, HZ_MAX = 1200;
const SPECS: { kind: DiapasonKind; wave: Wave; seconds: number }[] = [
  { kind: "pur", wave: "sine", seconds: 2 },
  { kind: "timbre", wave: "triangle", seconds: 1.6 },
  { kind: "bref", wave: "sine", seconds: 0.7 },
];

/** Écart en cents (1/100 de demi-ton) entre deux fréquences. */
export const cents = (a: number, b: number) => Math.abs(1200 * Math.log2(a / b));
/** Score plein à ±15 cents, nul à 400 cents (une tierce majeure). */
export const pitchAccuracy = (c: number) => clamp01(1 - Math.max(0, c - 15) / 385);

const NOTES_EN = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const NOTES_NL = ["do", "do♯", "re", "re♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"];
const NOTES_FR = ["do", "do♯", "ré", "ré♯", "mi", "fa", "fa♯", "sol", "sol♯", "la", "la♯", "si"];
export function noteName(hz: number, L: Locale = "en") {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  // en Belgique (Flandre comprise), on nomme les notes do-ré-mi
  const name = (L === "fr" ? NOTES_FR : L === "nl" ? NOTES_NL : NOTES_EN)[((midi % 12) + 12) % 12];
  return `${name}${Math.floor(midi / 12) - 1}`;
}

export function diapasonHint(kind: DiapasonKind, L: Locale) {
  const fr = L === "fr";
  if (kind === "pur") return tr(L, "A pure tone. Listen closely.", "Un son pur. Écoutez bien.");
  if (kind === "timbre") return tr(L, "A richer timbre: match the pitch, not the colour.", "Un timbre plus riche : visez la hauteur, pas la couleur.");
  return tr(L, "A very short beep.", "Un son très bref.");
}

const CONTEXT: Record<DiapasonKind, [string, string]> = {
  pur: ["Without a reference note, most people misjudge pitch by a few semitones. Only around 1 in 10,000 has 'absolute pitch'.",
    "Sans note de référence, la plupart des gens se trompent de quelques demi-tons. Moins d'une personne sur 10 000 a « l'oreille absolue »."],
  timbre: ["Timbre and pitch are separate: a violin and a flute can play the same note and still sound nothing alike.",
    "Le timbre et la hauteur sont distincts : un violon et une flûte jouent la même note sans se ressembler du tout."],
  bref: ["The shorter the sound, the vaguer its pitch: below a tenth of a second, a tone turns into a click.",
    "Plus un son est bref, plus sa hauteur est floue : en dessous d'un dixième de seconde, une note devient un simple clic."],
};

export const diapason: GameModule<DiapasonFull, DiapasonPublic, number, DiapasonReveal> = {
  id: "diapason",
  needsStart: true,
  rounds: (f) => f.rounds.length,
  generate({ rng }) {
    const picked: number[] = [];
    const rounds = SPECS.map((sp) => {
      let hz = 0;
      for (let i = 0; i < 60; i++) {
        hz = Math.round(220 * 2 ** (rng.next() * 2)); // 220–880 Hz, uniforme en échelle musicale
        if (picked.every((p) => cents(p, hz) >= 300)) break;
      }
      picked.push(hz);
      return { ...sp, hz };
    });
    return { rounds };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ kind: r.kind, wave: r.wave, seconds: r.seconds, hint: diapasonHint(r.kind, L) })) }),
  parseAnswer(_f, _r, raw) {
    const n = Number(raw);
    if (!Number.isFinite(n) || n < HZ_MIN || n > HZ_MAX) return null;
    return Math.round(n * 10) / 10;
  },
  evaluate(f, round, answer) {
    const c = cents(answer, f.rounds[round].hz);
    return { done: true, acc: pitchAccuracy(c), feedback: { cents: Math.round(c) } };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round];
    return { hz: r.hz, note: noteName(r.hz, L), context: pair(L, CONTEXT[r.kind]) };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Diapason doit compter 3 manches.");
    f.rounds.forEach((r, i) => { if (r.hz < 200 || r.hz > 900) w.push(`Diapason manche ${i + 1} : fréquence hors plage.`); });
    return w;
  },
  usedItems: () => [],
};
