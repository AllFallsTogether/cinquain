// Icônes de l'application : PWA (public/icons), lanceur Android (android/app/src/main/res) et Play Store.
// Usage : node scripts/brand/app-icons.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { C, mark, ROOT } = require('./kit');

const PUB = path.join(ROOT, 'public/icons');
const RES = path.join(ROOT, 'android/app/src/main/res');
const STORE = path.join(ROOT, 'store/google-play');

// fond plein « papier » + logo centré à `scale` de la taille (zone sûre des icônes adaptatives / maskable : 66 %)
const html = (size, { scale = 0.62, bg = C.paper, frame = true, round = 0 } = {}) =>
  `<!doctype html><html style="background:transparent"><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;display:grid;place-items:center;background:${bg === 'none' ? 'transparent' : bg};border-radius:${round}px;overflow:hidden">${mark(Math.round(size * scale), { frame })}</div></body></html>`;

async function shot(page, size, file, opts, transparent = false) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html(size, opts));
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, omitBackground: transparent });
}

(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ deviceScaleFactor: 1 })).newPage();
  // PWA
  await shot(page, 192, path.join(PUB, 'icon-192.png'), { scale: 0.9, bg: 'none' }, true);
  await shot(page, 512, path.join(PUB, 'icon-512.png'), { scale: 0.9, bg: 'none' }, true);
  await shot(page, 192, path.join(PUB, 'maskable-192.png'), { scale: 0.6 });
  await shot(page, 512, path.join(PUB, 'maskable-512.png'), { scale: 0.6 });
  await shot(page, 180, path.join(PUB, 'apple-touch-icon.png'), { scale: 0.78 });
  // Android : icône classique (carrée, coins arrondis par le logo lui-même) + premier plan de l'icône adaptative
  const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
  for (const [d, k] of Object.entries(dens)) {
    await shot(page, Math.round(48 * k), path.join(RES, `mipmap-${d}`, 'ic_launcher.png'), { scale: 0.92, bg: 'none' }, true);
    // 108 dp dont 72 dp visibles : le logo occupe ~56 % pour rester dans la zone sûre (cercle de 66 dp)
    await shot(page, Math.round(108 * k), path.join(RES, `mipmap-${d}`, 'ic_launcher_foreground.png'), { scale: 0.5, bg: 'none', frame: true }, true);
    await shot(page, Math.round(48 * k), path.join(RES, `mipmap-${d}`, 'ic_launcher_round.png'), { scale: 0.62, round: Math.round(24 * k) }, true);
    // image de l'écran de démarrage (splash) : 192 dp
    await shot(page, Math.round(192 * k), path.join(RES, `drawable-${d}`, 'splash.png'), { scale: 0.7, bg: 'none' }, true);
  }
  // Play Store : icône 512 × 512 (PNG 32 bits), pleine, sans coins arrondis (Google les applique)
  await shot(page, 512, path.join(STORE, 'icon-512.png'), { scale: 0.64 }, true); // PNG 32 bits (alpha) exigé
  await b.close();
  // Chromium enregistre un PNG opaque en RVB : on le réécrit en RVBA (32 bits) avec ffmpeg
  const ico = path.join(STORE, 'icon-512.png'), tmp = ico + '.tmp.png';
  require('child_process').execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', ico, '-pix_fmt', 'rgba', tmp]);
  fs.renameSync(tmp, ico);
  console.log('✓ icônes générées');
})().catch((e) => { console.error(e); process.exit(1); });
