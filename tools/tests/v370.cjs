// v370: «عرض المشاريع» — التصويرة ديال كل مشروع + زر الصور + «🏢 من عقاراتي» (الفرص الاستثمارية)
// مقهى للبيع ← فرصة مختارة؛ أرض فلاحية 2 هكتار ← فرصة؛ محل 111 م² ← ممكنة (ما مختاراش)؛ شقة وفيلا ← لا؛ فندق «خاص بيا» ← لا؛ المقهى اللي تزاد ← ما كيعاودش
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const bad = [], out = {}, errs = [], posts = [], ups = [];
  const SHOT = process.env.SHOT;
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', deviceScaleFactor: SHOT ? 2 : 1 }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; if (!window.__AUTO) sessionStorage.w777_pj_auto = '1'; });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  // المشاريع: واحد بالتصويرة + رابط العقار، واحد بلا تصويرة (PDF فقط)
  const ME = F.ME, PROJ = [
    { id: 'aaaaaaaa-0000-4000-8000-000000000001', owner: ME, owner_name: 'مكتب الوسيط', title: 'مقهى قديم مسجل', category: 'مشروع تجاري', city: 'مكناس', amount: 900000, status: 'approved', created_at: new Date().toISOString(),
      files: [{ p: ME + '/x/cafe.jpg', n: 'cafe.jpg', t: 'photo', s: 1000 }, { t: 'prop', id: 'pp-old', ref: 'W777-0700' }] },
    { id: 'aaaaaaaa-0000-4000-8000-000000000002', owner: 'u-other', owner_name: 'مستثمر', title: 'village touristique Ifrane', category: 'مشروع سياحي / فندقي', city: 'إفران', amount: 35000000, status: 'approved', created_at: new Date().toISOString(),
      files: [{ p: 'u-other/y/doc.pdf', n: 'doc.pdf', t: 'pdf', s: 5000 }] }];
  await p.route(/rest\/v1\/w777_projects/, async r => {
    const m = r.request().method();
    if (m === 'POST') { posts.push(JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 201, body: '' }); }
    const u = new URL(r.request().url()); let rows = PROJ.concat(posts.map(x => Object.assign({ owner: ME, created_at: new Date().toISOString() }, x)));
    if (u.searchParams.get('owner')) rows = rows.filter(x => x.owner === ME);
    else if (u.searchParams.get('status') === 'eq.approved') rows = rows.filter(x => x.status === 'approved');
    return r.fulfill({ json: rows });
  });
  await p.route(/storage\/v1\/object\/w777-projects\//, r => { if (r.request().method() === 'POST') ups.push(r.request().url()); return r.fulfill({ json: { Key: 'ok' } }); });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(async base => {
    sessionStorage.w777_gate = '1';
    const DB = window.W777_DB, now = new Date().toISOString(), blob = await (await fetch(base + 'game/img/shop.webp')).blob();
    const ph = async (pid, n) => { const id = 'ph-' + pid; await DB.put('files', { id, owner: pid, kind: 'photo', name: n + '.webp', mime: 'image/webp', size: blob.size, blob, thumb: blob }); return [{ id, kind: 'photo', name: n + '.webp', mime: 'image/webp', size: blob.size }]; };
    const P = [
      ['pp-cafe', 'W777-0801', 'cafe', 'sale', 'مقهى للبيع بحمرية', 120, 1200000, true],
      ['pp-agri', 'W777-0802', 'land_agri', 'sale', 'أرض فلاحية 2 هكتار', 20000, 1500000, true],
      ['pp-shop', 'W777-0803', 'shop', 'sale', 'محل تجاري للبيع 111 م²', 111, 700000, true],
      ['pp-apt', 'W777-0804', 'apartment', 'sale', 'شقة للبيع', 90, 650000, true],
      ['pp-villa', 'W777-0805', 'villa', 'sale', 'فيلا للبيع', 400, 3500000, true],
      ['pp-hotel', 'W777-0806', 'hotel', 'sale', 'فندق خاص', 900, 9000000, true],
      ['pp-old', 'W777-0700', 'cafe', 'sale', 'مقهى قديم مسجل', 100, 900000, true]];
    for (const [id, ref, type, tr, title, area, price, photo] of P) {
      const media = photo ? await ph(id, 'shop') : [];
      await DB.saveRec('properties', { id, ref, type, transaction: tr, status: 'available', city: 'مكناس', district: 'حمرية', title, areaTotal: area, priceMin: price,
        description: 'للتواصل 0612345678 — موقع ممتاز.', owner: { name: 'مالك سري', phone: '0699999999' }, media, cover: media[0] && media[0].id, createdAt: now, updatedAt: now, private: id === 'pp-hotel' || undefined });
    }
    if (window.W777_TEST && window.W777_TEST.loadAll) await window.W777_TEST.loadAll();
  }, BASE);
  // (1) صفحة المشاريع: كل مشروع بتصويرة + زر الصور + زر العقار
  await p.goto(BASE + '#/projects'); await p.waitForTimeout(2500);
  out.cards = await p.evaluate(() => [...document.querySelectorAll('.pj-card')].map(c => ({ t: (c.querySelector('h3') || {}).textContent, img: !!c.querySelector('.pj-cover img'), noimg: !!c.querySelector('.pj-noimg, .pj-city'),
    pics: !!c.querySelector('.pj-pics [data-files]'), prop: (c.querySelector('.pj-pics a') || {}).getAttribute ? c.querySelector('.pj-pics a').getAttribute('href') : '' })));
  if (out.cards.length !== 2 || !out.cards.every(x => x.img)) bad.push('every project shows an image ' + JSON.stringify(out.cards));
  const c1 = out.cards.find(x => /قديم/.test(x.t)) || {}, c2 = out.cards.find(x => /Ifrane/.test(x.t)) || {};
  if (!c1.pics || c1.prop !== '#/property/pp-old') bad.push('photos/prop buttons ' + JSON.stringify(c1));
  out.city = await p.evaluate(() => { const c = [...document.querySelectorAll('.pj-card')].find(x => /Ifrane/.test(x.textContent)); const i = c && c.querySelector('.pj-city img'); return i ? { src: i.getAttribute('src'), ok: i.naturalWidth > 0, tag: (c.querySelector('.pj-city-tag') || {}).textContent } : null; });
  if (!out.city || !/cities\/ifrane/.test(out.city.src) || !out.city.ok || !/إفران/.test(out.city.tag)) bad.push('Ifrane city photo ' + JSON.stringify(out.city));
  await p.click('.pj-card .pj-pics [data-files]'); await p.waitForTimeout(800);
  out.gal = await p.evaluate(() => { const m = document.querySelector('.modal-bg'); return m ? { n: m.querySelectorAll('.pj-gal img').length, prop: !![...m.querySelectorAll('a')].find(a => /العقار وجميع صوره/.test(a.textContent)) } : null; });
  if (!out.gal || out.gal.n !== 1 || !out.gal.prop) bad.push('gallery modal ' + JSON.stringify(out.gal));
  if (SHOT) { await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(x => x.remove())); await p.screenshot({ path: SHOT + '/pj-cards.png' }); }
  await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(x => x.remove()));
  // (2) «🏢 من عقاراتي»
  await p.goto(BASE + '#/projects/props'); await p.waitForTimeout(2500);
  out.list = await p.evaluate(() => [...document.querySelectorAll('[data-pjp]')].map(i => [i.dataset.pjp, i.checked]));
  const L = Object.fromEntries(out.list);
  if (L['pp-cafe'] !== true || L['pp-agri'] !== true) bad.push('good opportunities checked ' + JSON.stringify(out.list));
  if (L['pp-shop'] !== false) bad.push('shop should be "maybe" unchecked ' + JSON.stringify(out.list));
  ['pp-apt', 'pp-villa', 'pp-hotel', 'pp-old'].forEach(k => { if (k in L) bad.push('should not list ' + k); });
  if (SHOT) await p.screenshot({ path: SHOT + '/pj-props.png' });
  await p.click('#pjp-go'); await p.waitForTimeout(20000);
  out.posts = posts.map(x => ({ title: x.title, cat: x.category, amount: x.amount, status: x.status, files: (x.files || []).map(f => f.t), desc: x.description }));
  if (posts.length !== 2) bad.push('2 projects posted ' + JSON.stringify(out.posts));
  const cafe = posts.find(x => /مقهى/.test(x.title)) || {};
  if (cafe.category !== 'مشروع تجاري' || cafe.amount !== 1200000 || cafe.status !== 'approved') bad.push('cafe project fields ' + JSON.stringify(out.posts));
  if (!(cafe.files || []).some(f => f.t === 'photo') || !(cafe.files || []).some(f => f.t === 'prop' && f.id === 'pp-cafe')) bad.push('cafe files: one photo + prop link');
  if ((cafe.files || []).filter(f => f.t === 'photo').length !== 1) bad.push('exactly one photo');
  const all = JSON.stringify(posts);
  if (/0612345678|0699999999|مالك سري/.test(all)) bad.push('owner/phone leaked into project');
  if (ups.filter(u => /\.jpg$/.test(u)).length !== 2 || ups.filter(u => /\.pdf$/.test(u)).length !== 2) bad.push('2 photo + 2 pdf uploads ' + ups.length); // v373: + ملف PDF لكل مشروع
  out.hash = await p.evaluate(() => location.hash);
  // (3) من بعد: «من عقاراتي» ما كيعاودش المقهى والأرض
  await p.goto(BASE + '#/projects/props'); await p.waitForTimeout(2000);
  out.after = await p.evaluate(() => [...document.querySelectorAll('[data-pjp]')].map(i => i.dataset.pjp));
  if (out.after.includes('pp-cafe') || out.after.includes('pp-agri')) bad.push('already added listed again ' + out.after);
  if (errs.length) bad.push('page errors');
  console.log(JSON.stringify({ bad, errs, out }, null, 1));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
