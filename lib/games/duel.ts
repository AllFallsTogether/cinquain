import { QUANTITIES, type Quantity } from "../content/quantities";
import type { Locale } from "../i18n";
import { quantityText } from "./echelle";
import { clamp01, type GameModule } from "./types";

/** Unités comparables entre elles, ramenées à une unité de base. */
const UNITS: Record<string, [dim: string, factor: number]> = {
  mm: ["length", 1e-3], "mètres": ["length", 1], km: ["length", 1e3],
  "m/s": ["speed", 1], "km/h": ["speed", 1 / 3.6], "km/s": ["speed", 1e3],
  grammes: ["mass", 1e-3], tonnes: ["mass", 1e3],
  secondes: ["time", 1], jours: ["time", 86400], ans: ["time", 3.156e7], "années": ["time", 3.156e7],
  litres: ["volume", 1],
};
export const BUCKETS = [2, 5, 20, Infinity]; // ×1–2, ×2–5, ×5–20, ×20 et plus

export function dimension(q: Quantity): { dim: string; base: number } | null {
  const u = UNITS[q.unit];
  if (u) return { dim: u[0], base: q.answer * u[1] };
  if (q.unit === "°C") return null; // une température n'a pas de rapport qui ait du sens
  if (q.integer) return { dim: "count", base: q.answer };
  return null;
}
export const bucketOf = (ratio: number) => BUCKETS.findIndex((b) => ratio < b);

export interface DuelRound { a: Quantity; b: Quantity; dim: string; bigger: 0 | 1; ratio: number }
export interface DuelFull { rounds: DuelRound[] }
export interface DuelAnswer { pick: 0 | 1; bucket: number }
export interface DuelSide { question: string; unit: string }
export interface DuelPublic { rounds: { a: DuelSide; b: DuelSide; dim: string }[] }
export interface DuelReveal { bigger: 0 | 1; ratio: number; bucket: number; a: { answer: number; unit: string; context: string }; b: { answer: number; unit: string; context: string } }

const side = (q: Quantity, L: Locale) => { const t = quantityText(q, L); return { question: t.question, unit: t.unit }; };

export const duel: GameModule<DuelFull, DuelPublic, DuelAnswer, DuelReveal> = {
  id: "duel",
  rounds: (f) => f.rounds.length,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...QUANTITIES, ...(extraBank as Quantity[])].filter((q) => dimension(q));
    // Duel n'évite que ses propres paires récentes : comparer deux grandeurs déjà vues dans Échelle reste une autre question.
    const seen = (q: Quantity) => recentlyUsed.has(`duel:${q.id}`);
    const fresh = pool.filter((q) => !seen(q));
    const rounds: DuelRound[] = [];
    const used = new Set<string>();
    const wanted = rng.shuffle([0, 1, 2, 3]).slice(0, 3); // trois écarts différents d'une manche à l'autre
    for (const target of wanted) {
      let found: DuelRound | null = null;
      for (let attempt = 0; attempt < 6000 && !found; attempt++) {
        const src = attempt < 4000 && fresh.length >= 10 ? fresh : pool;
        const a = rng.pick(src), b = rng.pick(src);
        if (a.id === b.id || used.has(a.id) || used.has(b.id)) continue;
        const da = dimension(a)!, db = dimension(b)!;
        if (da.dim !== db.dim) continue;
        const ratio = Math.max(da.base, db.base) / Math.min(da.base, db.base);
        if (ratio < 1.15 || ratio > 2000) continue;
        if (attempt < 5000 && bucketOf(ratio) !== target) continue;
        found = { a, b, dim: da.dim, bigger: da.base > db.base ? 0 : 1, ratio: Math.round(ratio * 100) / 100 };
      }
      if (!found) throw new Error("Duel : impossible de composer une paire");
      used.add(found.a.id); used.add(found.b.id);
      rounds.push(found);
    }
    return { rounds };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ a: side(r.a, L), b: side(r.b, L), dim: r.dim })) }),
  parseAnswer(_f, _r, raw) {
    const a = raw as DuelAnswer;
    if (!a || (a.pick !== 0 && a.pick !== 1) || !Number.isInteger(a.bucket) || a.bucket < 0 || a.bucket > 3) return null;
    return { pick: a.pick, bucket: a.bucket };
  },
  evaluate(f, round, ans) {
    const r = f.rounds[round];
    if (ans.pick !== r.bigger) return { done: true, acc: 0 };
    const d = Math.abs(ans.bucket - bucketOf(r.ratio));
    return { done: true, acc: clamp01(0.5 + 0.5 * (d === 0 ? 1 : d === 1 ? 0.4 : 0)) };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round];
    const ta = quantityText(r.a, L), tb = quantityText(r.b, L);
    return { bigger: r.bigger, ratio: r.ratio, bucket: bucketOf(r.ratio), a: { answer: r.a.answer, unit: ta.unit, context: ta.context }, b: { answer: r.b.answer, unit: tb.unit, context: tb.context } };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Duel doit compter 3 manches.");
    f.rounds.forEach((r, i) => {
      const da = dimension(r.a), db = dimension(r.b);
      if (!da || !db || da.dim !== db.dim) w.push(`Duel manche ${i + 1} : grandeurs non comparables.`);
      else if ((da.base > db.base ? 0 : 1) !== r.bigger) w.push(`Duel manche ${i + 1} : réponse incohérente.`);
    });
    return w;
  },
  usedItems: (f) => f.rounds.flatMap((r) => [`duel:${r.a.id}`, `duel:${r.b.id}`]),
};
