import { describe, expect, it } from "vitest";
import { editionDate, editionStart, editionEnd, rankedWindowOpen, isValidDate, addDays, editionNumber } from "@/lib/time";

describe("horloge d'édition (Europe/Paris)", () => {
  it("change à minuit heure de Paris, pas à minuit UTC", () => {
    expect(editionDate(new Date("2027-01-10T22:59:59Z"))).toBe("2027-01-10");
    expect(editionDate(new Date("2027-01-10T23:00:00Z"))).toBe("2027-01-11"); // hiver UTC+1
    expect(editionDate(new Date("2027-07-10T21:59:59Z"))).toBe("2027-07-10");
    expect(editionDate(new Date("2027-07-10T22:00:00Z"))).toBe("2027-07-11"); // été UTC+2
  });
  it("même édition pour un joueur à Tokyo et à Montréal au même instant", () => {
    const instant = new Date("2027-02-01T12:00:00Z");
    expect(editionDate(instant)).toBe("2027-02-01");
  });
  it("gère les changements d'heure", () => {
    expect(editionStart("2027-03-28").toISOString()).toBe("2027-03-27T23:00:00.000Z");
    expect(editionEnd("2027-03-28").toISOString()).toBe("2027-03-28T22:00:00.000Z"); // journée de 23 h
    expect(editionEnd("2027-10-31").getTime() - editionStart("2027-10-31").getTime()).toBe(25 * 3600e3);
  });
  it("fenêtre classée : délai de grâce de 3 h pour une partie commencée la veille", () => {
    const started = new Date("2027-01-10T22:50:00Z"); // 23:50 à Paris
    expect(rankedWindowOpen("2027-01-10", started, new Date("2027-01-11T00:30:00Z"))).toBe(true);
    expect(rankedWindowOpen("2027-01-10", started, new Date("2027-01-11T02:30:00Z"))).toBe(false);
    expect(rankedWindowOpen("2027-01-10", null, new Date("2027-01-11T00:30:00Z"))).toBe(false);
    expect(rankedWindowOpen("2027-01-12", null, new Date("2027-01-11T00:30:00Z"))).toBe(false);
  });
  it("valide les dates", () => {
    expect(isValidDate("2027-02-29")).toBe(false);
    expect(isValidDate("2028-02-29")).toBe(true);
    expect(isValidDate("2027-1-1")).toBe(false);
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(editionNumber("2026-12-01")).toBe(1);
  });
});
