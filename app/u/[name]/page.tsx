import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { publicProfile } from "@/lib/server/stats";
import { readPlayerId } from "@/lib/server/player";
import { getT } from "@/lib/i18n/server";
import { levelName } from "@/lib/progression";
import { gameMeta } from "@/lib/games/meta";
import { GAME_ORDER, type GameId } from "@/lib/games/types";
import { countryName, flag } from "@/lib/countries";
import { formatDateShort, formatMonth } from "@/lib/time";
import { Avatar } from "@/components/Avatar";
import { FollowButton } from "@/components/FollowButton";
import { ReportButton } from "@/components/ReportButton";
import { GameIcon } from "@/components/Icons";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> {
  const { name } = await params;
  return { title: decodeURIComponent(name), robots: { index: false } };
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const { t, L } = await getT();
  const nick = decodeURIComponent(name);
  if (nick.length > 40) notFound();
  const p = await publicProfile(nick, await readPlayerId(), L);
  if (!p) notFound();
  const shown = p.showcase.map((id) => p.badges.find((b) => b.id === id)).filter(Boolean);
  return (
    <div className="col" style={{ maxWidth: 820, paddingTop: 24 }}>
      <section className="card profile-card">
        <div className="banner" data-b={p.avatar.banner} />
        <div className="profile-head">
          <Avatar a={p.avatar} size={96} premium={p.premium} />
          <div className="info grow">
            <h1>{p.name}</h1>
            <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              <span className="chip ink">{t("Lvl", "Niv.")} {p.level.level} · {levelName(p.level.level, L)}</span>
              {p.streak > 0 && <span className="chip">🔥 {p.streak}</span>}
              {p.country && <span className="chip">{flag(p.country)} {countryName(p.country, L)}</span>}
              {p.favGame && <span className="chip" data-game={p.favGame}>♥ {gameMeta(p.favGame as GameId, L).name}</span>}
              {p.premium && <span className="chip" style={{ background: "var(--gold)", color: "#1b1712" }}>★ Premium</span>}
            </div>
            {p.bio && p.premium && <p className="small" style={{ marginTop: 8 }}>{p.bio}</p>}
            <p className="tiny muted" style={{ marginTop: 6, fontWeight: 700 }}>{t("Playing since", "Joue depuis")} {formatMonth(new Date(p.memberSince).toISOString().slice(0, 10), L)}</p>
          </div>
          {p.isMe ? <Link href="/profil" className="btn ghost small">{t("Edit", "Modifier")}</Link> : p.nickname && <><FollowButton name={p.nickname} following={p.following} /><ReportButton name={p.nickname} /></>}
        </div>
        {shown.length > 0 && <div className="showcase" style={{ padding: "0 22px 20px" }}>{shown.map((b) => <span key={b!.id} className="chip" title={b!.desc}>{b!.icon} {b!.name}</span>)}</div>}
      </section>

      <div className="stat-grid" style={{ marginTop: 20 }}>
        {[[p.played, t("editions", "éditions")], [p.maxStreak, t("best streak", "meilleure série")], [p.average ?? "—", t("average", "moyenne")], [p.best ?? "—", t("record", "record")]].map(([v, l], i) => (
          <div key={i} className="stat" style={{ ["--i" as any]: i }}><span className="num">{v}</span><span className="tiny">{l}</span></div>
        ))}
      </div>

      <div className="home-grid" style={{ marginTop: 20 }}>
        <section className="card pad">
          <h3>{t("By game", "Par jeu")}</h3>
          <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
            {GAME_ORDER.map((g) => (
              <div key={g} data-game={g} className="row" style={{ gap: 10 }}>
                <GameIcon id={g} width={20} height={20} style={{ color: "var(--g)" }} />
                <span className="small" style={{ width: 86, fontWeight: 800 }}>{gameMeta(g, L).name}</span>
                <div className="acc-bar grow" style={{ marginTop: 0 }}><i style={{ width: `${p.games[g].average ?? 0}%` }} /></div>
                <span className="small num" style={{ width: 30, textAlign: "right", fontWeight: 800 }}>{p.games[g].average ?? "—"}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card pad">
          <h3>{t("Recent editions", "Dernières éditions")}</h3>
          {p.recent.length === 0 ? <p className="small muted" style={{ marginTop: 8 }}>—</p> : (
            <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
              {[...p.recent].reverse().slice(0, 7).map((h) => <div key={h.date} className="row between small"><span className="muted">{formatDateShort(h.date, L)}</span><b className="num">{h.total}</b></div>)}
            </div>
          )}
        </section>
      </div>

      <section className="card pad" style={{ marginTop: 20 }}>
        <div className="row between"><h3>{t("Badges", "Badges")}</h3><span className="chip">{p.badges.filter((b) => b.unlocked).length}/{p.badges.length}</span></div>
        <div className="badges" style={{ marginTop: 12 }}>
          {p.badges.filter((b) => b.unlocked).map((b) => <div key={b.id} className="badge" data-on data-tier={b.tier}><span className="b-ico">{b.icon}</span><span className="b-name">{b.name}</span><span className="b-desc">{b.desc}</span></div>)}
        </div>
      </section>
    </div>
  );
}
