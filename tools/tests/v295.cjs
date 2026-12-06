// v295: شعارَي رأس السطرين فالرئيسية (خدمات المجموعة + مجموعة الوسيط): 55px (+20%) وكيدورو عمودياً (logo-turn3)، حتى فالخفيف
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  for (const [w, h] of [[1280, 900], [390, 844]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', reducedMotion: 'reduce' });
    await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    const ic = await p.$$eval('.hrow .hr-ic', a => a.map(x => { const cs = getComputedStyle(x); return { w: x.offsetWidth, a: cs.animationName, d: cs.animationDuration, lite: document.body.classList.contains('lite') }; }));
    if (ic.length !== 2) bad.push(w + ' logos ' + ic.length);
    ic.forEach((x, i) => { if (x.w !== 55 || x.a !== 'logo-turn3' || x.d !== '3s') bad.push(w + ' logo' + i + ' ' + JSON.stringify(x)); });
    // كيدورو بصح: العرض كيتبدل مع الوقت
    const ws = []; for (let i = 0; i < 8; i++) { ws.push(await p.$eval('.hrow[data-hr=svc] .hr-ic', e => Math.round(e.getBoundingClientRect().width))); await p.waitForTimeout(110); }
    if (Math.min(...ws) > 50) bad.push(w + ' not turning ' + ws);
    if (SHOT) { await p.$eval('.hrow', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(1600); await p.screenshot({ path: `${SHOT}/v295-${w}.png` }); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
