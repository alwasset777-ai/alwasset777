// v292: الحاسوب — شعار «مجموعة الوسيط» فالرئيسية كيعمّر العلو ديال الشريط (البحث + المدن)، والمدن كيبداو من بعدو
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  for (const w of [1440, 1000]) {
    const c = await b.newContext({ viewport: { width: w, height: 860 }, serviceWorkers: 'block' });
    await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; } catch (e) { /* */ } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    const m = await p.evaluate(() => {
      const r = s => document.querySelector(s).getBoundingClientRect();
      const t = r('.topbar'), l = r('.topbar .logo-pill.logo-coin'), k = r('.topbar .city-ticker'), q = r('.topbar .search-box');
      return { th: t.height, lt: l.top, lb: l.bottom, lh: l.height, ll: l.left, kr: k.right, kt: k.top, qb: q.bottom };
    });
    // الشعار كيغطي جوج السطور (من فوق البحث حتى لتحت المدن) وما كيخرجش من الشريط
    if (m.lh < 80 || m.lb > m.th || m.lb < m.kt + 18 || m.lt > 12) bad.push(w + ' logo ' + JSON.stringify(m));
    if (m.kr > m.ll - 4) bad.push(w + ' ticker under logo ' + JSON.stringify(m));
    // صفحة أخرى (بلا المدن): الشعار كيرجع للقياس العادي
    await p.evaluate(() => { location.hash = '#/properties'; }); await p.waitForTimeout(1200);
    const h2 = await p.$eval('.topbar .logo-pill.logo-coin', e => e.getBoundingClientRect().height);
    if (h2 > 60) bad.push(w + ' logo big outside home ' + h2);
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
