import { GAME_ORDER, type GameId } from "@/lib/games/types";

/** Longueurs des cinq vers d'un cinquain : 2, 4, 6, 8, 2 syllabes. */
const LENGTHS = [2, 4, 6, 8, 2];
const COLORS: Record<GameId, string> = { boussole: "var(--c-boussole)", nuee: "var(--c-nuee)", frise: "var(--c-frise)", echelle: "var(--c-echelle)", prisme: "var(--c-prisme)" };

/**
 * Le logo est aussi un indicateur : chaque vers se colore quand le jeu correspondant est terminé.
 * Sans `done`, toutes les barres sont colorées (logo plein).
 */
export function Mark({ size = 30, done, title }: { size?: number; done?: Partial<Record<GameId, boolean>>; title?: string }) {
  const h = 3.6, gap = 1.6, total = 5 * h + 4 * gap;
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 30 30" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <rect x="0.8" y="0.8" width="28.4" height="28.4" rx="8" fill="var(--card)" stroke="var(--ink)" strokeWidth="1.6" />
      {GAME_ORDER.map((g, i) => {
        const w = (LENGTHS[i] / 8) * 18;
        const lit = !done || done[g];
        return <rect key={g} x={6} y={(30 - total) / 2 + i * (h + gap)} width={w} height={h} rx={h / 2}
          fill={lit ? COLORS[g] : "var(--ink)"} opacity={lit ? 1 : 0.16} style={{ transformOrigin: "6px center", transformBox: "fill-box" }} />;
      })}
    </svg>
  );
}
