// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v333: 📍 «القريبين مني» فـالتشطيب/المقاولات/الجمعيات: أول تبويب حتى للزوار، الحرف، الروابط ديال Google Maps (المدينة ← الموقع)، البحث، المنتجات باقية
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = async p => { await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await p.route(/trades-data\.js/, r => r.abort()); /* v366: بلا اللائحة ← الحرف كيحلّو الخريطة (v366b كيجرّب اللائحة) */ await p.context().route(/www\.google\.com\/maps/, r => r.fulfill({ body: 'ok', contentType: 'text/html' })); };
  // 1) الزائر بلا إذن الموقع: المدينة الافتراضية (مكناس)
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    for (const [r, n, first] of [['finishing', 16, 'الألومنيوم'], ['contractors', 10, 'شركات البناء'], ['associations', 4, 'الجمعيات']]) {
      await p.goto(BASE + '#/' + r); await p.waitForSelector('.nb-t', { timeout: 20000 });
      const tabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()));
      if (!/القريبين مني/.test(tabs[0] || '')) bad.push(r + ' first tab ' + tabs);
      const t = await p.$$eval('.nb-t', a => a.map(x => ({ t: x.querySelector('b').textContent, h: x.href })));
      out[r] = t.length;
      if (t.length !== n || !t[0].t.includes(first)) bad.push(r + ' tiles ' + t.length + ' ' + (t[0] && t[0].t));
      if (!t.every(x => /^https:\/\/www\.google\.com\/maps\/search\//.test(x.h) && /Meknes/.test(decodeURIComponent(x.h)))) bad.push(r + ' city links ' + t[0].h);
      if (SHOT && r === 'finishing') await p.screenshot({ path: SHOT + '/nb-fin.png' });
    }
    // المدينة ← فاس
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t');
    await p.selectOption('#nb-f [name=city]', 'fes'); await p.waitForTimeout(200);
    if (!/Fes/.test(decodeURIComponent(await p.$eval('.nb-t', a => a.href)))) bad.push('fes link');
    // البحث الحر ← نافذة Google
    const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 5000 }).catch(() => null), (async () => { await p.fill('#nb-f [name=q]', 'aluminium'); await p.press('#nb-f [name=q]', 'Enter'); })()]);
    if (!pop || !/google\.com\/maps\/search\/aluminium/.test(pop.url())) bad.push('free search ' + (pop && pop.url()));
    if (pop) await pop.close();
    // «المنتجات والخدمات» باقية للزائر
    await p.click('.chips .chip:nth-child(2)'); await p.waitForTimeout(900);
    if (!/المنتجات/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('svc tab');
    await ctx.close();
  }
  // 2) الموقع (GPS) ← الإحداثيات فالرابط
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 34.0209, longitude: -6.8416 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/contractors'); await p.waitForSelector('.nb-t');
    await p.waitForFunction(() => /موقعك/.test((document.querySelector('#nb-from') || {}).textContent || ''), null, { timeout: 8000 }).catch(() => bad.push('auto gps'));
    const h = await p.$eval('.nb-t', a => a.href);
    if (!/@34\.0209\d*,-6\.8416\d*,14z/.test(h)) bad.push('gps link ' + h);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-desk.png' });
    await ctx.close();
  }
  // 3) المشترك: «القريبين مني» + التبويبات القديمة
  {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push('member: ' + e.message)); p.on('dialog', d => d.accept());
    await p.addInitScript(init); await block(p); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    out.mtabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()));
    if (!/القريبين/.test(out.mtabs[0]) || !out.mtabs.some(t => /المنتجات/.test(t)) || !out.mtabs.some(t => /المشتركين/.test(t))) bad.push('member tabs ' + out.mtabs);
    await p.goto(BASE + '#/finishing/svc'); await p.waitForTimeout(1500);
    if (!/المنتجات/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('member svc');
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 }).catch(() => bad.push('notaries still ok'));
    await p.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  console.log(bad.length ? 'FAIL: ' + bad.join(' · ') : 'OK v333');
  await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
