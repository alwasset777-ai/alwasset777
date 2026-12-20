// v334: 🌍 10 دول فـ«الموثقين» و«القريبين مني»: اختيار البلاد، الدلائل الرسمية (تونس/الصومال/جزر القمر)، الخريطة للدول بلا دليل،
// لغة البحث حسب البلاد، الموقع (GPS) فتونس ← البلاد كتتبدل بوحدها، الأرقام ما مقلوبينش، والمغرب كيبقى كيف كان
const { chromium } = require('playwright'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = async p => { await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await p.context().route(/www\.google\.com\/maps/, r => r.fulfill({ body: 'ok', contentType: 'text/html' })); };
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    // 1) الموثقين: المغرب افتراضياً، 10 دول فالقائمة
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    out.cc = await p.$$eval('#nt-f [name=cc] option', a => a.map(x => x.value));
    if (out.cc.length < 10 || out.cc.slice(0, 10).join() !== 'MA,DZ,TN,LY,EG,MR,SD,SO,DJ,KM' || out.cc[0] !== 'MA' || (await p.$eval('#nt-f [name=cc]', s => s.value)) !== 'MA') bad.push('cc list ' + out.cc);
    out.ma = await p.$eval('#nt-list p', x => x.textContent);
    // 2) تونس: عدول الإشهاد من وزارة العدل
    await p.selectOption('#nt-f [name=cc]', 'TN'); await p.waitForFunction(() => /وزارة العدل التونسية/.test(document.querySelector('#nt-src').textContent), null, { timeout: 15000 }).catch(() => bad.push('TN src'));
    out.tn = await p.$eval('#nt-list p', x => x.textContent);
    if (!/^1\d{3} /.test(out.tn.replace(/\D+ .*/, ' ').trim() + ' ')) bad.push('TN count ' + out.tn);
    await p.selectOption('#nt-f [name=city]', 'sfax'); await p.waitForTimeout(300);
    const tn1 = await p.$eval('.nt-card', c => ({ t: c.textContent, tel: (c.querySelector('a[href^="tel:"]') || {}).href || '', wa: (c.querySelector('a.wa') || {}).href || '', km: (c.querySelector('.nt-km b') || {}).textContent || '' }));
    if (!/صفاقس/.test(tn1.t) || !/^tel:\+216\d{8}$/.test(tn1.tel)) bad.push('TN card ' + JSON.stringify(tn1).slice(0, 200));
    if (tn1.wa && !/wa\.me\/216\d{8}$/.test(tn1.wa)) bad.push('TN wa ' + tn1.wa);
    // الأرقام ما مقلوبينش (فراغ ثابت بين المجموعات)
    const telTxt = await p.$eval('.nt-card a[href^="tel:"] span', s => s.textContent);
    if (/ /.test(telTxt) || !/^\+216\u00a0\d{2}\u00a0\d{3}\u00a0\d{3}$/.test(telTxt)) bad.push('TN tel text ' + JSON.stringify(telTxt));
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-tn.png' });
    // البلاد كتبقى محفوظة
    await p.reload(); await p.waitForSelector('.nt-card', { timeout: 20000 });
    if ((await p.$eval('#nt-f [name=cc]', s => s.value)) !== 'TN') bad.push('cc saved');
    // 3) الصومال وجزر القمر
    for (const [cc, re, n] of [['SO', /الصومالية/, 300], ['KM', /جزر القمر/, 40]]) {
      await p.selectOption('#nt-f [name=cc]', cc); await p.waitForTimeout(500);
      const src = await p.$eval('#nt-src', x => x.textContent), cnt = parseInt(await p.$eval('#nt-list p', x => x.textContent), 10);
      out[cc] = cnt;
      if (!re.test(src) || !(cnt >= n)) bad.push(cc + ' ' + cnt + ' ' + src.slice(0, 80));
    }
    // 4) مصر: بلا دليل ← زر الخريطة بالعربية «مكتب الشهر العقاري»
    await p.selectOption('#nt-f [name=cc]', 'EG'); await p.waitForSelector('#nt-gmap', { timeout: 8000 }).catch(() => bad.push('EG gmap'));
    await p.selectOption('#nt-f [name=city]', 'alexandria'); await p.waitForTimeout(200);
    const eg = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/الشهر العقاري/.test(eg) || !/الإسكندرية/.test(eg) || !/Egypt/.test(eg)) bad.push('EG link ' + eg);
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-eg.png' });
    // 5) «القريبين مني» كتبع نفس البلاد (مصر ← البحث بالعربية)
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    if ((await p.$eval('#nb-f [name=cc]', s => s.value)) !== 'EG') bad.push('nearby cc');
    await p.selectOption('#nb-f [name=city]', 'cairo'); await p.waitForTimeout(200);
    const h = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/ألوميتال/.test(h) || !/القاهرة/.test(h) || !/Egypt/.test(h)) bad.push('EG nearby ' + h);
    // الصومال ← بالإنجليزية، الجزائر ← بالفرنسية
    await p.selectOption('#nb-f [name=cc]', 'SO'); await p.waitForTimeout(400);
    const so = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(so) || !/Somalia/.test(so)) bad.push('SO nearby ' + so);
    await p.selectOption('#nb-f [name=cc]', 'DZ'); await p.waitForTimeout(400);
    out.dzCities = await p.$$eval('#nb-f [name=city] option', a => a.length);
    await p.selectOption('#nb-f [name=city]', 'oran'); await p.waitForTimeout(200);
    const dz = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/menuiserie aluminium/.test(dz) || !/Oran/.test(dz) || !/Algérie/.test(dz)) bad.push('DZ nearby ' + dz);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-dz.png' });
    // الرجوع للمغرب ← مكناس/المدن ديال المغرب
    await p.selectOption('#nb-f [name=cc]', 'MA'); await p.waitForTimeout(400);
    if (!(await p.$$eval('#nb-f [name=city] option', a => a.some(o => o.value === 'meknes')))) bad.push('MA cities back');
    await ctx.close();
  }
  // 6) الموقع فتونس ← البلاد كتتبدل بوحدها والأقرب أولاً
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 36.8065, longitude: 10.1815 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'TN' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → TN'));
    const km = await p.$$eval('.nt-card .nt-km b', a => a.slice(0, 3).map(x => x.textContent));
    out.gpsKm = km;
    if (!km.length || !/(م|كلم)$/.test(km[0]) || parseFloat(km[0]) > 15) bad.push('gps nearest ' + km);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v334');
})();
