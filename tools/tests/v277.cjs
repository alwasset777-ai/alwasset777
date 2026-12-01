// v277: 🔒 زر «خاص بيا» فبطاقة كل عقار فاللائحة (وفصفحة العقار): مشعول ← ما كيبانش للآخرين (الشبكة + الكتالوج)، الضغط ما كيحلّش الصفحة، والطفي كيرجع كيف كان
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], shared = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.route(/\/rest\/v1\/w777_shared_props/, r => { const q = r.request(); shared.push({ m: q.method(), body: q.postData() }); r.fulfill({ status: 201, body: '' }); });
  await p.route(/\/rest\/v1\/w777_catalog/, r => r.fulfill({ status: 201, body: '[]', contentType: 'application/json' }));
  await p.evaluate(async () => {
    const DB = window.W777_DB, blob = await (await fetch('game/img/villa.webp')).blob();
    await DB.put('files', { id: 'pv-a', owner: 'pv1', kind: 'photo', name: 'a.webp', mime: 'image/webp', size: blob.size, blob, thumb: blob });
    await DB.saveRec('properties', { id: 'pv1', ref: 'PV-1', title: 'شقة خاصة؟', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMax: 700000, priceUnit: 'درهم', areaTotal: 90, specs: {}, features: [], broker: {}, catalog: true,
      media: [{ id: 'pv-a', kind: 'photo', name: 'a.webp', mime: 'image/webp', size: blob.size }], cover: 'pv-a', createdAt: new Date(Date.now() + 864e5).toISOString() });
  });
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = '#/properties'; }); await p.waitForTimeout(1500);
  const sel = '.prop-card[href="#/property/pv1"] [data-privsw]';
  if (!(await p.$(sel))) bad.push('no switch on card');
  else {
    if ((await p.$eval(sel, e => e.getAttribute('aria-checked'))) !== 'false') bad.push('default should be off (visible)');
    await p.$eval(sel, e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
    shared.length = 0;
    await p.click(sel); await p.waitForTimeout(1500);
    if (!/#\/properties/.test(p.url())) bad.push('switch navigated ' + p.url());
    if ((await p.$eval(sel, e => e.getAttribute('aria-checked'))) !== 'true') bad.push('switch not on');
    const r = await p.evaluate(async () => { const x = await window.W777_DB.get('properties', 'pv1'); return { pr: x.private, cat: x.catalog, was: x.catWas }; });
    if (r.pr !== true || r.cat !== false || r.was !== true) bad.push('saved ' + JSON.stringify(r));
    if (!(await p.$('.prop-card[href="#/property/pv1"] .priv-b'))) bad.push('no 🔒 badge');
    const green = await p.$eval(sel, e => getComputedStyle(e).backgroundColor);
    if (!/101, 196, 102/.test(green)) bad.push('not green when on ' + green);
    if (SHOT) await p.screenshot({ path: SHOT + '/card-on.png' });
    // صفحة العقار: نفس الحالة فوق
    await p.evaluate(() => { location.hash = '#/property/pv1'; }); await p.waitForSelector('#vis-card');
    if ((await p.$eval('#vis-card [data-privsw]', e => e.getAttribute('aria-checked'))) !== 'true') bad.push('page master not on');
    const subs = await p.$$eval('#vis-card [data-vis]', a => a.map(i => i.checked));
    if (JSON.stringify(subs) !== '[false,false]') bad.push('page subs ' + subs);
    // طفي من الصفحة ← كيرجع ظاهر للمشتركين والكتالوج كيف كان
    await p.$eval('#vis-card', e => e.scrollIntoView({ block: 'center' })); await p.click('#vis-card [data-privsw]'); await p.waitForTimeout(1200);
    const r2 = await p.evaluate(async () => { const x = await window.W777_DB.get('properties', 'pv1'); return { pr: !!x.private, cat: x.catalog, was: !!x.catWas }; });
    if (r2.pr || r2.cat !== true || r2.was) bad.push('restore ' + JSON.stringify(r2));
    const subs2 = await p.$$eval('#vis-card [data-vis]', a => a.map(i => i.checked));
    if (JSON.stringify(subs2) !== '[true,true]') bad.push('page subs after ' + subs2);
    if (SHOT) { await p.$eval('#vis-card', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); await p.screenshot({ path: SHOT + '/page-off.png' }); }
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
