export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Cinquain";
export const SITE_TAGLINE = { en: "Five original games a day. The same for everyone.", fr: "Cinq jeux originaux par jour. Les mêmes pour tout le monde." };
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@cinquain.app";
export const PREMIUM_PRICE = { en: "€2.99 / month", fr: "2,99 € / mois" };
/** Archives gratuites : les N dernières éditions ; au-delà, Premium. */
export const FREE_ARCHIVE_DAYS = 7;

/**
 * Informations légales de l'éditeur, lues dans les variables d'environnement
 * (voir .env.example et docs/12). Tant qu'une valeur manque, la page l'indique
 * clairement par « [à compléter] » : ne mettez pas le site en ligne publiquement avant.
 */
const env = (k: string) => (process.env[k] || "").trim();
export const LEGAL = {
  publisher: env("NEXT_PUBLIC_PUBLISHER"),            // ex. « Camille Martin, entrepreneur individuel » ou « Studio X SAS »
  status: env("NEXT_PUBLIC_PUBLISHER_STATUS"),        // ex. « Entrepreneur individuel (micro-entreprise) »
  address: env("NEXT_PUBLIC_PUBLISHER_ADDRESS"),
  siret: env("NEXT_PUBLIC_PUBLISHER_SIRET"),
  rcs: env("NEXT_PUBLIC_PUBLISHER_RCS"),              // société : « RCS Paris 123 456 789 », capital
  vat: env("NEXT_PUBLIC_PUBLISHER_VAT"),              // vide = franchise en base de TVA
  director: env("NEXT_PUBLIC_PUBLISHER_DIRECTOR"),
  phone: env("NEXT_PUBLIC_PUBLISHER_PHONE"),
  host: env("NEXT_PUBLIC_HOST_INFO") || "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA — vercel.com",
  mediator: env("NEXT_PUBLIC_MEDIATOR_NAME"),         // médiateur de la consommation (obligatoire en France)
  mediatorUrl: env("NEXT_PUBLIC_MEDIATOR_URL"),
  /** Âge minimum pour créer un compte sans accord parental (art. 45 loi Informatique et Libertés). */
  minAge: 15,
  /** Version des CGU/CGV, enregistrée avec l'acceptation. */
  termsVersion: "2026-12-25",
};
export const legalComplete = () => !!(LEGAL.publisher && LEGAL.address && LEGAL.director && (LEGAL.siret || LEGAL.rcs) && LEGAL.mediator);
