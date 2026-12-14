import { describe, expect, it } from "vitest";
import { GAMES, GAME_ORDER, repeatWindow, FAMILIES, FAMILY_ORDER, familyOf } from "@/lib/games";
import { bonusFor, lineupFor } from "@/lib/games/lineup";
import { createRng } from "@/lib/rng";
import { addDays } from "@/lib/time";
import { cents, pitchAccuracy } from "@/lib/games/diapason";
import { lcs } from "@/lib/games/echo";
import { yearAccuracy } from "@/lib/games/millesime";
import { bucketOf, dimension } from "@/lib/games/duel";
import { globeAccuracy } from "@/lib/games/globe";
import { normalizeAvatar, avatarAllowed, DEFAULT_AVATAR } from "@/lib/progression";

const ctx = (date: string, game: string, used = new Set<string>()) => ({ date, rng: createRng(`test|${date}|${game}`), recentlyUsed: used, extraBank: [] });

describe("rotation des jeux", () => {
  it("un jeu par famille, jamais le même deux jours de suite, chaque jeu revient", () => {
    let d = "2026-12-01", prev: string[] = [];
    const seen = new Map<string, number>();
    for (let i = 0; i < 400; i++, d = addDays(d, 1)) {
      const order = lineupFor("secret-a", d);
      expect(order.map(familyOf)).toEqual(FAMILY_ORDER);
      for (const g of order) { expect(prev).not.toContain(g); seen.set(g, (seen.get(g) ?? 0) + 1); }
      // bonus : 3 jeux absents du jour, de familles différentes
      const bonus = bonusFor("secret-a", d, order);
      expect(bonus).toHaveLength(3);
      expect(bonus.some((g) => order.includes(g))).toBe(false);
      expect(new Set(bonus.map(familyOf)).size).toBe(3);
      prev = order;
    }
    for (const g of GAME_ORDER) expect(seen.get(g) ?? 0, g).toBeGreaterThan(100);
  });
  it("dépend du secret (composition imprévisible d'un déploiement à l'autre)", () => {
    const a = Array.from({ length: 30 }, (_, i) => lineupFor("s1", addDays("2027-01-01", i)).join()).join("|");
    const b = Array.from({ length: 30 }, (_, i) => lineupFor("s2", addDays("2027-01-01", i)).join()).join("|");
    expect(a).not.toBe(b);
  });
  it("les familles couvrent les onze jeux", () => {
    expect(FAMILY_ORDER.flatMap((f) => FAMILIES[f]).sort()).toEqual([...GAME_ORDER].sort());
    expect(GAME_ORDER).toHaveLength(11);
  });
});

describe("deux ans d'éditions simulées comme en production", () => {
  it("contenus valides et aucune répétition dans la fenêtre, banques partagées comprises", () => {
    const days: Record<string, string[]>[] = [];
    let d = "2027-01-01", repeats = 0; const byGame: Record<string, number> = {};
    for (let i = 0; i < 730; i++, d = addDays(d, 1)) {
      const used: Record<string, string[]> = {};
      for (const id of lineupFor("sim", d)) {
        const win = repeatWindow(id);
        const recent = new Set(win ? days.slice(-win).flatMap((x) => Object.values(x).flat()) : []);
        const full = GAMES[id].generate(ctx(d, id, recent));
        expect(GAMES[id].verify(full), `${id} ${d}`).toEqual([]);
        used[id] = GAMES[id].usedItems(full);
        // Temps : Frise et Millésime partagent leurs événements ; les autres jeux n'évitent que leurs propres contenus
        const shared = (s: string) => s.replace(/^(frise|millesime):/, "temps:");
        const recentKeys = new Set([...recent].map(shared));
        if (id !== "boussole") for (const u of used[id]) if (recentKeys.has(shared(u))) { repeats++; byGame[id] = (byGame[id] ?? 0) + 1; }
      }
      days.push(used);
    }
    // Duel puise dans un sous-ensemble (grandeurs comparables) : reprises tolérées mais rares (< 5 %)
    const duelItems = days.reduce((n, x) => n + (x.duel?.length ?? 0), 0);
    expect((byGame.duel ?? 0) / duelItems).toBeLessThan(0.05);
    delete byGame.duel;
    expect(byGame).toEqual({});
  });
});

describe("nouveaux jeux : aucune réponse publique", () => {
  const d = "2027-04-09";
  it("Globe, Diapason, Millésime, Duel, Mosaïque, Écho", () => {
    const g = GAMES.globe.generate(ctx(d, "globe")); const pg = JSON.stringify(GAMES.globe.toPublic(g, "en"));
    expect(pg).not.toContain("lat"); expect(pg).not.toContain("lon");
    const di = GAMES.diapason.generate(ctx(d, "diapason")); const pd = JSON.stringify(GAMES.diapason.toPublic(di));
    expect(pd).not.toContain("hz"); for (const r of di.rounds) expect(pd).not.toContain(String(r.hz));
    const m = GAMES.millesime.generate(ctx(d, "millesime")); const pm = JSON.stringify(GAMES.millesime.toPublic(m, "en"));
    expect(pm).not.toContain("year"); expect(pm).not.toContain("context");
    const du = GAMES.duel.generate(ctx(d, "duel")); const pdu = JSON.stringify(GAMES.duel.toPublic(du, "en"));
    expect(pdu).not.toContain("answer"); expect(pdu).not.toContain("bigger"); expect(pdu).not.toContain("ratio");
    const mo = GAMES.mosaique.generate(ctx(d, "mosaique")); expect(JSON.stringify(GAMES.mosaique.toPublic(mo))).not.toContain("cells");
    const e = GAMES.echo.generate(ctx(d, "echo")); expect(JSON.stringify(GAMES.echo.toPublic(e))).not.toContain('"seq"');
  });
});

describe("notation des nouveaux jeux", () => {
  it("Diapason : en cents", () => {
    expect(cents(440, 880)).toBeCloseTo(1200, 5);
    expect(pitchAccuracy(10)).toBe(1); expect(pitchAccuracy(400)).toBe(0);
    const f = GAMES.diapason.generate(ctx("2027-02-02", "diapason"));
    expect(GAMES.diapason.evaluate(f, 0, f.rounds[0].hz, []).acc).toBe(1);
    expect(GAMES.diapason.parseAnswer(f, 0, 5000)).toBeNull();
  });
  it("Écho : une note oubliée ne ruine pas tout", () => {
    expect(lcs([1, 2, 3, 4], [1, 3, 4])).toBe(3);
    const f = GAMES.echo.generate(ctx("2027-02-02", "echo"));
    const seq = f.rounds[0].seq;
    expect(GAMES.echo.evaluate(f, 0, seq, []).acc).toBe(1);
    expect(GAMES.echo.evaluate(f, 0, seq.slice(1), []).acc).toBeGreaterThan(0.5);
    expect(GAMES.echo.parseAnswer(f, 0, [9])).toBeNull();
  });
  it("Mosaïque : une case fausse annule une case juste", () => {
    const f = GAMES.mosaique.generate(ctx("2027-02-02", "mosaique"));
    const cells = f.rounds[0].cells;
    expect(GAMES.mosaique.evaluate(f, 0, cells, []).acc).toBe(1);
    const all = Array.from({ length: 16 }, (_, i) => i);
    expect(GAMES.mosaique.evaluate(f, 0, all, []).acc).toBe(0); // tout cocher ne paie pas
  });
  it("Millésime : tolérance selon l'époque", () => {
    expect(yearAccuracy(1969, { year: 1969 })).toBe(1);
    expect(yearAccuracy(1970, { year: 1969 })).toBe(1);
    expect(yearAccuracy(2030, { year: 1969 })).toBe(0);
    expect(yearAccuracy(-2900, { year: -3000, approx: true })).toBe(1);
  });
  it("Duel : se tromper de sens = 0, bon sens et bon écart = 1", () => {
    const f = GAMES.duel.generate(ctx("2027-02-02", "duel"));
    const r = f.rounds[0];
    expect(dimension(r.a)!.dim).toBe(dimension(r.b)!.dim);
    expect(GAMES.duel.evaluate(f, 0, { pick: r.bigger, bucket: bucketOf(r.ratio) }, []).acc).toBe(1);
    expect(GAMES.duel.evaluate(f, 0, { pick: (1 - r.bigger) as 0 | 1, bucket: bucketOf(r.ratio) }, []).acc).toBe(0);
    expect(bucketOf(1.5)).toBe(0); expect(bucketOf(3)).toBe(1); expect(bucketOf(10)).toBe(2); expect(bucketOf(100)).toBe(3);
  });
  it("Globe : plein sous 75 km, nul au-delà de 2 000 km", () => {
    expect(globeAccuracy(50)).toBe(1); expect(globeAccuracy(2000)).toBe(0);
    const f = GAMES.globe.generate(ctx("2027-02-02", "globe"));
    const c = f.rounds[0];
    expect(GAMES.globe.evaluate(f, 0, { lat: c.lat, lon: c.lon }, []).acc).toBe(1);
    expect(GAMES.globe.parseAnswer(f, 0, { lat: 120, lon: 0 })).toBeNull();
  });
});

describe("avatars", () => {
  it("profils anciens : le symbole est conservé ; nouveaux : personnage", () => {
    expect(normalizeAvatar({ color: "#1f8a5b", glyph: "★" }).kind).toBe("glyph");
    expect(normalizeAvatar({}).kind).toBe("face");
  });
  it("droits : bannière gagnée par badge, options Premium", () => {
    const gold = normalizeAvatar({ ...DEFAULT_AVATAR, banner: "gold" });
    expect(avatarAllowed(gold, false, [])).toBe(false);
    expect(avatarAllowed(gold, true, [])).toBe(false); // Premium ne suffit pas : il faut le badge
    expect(avatarAllowed(gold, false, ["masterpiece"])).toBe(true);
    const fancy = normalizeAvatar({ ...DEFAULT_AVATAR, face: { ...DEFAULT_AVATAR.face, hair: 8 } });
    expect(avatarAllowed(fancy, false)).toBe(false); expect(avatarAllowed(fancy, true)).toBe(true);
    const skin = normalizeAvatar({ ...DEFAULT_AVATAR, face: { ...DEFAULT_AVATAR.face, skin: 5 } });
    expect(avatarAllowed(skin, false)).toBe(true); // toutes les carnations sont gratuites
  });
});

describe("Postgres (production)", () => {
  it("les paramètres JSON sont analysés par Postgres, pas stockés comme chaînes", async () => {
    const { pgJson } = await import("@/lib/sql");
    expect(pgJson("insert into days (date, number, payload) values ($1::date, $2, $3::jsonb)")).toBe("insert into days (date, number, payload) values ($1::date, $2, $3::text::jsonb)");
    expect(pgJson("set answers = plays.answers || $9::jsonb, x = $10::jsonb")).toBe("set answers = plays.answers || $9::text::jsonb, x = $10::text::jsonb");
    expect(pgJson("select '{}'::jsonb, $1::date")).toBe("select '{}'::jsonb, $1::date");
  });
});
