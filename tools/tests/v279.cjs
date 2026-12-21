// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v279: 🏗️ شركات المقاولات: «خدمة بناء» + «✅ التصنيف والشهادات» (بطاقة وحدة) فـ«إضافة»، النشر، وصفحة «المنتجات والخدمات» بشارة «مصنفة» وبطاقة التصنيف
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/building.webp');
const ins = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
const ROWS = [
  { owner: 'c1', id: 'cert1', agency: 'مقاولة البناء الحديث', phone: '0633333333', city: 'مكناس', photos: [], updated_at: new Date().toISOString(), data: { isCert: true, cls: 'الصنف 3', years: 12, staff: 40, insEnd: ins, sectors: ['بناء فيلات وعمارات'] } },
  { owner: 'c1', id: 's1', agency: 'مقاولة البناء الحديث', phone: '0633333333', city: 'مكناس', photos: ['c1/svc/s1/a.jpg'], updated_at: new Date().toISOString(), data: { title: 'بناء فيلا مفتاح فاليد', cat: 'بناء مفتاح فاليد', pmode: 'للمتر المربع (م²)', price: 4200, delay: 300 } },
  { owner: 'c2', id: 's2', agency: 'مقاولة صغيرة', phone: '0644444444', city: 'فاس', photos: [], updated_at: new Date().toISOString(), data: { title: 'ترميم دار قديمة', cat: 'ترميم', pmode: 'عند الاتصال' } }];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], posts = [];
  // 1) شركة مقاولات
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('ctr: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'C001', name: 'مقاولة الاختبار', phone: '0612345678', kind: 'contractor', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 1, seat_zone: 'ma' }] }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.route(/\/storage\/v1\/object\/w777-catalog/, r => r.fulfill({ status: 200, json: { Key: 'ok' } }));
    await p.route(/\/storage\/v1\/object\/public\/w777-catalog\//, r => r.fulfill({ body: IMG, contentType: 'image/webp' }));
    await p.route(/\/rest\/v1\/w777_services/, r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData() || '{}')); return r.fulfill({ status: 201, body: '' }); } return r.fulfill({ json: ROWS }); });
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-hm=add]'); await p.click('[data-hm=add]'); await p.waitForSelector('.add-drop .ad-it');
    const tiles = await p.$$eval('.add-drop .ad-it b', a => a.map(x => x.textContent.trim()));
    if (tiles[0] !== 'خدمة بناء' || tiles[1] !== 'التصنيف والشهادات' || tiles.some(x => /إضافة عقار/.test(x))) bad.push('tiles ' + tiles.join('|'));
    // التصنيف
    await p.click('.add-drop .ad-it:nth-child(2)'); await p.waitForSelector('#wkf');
    if (!(await p.$eval('#svc-ph', e => e.closest('[hidden]') !== null))) bad.push('cert shows photos');
    await p.selectOption('#wkf [name=cls]', 'الصنف 3'); await p.fill('#wkf [name=years]', '12'); await p.fill('#wkf [name=staff]', '40'); await p.fill('#wkf [name=insEnd]', ins);
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const c1 = posts[posts.length - 1] || {};
    if (c1.kind !== 'contractor' || !(c1.data || {}).isCert || c1.data.cls !== 'الصنف 3' || c1.deleted !== false) bad.push('cert publish ' + JSON.stringify(c1).slice(0, 250));
    // بطاقة وحدة: «جديد» ← كيحل الموجودة
    await p.goto(BASE + '#/work/c_cert/new'); await p.waitForTimeout(900);
    if (/\/new/.test(p.url())) bad.push('single not redirected ' + p.url());
    if ((await p.$eval('#wkf [name=cls]', e => e.value).catch(() => '')) !== 'الصنف 3') bad.push('cert not loaded');
    // خدمة بناء
    await p.goto(BASE + '#/work/c_prod/new'); await p.waitForSelector('#wkf');
    await p.fill('#wkf [name=title]', 'بناء عمارة R+4'); await p.selectOption('#wkf [name=cat]', 'بناء فيلات وعمارات'); await p.fill('#wkf [name=price]', '3800');
    await p.setInputFiles('#svc-file', { name: 'a.webp', mimeType: 'image/webp', buffer: IMG }); await p.waitForSelector('.svc-pi img').catch(() => bad.push('photo'));
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s1 = posts[posts.length - 1] || {};
    if (s1.kind !== 'contractor' || (s1.data || {}).title !== 'بناء عمارة R+4' || (s1.data || {}).isCert || (s1.photos || []).length !== 1) bad.push('svc publish ' + JSON.stringify(s1).slice(0, 250));
    // التبويب
    await p.goto(BASE + '#/contractors/svc'); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('member: no cards'));
    if ((await p.$$eval('.svc-card', a => a.length)) !== 2) bad.push('cert counted as card');
    await p.close();
  }
  // 2) الزائر
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/public\/w777-catalog/.test(u)) return r.fulfill({ body: IMG, contentType: 'image/webp' });
      if (/w777_services/.test(u)) return r.fulfill({ json: /kind=eq\.contractor/.test(u) ? ROWS : [] });
      if (/w777_catalog/.test(u)) return r.fulfill({ json: [] });
      return r.fulfill({ status: 204, body: '' }); });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = '#/contractors/svc'; }); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('visitor: no cards'));
    const cards = await p.$$eval('.svc-card', a => a.map(x => x.textContent));
    if (cards.length !== 2 || !/مصنفة/.test(cards[0]) || /مصنفة/.test(cards[1])) bad.push('badge ' + cards.map(c => c.slice(0, 60)).join(' | '));
    await p.click('.svc-card'); await p.waitForSelector('.modal .svc-cert').catch(() => bad.push('no cert in modal'));
    const cc = await p.$eval('.modal .svc-cert', e => e.textContent).catch(() => '');
    if (!/الصنف 3/.test(cc) || !/12 سنة/.test(cc) || !/40 عامل/.test(cc) || !/مؤمّنة/.test(cc)) bad.push('cert text ' + cc);
    if (SHOT) { await p.waitForTimeout(600); await p.screenshot({ path: SHOT + '/modal.png' }); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
