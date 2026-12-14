import { today as todayFor } from "@/lib/server/clock";
import Link from "next/link";
import type { Metadata } from "next";
import { GameTiles, ProgressRing, PlayCta } from "@/components/DayOverview";
import { GameArt } from "@/components/GameArt";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { isPremium } from "@/lib/server/premium";
import { getT } from "@/lib/i18n/server";
import { dayBonusOrder, getOrCreateDay } from "@/lib/server/daily";
import { gameMeta } from "@/lib/games/meta";
import { editionDate } from "@/lib/time";
import { PREMIUM_PRICE } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bonus", robots: { index: false } };

export default async function Page() {
  const { t, L } = await getT();
  const pid = await readPlayerId();
  const premium = await isPremium(pid);
  if (!premium) {
    const bonusOrder = dayBonusOrder((await getOrCreateDay((await todayFor()))).payload);
    return (
      <div className="wrap">
        <section className="hero" style={{ paddingBottom: 20 }}>
          <span className="eyebrow">{t("Bonus challenges", "Défis bonus")} · Premium</span>
          <h1>{t("Three more games,", "Trois jeux de plus,")} <span className="accent">{t("every day.", "chaque jour.")}</span></h1>
          <p className="lede">{t("Premium members get three extra games every day — games that aren't in today's edition, so there's always something new to play.", "Les membres Premium reçoivent trois jeux de plus chaque jour : des jeux absents de l'édition du jour, pour toujours avoir du neuf à jouer.")}</p>
        </section>
        <div className="locked card" style={{ borderRadius: "var(--r)" }}>
          <div className="lock-content tiles" style={{ padding: 16 }}>
            {bonusOrder.map((g) => { const m = gameMeta(g, L); return (
              <div key={g} className="tile" data-game={g}><div className="t-top"><span className="t-skill">{m.skill}</span></div><div className="t-name">{m.name}</div><GameArt id={g} /></div>
            ); })}
          </div>
          <div className="lock-veil">
            <div>
              <div style={{ fontSize: "2rem" }}>🔒</div>
              <p style={{ fontWeight: 800, margin: "8px 0 14px" }}>{t(`Unlock with Premium — ${PREMIUM_PRICE.en}`, `Débloquez avec Premium — ${PREMIUM_PRICE.fr}`)}</p>
              <Link className="btn gold" href="/premium">{t("See Premium", "Découvrir Premium")}</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  const s = await getState(pid, (await todayFor()), "bonus", L);
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 20 }}>
        <div className="edition-line"><span className="chip ink">#{s.number}</span><span className="chip">★ Premium</span></div>
        <h1>{t("Bonus challenges", "Défis bonus")}</h1>
        <p className="lede">{t("Three games that aren't in today's edition, fresh every day. They earn XP but don't count towards the main leaderboard.", "Trois jeux absents de l'édition du jour, renouvelés chaque jour. Ils rapportent de l'XP mais ne comptent pas au classement principal.")}</p>
      </section>
      <div className="home-grid">
        <GameTiles state={s} base="/bonus" />
        <section className="card pad" style={{ alignSelf: "start" }}>
          <div className="ring-card"><ProgressRing state={s} /><div><div className="eyebrow">{t("Bonus run", "Partie bonus")}</div><p style={{ fontWeight: 800 }}>{s.finished ? t("All done — see you tomorrow!", "Tout est fait — à demain !") : `${s.total} / ${s.max}`}</p></div></div>
          {!s.finished && <div style={{ marginTop: 18 }}><PlayCta state={s} base="/bonus" /></div>}
          <p className="small muted center" style={{ marginTop: 14 }}><Link href="/">{t("← Back to today's edition", "← Retour à l'édition du jour")}</Link></p>
        </section>
      </div>
    </div>
  );
}
