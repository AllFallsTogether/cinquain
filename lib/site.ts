export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const SITE_NAME = "Cinquain";
export const SITE_TAGLINE = { en: "Five original games a day. The same for everyone.", fr: "Cinq jeux originaux par jour. Les mêmes pour tout le monde.", nl: "Vijf originele spellen per dag. Dezelfde voor iedereen." };
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@cinquain.app";
export const PREMIUM_PRICE = { en: "€2.99 / month", fr: "2,99 € / mois", nl: "€ 2,99 / maand" };
/** Archives gratuites : les N dernières éditions ; au-delà, Premium. */
export const FREE_ARCHIVE_DAYS = 7;

/**
 * Informations légales de l'éditeur (entreprise belge), lues dans les variables d'environnement
 * (voir .env.example et docs/12). Tant qu'une valeur manque, la page l'indique
 * clairement par « [à compléter] » : ne mettez pas le site en ligne publiquement avant.
 * Base : Code de droit économique, art. III.17 (numéro d'entreprise), VI.45 et XII.6 (informations
 * à fournir en ligne : identité, adresse géographique, e-mail, numéro d'entreprise, TVA).
 */
const env = (k: string) => (process.env[k] || "").trim();
export const LEGAL = {
  publisher: env("NEXT_PUBLIC_PUBLISHER"),            // ex. « Camille Martin » (personne physique) ou « Studio X SRL »
  status: env("NEXT_PUBLIC_PUBLISHER_STATUS"),        // ex. « Indépendant (personne physique) » ou « SRL, siège social à … »
  address: env("NEXT_PUBLIC_PUBLISHER_ADDRESS"),      // adresse géographique (pas une simple boîte postale)
  /** Numéro d'entreprise BCE, 10 chiffres : « 0123.456.789 ». */
  enterprise: env("NEXT_PUBLIC_PUBLISHER_BCE"),
  rpm: env("NEXT_PUBLIC_PUBLISHER_RPM"),              // société : « RPM Bruxelles, division francophone »
  vat: env("NEXT_PUBLIC_PUBLISHER_VAT"),              // « BE0123456789 » ; vide = régime de franchise des petites entreprises
  phone: env("NEXT_PUBLIC_PUBLISHER_PHONE"),
  host: env("NEXT_PUBLIC_HOST_INFO") || "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA — vercel.com",
  /** Règlement extrajudiciaire des litiges de consommation (Code de droit économique, livre XVI). */
  mediator: env("NEXT_PUBLIC_MEDIATOR_NAME") || "Service de médiation pour le consommateur",
  mediatorUrl: env("NEXT_PUBLIC_MEDIATOR_URL") || "https://mediationconsommateur.be",
  /**
   * Âge à partir duquel une personne peut créer un compte sans accord parental : 13 ans en Belgique
   * (art. 7 de la loi du 30 juillet 2018). Un pays plus exigeant s'applique à ses résidents (CGU, art. 2).
   */
  minAge: 13,
  /** Version des CGU/CGV, enregistrée avec l'acceptation. */
  termsVersion: "2027-01-01",
};
export const legalComplete = () => !!(LEGAL.publisher && LEGAL.address && LEGAL.enterprise);
