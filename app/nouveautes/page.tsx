import type { Metadata } from "next";
import { CHANGELOG, pickEntry } from "@/lib/changelog";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";

export const metadata: Metadata = { title: "What's new · Nouveautés", alternates: { canonical: "/nouveautes" } };

export default async function Page() {
  const { t, L } = await getT();
  return (
    <div className="col">
      <section className="hero"><span className="eyebrow">{t("Changelog", "Journal des mises à jour")}</span><h1>{t("What's new", "Nouveautés")}</h1></section>
      <div className="stack">
        {CHANGELOG.map((c) => (
          <article key={c.date} className="card pad">
            <div className="eyebrow">{formatDateLong(c.date, L)}</div>
            <h2 style={{ margin: "6px 0 10px" }}>{pickEntry(c, L).title}</h2>
            <ul className="small" style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>{pickEntry(c, L).items.map((i) => <li key={i}>{i}</li>)}</ul>
          </article>
        ))}
      </div>
    </div>
  );
}
