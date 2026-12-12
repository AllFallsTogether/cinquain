"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { formatDateLong } from "@/lib/time";
import { adminFetch } from "./AdminShell";

const LABEL: Record<string, string> = { auto: "Auto", reviewed: "Relu", edited: "Modifié", absent: "Non généré" };

export function AdminCalendar() {
  const [data, setData] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(() => adminFetch("/api/admin/day?days=45").then(setData).catch((e) => setMsg(e.message)), []);
  useEffect(() => { load(); }, [load]);
  const generate = async (count: number) => {
    setBusy(true); setMsg(null);
    try { const r = await adminFetch("/api/admin/day", { method: "POST", body: JSON.stringify({ action: "generate", from: data.today, count }) }); setMsg(`${r.generated.length} journée(s) prêtes.`); await load(); }
    catch (e) { setMsg((e as Error).message); }
    setBusy(false);
  };
  if (!data) return <p className="muted">Chargement…</p>;
  const future = data.items.filter((d: any) => d.date >= data.today);
  const reviewed = future.filter((d: any) => d.status === "reviewed").length;
  const generated = future.filter((d: any) => d.status !== "absent").length;
  return (
    <div className="stack" style={{ ["--gap" as any]: "20px" }}>
      <div className="row between wrap-row">
        <div><h1 style={{ fontSize: "2rem" }}>Calendrier éditorial</h1>
          <p className="muted small">{generated} jour(s) à venir générés · {reviewed} relu(s). Les journées sont figées dès leur génération : tous les joueurs reçoivent la même version.</p></div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn small" disabled={busy} onClick={() => generate(14)}>Générer 14 jours</button>
          <button className="btn small ghost" disabled={busy} onClick={() => generate(45)}>45 jours</button>
        </div>
      </div>
      {msg && <p className="small" role="status">{msg}</p>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table className="table admin-table">
          <thead><tr><th>Date</th><th>N°</th><th>Statut</th><th>Contrôles</th><th className="r">Joueurs</th><th></th></tr></thead>
          <tbody>
            {data.items.map((d: any) => (
              <tr key={d.date} data-me={d.date === data.today}>
                <td>{formatDateLong(d.date)}{d.date === data.today && <b> · aujourd'hui</b>}</td>
                <td className="num">{d.number ?? "—"}</td>
                <td><span className="status" data-s={d.status}>{LABEL[d.status]}</span></td>
                <td>{d.status === "absent" ? "—" : d.warnings ? <span className="error">{d.warnings} alerte(s)</span> : <span className="ok">OK</span>}</td>
                <td className="r">{d.players}</td>
                <td className="r"><Link href={`/admin/jour/${d.date}`}>{d.status === "absent" ? "Générer →" : "Ouvrir →"}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
