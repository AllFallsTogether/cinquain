import "server-only";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocale, LOCALE_COOKIE, makeT, registerNl, type Locale } from ".";
import { NL } from "./nl";

// côté serveur, le dictionnaire néerlandais est toujours disponible
registerNl(NL);

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}
export async function getT() {
  const L = await getLocale();
  return { L, t: makeT(L) };
}
