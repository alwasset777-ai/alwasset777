// v336: 🌍 54 دولة إفريقية فـ«الموثقين» و«القريبين مني» (5 مجموعات)، الدلائل الرسمية الجديدة (رواندا، زيمبابوي، موريشيوس، مدغشقر)،
// كينيا بلا دليل ← الخريطة بالإنجليزية، الموقع فكيغالي ← رواندا بوحدو، الأرقام ما مقلوبينش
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
    if (out.n !== 54 || out.groups.length !== 5 || !/شرق إفريقيا:11/.test(out.groups[3]) || !/جنوب إفريقيا:10/.test(out.groups[4])) bad.push('cc list ' + out.n + ' ' + out.groups);
    const sub = await p.$eval('.page-head, .sec-head, h1', x => x.parentElement.textContent).catch(() => '');
    if (!/54 دولة/.test(sub)) bad.push('subtitle');
    for (const [cc, min, re] of [['ZW', 1400, /Zimbabwe/], ['RW', 800, /Rwanda/], ['MU', 60, /Maurice/], ['MG', 60, /Madagascar/]]) {
      await p.selectOption('#nt-f [name=cc]', cc); await p.waitForTimeout(500);
      const src = await p.$eval('#nt-src', x => x.textContent), cnt = parseInt(await p.$eval('#nt-list p', x => x.textContent), 10);
      out[cc] = cnt;
      if (!re.test(src) || !(cnt >= min)) bad.push(cc + ' ' + cnt + ' ' + src.slice(0, 90));
    }
    // رواندا ← كيغالي - غاسابو: الهاتف دولي وما مقلوبش + واتساب (المحمول)
    await p.selectOption('#nt-f [name=cc]', 'RW'); await p.waitForTimeout(300);
    await p.selectOption('#nt-f [name=city]', 'gasabo'); await p.waitForTimeout(300);
    const rw = await p.$eval('.nt-card', c => ({ t: c.textContent, tel: (c.querySelector('a[href^="tel:"]') || {}).href || '', span: (c.querySelector('a[href^="tel:"] span') || {}).textContent || '', wa: !!c.querySelector('a[href*="wa.me"]') }));
    if (!/غاسابو/.test(rw.t) || !/^tel:\+2507\d{8}$/.test(rw.tel) || / /.test(rw.span) || !rw.wa) bad.push('RW card ' + JSON.stringify(rw).slice(0, 220));
    // زيمبابوي ← بولاوايو: بلا هاتف، العنوان فيه المكتب، الطريق فالخريطة
    await p.selectOption('#nt-f [name=cc]', 'ZW'); await p.waitForTimeout(300);
    await p.selectOption('#nt-f [name=city]', 'bulawayo'); await p.waitForTimeout(300);
    const zw = await p.$eval('.nt-card', c => ({ t: c.textContent, map: !!c.querySelector('a[href*="google.com/maps"]') }));
    if (!/بولاوايو/.test(zw.t) || !zw.map) bad.push('ZW card ' + JSON.stringify(zw).slice(0, 200));
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-zw.png' });
    // كينيا: بلا دليل ← الخريطة «notary public» فنيروبي
    await p.selectOption('#nt-f [name=cc]', 'KE'); await p.waitForSelector('#nt-gmap', { timeout: 8000 }).catch(() => bad.push('KE gmap'));
    await p.selectOption('#nt-f [name=city]', 'nairobi'); await p.waitForTimeout(200);
    const ke = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notary public/.test(ke) || !/Nairobi/.test(ke) || !/Kenya/.test(ke)) bad.push('KE link ' + ke);
    // «القريبين مني»: جنوب إفريقيا ← بالإنجليزية، بوروندي ← بالفرنسية
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'ZA'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'johannesburg'); await p.waitForTimeout(200);
    const za = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(za) || !/Johannesburg/.test(za) || !/South Africa/.test(za)) bad.push('ZA nearby ' + za);
    await p.selectOption('#nb-f [name=cc]', 'BI'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'bujumbura'); await p.waitForTimeout(200);
    const bi = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/menuiserie aluminium/.test(bi) || !/Bujumbura/.test(bi) || !/Burundi/.test(bi)) bad.push('BI nearby ' + bi);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-za.png' });
    await ctx.close();
  }
  // الموقع فكيغالي ← رواندا بوحدو والأقرب أولاً
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: -1.944, longitude: 30.062 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'RW' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → RW'));
    out.gpsKm = await p.$$eval('.nt-card .nt-km b', a => a.slice(0, 2).map(x => x.textContent));
    if (!out.gpsKm.length || (/كلم/.test(out.gpsKm[0]) && parseFloat(out.gpsKm[0]) > 10)) bad.push('gps nearest ' + out.gpsKm);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v336');
})();
