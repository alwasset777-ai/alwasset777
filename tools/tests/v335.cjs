// v335: 🌍 33 دولة إفريقية فـ«الموثقين» و«القريبين مني» (3 مجموعات)، الدلائل الرسمية الجديدة (ساحل العاج، السنغال، الطوغو، النيجر، غينيا، إفريقيا الوسطى)،
// نيجيريا بلا دليل ← الخريطة بالإنجليزية، الموقع فداكار ← السنغال بوحدو، الأرقام ما مقلوبينش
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
    if (out.n < 33 || out.groups.length < 3 || !/^🌍 وسط إفريقيا:8$/.test(out.groups[2])) bad.push('cc list ' + out.n + ' ' + out.groups);
    for (const [cc, min, re] of [['CI', 150, /Côte d'Ivoire/], ['SN', 80, /Sénégal/], ['TG', 70, /Togo/], ['NE', 50, /Niger/], ['GN', 40, /Guinée/], ['CF', 10, /Centrafrique/]]) {
      await p.selectOption('#nt-f [name=cc]', cc); await p.waitForTimeout(500);
      const src = await p.$eval('#nt-src', x => x.textContent), cnt = parseInt(await p.$eval('#nt-list p', x => x.textContent), 10);
      out[cc] = cnt;
      if (!re.test(src) || !(cnt >= min)) bad.push(cc + ' ' + cnt + ' ' + src.slice(0, 90));
    }
    // ساحل العاج ← أبيدجان: الهاتف دولي وما مقلوبش
    await p.selectOption('#nt-f [name=cc]', 'CI'); await p.waitForTimeout(300);
    await p.selectOption('#nt-f [name=city]', 'abidjan'); await p.waitForTimeout(300);
    const ci = await p.$eval('.nt-card', c => ({ t: c.textContent, tel: (c.querySelector('a[href^="tel:"]') || {}).href || '', span: (c.querySelector('a[href^="tel:"] span') || {}).textContent || '' }));
    if (!/أبيدجان/.test(ci.t) || !/^tel:\+225\d{8,10}$/.test(ci.tel) || / /.test(ci.span)) bad.push('CI card ' + JSON.stringify(ci).slice(0, 200));
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-ci.png' });
    // نيجيريا: بلا دليل ← الخريطة «notary public» فلاغوس
    await p.selectOption('#nt-f [name=cc]', 'NG'); await p.waitForSelector('#nt-gmap', { timeout: 8000 }).catch(() => bad.push('NG gmap'));
    await p.selectOption('#nt-f [name=city]', 'lagos'); await p.waitForTimeout(200);
    const ng = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notary public/.test(ng) || !/Lagos/.test(ng) || !/Nigeria/.test(ng)) bad.push('NG link ' + ng);
    // «القريبين مني»: غانا ← بالإنجليزية، الكاميرون ← بالفرنسية
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'GH'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'accra'); await p.waitForTimeout(200);
    const gh = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(gh) || !/Accra/.test(gh) || !/Ghana/.test(gh)) bad.push('GH nearby ' + gh);
    await p.selectOption('#nb-f [name=cc]', 'CM'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'douala'); await p.waitForTimeout(200);
    const cm = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/menuiserie aluminium/.test(cm) || !/Douala/.test(cm) || !/Cameroun/.test(cm)) bad.push('CM nearby ' + cm);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-cm.png' });
    await ctx.close();
  }
  // الموقع فداكار ← السنغال بوحدو والأقرب أولاً
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 14.6928, longitude: -17.4467 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'SN' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → SN'));
    out.gpsKm = await p.$$eval('.nt-card .nt-km b', a => a.slice(0, 2).map(x => x.textContent));
    if (!out.gpsKm.length || (/كلم/.test(out.gpsKm[0]) && parseFloat(out.gpsKm[0]) > 15)) bad.push('gps nearest ' + out.gpsKm);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v335');
})();
