import { resultImage } from "@/lib/server/og";
import { sharedRun } from "@/lib/server/share";
import { titleFor } from "@/lib/games/meta";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await sharedRun(id);
  if (!r) return new Response("Not found", { status: 404 });
  return resultImage({ number: r.number, total: r.total, title: titleFor(r.total, "en"), who: r.nickname ?? "Today's result", scores: r.scores, order: r.order });
}
