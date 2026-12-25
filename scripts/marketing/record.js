// Enregistre de vraies séquences de jeu sur le site (pour les vidéos) : une vidéo par jeu, interface en français.
// Usage : BASE=http://localhost:3100 OUT=dossier node scripts/marketing/record.js boussole@2026-12-24 nuee@2026-12-21 …
// (jeu@date = une édition d'archive jouée en entraînement ; jeu seul = l'édition du jour)
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { PLAY } = require('../e2e/play.js');
const BASE = process.env.BASE || 'http://localhost:3100';
const OUT = process.env.OUT || '.';
const LANG = process.env.LANG_UI || 'fr';
const ROOT = path.resolve(__dirname, '../..');

// Dictionnaire anglais → français tiré des appels t("…", "…") du code : les scénarios de test
// (écrits avec les libellés anglais) fonctionnent ainsi avec l'interface française.
function dictionary() {
  const map = new Map();
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(e.name)) {
      for (const m of fs.readFileSync(p, 'utf8').matchAll(/t\("((?:[^"\\]|\\.)*)",\s*"((?:[^"\\]|\\.)*)"\)/g)) map.set(m[1].replace(/\\'/g, "'"), m[2].replace(/\\'/g, "'"));
    }
  });
  walk(path.join(ROOT, 'components')); walk(path.join(ROOT, 'app'));
  return map;
}
const DICT = LANG === 'fr' ? dictionary() : new Map();
const tr = (sel) => typeof sel !== 'string' || LANG !== 'fr' ? sel : sel
  .replace('[aria-label^="Move"][aria-label$="up"]', '[aria-label^="Monter"]')
  .replace(/has-text\("([^"]+)"\)/g, (_, en) => `has-text("${DICT.get(en) ?? en}")`)
  .replace(/aria-label="([^"]+)"/g, (_, en) => `aria-label="${DICT.get(en) ?? en}"`)
  .replace(/text=(.+)$/, (_, en) => `text=${DICT.get(en) ?? en}`);
function wrap(p) {
  return new Proxy(p, { get(target, k) {
    const v = target[k];
    if (['click', 'waitForSelector', 'fill', 'type', 'check', '$$eval', '$eval', 'textContent'].includes(k)) return (sel, ...a) => v.call(target, tr(sel), ...a);
    return typeof v === 'function' ? v.bind(target) : v;
  } });
}

// ——— Joueurs « soignés » pour les jeux de géographie : ils calculent la vraie réponse à partir des
// coordonnées publiques des villes (lib/content/cities.ts), puis la jouent comme un humain appliqué.
const CITIES = (() => {
  const src = fs.readFileSync(path.join(ROOT, 'lib/content/cities.ts'), 'utf8');
  const en = fs.readFileSync(path.join(ROOT, 'lib/content/cities.en.ts'), 'utf8');
  const out = new Map();
  for (const m of src.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", country: "[^"]+", lat: (-?[\d.]+), lon: (-?[\d.]+)/g)) out.set(m[2], { id: m[1], lat: +m[3], lon: +m[4] });
  for (const m of en.matchAll(/"?([\w-]+)"?: \["([^"]+)"/g)) { const c = [...out.values()].find((x) => x.id === m[1]); if (c) out.set(m[2], c); }
  return out;
})();
const rad = (d) => d * Math.PI / 180;
const bearing = (a, b) => { const y = Math.sin(rad(b.lon - a.lon)) * Math.cos(rad(b.lat)); const x = Math.cos(rad(a.lat)) * Math.sin(rad(b.lat)) - Math.sin(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.cos(rad(b.lon - a.lon)); return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; };
const promptCities = (raw) => raw.$$eval('.prompt strong', (ms) => ms.map((m) => m.textContent.trim()));
async function nextRound(p, r, n) { await p.click(r === n - 1 ? 'button:has-text("See my score")' : 'button:has-text("Next round")'); }
const SMART = {
  async boussole(p) {
    for (let r = 0; r < 3; r++) {
      await p.waitForSelector('.dial-wrap');
      const names = (await promptCities(p)).filter((n) => CITIES.has(n));
      const [a, b] = names.map((n) => CITIES.get(n));
      if (!a || !b) throw new Error('villes introuvables : ' + names.join(', '));
      const target = Math.round(bearing(a, b) + (r === 1 ? 4 : r === 2 ? -2 : 1)); // une petite imprécision humaine
      const svg = await p.waitForSelector('.dial-wrap svg'); await svg.scrollIntoViewIfNeeded(); const bb = await svg.boundingBox();
      const cx = bb.x + bb.width / 2, cy = bb.y + bb.height / 2, R = bb.width * 0.33;
      // un geste : on pose le doigt vers le nord puis on glisse jusqu'au cap visé
      await p.mouse.move(cx, cy - R); await p.mouse.down();
      const goal = ((target % 360) + 360) % 360, arc = goal > 180 ? goal - 360 : goal; // le plus court arc depuis le nord
      const steps = 14; for (let i = 1; i <= steps; i++) { const t = rad(arc * i / steps); await p.mouse.move(cx + R * Math.sin(t), cy - R * Math.cos(t)); }
      await p.mouse.up(); await p.waitForTimeout(250);
      await p.click('button:has-text("Lock this bearing")'); await p.waitForSelector('.verdict'); await p.waitForTimeout(2600);
      await nextRound(p, r, 3);
    }
  },
  async globe(p) {
    for (let r = 0; r < 3; r++) {
      const g = await p.waitForSelector('svg.globe'); await g.scrollIntoViewIfNeeded();
      const name = (await promptCities(p)).find((n) => CITIES.has(n));
      const c = CITIES.get(name); if (!c) throw new Error('ville introuvable : ' + name);
      const target = { lat: c.lat + (r === 2 ? 1.2 : 0.4), lon: c.lon - (r === 1 ? 1.5 : 0.5) };
      await g.focus();
      const read = async () => { const s = await p.$eval('.globe-wrap [aria-live]', (e) => e.textContent); const m = s.match(/(\d+)°([NS]) (\d+)°([EWO])/); return m && { lat: +m[1] * (m[2] === 'S' ? -1 : 1), lon: +m[3] * (m[4] === 'E' ? 1 : -1) }; };
      await p.keyboard.press('ArrowUp');
      for (let k = 0; k < 120; k++) {
        const cur = await read(); if (!cur) { await p.keyboard.press('ArrowDown'); continue; }
        const dlat = target.lat - cur.lat, dlon = ((target.lon - cur.lon + 540) % 360) - 180;
        if (Math.abs(dlat) < 1 && Math.abs(dlon) < 1) break;
        const key = Math.abs(dlon) >= Math.abs(dlat) ? (dlon > 0 ? 'ArrowRight' : 'ArrowLeft') : (dlat > 0 ? 'ArrowUp' : 'ArrowDown');
        await p.keyboard.press((Math.max(Math.abs(dlat), Math.abs(dlon)) < 5 ? 'Shift+' : '') + key, { delay: 10 });
      }
      await p.keyboard.press('+'); await p.waitForTimeout(300);
      await p.keyboard.press('Enter'); await p.waitForTimeout(500);
      await p.click('button:has-text("Drop it here")'); await p.waitForSelector('.verdict'); await p.waitForTimeout(2600);
      await nextRound(p, r, 3);
    }
  },
};

// ——— Jeux « appris » : une première partie hors caméra révèle les réponses (affichées après chaque manche),
// la seconde, filmée, les rejoue avec une petite imprécision. L'édition d'archive rejouée est identique.
const LEARN = {
  nuee: {
    scrape: /(?:Il y en avait|There were) (\d+)/,
    async play(p, ans) {
      for (let r = 0; r < 3; r++) {
        await p.click('button:has-text("I\'m ready")');
        await p.waitForSelector('.flash-frame img', { timeout: 8000 });
        await p.waitForSelector('input[aria-label="Your estimate"]', { timeout: 8000 });
        await p.waitForTimeout(500);
        await p.type('input[aria-label="Your estimate"]', String(Math.round(ans[r] * [1.04, 0.97, 1.02][r])), { delay: 160 });
        await p.waitForTimeout(400);
        await p.click('button:has-text("Submit")'); await p.waitForSelector('.verdict'); await p.waitForTimeout(2600);
        await nextRound(p, r, 3);
      }
    },
  },
};
async function learn(b, g, url) {
  const ctx = await b.newContext({ viewport: { width: 540, height: 960 } });
  await ctx.addCookies([{ name: 'cq_lang', value: LANG, url: BASE }]);
  const raw = await ctx.newPage(); const p = wrap(raw); const found = [];
  await raw.goto(url); await p.click('button:has-text("Let\'s play")');
  const iv = setInterval(async () => { try { const tx = await raw.$$eval('.verdict', (v) => v.map((e) => e.textContent).join(' ')); const m = tx.match(LEARN[g].scrape); if (m && found.at(-1) !== +m[1]) found.push(+m[1]); } catch {} }, 80);
  await PLAY[g](p, async () => {}); await raw.waitForSelector('.game-summary'); clearInterval(iv); await ctx.close();
  return found;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ slowMo: 90 });
  const marks = {};
  for (const spec of process.argv.slice(2)) {
    const [g, date, mode] = spec.split('@');
    const url = BASE + (date ? `/archives/${date}/${g}` : `/jeu/${g}`);
    const learned = mode === 'learn' ? await learn(b, g, url) : null;
    if (learned) console.log('  réponses apprises', g, learned.join(', '));
    const dir = path.join(OUT, 'raw-' + g); fs.mkdirSync(dir, { recursive: true });
    // téléphone 540×960 à densité 2 : capture d'écran native en 1080×1920 (images horodatées, assemblées par ffmpeg)
    const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, colorScheme: 'light', hasTouch: false });
    await ctx.addCookies([{ name: 'cq_lang', value: LANG, url: BASE }, { name: 'cq_prefs', value: encodeURIComponent(JSON.stringify({ sound: false })), url: BASE }]);
    const raw = await ctx.newPage();
    const p = wrap(raw);
    const frames = []; const fdir = path.join(dir, 'f'); fs.mkdirSync(fdir, { recursive: true });
    const cdp = await ctx.newCDPSession(raw);
    cdp.on('Page.screencastFrame', (f) => {
      const file = path.join(fdir, String(frames.length).padStart(5, '0') + '.jpg');
      fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
      frames.push({ file, t: f.metadata.timestamp });
      cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 1920, everyNthFrame: 1 });
    const t0 = Date.now(); const ev = [];
    raw.on('framenavigated', () => {});
    await raw.goto(BASE + (date ? `/archives/${date}/${g}` : `/jeu/${g}`));
    await raw.waitForTimeout(600);
    ev.push({ k: 'intro', t: (Date.now() - t0) / 1000 });
    await p.click('button:has-text("Let\'s play")');
    ev.push({ k: 'play', t: (Date.now() - t0) / 1000 });
    // repère l'apparition de chaque verdict (moment fort de la séquence)
    const watch = setInterval(async () => { try { if (await raw.$('.verdict') && !ev.some((e) => e.k === 'verdict' && (Date.now() - t0) / 1000 - e.t < 2.5)) ev.push({ k: 'verdict', t: (Date.now() - t0) / 1000 }); } catch {} }, 100);
    if (learned) await LEARN[g].play(p, learned); else await (SMART[g] || PLAY[g])(p, async () => {});
    await raw.waitForSelector('.game-summary'); ev.push({ k: 'summary', t: (Date.now() - t0) / 1000 });
    await raw.waitForTimeout(1500);
    clearInterval(watch);
    await cdp.send('Page.stopScreencast');
    await ctx.close();
    // l'horloge des images (secondes) est recalée sur t0 : on garde les repères cohérents
    const base = frames[0].t, shift = (frames[0].t - base);
    const list = frames.map((f, i) => `file '${f.file}'\nduration ${((frames[i + 1]?.t ?? f.t + 0.5) - f.t).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
    fs.writeFileSync(path.join(dir, 'list.txt'), list);
    require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', 'fps=30,scale=1080:1920:flags=lanczos,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'veryfast', path.join(OUT, `${g}.mp4`)]);
    // décalage entre le premier cliché et t0 (les repères sont exprimés en temps de la vidéo)
    const lag = (Date.now() / 1000) - frames.at(-1).t; void shift; void lag;
    const off = frames[0].t - t0 / 1000;
    for (const e of ev) e.t = +(e.t - off).toFixed(2);
    fs.rmSync(dir, { recursive: true, force: true });
    marks[g] = ev;
    console.log('✓', g, ev.map((e) => `${e.k}@${e.t.toFixed(1)}`).join(' '));
  }
  const mf = path.join(OUT, 'marks.json');
  const prev = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {};
  fs.writeFileSync(mf, JSON.stringify({ ...prev, ...marks }, null, 2));
  await b.close();
})().catch((e) => { console.error('FAIL', e); process.exit(1); });
