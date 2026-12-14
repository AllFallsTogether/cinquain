import { today as todayFor } from "@/lib/server/clock";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { sharedRun } from "@/lib/server/share";
import { gameMeta, titleFor } from "@/lib/games/meta";
import { getT } from "@/lib/i18n/server";
import { GameIcon, IconArrowRight } from "@/components/Icons";
import { editionDate, formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { t, L } = await getT();
  const r = await sharedRun(id);
  if (!r) return { title: t("Result not found", "Résultat introuvable") };
  const who = r.nickname ?? t("A player", "Un joueur");
  const title = t(`${who}: ${r.total}/500 on Cinquain #${r.number}`, `${who} : ${r.total}/500 au Cinquain #${r.number}`);
  return {
    title, description: t(`“${titleFor(r.total, L)}”. Can you beat it? Five games, the same for everyone.`, `« ${titleFor(r.total, L)} ». Ferez-vous mieux ? Cinq jeux, les mêmes pour tous.`),
    openGraph: { title, images: [{ url: `/api/og/r/${id}`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: [`/api/og/r/${id}`] },
    robots: { index: false },
  };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { t, L } = await getT();
  const r = await sharedRun(id);
  if (!r) notFound();
  const isToday = r.date === (await todayFor());
  return (
    <div className="col result-hero">
      <div className="eyebrow">Cinquain #{r.number} · {formatDateLong(r.date, L)}</div>
      <p style={{ marginTop: 16, fontSize: "1.1rem", fontWeight: 700 }}>{r.nickname ?? t("A player", "Un joueur")} {t("scored", "a obtenu")}</p>
      <div className="result-total num">{r.total}<small>/500</small></div>
      <div className="title-stamp">{titleFor(r.total, L)}</div>
      <div className="card pad" style={{ textAlign: "left", marginTop: 26 }}>
        <div className="score-rows">
          {r.order.map((g, i) => { const m = gameMeta(g, L), s = r.scores[g] ?? 0; return (
            <div key={g} className="score-row" data-game={g} style={{ ["--i" as any]: i }}>
              <GameIcon id={g} width={22} height={22} style={{ color: "var(--g)" }} />
              <span><span className="gname">{m.name}</span> <span className="tiny muted">· {m.skill}</span><div className="acc-bar" style={{ marginTop: 6, height: 8 }}><i style={{ width: `${s}%` }} /></div></span>
              <span className="num">{s}</span>
            </div>
          ); })}
        </div>
      </div>
      <h2 style={{ marginTop: 36 }}>{t("Your turn.", "À vous de jouer.")}</h2>
      <p className="muted" style={{ margin: "8px 0 20px" }}>{isToday ? t("Same challenges, same answers. Ten minutes, no sign-up.", "Mêmes défis, mêmes réponses. Dix minutes, sans inscription.") : t("This edition is over, but you can replay it in practice mode.", "Cette édition est passée, mais vous pouvez la rejouer en entraînement.")}</p>
      <Link className="btn big" href={isToday ? "/" : `/archives/${r.date}`}>{isToday ? t("Take the challenge", "Relever le défi") : t("Replay this edition", "Rejouer cette édition")} <IconArrowRight /></Link>
    </div>
  );
}
