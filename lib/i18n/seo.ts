import "server-only";
import { getLocale } from "./server";

/**
 * Canonique et versions linguistiques d'une page. L'anglais est servi à l'adresse nue
 * (c'est ce que voit un robot sans cookie), le français à `?lang=fr` : chaque langue a
 * sa propre URL indexable, et chaque version déclare l'autre (hreflang).
 */
export async function alts(path: string) {
  const L = await getLocale();
  const fr = `${path}?lang=fr`;
  return { canonical: L === "fr" ? fr : path, languages: { en: path, fr, "x-default": path } };
}
