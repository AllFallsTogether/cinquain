const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const OUT = process.env.OUT || '.';
const errors = [];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...(process.env.DESKTOP ? { viewport: { width: 1280, height: 860 } } : devices['iPhone 13']), colorScheme: process.env.DARK ? 'dark' : 'light' });
  const p = await ctx.newPage();
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  const shot = async (n) => p.screenshot({ path: `${OUT}/${n}.png`, fullPage: true });
  await p.goto(BASE + '/'); await shot('01-home');
  await p.click('text=Start playing');
  // ---- Boussole
  await p.waitForSelector('button:has-text("Let\'s play")'); await shot('02-boussole-intro'); await p.click('button:has-text("Let\'s play")');
  for (let r = 0; r < 3; r++) {
    const dial = await p.waitForSelector('.dial-wrap'); await dial.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    const bb = await dial.boundingBox();
    await p.mouse.click(bb.x + bb.width * (0.75 - r * 0.2), bb.y + bb.height * 0.3);
    if (r === 0) await shot('03-boussole-play');
    await p.click('button:has-text("Lock this bearing")');
    await p.waitForSelector('.verdict'); await p.waitForTimeout(900);
    if (r === 2 || r === 0) await shot(`04-boussole-reveal-${r}`);
    await p.click(r === 2 ? 'button:has-text("See my score")' : 'button:has-text("Next round")');
  }
  await p.waitForSelector('.game-summary'); await shot('05-boussole-summary');
  await p.click('a:has-text("Next :")');
  // ---- Nuée
  await p.click('button:has-text("Let\'s play")');
  for (let r = 0; r < 3; r++) {
    await p.click('button:has-text("I\'m ready")');
    await p.waitForSelector('.flash-frame img', { timeout: 8000 });
    if (r === 2) await shot('06-nuee-showing');
    await p.waitForSelector('input[aria-label="Your estimate"]', { timeout: 8000 });
    await p.fill('input[aria-label="Your estimate"]', String([40, 110, 70][r]));
    await p.click('button:has-text("Submit")');
    await p.waitForSelector('.verdict'); await p.waitForTimeout(600);
    if (r === 2) await shot('07-nuee-reveal');
    await p.click(r === 2 ? 'button:has-text("See my score")' : 'button:has-text("Next round")');
  }
  await p.click('a:has-text("Next :")');
  // ---- Frise
  await p.click('button:has-text("Let\'s play")');
  await p.waitForSelector('.frise-item'); await shot('08-frise-play');
  const it = await p.$('.frise-item'); const ib = await it.boundingBox();
  await p.mouse.move(ib.x + 40, ib.y + ib.height / 2); await p.mouse.down();
  for (let i = 1; i <= 12; i++) await p.mouse.move(ib.x + 40, ib.y + ib.height / 2 + i * 14);
  await p.mouse.up();
  await p.click('button[aria-label^="Move"][aria-label$="up"] >> nth=2');
  await p.click('button:has-text("Lock this order")');
  await p.waitForSelector('.verdict'); await p.waitForTimeout(900); await shot('09-frise-reveal');
  await p.click('button:has-text("See my score")');
  await p.click('a:has-text("Next :")');
  // ---- Échelle
  await p.click('button:has-text("Let\'s play")');
  for (let r = 0; r < 3; r++) {
    const s = await p.waitForSelector('.log-slider'); await s.scrollIntoViewIfNeeded(); const sb = await s.boundingBox();
    await p.mouse.click(sb.x + sb.width * (0.35 + r * 0.15), sb.y + 30);
    if (r === 0) await shot('10-echelle-play');
    await p.click('button:has-text("Submit")');
    await p.waitForSelector('.verdict'); await p.waitForTimeout(700);
    if (r === 0) await shot('11-echelle-reveal');
    await p.click(r === 2 ? 'button:has-text("See my score")' : 'button:has-text("Next round")');
  }
  await p.click('a:has-text("Next :")');
  // ---- Prisme
  await p.click('button:has-text("Let\'s play")');
  for (let r = 0; r < 3; r++) {
    await p.click('button:has-text("I\'m ready")');
    if (r === 0) { await p.waitForTimeout(1200); await shot('12-prisme-showing'); }
    const pad = await p.waitForSelector('.picker .pad', { timeout: 10000 }); await pad.scrollIntoViewIfNeeded();
    const hueEl = await p.$('.picker .hue'); await hueEl.scrollIntoViewIfNeeded(); const hb = await hueEl.boundingBox();
    await p.mouse.click(hb.x + hb.width * (0.2 + r * 0.25), hb.y + hb.height / 2);
    const pb = await pad.boundingBox();
    await p.mouse.click(pb.x + pb.width * 0.7, pb.y + pb.height * 0.3);
    if (r === 0) await shot('13-prisme-pick');
    await p.click('button:has-text("This is my colour")');
    await p.waitForSelector('.verdict'); await p.waitForTimeout(700);
    if (r === 0) await shot('14-prisme-reveal');
    await p.click(r === 2 ? 'button:has-text("See my score")' : 'button:has-text("Next round")');
  }
  await p.waitForSelector('.game-summary'); await p.waitForTimeout(1500);
  await p.click('a:has-text("See my result")');
  await p.waitForSelector('.result-total'); await p.waitForTimeout(1500); await shot('15-results');
  const share = await p.textContent('pre[aria-label="Share text"]');
  console.log('SHARE TEXT:\n' + share);
  await p.goto(BASE + '/'); await shot('16-home-done');
  await p.goto(BASE + '/classement'); await shot('17-classement');
  await p.goto(BASE + '/stats'); await p.waitForTimeout(800); await shot('18-stats');
  await p.goto(BASE + '/archives'); await shot('19-archives');
  await p.goto(BASE + '/profil'); await shot('21-profil');
  await p.goto(BASE + '/parametres'); await shot('22-parametres');
  await p.goto(BASE + '/premium'); await shot('23-premium');
  await p.goto(BASE + '/bonus'); await shot('24-bonus-locked');
  const shareUrl = share.trim().split('\n').pop();
  await p.goto(shareUrl.replace(/^https?:\/\/[^/]+/, BASE)); await shot('20-shared');
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await b.close();
})().catch(e => { console.error('FAIL', e.message); console.log('ERRORS:', errors.join('\n')); process.exit(1); });
