// Audit de toutes les pages : erreurs console/JS, requêtes en échec, liens internes cassés,
// débordement horizontal sur mobile, images sans texte alternatif, accessibilité (axe-core, optionnel).
// Usage : BASE=http://localhost:3100 node scripts/e2e/audit.js
//   AXE=/chemin/vers/axe.min.js  (npm i axe-core dans un dossier à part)   ADS=1 : vérifie l'intégration AdSense
const { chromium, devices } = require('playwright');
const fs = require('fs');
const BASE = process.env.BASE || 'http://localhost:3100';
const AXE = process.env.AXE && fs.readFileSync(process.env.AXE, 'utf8');
const problems = [];
const note = (where, what) => { problems.push(`${where} — ${what}`); };

(async () => {
  const b = await chromium.launch();
  const ctxs = [
    { name: 'mobile-en-light', opts: { ...devices['iPhone 13'], colorScheme: 'light' }, lang: 'en' },
    { name: 'mobile-fr-dark', opts: { ...devices['iPhone 13'], colorScheme: 'dark' }, lang: 'fr' },
    { name: 'desktop-en-dark', opts: { viewport: { width: 1366, height: 900 }, colorScheme: 'dark' }, lang: 'en' },
    // 320 px de large = un écran de 1280 px zoomé à 400 % (WCAG 1.4.10, redistribution)
    // avec le texte le plus grand et la lecture facilitée : rien ne doit déborder
    { name: 'narrow-320-fr-xl', opts: { viewport: { width: 320, height: 640 }, colorScheme: 'light' }, lang: 'fr', prefs: { text: 'xl', readable: true } },
    // néerlandais : mots composés longs (verkoopvoorwaarden, reeksbevriezers…), sur l'écran le plus étroit
    { name: 'narrow-320-nl-xl', opts: { viewport: { width: 320, height: 640 }, colorScheme: 'dark' }, lang: 'nl', prefs: { text: 'xl' } },
  ];
  // Pages dynamiques : une date d'archive, un pseudo et un résultat partagé réels
  const health = await (await fetch(BASE + '/api/health')).json();
  if (!health.ok) note('/api/health', JSON.stringify(health));
  const state = await (await fetch(BASE + '/api/state')).json();
  const order = state.order; const all = ['boussole', 'globe', 'nuee', 'prisme', 'diapason', 'frise', 'millesime', 'echelle', 'duel', 'mosaique', 'echo'];
  const yesterday = new Date(Date.parse(state.date + 'T12:00:00Z') - 86400000).toISOString().slice(0, 10);
  const yOrder = (await (await fetch(BASE + '/api/state?date=' + yesterday + '&mode=practice')).json()).order || order;
  const routes = ['/', ...all.map((g) => `/jeu/${g}`), '/archives', `/archives/${yesterday}`, `/archives/${yesterday}/${yOrder[0]}`,
    '/classement', '/classement?tab=games', '/stats', '/profil', '/parametres', '/premium', '/bonus', '/resultats', '/a-propos', '/nouveautes',
    '/confidentialite', '/cgv', '/cgu', '/mentions-legales', '/accessibilite', '/securite', '/supprimer-mon-compte', '/retractation', '/presse', '/jeux', ...all.map((g) => `/jeux/${g}`),
    '/reinitialiser', '/admin', '/page-qui-n-existe-pas'];
  for (const path of ['/sitemap.xml', '/robots.txt', '/ads.txt', '/manifest.webmanifest', '/api/og/site', '/.well-known/security.txt', '/press/cinquain-logo.png']) {
    const r = await fetch(BASE + path); if (r.status !== 200) note(path, `HTTP ${r.status}`);
  }
  const linkSeen = new Map();
  let axeCount = 0;
  for (const c of ctxs) {
    const ctx = await b.newContext(c.opts);
    await ctx.addCookies([{ name: 'cq_lang', value: c.lang, url: BASE }, ...(c.prefs ? [{ name: 'cq_prefs', value: encodeURIComponent(JSON.stringify(c.prefs)), url: BASE }] : [])]);
    const p = await ctx.newPage();
    let cur = '';
    const expected = () => cur === '/page-qui-n-existe-pas' || cur === '/admin';
    p.on('console', (m) => { if (m.type() === 'error' && !expected() && !/googlesyndication|adsbygoogle|doubleclick|net::ERR_/.test(m.text() + (m.location()?.url || ''))) note(`${c.name} ${cur}`, `console: ${m.text().slice(0, 200)}`); });
    p.on('pageerror', (e) => note(`${c.name} ${cur}`, `JS: ${e.message.slice(0, 200)}`));
    p.on('response', (r) => { const u = r.url(); if (u.startsWith(BASE) && r.status() >= 400 && !expected() && !(u.includes('/api/state?mode=bonus') && r.status() === 402)) note(`${c.name} ${cur}`, `HTTP ${r.status()} ${u.replace(BASE, '')}`); });
    for (const path of routes) {
      cur = path;
      const res = await p.goto(BASE + path, { waitUntil: 'networkidle' }).catch((e) => { note(`${c.name} ${path}`, `navigation: ${e.message}`); return null; });
      if (!res) continue;
      const expect404 = path === '/page-qui-n-existe-pas';
      if (expect404 ? res.status() !== 404 : res.status() !== 200) note(`${c.name} ${path}`, `statut ${res.status()}`);
      await p.waitForTimeout(300);
      const info = await p.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        wide: [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > document.documentElement.clientWidth + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed'; }).slice(0, 3).map((e) => e.tagName + '.' + [...e.classList].join('.')),
        noAlt: [...document.querySelectorAll('img:not([alt])')].map((i) => i.src).slice(0, 3),
        title: document.title, h1: document.querySelectorAll('h1').length, lang: document.documentElement.lang,
        links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')),
        untranslated: /undefined|\[object Object\]|NaN/.test(document.body.innerText) ? document.body.innerText.match(/.{0,40}(undefined|\[object Object\]|NaN).{0,40}/)[0] : null,
      }));
      if (info.overflow > 1) note(`${c.name} ${path}`, `débordement horizontal ${info.overflow}px (${info.wide.join(', ')})`);
      if (info.noAlt.length) note(`${c.name} ${path}`, `images sans alt: ${info.noAlt.join(' ')}`);
      if (!info.title) note(`${c.name} ${path}`, 'titre vide');
      if (info.h1 !== 1 && !path.startsWith('/jeu') && !path.includes('/archives/') && path !== '/admin') note(`${c.name} ${path}`, `${info.h1} titres h1`);
      if (info.lang !== c.lang) note(`${c.name} ${path}`, `lang=${info.lang}`);
      if (info.untranslated) note(`${c.name} ${path}`, `texte suspect : « ${info.untranslated} »`);
      for (const l of info.links) if (!linkSeen.has(l.split('#')[0])) linkSeen.set(l.split('#')[0], path);
      if (AXE && c.name !== 'desktop-en-dark') {
        await p.addScriptTag({ content: AXE });
        const v = await p.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations
          .filter((x) => ['serious', 'critical'].includes(x.impact)).map((x) => `${x.id} (${x.nodes.length}) ${x.nodes[0].target.join(' ')}`));
        for (const x of v) { note(`${c.name} ${path}`, `a11y: ${x}`); axeCount++; }
      }
      if (process.env.ADS === '1' && c.name === 'mobile-en-light') {
        const ads = await p.evaluate(() => ({ meta: document.querySelector('meta[name="google-adsense-account"]')?.content, script: !!document.querySelector('script[data-adsense]'), ins: document.querySelectorAll('ins.adsbygoogle[data-ad-slot]').length }));
        if (ads.meta !== 'ca-pub-1234567890123456') note(path, `méta AdSense absente (${ads.meta})`);
        const shouldShow = path === '/';
        if (shouldShow && (!ads.script || ads.ins !== 1)) note(path, `emplacement AdSense manquant ${JSON.stringify(ads)}`);
        if (path.startsWith('/jeu/') && (ads.script || ads.ins)) note(path, 'publicité chargée pendant un jeu !');
      }
    }
    await ctx.close();
  }
  linkSeen.delete('/api/account/export'); // nécessite le cookie du joueur (vérifié par integrity-check)
  for (const [l, from] of linkSeen) {
    const r = await fetch(BASE + l, { redirect: 'manual' });
    if (r.status >= 400) note(`lien ${l}`, `HTTP ${r.status} (depuis ${from})`);
  }
  if (process.env.ADS === '1') {
    const t = await (await fetch(BASE + '/ads.txt')).text();
    if (t.trim() !== 'google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0') note('/ads.txt', t);
  }
  await b.close();
  console.log(`${routes.length} pages × ${ctxs.length} configurations, ${linkSeen.size} liens internes vérifiés${AXE ? `, axe-core (${axeCount} violations graves)` : ''}.`);
  console.log(problems.length ? `PROBLÈMES (${problems.length}) :\n` + [...new Set(problems)].join('\n') : 'PROBLÈMES : aucun');
})();
