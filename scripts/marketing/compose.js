// Monte les vidéos verticales (1080×1920, 30 i/s, H.264 + AAC) de la campagne : habillage de marque animé
// (rendu image par image dans Chromium), vraies séquences de jeu enregistrées par record.js, bande-son synthétisée.
// Usage : REC=dossier_des_enregistrements OUT=marketing/videos node scripts/marketing/compose.js [id…]
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const { C, FONTS, mark, ROOT } = require('../brand/kit');
const { writeWav } = require('./audio');
const { VIDEOS } = require('./videos');

const REC = process.env.REC || path.join(ROOT, 'marketing/raw');
const OUT = process.env.OUT || path.join(ROOT, 'marketing/videos');
const TMP = process.env.TMPDIR_VIDEO || path.join(OUT, '.tmp');
const FPS = 30, W = 1080, H = 1920;
// l'écran du téléphone dans la vidéo (la capture fait 1080×1920, réduite à 68 %)
const PH = { x: 173, y: 470, w: 734, h: 1305, r: 46 };
const NM = (p) => 'file://' + path.join(ROOT, 'node_modules', p);
const DOMAIN = process.env.BRAND_DOMAIN || 'cinquain.app';

function timeline(v) {
  let t = 0; const scenes = [];
  for (const s of v.scenes) { const d = s.kind === 'phone' ? (s.to - s.from) / (s.speed || 1) + (s.hold || 0) : s.dur; scenes.push({ ...s, start: t, dur: d }); t += d; }
  return { scenes, dur: t };
}

function overlayHtml(v, tl) {
  const col = C.games[v.game] || C.ink;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}
  html,body{width:${W / 2}px;height:${H / 2}px;overflow:hidden;background:transparent;font-family:var(--sans);color:${C.ink}}
  .layer{position:absolute;inset:0}
  .frame svg{position:absolute;inset:0}
  .cap{position:absolute;left:34px;right:34px;top:62px;text-align:center}
  .cap .k{font:700 15px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:${col};margin-bottom:12px}
  .cap .t{font-family:var(--display);font-weight:600;font-size:39px;line-height:1.06;letter-spacing:-.02em}
  .cap .t em{font-style:italic;font-variation-settings:"SOFT" 100,"WONK" 1;color:${col}}
  .brand{position:absolute;left:0;right:0;top:20px;display:flex;justify-content:center;gap:8px;align-items:center;font:600 15px var(--display);color:${C.ink2}}
  .card{position:absolute;inset:0;background:${C.paper};display:flex;flex-direction:column;justify-content:center;padding:0 46px}
  .card .k{font:700 17px/1 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:${col};margin-bottom:22px}
  .card .t{font-family:var(--display);font-weight:600;font-size:66px;line-height:1.02;letter-spacing:-.03em}
  .card .t em{font-style:italic;font-variation-settings:"SOFT" 100,"WONK" 1;color:${col}}
  .card .s{margin-top:24px;font-size:23px;line-height:1.35;color:${C.ink2}}
  .line{display:block;will-change:transform}
  .outro{align-items:center;text-align:center}
  .outro .name{font-family:var(--display);font-weight:600;font-size:70px;letter-spacing:-.03em;margin-top:18px}
  .outro .tag{font-size:25px;color:${C.ink2};margin-top:10px;line-height:1.35}
  .outro .url{margin-top:34px;display:inline-block;padding:14px 26px;border-radius:999px;background:${C.ink};color:#fff;font:700 24px var(--sans)}
  .outro .fine{margin-top:16px;font-size:16px;color:${C.muted}}
  .bars{display:flex;gap:6px;justify-content:center;margin-top:26px}
  .bars i{display:block;height:8px;border-radius:4px}
  .map{position:absolute;left:0;right:0;top:300px}
  .lbl{font:700 15px var(--sans)}
  </style>
  <script src="${NM('d3-array/dist/d3-array.min.js')}"></script>
  <script src="${NM('d3-geo/dist/d3-geo.min.js')}"></script>
  <script src="${NM('topojson-client/dist/topojson-client.js')}"></script>
  </head><body>
  <div id="root"></div>
  <script>
  const V = ${JSON.stringify(v)}, TL = ${JSON.stringify(tl)}, C = ${JSON.stringify(C)}, PH = ${JSON.stringify(PH)};
  const MARK = ${JSON.stringify(mark(64))}, MARK_S = ${JSON.stringify(mark(26))};
  const DOMAIN = ${JSON.stringify(DOMAIN)};
  const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  const inOut = (x) => { x = Math.min(1, Math.max(0, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  let LAND = null;
  { const j = ${fs.readFileSync(path.join(ROOT, 'node_modules/world-atlas/land-110m.json'), 'utf8')}; LAND = topojson.feature(j, j.objects.land); }
  window.ready = Promise.resolve();
  const half = (n) => n / 2;
  function lines(txt, t, d0 = 0.08) {
    return txt.split('\\n').map((l, i) => { const k = ease((t - i * d0) / 0.45); return '<span class="line" style="opacity:' + k + ';transform:translateY(' + ((1 - k) * 26) + 'px)">' + l + '</span>'; }).join('');
  }
  function frame(alpha) {
    // fond de marque avec la fenêtre du téléphone découpée (la vraie séquence de jeu apparaît dessous)
    const x = half(PH.x), y = half(PH.y), w = half(PH.w), h = half(PH.h), r = half(PH.r);
    const col = C.games[V.game] || C.ink;
    return '<div class="layer frame" style="opacity:' + alpha + '"><svg width="540" height="960"><defs>' +
      '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C.paper + '"/><stop offset="1" stop-color="' + col + '" stop-opacity=".16"/></linearGradient>' +
      '<mask id="m"><rect width="540" height="960" fill="#fff"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="#000"/></mask></defs>' +
      '<rect width="540" height="960" fill="' + C.paper + '" mask="url(#m)"/><rect width="540" height="960" fill="url(#g)" mask="url(#m)"/>' +
      '<rect x="' + (x - 7) + '" y="' + (y - 7) + '" width="' + (w + 14) + '" height="' + (h + 14) + '" rx="' + (r + 7) + '" fill="none" stroke="' + C.ink + '" stroke-width="9"/>' +
      '<rect x="' + (x - 2.5) + '" y="' + (y - 2.5) + '" width="' + (w + 5) + '" height="' + (h + 5) + '" rx="' + (r + 2.5) + '" fill="none" stroke="#2a2c33" stroke-width="1"/>' +
      '</svg></div>';
  }
  function map(t, s) {
    if (!LAND) return '';
    const W = 540, Hh = 420;
    // projection de Mercator (celle des cartes « classiques » : les lignes droites y sont à cap constant)
    const proj = d3.geoMercator().rotate(s.rotate || [0, 0]).fitExtent([[18, 10], [W - 18, Hh - 10]], { type: 'MultiPoint', coordinates: s.extent || [[-128, 18], [24, 76]] });
    proj.clipExtent([[8, 4], [W - 8, Hh - 4]]);
    const path = d3.geoPath(proj);
    const A = s.a, B = s.b; const pa = proj([A.lon, A.lat]), pb = proj([B.lon, B.lat]);
    const gc = { type: 'LineString', coordinates: d3.range(0, 1.0001, 0.01).map(d3.geoInterpolate([A.lon, A.lat], [B.lon, B.lat])) };
    const gcLen = 1400;
    const k1 = inOut((t - 0.5) / 1.1), k2 = inOut((t - 2.0) / 1.6);
    const col = C.games[V.game];
    return '<svg class="map" width="540" height="' + Hh + '" viewBox="0 0 540 ' + Hh + '">' +
      '<rect x="6" y="2" width="528" height="' + (Hh - 4) + '" rx="18" fill="#e9eef0" stroke="' + C.line + '"/>' +
      '<path d="' + path(LAND) + '" fill="#cdd8c4" stroke="#b5c2ab" stroke-width=".6"/>' +
      '<line x1="' + pa[0] + '" y1="' + pa[1] + '" x2="' + (pa[0] + (pb[0] - pa[0]) * k1) + '" y2="' + (pa[1] + (pb[1] - pa[1]) * k1) + '" stroke="' + C.muted + '" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>' +
      '<path d="' + path(gc) + '" fill="none" stroke="' + col + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + gcLen + '" stroke-dashoffset="' + (gcLen * (1 - k2)) + '"/>' +
      '<circle cx="' + pa[0] + '" cy="' + pa[1] + '" r="7" fill="' + C.ink + '"/><circle cx="' + pb[0] + '" cy="' + pb[1] + '" r="7" fill="' + C.ink + '"/>' +
      '<text x="' + (pa[0] - 6) + '" y="' + (pa[1] + 26) + '" text-anchor="middle" class="lbl" fill="' + C.ink + '">' + A.name + '</text>' +
      '<text x="' + (pb[0] + 4) + '" y="' + (pb[1] + 28) + '" text-anchor="middle" class="lbl" fill="' + C.ink + '">' + B.name + '</text>' +
      '<text x="270" y="' + (Hh - 64) + '" text-anchor="middle" class="lbl" fill="' + C.muted + '" opacity="' + k1 + '">' + s.flat + '</text>' +
      '<text x="270" y="44" text-anchor="middle" class="lbl" fill="' + col + '" opacity="' + ease((t - 3.1) / 0.5) + '">' + s.round + '</text>' +
      '</svg>';
  }
  window.render = (t) => {
    const s = TL.scenes.find((x) => t >= x.start && t < x.start + x.dur) || TL.scenes[TL.scenes.length - 1];
    const lt = t - s.start;
    let html = '';
    if (s.kind === 'card' || s.kind === 'map') {
      // sortie : la carte glisse vers le haut pour révéler le téléphone (si la scène suivante en est un)
      const next = TL.scenes[TL.scenes.indexOf(s) + 1];
      const out = next && next.kind === 'phone' ? ease((lt - (s.dur - 0.35)) / 0.35) : 0;
      if (out > 0) html += frame(1);
      html += '<div class="card" style="transform:translateY(' + (-out * 960) + 'px)">' +
        '<div class="brand" style="opacity:' + ease(lt / 0.4) + '">' + MARK_S + ' Cinquain</div>' +
        (s.kicker ? '<div class="k" style="opacity:' + ease(lt / 0.3) + '">' + s.kicker + '</div>' : '') +
        '<div class="t" style="' + (s.kind === 'map' ? 'position:absolute;top:86px;left:46px;right:46px;font-size:46px' : '') + '">' + lines(s.text, lt) + '</div>' +
        (s.sub ? '<div class="s" style="opacity:' + ease((lt - 0.5) / 0.4) + (s.kind === 'map' ? ';position:absolute;top:760px;left:46px;right:46px' : '') + '">' + s.sub + '</div>' : '') +
        (s.kind === 'map' ? map(lt, s) : '') + '</div>';
    } else if (s.kind === 'phone') {
      const first = TL.scenes[TL.scenes.indexOf(s) - 1]?.kind !== 'phone';
      html += frame(1);
      const k = ease(lt / 0.35);
      html += '<div class="brand">' + MARK_S + ' Cinquain</div>';
      html += '<div class="cap" style="opacity:' + k + ';transform:translateY(' + ((1 - k) * 16) + 'px)">' + (s.kicker ? '<div class="k">' + s.kicker + '</div>' : '') + '<div class="t">' + s.text.replace(/\\n/g, '<br>') + '</div></div>';
      void first;
    } else if (s.kind === 'outro') {
      const k = (d) => ease((lt - d) / 0.45);
      html += '<div class="card outro">' + '<div style="transform:scale(' + (0.7 + 0.3 * k(0)) + ');opacity:' + k(0) + '">' + MARK.replace('width="64" height="64"', 'width="150" height="150"') + '</div>' +
        '<div class="name" style="opacity:' + k(0.15) + '">Cinquain</div>' +
        '<div class="tag" style="opacity:' + k(0.3) + '">' + s.text.replace(/\\n/g, '<br>') + '</div>' +
        '<div><span class="url" style="opacity:' + k(0.5) + ';transform:translateY(' + ((1 - k(0.5)) * 12) + 'px)">' + DOMAIN + '</span></div>' +
        (s.sub ? '<div class="fine" style="opacity:' + k(0.7) + '">' + s.sub + '</div>' : '') +
        '<div class="bars">' + C.fam.map((c, i) => '<i style="background:' + c + ';width:' + ([2, 4, 6, 8, 2][i] * 9 * k(0.2 + i * 0.07)) + 'px"></i>').join('') + '</div></div>';
    }
    document.getElementById('root').innerHTML = html;
  };
  </script></body></html>`;
}

async function build(v, browser) {
  const tl = timeline(v);
  const dir = path.join(TMP, v.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(path.join(dir, 'ov'), { recursive: true });
  // 1) habillage, image par image (fond transparent là où passe le jeu)
  fs.writeFileSync(path.join(dir, 'overlay.html'), overlayHtml(v, tl));
  const ctx = await browser.newContext({ viewport: { width: W / 2, height: H / 2 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto('file://' + path.join(dir, 'overlay.html'));
  await page.evaluate(() => window.ready); await page.evaluate(() => document.fonts.ready);
  const n = Math.round(tl.dur * FPS);
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.render(t), i / FPS);
    await page.screenshot({ path: path.join(dir, 'ov', String(i).padStart(5, '0') + '.png'), omitBackground: true });
  }
  await ctx.close();
  // 2) piste « jeu » : chaque séquence est découpée, accélérée si besoin, placée dans l'écran du téléphone
  const inputs = [], filters = [], parts = [];
  const marks = JSON.parse(fs.readFileSync(path.join(REC, v.lang || 'fr', 'marks.json'), 'utf8'));
  const events = [];
  tl.scenes.forEach((s, i) => {
    if (s.kind !== 'phone') { filters.push(`color=c=${C.paper}:s=${W}x${H}:r=${FPS}:d=${s.dur.toFixed(3)},format=yuv420p[p${i}]`); parts.push(`[p${i}]`); events.push({ t: s.start + 0.05, kind: i === 0 ? 'pop' : 'whoosh' }); return; }
    const k = inputs.push(path.join(REC, v.lang || 'fr', `${s.clip}.mp4`)) - 1, sp = s.speed || 1;
    filters.push(`[${k}:v]trim=start=${s.from}:end=${s.to},setpts=(PTS-STARTPTS)/${sp},fps=${FPS},${s.hold ? `tpad=stop_mode=clone:stop_duration=${s.hold},` : ''}scale=${PH.w}:${PH.h}:flags=lanczos,format=yuv420p[c${i}]`);
    filters.push(`color=c=${C.paper}:s=${W}x${H}:r=${FPS}:d=${s.dur.toFixed(3)},format=yuv420p[b${i}]`);
    filters.push(`[b${i}][c${i}]overlay=${PH.x}:${PH.y}:shortest=1[p${i}]`);
    parts.push(`[p${i}]`);
    if (tl.scenes[i - 1]?.kind === 'phone') events.push({ t: s.start, kind: 'tick' }); else events.push({ t: s.start, kind: 'whoosh' });
    for (const m of marks[s.clip] || []) if (m.t >= s.from && m.t < s.to) {
      if (m.k === 'verdict') events.push({ t: s.start + (m.t - s.from) / sp, kind: 'chime' });
      if (m.k === 'summary') events.push({ t: s.start + (m.t - s.from) / sp, kind: 'fanfare' });
    }
    if (s.ticks) for (const x of s.ticks) events.push({ t: s.start + x, kind: 'tick' });
  });
  const outro = tl.scenes.find((s) => s.kind === 'outro'); if (outro) events.push({ t: outro.start + 0.15, kind: 'fanfare' });
  filters.push(`${parts.join('')}concat=n=${parts.length}:v=1:a=0[base]`);
  const ovIn = inputs.length, auIn = inputs.length + 1;
  filters.push(`[base][${ovIn}:v]overlay=0:0:format=auto,format=yuv420p[v]`);
  // 3) bande-son
  const wav = path.join(dir, 'audio.wav');
  writeWav(wav, tl.dur, events, { bpm: v.bpm || 96, seed: v.seed || 3, energy: v.energy ?? 1 });
  const out = path.join(OUT, `${v.id}.mp4`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs.flatMap((f) => ['-i', f]), '-framerate', String(FPS), '-i', path.join(dir, 'ov', '%05d.png'), '-i', wav,
    '-filter_complex', filters.join(';'), '-map', '[v]', '-map', `${auIn}:a`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', '-metadata', `title=Cinquain — ${v.title}`, out], { stdio: 'inherit' });
  // vignette (image d'aperçu) : prise au milieu de la première scène
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(Math.min(tl.dur - 0.1, v.thumbAt ?? 1.6)), '-i', out, '-frames:v', '1', path.join(OUT, `${v.id}.jpg`)]);
  fs.rmSync(dir, { recursive: true, force: true });
  return { id: v.id, dur: tl.dur, file: out };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const ids = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const v of VIDEOS.filter((x) => !ids.length || ids.includes(x.id))) {
    const t0 = Date.now(); const r = await build(v, browser);
    console.log(`✓ ${r.id} ${r.dur.toFixed(1)} s (${((Date.now() - t0) / 1000).toFixed(0)} s de rendu)`);
  }
  await browser.close();
  fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
