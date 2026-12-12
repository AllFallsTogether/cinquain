import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/GameScreen";
import { isGameId } from "@/lib/games";
import { GAME_ORDER } from "@/lib/games/types";
import { gameName } from "@/lib/games/meta";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { editionDate, EPOCH, isValidDate, editionNumber } from "@/lib/time";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ date: string; game: string }> }) {
  const { date, game } = await params;
  return isGameId(game) && isValidDate(date) ? { title: `${gameName(game, await getLocale())} — #${editionNumber(date)}`, robots: { index: false } } : {};
}

export default async function Page({ params }: { params: Promise<{ date: string; game: string }> }) {
  const { date, game } = await params;
  if (!isGameId(game) || !GAME_ORDER.includes(game) || !isValidDate(date) || date < EPOCH || date > editionDate()) notFound();
  if (date === editionDate()) redirect(`/jeu/${game}`);
  const state = await getState(await readPlayerId(), date, undefined, await getLocale());
  return <GameScreen initial={state} game={game} base={`/archives/${date}`} />;
}
