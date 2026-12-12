// Parcours Premium (démo), bonus, paramètres, langue, profil — bureau, thème sombre.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const OUT = process.env.OUT || '.';
const errors = [];
const check = (c, l) => { console.log(`${c ? '✓' : '✗'} ${l}`); if (!c) errors.push('check: ' + l); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: 'dark' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error' && !/402|Payment Required/.test(m.text())) errors.push('console: ' + m.text()); });
  const shot = (n) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true });
  await p.goto(BASE + '/');
  check(await p.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'thème système sombre appliqué');
  await shot('p01-home-dark');
  // Paramètres : thème clair puis langue française
  await p.goto(BASE + '/parametres');
  await p.click('button:has-text("Light")'); await p.waitForTimeout(400);
  check(await p.evaluate(() => document.documentElement.dataset.theme) === 'light', 'passage en thème clair');
  await p.reload();
  check(await p.evaluate(() => document.documentElement.dataset.theme) === 'light', 'thème conservé après rechargement');
  await p.click('button:has-text("Dark")'); await p.waitForTimeout(400);
  await p.click('button:has-text("Français")'); await p.waitForSelector('h1:has-text("À votre goût")');
  check(await p.evaluate(() => document.documentElement.lang) === 'fr', 'langue française');
  await shot('p02-parametres-fr');
  // Premium démo
  await p.goto(BASE + '/bonus'); check(await p.isVisible('text=Débloquez avec Premium'), 'bonus verrouillé sans Premium');
  await p.goto(BASE + '/premium');
  await p.click('button:has-text("Essayer Premium (démo)")'); await p.waitForSelector('text=Actif');
  await shot('p03-premium-actif');
  // Bonus : jouer une manche de la Boussole bonus
  await p.goto(BASE + '/bonus'); await p.waitForSelector('.tile'); await shot('p04-bonus');
  const tiles = await p.locator('.tile').count();
  check(tiles === 3, 'trois jeux bonus');
  await p.locator('.tile').first().click(); await p.click('button:has-text("C\'est parti")');
  const dial = await p.waitForSelector('.dial-wrap'); const bb = await dial.boundingBox();
  await p.mouse.click(bb.x + bb.width * 0.7, bb.y + bb.height * 0.3);
  await p.click('button:has-text("Valider ce cap")'); await p.waitForSelector('.verdict');
  check(true, 'manche bonus jouée');
  // Profil : options Premium, bio, sauvegarde
  await p.goto(BASE + '/profil');
  await p.fill('#nick', 'Lyra' + (Date.now() % 10000));
  await p.click('.opt[aria-label="#ff7aa8"]');
  await p.click('.opt.wide[aria-label="rainbow"]');
  await p.fill('#bio', 'Cartographe du dimanche.');
  await p.click('button:has-text("Enregistrer le profil")'); await p.waitForTimeout(1500);
  await p.reload();
  check(await p.inputValue('#bio') === 'Cartographe du dimanche.', 'bio Premium enregistrée');
  check(await p.isVisible('.profile-card .banner[data-b="rainbow"]'), 'bannière Premium enregistrée');
  await shot('p05-profil');
  await p.goto(BASE + '/stats'); await p.waitForTimeout(800);
  check((await p.locator('.lock-veil').count()) === 0, 'statistiques détaillées déverrouillées');
  await shot('p06-stats-premium');
  await p.goto(BASE + '/classement?tab=week'); await shot('p07-classement-semaine');
  check(await p.isVisible('text=Somme des scores'), 'onglet 7 jours');
  await p.goto(BASE + '/classement?tab=streak');
  check(await p.isVisible('.seg [aria-current="page"]:has-text("Séries")'), 'onglet séries');
  // Résiliation démo
  await p.goto(BASE + '/premium'); await p.click('button:has-text("Résilier (démo)")');
  await p.waitForSelector('button:has-text("Essayer Premium (démo)")');
  check(true, 'résiliation en un clic');
  await p.goto(BASE + '/parametres'); await p.click('button:has-text("English")'); await p.waitForSelector('h1:has-text("Make it yours")');
  check(true, 'retour en anglais');
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await b.close();
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error('FAIL', e.message); console.log('ERRORS:', errors.join('\n')); process.exit(1); });
