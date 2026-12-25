import { body, fail, handle, json } from "@/lib/server/http";
import { ensurePlayerId, readPlayerId, clientIp } from "@/lib/server/player";
import { comparison, playerStats } from "@/lib/server/stats";
import { rateLimit } from "@/lib/server/ratelimit";
import { isPremium } from "@/lib/server/premium";
import { getT } from "@/lib/i18n/server";
import { q } from "@/lib/server/db";
import { avatarAllowed, BADGES, normalizeAvatar } from "@/lib/progression";
import { isGameId } from "@/lib/games";

const NICK_RE = /^[\p{L}\p{N}][\p{L}\p{N} _.\-']{1,18}[\p{L}\p{N}]$/u;
const BANNED = ["admin", "cinquain", "moderat", "modérat", "connard", "salope", "pute", "nazi", "hitler", "fuck", "shit", "bitch", "cunt", "nigg", "bite", "encul"];
const COUNTRY_RE = /^[A-Z]{2}$/;

export async function GET() {
  return handle(async () => {
    const { L } = await getT();
    const pid = await readPlayerId();
    const stats = await playerStats(pid, L);
    const premium = !!stats?.premium;
    return json({ stats, code: pid, comparison: premium && pid ? await comparison(pid, L) : null });
  });
}

export async function POST(req: Request) {
  return handle(async () => {
    const { t } = await getT();
    if (!rateLimit(`profile:${await clientIp()}`, 20, 60_000)) return fail("rate", t("Too many attempts.", "Trop de tentatives."), 429);
    const b = await body(req);
    const pid = await ensurePlayerId();
    const premium = await isPremium(pid);
    const [me] = await q<{ banned: boolean }>("select banned from players where id=$1", [pid]);
    if (me?.banned && ("nickname" in b || "bio" in b || "avatar" in b)) return fail("banned", t("Your public profile has been suspended after a report. Write to us to contest this decision.", "Votre profil public a été suspendu à la suite d'un signalement. Écrivez-nous pour contester cette décision."), 403);
    const sets: string[] = [], vals: unknown[] = [pid];
    const set = (col: string, v: unknown, cast = "") => { vals.push(v); sets.push(`${col} = $${vals.length}${cast}`); };

    if ("nickname" in b) {
      const nick = typeof b.nickname === "string" ? b.nickname.trim().replace(/\s+/g, " ") : "";
      if (nick === "") set("nickname", null);
      else {
        if (!NICK_RE.test(nick)) return fail("nick", t("3 to 20 characters: letters, numbers, spaces, dashes.", "3 à 20 caractères : lettres, chiffres, espaces, tirets."));
        if (BANNED.some((x) => nick.toLowerCase().includes(x))) return fail("nick", t("This name isn't available.", "Ce pseudo n'est pas disponible."));
        const taken = await q("select 1 from players where lower(nickname)=lower($1) and id<>$2", [nick, pid]);
        if (taken.length) return fail("taken", t("This name is already taken.", "Ce pseudo est déjà pris."), 409);
        set("nickname", nick);
      }
    }
    if ("avatar" in b) {
      const a = normalizeAvatar(b.avatar);
      const st = await playerStats(pid, (await getT()).L);
      const badges = (st?.badges ?? []).filter((x) => x.unlocked).map((x) => x.id);
      if (!avatarAllowed(a, premium, badges)) return fail("premium", t("These options are part of Premium.", "Ces options font partie de Premium."), 402);
      set("avatar", JSON.stringify(a), "::jsonb");
    }
    if ("bio" in b) {
      const bio = typeof b.bio === "string" ? b.bio.trim().slice(0, 160) : "";
      if (bio && !premium) return fail("premium", t("A bio is part of Premium.", "La bio fait partie de Premium."), 402);
      if (BANNED.some((x) => bio.toLowerCase().includes(x))) return fail("bio", t("Please rephrase your bio.", "Reformulez votre bio."));
      set("bio", bio || null);
    }
    if ("country" in b) set("country", typeof b.country === "string" && COUNTRY_RE.test(b.country) ? b.country : null);
    if ("favGame" in b) set("fav_game", isGameId(b.favGame) ? b.favGame : null);
    if ("showcase" in b) {
      const ids = Array.isArray(b.showcase) ? b.showcase.filter((x): x is string => typeof x === "string" && BADGES.some((d) => d.id === x)).slice(0, 3) : [];
      set("showcase", JSON.stringify(ids), "::jsonb");
    }
    if (!sets.length) return fail("bad", "Nothing to update.");
    await q(`update players set ${sets.join(", ")} where id=$1`, vals);
    return json({ ok: true });
  });
}
