import { body, fail, handle, json } from "@/lib/server/http";
import { isAdmin } from "@/lib/server/admin";
import { q } from "@/lib/server/db";
import { EVENTS } from "@/lib/content/events";
import { QUANTITIES } from "@/lib/content/quantities";
import { CITIES } from "@/lib/content/cities";

const BUILTIN: Record<string, { id: string }[]> = { frise: EVENTS, echelle: QUANTITIES, boussole: CITIES };
const str = (v: unknown, max = 400) => typeof v === "string" && v.trim().length > 0 && v.length <= max;

function validate(game: string, d: any): string | null {
  if (!d || typeof d !== "object") return "Données manquantes.";
  if (!str(d.id, 60) || !/^[a-z0-9-]+$/.test(d.id)) return "Identifiant : minuscules, chiffres et tirets.";
  if (game === "frise") {
    if (!str(d.label, 120)) return "Intitulé requis (120 caractères max).";
    if (!Number.isInteger(d.year) || d.year < -100000 || d.year > new Date().getFullYear()) return "Année entière invalide.";
    if (!str(d.context, 300)) return "Anecdote requise (300 caractères max).";
    if (!["histoire", "sciences", "culture", "techno", "societe", "exploration"].includes(d.theme)) return "Thème invalide.";
  } else if (game === "echelle") {
    if (!str(d.question, 200) || !str(d.unit, 30)) return "Question et unité requises.";
    if (!(typeof d.answer === "number" && d.answer > 0 && Number.isFinite(d.answer))) return "Réponse numérique > 0 requise.";
    if (!["corps", "espace", "terre", "vivant", "humain", "nombres"].includes(d.category)) return "Catégorie invalide.";
    if (!str(d.context, 300) || !str(d.source, 200)) return "Contexte et source requis.";
  } else if (game === "boussole") {
    if (!str(d.name, 60) || !str(d.country, 60)) return "Nom et pays requis.";
    if (!(typeof d.lat === "number" && Math.abs(d.lat) <= 90 && typeof d.lon === "number" && Math.abs(d.lon) <= 180)) return "Coordonnées invalides.";
  } else return "Jeu sans banque éditoriale.";
  if (d.en !== undefined) {
    const keys = game === "frise" ? ["label", "context"] : game === "echelle" ? ["question", "unit", "context"] : ["name", "country"];
    if (typeof d.en !== "object" || !keys.every((k) => str(d.en[k], 300))) return `Bloc « en » incomplet : ${keys.join(", ")} requis.`;
  }
  if (BUILTIN[game].some((x) => x.id === d.id)) return "Cet identifiant existe déjà dans la banque intégrée.";
  return null;
}

export async function GET(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const game = new URL(req.url).searchParams.get("game") || "frise";
    if (!BUILTIN[game]) return fail("game", "Jeu inconnu.");
    const extra = await q<{ id: string; data: unknown; active: boolean }>("select id, data, active from bank_items where game=$1 order by created_at desc", [game]);
    const usage = await q<{ item: string; last: string }>(
      "select item, max(date)::text as last from days, jsonb_array_elements_text(payload->'used'->$1::text) as item group by item", [game]);
    return json({ builtin: BUILTIN[game], extra, usage: Object.fromEntries(usage.map((u) => [u.item, u.last])) });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const b = await body(req);
    if (b.action === "add") {
      const game = String(b.game);
      const err = validate(game, b.data);
      if (err) return fail("invalid", err, 422);
      const id = `${game}:${(b.data as any).id}`;
      const ins = await q("insert into bank_items (id, game, data) values ($1,$2,$3::jsonb) on conflict do nothing returning 1", [id, game, JSON.stringify(b.data)]);
      if (!ins.length) return fail("dup", "Identifiant déjà utilisé.", 409);
      return json({ ok: true });
    }
    if (b.action === "toggle" && typeof b.id === "string") {
      await q("update bank_items set active = not active where id=$1", [b.id]);
      return json({ ok: true });
    }
    return fail("action", "Action inconnue.");
  });
}
