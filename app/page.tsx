import Link from "next/link";
import { GameTiles } from "@/components/DayOverview";
import { HomeSide } from "@/components/HomeSide";
import { AdSlot } from "@/components/AdSlot";
import { todayState } from "@/lib/server/today";
import { dayStats } from "@/lib/server/stats";
import { getT } from "@/lib/i18n/server";
import { addDays, formatDateLong } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { t, L } = await getT();
  const s = await todayState(L);
  if (!s) return <div className="wrap hero"><h1>{t("One moment…", "Un instant…")}</h1><p className="lede">{t("The service is briefly unavailable. Try again in a few seconds.", "Le service est momentanément indisponible. Réessayez dans quelques secondes.")}</p></div>;
  const stats = await dayStats(s.date).catch(() => null);
  const yesterday = addDays(s.date, -1);
  return (
    <div className="wrap">
      <section className="hero">
        <div className="edition-line">
          <span className="chip ink">#{s.number}</span>
          <span className="eyebrow">{formatDateLong(s.date, L)}</span>
        </div>
        <h1>{t("Five games.", "Cinq jeux.")} <span className="accent">{t("One day.", "Un jour.")}</span><br />{t("Everyone plays the same.", "Les mêmes pour tous.")}</h1>
        <p className="lede">{t("Direction, perception, history, magnitudes and colour. Ten minutes, a score out of 500, and something new learned every day.", "Orientation, perception, histoire, ordres de grandeur et couleur. Dix minutes, un score sur 500, et quelque chose d'appris chaque jour.")}</p>
      </section>

      <div className="home-grid">
        <GameTiles state={s} base="" />
        <HomeSide state={s} playing={stats?.playing ?? 0} finished={stats?.players ?? 0} />
      </div>

      <AdSlot slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} />

      <section style={{ marginTop: 44 }}>
        <h2 style={{ marginBottom: 16 }}>{t("The ritual", "Le rituel")}</h2>
        <div className="stat-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
          {[
            ["🎯", t("Play the five", "Jouez les cinq"), t("One to two minutes each. Identical for every player in the world.", "Une à deux minutes chacun. Identiques pour tous les joueurs.")],
            ["💡", t("Learn the answer", "Découvrez la réponse"), t("Every round ends with the solution and a surprising fact.", "Chaque manche se termine par la solution et un fait étonnant.")],
            ["🏆", t("Compare and share", "Comparez et partagez"), t("Score out of 500, daily ranking, friends, streaks — and tomorrow, five new games.", "Score sur 500, classement, amis, séries — et demain, cinq nouveaux jeux.")],
          ].map(([ico, h, p], i) => (
            <div key={h} className="stat" style={{ ["--i" as any]: i }}><span style={{ fontSize: "1.8rem" }}>{ico}</span><h3 style={{ margin: "8px 0 4px" }}>{h}</h3><p className="small muted">{p}</p></div>
          ))}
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
