import { pair, tr } from "../i18n";
import type { Locale } from "../i18n";
import { clamp01, type GameModule } from "./types";

export const ECHO_PADS = 5;
export interface EchoRound { seq: number[]; stepMs: number }
export interface EchoFull { rounds: EchoRound[] }
export interface EchoPublic { rounds: { length: number; stepMs: number; hint: string }[] }
export interface EchoReveal { seq: number[]; context: string }

/** Plus longue sous-suite commune : une note oubliée ne décale pas toute la réponse. */
export function lcs(a: number[], b: number[]) {
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  return dp[a.length][b.length];
}

const CONTEXT: [string, string][] = [
  ["Short-term memory holds around 4 'chunks' at once. Grouping notes in twos or threes helps you hold more.",
    "La mémoire de travail retient environ 4 « blocs » à la fois. Regrouper les notes par deux ou trois aide à en garder davantage."],
  ["Linking each pad to its sound uses two memories at once — visual and auditory — and makes the sequence sturdier.",
    "Associer chaque touche à son son mobilise deux mémoires à la fois, visuelle et auditive, et rend la suite plus solide."],
  ["Eight items is beyond most people's span: past that point, the middle of a sequence is the first part to blur.",
    "Huit éléments dépassent l'empan de la plupart des gens : au-delà, c'est le milieu de la suite qui s'efface en premier."],
];

export const echo: GameModule<EchoFull, EchoPublic, number[], EchoReveal> = {
  id: "echo",
  needsStart: true,
  rounds: (f) => f.rounds.length,
  generate({ rng }) {
    const make = (len: number, stepMs: number): EchoRound => {
      const seq: number[] = [];
      while (seq.length < len) {
        const p = rng.int(0, ECHO_PADS - 1);
        if (seq.length >= 2 && seq[seq.length - 1] === p && seq[seq.length - 2] === p) continue; // pas de triple répétition
        seq.push(p);
      }
      return { seq, stepMs };
    };
    return { rounds: [make(rng.int(4, 5), 700), make(rng.int(6, 7), 600), make(8, 520)] };
  },
  toPublic: (f, L = "en") => ({
    rounds: f.rounds.map((r) => ({ length: r.seq.length, stepMs: r.stepMs, hint: tr(L, `A sequence of ${r.seq.length} notes.`, `Une suite de ${r.seq.length} notes.`) })),
  }),
  parseAnswer(f, round, raw) {
    if (!Array.isArray(raw) || raw.length < 1 || raw.length > 16) return null;
    if (!raw.every((x) => Number.isInteger(x) && x >= 0 && x < ECHO_PADS)) return null;
    return (raw as number[]).slice(0, f.rounds[round]?.seq.length ?? 16);
  },
  evaluate(f, round, answer) {
    const seq = f.rounds[round].seq;
    const exact = answer.length === seq.length && answer.every((x, i) => x === seq[i]);
    return { done: true, acc: exact ? 1 : clamp01(lcs(answer, seq) / seq.length - 0.1) };
  },
  reveal: (f, round, L: Locale = "en") => ({ seq: f.rounds[round].seq, context: pair(L, (CONTEXT[round] ?? CONTEXT[0])) }),
  verify(f) {
    const w: string[] = [];
    if (f.rounds.length !== 3) w.push("Écho doit compter 3 manches.");
    f.rounds.forEach((r, i) => { if (r.seq.some((x) => x < 0 || x >= ECHO_PADS)) w.push(`Écho manche ${i + 1} : note invalide.`); });
    return w;
  },
  usedItems: () => [],
};
