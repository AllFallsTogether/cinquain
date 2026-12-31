/* Cinquain — service worker.
 * Rôle volontairement limité : rendre le site installable (appli Android, écran d'accueil) et afficher
 * une page « hors ligne » propre en cas de coupure. Les pages et l'API ne sont jamais mises en cache :
 * l'édition du jour, les scores et les réponses viennent toujours du serveur (équité, pas de triche).
 * Seuls les fichiers statiques versionnés de Next.js (/_next/static, immuables) sont gardés localement. */
const VERSION = "cq-v1";
// fichiers statiques gardés au plus : les plus anciens (versions précédentes du site) sont retirés
const MAX_STATIC = 120;
const SHELL = ["/offline.html", "/icons/icon-192.png", "/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(caches.open(VERSION).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) e.waitUntil(c.put(req, res.clone()).then(() => trim(c)));
      return res;
    }));
  }
});

// retire les entrées les plus anciennes (ordre d'insertion), sans jamais toucher la page hors ligne
async function trim(cache) {
  const keys = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith("/_next/static/"));
  for (const r of keys.slice(0, Math.max(0, keys.length - MAX_STATIC))) await cache.delete(r);
}
