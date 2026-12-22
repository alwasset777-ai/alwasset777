// v348: لغة منير (#ag-lang) رجعات للرأس حدا السمية — ظاهرة فالتيليفون والحاسوب، التبديل كيخدم
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  for (const [w, h] of [[390, 844], [1280, 900]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' });
    await c.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_open_sound = '0'; });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);
    await p.click('#agent-fab'); await p.waitForSelector('#agent-panel .ag-head #ag-lang', { timeout: 8000 }).catch(() => bad.push(w + ' no lang in head'));
    const r = await p.evaluate(() => { const s = document.querySelector('#ag-lang'), hd = document.querySelector('#agent-panel .ag-head'); if (!s) return null; const a = s.getBoundingClientRect(), H = hd.getBoundingClientRect();
      return { inHead: hd.contains(s), vis: a.width > 40 && a.height > 15 && a.left >= 0 && a.right <= innerWidth && a.top >= H.top - 1 && a.bottom <= H.bottom + 1, n: s.options.length, dup: document.querySelectorAll('#ag-lang').length }; });
    out[w] = r;
    if (!r || !r.inHead || !r.vis || r.n < 19 || r.dup !== 1) bad.push(w + ' ' + JSON.stringify(r));
    await p.selectOption('#ag-lang', 'fr'); await p.waitForTimeout(700);
    if (await p.evaluate(() => localStorage.getItem('w777_agent_lang')) !== 'fr') bad.push(w + ' switch');
    if (SHOT) await p.screenshot({ path: `${SHOT}/v348-${w}.png` });
    await c.close();
  }
  console.log(JSON.stringify({ out, bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
