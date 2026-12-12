const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const ok = (c, l) => console.log(`${c ? '✓' : '✗'} ${l}`);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(devices['Pixel 7']);
  const p = await ctx.newPage();
  // Frise : réordonner puis fermer la page → l'ordre est restauré
  await p.goto(BASE + '/jeu/frise'); await p.click('button:has-text("Let\'s play")');
  const before = await p.$$eval('.frise-item .label', els => els.map(e => e.textContent));
  await p.click('button[aria-label^="Move"][aria-label$="down"] >> nth=0');
  const moved = await p.$$eval('.frise-item .label', els => els.map(e => e.textContent));
  await p.reload();
  // une progression existe (brouillon seulement) → l'intro peut réapparaître
  if (await p.$('button:has-text("Let\'s play")')) await p.click('button:has-text("Let\'s play")');
  const after = await p.$$eval('.frise-item .label', els => els.map(e => e.textContent));
  ok(JSON.stringify(after) === JSON.stringify(moved) && JSON.stringify(moved) !== JSON.stringify(before), 'Frise : ordre en cours restauré après rechargement');
  // Nuée : démarrer, recharger pendant l'affichage → l'image n'est plus montrée, la saisie reste possible
  await p.goto(BASE + '/jeu/nuee'); await p.click('button:has-text("Let\'s play")');
  await p.click('button:has-text("I\'m ready")');
  await p.waitForSelector('.flash-frame img');
  await p.reload();
  const txt = await p.textContent('.flash-frame');
  ok(/Already shown/.test(txt) && !(await p.$('.flash-frame img')), 'Nuée : après rechargement, l\'image n\'est pas remontrée');
  await p.fill('input[aria-label="Your estimate"]', '45'); await p.click('button:has-text("Submit")');
  await p.waitForSelector('.verdict'); ok(true, 'Nuée : la réponse reste possible après rechargement');
  // Archives : entraînement sur la veille
  await p.goto(BASE + '/archives'); const first = await p.$('.archive-day'); ok(!!first, 'Archives listées');
  await first.click(); await p.waitForSelector('text=Practice');
  await p.click('.tile >> nth=3'); await p.click('button:has-text("Let\'s play")');
  const s = await p.waitForSelector('.log-slider'); await s.scrollIntoViewIfNeeded(); const sb = await s.boundingBox();
  await p.mouse.click(sb.x + sb.width * 0.5, sb.y + 30); await p.click('button:has-text("Submit")');
  await p.waitForSelector('.verdict'); ok(await p.isVisible('text=Practice'), 'Archives : manche jouée en mode entraînement');
  // Page inconnue et jeu inconnu
  const r404 = await p.goto(BASE + '/jeu/inexistant'); ok(r404.status() === 404, 'Jeu inconnu → 404');
  const rfut = await p.goto(BASE + '/archives/2099-01-01'); ok(rfut.status() === 404, 'Archive future → 404');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
