// Génère le kit de marque dans public/press/ : node scripts/brand/render.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { C, mark, page, ROOT } = require('./kit');
const OUT = path.join(ROOT, 'public', 'press');
fs.mkdirSync(OUT, { recursive: true });

const word = (size, color = C.ink) => `<span class="display" style="font-size:${size}px;font-weight:620;color:${color};line-height:1">Cinquain</span>`;
const lockup = (s, dark) => `<div style="display:flex;align-items:center;gap:${s * 0.28}px">${mark(s, { dark })}${word(s * 0.78, dark ? C.nightInk : C.ink)}</div>`;
const center = (inner, extra = '') => `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;${extra}">${inner}</div>`;
const bars = (w, dark) => `<div style="display:flex;flex-direction:column;gap:${w * 0.045}px">${[2, 4, 6, 8, 2].map((n, i) => `<div style="height:${w * 0.09}px;width:${(n / 8) * w}px;border-radius:999px;background:${(dark ? C.famDark : C.fam)[i]}"></div>`).join('')}</div>`;

const DOMAIN = process.env.BRAND_DOMAIN || 'cinquain.app';
const FR = 'Cinq jeux. Un jour. Les mêmes pour tous.';
const EN = 'Five games. One day. Everyone plays the same.';

const ITEMS = [
  { name: 'cinquain-mark.png', w: 1024, h: 1024, bg: 'transparent', html: center(mark(1000)) },
  { name: 'cinquain-mark-dark.png', w: 1024, h: 1024, bg: 'transparent', html: center(mark(1000, { dark: true })) },
  { name: 'cinquain-logo.png', w: 1600, h: 480, bg: C.paper, html: center(lockup(260)) },
  { name: 'cinquain-logo-dark.png', w: 1600, h: 480, bg: C.night, html: center(lockup(260, true)) },
  { name: 'cinquain-logo-transparent.png', w: 1600, h: 480, bg: 'transparent', html: center(lockup(260)) },
  // photo de profil des réseaux (affichée en cercle : marge de sécurité)
  { name: 'social-avatar.png', w: 1080, h: 1080, bg: C.ink, html: center(mark(640, { dark: true })) },
  { name: 'social-avatar-light.png', w: 1080, h: 1080, bg: C.paper, html: center(mark(640)) },
  // bannières
  { name: 'banner-x-1500x500.png', w: 1500, h: 500, bg: C.paper, html: `<div style="height:100%;display:flex;align-items:center;justify-content:space-between;padding:0 110px 0 420px">
      <div><div class="display" style="font-size:64px;font-weight:600;line-height:1.05">Cinq jeux. <span class="accent" style="color:${C.fam[3]}">Un jour.</span><br>Les mêmes pour tous.</div><div style="margin-top:18px;font-size:26px;color:${C.muted}">${DOMAIN} · gratuit · 10 minutes</div></div>${bars(260)}</div>` },
  { name: 'banner-youtube-2560x1440.png', w: 2560, h: 1440, bg: C.ink, html: center(`<div style="display:flex;align-items:center;gap:90px;color:${C.nightInk}">${bars(360, true)}<div><div class="display" style="font-size:118px;font-weight:600;line-height:1.02">Cinquain</div><div class="display" style="font-size:58px;margin-top:20px;font-weight:500">Cinq jeux. <span class="accent" style="color:${C.famDark[2]}">Un jour.</span> Les mêmes pour tous.</div></div></div>`) },
  { name: 'banner-linkedin-1584x396.png', w: 1584, h: 396, bg: C.paper, html: `<div style="height:100%;display:flex;align-items:center;gap:60px;padding:0 90px 0 520px">${bars(180)}<div class="display" style="font-size:52px;font-weight:600;line-height:1.1">${EN.replace('One day.', `<span class="accent" style="color:${C.fam[1]}">One day.</span>`)}</div></div>` },
  // affiche (impression A4 à 150 dpi) et visuel carré d'annonce
  { name: 'poster-a4.png', w: 1240, h: 1754, bg: C.paper, html: `<div style="height:100%;padding:120px 110px;display:flex;flex-direction:column;justify-content:space-between">
      ${lockup(110)}
      <div><div class="display" style="font-size:150px;font-weight:600;line-height:.98">Cinq jeux.<br><span class="accent" style="color:${C.fam[3]}">Un jour.</span><br>Les mêmes<br>pour tous.</div>
      <div style="margin-top:50px;font-size:38px;line-height:1.45;color:${C.ink2}">Géographie, perception, histoire, ordres de grandeur, mémoire.<br>Dix minutes par jour. Gratuit, sans inscription.</div></div>
      <div style="display:flex;justify-content:space-between;align-items:flex-end">${bars(330)}<div style="font-size:44px;font-weight:700">${DOMAIN}</div></div></div>` },
  { name: 'announce-square-1080.png', w: 1080, h: 1080, bg: C.paper, html: `<div style="height:100%;padding:100px;display:flex;flex-direction:column;justify-content:space-between">${mark(120)}<div class="display" style="font-size:90px;font-weight:600;line-height:1.02">${FR.replace('Un jour.', `<span class="accent" style="color:${C.fam[1]}">Un jour.</span>`)}</div><div style="font-size:34px;color:${C.muted}">${DOMAIN} — chaque jour à minuit, chez vous</div></div>` },
];

(async () => {
  const browser = await chromium.launch();
  for (const it of ITEMS) {
    const p = await browser.newPage({ viewport: { width: it.w, height: it.h }, deviceScaleFactor: 1 });
    await p.setContent(page(it.html, { w: it.w, h: it.h, bg: it.bg }), { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: path.join(OUT, it.name), omitBackground: it.bg === 'transparent' });
    await p.close();
    console.log('✓', it.name);
  }
  fs.writeFileSync(path.join(OUT, 'cinquain-mark-dark.svg'), mark(512, { dark: true }));
  await browser.close();
})();
