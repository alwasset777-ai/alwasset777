// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v280: 🖋️ الموثقون: «خدمة توثيق» الأولى فـ«إضافة»، الأتعاب (نسبة/ثابت)، الوثائق المطلوبة، النشر، صفحة «المنتجات والخدمات» + 🧮 الحاسبة (المشترك والزائر)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/building.webp');
const ins = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
const ROWS = [
  { owner: 'n1', id: 's1', agency: 'مكتب التوثيق الأمين', phone: '0633333333', city: 'مكناس', photos: [], updated_at: new Date().toISOString(), data: { title: 'عقد بيع شقة محفّظة', cat: 'عقود البيع', pmode: 'نسبة من ثمن العقد (%)', price: 1, delay: 30, docs: 'البطاقة الوطنية، شهادة الملكية' } },
  { owner: 'n2', id: 's2', agency: 'موثقة فاس', phone: '0644444444', city: 'فاس', photos: [], updated_at: new Date().toISOString(), data: { title: 'عقد هبة', cat: 'الهبة والإراثة', pmode: 'ثمن ثابت', price: 4000 } }];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], posts = [];
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('not: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'N001', name: 'موثق الاختبار', phone: '0612345678', kind: 'notary', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 1, seat_zone: 'ma' }] }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.route(/\/rest\/v1\/w777_services/, r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData() || '{}')); return r.fulfill({ status: 201, body: '' }); } return r.fulfill({ json: ROWS }); });
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-hm=add]'); await p.click('[data-hm=add]'); await p.waitForSelector('.add-drop .ad-it');
    const tiles = await p.$$eval('.add-drop .ad-it b', a => a.map(x => x.textContent.trim()));
    if (tiles[0] !== 'خدمة توثيق' || tiles.some(x => /إضافة عقار/.test(x))) bad.push('tiles ' + tiles.join('|'));
    await p.click('.add-drop .ad-it:nth-child(1)'); await p.waitForSelector('#wkf');
    if (await p.$('#wkf [name=warranty]')) bad.push('warranty field');
    const pm = await p.$$eval('#wkf [name=pmode] option', a => a.map(o => o.value).filter(Boolean));
    if (pm.join('|') !== 'ثمن ثابت|نسبة من ثمن العقد (%)|من… إلى…|عند الاتصال') bad.push('pmodes ' + pm.join('|'));
    await p.fill('#wkf [name=title]', 'وعد بالبيع'); await p.selectOption('#wkf [name=cat]', 'الوعد بالبيع');
    await p.selectOption('#wkf [name=pmode]', 'نسبة من ثمن العقد (%)'); await p.fill('#wkf [name=price]', '1.5');
    await p.fill('#wkf [name=docs]', 'البطاقة الوطنية'); await p.waitForTimeout(300);
    const calc = await p.$eval('#wk-calc', e => e.textContent); if (!/1,5% من ثمن العقد/.test(calc)) bad.push('calc ' + calc);
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s1 = posts[posts.length - 1] || {};
    if (s1.kind !== 'notary' || (s1.data || {}).title !== 'وعد بالبيع' || (s1.data || {}).docs !== 'البطاقة الوطنية' || s1.deleted !== false) bad.push('publish ' + JSON.stringify(s1).slice(0, 250));
    // الموثق: الافتراضي «الطلبات الواردة»، والتبويب «المنتجات والخدمات» كاين
    await p.goto(BASE + '#/notaries'); await p.waitForTimeout(1500);
    if (!(await p.$('a[href*="notaries/svc"], [data-tab=svc], .tabs a'))) bad.push('no tabs');
    await p.goto(BASE + '#/notaries/svc'); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('member: no cards'));
    const btn = await p.$eval('.btn.gold', e => e.textContent).catch(() => ''); if (!/زيد خدمة توثيق/.test(btn)) bad.push('add btn ' + btn);
    await p.close();
  }
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/w777_services/.test(u)) return r.fulfill({ json: /kind=eq\.notary/.test(u) ? ROWS : [] });
      if (/w777_catalog/.test(u)) return r.fulfill({ json: [] });
      return r.fulfill({ status: 204, body: '' }); });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = '#/notaries/svc'; }); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('visitor: no cards'));
    const cards = await p.$$eval('.svc-card', a => a.map(x => x.textContent));
    if (cards.length !== 2 || !/1% من ثمن العقد/.test(cards[0]) || !/4\D?000 درهم/.test(cards[1])) bad.push('cards ' + cards.map(c => c.slice(0, 80)).join(' | '));
    await p.click('.svc-card'); await p.waitForSelector('.modal .svc-docs').catch(() => bad.push('no docs in modal'));
    if (!/شهادة الملكية/.test(await p.$eval('.modal .svc-docs', e => e.textContent).catch(() => ''))) bad.push('docs text');
    if (SHOT) { await p.waitForTimeout(500); await p.screenshot({ path: SHOT + '/modal.png' }); }
    await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal-bg, .modal').forEach(m => m.remove()));
    await p.click('#svc-calc'); await p.waitForSelector('#fm-c');
    await p.fill('#fm-c [name=price]', '1000000'); await p.waitForTimeout(400);
    const r = await p.$eval('#fm-r', e => e.textContent);
    if (!/40\D?000/.test(r) || !/15\D?100/.test(r)) bad.push('fees ' + r.slice(0, 200));
    if (SHOT) await p.screenshot({ path: SHOT + '/calc.png' });
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
