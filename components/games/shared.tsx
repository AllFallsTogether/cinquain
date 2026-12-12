"use client";
import { useEffect } from "react";
import type { GameState, Mode } from "@/lib/server/play";
import type { Evaluation } from "@/lib/client";
import { haptic, sfx } from "@/lib/fx";
import { IconArrowRight } from "../Icons";
import { CountUp } from "../CountUp";
import { useT } from "../AppProvider";

export type Community = Record<number, { typical: number | null; avgAcc: number; players: number }>;
export interface GameUIProps {
  pub: any;
  gs: GameState;
  round: number;
  date: string;
  mode: Mode;
  community: Community;
  isLast: boolean;
  /** La manche vient-elle d'être jouée (et non rechargée) ? */
  fresh: boolean;
  submit(answer: unknown): Promise<Evaluation | null>;
  start(): Promise<boolean>;
  onNext(): void;
}

export function accWord(acc: number, t: (en: string, fr: string) => string) {
  if (acc >= 0.97) return t("Perfect!", "Parfait !");
  if (acc >= 0.85) return t("Brilliant", "Excellent");
  if (acc >= 0.7) return t("Sharp", "Bien vu");
  if (acc >= 0.5) return t("Not bad", "Pas mal");
  if (acc >= 0.25) return t("Close-ish", "Pas loin");
  if (acc > 0) return t("Off target", "À côté");
  return t("Missed", "Raté");
}

export function Verdict({ acc, children, onNext, isLast, community, extra, fresh, nearMiss }: {
  acc: number; children?: React.ReactNode; onNext: () => void; isLast: boolean; fresh: boolean;
  community?: { avgAcc: number; players: number }; extra?: React.ReactNode; nearMiss?: string | null;
}) {
  const { t } = useT();
  const pts = Math.round(acc * 100);
  useEffect(() => { if (fresh) { sfx.result(acc); haptic(acc >= 0.85 ? [10, 40, 10] : 12); } }, [fresh, acc]);
  const beat = community && community.players >= 3 ? pts - Math.round(community.avgAcc * 100) : null;
  return (
    <>
      <div className="verdict" role="status">
        <div className="head">
          <div className="row" style={{ alignItems: "baseline", gap: 8 }}>
            <span className="pts num">{fresh ? <CountUp to={pts} ms={700} /> : pts}</span><span className="muted small">/100</span>
          </div>
          <span className="word">{accWord(acc, t)}</span>
        </div>
        <div className="acc-bar"><i style={{ width: `${Math.max(2, pts)}%` }} /></div>
        {nearMiss && <span className="near-miss">{nearMiss}</span>}
        {extra}
        {children && <p className="fact">{children}</p>}
        {beat !== null && (
          <p className="small" style={{ marginTop: 10, fontWeight: 700 }}>
            {beat > 0 ? t(`+${beat} vs the average of ${community!.players} players 🎉`, `+${beat} par rapport à la moyenne des ${community!.players} joueurs 🎉`)
              : beat < 0 ? t(`${beat} vs the average of ${community!.players} players`, `${beat} par rapport à la moyenne des ${community!.players} joueurs`)
              : t("Right on the average.", "Pile dans la moyenne.")}
          </p>
        )}
      </div>
      <div className="actions">
        <button className="btn big" onClick={() => { sfx.tap(); onNext(); }} autoFocus>{isLast ? t("See my score", "Voir mon score") : t("Next round", "Manche suivante")} <IconArrowRight /></button>
      </div>
    </>
  );
}
