// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v332: 📜 «الموثقون» ← لائحة كل الموثقين فالمغرب (الدليل الرسمي) من الأقرب: المدينة، الموقع (GPS)، المسافة، الخريطة، الهاتف، البحث، المزيد
// الزائر بلا حساب + المشترك (التبويبات القديمة باقية)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = p => p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort());
  const cards = p => p.$$eval('.nt-card', a => a.map(c => ({ t: c.querySelector('b').textContent, city: c.querySelector('small').textContent, km: (c.querySelector('.nt-km b') || {}).textContent || '', map: (c.querySelector('a[href*="google.com/maps"]') || {}).href || '', tel: (c.querySelector('a[href^="tel:"]') || {}).href || '' })));
  // 1) الزائر: كازا بالـ GPS
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 33.5731, longitude: -7.5898 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    out.tabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()));
    if (!/كل الموثقين/.test(out.tabs[0] || '')) bad.push('first tab ' + out.tabs);
    if (!/1759 موثق/.test(await p.textContent('.nt-src'))) bad.push('source count');
    // الإذن معطى ← الموقع أوتوماتيكيا
    await p.waitForFunction(() => /موقعك/.test((document.querySelector('#nt-from') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => bad.push('auto gps'));
    let c = await cards(p); out.gps = c.slice(0, 3);
    if (!c.length || !/الدار البيضاء/.test(c[0].city)) bad.push('nearest not Casablanca ' + (c[0] && c[0].city));
    if (!c[0].km || !c[0].map || !c[0].tel) bad.push('card fields ' + JSON.stringify(c[0]));
    // v217: الهاتف ما يتقلبش (05 22 … ماشي … 22 05)
    const tx = await p.$eval('.nt-card a[href^="tel:"] span', e => { const r = document.createRange(), t = e.firstChild, s = t.textContent, out = []; let i = 0; for (const g of s.split('\u00a0')) { const j = s.indexOf(g, i); r.setStart(t, j); r.setEnd(t, j + g.length); out.push(r.getBoundingClientRect().x); i = j + g.length; } return out; });
    if (tx.length < 3 || tx.some((x, i) => i && x <= tx[i - 1])) bad.push('phone reversed');
    out.n = await p.$$eval('.nt-card', a => a.length);
    if (out.n !== 60) bad.push('page size ' + out.n);
    await p.click('#nt-more'); await p.waitForTimeout(200);
    if (await p.$$eval('.nt-card', a => a.length) !== 120) bad.push('more');
    // مرتبين: المسافة كتطلع
    const kms = (await cards(p)).map(x => parseFloat(x.km.replace(/[^\d.]/g, '')) * (/ م$/.test(x.km) ? 0.001 : 1));
    if (kms.some((k, i) => i && k + 1e-9 < kms[i - 1])) bad.push('not sorted');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-gps.png' });
    // المدينة ← فاس
    await p.selectOption('#nt-f [name=city]', 'fes'); await p.waitForTimeout(300);
    c = await cards(p); out.fes = c.length;
    if (!c.length || c.some(x => !/فاس/.test(x.city))) bad.push('fes filter');
    if (!/وسط فاس/.test(await p.textContent('#nt-from'))) bad.push('from fes');
    // البحث بالحي
    await p.selectOption('#nt-f [name=city]', ''); await p.fill('#nt-f [name=q]', 'oulfa'); await p.waitForTimeout(300);
    c = await cards(p); out.oulfa = c.length;
    if (!c.length) bad.push('search oulfa');
    // تبويب المنتجات كيبان للزائر
    await p.click('.chips .chip:nth-child(2)'); await p.waitForTimeout(800);
    if (!/المنتجات/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('svc tab visitor');
    await ctx.close();
  }
  // 2) بلا إذن الموقع ← مدينة المكتب الافتراضية (مكناس)
  {
    const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); p.on('pageerror', e => errs.push('nogps: ' + e.message));
    await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    const c = await cards(p); out.mek = c.length;
    if (!c.every(x => /مكناس/.test(x.city))) bad.push('default meknes');
    if (!/تقريباً/.test(await p.textContent('.nt-km'))) bad.push('approx label');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-desk.png' });
    await p.close();
  }
  // 3) المشترك: «كل الموثقين» أول تبويب، و«طلباتي» و«المشتركين» باقيين
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('member: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(init); await block(p); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    out.mtabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()));
    if (!out.mtabs.some(t => /طلبات|الطلبات/.test(t)) || !out.mtabs.some(t => /المشتركين/.test(t))) bad.push('member tabs ' + out.mtabs);
    await p.goto(BASE + '#/notaries/dir'); await p.waitForTimeout(1200);
    if (!/المشتركين/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('dir tab');
    await p.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  console.log(bad.length ? 'FAIL: ' + bad.join(' · ') : 'OK v332');
  await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
