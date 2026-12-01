// v276: 👁️ زر بحال الآيفون فصفحة العقار — المشتركين (الشبكة)، الزوار (الكتالوج)، وكل صورة: ظاهرة ولا خاصة. المخبّي ما كيتنشرش
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], shared = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.route(/\/rest\/v1\/w777_shared_props/, r => { const q = r.request(); shared.push({ m: q.method(), url: q.url(), body: q.postData() }); r.fulfill({ status: 201, body: '' }); });
  // عقار فيه 3 صور
  await p.evaluate(async () => {
    const DB = window.W777_DB, blob = await (await fetch('game/img/villa.webp')).blob(), media = [];
    for (const n of ['a', 'b', 'c']) { const id = 'vt-' + n; await DB.put('files', { id, owner: 'vt1', kind: 'photo', name: n + '.webp', mime: 'image/webp', size: blob.size, blob, thumb: blob }); media.push({ id, kind: 'photo', name: n + '.webp', mime: 'image/webp', size: blob.size }); }
    await DB.saveRec('properties', { id: 'vt1', ref: 'VT-1', title: 'شقة للتجربة', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMax: 700000, priceUnit: 'درهم', areaTotal: 90, specs: {}, features: [], broker: {}, media, cover: 'vt-a', createdAt: new Date().toISOString() });
    const up = await DB.getMeta('sync_uploaded', {}); ['vt-a', 'vt-b', 'vt-c'].forEach(i => up[i] = 1); await DB.setMeta('sync_uploaded', up);
  });
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = '#/property/vt1'; }); await p.waitForSelector('#vis-card', { timeout: 8000 }).catch(() => bad.push('no visibility card'));
  await p.$eval('#vis-card', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(900);
  const sw = await p.$$eval('#vis-card .ios-sw:not([data-privsw])', a => a.map(i => ({ k: i.dataset.vis || 'ph', on: i.checked, w: i.offsetWidth })));
  if (sw.length !== 5 || sw.filter(x => x.k === 'ph').length !== 3) bad.push('switches ' + JSON.stringify(sw));
  if (!sw[0] || !sw[0].on || sw[0].w < 45) bad.push('network switch default on / size ' + JSON.stringify(sw[0]));
  const green = await p.$eval('#vis-card [data-vis=net]', e => getComputedStyle(e).backgroundColor);
  if (!/101, 196, 102/.test(green)) bad.push('switch not green ' + green);
  if (SHOT) await p.screenshot({ path: SHOT + '/vis-on.png' });
  // صورة ب ← خاصة
  shared.length = 0;
  await p.click('#vis-card [data-visph="vt-b"]'); await p.waitForTimeout(1500);
  const st1 = await p.evaluate(async () => { const r = await window.W777_DB.get('properties', 'vt1'); return r.media.map(m => !!m.hide); });
  if (JSON.stringify(st1) !== '[false,true,false]') bad.push('photo hide not saved ' + st1);
  const post = shared.find(x => x.m === 'POST' && /vt1/.test(x.body || ''));
  if (post && /vt-b/.test(post.body)) bad.push('hidden photo published to network');
  if (!post) bad.push('network not republished ' + JSON.stringify(shared.map(x => x.m)));
  if (!(await p.$eval('[data-visph="vt-b"]', e => e.closest('.vis-pi').classList.contains('off')))) bad.push('photo off style');
  if (!/2/.test(await p.$eval('#vis-n', e => e.textContent))) bad.push('count');
  // العقار ← مخبّي على المشتركين
  shared.length = 0;
  await p.click('#vis-card [data-vis=net]'); await p.waitForTimeout(1500);
  if (!(await p.evaluate(async () => (await window.W777_DB.get('properties', 'vt1')).private === true))) bad.push('private not saved');
  if (!shared.some(x => x.m === 'PATCH' && /deleted/.test(x.body || ''))) bad.push('not removed from network ' + JSON.stringify(shared.map(x => x.m)));
  if (SHOT) await p.screenshot({ path: SHOT + '/vis-off.png' });
  // بعد إعادة الفتح كيبقى كيف خليتيه
  await p.reload(); await p.waitForTimeout(1200); await p.evaluate(() => { location.hash = '#/property/vt1'; }); await p.waitForSelector('#vis-card');
  const sw2 = await p.$$eval('#vis-card .ios-sw:not([data-privsw])', a => a.map(i => i.checked));
  if (JSON.stringify(sw2) !== '[false,false,true,false,true]') bad.push('after reload ' + JSON.stringify(sw2));
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
