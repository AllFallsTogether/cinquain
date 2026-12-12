"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GAMES_META } from "@/lib/games/meta";
import { LEGACY_ORDER, type GameId } from "@/lib/games/types";
import { formatYear } from "@/lib/content/events";
import { formatQuantity } from "@/lib/format";
import { compassName } from "@/lib/games/geo";
import { addDays, formatDateLong } from "@/lib/time";
import { adminFetch } from "./AdminShell";

function Preview({ game, full, date }: { game: GameId; full: any; date: string }) {
  switch (game) {
    case "boussole": return <ol className="small">{full.rounds.map((r: any, i: number) => <li key={i}><b>{r.from.name}</b> → <b>{r.to.name}</b> · cap <b>{r.bearing}°</b> ({compassName(r.bearing, "fr")}) · carte {r.rhumb}° · {r.distance.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0")} km · <i>{r.kind}</i></li>)}</ol>;
    case "nuee": return <div className="row wrap-row" style={{ gap: 10, alignItems: "start" }}>{full.rounds.map((r: any, i: number) => (
      <figure key={i} style={{ margin: 0, width: 220 }}><img src={`/api/visual?game=nuee&date=${date}&mode=daily&round=${i}`} alt="" style={{ borderRadius: 8, border: "1px solid var(--line)" }} /><figcaption className="tiny">{r.question} <b>{r.answer}</b> · {r.seconds}s</figcaption></figure>))}</div>;
    case "frise": return <div className="small"><p className="muted">Indice : {full.mode} · ordre présenté : {full.shuffled.join(", ")}</p><ol>{[...full.events].sort((a: any, b: any) => a.year - b.year).map((e: any) => <li key={e.id}><b>{formatYear(e, "fr")}</b> — {e.label} <span className="muted">({e.id})</span></li>)}</ol></div>;
    case "echelle": return <ol className="small">{full.rounds.map((r: any) => <li key={r.id}>{r.question} → <b>{formatQuantity(r.answer, "fr")} {r.unit}</b> <span className="muted">· curseur {formatQuantity(r.min, "fr")} → {formatQuantity(r.max, "fr")} · {r.source}</span></li>)}</ol>;
    case "prisme": return <div className="row" style={{ gap: 12, flexWrap: "wrap" }}>{full.rounds.map((r: any, i: number) => (
      <figure key={i} style={{ margin: 0, width: 150 }}><div style={{ height: 80, borderRadius: 10, background: r.hex, border: "1px solid var(--edge)" }} /><figcaption className="tiny"><b>{r.hex}</b> · {r.kind} · {r.seconds}s</figcaption></figure>))}</div>;
    case "globe": return <ol className="small">{full.rounds.map((c: any) => <li key={c.id}><b>{c.name}</b> ({c.country}) · {c.lat.toFixed(2)}, {c.lon.toFixed(2)}</li>)}</ol>;
    case "diapason": return <ol className="small">{full.rounds.map((r: any, i: number) => <li key={i}><b>{r.hz} Hz</b> · {r.wave} · {r.seconds}s · <audio controls preload="none" src={`/api/visual?game=diapason&date=${date}&mode=daily&round=${i}`} style={{ height: 28, verticalAlign: "middle" }} /></li>)}</ol>;
    case "millesime": return <ol className="small">{full.rounds.map((r: any) => <li key={r.event.id}>{r.event.label} → <b>{formatYear(r.event, "fr")}</b> <span className="muted">· curseur {r.min} → {r.max}</span></li>)}</ol>;
    case "duel": return <ol className="small">{full.rounds.map((r: any, i: number) => <li key={i}>A : {r.a.question} (<b>{formatQuantity(r.a.answer, "fr")} {r.a.unit}</b>) · B : {r.b.question} (<b>{formatQuantity(r.b.answer, "fr")} {r.b.unit}</b>) → <b>{r.bigger ? "B" : "A"}</b> ×{r.ratio} <span className="muted">({r.dim})</span></li>)}</ol>;
    case "mosaique": return <div className="row" style={{ gap: 14, flexWrap: "wrap", alignItems: "start" }}>{full.rounds.map((r: any, i: number) => (
      <div key={i} style={{ display: "grid", gridTemplateColumns: `repeat(${r.size}, 14px)`, gap: 2 }}>{Array.from({ length: r.size * r.size }, (_, k) => <i key={k} style={{ width: 14, height: 14, borderRadius: 3, background: r.cells.includes(k) ? "var(--g)" : "var(--paper-2)" }} />)}</div>))}</div>;
    case "echo": return <ol className="small">{full.rounds.map((r: any, i: number) => <li key={i}>{r.seq.map((x: number) => x + 1).join(" · ")} <span className="muted">· {r.stepMs} ms/note</span></li>)}</ol>;
  }
}

export function AdminDay({ date }: { date: string }) {
  const [day, setDay] = useState<any>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [edit, setEdit] = useState<{ game: GameId; text: string } | null>(null);
  const [notes, setNotes] = useState("");
  const load = useCallback(async () => {
    try { const d = await adminFetch(`/api/admin/day?date=${date}`); setDay(d); setNotes(d.notes ?? ""); } catch (e) { setMsg((e as Error).message); }
  }, [date]);
  useEffect(() => { load(); }, [load]);
  const post = async (body: any, ok: string) => {
    setMsg(null);
    try { const r = await adminFetch("/api/admin/day", { method: "POST", body: JSON.stringify(body) }); setMsg(r.warnings?.length ? `${ok} Alertes : ${r.warnings.join(" · ")}` : ok); setEdit(null); await load(); }
    catch (e) { setMsg((e as Error).message); }
  };
  if (!day) return <p className="muted">{msg ?? "Chargement…"}</p>;
  return (
    <div className="stack" style={{ ["--gap" as any]: "20px" }}>
      <div className="row between wrap-row">
        <div>
          <Link href="/admin" className="small">← Calendrier</Link>
          <h1 style={{ fontSize: "2rem", marginTop: 6 }}>{formatDateLong(date)} {day.number && <span className="muted">· N°{day.number}</span>}</h1>
        </div>
        <div className="row small" style={{ gap: 12 }}>
          <Link href={`/admin/jour/${addDays(date, -1)}`}>← Veille</Link>
          <Link href={`/admin/jour/${addDays(date, 1)}`}>Lendemain →</Link>
        </div>
      </div>
      {!day.exists ? (
        <div className="card pad"><p>Cette journée n'est pas encore générée.</p><button className="btn small" style={{ marginTop: 12 }} onClick={() => post({ action: "generate", from: date, count: 1 }, "Journée générée.")}>Générer maintenant</button></div>
      ) : (
        <>
          {day.warnings.length > 0 && <div className="warn">{day.warnings.map((w: string) => <div key={w}>{w}</div>)}</div>}
          {msg && <p className="small" role="status">{msg}</p>}
          <div className="card pad stack" style={{ ["--gap" as any]: "10px" }}>
            <div className="row between wrap-row">
              <span>Statut : <span className="status" data-s={day.status}>{({ auto: "Auto", reviewed: "Relu", edited: "Modifié" } as Record<string, string>)[day.status] ?? day.status}</span></span>
              <button className="btn small" onClick={() => post({ action: "status", date, status: "reviewed", notes }, "Journée marquée comme relue.")}>Marquer comme relue</button>
            </div>
            <textarea className="input" style={{ minHeight: 60, fontFamily: "var(--sans)" }} placeholder="Notes éditoriales (sources vérifiées, remarques…)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <p className="small muted">Composition : {(day.payload.order ?? LEGACY_ORDER).map((g: GameId) => GAMES_META[g].fr.name).join(" · ")} — bonus : {(day.payload.bonusOrder ?? []).map((g: GameId) => GAMES_META[g].fr.name).join(" · ") || "—"}</p>
          {((day.payload.order ?? LEGACY_ORDER) as GameId[]).map((g) => (
            <section key={g} className="card pad" data-game={g}>
              <div className="row between wrap-row" style={{ marginBottom: 10 }}>
                <h3 style={{ color: "var(--g)" }}>{GAMES_META[g].fr.name} <span className="muted small">· {day.plays[g] ?? 0} joueur(s)</span></h3>
                <div className="row" style={{ gap: 8 }}>
                  <button className="btn small ghost" disabled={!!day.plays[g]} onClick={() => confirm(`Régénérer ${GAMES_META[g].fr.name} pour ce jour ?`) && post({ action: "reroll", date, game: g }, "Jeu régénéré.")}>Régénérer</button>
                  <button className="btn small ghost" disabled={!!day.plays[g]} onClick={() => setEdit({ game: g, text: JSON.stringify(day.payload.games[g], null, 2) })}>Éditer</button>
                </div>
              </div>
              <Preview game={g} full={day.payload.games[g]} date={date} />
              {edit?.game === g && (
                <div className="stack" style={{ ["--gap" as any]: "8px", marginTop: 12 }}>
                  <textarea className="input" style={{ minHeight: 320 }} value={edit.text} onChange={(e) => setEdit({ game: g, text: e.target.value })} spellCheck={false} />
                  <div className="row" style={{ gap: 8 }}>
                    <button className="btn small" onClick={() => { try { post({ action: "save", date, game: g, payload: JSON.parse(edit.text) }, "Modifications enregistrées."); } catch { setMsg("JSON invalide."); } }}>Enregistrer (contrôles stricts)</button>
                    <button className="btn small ghost" onClick={() => setEdit(null)}>Annuler</button>
                  </div>
                </div>
              )}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
