import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { GameTiles, ProgressRing, PlayCta } from "@/components/DayOverview";
import { Results } from "@/components/Results";
import { PracticeReset } from "@/components/PracticeReset";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getT } from "@/lib/i18n/server";
import { editionDate, EPOCH, formatDateLong, isValidDate, editionNumber } from "@/lib/time";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }): Promise<Metadata> {
  const { date } = await params;
  if (!isValidDate(date)) return {};
  const { L } = await getT();
  return { title: `#${editionNumber(date)} — ${formatDateLong(date, L)}`, alternates: { canonical: `/archives/${date}` } };
}

export default async function Page({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!isValidDate(date) || date < EPOCH || date > editionDate()) notFound();
  if (date === editionDate()) redirect("/");
  const { t, L } = await getT();
  const s = await getState(await readPlayerId(), date, undefined, L);
  const base = `/archives/${date}`;
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 24 }}>
        <div className="edition-line">
          <span className="chip ink">#{s.number}</span>
          <span className="eyebrow">{formatDateLong(date, L)}</span>
          <span className="chip">{s.mode === "daily" ? t("Ranked (grace period)", "Classé (délai de grâce)") : t("Practice", "Entraînement")}</span>
        </div>
        <h1>{t("Edition", "Édition")} #{s.number}</h1>
        <p className="lede">{s.mode === "practice" ? t("Practice mode: your score doesn't count towards the leaderboard, but you still earn some XP.", "Mode entraînement : votre score ne compte pas au classement, mais vous gagnez un peu d'XP.") : t("You started this edition before midnight: finish it so it counts.", "Vous avez commencé cette édition avant minuit : terminez-la pour qu'elle compte.")}</p>
        {s.dailyFinished && s.mode === "practice" && <p className="small muted" style={{ marginTop: 8 }}>{t("You played this edition on the day.", "Vous aviez joué cette édition le jour même.")}</p>}
      </section>
      {s.finished && s.mode === "practice" ? (
        <>
          <Results state={s} base={base} siteUrl={SITE_URL} />
          <div className="center" style={{ marginTop: 24 }}><PracticeReset date={date} /></div>
        </>
      ) : (
        <div className="home-grid">
          <GameTiles state={s} base={base} />
          <section className="card pad" style={{ alignSelf: "start" }}>
            <div className="ring-card"><ProgressRing state={s} /><div><div className="eyebrow">{t("Your run", "Votre partie")}</div><p style={{ fontWeight: 800 }}>{s.total} / {s.max}</p></div></div>
            <div style={{ marginTop: 18 }}><PlayCta state={s} base={base} /></div>
          </section>
        </div>
      )}
      <p className="muted small" style={{ marginTop: 32 }}><Link href="/archives">← {t("All editions", "Toutes les éditions")}</Link> · <Link href={`/classement?date=${date}`}>{t("Leaderboard for this day", "Classement de ce jour")}</Link></p>
    </div>
  );
}
