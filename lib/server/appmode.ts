import { cookies } from "next/headers";
import { APP_COOKIE, type AppPlatform } from "@/lib/app-mode";

/** Plateforme de la visite : « android » dans l'appli Google Play, « web » sinon. */
export async function appPlatform(): Promise<AppPlatform> {
  return (await cookies()).get(APP_COOKIE)?.value === "android" ? "android" : "web";
}
