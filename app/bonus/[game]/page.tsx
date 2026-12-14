import { today as todayFor } from "@/lib/server/clock";
import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/GameScreen";
import { isGameId } from "@/lib/games";
import { gameName } from "@/lib/games/meta";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { isPremium } from "@/lib/server/premium";
import { getLocale } from "@/lib/i18n/server";
import { editionDate } from "@/lib/time";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  return isGameId(game) ? { title: `${gameName(game, await getLocale())} · Bonus`, robots: { index: false } } : {};
}

export default async function Page({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGameId(game)) notFound();
  const pid = await readPlayerId();
  if (!(await isPremium(pid))) redirect("/bonus");
  const state = await getState(pid, (await todayFor()), "bonus", await getLocale());
  if (!state.order.includes(game)) notFound();
  return <GameScreen initial={state} game={game} base="/bonus" />;
}
