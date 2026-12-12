import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { GameScreen } from "@/components/GameScreen";
import { isGameId } from "@/lib/games";
import { gameMeta } from "@/lib/games/meta";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { editionDate } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  if (!isGameId(game)) return {};
  const m = gameMeta(game, await getLocale());
  return { title: `${m.name} — ${m.skill}`, description: m.tagline, alternates: { canonical: `/jeu/${game}` } };
}

export default async function Page({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  if (!isGameId(game)) notFound();
  const state = await getState(await readPlayerId(), editionDate(), "daily", await getLocale());
  return <GameScreen initial={state} game={game} base="" />;
}
