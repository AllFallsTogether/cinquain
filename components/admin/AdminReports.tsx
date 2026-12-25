"use client";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "./AdminShell";
import { reasonLabel, type ReportReason } from "@/lib/report";

type Report = { id: string; reason: ReportReason; details: string | null; created_at: string; nickname: string | null; bio: string | null; banned: boolean; email: string | null; n: number };

/** File de modération. Chaque décision doit être notifiée à la personne concernée si elle a un e-mail (CGU § 5). */
export function AdminReports() {
  const [list, setList] = useState<Report[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(() => adminFetch("/api/admin/reports").then((d) => setList(d.reports)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function act(id: string, action: "dismiss" | "reset" | "ban") {
    if (action !== "dismiss" && !confirm(action === "ban" ? "Effacer le profil public, le suspendre et masquer ses scores ?" : "Effacer le pseudo, la bio et l'avatar ?")) return;
    try { await adminFetch("/api/admin/reports", { method: "POST", body: JSON.stringify({ id, action }) }); load(); } catch (e) { setErr((e as Error).message); }
  }
  if (err) return <p className="error">{err}</p>;
  if (!list) return <p className="muted">Chargement…</p>;
  return (
    <section>
      <h1>Signalements</h1>
      <p className="small muted" style={{ margin: "6px 0 18px" }}>Examinez chaque signalement objectivement. Après une décision, prévenez la personne (e-mail masqué ci-dessous : retrouvez-le en base si besoin) avec le motif et la possibilité de contester.</p>
      {!list.length && <p className="muted">Aucun signalement ouvert.</p>}
      <div className="stack" style={{ gap: 12 }}>
        {list.map((r) => (
          <article key={r.id} className="card pad">
            <div className="row between wrap-row">
              <b>{r.nickname ?? "(pseudo déjà effacé)"}</b>
              <span className="chip">{reasonLabel(r.reason, "fr")}{r.n > 1 ? ` · ${r.n} signalements` : ""}</span>
            </div>
            {r.bio && <p className="small" style={{ marginTop: 6 }}>Bio : « {r.bio} »</p>}
            {r.details && <p className="small muted" style={{ marginTop: 6 }}>Précisions : {r.details}</p>}
            <p className="tiny muted" style={{ marginTop: 6 }}>{new Date(r.created_at).toLocaleString("fr-FR")} · compte : {r.email ?? "aucun"}{r.banned ? " · déjà suspendu" : ""}</p>
            <div className="row" style={{ gap: 8, marginTop: 10 }}>
              <button className="btn ghost small" onClick={() => act(r.id, "dismiss")}>Classer sans suite</button>
              <button className="btn ghost small" onClick={() => act(r.id, "reset")}>Réinitialiser le profil</button>
              <button className="btn small" onClick={() => act(r.id, "ban")}>Suspendre</button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
