import type { ReactNode } from "react";

/** Habillage commun des pages juridiques : titre, date de version, sommaire facultatif. */
export function LegalPage({ title, lede, updated, fr, children }: { title: string; lede?: ReactNode; updated: string; fr: boolean; children: ReactNode }) {
  return (
    <div className="col">
      <section className="hero" style={{ paddingBottom: 12 }}>
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        <p className="small muted" style={{ marginTop: 8 }}>{fr ? "Version en vigueur au " : "In force since "}{updated}{fr ? "" : " · The French version prevails in case of discrepancy."}</p>
      </section>
      <div className="prose legal">{children}</div>
    </div>
  );
}
/** Valeur légale manquante : visible, pour qu'on ne publie pas le site sans la compléter. */
export function Fill({ v, label, fr }: { v: string; label: string; fr: boolean }) {
  return v ? <>{v}</> : <mark className="todo">[{label} — {fr ? "à compléter" : "to be completed"}]</mark>;
}
