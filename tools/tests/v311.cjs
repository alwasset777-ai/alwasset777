// v311: التحديث ما يتأخرش — (1) sw.js ما كيجيش من ذاكرة الـ Service Worker، (2) القفل القديم (بلا وقت) ما كيمنعش محاولة جديدة
// والجديد (قريب) كيمنع الدورة، (3) «focus» كيفحص، (4) الإعدادات كتقول «كاينة نسخة أحدث» ولا «عندك آخر نسخة».
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/';
const SW = fs.readFileSync(path.join(__dirname, '../../docs/bureau/sw.js'), 'utf8');
const REAL = (SW.match(/w777-bureau-(v\d+)/) || [])[1];
async function ctxOf(b, newer, heal) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(h => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; window.W777_HEAL_WAIT = 1500; if (h && !sessionStorage.w777_t) { localStorage.w777_heal = h; sessionStorage.w777_t = 1; } }, heal || '');
  const seen = [];
  // الخادم: الـ Service Worker كيتسجّل بالنسخة الحقيقية، والصفحة كتشوف v999 (نسخة جديدة نشرات)
  await ctx.route(/\/bureau\/sw\.js/, r => {
    const isSw = (r.request().headers()['service-worker'] || '') === 'script'; seen.push(r.request().url());
    r.fulfill({ status: 200, contentType: 'application/javascript', body: isSw || !newer ? SW : SW.replace(/w777-bureau-v\d+/, 'w777-bureau-v999') });
  });
  const p = await ctx.newPage(); const errs = [], navs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('framenavigated', f => { if (f === p.mainFrame()) navs.push(f.url()); });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  return { ctx, p, errs, navs, seen };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {};
  // 1) نفس النسخة: sw.js فذاكرة RT قديمة ← الصفحة كتجيب ديال الخادم
  {
    const { ctx, p, errs } = await ctxOf(b, false);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(1500);
    out.ctrl = await p.evaluate(() => !!navigator.serviceWorker.controller);
    out.swFetch = await p.evaluate(async () => { const c = await caches.open('w777-rt-v1'); await c.put(new URL('sw.js', location.href).href, new Response("const CACHE = 'w777-bureau-v100';")); const t = await (await fetch('sw.js')).text(); return (t.match(/w777-bureau-(v\d+)/) || [])[1]; });
    if (out.swFetch !== REAL) bad.push('sw.js from cache ' + out.swFetch);
    await p.goto(BASE + '#/settings?s=app'); await p.waitForTimeout(2500);
    out.okNote = await p.evaluate(() => { const e = document.querySelector('#upd-new'); return e && !e.hidden ? e.textContent.trim() : ''; });
    if (!/آخر نسخة/.test(out.okNote)) bad.push('settings ok note ' + out.okNote);
    if (errs.length) bad.push('errs1 ' + errs.join(' | '));
    await ctx.close();
  }
  // 2) قفل قديم بلا وقت (بحال v307) ← محاولة جديدة؛ و3) قفل قريب ← والو
  for (const [name, lock, want] of [['oldLock', 'v999:abc', 1], ['freshLock', 'v999:abc:' + Date.now(), 0]]) {
    const { ctx, p, errs, navs } = await ctxOf(b, true, lock);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(9500);
    const n = navs.filter(u => /[?&]u=/.test(u)).length; out[name] = n;
    if (want ? n !== 1 : n !== 0) bad.push(name + ' navs ' + n);
    if (errs.length) bad.push(name + ' errs ' + errs.join(' | '));
    await ctx.close();
  }
  // 4) «focus» كيفحص + الإعدادات كتقول «كاينة نسخة أحدث»
  {
    const { ctx, p, errs, seen } = await ctxOf(b, true, 'v999:abc:' + Date.now());
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/settings?s=app'); await p.waitForTimeout(3000);
    out.newNote = await p.evaluate(() => { const e = document.querySelector('#upd-new'); return e && !e.hidden ? e.textContent.trim() : ''; });
    if (!/v999/.test(out.newNote)) bad.push('settings new note ' + out.newNote);
    if (!seen.some(u => /sw\.js\?t=\d+/.test(u))) bad.push('no sw.js?t= request');
    if (errs.length) bad.push('errs4 ' + errs.join(' | '));
    await ctx.close();
  }
  console.log(JSON.stringify({ bad, out })); await b.close(); process.exit(bad.length ? 1 : 0);
})();
