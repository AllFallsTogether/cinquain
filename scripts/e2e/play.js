// Parcours complet d'une édition dans un vrai navigateur, quelle que soit sa composition (rotation v3).
// Usage : BASE=http://localhost:3100 OUT=./shots node scripts/e2e/play.js   (DESKTOP=1, DARK=1, BONUS=1, LANG=nl en option)
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
// LANG=nl : le parcours se fait en néerlandais ; les libellés anglais des sélecteurs sont traduits par le dictionnaire du site.
const LANG = process.env.LANG_UI || process.env.LANG_TEST || (process.env.LANG === 'nl' ? 'nl' : '');
const NL = LANG === 'nl' ? Object.fromEntries(fs.readFileSync(path.join(__dirname, '../../lib/i18n/nl.ts'), 'utf8').split('\n')
  .filter((l) => /^  ".*": ".*",$/.test(l)).map((l) => JSON.parse('[' + l.trim().replace(/,$/, '').replace(/": "/, '", "') + ']'))) : {};
const tl = (s) => NL[s] ?? (NL[s.replace(/\s*:$/, '')] ? NL[s.replace(/\s*:$/, '')] + s.match(/\s*:$/)[0] : s);
const tsel = (sel) => LANG === 'nl' ? sel.replace('[aria-label^="Move"][aria-label$="up"]', '[aria-label$="omhoog verplaatsen"]').replace('[aria-label^="Move"][aria-label$="down"]', '[aria-label$="omlaag verplaatsen"]').replace(/(has-text\(|text=|aria-label=)"((?:[^"\\]|\\.)*)"/g, (m, k, v) => `${k}"${tl(v.replace(/\\'/g, "'"))}"`).replace(/text=([^"'\]]+)$/, (m, v) => 'text=' + tl(v)) : sel;
function localise(p) {
  if (LANG !== 'nl') return p;
  for (const f of ['click', 'waitForSelector', 'textContent', 'check', '$$eval', '$eval', 'fill']) { const o = p[f].bind(p); p[f] = (sel, ...a) => o(tsel(sel), ...a); }
  return p;
}
const BASE = process.env.BASE || 'http://localhost:3100';
const OUT = process.env.OUT || '.';
const errors = [];
const NEXT = 'button:has-text("Next round"), button:has-text("See my score")';

async function nextRound(p, r, n) { await p.click(r === n - 1 ? 'button:has-text("See my score")' : 'button:has-text("Next round")'); }
async function verdict(p) { await p.waitForSelector('.verdict', { timeout: 15000 }); await p.waitForTimeout(500); }
async function clickAt(p, sel, fx, fy) {
  const el = await p.waitForSelector(sel); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(200);
  const b = await el.boundingBox(); await p.mouse.click(b.x + b.width * fx, b.y + b.height * fy);
}

const PLAY = {
  async boussole(p, shot) {
    for (let r = 0; r < 3; r++) {
      await clickAt(p, '.dial-wrap', 0.75 - r * 0.2, 0.3);
      await p.click('button:has-text("Lock this bearing")'); await verdict(p);
      if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async globe(p, shot) {
    for (let r = 0; r < 3; r++) {
      const g = await p.waitForSelector('svg.globe'); await g.scrollIntoViewIfNeeded(); const b = await g.boundingBox();
      // un glisser (rotation) puis un toucher (épingle)
      await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5); await p.mouse.down();
      for (let i = 1; i <= 8; i++) await p.mouse.move(b.x + b.width * 0.5 + i * 8, b.y + b.height * 0.5);
      await p.mouse.up();
      await p.mouse.click(b.x + b.width * (0.4 + r * 0.1), b.y + b.height * 0.45);
      if (r === 0) await shot('play');
      await p.click('button:has-text("Drop it here")'); await verdict(p);
      if (r === 0) { await p.waitForTimeout(900); await shot('reveal'); } await nextRound(p, r, 3);
    }
  },
  async nuee(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click('button:has-text("I\'m ready")');
      await p.waitForSelector('.flash-frame img', { timeout: 8000 }); if (r === 0) await shot('showing');
      await p.waitForSelector('input[aria-label="Your estimate"]', { timeout: 8000 });
      await p.fill('input[aria-label="Your estimate"]', String([40, 110, 70][r]));
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async prisme(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click('button:has-text("I\'m ready")');
      const pad = await p.waitForSelector('.picker .pad', { timeout: 10000 }); await pad.scrollIntoViewIfNeeded();
      await clickAt(p, '.picker .hue', 0.2 + r * 0.25, 0.5);
      await clickAt(p, '.picker .pad', 0.7, 0.3);
      await p.click('button:has-text("This is my colour")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async diapason(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click('button[aria-label="Play the tone"]');
      await p.waitForFunction(() => !document.querySelector('.listen-btn.on'), null, { timeout: 10000 });
      await clickAt(p, '.log-slider', 0.3 + r * 0.2, 0.45);
      if (r === 0) await shot('play');
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async frise(p, shot) {
    await p.waitForSelector('.frise-item');
    await p.click('button[aria-label^="Move"][aria-label$="up"] >> nth=2');
    await p.click('button:has-text("Lock this order")'); await verdict(p); await shot('reveal');
    await p.click('button:has-text("See my score")');
  },
  async millesime(p, shot) {
    for (let r = 0; r < 3; r++) {
      await clickAt(p, '.log-slider', 0.3 + r * 0.2, 0.45);
      await p.click('.fine button >> nth=3');
      if (r === 0) await shot('play');
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async echelle(p, shot) {
    for (let r = 0; r < 3; r++) {
      await clickAt(p, '.log-slider', 0.35 + r * 0.15, 0.4);
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async duel(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click(`.duel-card >> nth=${r % 2}`);
      await p.click(`.seg button >> nth=${r}`);
      if (r === 0) await shot('play');
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async mosaique(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click('button:has-text("I\'m ready")');
      await p.waitForSelector('.tile-cell.on', { timeout: 8000 }); if (r === 0) await shot('showing');
      await p.waitForFunction(() => !document.querySelector('.tile-cell.on') && !document.querySelector('.mosaic-cover'), null, { timeout: 10000 });
      const n = await p.$$eval('.tile-cell', (xs) => xs.length);
      for (const i of [0, 3, 5, Math.floor(n / 2), n - 1]) await p.click(`.tile-cell >> nth=${i}`);
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
  async echo(p, shot) {
    for (let r = 0; r < 3; r++) {
      await p.click('button:has-text("Play the sequence")');
      await p.waitForSelector('.echo-pad.lit', { timeout: 8000 }); if (r === 0) await shot('showing');
      await p.waitForSelector('.echo-pad:not([disabled])', { timeout: 15000 });
      const len = await p.$$eval('.seq-progress i', (xs) => xs.length);
      for (let k = 0; k < len; k++) await p.click(`.echo-pad >> nth=${k % 5}`);
      await p.click('button:has-text("Submit")'); await verdict(p); if (r === 0) await shot('reveal'); await nextRound(p, r, 3);
    }
  },
};

async function main() {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...(process.env.DESKTOP ? { viewport: { width: 1280, height: 860 } } : devices['iPhone 13']), colorScheme: process.env.DARK ? 'dark' : 'light' });
  const p = localise(await ctx.newPage());
  if (LANG) await p.goto(BASE + '/?lang=' + LANG);
  p.on('pageerror', e => errors.push('pageerror: ' + e.message + ' @ ' + (e.stack || '').split('\n').slice(0, 3).join(' | ') + ' [' + p.url() + ']'));
  p.on('console', m => { if (m.type() === 'error' && !/403|Already seen/.test(m.text())) errors.push('console: ' + m.text() + ' [' + (m.location()?.url || '').slice(0, 90) + ' @ ' + p.url().replace(BASE, '') + ']'); });
  let step = 0;
  const shot = (n) => p.screenshot({ path: `${OUT}/${String(++step).padStart(2, '0')}-${n}.png`, fullPage: true });
  const ARCHIVE = process.env.ARCHIVE; // ex. ARCHIVE=2026-12-11 : rejoue une édition passée en entraînement
  await p.goto(BASE + (ARCHIVE ? `/archives/${ARCHIVE}` : '/')); await shot('home');
  const order = await p.$$eval('.tiles .tile', (xs) => xs.map((x) => x.getAttribute('data-game')));
  console.log('ORDER:', order.join(', '));
  if (ARCHIVE) await p.click('a.btn.big.game'); else await p.click('text=Start playing');
  for (let i = 0; i < order.length; i++) {
    const g = order[i];
    await p.waitForSelector('button:has-text("Let\'s play")'); if (i === 0) await shot(`${g}-intro`);
    await p.click('button:has-text("Let\'s play")');
    await PLAY[g](p, (n) => shot(`${g}-${n}`));
    await p.waitForSelector('.game-summary');
    // les boutons de l'écran de fin de jeu doivent être lisibles (texte ≠ fond) et de taille normale
    const bad = await p.$$eval('.game-summary .actions .btn', (xs) => xs.filter((x) => { const c = getComputedStyle(x); return c.color === c.backgroundColor || x.getBoundingClientRect().height > 70; }).map((x) => x.textContent));
    if (bad.length) errors.push(`bouton illisible en fin de jeu (${g}) : ${bad.join(', ')}`);
    if (i === 0) await shot(`${g}-summary`);
    if (i < order.length - 1) await p.click('a:has-text("Next :")');
  }
  await p.waitForTimeout(1200);
  if (ARCHIVE) { await shot('archive-done'); console.log('ERRORS:', errors.length ? errors.join('\n') : 'none'); await b.close(); return; }
  await p.click('a:has-text("See my result")');
  await p.waitForSelector('.result-total'); await p.waitForTimeout(1500); await shot('results');
  const share = await p.textContent('pre[aria-label="Share text"]');
  console.log('SHARE TEXT:\n' + share);
  await p.goto(BASE + '/'); await shot('home-done');
  for (const path of ['/classement', '/stats', '/archives', '/profil', '/parametres', '/premium', '/bonus']) { await p.goto(BASE + path); await p.waitForTimeout(500); await shot(path.slice(1)); }
  // un jeu absent du jour
  const absent = ['boussole', 'globe', 'nuee', 'prisme', 'diapason', 'frise', 'millesime', 'echelle', 'duel', 'mosaique', 'echo'].find((g) => !order.includes(g));
  await p.goto(`${BASE}/jeu/${absent}`); await shot(`not-today-${absent}`);
  if (process.env.BONUS) {
    // Premium (démo) puis les trois défis bonus : des jeux absents de l'édition du jour
    await p.goto(BASE + '/premium'); await p.check('.consent input'); await p.click('button:has-text("Try Premium (demo)")'); await p.waitForSelector('text=Active');
    await p.goto(BASE + '/bonus'); await p.waitForSelector('.tile'); await shot('bonus-premium');
    const bonus = await p.$$eval('.tiles .tile', (xs) => xs.map((x) => x.getAttribute('data-game')));
    console.log('BONUS:', bonus.join(', '));
    if (bonus.some((g) => order.includes(g))) errors.push('bonus contains a game from today');
    for (const g of bonus) {
      await p.goto(`${BASE}/bonus/${g}`);
      await p.click('button:has-text("Let\'s play")');
      await PLAY[g](p, (n) => shot(`bonus-${g}-${n}`));
      await p.waitForSelector('.game-summary');
    }
    await p.goto(BASE + '/bonus'); await shot('bonus-done');
  }
  const shareUrl = share.trim().split('\n').pop();
  await p.goto(shareUrl.replace(/^https?:\/\/[^/]+/, BASE)); await shot('shared');
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await b.close();
}
if (require.main === module) main().catch(e => { console.error('FAIL', e.message); console.log('ERRORS:', errors.join('\n')); process.exit(1); });

module.exports = { PLAY };
