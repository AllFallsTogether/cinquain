"use client";
import { tr, type Locale } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { draft } from "@/lib/client";
import { Verdict, type GameUIProps } from "./shared";
import { GlobeView, type LatLon } from "./GlobeView";
import { useT } from "../AppProvider";
import { haptic, sfx } from "@/lib/fx";

const fmtLL = (p: LatLon, L: Locale) => `${Math.abs(p.lat).toFixed(1)}°${p.lat >= 0 ? "N" : "S"} ${Math.abs(p.lon).toFixed(1)}°${p.lon >= 0 ? "E" : tr(L, "W", "O")}`;

export function GlobeGame({ pub, gs, round, date, mode, submit, onNext, isLast, community, fresh }: GameUIProps) {
  const { t, L } = useT();
  const r = pub.rounds[round];
  const st = gs.rounds[round];
  const key = draft.key(date, mode, "globe", round);
  const [pin, setPin] = useState<LatLon | null>(() => (st.answers[0] as LatLon) ?? draft.get<LatLon>(key));
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!st.done && pin) draft.set(key, pin); }, [pin, key, st.done]);

  const onSubmit = async () => {
    if (!pin) return;
    setBusy(true);
    const ev = await submit(pin);
    setBusy(false);
    if (ev?.done) draft.del(key);
  };

  if (st.done) {
    const rv = st.reveal as any, mine = st.answers[0] as LatLon;
    const km = (st.feedback as any)?.km as number | undefined;
    return (
      <div>
        <p className="prompt">{t("Where is", "Où se trouve")} <strong>{r.name}</strong>{tr(L, "?", " ?")}<span className="sub">{r.country}</span></p>
        <GlobeView label={t(`${r.name} on the globe, and your pin`, `${r.name} sur le globe, et votre épingle`)}
          markers={[{ ...mine, kind: "pin" }, { lat: rv.lat, lon: rv.lon, kind: "truth" }]} route={[mine, { lat: rv.lat, lon: rv.lon }]}
          focus={{ lat: (mine.lat + rv.lat) / 2, lon: rv.lon }} />
        <Verdict acc={st.acc ?? 0} onNext={onNext} isLast={isLast} community={community[round]} fresh={fresh}
          nearMiss={km != null && km > 75 && km <= 250 ? t(`So close — ${km} km away!`, `Si près : ${km} km !`) : null}
          extra={<p className="small" style={{ marginTop: 10 }}><b>{km != null ? t(`${km.toLocaleString("en-GB")} km off`, `${km.toLocaleString("fr-FR")} km d'écart`) : ""}</b> · {t("you", "vous")} : {fmtLL(mine, L)}</p>}>
          {rv.context}
        </Verdict>
      </div>
    );
  }

  return (
    <div>
      <p className="prompt">{t("Where is", "Où se trouve")} <strong>{r.name}</strong>{tr(L, "?", " ?")}<span className="sub">{r.country} · {t("Drag to spin, tap to drop your pin.", "Glissez pour tourner, touchez pour planter l'épingle.")}</span></p>
      <GlobeView label={t("Interactive globe: drag to rotate, tap to place a pin", "Globe interactif : glissez pour tourner, touchez pour placer l'épingle")}
        markers={pin ? [{ ...pin, kind: "pin" }] : []} onPick={(p) => { setPin(p); sfx.place(); haptic(6); }} />
      <div className="dial-readout">{pin ? <span className="num">{fmtLL(pin, L)}</span> : <span className="muted">{t("No pin yet", "Pas encore d'épingle")}</span>}</div>
      <div className="actions"><button className="btn game big" disabled={!pin || busy} onClick={onSubmit}>{busy ? "…" : t("Drop it here", "C'est ici")}</button></div>
    </div>
  );
}
