import { QUANTITIES, type Quantity } from "../content/quantities";
import { QUANTITIES_EN } from "../content/quantities.en";
import { QUANTITIES_NL } from "../content/quantities.nl";
import type { Locale } from "../i18n";

export function quantityText(q: Quantity, L: Locale) {
  if (L === "fr") return { question: q.question, unit: q.unit, context: q.context, source: q.source };
  const nl = L === "nl" ? QUANTITIES_NL[q.id] : undefined;
  if (nl) return { question: nl[0], unit: nl[1], context: nl[2], source: nl[3] };
  const en = QUANTITIES_EN[q.id];
  if (en) return { question: en[0], unit: en[1], context: en[2], source: en[3] ?? q.source };
  return { question: q.en?.question ?? q.question, unit: q.en?.unit ?? q.unit, context: q.en?.context ?? q.context, source: q.en?.source ?? q.source };
}
import { clamp01, type GameModule } from "./types";

export interface EchelleRound extends Quantity { min: number; max: number }
export interface EchelleFull { rounds: EchelleRound[] }
export interface EchellePublic { rounds: { question: string; unit: string; min: number; max: number; integer: boolean }[] }
export interface EchelleReveal { answer: number; approx: boolean; context: string; source: string }

export const echelle: GameModule<EchelleFull, EchellePublic, number, EchelleReveal> = {
  id: "echelle",
  rounds: (f) => f.rounds.length,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...QUANTITIES, ...(extraBank as Quantity[])];
    const fresh = pool.filter((q) => !recentlyUsed.has(`echelle:${q.id}`));
    const source = rng.shuffle(fresh.length >= 6 ? fresh : pool);
    const chosen: Quantity[] = [];
    for (const q of source) {
      if (chosen.length === 3) break;
      if (!chosen.some((c) => c.category === q.category)) chosen.push(q);
    }
    for (const q of source) if (chosen.length < 3 && !chosen.includes(q)) chosen.push(q);
    return {
      rounds: chosen.map((q) => {
        const e = Math.log10(q.answer);
        // Curseur de 6 décades, décalé aléatoirement : le milieu du curseur ne renseigne
        // pas sur la réponse (décalage uniforme de ±2 décades), et la réponse reste à
        // au moins une demi-décade des bords.
        const below = 1 + rng.next() * 3.5;
        let lo = Math.floor(e - below);
        if (q.integer && lo < 0) lo = 0;
        const hi = lo + 6;
        return { ...q, min: 10 ** lo, max: 10 ** hi };
      }),
    };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => { const t = quantityText(r, L); return { question: t.question, unit: t.unit, min: r.min, max: r.max, integer: !!r.integer }; }) }),
  parseAnswer(f, round, raw) {
    const n = Number(raw), r = f.rounds[round];
    if (!Number.isFinite(n) || n <= 0 || n < r.min * 0.999 || n > r.max * 1.001) return null;
    return n;
  },
  evaluate(f, round, answer) {
    const err = Math.abs(Math.log10(answer / f.rounds[round].answer));
    // ±7 % → score plein ; un facteur 10 → 0
    return { done: true, acc: clamp01(1 - Math.max(0, err - 0.03) / 0.97) };
  },
  reveal(f, round, L = "en") {
    const r = f.rounds[round], t = quantityText(r, L);
    return { answer: r.answer, approx: !!r.approx, context: t.context, source: t.source };
  },
  verify(f) {
    const w: string[] = [];
    f.rounds.forEach((r, i) => {
      if (!(r.answer > r.min && r.answer < r.max)) w.push(`Échelle manche ${i + 1} : la réponse sort des bornes du curseur.`);
      if (!r.source) w.push(`Échelle manche ${i + 1} : source manquante.`);
    });
    if (new Set(f.rounds.map((r) => r.id)).size !== f.rounds.length) w.push("Échelle : question en double.");
    return w;
  },
  usedItems: (f) => f.rounds.map((r) => `echelle:${r.id}`),
};
