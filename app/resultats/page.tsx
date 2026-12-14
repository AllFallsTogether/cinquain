import { today as todayFor } from "@/lib/server/clock";
import type { Metadata } from "next";
import { Results } from "@/components/Results";
import { getState } from "@/lib/server/play";
import { readPlayerId } from "@/lib/server/player";
import { getLocale } from "@/lib/i18n/server";
import { editionDate } from "@/lib/time";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Result", robots: { index: false } };

export default async function Page() {
  const state = await getState(await readPlayerId(), (await todayFor()), "daily", await getLocale());
  return <Results state={state} base="" siteUrl={SITE_URL} />;
}
