import { today as todayFor } from "@/lib/server/clock";
import { notFound, redirect } from "next/navigation";
import { GameScreen } from "@/components/GameScreen";
import { isGameId } from "@/lib/games";
import { gameName } from "@/lib/games/meta";
import { getState, PlayError } from "@/lib/server/play";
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
  if (!isGameId(game) || !isValidDate(date) || date < EPOCH || date > (await todayFor())) notFound();
  if (date === (await todayFor())) redirect(`/jeu/${game}`);
  let state;
  try { state = await getState(await readPlayerId(), date, undefined, await getLocale()); }
  catch (e) { if (e instanceof PlayError && e.code === "premium-archive") redirect(`/archives/${date}`); throw e; }
  if (!state.order.includes(game)) notFound();
  return <GameScreen initial={state} game={game} base={`/archives/${date}`} />;
}
