import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { gameMeta, familyName } from "@/lib/games/meta";
import { GAME_SEO } from "@/lib/games/seo";
import { FAMILIES, familyOf, GAME_ORDER, type GameId } from "@/lib/games/types";
import { isGameId } from "@/lib/games";
import { GameArt } from "@/components/GameArt";
import { getT } from "@/lib/i18n/server";
import { lineupOf, nextAppearance } from "@/lib/server/daily";
import { today } from "@/lib/server/clock";
import { formatDateLong } from "@/lib/time";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export function generateStaticParams() { return GAME_ORDER.map((game) => ({ game })); }

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  if (!isGameId(game)) return {};
  const { L } = await getT();
  const s = GAME_SEO[game];
  return {
    title: s.title[L],
    description: s.intro[L].slice(0, 155),
    keywords: s.keywords[L],
    alternates: await alts(`/jeux/${game}`),
    openGraph: { type: "website", siteName: SITE_NAME, title: `${s.title[L]} · ${SITE_NAME}`, description: s.intro[L].slice(0, 155), images: [{ url: "/api/og/site", width: 1200, height: 630 }] },
  };
}

export default async function Page({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGameId(game)) notFound();
  const g = game as GameId;
  const { t, L } = await getT();
  const m = gameMeta(g, L), s = GAME_SEO[g];
  const date = await today();
  // page éditoriale : elle reste disponible même si l'édition du jour ne peut pas être lue
  const inToday = await lineupOf(date).then((o) => o.includes(g)).catch(() => false);
  let next: string | null = null;
  if (!inToday) try { next = nextAppearance(g, date); } catch { next = null; }
  const siblings = FAMILIES[familyOf(g)].filter((x) => x !== g);
  const faq: [string, string][] = [
    [t(`Is ${m.name} free?`, `${m.name} est-il gratuit ?`), t("Yes. Cinquain is free, with no sign-up. An optional Premium subscription removes ads and adds bonus games and the full archive.", "Oui. Cinquain est gratuit, sans inscription. Un abonnement Premium facultatif retire la publicité et ajoute des jeux bonus et l'archive complète.")],
    [t(`Can I play ${m.name} every day?`, `Peut-on jouer à ${m.name} tous les jours ?`), t(`Each day's edition has one game per family; ${m.name} belongs to “${familyName(g, L)}” and comes back regularly. Premium members can also play it as a bonus game and replay past editions.`, `Chaque édition comporte un jeu par famille ; ${m.name} appartient à la famille « ${familyName(g, L)} » et revient régulièrement. Les membres Premium peuvent aussi y jouer en bonus et rejouer les éditions passées.`)],
    [t("Is it the same puzzle for everyone?", "Est-ce le même défi pour tout le monde ?"), t("Yes: every player in the world gets the same edition, released at midnight in their own time zone, so you can compare scores with friends.", "Oui : tous les joueurs du monde reçoivent la même édition, publiée à minuit dans leur fuseau horaire, pour comparer vos scores entre amis.")],
    [t("Does it work on a phone?", "Est-ce que ça marche sur téléphone ?"), t("Yes, in any recent browser, on phone, tablet or computer. Nothing to install. It can also be played entirely with a keyboard.", "Oui, dans n'importe quel navigateur récent, sur téléphone, tablette ou ordinateur. Rien à installer. Il se joue aussi entièrement au clavier.")],
  ];
  const ld = [
    { "@context": "https://schema.org", "@type": "VideoGame", name: `${m.name} — ${SITE_NAME}`, url: `${SITE_URL}/jeux/${g}`, description: s.intro[L], genre: ["Puzzle", m.skill], gamePlatform: "Web browser", applicationCategory: "Game", operatingSystem: "Any", inLanguage: L, isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
      { "@type": "ListItem", position: 2, name: t("Games", "Jeux"), item: `${SITE_URL}/jeux` },
      { "@type": "ListItem", position: 3, name: m.name, item: `${SITE_URL}/jeux/${g}` },
    ] },
  ];
  return (
    <div className="col" data-game={g}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav className="small muted" aria-label={t("Breadcrumb", "Fil d'Ariane")} style={{ paddingTop: 20 }}><Link href="/jeux">{t("Games", "Jeux")}</Link> › {familyName(g, L)}</nav>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <span className="eyebrow">{familyName(g, L)} · {m.skill}</span>
        <h1>{s.title[L]}</h1>
        <p className="lede">{s.intro[L]}</p>
      </section>
      <div className="tile" data-game={g} style={{ maxWidth: 360, pointerEvents: "none" }} aria-hidden><div><div className="t-name">{m.name}</div><p className="t-tag">{m.tagline}</p></div><GameArt id={g} /></div>
      <div className="row" style={{ gap: 12, marginTop: 20, flexWrap: "wrap" }}>
        {inToday
          ? <Link href={`/jeu/${g}`} className="btn game big">{t(`Play today's ${m.name}`, `Jouer à ${m.name} aujourd'hui`)}</Link>
          : <Link href="/" className="btn big">{t("Play today's edition", "Jouer l'édition du jour")}</Link>}
        {!inToday && next && <p className="small muted" style={{ alignSelf: "center" }}>{t(`${m.name} is back on`, `${m.name} revient le`)} {formatDateLong(next, L)}.</p>}
      </div>
      <div className="prose" style={{ marginTop: 28 }}>
        <h2>{t("How to play", "Comment jouer")}</h2>
        <ol>{m.rules.map((r) => <li key={r}>{r}</li>)}</ol>
        <h2>{t("Scoring", "La notation")}</h2>
        <p>{s.scoring[L]}</p>
        <h2>{t("Tips", "Conseils")}</h2>
        <ul>{s.tips[L].map((x) => <li key={x}>{x}</li>)}</ul>
        <h2>{t("Questions", "Questions")}</h2>
        {faq.map(([q, a]) => <details key={q} style={{ marginTop: 10 }}><summary style={{ fontWeight: 700, cursor: "pointer" }}>{q}</summary><p style={{ marginTop: 6 }}>{a}</p></details>)}
        {siblings.length > 0 && <>
          <h2>{t("Same family", "Dans la même famille")}</h2>
          <p>{siblings.map((x, i) => <span key={x}>{i > 0 && " · "}<Link href={`/jeux/${x}`}>{gameMeta(x, L).name}</Link></span>)} · <Link href="/jeux">{t("all eleven games", "les onze jeux")}</Link></p>
        </>}
      </div>
    </div>
  );
}
