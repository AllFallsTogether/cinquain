"use client";
import { useEffect, useRef, useState } from "react";
import { draft } from "@/lib/client";
import { IconDown, IconGrip, IconUp } from "../Icons";
import { Verdict, type GameUIProps } from "./shared";
import { useT } from "../AppProvider";
import { ordinal } from "@/lib/i18n";
import { sfx, haptic } from "@/lib/fx";

interface Ev { id: string; label: string }

export function FriseGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "frise", 0);
  const initialIds: string[] = pub.events.map((e: Ev) => e.id);
  const [order, setOrder] = useState<string[]>(() => {
    const d = draft.get<string[]>(key);
    return d && d.length === initialIds.length && d.every((x) => initialIds.includes(x)) ? d : initialIds;
  });
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState<{ id: string; dy: number } | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const startY = useRef(0);
  const byId = new Map<string, Ev>(pub.events.map((e: Ev) => [e.id, e]));

  useEffect(() => { if (!st.done) draft.set(key, order); }, [order, key, st.done]);

  const move = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= order.length) return;
    const o = order.slice(); [o[i], o[j]] = [o[j], o[i]]; setOrder(o); sfx.place(); haptic(6);
  };

  // Glisser-déposer au pointeur (souris et tactile), avec réordonnancement en direct
  const onDown = (e: React.PointerEvent, id: string) => {
    if ((e.target as HTMLElement).closest("button")) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    startY.current = e.clientY;
    setDrag({ id, dy: 0 }); haptic(8);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag || !listRef.current) return;
    let dy = e.clientY - startY.current;
    const items = Array.from(listRef.current.children) as HTMLElement[];
    const i = order.indexOf(drag.id);
    const h = items[i]?.offsetHeight + 8 || 72;
    if (dy > h * 0.55 && i < order.length - 1) { move(i, 1); startY.current += h; dy -= h; }
    else if (dy < -h * 0.55 && i > 0) { move(i, -1); startY.current -= h; dy += h; }
    setDrag({ id: drag.id, dy });
  };
  const onUp = () => setDrag(null);

  const onSubmit = async () => {
    setBusy(true);
    const ev = await submit(order);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  if (st.done) {
    const rv = st.reveal as any;
    const mine = st.answers[0] as string[];
    const fb = st.feedback as { pairs: number; total: number };
    return (
      <div>
        <p className="prompt">{t("The real timeline", "La bonne chronologie")}</p>
        <div className="frise">
          <p className="frise-end">{t("Oldest", "Plus ancien")}</p>
          <ol className="frise-list">
            {rv.order.map((e: any, i: number) => {
              const was = mine.indexOf(e.id);
              return (
                <li key={e.id} className="frise-item" data-ok={was === i} style={{ animation: `rise .4s var(--ease) ${i * 70}ms both`, gridTemplateColumns: "auto minmax(0,1fr) auto" }}>
                  <span className="year num">{e.display}</span>
                  <span className="label">{e.label}</span>
                  <span className="was">{was === i ? "✓" : `${t("you", "vous")} : ${ordinal(L, was + 1)}`}</span>
                  <span className="ctx">{e.context}</span>
                </li>
              );
            })}
          </ol>
          <p className="frise-end">{t("Newest", "Plus récent")}</p>
        </div>
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[0]} fresh={fresh}
          nearMiss={fb.pairs === fb.total - 1 ? t("Just one swap away from perfect!", "À un seul échange de la perfection !") : null}
          extra={<p className="small" style={{ marginTop: 10 }}><b>{t(`${fb.pairs} of ${fb.total} pairs`, `${fb.pairs} paires sur ${fb.total}`)}</b> {t("in the right order.", "dans le bon ordre.")}</p>} />
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{t("From oldest to newest.", "Du plus ancien au plus récent.")}<span className="sub">{t("Hint", "Indice")} : {pub.mode}. {t("Drag the cards or use the arrows.", "Glissez les cartes ou utilisez les flèches.")}</span></p>
      <div className="frise">
        <p className="frise-end">{t("Oldest", "Plus ancien")}</p>
        <ol className="frise-list" ref={listRef} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
          {order.map((id, i) => {
            const e = byId.get(id)!;
            const dragging = drag?.id === id;
            return (
              <li key={id} className="frise-item" data-dragging={dragging}
                style={dragging ? { transform: `translateY(${drag!.dy}px)` } : { transition: "transform .15s" }}
                onPointerDown={(ev) => onDown(ev, id)}>
                <span className="grip" aria-hidden><IconGrip width={20} height={20} /></span>
                <span className="label">{e.label}</span>
                <span className="arrows">
                  <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={t(`Move “${e.label}” up`, `Monter « ${e.label} »`)}><IconUp /></button>
                  <button onClick={() => move(i, 1)} disabled={i === order.length - 1} aria-label={t(`Move “${e.label}” down`, `Descendre « ${e.label} »`)}><IconDown /></button>
                </span>
              </li>
            );
          })}
        </ol>
        <p className="frise-end">{t("Newest", "Plus récent")}</p>
      </div>
      <div className="actions"><button className="btn game big" onClick={onSubmit} disabled={busy}>{busy ? "…" : t("Lock this order", "Valider cet ordre")}</button></div>
    </div>
  );
}
