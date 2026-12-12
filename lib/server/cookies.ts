import "server-only";
import { headers } from "next/headers";

/**
 * Un cookie « Secure » n'est accepté que sur HTTPS (Safari le refuse même sur http://localhost,
 * et tous les navigateurs le refusent sur une IP du réseau local). On ne pose donc l'attribut
 * que si la requête est réellement servie en HTTPS (directement ou derrière un proxy).
 */
export async function isHttps(): Promise<boolean> {
  const h = await headers();
  const proto = h.get("x-forwarded-proto")?.split(",")[0]?.trim();
  // sans proxy, le serveur Node répond lui-même en HTTP
  return proto === "https";
}

export async function cookieOptions(maxAgeSeconds: number, sameSite: "lax" | "strict" = "lax") {
  return { httpOnly: true, sameSite, secure: await isHttps(), path: "/", maxAge: maxAgeSeconds } as const;
}
