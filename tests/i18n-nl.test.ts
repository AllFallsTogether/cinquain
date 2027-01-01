import { describe, expect, it } from "vitest";
import { makeT, plural, registerNl, toNl, tr } from "../lib/i18n";
import { NL } from "../lib/i18n/nl";

registerNl(NL);
import { GAMES_META, FAMILY_META, TITLES } from "../lib/games/meta";
import { GAME_SEO_NL } from "../lib/games/seo.nl";
import { GAME_ORDER } from "../lib/games/types";

describe("néerlandais", () => {
  it("traduit un texte simple et retombe sur l'anglais sinon", () => {
    expect(tr("nl", "Settings", "Paramètres")).toBe("Instellingen");
    expect(tr("nl", "A sentence nobody translated", "x")).toBe("A sentence nobody translated");
    expect(tr("fr", "Settings", "Paramètres")).toBe("Paramètres");
  });
  it("remplit les modèles à variables", () => {
    expect(toNl("Round 2 of 3")).toBe("Ronde 2 van 3");
    expect(makeT("nl")(`Keep your 12-day streak alive today!`, "")).toBe("Hou vandaag je reeks van 12 dagen in leven!");
    expect(toNl("Best 50 scores of the day.")).toBe("Beste 50 scores van de dag.");
  });
  it("accorde le pluriel", () => {
    expect(plural("nl", 1, "player", "players", "joueur", "joueurs")).toBe("speler");
    expect(plural("nl", 3, "player", "players", "joueur", "joueurs")).toBe("spelers");
  });
  it("garde dans chaque traduction les variables du texte anglais", () => {
    const missing = Object.entries(NL).filter(([en, nl]) => (nl.match(/\{\d\}/g) ?? []).some((v) => !en.includes(v)));
    expect(missing).toEqual([]);
  });
  it("décrit les onze jeux, les familles et les titres", () => {
    for (const g of GAME_ORDER) {
      expect(GAMES_META[g].nl.rules.length).toBe(GAMES_META[g].en.rules.length);
      expect(GAME_SEO_NL[g].tips.length).toBeGreaterThan(0);
    }
    expect(Object.values(FAMILY_META).every((f) => f.nl)).toBe(true);
    expect(TITLES.every((t) => t.nl)).toBe(true);
  });
});
