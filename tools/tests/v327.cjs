// v327: الذاكرة ديال النسخة خاسرة (Safari ديال الماك: app.js والصور ما كيتقراوش ← صفحة خاوية و«?»)
// (1) الـ SW كيلقى ملف خاوي فالذاكرة ← كيجيبو من الخادم وكيصلّح الذاكرة، (2) guard.js: app.js ما وصلش ← إصلاح مرة وحدة بلا دورة.
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/';
const REAL = (fs.readFileSync(path.join(__dirname, '../../docs/bureau/sw.js'), 'utf8').match(/w777-bureau-(v\d+)/) || [])[1];
const prep = async (ctx) => {
  await ctx.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  return { p, errs };
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {};
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 800 } }); const { p, errs } = await prep(ctx);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(2500);
    out.ctrl = await p.evaluate(() => !!navigator.serviceWorker.controller);
    if (!out.ctrl) bad.push('no SW');
    // الذاكرة كتخسر: app.js واللوغو والصورة ديال المطابقة خاويين
    out.broke = await p.evaluate(async (v) => {
      const c = await caches.open('w777-bureau-' + v); const u = x => new URL(x, location.href).href; let n = 0;
      for (const [x, t] of [['app.js', 'application/javascript'], ['icons/logo.png?v=13', 'image/png'], ['icons/hub/svc-matching.webp?v=14', 'image/webp']]) {
        if (await c.match(u(x))) n++;
        await c.put(u(x), new Response('', { status: 200, headers: { 'Content-Type': t } }));
      }
      return n;
    }, REAL);
    await p.reload(); await p.waitForTimeout(3500);
    out.after = await p.evaluate(async (v) => {
      const img = s => { const e = document.querySelector(s); return e ? e.naturalWidth : -1; };
      const c = await caches.open('w777-bureau-' + v); const h = await c.match(new URL('app.js', location.href).href);
      return { app: typeof window.W777_TEST !== 'undefined' || !!document.querySelector('#view *'), logo: img('.coin-img'), match: img('img[src*="svc-matching"]'), cached: h ? (await h.blob()).size : 0 };
    }, REAL);
    if (!out.after.app) bad.push('app did not start');
    if (!(out.after.logo > 0)) bad.push('logo broken');
    if (!(out.after.match > 0)) bad.push('hub image broken');
    if (!(out.after.cached > 100000)) bad.push('cache not healed ' + out.after.cached);
    if (errs.length) bad.push('errs ' + errs.join(' | '));
    await ctx.close();
  }
  // (2) بلا SW: app.js ما وصلش ← guard.js كيعاود يحل الصفحة مرة وحدة (بلا دورة)
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 800 }, serviceWorkers: 'block' }); const { p } = await prep(ctx);
    let loads = 0; p.on('load', () => loads++);
    await p.route(/\/bureau\/app\.js/, r => r.abort());
    await p.goto(BASE); await p.waitForTimeout(4000);
    out.loads = loads; out.flag = await p.evaluate(() => !!sessionStorage.w777_rescue);
    if (out.loads !== 2) bad.push('rescue reloads ' + out.loads);
    if (!out.flag) bad.push('rescue flag missing');
    await ctx.close();
  }
  await b.close();
  console.log(JSON.stringify(out));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'PASS v327');
  process.exit(bad.length ? 1 : 0);
})();
