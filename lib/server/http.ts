import { tr } from "../i18n";
import "server-only";
import { NextResponse } from "next/server";
import { PlayError } from "./play";
import { getLocale } from "../i18n/server";

export function json(data: unknown, init?: number | ResponseInit) {
  const res = NextResponse.json(data, typeof init === "number" ? { status: init } : init);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
export function fail(code: string, message: string, status = 400) {
  return json({ error: { code, message } }, status);
}
export async function handle(fn: () => Promise<Response>): Promise<Response> {
  try { return await fn(); }
  catch (e) {
    if (e instanceof PlayError) return fail(e.code, e.message, e.status);
    console.error("[api]", e);
    const L = await getLocale().catch(() => "en" as const);
    return fail("server", tr(L, "Something went wrong. Please try again in a moment.", "Une erreur inattendue est survenue. Réessayez dans un instant."), 500);
  }
}
export async function body(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (text.length > 20_000) throw new PlayError("too-large", "Request too large.", 413);
  try { const v = JSON.parse(text || "{}"); return v && typeof v === "object" ? v : {}; }
  catch { throw new PlayError("bad-json", "Unreadable request."); }
}
