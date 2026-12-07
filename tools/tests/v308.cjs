// v308: صور القائمة الجانبية = نفس صور الرئيسية («مجموعة الوسيط» net-* و«خدمات المجموعة» svc-*)، محمّلة، 36px، وكتبدل مع اللغة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const WANT = { agencies: 'net-agencies', brokers: 'net-brokers', contractors: 'net-contractors', finishing: 'net-finishing', investors: 'net-investors', notaries: 'net-notaries', associations: 'net-associations', stays: 'svc-stays', projects: 'svc-projects', events: 'svc-events', news: 'svc-news', donations: 'svc-donations', disputes: 'svc-disputes', rentals: 'svc-rentals', finance: 'svc-finance', loan: 'svc-loan', map: 'svc-map', learn: 'svc-academy', terms: 'svc-terms', guide: 'guide', matching: 'svc-matching', contracts: 'svc-contracts' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 1100 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
  const read = () => p.$$eval('.sidenav a[data-nav] .em img.hp', a => a.map(i => ({ nav: i.closest('a').dataset.nav, src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0, w: Math.round(i.getBoundingClientRect().width) })));
  let r = await read();
  for (const [nav, f] of Object.entries(WANT)) {
    const x = r.find(y => y.nav === nav);
    if (!x) { bad.push('missing ' + nav); continue; }
    if (!x.src.includes('/' + f + '.webp')) bad.push(nav + ' src ' + x.src);
    if (!x.ok) bad.push(nav + ' not loaded');
    if (x.w && x.w !== 36) bad.push(nav + ' size ' + x.w);
  }
  if (SHOT) { await p.$eval('.sidenav [data-nav=agencies]', e => e.scrollIntoView({ block: 'start' })); await p.screenshot({ path: SHOT + '/v308-side.png', clip: { x: 900, y: 0, width: 380, height: 1100 } }); }
  // الفرنسية ← صور «خدمات المجموعة» بالفرنسية، و«مجموعة الوسيط» بلا كتابة كتبقى
  await p.click('#btn-lang'); await p.waitForTimeout(400); await p.click('.lang-opt[data-lang="fr"]'); await p.waitForTimeout(1500);
  r = await read();
  const st = r.find(y => y.nav === 'stays'), ag = r.find(y => y.nav === 'agencies');
  if (!st || !/l10n\/fr\/svc-stays/.test(st.src)) bad.push('fr stays ' + (st && st.src));
  if (!ag || !/net-agencies/.test(ag.src)) bad.push('fr agencies ' + (ag && ag.src));
  await p.click('#btn-lang'); await p.waitForTimeout(400); await p.click('.lang-opt[data-lang="ar"]'); await p.waitForTimeout(1200);
  console.log(JSON.stringify({ bad, errs, n: r.length })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
