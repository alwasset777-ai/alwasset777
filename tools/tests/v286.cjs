// v286: 📣 «شارك فمجموعات الوسيط» فصفحة العقار (واتساب، تيليغرام، فيسبوك: الإعلان كيتنسخ + المجموعة كتتحل)
//       🌐 «الكتالوج» فالقائمة الجانبية ← #/catalog (الرابط العمومي + زر لكل عقار)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const GRP = { wa_group: 'https://chat.whatsapp.com/TESTWA', tg_group: 'https://t.me/+TESTTG', fb_group: 'https://www.facebook.com/groups/testfb' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1';
    window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; };
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push(t); } }, configurable: true });
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [Object.assign({ id: 1, name: 'منير', ai_enabled: true }, GRP)] }));
  await p.route(/\/rest\/v1\/w777_catalog/, r => r.fulfill({ status: 201, body: '[]', contentType: 'application/json' }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(async () => {
    const DB = window.W777_DB;
    await DB.saveRec('properties', { id: 'gs1', ref: 'GS-1', title: 'شقة للمجموعات', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMin: 650000, areaTotal: 90, catalog: true, media: [], createdAt: new Date().toISOString() });
    await DB.saveRec('properties', { id: 'gs2', ref: 'GS-2', title: 'محل بلا كتالوج', status: 'available', transaction: 'rent', type: 'shop', city: 'مكناس', priceMin: 4000, media: [], createdAt: new Date(Date.now() - 864e5).toISOString() });
  });
  await p.reload(); await p.waitForTimeout(1500);

  // 1) صفحة العقار: خانة المجموعات بالثلاثة
  await p.evaluate(() => { location.hash = '#/property/gs1'; }); await p.waitForTimeout(1800);
  const keys = await p.$$eval('#p-grp:not([hidden]) [data-gs]', a => a.map(x => x.dataset.gs));
  if (keys.join() !== 'wa,tg,fb') bad.push('group buttons ' + keys.join());
  if (!(await p.$('#p-cat-go[href="#/catalog"]'))) bad.push('no «👁️ الكتالوج» next to catalog button');
  if (SHOT) { await p.$eval('#p-grp', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/prop-groups.png' }); }
  for (const k of ['wa', 'tg', 'fb']) {
    await p.click(`[data-gs=${k}]`); await p.waitForTimeout(400);
  }
  const st = await p.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice() }));
  if (JSON.stringify(st.o) !== JSON.stringify([GRP.wa_group, GRP.tg_group, GRP.fb_group])) bad.push('opened ' + JSON.stringify(st.o));
  if (st.c.length !== 3 || !st.c.every(t => /catalog\.html\?o=.*#p=gs1/.test(t) && /📸 الصور/.test(t))) bad.push('clip ' + JSON.stringify(st.c.map(t => t.slice(-90))));
  const toast = await p.textContent('#toast, .toast').catch(() => ''); if (!/لصق/.test(toast || '')) bad.push('toast ' + toast);

  // 2) عقار بلا كتالوج: النص بلا رابط + بلا «👁️ الكتالوج»
  await p.evaluate(() => { window.__clip.length = 0; location.hash = '#/property/gs2'; }); await p.waitForTimeout(1500);
  if (await p.$('#p-cat-go')) bad.push('catalog link shown for non-catalog prop');
  await p.click('[data-gs=wa]'); await p.waitForTimeout(400);
  const c2 = await p.evaluate(() => window.__clip.slice());
  if (c2.length !== 1 || /catalog\.html/.test(c2[0])) bad.push('clip2 ' + JSON.stringify(c2));

  // 3) القائمة الجانبية ← «الكتالوج»
  const nav = await p.$('.sidenav a[href="#/catalog"]');
  if (!nav) bad.push('no catalog in sidenav');
  await p.evaluate(() => { location.hash = '#/catalog'; }); await p.waitForTimeout(1200);
  if (!(await p.$('#cat-card .cat-link'))) bad.push('no catalog card');
  const sw = await p.$$eval('[data-catp]', a => a.map(x => x.dataset.catp + ':' + x.checked));
  if (!sw.includes('gs1:true') || !sw.includes('gs2:false')) bad.push('switches ' + sw.join());
  if (SHOT) await p.screenshot({ path: SHOT + '/catalog.png' });
  await p.click('label.cat-row:has([data-catp="gs2"])'); await p.waitForTimeout(1500);
  const cat2 = await p.evaluate(async () => (await window.W777_DB.get('properties', 'gs2')).catalog);
  if (cat2 !== true) bad.push('toggle not saved ' + cat2);
  const active = await p.$eval('.sidenav a[href="#/catalog"]', a => a.classList.contains('active')).catch(() => false);
  if (!active) bad.push('sidenav not active');

  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
