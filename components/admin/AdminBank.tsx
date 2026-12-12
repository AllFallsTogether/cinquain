"use client";
import { useCallback, useEffect, useState } from "react";
import { adminFetch } from "./AdminShell";

const TEMPLATES: Record<string, object> = {
  frise: { id: "exemple-evenement", label: "Intitulé court de l'événement", year: 1900, approx: false, theme: "histoire", context: "Une anecdote vérifiée, en une phrase.", en: { label: "Short English label", context: "One verified fact, in English." } },
  echelle: { id: "exemple-question", question: "Combien de … ?", unit: "unités", answer: 1000, integer: true, approx: false, category: "nombres", context: "Explication courte.", source: "Source vérifiable", en: { question: "How many … ?", unit: "units", context: "Short explanation in English." } },
  boussole: { id: "exemple-ville", name: "Nom de la ville", country: "Pays", lat: 0, lon: 0, en: { name: "City name", country: "Country" } },
};
const NAMES: Record<string, string> = { frise: "Frise (événements)", echelle: "Échelle (questions)", boussole: "Boussole (villes)" };

export function AdminBank() {
  const [game, setGame] = useState("frise");
  const [data, setData] = useState<any>(null);
  const [text, setText] = useState(JSON.stringify(TEMPLATES.frise, null, 2));
  const [msg, setMsg] = useState<string | null>(null);
  const load = useCallback(() => adminFetch(`/api/admin/bank?game=${game}`).then(setData).catch((e) => setMsg(e.message)), [game]);
  useEffect(() => { load(); setText(JSON.stringify(TEMPLATES[game], null, 2)); setMsg(null); }, [game, load]);
  const add = async () => {
    setMsg(null);
    try { await adminFetch("/api/admin/bank", { method: "POST", body: JSON.stringify({ action: "add", game, data: JSON.parse(text) }) }); setMsg("Contenu ajouté : il entre dans la rotation des prochaines générations."); load(); }
    catch (e) { setMsg(e instanceof SyntaxError ? "JSON invalide." : (e as Error).message); }
  };
  const label = (x: any) => x.label ?? x.question ?? `${x.name} (${x.country})`;
  return (
    <div className="stack" style={{ ["--gap" as any]: "20px" }}>
      <h1 style={{ fontSize: "2rem" }}>Banque de contenus</h1>
      <div className="row wrap-row" style={{ gap: 8 }}>
        {Object.keys(TEMPLATES).map((g) => <button key={g} className={g === game ? "btn small" : "btn small ghost"} onClick={() => setGame(g)}>{NAMES[g]}</button>)}
      </div>
      <section className="card pad stack" style={{ ["--gap" as any]: "10px" }}>
        <h3>Ajouter un contenu</h3>
        <p className="small muted">Le site est en anglais par défaut : renseignez le bloc <code>en</code> (traduction anglaise). Sans lui, le texte français s'affiche aussi aux joueurs anglophones. Les contenus ajoutés sont validés, puis utilisés pour les journées générées ensuite (les journées déjà figées ne changent pas).</p>
        <textarea className="input" style={{ minHeight: 200 }} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        <div><button className="btn small" onClick={add}>Valider et ajouter</button></div>
        {msg && <p className="small" role="status">{msg}</p>}
      </section>
      {data && (
        <section className="card pad">
          <h3 style={{ marginBottom: 10 }}>{data.builtin.length + data.extra.length} contenus ({data.extra.length} ajoutés)</h3>
          <table className="table admin-table">
            <thead><tr><th>Contenu</th><th>Dernière utilisation</th><th></th></tr></thead>
            <tbody>
              {data.extra.map((x: any) => (
                <tr key={x.id}><td>{label(x.data)} <span className="chip">ajouté</span></td><td className="small">{data.usage[`${game}:${x.data.id}`] ?? "jamais"}</td>
                  <td className="r"><button className="link-btn" onClick={async () => { await adminFetch("/api/admin/bank", { method: "POST", body: JSON.stringify({ action: "toggle", id: x.id }) }); load(); }}>{x.active ? "Désactiver" : "Activer"}</button></td></tr>
              ))}
              {data.builtin.map((x: any) => <tr key={x.id}><td>{label(x)}</td><td className="small">{data.usage[`${game}:${x.id}`] ?? (game === "boussole" ? "—" : "jamais")}</td><td /></tr>)}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
