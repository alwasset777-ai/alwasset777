// v345: «الوسيط GAMES» رجع فخانة «المجموعات» فالرئيسية (ظاهر، الصورة محمّلة، الضغط ← #/game) — الحاسوب والتيليفون
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    const m = await p.evaluate(() => {
      const g = document.querySelector('.grp-strip .grp-game'); if (!g) return null;
      const r = g.getBoundingClientRect(), im = g.querySelector('img');
      return { w: Math.round(r.width), h: Math.round(r.height), vis: getComputedStyle(g).display !== 'none', img: !!(im && im.complete && im.naturalWidth), href: g.getAttribute('href') };
    });
    if (!m) bad.push(w + ' no GAMES'); else if (!m.vis || m.w < 50 || !m.img || m.href !== '#/game') bad.push(w + ' GAMES ' + JSON.stringify(m));
    if (SHOT && m) { await p.$eval('.grp-strip', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await p.screenshot({ path: `${SHOT}/v345-${w}.png` }); }
    if (m && m.vis) { await p.click('.grp-strip .grp-game'); await p.waitForTimeout(900); if (!/#\/game/.test(p.url())) bad.push(w + ' click → ' + p.url()); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
