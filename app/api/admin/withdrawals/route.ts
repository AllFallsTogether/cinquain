import { body, fail, handle, json } from "@/lib/server/http";
import { isAdmin } from "@/lib/server/admin";
import { q } from "@/lib/server/db";

/** Rétractations reçues : celles « pending » sont à traiter à la main (remboursement dans les 14 jours). */
export async function GET() {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const rows = await q("select id, player_id, name, email, contract, status, refund_cents, note, created_at from withdrawals order by created_at desc limit 300");
    return json({ withdrawals: rows });
  });
}

/** Marque une demande comme traitée (remboursement fait à la main dans le tableau de bord Stripe). */
export async function POST(req: Request) {
  return handle(async () => {
    if (!(await isAdmin())) return fail("auth", "Non autorisé.", 401);
    const { id, note } = await body(req);
    if (typeof id !== "string") return fail("bad", "Requête invalide.");
    const r = await q("update withdrawals set status='done', note=coalesce($2, note) where id=$1 and status='pending' returning id", [id, typeof note === "string" ? note.slice(0, 300) : null]);
    if (!r.length) return fail("unknown", "Demande introuvable ou déjà traitée.", 404);
    return json({ ok: true });
  });
}
