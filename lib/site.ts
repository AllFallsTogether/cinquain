export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Cinquain";
export const SITE_TAGLINE = { en: "Five original games a day. The same for everyone.", fr: "Cinq jeux originaux par jour. Les mêmes pour tout le monde." };
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@cinquain.app";
export const PREMIUM_PRICE = { en: "€2.99 / month", fr: "2,99 € / mois" };
/** Archives gratuites : les N dernières éditions ; au-delà, Premium. */
export const FREE_ARCHIVE_DAYS = 7;
