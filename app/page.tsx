import Link from "next/link";
import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import { CONTACT_EMAIL, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { GameTiles } from "@/components/DayOverview";
import { HomeSide } from "@/components/HomeSide";
import { AdSlot } from "@/components/AdSlot";
import { todayState } from "@/lib/server/today";
import { dayStats } from "@/lib/server/stats";
import { getT } from "@/lib/i18n/server";
import { addDays, formatDateLong } from "@/lib/time";
import { upcomingLineups } from "@/lib/server/daily";
import { GameIcon } from "@/components/Icons";
import { gameName } from "@/lib/games/meta";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { return { alternates: await alts("/") }; }

export default async function Home() {
  const { t, L } = await getT();
  const s = await todayState(L);
  if (!s) return <div className="wrap hero"><h1>{t("One moment…", "Un instant…")}</h1><p className="lede">{t("The service is briefly unavailable. Try again in a few seconds.", "Le service est momentanément indisponible. Réessayez dans quelques secondes.")}</p></div>;
  const stats = await dayStats(s.date).catch(() => null);
  const yesterday = addDays(s.date, -1);
  const ld = [
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL, inLanguage: ["en", "fr", "nl"], description: SITE_TAGLINE[L] },
    { "@context": "https://schema.org", "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/press/cinquain-mark.png`, email: CONTACT_EMAIL },
  ];
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <section className="hero">
        <div className="edition-line">
          <span className="chip ink">#{s.number}</span>
          <span className="eyebrow">{formatDateLong(s.date, L)}</span>
        </div>
        <h1>{t("Five games.", "Cinq jeux.")} <span className="accent">{t("One day.", "Un jour.")}</span><br />{t("Everyone plays the same.", "Les mêmes pour tous.")}</h1>
        <p className="lede">{t("Places, perception, time, magnitudes and memory. Five short games that change every day, ten minutes, one score out of 500.", "Lieux, perception, temps, grandeurs et mémoire. Cinq jeux courts qui changent chaque jour, dix minutes, un score sur 500.")}</p>
      </section>

      <div className="home-grid">
        <GameTiles state={s} base="" />
        <HomeSide state={s} playing={stats?.playing ?? 0} finished={stats?.players ?? 0} />
      </div>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />

      <section style={{ marginTop: 44 }}>
        <h2 style={{ marginBottom: 16 }}>{t("How it works", "Le principe")}</h2>
        <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {[
            [t("Same for everyone", "Les mêmes pour tous"), t("One game per family, a minute or two each. Every player gets the exact same challenges.", "Un jeu par famille, une à deux minutes chacun. Tous les joueurs ont exactement les mêmes défis.")],
            [t("A new mix every day", "Un nouveau mélange chaque jour"), t("Eleven games rotate: colours one day, sound the next. The same game never comes back two days running.", "Onze jeux tournent : les couleurs un jour, le son le lendemain. Un même jeu ne revient jamais deux jours de suite.")],
            [t("Compare, then come back", "Comparez, puis revenez"), t("Score out of 500, daily ranking, friends and streaks. Every answer comes with the real value and some context.", "Score sur 500, classement du jour, amis et séries. Chaque réponse est suivie de la vraie valeur et d'un peu de contexte.")],
          ].map(([h, p], i) => (
            <div key={h} className="stat" style={{ ["--i" as any]: i }}><span className="eyebrow">0{i + 1}</span><h3 style={{ margin: "8px 0 4px" }}>{h}</h3><p className="small muted">{p}</p></div>
          ))}
        </div>
        <div className="card pad" style={{ marginTop: 18 }}>
          <div className="eyebrow">{t("Coming up", "À venir")}</div>
          <div className="upcoming">
            {upcomingLineups(s.date, 3).map((d) => (
              <div key={d.date} className="up-day">
                <span className="small muted">{formatDateLong(d.date, L)}</span>
                <span className="up-games">{d.order.map((g) => <span key={g} className="chip soft" data-game={g}><GameIcon id={g} width={14} height={14} style={{ color: "var(--g)" }} /> {gameName(g, L)}</span>)}</span>
              </div>
            ))}
          </div>
        </div>
        {s.number > 1 && (
          <p className="muted" style={{ marginTop: 22 }}>
            {t("Missed yesterday?", "Vous avez manqué hier ?")} <Link href={`/archives/${yesterday}`}>{t(`Replay #${s.number - 1} in practice`, `Rejouez le #${s.number - 1} en entraînement`)}</Link>, {t("or browse", "ou parcourez")} <Link href="/archives">{t("the whole archive", "toutes les archives")}</Link>.
          </p>
        )}
      </section>
    </div>
  );
}
