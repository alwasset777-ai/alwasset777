// v337: 🌙 66 دولة (6 مجموعات: + الدول العربية فآسيا)، البحرين 180 موثق (وزارة العدل)، السعودية ← «الدليل الرسمي» + الخريطة بالعربية،
// «القريبين مني» فالإمارات بالعربية، الموقع فالمنامة ← البحرين بوحدو، الأرقام ما مقلوبينش
const { chromium } = require('playwright'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = async p => { await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await p.context().route(/www\.google\.com\/maps/, r => r.fulfill({ body: 'ok', contentType: 'text/html' })); };
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    out.groups = await p.$$eval('#nt-f [name=cc] optgroup', a => a.map(g => g.label + ':' + g.children.length));
    out.n = await p.$$eval('#nt-f [name=cc] option', a => a.length);
    if (out.n !== 66 || out.groups.length !== 6 || !/الدول العربية فآسيا:12/.test(out.groups[5])) bad.push('cc list ' + out.n + ' ' + out.groups);
    const sub = await p.$eval('.page-head, .sec-head, h1', x => x.parentElement.textContent).catch(() => '');
    if (!/66 دولة/.test(sub)) bad.push('subtitle');
    // البحرين ← الدليل الرسمي، المنامة، الهاتف الدولي + واتساب
    await p.selectOption('#nt-f [name=cc]', 'BH'); await p.waitForTimeout(500);
    const src = await p.$eval('#nt-src', x => x.textContent), cnt = parseInt(await p.$eval('#nt-list p', x => x.textContent), 10);
    out.BH = cnt; if (!/وزارة العدل البحرينية/.test(src) || !(cnt >= 170)) bad.push('BH ' + cnt + ' ' + src.slice(0, 90));
    await p.selectOption('#nt-f [name=city]', 'manama'); await p.waitForTimeout(300);
    const bh = await p.$eval('.nt-card', c => ({ t: c.textContent, tel: (c.querySelector('a[href^="tel:"]') || {}).href || '', span: (c.querySelector('a[href^="tel:"] span') || {}).textContent || '', wa: !!c.querySelector('a[href*="wa.me"]') }));
    if (!/المنامة/.test(bh.t) || !/^tel:\+973\d{8}$/.test(bh.tel) || / /.test(bh.span) || !bh.wa) bad.push('BH card ' + JSON.stringify(bh).slice(0, 220));
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-bh.png' });
    // السعودية ← بلا لائحة: «الدليل الرسمي» (mwathiq.sa) + الخريطة بالعربية فجدة
    await p.selectOption('#nt-f [name=cc]', 'SA'); await p.waitForSelector('#nt-dir', { timeout: 8000 }).catch(() => bad.push('SA dir'));
    await p.selectOption('#nt-f [name=city]', 'jeddah'); await p.waitForTimeout(200);
    const sa = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), dir = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/موثق/.test(sa) || !/جدة/.test(sa) || !/السعودية/.test(sa) || !/mwathiq\.sa/.test(dir)) bad.push('SA links ' + sa + ' ' + dir);
    if (!/وزارة العدل السعودية/.test(await p.$eval('#nt-src', x => x.textContent))) bad.push('SA src');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-sa.png' });
    // «القريبين مني»: الإمارات ← بالعربية فدبي
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'AE'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'dubai'); await p.waitForTimeout(200);
    const ae = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/دبي/.test(ae) || !/الإمارات/.test(ae) || /Dubai/.test(ae)) bad.push('AE nearby ' + ae);
    await ctx.close();
  }
  // الموقع فالمنامة ← البحرين بوحدو والأقرب أولاً
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 26.2235, longitude: 50.5876 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'BH' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → BH'));
    out.gpsKm = await p.$$eval('.nt-card .nt-km b', a => a.slice(0, 2).map(x => x.textContent));
    if (!out.gpsKm.length || (/كلم/.test(out.gpsKm[0]) && parseFloat(out.gpsKm[0]) > 8)) bad.push('gps nearest ' + out.gpsKm);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v337');
})();
