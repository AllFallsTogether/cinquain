// Parties complètes jouées AU CLAVIER SEUL (Tab, Maj+Tab, Entrée, Espace, flèches, chiffres) — aucune souris.
// Joue l'édition du jour puis des archives gratuites jusqu'à couvrir les 11 jeux, et vérifie que
// l'élément qui a le focus est toujours visible (contour ou ombre). Usage :
//   BASE=http://localhost:3100 node scripts/e2e/keyboard.js
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const ALL = ['boussole', 'globe', 'nuee', 'prisme', 'diapason', 'frise', 'millesime', 'echelle', 'duel', 'mosaique', 'echo'];
const errors = [], focusIssues = new Set();

/** Appuie sur Tab jusqu'à ce que l'élément actif corresponde (sélecteur CSS + texte facultatif). */
async function tabTo(p, css, text, max = 150) {
  for (let i = 0; i < max; i++) {
    const ok = await p.evaluate(([css, text]) => {
      const a = document.activeElement;
      return !!a && a.matches(css) && (!text || (a.textContent || '').includes(text) || (a.getAttribute('aria-label') || '').includes(text));
    }, [css, text]);
    if (ok) { await checkFocus(p); return; }
    await p.keyboard.press('Tab');
  }
  throw new Error(`Inaccessible au clavier : ${css}${text ? ` « ${text} »` : ''}`);
}
async function checkFocus(p) {
  const r = await p.evaluate(() => {
    const a = document.activeElement; if (!a || a === document.body) return null;
    const c = getComputedStyle(a);
    const ring = a.querySelector(':scope > .globe-focus'); // le globe dessine son propre anneau de focus
    const visible = (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none') || (ring && parseFloat(getComputedStyle(ring).opacity) > 0.5);
    return visible ? null : `${a.tagName.toLowerCase()}.${[...a.classList].join('.')} « ${(a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 30)} »`;
  });
  if (r) focusIssues.add(r);
}
const press = async (p, key, n = 1) => { for (let i = 0; i < n; i++) await p.keyboard.press(key); };
async function activate(p, css, text) { await tabTo(p, css, text); await p.keyboard.press('Enter'); }
async function verdict(p) { await p.waitForSelector('.verdict', { timeout: 15000 }); await p.waitForTimeout(300); }
async function next(p, r, n) { await activate(p, 'button', r === n - 1 ? 'See my score' : 'Next round'); }

const PLAY = {
  async boussole(p) { for (let r = 0; r < 3; r++) { await tabTo(p, '.fine button', '10 degrees right'); await press(p, 'Enter', 3 + r); await activate(p, 'button', 'Lock this bearing'); await verdict(p); await next(p, r, 3); } },
  async globe(p) { for (let r = 0; r < 3; r++) { await tabTo(p, 'svg.globe'); await press(p, 'ArrowLeft', 2 + r); await press(p, 'ArrowUp', 1); await p.keyboard.press('Enter'); await activate(p, 'button', 'Drop it here'); await verdict(p); await next(p, r, 3); } },
  async nuee(p) { for (let r = 0; r < 3; r++) { await activate(p, 'button', "I'm ready"); await p.waitForSelector('input[aria-label="Your estimate"]', { timeout: 10000 }); await tabTo(p, 'input[aria-label="Your estimate"]'); await p.keyboard.type(String([40, 110, 70][r])); await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3); } },
  async prisme(p) { for (let r = 0; r < 3; r++) { await activate(p, 'button', "I'm ready"); await p.waitForSelector('.picker .hue', { timeout: 12000 }); await tabTo(p, '.picker .pad'); await press(p, 'ArrowRight', 5); await press(p, 'ArrowUp', 3); await tabTo(p, '.picker .hue'); await press(p, 'ArrowRight', 20 + r * 30); await activate(p, 'button', 'This is my colour'); await verdict(p); await next(p, r, 3); } },
  async diapason(p) { for (let r = 0; r < 3; r++) { await activate(p, 'button.listen-btn'); await p.waitForFunction(() => !document.querySelector('.listen-btn.on'), null, { timeout: 10000 }); await tabTo(p, '.thumb[role="slider"]'); await press(p, 'ArrowRight', 4 + r); await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3); } },
  async frise(p) { await p.waitForSelector('.frise-item'); await tabTo(p, 'button[aria-label^="Move"]', 'down'); await p.keyboard.press('Enter'); await activate(p, 'button', 'Lock this order'); await verdict(p); await activate(p, 'button', 'See my score'); },
  async millesime(p) { for (let r = 0; r < 3; r++) { await tabTo(p, '.thumb[role="slider"]'); await press(p, 'ArrowRight', 3); await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3); } },
  async echelle(p) { for (let r = 0; r < 3; r++) { await tabTo(p, '.thumb[role="slider"]'); await press(p, 'ArrowRight', 4); await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3); } },
  async duel(p) { for (let r = 0; r < 3; r++) { await activate(p, 'button.duel-card'); await tabTo(p, '.seg button'); await p.keyboard.press('Enter'); await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3); } },
  async mosaique(p) {
    for (let r = 0; r < 3; r++) {
      await activate(p, 'button', "I'm ready");
      await p.waitForFunction(() => !document.querySelector('.tile-cell.on') && !document.querySelector('.mosaic-cover') && document.querySelector('.tile-cell:not([disabled])'), null, { timeout: 12000 });
      await tabTo(p, '.tile-cell'); for (let k = 0; k < 4; k++) { await p.keyboard.press('Enter'); await press(p, 'Tab', 2); }
      await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3);
    }
  },
  async echo(p) {
    for (let r = 0; r < 3; r++) {
      await activate(p, 'button', 'Play the sequence');
      await p.waitForSelector('.echo-pad:not([disabled])', { timeout: 20000 });
      const len = await p.$$eval('.seq-progress i', (xs) => xs.length);
      await tabTo(p, '.echo-pad'); for (let k = 0; k < len; k++) await p.keyboard.press('Enter');
      await activate(p, 'button', 'Submit'); await verdict(p); await next(p, r, 3);
    }
  },
};

async function playEdition(p, url, startCss, startText, todo) {
  await p.goto(BASE + url);
  const order = await p.$$eval('.tiles .tile', (xs) => xs.map((x) => x.getAttribute('data-game')));
  if (!order.some((g) => todo.has(g))) return [];
  await activate(p, startCss, startText);
  for (let i = 0; i < order.length; i++) {
    const g = order[i];
    await p.waitForSelector('button:has-text("Let\'s play")');
    await activate(p, 'button', "Let's play");
    await PLAY[g](p);
    await p.waitForSelector('.game-summary');
    console.log(`  ✓ ${g} (clavier)`);
    todo.delete(g);
    if (i < order.length - 1) await activate(p, 'a', 'Next :');
  }
  return order;
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  p.on('console', (m) => { if (m.type() === 'error' && !/403|Already seen/.test(m.text())) errors.push('console: ' + m.text()); });
  const todo = new Set(ALL);
  console.log('Édition du jour :');
  await playEdition(p, '/', 'a', 'Start playing', todo);
  const today = await p.evaluate(() => document.querySelector('.edition-line .eyebrow') ? null : null);
  void today;
  // puis les archives gratuites (entraînement) jusqu'à avoir joué les 11 jeux
  await p.goto(BASE + '/archives');
  const dates = await p.$$eval('a.archive-day:not([data-locked="true"])', (xs) => xs.map((x) => x.getAttribute('href')).filter(Boolean));
  for (const href of dates) {
    if (!todo.size) break;
    console.log('Archive', href, ':');
    await playEdition(p, href, 'a.btn.big.game', null, todo);
  }
  console.log(todo.size ? `NON COUVERTS : ${[...todo].join(', ')}` : 'Les 11 jeux ont été joués au clavier seul.');
  console.log('FOCUS INVISIBLE :', focusIssues.size ? [...focusIssues].join('\n  ') : 'aucun');
  console.log('ERRORS:', errors.length ? errors.join('\n') : 'none');
  await b.close();
  if (todo.size || errors.length) process.exit(1);
})().catch((e) => { console.error('FAIL', e.message); console.log('ERRORS:', errors.join('\n')); process.exit(1); });
