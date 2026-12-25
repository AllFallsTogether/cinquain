/**
 * Mode « application Android » (Trusted Web Activity publiée sur Google Play).
 *
 * Règle de Google Play : une appli distribuée sur le Play Store qui vend du contenu numérique
 * (Premium) doit passer par Google Play Billing, et ne doit pas renvoyer vers un autre moyen de paiement.
 * Tant que Play Billing n'est pas branché (voir docs/16), l'appli :
 *  - n'affiche aucun bouton d'achat ni lien vers le paiement Stripe ;
 *  - laisse les abonnés existants (abonnement pris sur le web) profiter de Premium une fois connectés ;
 *  - n'affiche pas de publicité, sauf si NEXT_PUBLIC_ADS_IN_APP=1 (à déclarer alors dans la Play Console).
 */
export const APP_COOKIE = "cq_app";
export type AppPlatform = "web" | "android";
export const ADS_IN_APP = process.env.NEXT_PUBLIC_ADS_IN_APP === "1";
