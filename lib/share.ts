import { GAMES_META, titleFor } from "./games/meta";
import type { GameId } from "./games/types";
import type { Locale } from "./i18n";

/** Texte de partage : lisible sans image, coloré, sans rien révéler des réponses. */
export function shareText(o: { order: GameId[]; number: number; scores: Partial<Record<GameId, number | null>>; total: number; url: string; practice?: boolean; streak?: number; L: Locale }) {
  const fr = o.L === "fr";
  const lines = o.order.map((g) => {
    const s = o.scores[g] ?? 0;
    const filled = Math.round(s / 20);
    return `${GAMES_META[g].square.repeat(filled)}${"⬜".repeat(5 - filled)} ${GAMES_META[g][o.L].name} ${s}`;
  });
  const head = `Cinquain #${o.number}${o.practice ? (fr ? " (entraînement)" : " (practice)") : ""} — ${o.total}/500 · ${titleFor(o.total, o.L)}`;
  const streak = o.streak && o.streak > 1 ? [`🔥 ${o.streak} ${fr ? "jours de suite" : "day streak"}`] : [];
  return [head, ...lines, ...streak, o.url].join("\n");
}
