import { EVENTS, formatYear, type HistEvent } from "../content/events";
import type { Locale } from "../i18n";
import { eventText } from "./frise";
import { clamp01, type GameModule } from "./types";

export interface MillesimeRound { event: HistEvent; min: number; max: number }
export interface MillesimeFull { rounds: MillesimeRound[] }
export interface MillesimePublic { rounds: { label: string; min: number; max: number }[] }
export interface MillesimeReveal { year: number; display: string; context: string }

/** Tolérance et portée selon l'époque : se tromper de 5 ans sur 1969 n'est pas se tromper de 5 ans sur -3000. */
export function eraScale(year: number, approx?: boolean) {
  if (year >= 1800 && !approx) return { tol: 1, span: 60, width: 300 };
  if (year >= 1000) return { tol: approx ? 15 : 5, span: 200, width: 1000 };
  if (year >= -1000) return { tol: 25, span: 600, width: 3000 };
  return { tol: 100, span: 3000, width: 12000 };
}

export const yearAccuracy = (answer: number, e: Pick<HistEvent, "year" | "approx">) => {
  const s = eraScale(e.year, e.approx);
  return clamp01(1 - Math.max(0, Math.abs(answer - e.year) - s.tol) / s.span);
};

export const millesime: GameModule<MillesimeFull, MillesimePublic, number, MillesimeReveal> = {
  id: "millesime",
  rounds: (f) => f.rounds.length,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...EVENTS, ...(extraBank as HistEvent[])];
    // anti-répétition partagée avec Frise : mêmes événements, mêmes joueurs
    const seen = (e: HistEvent) => recentlyUsed.has(`millesime:${e.id}`) || recentlyUsed.has(`frise:${e.id}`);
    const fresh = pool.filter((e) => !seen(e));
    const source = rng.shuffle(fresh.length >= 15 ? fresh : pool);
    const eras = [(y: number) => y >= 1800, (y: number) => y >= 1000 && y < 1800, (y: number) => y < 1000];
    const chosen: HistEvent[] = [];
    for (const inEra of eras) { const e = source.find((x) => inEra(x.year) && !chosen.includes(x)); if (e) chosen.push(e); }
    for (const e of source) if (chosen.length < 3 && !chosen.includes(e)) chosen.push(e);
    return {
      rounds: rng.shuffle(chosen).map((event) => {
        const w = eraScale(event.year, event.approx).width;
        // curseur décalé aléatoirement : sa position ne trahit pas la réponse
        let min = Math.round(event.year - w * (0.15 + 0.7 * rng.next()));
        let max = min + w;
        if (max > 2030) { min -= max - 2030; max = 2030; }
        return { event, min, max };
      }),
    };
  },
  toPublic: (f, L = "en") => ({ rounds: f.rounds.map((r) => ({ label: eventText(r.event, L).label, min: r.min, max: r.max })) }),
  parseAnswer(f, round, raw) {
    const n = Math.round(Number(raw));
    const r = f.rounds[round];
    if (!r || !Number.isFinite(n) || n < r.min - 1 || n > r.max + 1) return null;
    return n;
  },
  evaluate(f, round, answer) {
    const e = f.rounds[round].event;
    return { done: true, acc: yearAccuracy(answer, e), feedback: { off: answer - e.year } };
  },
  reveal(f, round, L = "en") {
    const e = f.rounds[round].event;
    return { year: e.year, display: formatYear(e, L), context: eventText(e, L).context };
  },
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Millésime doit compter 3 manches.");
    f.rounds.forEach((r, i) => { if (r.event.year < r.min || r.event.year > r.max) w.push(`Millésime manche ${i + 1} : réponse hors du curseur.`); });
    return w;
  },
  usedItems: (f) => f.rounds.map((r) => `millesime:${r.event.id}`),
};
