// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v278: 🛍️ شركة التشطيب: «منتج / خدمة» الأول فـ«إضافة»، الاستمارة (الثمن، الصور، «خاص بيا»)، النشر فـ w777_services، وصفحة «المنتجات والخدمات» للمشتركين والزوار
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/salon.webp');
const ROWS = [
  { owner: 'o1', id: 's1', agency: 'تشطيب النجاح', phone: '0611111111', city: 'مكناس', photos: ['o1/svc/s1/a.jpg'], updated_at: new Date().toISOString(), data: { ptype: 'خدمة', title: 'صباغة داخلية', cat: 'صباغة', pmode: 'للمتر المربع (م²)', price: 35, delay: 5, warranty: 12, desc: 'صباغة بجودة عالية' } },
  { owner: 'o2', id: 's2', agency: 'زليج فاس', phone: '0622222222', city: 'فاس', photos: [], updated_at: new Date().toISOString(), data: { ptype: 'منتج', title: 'زليج بلدي', cat: 'زليج ورخام', pmode: 'من… إلى…', price: 250, priceMax: 600 } }];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], posts = [];
  const stub = async p => {
    await p.route(/\/storage\/v1\/object\/public\/w777-catalog\//, r => r.fulfill({ body: IMG, contentType: 'image/webp' }));
    await p.route(/\/storage\/v1\/object\/w777-catalog/, r => r.fulfill({ status: 200, json: { Key: 'ok' } }));
    await p.route(/\/rest\/v1\/w777_services/, r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData() || '{}')); return r.fulfill({ status: 201, body: '' }); } return r.fulfill({ json: ROWS }); });
  };
  // 1) شركة تشطيب: «منتج / خدمة» الأول + الاستمارة + النشر
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('fin: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'F001', name: 'شركة الاختبار للتشطيب', phone: '0612345678', kind: 'finishing', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 1, seat_zone: 'ma' }] }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await stub(p);
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-hm=add]'); await p.click('[data-hm=add]'); await p.waitForSelector('.add-drop .ad-it');
    const tiles = await p.$$eval('.add-drop .ad-it b', a => a.map(x => x.textContent.trim()));
    if (tiles[0] !== 'منتج / خدمة' || tiles.some(x => /إضافة عقار/.test(x))) bad.push('add tiles ' + tiles.join('|'));
    if (SHOT) await p.screenshot({ path: SHOT + '/add.png' });
    await p.click('.add-drop .ad-it'); await p.waitForSelector('#wkf');
    await p.fill('#wkf [name=title]', 'صباغة داخلية فاخرة'); await p.selectOption('#wkf [name=cat]', 'صباغة'); await p.selectOption('#wkf [name=pmode]', 'للمتر المربع (م²)');
    await p.fill('#wkf [name=price]', '40');
    await p.setInputFiles('#svc-file', { name: 'a.webp', mimeType: 'image/webp', buffer: IMG }); await p.waitForSelector('.svc-pi img', { timeout: 8000 }).catch(() => bad.push('photo not added'));
    const calc = await p.$eval('#wk-calc', e => e.textContent); if (!/40 درهم \/ م²/.test(calc.replace(/ /g, ' '))) bad.push('price text ' + calc);
    if (SHOT) await p.screenshot({ path: SHOT + '/form.png', fullPage: true });
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const b1 = posts[posts.length - 1] || {};
    if (b1.kind !== 'finishing' || b1.deleted !== false || (b1.data || {}).title !== 'صباغة داخلية فاخرة' || (b1.photos || []).length !== 1 || b1.agency !== 'شركة الاختبار للتشطيب') bad.push('publish ' + JSON.stringify(b1).slice(0, 300));
    const it = await p.evaluate(() => { const w = JSON.parse(localStorage.getItem('w777_works_cache') || 'null'); return w; });
    // التعديل: «خاص بيا» ← كيتخبّى
    await p.waitForSelector('.wk-item'); const lst = await p.$eval('.wk-item', e => e.textContent); if (!/منشور/.test(lst)) bad.push('list badge ' + lst);
    await p.click('.wk-item'); await p.waitForSelector('#svc-priv'); await p.click('#svc-priv'); await p.click('#wk-save'); await p.waitForTimeout(1500);
    const b2 = posts[posts.length - 1] || {};
    if (b2.deleted !== true || (b2.photos || []).length) bad.push('private publish ' + JSON.stringify(b2).slice(0, 200));
    if (!/خاص/.test(await p.$eval('.wk-item', e => e.textContent))) bad.push('private badge');
    // صفحة «المنتجات والخدمات» (التبويب الأول)
    await p.goto(BASE + '#/finishing/svc'); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('no service cards (member)'));
    const tab = await p.$eval('.chip.on', e => e.textContent).catch(() => ''); if (!/المنتجات والخدمات/.test(tab)) bad.push('default tab ' + tab);
    if (!(await p.$('a.btn.gold[href^="#/work/f_prod/new"]'))) bad.push('add button for owner');
    await p.close();
  }
  // 2) الزائر (بلا حساب): «شركات التشطيب» ← المنتجات والخدمات مباشرة
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/public\/w777-catalog/.test(u)) return r.fulfill({ body: IMG, contentType: 'image/webp' });
      if (/w777_services/.test(u)) return r.fulfill({ json: ROWS });
      if (/w777_catalog/.test(u)) return r.fulfill({ json: [] });
      return r.fulfill({ status: 204, body: '' }); });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = '#/finishing/svc'; }); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('visitor: no cards'));
    const n = await p.$$eval('.svc-card', a => a.length); if (n !== 2) bad.push('visitor cards ' + n);
    const pr = await p.$$eval('.svc-card .prop-price', a => a.map(x => x.textContent.replace(/ /g, ' ')));
    if (!/35 درهم \/ م²/.test(pr[0] || '') || !/من 250 إلى 600 درهم/.test(pr[1] || '')) bad.push('prices ' + pr);
    await p.click('[data-sct="زليج ورخام"]'); await p.waitForTimeout(200); if ((await p.$$eval('.svc-card', a => a.length)) !== 1) bad.push('category filter');
    await p.click('[data-sct=""]'); await p.click('.svc-card'); await p.waitForSelector('.modal a.wa').catch(() => bad.push('no modal'));
    const wa = await p.$eval('.modal a.wa', e => e.getAttribute('href')).catch(() => ''); if (!/wa\.me\/212611111111/.test(wa)) bad.push('wa ' + wa);
    if (SHOT) await p.screenshot({ path: SHOT + '/visitor-modal.png' });
    await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(m => m.remove()));
    if (SHOT) await p.screenshot({ path: SHOT + '/visitor-list.png' });
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
