"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

export async function adminFetch(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, headers: { "Content-Type": "application/json" }, cache: "no-store" });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(data?.error?.message ?? `Erreur ${res.status}`), { status: res.status });
  return data;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [source, setSource] = useState<string | null>(null);
  useEffect(() => { adminFetch("/api/admin/login").then((d) => setSource(d.source)).catch(() => {}); }, []);
  useEffect(() => { adminFetch("/api/admin/day?days=1").then(() => setAuth(true)).catch((e) => setAuth(e.status === 401 ? false : true)); }, []);
  if (auth === null) return <div className="wrap" style={{ padding: 40 }}><p className="muted">Chargement…</p></div>;
  if (!auth) return (
    <div className="col result-hero">
      <h1>Administration</h1>
      <form className="stack" style={{ maxWidth: 360, margin: "24px auto 0", textAlign: "left" }} onSubmit={async (e) => {
        e.preventDefault(); setErr(null);
        try { await adminFetch("/api/admin/login", { method: "POST", body: JSON.stringify({ password: pw }) }); setAuth(true); } catch (x) { setErr((x as Error).message); }
      }}>
        <div className="field"><label htmlFor="pw">Mot de passe</label><input id="pw" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></div>
        <button className="btn block">Se connecter</button>
        {err && <p className="error">{err}</p>}
        {source === "dev-default" && <p className="small muted">Mode développement : aucun ADMIN_PASSWORD trouvé dans <code>.env.local</code>, le mot de passe par défaut est <b>cinquain-admin</b>.</p>}
        {source === "missing" && <p className="warn small">ADMIN_PASSWORD n'est pas défini sur ce serveur. Ajoutez-le dans <code>.env.local</code> (ou les variables de l'hébergeur) puis redémarrez le serveur.</p>}
      </form>
    </div>
  );
  return (
    <div className="wrap" style={{ paddingTop: 20 }}>
      <div className="row between wrap-row" style={{ marginBottom: 24 }}>
        <div className="row" style={{ gap: 16 }}>
          <span className="eyebrow">Admin</span>
          <Link href="/admin">Calendrier</Link>
          <Link href="/admin/banque">Banque de contenus</Link>
          <Link href="/admin/signalements">Signalements</Link>
          <Link href="/admin/retractations">Rétractations</Link>
        </div>
        <button className="link-btn" onClick={async () => { await adminFetch("/api/admin/login", { method: "DELETE" }); location.reload(); }}>Se déconnecter</button>
      </div>
      {children}
    </div>
  );
}
