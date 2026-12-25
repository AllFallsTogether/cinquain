import { today as todayFor } from "@/lib/server/clock";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import type { Metadata } from "next";
import { q } from "@/lib/server/db";
import { readPlayerId } from "@/lib/server/player";
import { isPremium } from "@/lib/server/premium";
import { archiveLocked } from "@/lib/server/play";
import { FREE_ARCHIVE_DAYS } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { addDays, diffDays, editionDate, EPOCH, formatDateShort, formatMonth, editionNumber } from "@/lib/time";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Archive", "Archives"), description: t("Every past Cinquain edition, replayable in practice mode.", "Toutes les éditions passées de Cinquain, à rejouer en entraînement."), alternates: await alts("/archives") };
}

export default async function Page() {
  const { t, L } = await getT();
  const today = (await todayFor());
  const pid = await readPlayerId();
  const premium = await isPremium(pid);
  const mine = pid ? await q<{ date: string; mode: string; total: number | null; finished: boolean }>(
    "select date::text as date, mode, total, finished_at is not null as finished from runs where player_id=$1 and mode in ('daily','practice')", [pid]) : [];
  const n = Math.max(0, diffDays(today, EPOCH));
  const days = Array.from({ length: n }, (_, i) => addDays(today, -1 - i));
  const months = new Map<string, string[]>();
  for (const d of days) { const k = d.slice(0, 7); months.set(k, [...(months.get(k) ?? []), d]); }
  const played = days.filter((d) => mine.some((m) => m.date === d && m.finished)).length;
  return (
    <div className="wrap">
      <section className="hero" style={{ paddingBottom: 20 }}>
        <span className="eyebrow">{t("Archive", "Archives")}</span>
        <h1>{t("Every edition,", "Chaque édition,")} <span className="accent">{t("forever.", "pour toujours.")}</span></h1>
        <p className="lede">{t(`Replay past days in practice mode: same challenges, same answers, no effect on the leaderboard. The last ${FREE_ARCHIVE_DAYS} editions are free; the full archive comes with Premium.`, `Rejouez les jours passés en entraînement : mêmes défis, mêmes réponses, sans effet sur le classement. Les ${FREE_ARCHIVE_DAYS} dernières éditions sont gratuites ; l'archive complète est incluse dans Premium.`)}</p>
        {days.length > 0 && <p className="small" style={{ marginTop: 12, fontWeight: 700 }}>{t(`You've completed ${played} of ${days.length} past editions.`, `Vous avez terminé ${played} des ${days.length} éditions passées.`)}</p>}
      </section>
      {days.length === 0 ? <p className="muted">{t("The very first edition is live — come back tomorrow for the archive.", "La toute première édition est en cours : revenez demain pour les archives.")}</p> : (
        [...months.entries()].map(([k, ds]) => (
          <section key={k} className="month">
            <h2 style={{ textTransform: "capitalize" }}>{formatMonth(ds[0], L)}</h2>
            <div className="archive-grid">
              {ds.map((d, i) => {
                const daily = mine.find((m) => m.date === d && m.mode === "daily" && m.finished);
                const practice = mine.find((m) => m.date === d && m.mode === "practice" && m.finished);
                const locked = !daily && archiveLocked(d, today, premium);
                return (
                  <Link key={d} href={`/archives/${d}`} className="archive-day" data-played={!!(daily || practice)} data-locked={locked} style={{ ["--i" as any]: i }}>
                    <div className="n num">#{editionNumber(d)}</div>
                    <div className="tiny muted" style={{ fontWeight: 700 }}>{formatDateShort(d, L)}</div>
                    <div className="small">
                      {daily ? <b>{daily.total}/500</b> : locked ? <span className="muted">✦ Premium</span> : practice ? <span>{practice.total}/500 <span className="muted">({t("practice", "entr.")})</span></span> : <span className="muted">{t("Not played", "Non joué")}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
