// v298: أيقونات المجموعات قدّام كلمة «المجموعات» على اليمين (الحاسوب والتابليت)، والتيليفون بلا تبديل
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  for (const [w, h] of [[1280, 900], [800, 1000], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    const m = await p.evaluate(() => {
      const wd = document.querySelector('.grp-side > .grp-word2'), lg = document.querySelector('.grp-side .grp-logos');
      if (!wd || !lg) return null; const a = wd.getBoundingClientRect(), l = lg.getBoundingClientRect();
      return { gap: Math.round(a.left - l.right), top: Math.round(l.top - a.bottom), lw: Math.round(l.width) };
    });
    if (!m) bad.push(w + ' no groups strip');
    else if (w > 520 && (m.gap < 0 || m.gap > 40)) bad.push(w + ' logos not next to the word ' + JSON.stringify(m));
    if (SHOT && m) { await p.$eval('.grp-strip', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await p.screenshot({ path: `${SHOT}/v298-${w}.png` }); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
