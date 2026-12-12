import { describe, expect, it } from "vitest";
import { GAMES, GAME_ORDER, repeatWindow } from "@/lib/games";
import { createRng } from "@/lib/rng";
import { addDays } from "@/lib/time";
import { greatCircleBearing, rhumbBearing, distanceKm, angleDiff } from "@/lib/games/geo";
import { deltaE, fromHex, toHex, colorAccuracy } from "@/lib/games/color";
import { cityName } from "@/lib/games/boussole";
import { quantityText } from "@/lib/games/echelle";

const ctx = (date: string, game: string, used = new Set<string>()) => ({ date, rng: createRng(`test|${date}|${game}`), recentlyUsed: used, extraBank: [] });

describe("générateurs", () => {
  it("sont déterministes", () => {
    for (const id of GAME_ORDER) {
      const a = GAMES[id].generate(ctx("2027-03-14", id));
      const b = GAMES[id].generate(ctx("2027-03-14", id));
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });
  it("produisent 730 jours valides, sans avertissement éditorial", () => {
    const history: Record<string, string[][]> = {};
    let d = "2027-01-01";
    let repeats = 0;
    for (let i = 0; i < 730; i++, d = addDays(d, 1)) {
      for (const id of GAME_ORDER) {
        const h = (history[id] ??= []);
        const win = repeatWindow(id);
        const used = new Set(win ? h.slice(-win).flat() : []); // fenêtre glissante, comme en production
        const full = GAMES[id].generate(ctx(d, id, used));
        expect(GAMES[id].verify(full), `${id} ${d}`).toEqual([]);
        const items = GAMES[id].usedItems(full);
        for (const u of items) if (used.has(u)) repeats++;
        h.push(items);
      }
    }
    expect(repeats).toBe(0);
  });
  it("n'exposent aucune réponse dans la version publique", () => {
    const d = "2027-05-02";
    const pr = GAMES.prisme.generate(ctx(d, "prisme"));
    const pp = JSON.stringify(GAMES.prisme.toPublic(pr, "en"));
    for (const r of pr.rounds) expect(pp.toLowerCase()).not.toContain(r.hex.toLowerCase());
    expect(pp).not.toContain("#");
    const e = GAMES.echelle.generate(ctx(d, "echelle"));
    const pe = JSON.stringify(GAMES.echelle.toPublic(e));
    expect(pe).not.toContain("answer"); expect(pe).not.toContain("context");
    const n = GAMES.nuee.generate(ctx(d, "nuee"));
    const pn = JSON.stringify(GAMES.nuee.toPublic(n));
    expect(pn).not.toContain("\"dots\""); expect(pn).not.toContain("answer");
    const f = GAMES.frise.generate(ctx(d, "frise"));
    expect(JSON.stringify(GAMES.frise.toPublic(f))).not.toContain("year");
    const bo = GAMES.boussole.generate(ctx(d, "boussole"));
    const pb = JSON.stringify(GAMES.boussole.toPublic(bo));
    expect(pb).not.toContain("bearing"); expect(pb).not.toContain("lat");
  });
});

describe("géodésie", () => {
  it("Paris → Tokyo part vers le nord-est, pas vers l'est", () => {
    const b = greatCircleBearing(48.857, 2.352, 35.676, 139.65);
    expect(b).toBeGreaterThan(25); expect(b).toBeLessThan(40);
    expect(rhumbBearing(48.857, 2.352, 35.676, 139.65)).toBeGreaterThan(90);
    expect(Math.round(distanceKm(48.857, 2.352, 35.676, 139.65))).toBeGreaterThan(9600);
    expect(Math.round(distanceKm(48.857, 2.352, 35.676, 139.65))).toBeLessThan(9800);
  });
  it("angleDiff gère le passage par le nord", () => {
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(0, 180)).toBe(180);
  });
});

describe("notation", () => {
  it("Boussole : parfait, proche et opposé", () => {
    const f = GAMES.boussole.generate(ctx("2027-01-05", "boussole"));
    const t = f.rounds[0].bearing;
    expect(GAMES.boussole.evaluate(f, 0, t, []).acc).toBe(1);
    expect(GAMES.boussole.evaluate(f, 0, (t + 20) % 360, []).acc).toBeCloseTo(1 - 18 / 88, 5);
    expect(GAMES.boussole.evaluate(f, 0, (t + 180) % 360, []).acc).toBe(0);
  });
  it("Frise : ordre parfait = 1, inverse = 0", () => {
    const f = GAMES.frise.generate(ctx("2027-01-05", "frise"));
    const sorted = [...f.events].sort((a: any, b: any) => a.year - b.year).map((e: any) => e.id);
    expect(GAMES.frise.evaluate(f, 0, sorted, []).acc).toBe(1);
    expect(GAMES.frise.evaluate(f, 0, [...sorted].reverse(), []).acc).toBe(0);
    expect(GAMES.frise.parseAnswer(f, 0, [...sorted.slice(0, 4), sorted[0]])).toBeNull();
  });
  it("Nuée et Échelle : symétrie logarithmique", () => {
    const n = GAMES.nuee.generate(ctx("2027-01-05", "nuee"));
    const a = n.rounds[0].answer;
    expect(GAMES.nuee.evaluate(n, 0, a, []).acc).toBe(1);
    expect(GAMES.nuee.evaluate(n, 0, a * 3, []).acc).toBe(0);
    const e = GAMES.echelle.generate(ctx("2027-01-05", "echelle"));
    const v = e.rounds[1].answer;
    expect(GAMES.echelle.evaluate(e, 1, v * 2, []).acc).toBeCloseTo(GAMES.echelle.evaluate(e, 1, v / 2, []).acc, 6);
  });
  it("Prisme : couleur exacte = 100, couleur au hasard ≈ faible", () => {
    const f = GAMES.prisme.generate(ctx("2027-01-08", "prisme"));
    expect(f.rounds).toHaveLength(3);
    expect(GAMES.prisme.evaluate(f, 0, f.rounds[0].hex, []).acc).toBe(1);
    expect(GAMES.prisme.parseAnswer(f, 0, "not-a-colour")).toBeNull();
    let sum = 0, n = 0;
    const rng = createRng("random-guess");
    for (let i = 0; i < 200; i++) {
      const g = GAMES.prisme.generate(ctx(addDays("2027-01-01", i), "prisme"));
      const guess = toHex([Math.floor(rng.next() * 256), Math.floor(rng.next() * 256), Math.floor(rng.next() * 256)] as any);
      sum += GAMES.prisme.evaluate(g, i % 3, guess, []).acc; n++;
    }
    expect(sum / n).toBeLessThan(0.3);
  });

});

describe("Échelle : pas de fuite par les bornes", () => {
  it("viser le milieu du curseur ne rapporte presque rien en moyenne", () => {
    let sum = 0, n = 0;
    for (let i = 0; i < 300; i++) {
      const d = addDays("2027-01-01", i);
      const f = GAMES.echelle.generate(ctx(d, "echelle"));
      f.rounds.forEach((r: any, k: number) => {
        const mid = Math.sqrt(r.min * r.max);
        sum += GAMES.echelle.evaluate(f, k, mid, []).acc; n++;
        expect(Math.log10(r.answer / r.min)).toBeGreaterThan(0.45);
        expect(Math.log10(r.max / r.answer)).toBeGreaterThan(0.45);
      });
    }
    expect(sum / n).toBeLessThan(0.35);
  });
});

describe("couleur", () => {
  it("CIEDE2000 : valeurs de référence et symétrie", () => {
    expect(deltaE(fromHex("#ff0000") as any, fromHex("#ff0000") as any)).toBe(0);
    const a = fromHex("#336699") as any, b = fromHex("#3a6ea0") as any;
    expect(deltaE(a, b)).toBeCloseTo(deltaE(b, a), 6);
    expect(deltaE(fromHex("#000000") as any, fromHex("#ffffff") as any)).toBeGreaterThan(90);
    expect(colorAccuracy(1.5)).toBe(1);
    expect(colorAccuracy(40)).toBeLessThan(0.2);
  });
});

describe("langue", () => {
  it("les contenus sont traduits en anglais", () => {
    const e = GAMES.echelle.generate(ctx("2027-02-02", "echelle"));
    const pe = GAMES.echelle.toPublic(e, "en") as any, pf = GAMES.echelle.toPublic(e, "fr") as any;
    expect(pe.rounds[0].question).not.toBe(pf.rounds[0].question);
    expect(quantityText(e.rounds[0] as any, "en").question).toBe(pe.rounds[0].question);
    const b = GAMES.boussole.generate(ctx("2027-02-02", "boussole"));
    expect(cityName(b.rounds[0].to as any, "en").name.length).toBeGreaterThan(0);
    const f = GAMES.frise.generate(ctx("2027-02-02", "frise"));
    const fe = JSON.stringify(GAMES.frise.toPublic(f, "en")), ff = JSON.stringify(GAMES.frise.toPublic(f, "fr"));
    expect(fe).not.toBe(ff);
  });
});
