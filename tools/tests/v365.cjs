// v365: 📘 «دليل الاستعمال المصوّر» كيتحسب فـ«📊 المشاركات»: «شارك» ← w777_share_log(tutorial, file)، التحميل ← (tutorial, view)، والسطر فلوحة المدير
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', acceptDownloads: true }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1';
    Object.defineProperty(navigator, 'canShare', { value: d => !!(d && d.files) });
    Object.defineProperty(navigator, 'share', { value: async () => {} });
  });
  await p.route(/googleapis|gstatic/, r => r.abort()); await F.install(p);
  const logs = []; await p.route(/rpc\/w777_share_log/, r => { logs.push(JSON.parse(r.request().postData() || '{}')); r.fulfill({ status: 204, body: '' }); });
  await p.route(/rpc\/w777_share_stats/, r => r.fulfill({ json: [{ kind: 'tutorial', via: 'file', d7: 3, d30: 5, total: 5 }, { kind: 'tutorial', via: 'view', d7: 2, d30: 2, total: 2 }] }));
  await p.goto(BASE); await F.login(p, BASE);
  await p.evaluate(() => { location.hash = '#/guide'; }); await p.waitForTimeout(1500);
  await p.click('[data-share-pdf="tutorial"]'); await p.waitForTimeout(2500);
  if (!logs.some(l => l.p_kind === 'tutorial' && l.p_via === 'file')) bad.push('share not logged ' + JSON.stringify(logs));
  await p.evaluate(() => { const a = document.querySelector('[data-dl-log="tutorial"]'); a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); }); await p.waitForTimeout(800);
  if (!logs.some(l => l.p_kind === 'tutorial' && l.p_via === 'view')) bad.push('download not logged ' + JSON.stringify(logs));
  // لوحة المدير
  await p.evaluate(() => { location.hash = '#/agencies/manage'; }); await p.waitForTimeout(2500);
  const txt = await p.evaluate(() => document.body.innerText);
  if (!/دليل الاستعمال المصوّر/.test(txt)) bad.push('stats label missing');
  console.log(JSON.stringify({ bad, errs, logs }));
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
