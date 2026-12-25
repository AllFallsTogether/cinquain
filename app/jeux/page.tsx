import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { gameMeta, FAMILY_META } from "@/lib/games/meta";
import { FAMILIES, FAMILY_ORDER } from "@/lib/games/types";
import { GameArt } from "@/components/GameArt";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return {
    title: t("The eleven games", "Les onze jeux"),
    description: t("Geography, perception, history, numbers and memory: eleven original daily games, five a day, free.", "Géographie, perception, histoire, chiffres et mémoire : onze jeux quotidiens originaux, cinq par jour, gratuits."),
    alternates: await alts("/jeux"),
  };
}

export default async function Page() {
  const { t, L } = await getT();
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 12 }}>
        <span className="eyebrow">{t("The games", "Les jeux")}</span>
        <h1>{t("Eleven games, five families.", "Onze jeux, cinq familles.")}</h1>
        <p className="lede">{t("Every day, one game from each family. Ten minutes, free, the same for everyone.", "Chaque jour, un jeu de chaque famille. Dix minutes, gratuit, les mêmes pour tout le monde.")}</p>
      </section>
      {FAMILY_ORDER.map((f) => (
        <section key={f} style={{ marginTop: 26 }}>
          <h2 style={{ marginBottom: 12 }}>{FAMILY_META[f][L]}</h2>
          <div className="tiles">
            {FAMILIES[f].map((g, i) => { const m = gameMeta(g, L); return (
              <Link key={g} href={`/jeux/${g}`} className="tile" data-game={g} style={{ ["--i" as any]: i }}>
                <div className="t-top"><span className="t-skill">{m.skill}</span></div>
                <div><div className="t-name">{m.name}</div><p className="t-tag" style={{ marginTop: 6 }}>{m.tagline}</p></div>
                <GameArt id={g} />
              </Link>
            ); })}
          </div>
        </section>
      ))}
      <p className="center" style={{ marginTop: 36 }}><Link href="/" className="btn big">{t("Play today's edition", "Jouer l'édition du jour")}</Link></p>
    </div>
  );
}
