import { today as todayFor } from "@/lib/server/clock";
import { alts } from "@/lib/i18n/seo";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GameScreen } from "@/components/GameScreen";
import { isGameId } from "@/lib/games";
import { gameMeta } from "@/lib/games/meta";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { editionDate } from "@/lib/time";
import { nextAppearance } from "@/lib/server/daily";
import { isPremium } from "@/lib/server/premium";
import { NotToday } from "@/components/NotToday";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  if (!isGameId(game)) return {};
  const m = gameMeta(game, await getLocale());
  return { title: `${m.name} — ${m.skill}`, description: m.tagline, alternates: await alts(`/jeu/${game}`) };
}

export default async function Page({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGameId(game)) notFound();
  const pid = await readPlayerId(), L = await getLocale();
  const state = await getState(pid, (await todayFor()), "daily", L);
  if (!state.order.includes(game)) return <NotToday game={game} next={nextAppearance(game, state.date)} L={L} premium={await isPremium(pid)} />;
  return <GameScreen initial={state} game={game} base="" />;
}
