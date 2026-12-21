// v339: 🌍 110 دولة (11 مجموعة: + شمال أوروبا، وسط وشرق أوروبا، جنوب أوروبا والبلقان، أمريكا الشمالية)، بولندا ← «الدليل الرسمي» + «notariusz» فكراكوف،
// الولايات المتحدة ← بلا دليل وطني والخريطة «notary public»، «القريبين مني» فتركيا (إسطنبول)، الموقع فتورونتو ← كندا بوحدو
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
    if (out.n !== 110 || out.groups.length !== 11 || !/شمال أوروبا:5/.test(out.groups[7]) || !/وسط وشرق أوروبا:13/.test(out.groups[8]) || !/جنوب أوروبا والبلقان:11/.test(out.groups[9]) || !/أمريكا الشمالية:3/.test(out.groups[10])) bad.push('cc list ' + out.n + ' ' + out.groups);
    const sub = await p.$eval('.page-head, .sec-head, h1', x => x.parentElement.textContent).catch(() => '');
    if (!/110 دولة/.test(sub)) bad.push('subtitle');
    // بولندا ← الدليل الرسمي + الخريطة «notariusz» فكراكوف
    await p.selectOption('#nt-f [name=cc]', 'PL'); await p.waitForSelector('#nt-dir', { timeout: 8000 }).catch(() => bad.push('PL dir'));
    await p.selectOption('#nt-f [name=city]', 'kraków'); await p.waitForTimeout(200);
    const pl = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), dir = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/notariusz/.test(pl) || !/Kraków/.test(pl) || !/Polska/.test(pl) || !/rejestry-notarialne\.pl/.test(dir)) bad.push('PL links ' + pl + ' ' + dir);
    if (!/بولندا/.test(await p.$eval('#nt-list', x => x.textContent))) bad.push('PL card');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-pl.png' });
    // الولايات المتحدة ← بلا دليل وطني، الخريطة «notary public» فنيويورك
    await p.selectOption('#nt-f [name=cc]', 'US'); await p.waitForTimeout(400); await p.selectOption('#nt-f [name=city]', 'new york city'); await p.waitForTimeout(200);
    const us = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notary public/.test(us) || !/New York City/.test(us) || !/USA/.test(us) || await p.$('#nt-dir')) bad.push('US links ' + us);
    // تركيا ← Türkiye Noterler Birliği
    await p.selectOption('#nt-f [name=cc]', 'TR'); await p.waitForTimeout(400);
    if (!/tnb\.org\.tr/.test(await p.$eval('#nt-dir', a => a.href).catch(() => ''))) bad.push('TR dir');
    // «القريبين مني»: إسبانيا ← بالإنجليزية، بلجيكا ← بالفرنسية
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'TR'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'istanbul'); await p.waitForTimeout(200);
    const tr = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(tr) || !/Istanbul/.test(tr) || !/Türkiye/.test(tr)) bad.push('TR nearby ' + tr);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-tr.png' });
    await ctx.close();
  }
  // الموقع فتورونتو ← كندا بوحدو
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 43.6532, longitude: -79.3832 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'CA' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → CA'));
    out.gps = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notary/.test(out.gps) || !/@43\.6/.test(out.gps)) bad.push('gps map ' + out.gps);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v339');
})();
