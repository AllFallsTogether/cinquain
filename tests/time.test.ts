import { describe, expect, it } from "vitest";
import { editionDate, editionStart, editionEnd, rankedWindowOpen, isValidDate, addDays, editionNumber } from "@/lib/time";

describe("horloge d'édition par défaut (Europe/Brussels)", () => {
  it("change à minuit heure de Bruxelles, pas à minuit UTC", () => {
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

describe("heure locale du joueur (audience mondiale)", () => {
  it("l'édition change à minuit dans le fuseau du joueur", async () => {
    const { editionDate, editionStart, msUntilNextEdition } = await import("@/lib/time");
    const t = new Date("2027-01-10T23:30:00Z");
    expect(editionDate(t, "Europe/Paris")).toBe("2027-01-11");
    expect(editionDate(t, "America/New_York")).toBe("2027-01-10");
    expect(editionDate(t, "Asia/Tokyo")).toBe("2027-01-11");
    expect(editionStart("2027-01-11", "America/New_York").toISOString()).toBe("2027-01-11T05:00:00.000Z");
    expect(msUntilNextEdition(t, "America/New_York")).toBe(5.5 * 3600e3);
  });
  it("aucune date au-delà de UTC+14, quel que soit le fuseau annoncé", async () => {
    const { worldDates, rankedWindowOpen } = await import("@/lib/time");
    const t = new Date("2027-01-10T09:00:00Z");
    expect(worldDates(t)).toEqual({ earliest: "2027-01-09", latest: "2027-01-10" });
    expect(rankedWindowOpen("2027-01-10", null, new Date("2027-01-10T10:30:00Z"), "Pacific/Kiritimati")).toBe(false); // UTC+14 : déjà le 11
    expect(rankedWindowOpen("2027-01-11", null, new Date("2027-01-10T10:30:00Z"), "Pacific/Kiritimati")).toBe(true);
    expect(rankedWindowOpen("2027-01-12", null, new Date("2027-01-10T10:30:00Z"), "Pacific/Kiritimati")).toBe(false);
    expect(rankedWindowOpen("2027-01-10", null, new Date("2027-01-10T10:30:00Z"), "America/New_York")).toBe(true);
    expect(rankedWindowOpen("2027-01-11", null, new Date("2027-01-10T10:30:00Z"), "America/New_York")).toBe(false);
  });
  it("délai de grâce de 3 h après minuit local", async () => {
    const { rankedWindowOpen } = await import("@/lib/time");
    const started = new Date("2027-01-11T04:50:00Z"); // 23:50 à New York le 10
    expect(rankedWindowOpen("2027-01-10", started, new Date("2027-01-11T07:30:00Z"), "America/New_York")).toBe(true);
    expect(rankedWindowOpen("2027-01-10", started, new Date("2027-01-11T08:30:00Z"), "America/New_York")).toBe(false);
  });
  it("fuseaux valides seulement", async () => {
    const { validTz } = await import("@/lib/time");
    expect(validTz("Europe/Paris")).toBe(true);
    expect(validTz("America/Argentina/Buenos_Aires")).toBe(true);
    expect(validTz("Mars/Olympus")).toBe(false);
    expect(validTz("Europe/Paris; path=/")).toBe(false);
    expect(validTz(42)).toBe(false);
  });
});
