// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v281: 💼 المستثمرون: «🎯 طلب استثمار» و«💡 فرصة استثمارية» الأولين فـ«إضافة»، المجهول (بلا اسم ولا رقم ← مكتب الوسيط)، النشر، فلتر النوع، الزائر
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/building.webp');
const ins = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
const ROWS = [
  { owner: 'i1', id: 's1', agency: 'مستثمر — عبر مكتب الوسيط', phone: null, city: 'مكناس', photos: [], updated_at: new Date().toISOString(), data: { wt: 'i_want', anon: true, title: 'كنقلب على عمارة مكرية', cat: 'سكني', mode: 'شراء', price: 3000000, priceMax: 6000000, yield: 7 } },
  { owner: 'i2', id: 's2', agency: 'شركة الاستثمار', phone: '0644444444', city: 'إفران', photos: [], updated_at: new Date().toISOString(), data: { wt: 'i_opp', title: 'فندق صغير — كنقلب على شريك', cat: 'سياحي / فندقي', need: 'شريك', price: 2500000, yield: 12 } }];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], posts = [];
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('not: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'I001', name: 'مستثمر الاختبار', phone: '0612345678', kind: 'investor', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 1, seat_zone: 'ma' }] }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.route(/\/rest\/v1\/w777_services/, r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData() || '{}')); return r.fulfill({ status: 201, body: '' }); } return r.fulfill({ json: ROWS }); });
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-hm=add]'); await p.click('[data-hm=add]'); await p.waitForSelector('.add-drop .ad-it');
    const tiles = await p.$$eval('.add-drop .ad-it b', a => a.map(x => x.textContent.trim()));
    if (tiles[0] !== 'طلب استثمار' || tiles[1] !== 'فرصة استثمارية') bad.push('tiles ' + tiles.join('|'));
    await p.click('.add-drop .ad-it:nth-child(1)'); await p.waitForSelector('#wkf');
    if (!(await p.$eval('#svc-ph', e => e.closest('[hidden]') !== null))) bad.push('want shows photos');
    await p.fill('#wkf [name=title]', 'كنقلب على أرض'); await p.fill('#wkf [name=price]', '1000000'); await p.fill('#wkf [name=priceMax]', '2000000');
    await p.selectOption('#wkf [name=who]', 'مجهول — التواصل عبر مكتب الوسيط'); await p.waitForTimeout(300);
    const calc = await p.$eval('#wk-calc', e => e.textContent); if (!/من 1\D?000\D?000 إلى 2\D?000\D?000/.test(calc)) bad.push('calc ' + calc);
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s1 = posts[posts.length - 1] || {};
    if (s1.kind !== 'investor' || s1.phone !== null || !/مكتب الوسيط/.test(s1.agency) || (s1.data || {}).wt !== 'i_want' || !(s1.data || {}).anon || 'who' in (s1.data || {})) bad.push('anon publish ' + JSON.stringify(s1).slice(0, 300));
    await p.goto(BASE + '#/work/i_opp/new'); await p.waitForSelector('#wkf');
    await p.fill('#wkf [name=title]', 'مشروع سياحي'); await p.fill('#wkf [name=price]', '500000'); await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s2 = posts[posts.length - 1] || {};
    if ((s2.data || {}).wt !== 'i_opp' || s2.phone !== '0612345678' || (s2.data || {}).anon) bad.push('named publish ' + JSON.stringify(s2).slice(0, 300));
    await p.goto(BASE + '#/investors'); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('member: no cards'));
    const btns = await p.$$eval('.btn-row .btn', a => a.map(x => x.textContent.trim()).join('|')); if (!/زيد طلب استثمار/.test(btns) || !/زيد فرصة استثمارية/.test(btns)) bad.push('btns ' + btns);
    await p.close();
  }
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/w777_services/.test(u)) return r.fulfill({ json: /kind=eq\.investor/.test(u) ? ROWS : [] });
      if (/w777_catalog/.test(u)) return r.fulfill({ json: [] });
      return r.fulfill({ status: 204, body: '' }); });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = '#/investors'; }); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('visitor: no cards'));
    const cards = await p.$$eval('.svc-card', a => a.map(x => x.textContent));
    if (cards.length !== 2 || !/الميزانية: من 3\D?000\D?000 إلى 6\D?000\D?000/.test(cards[0]) || !/كيقلب على/.test(cards[0]) || !/المبلغ المطلوب/.test(cards[1]) || !/فرصة/.test(cards[1])) bad.push('cards ' + cards.map(c => c.slice(0, 90)).join(' | '));
    await p.click('[data-swt="i_opp"]'); await p.waitForTimeout(300);
    if ((await p.$$eval('.svc-card', a => a.length)) !== 1) bad.push('type filter');
    await p.click('[data-swt=""]'); await p.waitForTimeout(300);
    await p.click('.svc-card'); await p.waitForSelector('.modal');
    const m = await p.$eval('.modal', e => e.innerHTML);
    if (!/wa\.me\/212777777959/.test(m) || !/فضّل ما يبانش/.test(m) || /tel:/.test(m)) bad.push('anon modal');
    if (SHOT) { await p.waitForTimeout(500); await p.screenshot({ path: SHOT + '/modal.png' }); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
