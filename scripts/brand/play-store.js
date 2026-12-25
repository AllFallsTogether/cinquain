// Visuels de la fiche Google Play : bannière 1024 × 500 et captures téléphone 1080 × 1920 (FR et EN).
// Les captures montrent de vraies parties : une image tirée des enregistrements (scripts/marketing/record.js,
// juste après un verdict) et des captures en direct du site en mode application (?source=android).
// Usage : BASE=http://localhost:3100 REC=dossier_des_enregistrements node scripts/brand/play-store.js
//   (REC contient fr/ et en/, chacun avec les .mp4 et marks.json produits par record.js)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { C, FONTS, mark, ROOT } = require('./kit');

const BASE = process.env.BASE || 'http://localhost:3100';
const REC = process.env.REC;
const OUT = path.join(ROOT, 'store/google-play');
const TMP = path.join(OUT, '.tmp');

const SHOTS = {
  fr: [
    { kind: 'live', url: '/', title: 'Cinq jeux par jour.', sub: 'Une nouvelle édition à minuit, chez vous.' },
    { kind: 'rec', game: 'boussole', at: 2, title: 'Visez juste.', sub: 'Boussole : le vrai cap, sur une Terre ronde.' },
    { kind: 'rec', game: 'globe', t: 11, title: 'Retrouvez le monde.', sub: 'Globe : placez la ville, le globe tourne.' },
    { kind: 'rec', game: 'nuee', t: 17, title: 'Estimez d’un coup d’œil.', sub: 'Nuée : combien de points ? Pas le temps de compter.' },
    { kind: 'rec', game: 'prisme', t: 7.6, title: 'Retenez la couleur.', sub: 'Prisme : vue quelques secondes, recréée de mémoire.' },
    { kind: 'live', url: '/classement', title: 'Comparez-vous.', sub: 'Un classement du jour, le même pour tous.' },
  ],
  en: [
    { kind: 'live', url: '/', title: 'Five games a day.', sub: 'A new edition at your midnight.' },
    { kind: 'rec', game: 'boussole', at: 2, title: 'Aim true.', sub: 'Compass: the real bearing, on a round Earth.' },
    { kind: 'rec', game: 'globe', t: 11, title: 'Find the world.', sub: 'Globe: place the city, the globe spins.' },
    { kind: 'rec', game: 'nuee', t: 17, title: 'Estimate at a glance.', sub: 'Swarm: how many dots? No time to count.' },
    { kind: 'rec', game: 'prisme', t: 7.6, title: 'Remember the colour.', sub: 'Prism: seen for a moment, mixed back from memory.' },
    { kind: 'live', url: '/classement', title: 'See how you rank.', sub: 'One daily leaderboard, the same for everyone.' },
  ],
};

// cadre : fond papier, titre en haut, capture d'écran arrondie dessous
const frame = (img, title, sub) => `<!doctype html><html><head><style>${FONTS}
  body{margin:0;width:1080px;height:1920px;background:${C.paper};font-family:"Instrument Sans Variable",sans-serif;color:${C.ink};overflow:hidden;position:relative}
  .head{padding:110px 96px 0}
  .bars{display:flex;gap:10px;margin-bottom:28px}.bars i{display:block;width:46px;height:12px;border-radius:6px}
  h1{margin:0;font:600 86px/1.04 "Fraunces Variable",serif;letter-spacing:-.025em}
  p{margin:22px 0 0;font-size:40px;line-height:1.3;color:${C.ink2}}
  .shot{margin:64px auto 0;width:820px;border-radius:44px;overflow:hidden;box-shadow:0 2px 0 rgba(0,0,0,.05),0 30px 70px rgba(23,24,28,.18);border:2px solid ${C.line}}
  .shot img{display:block;width:100%}
</style></head><body>
  <div class="head"><div class="bars">${C.fam.map((c) => `<i style="background:${c}"></i>`).join('')}</div>
  <h1>${title}</h1><p>${sub}</p></div>
  <div class="shot"><img src="file://${img}"></div>
</body></html>`;

const feature = (lang) => `<!doctype html><html><head><style>${FONTS}
  body{margin:0;width:1024px;height:500px;background:${C.paper};font-family:"Instrument Sans Variable",sans-serif;color:${C.ink};display:flex;align-items:center;gap:56px;padding:0 84px;box-sizing:border-box;overflow:hidden}
  h1{margin:0;font:600 104px/1 "Fraunces Variable",serif;letter-spacing:-.03em}
  p{margin:18px 0 0;font-size:34px;line-height:1.25;color:${C.ink2};max-width:520px}
  .bars{display:flex;gap:10px;margin-top:30px}.bars i{display:block;width:62px;height:14px;border-radius:7px}
</style></head><body>
  ${mark(250, { frame: true })}
  <div><h1>Cinquain</h1><p>${lang === 'fr' ? 'Cinq jeux courts et originaux, chaque jour.' : 'Five short, original games, every day.'}</p>
  <div class="bars">${C.fam.map((c) => `<i style="background:${c}"></i>`).join('')}</div></div>
</body></html>`;

// image d'une vraie partie : à l'instant `t` (s), ou 0,9 s après le n-ième verdict
function frameFromRecording(lang, game, nth, file, at) {
  const dir = path.join(REC, lang);
  const marks = JSON.parse(fs.readFileSync(path.join(dir, 'marks.json'), 'utf8'))[game];
  const v = marks.filter((e) => e.k === 'verdict');
  const t = at ?? (v[Math.min(nth, v.length - 1)]?.t ?? marks.at(-1).t) + 0.9;
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', path.join(dir, `${game}.mp4`), '-frames:v', '1', file]);
}

// les fichiers locaux (polices, captures) ne se chargent que depuis une page file://
async function render(page, html, file) {
  const f = path.join(TMP, 'page.html');
  fs.writeFileSync(f, html);
  await page.goto('file://' + f, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file });
}

(async () => {
  if (!REC) throw new Error('REC=dossier des enregistrements requis');
  fs.mkdirSync(TMP, { recursive: true });
  const b = await chromium.launch();
  for (const lang of ['fr', 'en']) {
    const live = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: lang === 'fr' ? 'fr-FR' : 'en-GB' });
    const lp = await live.newPage();
    await lp.goto(`${BASE}/?source=android&lang=${lang}`, { waitUntil: 'networkidle' });
    const out = await (await b.newContext({ viewport: { width: 1080, height: 1920 } })).newPage();
    let n = 0;
    for (const s of SHOTS[lang]) {
      const img = path.join(TMP, `${lang}-${++n}.png`);
      if (s.kind === 'live') {
        await lp.goto(BASE + s.url, { waitUntil: 'networkidle' });
        await lp.waitForTimeout(800);
        await lp.screenshot({ path: img });
      } else frameFromRecording(lang, s.game, s.at ?? 0, img, s.t);
      await render(out, frame(img, s.title, s.sub), path.join(OUT, `screenshot-${lang}-${n}.png`));
    }
    await out.setViewportSize({ width: 1024, height: 500 });
    await render(out, feature(lang), path.join(OUT, `feature-graphic-${lang}.png`));
    await live.close();
  }
  await b.close();
  fs.rmSync(TMP, { recursive: true, force: true });
  console.log('✓ visuels Google Play dans store/google-play/');
})().catch((e) => { console.error(e); process.exit(1); });
