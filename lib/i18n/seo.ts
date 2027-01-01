import "server-only";
import { getLocale } from "./server";

/**
 * Canonique et versions linguistiques d'une page. L'anglais est servi à l'adresse nue
 * (c'est ce que voit un robot sans cookie), le français à `?lang=fr`, le néerlandais à `?lang=nl` :
 * chaque langue a sa propre URL indexable, et chaque version déclare les autres (hreflang).
 */
export async function alts(path: string) {
  const L = await getLocale();
  const fr = `${path}?lang=fr`, nl = `${path}?lang=nl`;
  return { canonical: L === "fr" ? fr : L === "nl" ? nl : path, languages: { en: path, fr, nl, "x-default": path } };
}
