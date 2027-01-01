import { pair } from "../i18n";
import type { Locale } from "../i18n";
import { clamp01, type GameModule } from "./types";

export interface MosaiqueRound { size: number; cells: number[]; seconds: number }
export interface MosaiqueFull { rounds: MosaiqueRound[] }
export interface MosaiquePublic { rounds: { size: number; count: number; seconds: number }[] }
export interface MosaiqueReveal { cells: number[]; context: string }

const CONTEXT: [string, string][] = [
  ["Visual memory works best with shapes: seeing the lit tiles as a figure (an L, a zigzag) beats memorising them one by one.",
    "La mémoire visuelle préfère les formes : voir les cases comme une figure (un L, un zigzag) vaut mieux que les retenir une à une."],
  ["Corners and edges are remembered better than the centre of a grid: they give the eye something to anchor to.",
    "On retient mieux les coins et les bords que le centre d'une grille : ils offrent des repères à l'œil."],
  ["Beyond 7 or 8 positions, most people start to swap neighbouring tiles: the overall shape survives, the details do not.",
    "Au-delà de 7 ou 8 positions, on commence à confondre des cases voisines : la forme globale reste, les détails s'effacent."],
];

export const mosaique: GameModule<MosaiqueFull, MosaiquePublic, number[], MosaiqueReveal> = {
  id: "mosaique",
  needsStart: true,
  rounds: (f) => f.rounds.length,
  generate({ rng }) {
    const make = (size: number, count: number, seconds: number): MosaiqueRound => ({
      size, seconds, cells: rng.shuffle(Array.from({ length: size * size }, (_, i) => i)).slice(0, count).sort((a, b) => a - b),
    });
    return { rounds: [make(4, 5, 2.5), make(5, 7, 2.5), make(6, rng.int(9, 10), 3)] };
  },
  toPublic: (f) => ({ rounds: f.rounds.map((r) => ({ size: r.size, count: r.cells.length, seconds: r.seconds })) }),
  parseAnswer(f, round, raw) {
    const r = f.rounds[round];
    if (!r || !Array.isArray(raw) || raw.length > r.size * r.size) return null;
    if (!raw.every((x) => Number.isInteger(x) && x >= 0 && x < r.size * r.size)) return null;
    return [...new Set(raw as number[])].sort((a, b) => a - b);
  },
  evaluate(f, round, answer) {
    const cells = new Set(f.rounds[round].cells);
    const hits = answer.filter((x) => cells.has(x)).length;
    return { done: true, acc: clamp01((hits - (answer.length - hits)) / cells.size), feedback: { hits } };
  },
  reveal: (f, round, L: Locale = "en") => ({ cells: f.rounds[round].cells, context: pair(L, (CONTEXT[round] ?? CONTEXT[0])) }),
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Mosaïque doit compter 3 manches.");
    f.rounds.forEach((r, i) => { if (new Set(r.cells).size !== r.cells.length) w.push(`Mosaïque manche ${i + 1} : cases en double.`); });
    return w;
  },
  usedItems: () => [],
};
