"use client";
import { tr } from "@/lib/i18n";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { Verdict, type GameUIProps } from "./shared";
import { FlashFrame, visualUrl } from "./Flash";
import { useT } from "../AppProvider";

export function NueeGame({ pub, gs, round, date, mode, start, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "nuee", round);
  const [hidden, setHidden] = useState(st.started);
  const [value, setValue] = useState<string>(() => draft.get<string>(key) ?? "");
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { if (!st.done) draft.set(key, value); }, [value, key, st.done]);
  useEffect(() => { if (hidden && !st.done) inputRef.current?.focus(); }, [hidden, st.done]);

  const n = Number(value);
  const valid = Number.isInteger(n) && n >= 1 && n <= 5000;
  const onSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    const ev = await submit(n);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  if (st.done) {
    const rv = st.reveal as any, mine = st.answers[0] as number;
    const diff = Math.round(((mine - rv.answer) / rv.answer) * 100);
    const crowd = community[round]?.typical;
    return (
      <div>
        <p className="prompt">{r.question}</p>
        <div className="flash-frame"><img src={`${visualUrl("nuee", date, mode, round)}&reveal=1`} alt={t(`Round image: ${rv.answer} dots`, `Image de la manche : ${rv.answer} points`)} /></div>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={Math.abs(diff) > 3 && Math.abs(diff) <= 8 ? t(`So close — ${Math.abs(diff)}% off!`, `Si près : ${Math.abs(diff)} % d'écart !`) : null}
          extra={<p className="small" style={{ marginTop: 10 }}>
            <b>{t(`There were ${rv.answer}`, `Il y en avait ${rv.answer}`)}</b>
            {r.kind === "deux-couleurs" && <> {t(`(out of ${rv.total} in total)`, `(sur ${rv.total} au total)`)}</>} · {t("you", "vous")} : {mine} ({diff > 0 ? "+" : ""}{diff}{tr(L, "%", " %")})
            {crowd != null && <> · {t("players' median", "médiane des joueurs")} : {crowd}</>}
          </p>}>
          {rv.context}
        </Verdict>
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{r.question}<span className="sub">{r.hint}</span></p>
      <FlashFrame game="nuee" date={date} mode={mode} round={round} seconds={r.seconds} started={st.started} start={start}
        onHidden={() => setHidden(true)} alt={t("A swarm of dots, shown briefly", "Nuée de points, affichée brièvement")} />
      {hidden && (
        <form onSubmit={onSubmit}>
          <div className="count-input">
            <button type="button" className="icon-btn" onClick={() => setValue(String(Math.max(1, (n || 0) - 10)))} aria-label={t("Minus 10", "Moins 10")}>−10</button>
            <input ref={inputRef} inputMode="numeric" pattern="[0-9]*" type="number" min={1} max={5000} placeholder="?" value={value}
              onChange={(e) => setValue(e.target.value.replace(/[^\d]/g, "").slice(0, 4))} aria-label={t("Your estimate", "Votre estimation")} />
            <button type="button" className="icon-btn" onClick={() => setValue(String(Math.min(5000, (n || 0) + 10)))} aria-label={t("Plus 10", "Plus 10")}>+10</button>
          </div>
          <div className="actions"><button className="btn game big" disabled={!valid || busy}>{busy ? "…" : t("Submit", "Valider")}</button></div>
        </form>
      )}
    </div>
  );
}
