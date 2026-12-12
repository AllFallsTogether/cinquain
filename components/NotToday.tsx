import Link from "next/link";
import type { GameId } from "@/lib/games/types";
import { gameMeta } from "@/lib/games/meta";
import type { Locale } from "@/lib/i18n";
import { formatDateLong } from "@/lib/time";
import { GameArt } from "./GameArt";

/** Page d'un jeu absent de l'édition du jour : quand revient-il, et que jouer à la place. */
export function NotToday({ game, next, L, premium }: { game: GameId; next: string | null; L: Locale; premium: boolean }) {
  const m = gameMeta(game, L), fr = L === "fr";
  return (
    <div className="col" data-game={game} style={{ paddingTop: 40 }}>
      <div className="card pad center">
        <div style={{ maxWidth: 260, margin: "0 auto 12px" }}><GameArt id={game} /></div>
        <span className="eyebrow">{m.skill}</span>
        <h1 style={{ marginTop: 6 }}>{m.name}</h1>
        <p className="muted" style={{ margin: "10px 0 18px" }}>
          {fr ? "Ce jeu ne fait pas partie de l'édition du jour : les jeux tournent pour que chaque journée soit différente." : "This game isn't in today's edition: games rotate so that every day feels different."}
          {next && <><br />{fr ? "Il revient le " : "It's back on "}<strong>{formatDateLong(next, L)}</strong>.</>}
        </p>
        <div className="row" style={{ justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
          <Link className="btn" href="/">{fr ? "Jouer l'édition du jour" : "Play today's edition"}</Link>
          <Link className="btn ghost" href={premium ? "/bonus" : "/premium"}>{fr ? "Défis bonus" : "Bonus challenges"}</Link>
        </div>
      </div>
    </div>
  );
}
