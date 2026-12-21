// v341: 🏢 «الوكالات العقارية» ← «كل الوكالات» فالمغرب: ✅ المشتركين + ⚪ غير المشتركين (OpenStreetMap + اللي زادوهم المشتركين)
// الزائر بلا حساب (GPS كازا، فاس، الخريطة) + المشترك/المدير (الدائرة، المشتركين أولاً، قبول وكالة كتسنى، زيد وكالة)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = p => p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort());
  const cards = p => p.$$eval('.ag-cell', a => a.map(c => ({ t: c.querySelector('b').textContent, city: c.querySelector('small').textContent, badge: c.querySelector('.ag-badge').textContent, km: (c.querySelector('.ag-c-km') || {}).textContent || '', map: (c.querySelector('a[href*="google.com/maps"]') || {}).href || '', sub: c.classList.contains('is-sub') })));
  // 1) الزائر: كازا بالـ GPS
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 33.5731, longitude: -7.5898 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    await p.route(/w777_agency_list/, r => r.fulfill({ json: [{ id: 5, name: 'وكالة النخيل التجريبية', city: 'مراكش', phone: '0524000000', addr: 'جليز', status: 'ok', added_by: null }, { id: 6, name: 'وكالة بلا رقم زقزق', city: 'مراكش', phone: null, addr: '', status: 'ok', added_by: null }] }));
    await p.goto(BASE + '#/agencies/list'); await p.waitForSelector('.ag-cell', { timeout: 20000 });
    out.tabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()));
    if (!/كل الوكالات/.test(out.tabs[0] || '')) bad.push('first tab ' + out.tabs);
    await p.waitForFunction(() => /موقعك/.test((document.querySelector('#ag-from') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => bad.push('auto gps'));
    let c = await cards(p); out.gps = c.slice(0, 2);
    if (!c.length || !/الدار البيضاء/.test(c[0].city)) bad.push('nearest not Casablanca ' + (c[0] && c[0].city));
    if (!c[0].km || !c[0].map || !/غير مشتركة/.test(c[0].badge)) bad.push('card fields ' + JSON.stringify(c[0]));
    out.tot = +(await p.textContent('#ag-tot'));
    if (out.tot < 700) bad.push('total ' + out.tot); // v343: + Overture Maps (v346: غير اللي عندها الهاتف)
    // v346: كل إطار فيه رقم الهاتف، واللي بلا رقم ما كيبانش
    out.noTel = await p.$$eval('#ag-list .ag-cell', a => a.filter(x => !x.querySelector('.ag-c-tel') || !/\d{6}/.test(x.querySelector('.ag-c-tel').textContent.replace(/\D/g, ''))).length);
    if (out.noTel) bad.push('cells without phone ' + out.noTel);
    if (/زقزق/.test(await p.textContent('#ag-list'))) bad.push('no-phone user agency shown');
    // v344: كل الوكالات كيبانو فإطارات فنفس الشبكة (بلا «عرض المزيد»)
    out.cells = await p.$$eval('#ag-list .ag-grid > .ag-cell', a => a.length);
    if (out.cells !== out.tot) bad.push('all cells ' + out.cells + '/' + out.tot);
    out.cols = await p.$eval('.ag-grid', g => getComputedStyle(g).gridTemplateColumns.split(' ').length);
    if (out.cols < 2) bad.push('phone cols ' + out.cols);
    if (await p.$('#ag-more')) bad.push('more btn');
    // المدينة ← فاس
    await p.selectOption('#ag-f [name=city]', 'fes'); await p.waitForTimeout(300);
    c = await cards(p); out.fes = c.length;
    if (c.length < 10 || c.some(x => !/فاس/.test(x.city))) bad.push('fes filter ' + c.length);
    if (!/agence%20immobili%C3%A8re%20F|agence\+immobili|agence%20immobili/.test(await p.getAttribute('#ag-gmap', 'href'))) bad.push('gmap href');
    // اللي زادوهم المشتركين (مقبولين) كيبانو
    await p.selectOption('#ag-f [name=city]', ''); await p.fill('#ag-f [name=q]', 'النخيل التجريبية'); await p.waitForTimeout(300);
    c = await cards(p); if (c.length !== 1 || !/مراكش/.test(c[0].city)) bad.push('user-added ' + JSON.stringify(c));
    // «✅ المشتركين» للزائر خاوية + بلا زر «زيد» (غير «سجّل»)
    await p.fill('#ag-f [name=q]', ''); await p.click('.ag-who a[data-w=sub]'); await p.waitForTimeout(200);
    if ((await cards(p)).length) bad.push('visitor subs');
    if (await p.$('#ag-add')) bad.push('visitor add btn');
    if (SHOT) await p.screenshot({ path: SHOT + '/ag-visit.png' });
    await ctx.close();
  }
  // 2) المشترك/المدير
  {
    const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); p.on('pageerror', e => errs.push('member: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(init); await block(p); await F.install(p);
    const calls = [];
    await p.route(/w777_agency_list|w777_agency_decide|w777_agency_propose/, r => {
      const u = r.request().url(); calls.push(u.split('/').pop().split('?')[0] + ' ' + (r.request().postData() || ''));
      if (/decide/.test(u)) return r.fulfill({ json: true });
      if (/propose/.test(u)) return r.fulfill({ json: 99 });
      return r.fulfill({ json: [{ id: 7, name: 'Agence Test Pending', city: 'مكناس', phone: '0661000000', addr: '', status: 'pending', added_by: null }] });
    });
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    // الدائرة فالقائمة الجانبية ← كل الوكالات
    out.side = await p.getAttribute('.sidenav a[data-nav=agencies]', 'href').catch(() => '');
    if (out.side !== '#/agencies/list') bad.push('sidebar href ' + out.side);
    await p.goto(BASE + '#/agencies/list'); await p.waitForSelector('.ag-cell', { timeout: 20000 });
    await p.selectOption('#ag-f [name=city]', ''); await p.waitForTimeout(300);
    let c = await cards(p); out.first = c[0];
    if (!c[0].sub || !/✅ مشتركة/.test(c[0].badge)) bad.push('subs first');
    out.nsub = c.filter(x => x.sub).length;
    if (out.nsub < 2) bad.push('nsub ' + out.nsub);
    if (!await p.$('.ag-cell.is-sub a[href^="#/agencies/dir?q="]')) bad.push('dir link');
    // ⏳ كتسنى الموافقة ← ✓ قبول
    await p.fill('#ag-f [name=q]', 'Pending'); await p.waitForTimeout(300);
    c = await cards(p);
    if (c.length !== 1 || !/كتسنى/.test(c[0].badge)) bad.push('pending ' + JSON.stringify(c));
    const okBtn = await p.$('.ag-cell [data-ok]');
    if (okBtn) { await okBtn.click(); await p.waitForTimeout(500); c = await cards(p); if (!/غير مشتركة/.test((c[0] || {}).badge || '')) bad.push('after ok'); }
    else bad.push('no ok btn');
    if (!calls.some(x => /decide.*"p_ok":true/.test(x))) bad.push('decide call');
    // ➕ زيد وكالة
    await p.fill('#ag-f [name=q]', ''); await p.click('#ag-add'); await p.waitForSelector('#agp-f');
    await p.fill('#agp-f [name=name]', 'Agence Qwzx Test'); await p.selectOption('#agp-f [name=city]', { label: 'مكناس' }); await p.fill('#agp-f [name=phone]', '0535 11 22 33');
    await p.click('#agp-f button[type=submit]'); await p.waitForTimeout(600);
    if (!calls.some(x => /propose.*Qwzx/.test(x))) bad.push('propose call');
    await p.fill('#ag-f [name=q]', 'Qwzx'); await p.waitForTimeout(300);
    if ((await cards(p)).length !== 1) bad.push('added card');
    if (SHOT) await p.screenshot({ path: SHOT + '/ag-member.png' });
    // «عقارات الشبكة» باقية فـ#/agencies
    await p.goto(BASE + '#/agencies'); await p.waitForTimeout(1500);
    if (!/عقارات الشبكة/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('net tab');
    await p.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  console.log(bad.length ? 'FAIL: ' + bad.join(' · ') : 'OK v341');
  await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
