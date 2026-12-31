// Mesure de performance sur mobile (réseau 4G simulé, processeur ralenti ×4) : poids transféré,
// LCP, CLS et temps de blocage. Budgets : LCP < 2,5 s, CLS < 0,1, JS < 350 Ko compressés.
// Usage : BASE=http://localhost:3100 node scripts/e2e/perf.js
const { chromium, devices } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:3100';
const PAGES = ['/', '/classement', '/jeux', '/jeux/boussole', '/premium', '/presse', '/archives'];
const fails = [];

(async () => {
  const b = await chromium.launch();
  for (const path of PAGES) {
    const ctx = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    let bytes = 0, js = 0;
    cdp.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength; });
    const types = new Map();
    cdp.on('Network.responseReceived', (e) => types.set(e.requestId, e.type));
    cdp.on('Network.loadingFinished', (e) => { if (types.get(e.requestId) === 'Script') js += e.encodedDataLength; });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0; window.__tbt = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
    });
    await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls, tbt: window.__tbt }));
    const row = `${path.padEnd(16)} ${(bytes / 1024).toFixed(0).padStart(5)} Ko (JS ${(js / 1024).toFixed(0)} Ko)  LCP ${(m.lcp / 1000).toFixed(2)} s  CLS ${m.cls.toFixed(3)}  TBT ${m.tbt.toFixed(0)} ms`;
    console.log(row);
    if (m.lcp > 2500) fails.push(`${path} : LCP ${(m.lcp / 1000).toFixed(2)} s`);
    if (m.cls > 0.1) fails.push(`${path} : CLS ${m.cls.toFixed(3)}`);
    if (js > 350 * 1024) fails.push(`${path} : JS ${(js / 1024).toFixed(0)} Ko`);
    await ctx.close();
  }
  await b.close();
  console.log(fails.length ? '\nHORS BUDGET :\n' + fails.join('\n') : '\nBudgets respectés.');
  process.exit(fails.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
