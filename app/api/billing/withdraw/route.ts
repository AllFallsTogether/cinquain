import { body, fail, handle, json } from "@/lib/server/http";
import { clientIp, readPlayerId } from "@/lib/server/player";
import { rateLimitShared } from "@/lib/server/ratelimit";
import { EMAIL_RE } from "@/lib/server/auth";
import { recordWithdrawal } from "@/lib/server/withdrawal";
import { getT } from "@/lib/i18n/server";

/**
 * Fonction de rétractation en ligne (Code de droit économique, art. VI.61/2) : le consommateur
 * déclare sa rétractation (nom, contrat, e-mail) puis la confirme. Pas de connexion exigée : un
 * joueur reconnu par son cookie est traité automatiquement, les autres demandes sont traitées à la main.
 */
export async function POST(req: Request) {
  return handle(async () => {
    const { t, L } = await getT();
    const ip = await clientIp();
    if (!(await rateLimitShared(`withdraw:${ip}`, 10, 60 * 60_000))) return fail("rate", t("Too many requests, try again later or email us.", "Trop de demandes : réessayez plus tard ou écrivez-nous."), 429);
    const b = await body(req);
    const name = String(b.name ?? "").trim().replace(/\s+/g, " ");
    const email = String(b.email ?? "").trim().toLowerCase();
    const contract = String(b.contract ?? "").trim().replace(/\s+/g, " ");
    if (name.length < 2 || name.length > 120) return fail("name", t("Enter your name.", "Indiquez votre nom."));
    if (!EMAIL_RE.test(email)) return fail("email", t("Enter a valid email address.", "Saisissez une adresse e-mail valide."));
    if (contract.length < 3 || contract.length > 300) return fail("contract", t("Say which contract you are withdrawing from.", "Indiquez le contrat dont vous vous rétractez."));
    if (b.confirm !== true) return fail("confirm", t("Please confirm your withdrawal.", "Confirmez votre rétractation."));
    const r = await recordWithdrawal({ playerId: await readPlayerId(), name, email, contract, fr: L === "fr" });
    return json({ ok: true, ...r });
  });
}
