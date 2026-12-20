// v325: 🛎️ «طلب خدمة» — الزائر/الزبون كيصيفط الطلب (حتى بلا حساب)، «📋 طلباتي» بالرمز، المهني كيشوف «📥 طلبات الزبناء» بلا الرقم
// ← «📞 تواصل» كيعطي الرقم (w777_sreq_take)، تنبيه الرئيسية، المداخل (السوق، صفحة الخدمات، القائمة، اكتشف)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; };
  const block = p => p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort());
  const REQ = { id: '11111111-2222-4333-8444-555555555555', kind: 'finishing', cat: 'صباغة', city: 'مكناس', details: 'صباغة شقة 90 م² — 3 بيوت وصالون', budget: 6000, urgency: 'week', first_name: 'سعاد', created_at: new Date(Date.now() - 3600e3).toISOString(), expires_at: new Date(Date.now() + 14 * 864e5).toISOString(), takes: 1, status: 'open', mine: false };
  // 1) الزائر (بلا حساب): الاستمارة ← الإرسال ← «طلباتي»
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('visit: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(init); await block(p);
    const calls = [];
    await p.route(/\/rest\/v1\/rpc\/w777_sreq_(submit|status|close)/, async r => {
      const fn = r.request().url().match(/w777_sreq_(\w+)/)[1], body = JSON.parse(r.request().postData() || '{}'), h = r.request().headers();
      calls.push({ fn, body, auth: h.authorization || '' });
      if (fn === 'submit') return r.fulfill({ json: { id: 'r-1', token: 'tok-abc', city_providers: 2, providers: 5 } });
      if (fn === 'status') return r.fulfill({ json: [{ id: 'r-1', kind: 'finishing', cat: 'صباغة', city: 'مكناس', details: 'صباغة شقة', status: 'open', takes: 1, created_at: new Date().toISOString(), expires_at: new Date(Date.now() + 864e6).toISOString(), pros: [{ name: 'لمسة ديكور', phone: '0600000031', at: new Date().toISOString() }] }] });
      return r.fulfill({ json: true });
    });
    await p.goto(BASE + '#/ask?k=finishing&c=' + encodeURIComponent('صباغة')); await p.waitForSelector('#sreq-f', { timeout: 15000 });
    out.kinds = await p.$$eval('.sreq-k input', a => a.map(x => x.value + (x.checked ? '*' : '')));
    if (out.kinds.join() !== 'finishing*,contractor,notary') bad.push('kinds ' + out.kinds);
    if (await p.$eval('#sreq-f [name=cat]', s => s.value) !== 'صباغة') bad.push('cat prefill');
    // تبديل النوع ← الأصناف ديال الموثق
    await p.click('.sreq-k:has(input[value=notary])'); await p.waitForTimeout(200);
    if (!(await p.$$eval('#sreq-f [name=cat] option', o => o.map(x => x.value))).includes('عقود البيع')) bad.push('notary cats');
    await p.click('.sreq-k:has(input[value=finishing])'); await p.selectOption('#sreq-f [name=cat]', 'صباغة');
    await p.fill('#sreq-f [name=city]', 'مكناس'); await p.fill('#sreq-f [name=details]', 'صباغة شقة 90 م²');
    await p.fill('#sreq-f [name=name]', 'سعاد الخيالية'); await p.fill('#sreq-f [name=phone]', '12');
    await p.click('#sreq-send'); await p.waitForTimeout(300);
    if (calls.some(c => c.fn === 'submit')) bad.push('bad phone was sent');
    await p.fill('#sreq-f [name=phone]', '06 00 00 00 99'); await p.fill('#sreq-f [name=budget]', '6000');
    if (SHOT) await p.screenshot({ path: SHOT + '/form.png', fullPage: true });
    await p.click('#sreq-send'); await p.waitForSelector('.sreq-ok', { timeout: 8000 }).catch(() => bad.push('no success card'));
    const sub = calls.find(c => c.fn === 'submit');
    if (!sub || sub.body.p_kind !== 'finishing' || sub.body.p_cat !== 'صباغة' || sub.body.p_city !== 'مكناس' || +sub.body.p_budget !== 6000 || !/^Bearer /.test(sub.auth)) bad.push('submit body ' + JSON.stringify(sub && sub.body));
    out.ok = (await p.textContent('.sreq-ok').catch(() => '')).replace(/\s+/g, ' ').slice(0, 120);
    if (!/2/.test(out.ok)) bad.push('providers count');
    const mine = await p.evaluate(() => JSON.parse(localStorage.w777_sreq_mine || '[]'));
    if (mine[0] && mine[0].t !== 'tok-abc') bad.push('token not saved');
    if (SHOT) await p.screenshot({ path: SHOT + '/ok.png' });
    await p.click('a[href="#/ask?t=mine"]'); await p.waitForSelector('.sreq-card', { timeout: 8000 }).catch(() => bad.push('mine list'));
    const st = calls.filter(c => c.fn === 'status').pop();
    if (!st || !st.body.p_items || st.body.p_items[0].t !== 'tok-abc') bad.push('status items');
    if (!(await p.$('.sreq-pro a[href^="tel:"]'))) bad.push('pro contact');
    await p.click('[data-sr-close]'); await p.waitForTimeout(500);
    const cl = calls.find(c => c.fn === 'close'); if (!cl || cl.body.p_token !== 'tok-abc') bad.push('close token');
    if (SHOT) await p.screenshot({ path: SHOT + '/mine.png', fullPage: true });
    await p.close();
  }
  // 2) المهني (شركة تشطيب): الرئيسية ← التنبيه ← «طلبات الزبناء» بلا رقم ← «📞 تواصل» ← الرقم + واتساب
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('pro: ' + e.message));
    await p.addInitScript(init); await block(p); await F.install(p);
    let takes = 0;
    await p.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await p.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
    await p.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'F001', name: 'شركة الاختبار للتشطيب', phone: '0612345678', kind: 'finishing', city: 'مكناس', active: true, terms_at: new Date().toISOString() }] }));
    await p.route(/\/rest\/v1\/rpc\/w777_sreq_inbox/, r => r.fulfill({ json: [Object.assign({}, REQ, { mine: takes > 0 }), Object.assign({}, REQ, { id: '99999999-2222-4333-8444-555555555555', city: 'فاس', cat: 'زليج ورخام', urgency: 'now' })] }));
    await p.route(/\/rest\/v1\/rpc\/w777_sreq_take/, r => { takes++; return r.fulfill({ json: { name: 'سعاد الخيالية', phone: '0600000099', takes: 2 } }); });
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.evaluate(() => { localStorage.removeItem('w777_sreq_seen'); sessionStorage.removeItem('w777_sreq_n'); sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload();
    await p.waitForSelector('#home-sreq .sreq-home', { timeout: 12000 }).catch(() => bad.push('home alert'));
    out.home = (await p.textContent('#home-sreq').catch(() => '')).trim();
    await p.evaluate(() => { location.hash = '#/ask'; }); await p.waitForSelector('#sri-l .sreq-card', { timeout: 10000 }).catch(() => bad.push('inbox'));
    out.tabs = await p.$$eval('.sreq-tabs a', a => a.map(x => x.textContent.trim()));
    if (!/طلبات الزبناء/.test(out.tabs[0] || '')) bad.push('pro tabs ' + out.tabs);
    // المدينة ديالو مختارة من الأول ← غير طلب مكناس
    out.inbox = await p.$$eval('#sri-l .sreq-card', a => a.length); if (out.inbox !== 1) bad.push('city filter ' + out.inbox);
    // 🔢 «6 000» ماشي «000 6» (v217)
    out.digits = await p.$eval('#sri-l .sreq-card small', el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, x6 = null, x0 = null; const rg = document.createRange();
      while ((n = w.nextNode())) { const s = n.textContent, i = s.indexOf('000'); if (i >= 0) { const j = s.lastIndexOf('6', i); rg.setStart(n, j); rg.setEnd(n, j + 1); x6 = rg.getBoundingClientRect().x; rg.setStart(n, i); rg.setEnd(n, i + 1); x0 = rg.getBoundingClientRect().x; } }
      return { x6, x0, codes: [...el.textContent].filter(c => c.charCodeAt(0) > 0x2000 && c.charCodeAt(0) < 0x2100 || c === '\u00a0').map(c => c.charCodeAt(0).toString(16)) }; });
    if (!(out.digits.x6 < out.digits.x0)) bad.push('digits reversed ' + JSON.stringify(out.digits));
    const txt = await p.textContent('#sri-l'); if (/0600000099/.test(txt)) bad.push('phone leaked before take');
    if (SHOT) await p.screenshot({ path: SHOT + '/inbox.png', fullPage: true });
    await p.click('#sri-l [data-take]'); await p.waitForSelector('.sreq-ph', { timeout: 6000 }).catch(() => bad.push('no phone after take'));
    if (takes !== 1) bad.push('takes ' + takes);
    const wa = await p.getAttribute('#sri-l a[href*="wa.me"]', 'href').catch(() => '');
    if (!/wa\.me\/212600000099/.test(wa || '')) bad.push('wa link ' + wa);
    if (SHOT) await p.screenshot({ path: SHOT + '/taken.png', fullPage: true });
    // كل المدن ← جوج طلبات
    await p.selectOption('#sri-f [name=city]', ''); await p.waitForTimeout(200);
    if (await p.$$eval('#sri-l .sreq-card', a => a.length) !== 2) bad.push('all cities');
    // المداخل
    const side = await p.$$eval('.sidenav a', a => a.map(x => x.getAttribute('href'))); if (!side.includes('#/ask')) bad.push('sidenav');
    await p.evaluate(() => { location.hash = '#/explore'; }); await p.waitForTimeout(900);
    if (!(await p.$('#main a[href="#/ask"]'))) bad.push('explore');
    await p.close();
  }
  // 3) السوق وصفحة الموثقين (زائر) فيهم «ما لقيتيش؟ صيفط طلب»
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('cta: ' + e.message));
    await p.addInitScript(init); await block(p);
    await p.route(/\/rest\/v1\/(w777_services|w777_catalog)/, r => r.fulfill({ json: [] }));
    await p.goto(BASE + '#/market?t=notary'); await p.waitForSelector('.sreq-cta', { timeout: 12000 }).catch(() => bad.push('market cta'));
    if (await p.getAttribute('.sreq-cta', 'href').catch(() => '') !== '#/ask?t=new&k=notary') bad.push('market cta href');
    await p.goto(BASE + '#/notaries/svc'); await p.waitForTimeout(300); await p.reload(); await p.waitForSelector('.sreq-cta', { timeout: 12000 }).catch(() => bad.push('services cta'));
    await p.close();
  }
  console.log(JSON.stringify({ bad, errs, out })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
