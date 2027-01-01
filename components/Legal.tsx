import type { ReactNode } from "react";
import { getLocale } from "@/lib/i18n/server";

/** Habillage commun des pages juridiques : titre, date de version, sommaire facultatif. */
export async function LegalPage({ title, lede, updated, fr, translated, children }: { title: string; lede?: ReactNode; updated: string; fr: boolean; translated?: boolean; children: ReactNode }) {
  const nl = (await getLocale()) === "nl";
  return (
    <div className="col">
      {nl && !translated && (
        <p className="card pad small" lang="nl" data-testid="legal-nl-notice" style={{ marginTop: 20 }}>
          Deze juridische tekst bestaat in het Frans en het Engels; hieronder staat de Engelse versie. Bij verschillen geldt de Franse versie.
          Vragen? Mail ons gerust in het Nederlands. <a href="?lang=fr" lang="fr">Version française</a>
        </p>
      )}
      <section className="hero" style={{ paddingBottom: 12 }}>
        <h1>{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        <p className="small muted" style={{ marginTop: 8 }}>{fr ? "Version en vigueur au " : nl ? "Van kracht sinds " : "In force since "}{updated}{fr ? "" : nl ? " · Bij verschillen geldt de Franse versie." : " · The French version prevails in case of discrepancy."}</p>
      </section>
      <div className="prose legal">{children}</div>
    </div>
  );
}
/** Valeur légale manquante : visible, pour qu'on ne publie pas le site sans la compléter. */
export function Fill({ v, label, fr }: { v: string; label: string; fr: boolean }) {
  return v ? <>{v}</> : <mark className="todo">[{label} — {fr ? "à compléter" : "to be completed"}]</mark>;
}
