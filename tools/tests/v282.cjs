// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v282: 🏘️ الجمعيات السكنية: «مشروع سكني» و«حاجة» كيتنشرو (غير الخانات العامة)، القدام خاصين حتى يختار، الأعضاء خاصين، الزائر
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/building.webp');
const ins = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
const ROWS = [
  { owner: 'a1', id: 's1', agency: 'ودادية النور', phone: '0633333333', city: 'مكناس', photos: [], updated_at: new Date().toISOString(), data: { wt: 'a_proj', title: 'تجزئة النور — 60 بقعة', units: 60, members: 45, land: 'محفظة', stage: 'الدراسات والرخص', contrib: 180000, open: 'مفتوح', desc: 'بقع 120 م²' } },
  { owner: 'a2', id: 's2', agency: 'تعاونية الأمل', phone: '0644444444', city: 'فاس', photos: [], updated_at: new Date().toISOString(), data: { wt: 'a_need', title: 'كنقلبو على: مقاول — فاس', cat: 'مقاول', budget: 5000000 } }];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], posts = [];
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('not: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'A001', name: 'جمعية الاختبار', phone: '0612345678', kind: 'association', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 1, seat_zone: 'ma' }] }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.route(/\/rest\/v1\/w777_services/, r => { const q = r.request(); if (q.method() === 'POST') { posts.push(JSON.parse(q.postData() || '{}')); return r.fulfill({ status: 201, body: '' }); } return r.fulfill({ json: ROWS }); });
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-hm=add]'); await p.click('[data-hm=add]'); await p.waitForSelector('.add-drop .ad-it');
    const tiles = await p.$$eval('.add-drop .ad-it b', a => a.map(x => x.textContent.trim()));
    if (!tiles.includes('مشروع سكني') || !tiles.includes('حاجة للجمعية')) bad.push('tiles ' + tiles.join('|'));
    await p.goto(BASE + '#/work/a_proj/new'); await p.waitForSelector('#wkf');
    if ((await p.$eval('#svc-priv', e => e.getAttribute('aria-checked'))) !== 'false') bad.push('new should be public');
    await p.fill('#wkf [name=title]', 'مشروع الاختبار'); await p.fill('#wkf [name=units]', '40'); await p.fill('#wkf [name=contrib]', '150000'); await p.fill('#wkf [name=pdesc]', 'شقق اقتصادية');
    await p.evaluate(() => { const d = document.querySelector('#wkf details'); if (d) d.open = true; }); await p.fill('#wkf [name=notary]', 'الموثق السري'); await p.fill('#wkf [name=titre]', '12345/K');
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s1 = posts[posts.length - 1] || {}, d1 = s1.data || {};
    if (s1.kind !== 'association' || d1.wt !== 'a_proj' || d1.contrib !== 150000 && d1.contrib !== '150000' || d1.desc !== 'شقق اقتصادية' || s1.deleted !== false) bad.push('proj publish ' + JSON.stringify(s1).slice(0, 300));
    if (JSON.stringify(d1).match(/السري|12345/)) bad.push('private fields leaked');
    // حاجة «تم» ← ما كتبانش
    await p.goto(BASE + '#/work/a_need/new'); await p.waitForSelector('#wkf'); await p.selectOption('#wkf [name=ntype]', 'موثق'); await p.selectOption('#wkf [name=status]', 'تم');
    await p.click('#wk-save'); await p.waitForTimeout(1500);
    const s2 = posts[posts.length - 1] || {}; if (s2.deleted !== true || (s2.data || {}).wt !== 'a_need') bad.push('need done not hidden ' + JSON.stringify(s2).slice(0, 200));
    // عنصر قديم (قبل v282) ← خاص حتى يطفي الزر
    await p.evaluate(() => window.W777_TEST.saveWork({ id: 'old1', type: 'a_proj', title: 'مشروع قديم', createdAt: new Date().toISOString() }));
    await p.goto(BASE + '#/works?t=a_proj'); await p.waitForTimeout(800);
    const li = await p.$$eval('.wk-item', a => a.map(x => x.textContent).join(' | ')); if (!/مشروع قديم[^|]*خاص/.test(li)) bad.push('old not private in list ' + li.slice(0, 200));
    await p.goto(BASE + '#/work/a_proj/old1'); await p.waitForSelector('#wkf');
    if ((await p.$eval('#svc-priv', e => e.getAttribute('aria-checked'))) !== 'true') bad.push('old should default private');
    // الأعضاء ما عندهمش زر النشر
    await p.goto(BASE + '#/work/a_member/new'); await p.waitForSelector('#wkf'); if (await p.$('#svc-priv')) bad.push('member has publish switch');
    await p.goto(BASE + '#/associations/svc'); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('member: no cards'));
    await p.close();
  }
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/w777_services/.test(u)) return r.fulfill({ json: /kind=eq\.association/.test(u) ? ROWS : [] });
      if (/w777_catalog/.test(u)) return r.fulfill({ json: [] });
      return r.fulfill({ status: 204, body: '' }); });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(1500);
    await p.evaluate(() => { location.hash = '#/associations/svc'; }); await p.waitForSelector('.svc-card', { timeout: 10000 }).catch(() => bad.push('visitor: no cards'));
    const cards = await p.$$eval('.svc-card', a => a.map(x => x.textContent));
    if (cards.length !== 2 || !/المساهمة: 180\D?000 درهم للعضو/.test(cards[0]) || !/مشروع سكني/.test(cards[0]) || !/الميزانية: 5\D?000\D?000/.test(cards[1]) || !/حاجة/.test(cards[1])) bad.push('cards ' + cards.map(c => c.slice(0, 90)).join(' | '));
    await p.click('.svc-card'); await p.waitForSelector('.modal');
    const m = await p.$eval('.modal', e => e.textContent);
    if (!/60 وحدة/.test(m) || !/45 عضو/.test(m) || !/التسجيل مفتوح/.test(m) || !/الدراسات والرخص/.test(m)) bad.push('modal ' + m.slice(0, 200));
    if (SHOT) { await p.waitForTimeout(500); await p.screenshot({ path: SHOT + '/modal.png' }); }
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
