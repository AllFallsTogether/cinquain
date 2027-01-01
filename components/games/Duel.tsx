"use client";
import { intlLocale, type Locale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { draft } from "@/lib/client";
import { formatQuantity } from "@/lib/format";
import { Verdict, type GameUIProps } from "./shared";
import { useT } from "../AppProvider";
import { sfx } from "@/lib/fx";

const BUCKETS = ["×1–2", "×2–5", "×5–20", "×20+"];
const DIM: Record<string, [string, string]> = {
  length: ["Length", "Longueur"], speed: ["Speed", "Vitesse"], mass: ["Mass", "Masse"], time: ["Duration", "Durée"], volume: ["Volume", "Volume"], count: ["Count", "Nombre"],
};

export function DuelGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "duel", round);
  const saved = (st.answers[0] as { pick: 0 | 1; bucket: number }) ?? draft.get<{ pick: 0 | 1 | null; bucket: number | null }>(key);
  const [pick, setPick] = useState<0 | 1 | null>(saved?.pick ?? null);
  const [bucket, setBucket] = useState<number | null>(saved?.bucket ?? null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!st.done && (pick !== null || bucket !== null)) draft.set(key, { pick, bucket }); }, [pick, bucket, key, st.done]);
  const rv = st.reveal as any;

  const Side = ({ i }: { i: 0 | 1 }) => {
    const s = i === 0 ? r.a : r.b;
    const won = st.done && rv.bigger === i;
    const v = st.done ? (i === 0 ? rv.a : rv.b) : null;
    return (
      <button type="button" className={`duel-card${pick === i ? " picked" : ""}${won ? " won" : ""}`} disabled={st.done} aria-pressed={pick === i}
        onClick={() => { setPick(i); sfx.tap(); }}>
        <span className="duel-letter">{i === 0 ? "A" : "B"}</span>
        <span className="duel-q">{s.question}</span>
        {v && <span className="duel-v"><b>{formatQuantity(v.answer, L, 3)}</b> {v.unit}</span>}
      </button>
    );
  };

  return (
    <div>
      <p className="prompt">{t("Which number is bigger?", "Quel nombre est le plus grand ?")}<span className="sub">{t(DIM[r.dim]?.[0] ?? "", DIM[r.dim]?.[1] ?? "")} · {t("then estimate the gap", "puis estimez l'écart")}</span></p>
      <div className="duel"><Side i={0} /><span className="duel-vs">vs</span><Side i={1} /></div>
      <p className="small center" style={{ margin: "14px 0 8px", fontWeight: 700 }}>{t("By how much?", "De combien ?")}</p>
      <div className="seg" role="radiogroup" aria-label={t("Gap", "Écart")}>
        {BUCKETS.map((b, i) => (
          <button key={b} type="button" role="radio" aria-checked={bucket === i} disabled={st.done}
            className={`${bucket === i ? "on" : ""}${st.done && rv.bucket === i ? " truth" : ""}`} onClick={() => { setBucket(i); sfx.tap(); }}>{b}</button>
        ))}
      </div>
      {!st.done ? (
        <div className="actions">
          <button className="btn game big" disabled={pick === null || bucket === null || busy} onClick={async () => { setBusy(true); const ev = await submit({ pick, bucket }); setBusy(false); if (ev?.done) draft.del(key); }}>{busy ? "…" : t("Submit", "Valider")}</button>
        </div>
      ) : (
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={st.acc === 0 && rv.ratio < 1.6 ? t(`Tough one — only ×${String(rv.ratio).replace(".", (L === "en" ? "." : ","))} apart.`, `Piégeux : seulement ×${String(rv.ratio).replace(".", ",")} d'écart.`) : null}
          extra={<p className="small" style={{ marginTop: 10 }}><b>{rv.bigger === 0 ? "A" : "B"} {t("wins", "l'emporte")}, ×{rv.ratio.toLocaleString(intlLocale(L as Locale), { maximumFractionDigits: 1 })}</b></p>}>
          {(rv.bigger === 0 ? rv.a : rv.b).context}
        </Verdict>
      )}
    </div>
  );
}
