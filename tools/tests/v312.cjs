// v312: زر «⬇️ حدّث دابا» فالرئيسية — كيبان ملي sw.js فالخادم أحدث، ما كيبانش فآخر نسخة، والضغط ← تحديث كامل (?u=).
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/';
const SW = fs.readFileSync(path.join(__dirname, '../../docs/bureau/sw.js'), 'utf8');
async function run(b, newer, width) {
  const ctx = await b.newContext({ viewport: { width, height: 844 } });
  // القفل قريب ← الإصلاح الأوتوماتيكي ما كيخدمش هنا (كنجربو غير الزر)
  await ctx.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_heal = 'v999:t:' + Date.now(); });
  await ctx.route(/\/bureau\/sw\.js/, r => {
    const isSw = (r.request().headers()['service-worker'] || '') === 'script';
    r.fulfill({ status: 200, contentType: 'application/javascript', body: isSw || !newer ? SW : SW.replace(/w777-bureau-v\d+/, 'w777-bureau-v999') });
  });
  const p = await ctx.newPage(); const errs = [], navs = []; p.on('pageerror', e => errs.push(e.message));
  p.on('framenavigated', f => { if (f === p.mainFrame()) navs.push(f.url()); });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(2500);
  const pill = await p.evaluate(() => { const b = document.querySelector('#upd-now'); if (!b) return null; const r = b.getBoundingClientRect(); return { t: b.textContent.trim(), w: r.width, vis: r.width > 0 && r.height > 0, fits: r.right <= innerWidth && r.left >= 0 }; });
  if (process.env.SHOT && pill) await p.screenshot({ path: process.env.SHOT + '-' + width + '.png' });
  let clicked = 0;
  if (pill) { await p.click('#upd-now'); await p.waitForTimeout(2500); clicked = navs.filter(u => /[?&]u=/.test(u)).length; }
  await ctx.close(); return { pill, clicked, errs };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [];
  const up = await run(b, true, 390), up2 = await run(b, true, 1200), same = await run(b, false, 390);
  for (const [n, r] of [['phone', up], ['desktop', up2]]) {
    if (!r.pill || !r.pill.vis || !/v999/.test(r.pill.t) || !/حدّث دابا/.test(r.pill.t)) bad.push(n + ' pill ' + JSON.stringify(r.pill));
    else if (!r.pill.fits) bad.push(n + ' pill overflows');
    if (r.clicked < 1) bad.push(n + ' click did not update');
  }
  if (same.pill) bad.push('pill shown when up to date');
  const errs = [...up.errs, ...up2.errs, ...same.errs]; if (errs.length) bad.push('errs ' + errs.join(' | '));
  console.log(JSON.stringify({ bad, up: up.pill, same: !!same.pill })); await b.close(); process.exit(bad.length ? 1 : 0);
})();
