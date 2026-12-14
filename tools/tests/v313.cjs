// v313: الستوريات وشريط الدول فالرئيسية كيبانو دغيا من بعد الفتح (حتى بشبكة بطيئة) — كيبانو من آخر نسخة محفوظة فالجهاز
// ومن بعد كيتجددو من السحابة. القياس: الوقت من إعادة الفتح حتى تبان الأعلام والستوريات.
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const DELAY = +process.env.DELAY || 1500;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  for (const w of [390, 1280]) {
    const c = await b.newContext({ viewport: { width: w, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
    p.on('pageerror', e => errs.push(w + ': ' + e.message));
    await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rpc\/w777_my_status/, r => r.fulfill({ json: { ok: true, admin: true, member: true } }));
    await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
    await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; });
    // أول فتح: كيتسنى السحابة (ماشي محسوب) ← من بعد كتكون نسخة محفوظة
    await p.waitForFunction(() => document.querySelectorAll('#home-flags .fl-item').length > 0, null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(1500);
    // دابا الشبكة بطيئة (بحال التيليفون)
    await p.route(/\/(rest|auth|storage|functions)\/v1\//, async r => { await new Promise(x => setTimeout(x, DELAY)); return r.fallback(); });
    const t0 = Date.now(); await p.reload();
    const tFlags = await p.waitForFunction(() => document.querySelectorAll('#home-flags .fl-item').length > 0, null, { timeout: 30000 }).then(() => Date.now() - t0).catch(() => -1);
    const railSel = w < 960 ? '#hd-rail .pr-item' : '#home-rail .pr-item';
    const tRail = await p.waitForFunction(s => document.querySelectorAll(s).length > 1, railSel, { timeout: 30000 }).then(() => Date.now() - t0).catch(() => -1);
    // من بعد التجديد من السحابة باقيين (ما تمسحوش)
    await p.waitForTimeout(DELAY * 6);
    const after = await p.evaluate(s => ({ fl: document.querySelectorAll('#home-flags .fl-item').length, rail: document.querySelectorAll(s).length }), railSel);
    out[w] = { tFlags, tRail, after };
    if (tFlags < 0 || tFlags > 3000) bad.push(w + ' flags late ' + tFlags);
    if (tRail < 0 || tRail > 3000) bad.push(w + ' rail late ' + tRail);
    if (!after.fl || after.rail < 2) bad.push(w + ' lost after refresh ' + JSON.stringify(after));
    await c.close();
  }
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
