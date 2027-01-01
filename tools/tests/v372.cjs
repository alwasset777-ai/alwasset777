// v372: المشاريع بالمراجع ديال المدير — «عرض المشاريع» — التصويرة ديال كل مشروع + زر الصور + «🏢 من عقاراتي» (الفرص الاستثمارية)
// مقهى للبيع ← فرصة مختارة؛ أرض فلاحية 2 هكتار ← فرصة؛ محل 111 م² ← ممكنة (ما مختاراش)؛ شقة وفيلا ← لا؛ فندق «خاص بيا» ← لا؛ المقهى اللي تزاد ← ما كيعاودش
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const bad = [], out = {}, errs = [], posts = [], ups = [];
  const SHOT = process.env.SHOT;
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', deviceScaleFactor: SHOT ? 2 : 1 }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1';  });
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
      ['pp-cafe', 'W777-0332', 'cafe', 'sale', 'مقهى للبيع بحمرية', 120, 1200000, true],
      ['pp-agri', 'W777-0802', 'land_agri', 'sale', 'أرض فلاحية 2 هكتار', 20000, 1500000, true],
      ['pp-shop', 'W777-0803', 'shop', 'sale', 'محل تجاري للبيع 111 م²', 111, 700000, true],
      ['pp-apt', 'W777-0335', 'apartment', 'sale', 'شقة للبيع', 90, 650000, true],
      ['pp-villa', 'W777-0805', 'villa', 'sale', 'فيلا للبيع', 400, 3500000, true],
      ['pp-hotel', 'W777-0331', 'hotel', 'sale', 'فندق خاص', 900, 9000000, true],
      ['pp-old', 'W777-0700', 'cafe', 'sale', 'مقهى قديم مسجل', 100, 900000, true]];
    for (const [id, ref, type, tr, title, area, price, photo] of P) {
      const media = photo ? await ph(id, 'shop') : [];
      await DB.saveRec('properties', { id, ref, type, transaction: tr, status: 'available', city: 'مكناس', district: 'حمرية', title, areaTotal: area, priceMin: price,
        description: 'للتواصل 0612345678 — موقع ممتاز.', owner: { name: 'مالك سري', phone: '0699999999' }, media, cover: media[0] && media[0].id, createdAt: now, updatedAt: now, private: id === 'pp-hotel' || undefined });
    }
    if (window.W777_TEST && window.W777_TEST.loadAll) await window.W777_TEST.loadAll();
  }, BASE);
  // (1) المدير كيحل «عرض المشاريع» ← غير المراجع ديالو: 0332 (مقهى) و0335 (شقة، اختارها هو)؛ 0331 خاص ← لا؛ 0802 (أرض، ماشي فاللائحة) ← لا
  await p.goto(BASE + '#/projects'); await p.waitForTimeout(22000);
  out.posts = posts.map(x => x.title);
  if (posts.length !== 2 || !posts.some(x => /مقهى للبيع/.test(x.title)) || !posts.some(x => /شقة/.test(x.title))) bad.push('refs auto add ' + JSON.stringify(out.posts));
  if (posts.some(x => /فلاحية|فندق/.test(x.title))) bad.push('added outside list');
  const apt = posts.find(x => /شقة/.test(x.title)) || {}; if (apt.category !== 'مشروع سكني') bad.push('apt category ' + apt.category);
  // (2) «من عقاراتي» ← اللائحة + النتيجة (الخاص، اللي ما لقاش)
  await p.goto(BASE + '#/projects/props'); await p.waitForTimeout(3000);
  out.box = await p.evaluate(() => { const c = document.querySelector('.pjr-card'); return c ? { n: c.querySelectorAll('.pjr-list .chip').length, last: (c.querySelector('.pjr-last') || {}).textContent || '' } : null; });
  if (!out.box || out.box.n !== 26 || !/0331/.test(out.box.last) || !/0328/.test(out.box.last)) bad.push('refs box ' + JSON.stringify(out.box));
  // (3) لصق مرجع جديد ← كيتزاد
  const n0 = posts.length; await p.fill('#pjr-in', 'W777-0802'); await p.click('#pjr-go'); await p.waitForTimeout(15000);
  const nw = posts.slice(n0); if (nw.length !== 1 || !/فلاحية/.test((nw[0] || {}).title)) bad.push('pasted ref ' + JSON.stringify(nw.map(x => x.title)));
  out.mine = await p.evaluate(() => localStorage.w777_pj_refs); if (/"777"/.test(out.mine || '')) bad.push('777 parsed as ref');
  if (SHOT) await p.screenshot({ path: SHOT + '/pjr.png' });
  if (errs.length) bad.push('page errors');
  console.log(JSON.stringify({ bad, errs, out }, null, 1));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
