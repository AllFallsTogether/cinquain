import { tr } from "../i18n";
import { EVENTS, formatYear, type HistEvent } from "../content/events";
import { EVENTS_EN } from "../content/events.en";
import { EVENTS_NL } from "../content/events.nl";
import type { Locale } from "../i18n";
import { clamp01, type GameModule } from "./types";
import type { Rng } from "../rng";

export interface FriseFull { mode: string; events: HistEvent[]; shuffled: string[] }
export interface FrisePublic { mode: string; events: { id: string; label: string }[] }
export interface FriseReveal { order: { id: string; label: string; year: number; display: string; context: string }[] }

const MODES = [
  { mode: "grand-ecart", label: "Grand écart", span: Infinity, gap: 40 },
  { mode: "millenaire", label: "Un millénaire", span: 1100, gap: 25 },
  { mode: "siecles", label: "Quelques siècles", span: 320, gap: 6 },
  { mode: "siecle", label: "Un siècle", span: 120, gap: 3 },
];

/** Indice honnête : l'étendue réelle de la sélection, arrondie. */
export function spanHint(evs: Pick<HistEvent, "year">[], L: Locale = "fr") {
  const ys = evs.map((e) => e.year);
  const span = Math.max(...ys) - Math.min(...ys);
  const fr = L === "fr";
  if (span <= 130) return tr(L, "these events fit within about a century", "ces événements tiennent en un peu plus d'un siècle");
  if (span <= 400) return tr(L, "these events spread over a few centuries", "ces événements s'étalent sur quelques siècles");
  if (span <= 1300) return tr(L, "these events cover about a millennium", "ces événements couvrent environ un millénaire");
  return tr(L, "these events span several millennia", "ces événements couvrent plusieurs millénaires");
}

export function eventText(e: HistEvent, L: Locale) {
  if (L === "fr") return { label: e.label, context: e.context };
  const nl = L === "nl" ? EVENTS_NL[e.id] : undefined;
  if (nl) return { label: nl[0], context: nl[1] };
  const en = EVENTS_EN[e.id];
  return { label: en?.[0] ?? e.en?.label ?? e.label, context: en?.[1] ?? e.en?.context ?? e.context };
}

function minGap(a: HistEvent, b: HistEvent, base: number) {
  return a.approx || b.approx ? Math.max(base, 250) : base;
}

export function pickEvents(rng: Rng, pool: HistEvent[], recentlyUsed: Set<string>) {
  const fresh = pool.filter((e) => !recentlyUsed.has(`frise:${e.id}`) && !recentlyUsed.has(`millesime:${e.id}`));
  let source = fresh.length >= 20 ? fresh : pool;
  for (let tries = 0; tries < 800; tries++) {
    if (tries === 400) source = pool; // stock frais insuffisant pour composer : on puise dans toute la banque
    const m = rng.pick(MODES);
    const anchor = rng.pick(source);
    const lo = anchor.year - m.span * rng.next(), hi = lo + m.span;
    const cand = rng.shuffle(source.filter((e) => e.year >= lo && e.year <= hi && e.id !== anchor.id));
    const chosen: HistEvent[] = [anchor];
    for (const e of cand) {
      if (chosen.length === 5) break;
      if (chosen.every((c) => Math.abs(c.year - e.year) >= minGap(c, e, m.gap))) chosen.push(e);
    }
    if (chosen.length === 5) return { mode: spanHint(chosen), events: chosen };
  }
  throw new Error("Frise : impossible de composer une sélection");
}

export const frise: GameModule<FriseFull, FrisePublic, string[], FriseReveal> = {
  id: "frise",
  rounds: () => 1,
  generate({ rng, recentlyUsed, extraBank }) {
    const pool = [...EVENTS, ...(extraBank as HistEvent[])];
    const { mode, events } = pickEvents(rng, pool, recentlyUsed);
    const sorted = [...events].sort((a, b) => a.year - b.year).map((e) => e.id);
    let shuffled = rng.shuffle(sorted);
    // jamais présenté déjà trié (ni trié à l'envers)
    while (shuffled.join() === sorted.join() || shuffled.join() === [...sorted].reverse().join()) shuffled = rng.shuffle(sorted);
    return { mode, events, shuffled };
  },
  toPublic: (f, L = "en") => ({
    mode: spanHint(f.events, L),
    events: f.shuffled.map((id) => { const e = f.events.find((x) => x.id === id)!; return { id: e.id, label: eventText(e, L).label }; }),
  }),
  parseAnswer(f, _r, raw) {
    if (!Array.isArray(raw) || raw.length !== f.events.length) return null;
    const ids = new Set(f.events.map((e) => e.id));
    if (!raw.every((x) => typeof x === "string" && ids.has(x)) || new Set(raw).size !== raw.length) return null;
    return raw as string[];
  },
  evaluate(f, _r, answer) {
    const year = new Map(f.events.map((e) => [e.id, e.year]));
    let good = 0, total = 0;
    for (let i = 0; i < answer.length; i++) for (let j = i + 1; j < answer.length; j++) {
      total++;
      if (year.get(answer[i])! < year.get(answer[j])!) good++;
    }
    return { done: true, acc: clamp01(good / total), feedback: { pairs: good, total } };
  },
  reveal(f, _round, L = "en") {
    return { order: [...f.events].sort((a, b) => a.year - b.year).map((e) => ({ id: e.id, ...eventText(e, L), year: e.year, display: formatYear(e, L) })) };
  },
  verify(f) {
    const w: string[] = [];
    if (f.events.length !== 5) w.push("Frise doit compter 5 événements.");
    const ys = f.events.map((e) => e.year).sort((a, b) => a - b);
    for (let i = 1; i < ys.length; i++) if (ys[i] - ys[i - 1] < 3) w.push(`Frise : deux dates trop proches (${ys[i - 1]} / ${ys[i]}).`);
    if (new Set(f.events.map((e) => e.id)).size !== f.events.length) w.push("Frise : événement en double.");
    return w;
  },
  usedItems: (f) => f.events.map((e) => `frise:${e.id}`),
};
