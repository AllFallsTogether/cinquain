import { pair, tr } from "../i18n";
import { colorAccuracy, colorName, deltaE, fromHex, hslToRgb, isHex, toHex, type RGB } from "./color";
import { clamp01, type GameModule } from "./types";
import type { Locale } from "../i18n";

export const PRISME_W = 600, PRISME_H = 400;
export type PrismeKind = "vif" | "doux" | "eclair";
export interface PrismeRound { kind: PrismeKind; hex: string; seconds: number }
export interface PrismeFull { rounds: PrismeRound[] }
export interface PrismePublic { rounds: { kind: PrismeKind; seconds: number; hint: string }[] }
export interface PrismeReveal { hex: string; name: string; context: string }

const SPECS: { kind: PrismeKind; seconds: number; s: [number, number]; l: [number, number] }[] = [
  { kind: "vif", seconds: 3, s: [60, 90], l: [42, 60] },
  { kind: "doux", seconds: 2.5, s: [18, 42], l: [55, 78] },
  { kind: "eclair", seconds: 1.5, s: [35, 85], l: [28, 66] },
];

const hueGap = (a: number, b: number) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

const CONTEXT: Record<PrismeKind, [string, string]> = {
  vif: ["Our colour memory drifts towards the 'typical' version of a hue: a remembered red is often redder than the real one.",
    "Notre mémoire des couleurs dérive vers la version « typique » d'une teinte : un rouge retenu est souvent plus rouge que l'original."],
  doux: ["Soft, greyish colours are the hardest to remember: the brain stores the hue and tends to forget how muted it was.",
    "Les couleurs douces et grisées sont les plus difficiles à retenir : le cerveau mémorise la teinte et oublie à quel point elle était éteinte."],
  eclair: ["In under two seconds the eye catches the hue first, then the lightness. Saturation is usually the first detail to fade.",
    "En moins de deux secondes, l'œil saisit d'abord la teinte, puis la clarté. La saturation est en général le premier détail oublié."],
};

export function prismeHint(kind: PrismeKind, L: Locale) {
  const fr = L === "fr";
  if (kind === "vif") return tr(L, "A bold colour. Take it in.", "Une couleur franche. Retenez-la bien.");
  if (kind === "doux") return tr(L, "A soft shade: watch the subtleties.", "Une teinte douce : attention aux nuances.");
  return tr(L, "A flash. Be quick.", "Un éclair. Soyez rapide.");
}

export const prisme: GameModule<PrismeFull, PrismePublic, string, PrismeReveal> = {
  id: "prisme",
  needsStart: true,
  rounds: (f) => f.rounds.length,
  generate({ rng }) {
    const hues: number[] = [];
    const rounds = SPECS.map((sp) => {
      let h = rng.int(0, 359);
      for (let i = 0; i < 50 && hues.some((x) => hueGap(x, h) < 60); i++) h = rng.int(0, 359);
      hues.push(h);
      const s = rng.int(sp.s[0], sp.s[1]), l = rng.int(sp.l[0], sp.l[1]);
      return { kind: sp.kind, seconds: sp.seconds, hex: toHex(hslToRgb(h, s, l)) };
    });
    return { rounds };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ kind: r.kind, seconds: r.seconds, hint: prismeHint(r.kind, L) })) }),
  parseAnswer(_f, _r, raw) { return isHex(raw) ? raw.toLowerCase() : null; },
  evaluate(f, round, answer) {
    const dE = deltaE(fromHex(f.rounds[round].hex) as RGB, fromHex(answer) as RGB);
    return { done: true, acc: clamp01(colorAccuracy(dE)), feedback: { deltaE: Math.round(dE * 10) / 10 } };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round];
    return { hex: r.hex, name: colorName(fromHex(r.hex), L), context: pair(L, CONTEXT[r.kind]) };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Prisme doit compter 3 manches.");
    f.rounds.forEach((r, i) => { if (!isHex(r.hex)) w.push(`Prisme manche ${i + 1} : couleur invalide.`); });
    return w;
  },
  usedItems: () => [],
};
