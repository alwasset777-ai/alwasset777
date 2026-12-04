// v287: التحديث المضمون — (1) ذاكرة الخادم (CDN) كتعطي app.js القديم ← الـ Service Worker الجديد كيجيب «?b=vNNN» (الجديد ديما)
//       (2) جهاز فيه app.js قديم وسط ذاكرة نسخة جديدة (الـ SW جديد) ← كيتصلح بوحدو مرة وحدة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/';
const SW = fs.readFileSync(path.join(__dirname, '../../docs/bureau/sw.js'), 'utf8');
const APP = fs.readFileSync(path.join(__dirname, '../../docs/bureau/app.js'), 'utf8');
const REAL = (SW.match(/w777-bureau-(v\d+)/) || [])[1];
const OLDV = 'v' + (+REAL.slice(1) - 1);
const OLD_APP = APP.replace(/const APP_BUILD = 'v\d+'/, `const APP_BUILD = '${OLDV}'`);
const cachedBuild = () => caches.keys().then(ks => Promise.all(ks.filter(k => /^w777-bureau-v/.test(k)).map(async k => { const r = await (await caches.open(k)).match('app.js'); const t = r ? await r.text() : ''; return k + '=' + ((t.match(/const APP_BUILD = '(v\d+)'/) || [])[1] || '-'); })));
async function ctxOf(b, cdnStale) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; window.W777_HEAL_DELAY = 600; window.W777_HEAL_WAIT = 1500; });
  // ذاكرة الخادم القديمة: app.js بلا «?b=» = النسخة القديمة
  if (cdnStale) await ctx.route(/\/bureau\/app\.js(\?.*)?$/, r => { const u = r.request().url(); if (/[?&]b=v\d+/.test(u)) return r.continue(); r.fulfill({ status: 200, contentType: 'application/javascript', body: OLD_APP }); });
  return ctx;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  // 1) الخادم كيعطي القديم بلا «?b=» ← الذاكرة ديال الـ SW فيها الجديد
  {
    const ctx = await ctxOf(b, true); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('1: ' + e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => bad.push('1: no sw'));
    await p.waitForTimeout(1500);
    const cb = await p.evaluate(cachedBuild);
    if (!cb.includes(`w777-bureau-${REAL}=${REAL}`)) bad.push('1: sw cached stale app.js ' + cb.join());
    await ctx.close();
  }
  // 2) app.js قديم وسط ذاكرة جديدة ← إصلاح مرة وحدة ← الكود الجديد
  {
    const ctx = await ctxOf(b, false); const p = await ctx.newPage(); const navs = [];
    p.on('pageerror', e => errs.push('2: ' + e.message)); p.on('framenavigated', f => { if (f === p.mainFrame()) navs.push(f.url()); });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller, null, { timeout: 20000 }).catch(() => bad.push('2: no sw'));
    await F.login(p, BASE); await p.waitForTimeout(1500);
    await p.evaluate(async ([k, body]) => { const c = await caches.open(k); await c.put('app.js', new Response(body, { headers: { 'Content-Type': 'application/javascript' } })); }, ['w777-bureau-' + REAL, OLD_APP]);
    await p.reload(); await p.waitForTimeout(500);
    const before = await p.evaluate(cachedBuild);
    if (!before.includes(`w777-bureau-${REAL}=${OLDV}`)) bad.push('2: setup failed ' + before.join());
    await p.waitForTimeout(12000);
    const after = await p.evaluate(cachedBuild);
    const healed = navs.filter(u => /[?&]u=/.test(u)).length;
    if (healed !== 1) bad.push('2: heal navs ' + healed);
    if (!after.includes(`w777-bureau-${REAL}=${REAL}`)) bad.push('2: still stale ' + after.join());
    // 3) من بعد الإصلاح: ما كاينش دورة
    await p.reload(); await p.waitForTimeout(9000);
    if (navs.filter(u => /[?&]u=/.test(u)).length !== 1) bad.push('3: heal loop');
    await ctx.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
