"use client";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "./AdminShell";

type W = { id: string; player_id: string | null; name: string; email: string; contract: string; status: string; refund_cents: number | null; note: string | null; created_at: string };

/** Rétractations reçues par la fonction en ligne. Délai légal pour rembourser : 14 jours après la déclaration. */
export function AdminWithdrawals() {
  const [list, setList] = useState<W[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const load = useCallback(() => adminFetch("/api/admin/withdrawals").then((d) => setList(d.withdrawals)).catch((e) => setErr(e.message)), []);
  useEffect(() => { load(); }, [load]);
  async function done(id: string) {
    const note = prompt("Note (ex. « remboursé 2,99 € le … dans Stripe ») :") ?? undefined;
    try { await adminFetch("/api/admin/withdrawals", { method: "POST", body: JSON.stringify({ id, note }) }); load(); } catch (e) { setErr((e as Error).message); }
  }
  if (err) return <p className="error">{err}</p>;
  if (!list) return <p className="muted">Chargement…</p>;
  const label: Record<string, string> = { auto: "Résilié et remboursé automatiquement", pending: "À traiter", done: "Traité à la main" };
  return (
    <section>
      <h1>Rétractations</h1>
      <p className="small muted" style={{ margin: "6px 0 18px" }}>Une demande « À traiter » doit être remboursée dans les 14 jours suivant la déclaration (tableau de bord Stripe → Paiements → Rembourser), puis marquée comme traitée. Une demande arrivée après 14 jours peut être refusée : répondez-lui par e-mail.</p>
      {!list.length && <p className="muted">Aucune rétractation.</p>}
      <div className="stack" style={{ gap: 12 }}>
        {list.map((w) => (
          <article key={w.id} className="card pad">
            <div className="row between wrap-row">
              <b>{w.name} · {w.email}</b>
              <span className="chip">{label[w.status] ?? w.status}</span>
            </div>
            <p className="small">{w.contract}</p>
            <p className="tiny muted">{new Date(w.created_at).toLocaleString("fr-BE", { timeZone: "Europe/Brussels" })} · réf. {w.id.slice(0, 8)}{w.refund_cents != null ? ` · remboursé ${(w.refund_cents / 100).toFixed(2).replace(".", ",")} €` : ""}{w.note ? ` · ${w.note}` : ""}</p>
            {w.status === "pending" && <button className="btn small" onClick={() => done(w.id)}>Marquer comme traitée</button>}
          </article>
        ))}
      </div>
    </section>
  );
}
