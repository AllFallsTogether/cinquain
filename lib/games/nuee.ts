import { pair, tr } from "../i18n";
import { clamp01, type GameModule } from "./types";
import type { Rng } from "../rng";
import type { Locale } from "../i18n";

export const NUEE_W = 900, NUEE_H = 600;
export interface Dot { x: number; y: number; r: number; c: 0 | 1 }
export interface NueeRound {
  kind: "simple" | "essaim" | "deux-couleurs";
  dots: Dot[]; answer: number; seconds: number; question: string;
}
export interface NueeFull { rounds: NueeRound[] }
export interface NueePublic { rounds: { kind: string; question: string; seconds: number; hint: string }[] }
export interface NueeReveal { answer: number; total: number; context: string }

function scatter(rng: Rng, n: number, opts: { rMin: number; rMax: number; clusters?: number }): Dot[] {
  const dots: Dot[] = [];
  const centers = opts.clusters
    ? Array.from({ length: opts.clusters }, () => ({ x: rng.int(150, NUEE_W - 150), y: rng.int(120, NUEE_H - 120), s: rng.int(70, 150) }))
    : [];
  let guard = 0;
  while (dots.length < n && guard++ < n * 400) {
    const r = opts.rMin + rng.next() * (opts.rMax - opts.rMin);
    let x: number, y: number;
    if (centers.length && rng.chance(0.75)) {
      const c = rng.pick(centers);
      // Box–Muller
      const u = Math.max(1e-9, rng.next()), v = rng.next();
      const m = Math.sqrt(-2 * Math.log(u));
      x = c.x + m * Math.cos(2 * Math.PI * v) * c.s * 0.55;
      y = c.y + m * Math.sin(2 * Math.PI * v) * c.s * 0.55;
    } else {
      x = r + 24 + rng.next() * (NUEE_W - 2 * r - 48);
      y = r + 24 + rng.next() * (NUEE_H - 2 * r - 48);
    }
    if (x < r + 20 || x > NUEE_W - r - 20 || y < r + 20 || y > NUEE_H - r - 20) continue;
    // pas de chevauchement : chaque point doit être comptable en théorie
    if (dots.some((d) => (d.x - x) ** 2 + (d.y - y) ** 2 < (d.r + r + 3) ** 2)) continue;
    dots.push({ x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10, r: Math.round(r * 10) / 10, c: 0 });
  }
  return dots;
}

export function generateNuee(rng: Rng): NueeFull {
  const r1n = rng.int(28, 62);
  const r1 = scatter(rng, r1n, { rMin: 7, rMax: 13 });
  const r2n = rng.int(85, 160);
  const r2 = scatter(rng, r2n, { rMin: 5, rMax: 10, clusters: rng.int(2, 4) });
  const total3 = rng.int(170, 300);
  const r3 = scatter(rng, total3, { rMin: 5, rMax: 9 });
  const target = Math.round(total3 * (0.3 + rng.next() * 0.25));
  rng.shuffle(r3.map((_, i) => i)).slice(0, target).forEach((i) => (r3[i].c = 1));
  return {
    rounds: [
      { kind: "simple", dots: r1, answer: r1.length, seconds: 2, question: "Combien de points ?" },
      { kind: "essaim", dots: r2, answer: r2.length, seconds: 2, question: "Combien de points dans cet essaim ?" },
      { kind: "deux-couleurs", dots: r3, answer: r3.filter((d) => d.c === 1).length, seconds: 2.5, question: "Combien de points orange ?" },
    ],
  };
}

const CONTEXT: [string, string][] = [
  ["Beyond four or five objects the brain stops counting: it estimates. The bigger the number, the fuzzier the estimate.",
    "Au-delà de quatre ou cinq objets, le cerveau ne compte plus : il estime. Cette estimation est d'autant plus floue que le nombre est grand."],
  ["Clusters are deceptive: grouped dots look fewer than the same dots spread out evenly. Researchers call it the 'grouping' effect.",
    "Les amas trompent : regroupés, les points paraissent moins nombreux qu'une fois répartis uniformément. Les chercheurs appellent cela l'effet de « groupement »."],
  ["Isolating one colour among others calls on selective attention. Many players get pulled by the total number of dots.",
    "Isoler une couleur parmi d'autres sollicite l'attention sélective. Beaucoup de joueurs se laissent influencer par le nombre total de points."],
];

export function nueeTexts(kind: NueeRound["kind"], L: Locale) {
  const fr = L === "fr";
  if (kind === "deux-couleurs") return { question: tr(L, "How many orange dots?", "Combien de points orange ?"), hint: tr(L, "Only count the orange ones.", "Ne comptez que les points orange.") };
  if (kind === "essaim") return { question: tr(L, "How many dots in this swarm?", "Combien de points dans cet essaim ?"), hint: tr(L, "The dots are bunched into swarms.", "Les points sont regroupés en essaims.") };
  return { question: tr(L, "How many dots?", "Combien de points ?"), hint: tr(L, "One glance only.", "Un seul coup d'œil.") };
}

export const nuee: GameModule<NueeFull, NueePublic, number, NueeReveal> = {
  id: "nuee",
  needsStart: true,
  rounds: (f) => f.rounds.length,
  generate: ({ rng }) => generateNuee(rng),
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ kind: r.kind, seconds: r.seconds, ...nueeTexts(r.kind, L) })) }),
  parseAnswer(_f, _r, raw) {
    const n = Math.round(Number(raw));
    if (!Number.isFinite(n) || n < 1 || n > 5000) return null;
    return n;
  },
  evaluate(f, round, answer) {
    const t = f.rounds[round].answer;
    const err = Math.abs(Math.log(answer / t));
    // exact à ±3 % → score plein ; facteur 2,5 → 0
    return { done: true, acc: clamp01(1 - Math.max(0, err - 0.03) / (Math.log(2.5) - 0.03)) };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round];
    return { answer: r.answer, total: r.dots.length, context: pair(L, (CONTEXT[round] ?? CONTEXT[0])) };
  },
  verify(f) {
    const w: string[] = [];
    f.rounds.forEach((r, i) => {
      const expected = r.kind === "deux-couleurs" ? r.dots.filter((d) => d.c === 1).length : r.dots.length;
      if (expected !== r.answer) w.push(`Nuée manche ${i + 1} : réponse incohérente avec l'image.`);
      if (r.answer < 10) w.push(`Nuée manche ${i + 1} : trop peu de points.`);
    });
    return w;
  },
  usedItems: () => [],
};
