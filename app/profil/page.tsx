import Link from "next/link";
import type { Metadata } from "next";
import { friendList, playerStats } from "@/lib/server/stats";
import { readPlayerId } from "@/lib/server/player";
import { getT } from "@/lib/i18n/server";
import { tr } from "@/lib/i18n";
import { DEFAULT_AVATAR, levelFromXp } from "@/lib/progression";
import { BADGES } from "@/lib/progression";
import { ProfileEditor, type ProfileData } from "@/components/ProfileEditor";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("My profile", "Mon profil"), robots: { index: false } };
}

export default async function Page() {
  const { t, L } = await getT();
  const pid = await readPlayerId();
  const s = await playerStats(pid, L);
  const p: ProfileData = s ? {
    nickname: s.nickname, name: s.name, avatar: s.avatar, bio: s.bio, country: s.country, favGame: s.favGame, showcase: s.showcase,
    premium: s.premium, email: s.email, level: s.level, streak: s.streak, maxStreak: s.maxStreak, played: s.played, best: s.best, average: s.average,
    badges: s.badges, memberSince: new Date(s.memberSince).toISOString(),
  } : {
    nickname: null, name: t("New player", "Nouveau joueur"), avatar: DEFAULT_AVATAR, bio: null, country: null, favGame: null, showcase: [],
    premium: false, email: null, level: levelFromXp(0), streak: 0, maxStreak: 0, played: 0, best: null, average: null,
    badges: BADGES.map((b) => ({ id: b.id, icon: b.icon, tier: b.tier, name: tr(L, b.en[0], b.fr[0]), desc: tr(L, b.en[1], b.fr[1]), goal: b.goal, value: 0, unlocked: false })), memberSince: new Date().toISOString(),
  };
  const friends = await friendList(pid, L);
  return (
    <div className="col" style={{ maxWidth: 820, paddingTop: 24 }}>
      <ProfileEditor p={p} code={pid} friends={friends} />
      <p className="small muted center" style={{ marginTop: 24 }}><Link href="/stats">{t("My stats", "Mes statistiques")}</Link> · <Link href="/parametres">{t("Settings", "Paramètres")}</Link> · <Link href="/premium">Premium</Link></p>
    </div>
  );
}
