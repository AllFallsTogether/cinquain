// Vérifie l'appli installable (PWA / Android) dans un vrai Chromium :
//  - manifeste valide et installable (CDP Page.getInstallabilityErrors), service worker actif ;
//  - page hors ligne servie quand le réseau est coupé, et API jamais mise en cache ;
//  - mode application Android (?source=android) : aucun prix, aucun bouton d'achat, aucune pub,
//    paiement refusé côté serveur ; le mode web est rétabli avec ?source=web.
// Usage : BASE=http://localhost:3100 node scripts/e2e/app-mode.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const errors = [];
const ok = (cond, msg) => { console.log((cond ? '✓ ' : '✗ ') + msg); if (!cond) errors.push(msg); };

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, locale: 'fr-FR' });
  const page = await ctx.newPage();

  // 1. web normal : Premium visible
  await page.goto(BASE + '/premium?lang=fr', { waitUntil: 'networkidle' });
  ok(await page.locator('.price').count() > 0, 'web : le prix Premium est affiché');
  ok(await page.getByRole('button', { name: /S'abonner|Essayer Premium/ }).count() > 0, 'web : le bouton d’abonnement est affiché');

  // 2. installabilité + service worker
  const cdp = await ctx.newCDPSession(page);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  ok(inst.installabilityErrors.length === 0, 'manifeste installable (aucune erreur Chrome)' + (inst.installabilityErrors.length ? ' : ' + JSON.stringify(inst.installabilityErrors) : ''));
  const man = await cdp.send('Page.getAppManifest');
  ok(!man.errors.length, 'manifeste sans erreur d’analyse' + (man.errors.length ? ' : ' + JSON.stringify(man.errors) : ''));
  const swReady = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
  ok(swReady, 'service worker actif');
  await page.reload({ waitUntil: 'networkidle' }); // la page est désormais contrôlée par le service worker
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'page contrôlée par le service worker');

  // 3. hors ligne
  await ctx.setOffline(true);
  await page.goto(BASE + '/classement', { waitUntil: 'load' }).catch(() => {});
  ok(/hors ligne/i.test(await page.locator('h1').textContent().catch(() => '')), 'hors ligne : la page « Vous êtes hors ligne » s’affiche');
  const api = await page.evaluate(async () => { try { await fetch('/api/today'); return 'servie'; } catch { return 'échec réseau'; } });
  ok(api === 'échec réseau', 'hors ligne : l’API n’est jamais servie depuis le cache');
  await ctx.setOffline(false);
  const cached = await page.evaluate(async () => { const c = await caches.open('cq-v1'); return (await c.keys()).map((r) => new URL(r.url).pathname); });
  ok(cached.every((p) => p.startsWith('/_next/static/') || ['/offline.html', '/icons/icon-192.png', '/icon.svg'].includes(p)), 'le cache ne contient que des fichiers statiques (' + cached.length + ')');

  // 4. mode application Android
  await page.goto(BASE + '/?source=android&lang=fr', { waitUntil: 'networkidle' });
  const cookie = (await ctx.cookies()).find((c) => c.name === 'cq_app');
  ok(cookie?.value === 'android' && cookie.httpOnly, 'appli : cookie cq_app=android (HttpOnly)');
  ok(await page.locator('header a[href="/premium"]').count() === 0, 'appli : pas de lien Premium dans l’en-tête');
  ok(await page.locator('.ad-slot').count() === 0, 'appli : aucune publicité ni annonce maison');
  await page.goto(BASE + '/premium', { waitUntil: 'networkidle' });
  ok(!/2[,.]99|€\s*\d|\d\s*€/.test((await page.locator('main').innerText()).replace(/0 €|€0/g, '')), 'appli : aucun prix payant sur la page Premium');
  ok(await page.getByRole('button', { name: /S'abonner|Essayer Premium|Subscribe|Try Premium/ }).count() === 0, 'appli : aucun bouton d’achat');
  ok(await page.getByTestId('premium-app-note').count() === 1, 'appli : explication pour les abonnés existants');
  const pay = await page.evaluate(async () => (await fetch('/api/billing/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ consent: true }) })).status);
  ok(pay === 403, 'appli : le paiement web est refusé par le serveur (' + pay + ')');
  const portal = await page.evaluate(async () => (await fetch('/api/billing/portal', { method: 'POST' })).status);
  ok(portal === 403, 'appli : le portail de paiement web est refusé (' + portal + ')');
  await page.goto(BASE + '/supprimer-mon-compte', { waitUntil: 'networkidle' });
  ok(/Supprimer son compte/.test(await page.locator('h1').textContent()), 'page publique de suppression de compte');
  await page.goto(BASE + '/presse', { waitUntil: 'networkidle' });
  ok(!/2[,.]99/.test(await page.locator('main').innerText()), 'appli : aucun prix sur la page Presse');

  // 4 bis. l'appli partage les cookies de Chrome : un onglet ordinaire doit repasser en mode web,
  //        et l'onglet de l'appli doit retrouver le mode appli ensuite
  const tab = await ctx.newPage();
  await tab.goto(BASE + '/premium', { waitUntil: 'networkidle' });
  await tab.waitForFunction(() => /2[,.]99/.test(document.querySelector('main')?.innerText || ''), null, { timeout: 8000 }).catch(() => {});
  ok(/2[,.]99/.test(await tab.locator('main').innerText()), 'onglet Chrome ordinaire après l’appli : mode web rétabli (prix visible)');
  await tab.close();
  await page.goto(BASE + '/premium', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !!document.querySelector('[data-testid="premium-app-note"]'), null, { timeout: 8000 }).catch(() => {});
  ok(await page.getByTestId('premium-app-note').count() === 1, 'onglet de l’appli : mode appli retrouvé');

  // 5. retour au web
  await page.goto(BASE + '/premium?source=web', { waitUntil: 'networkidle' });
  ok(!(await ctx.cookies()).some((c) => c.name === 'cq_app'), 'web : ?source=web efface le mode appli');
  ok(/2[,.]99/.test(await page.locator('main').innerText()), 'web : le prix réapparaît');

  // 6. Digital Asset Links
  const res = await page.request.get(BASE + '/.well-known/assetlinks.json');
  if (res.status() === 404) ok((await res.text()) === '[]', 'assetlinks.json : non configuré sur ce serveur (ANDROID_CERT_SHA256 absent) → 404 attendu');
  else { const al = await res.json().catch(() => null); ok(Array.isArray(al) && al[0]?.target?.package_name && al[0].target.sha256_cert_fingerprints?.length, 'assetlinks.json : paquet et empreinte présents'); }

  await browser.close();
  console.log(errors.length ? `\nERREURS (${errors.length})` : '\nERREURS : aucune');
  process.exit(errors.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
