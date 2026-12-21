// v340: 🌎🌏 167 دولة (17 مجموعة: + أمريكا الوسطى والكاريبي، أمريكا الجنوبية، آسيا الوسطى والقوقاز، جنوب آسيا، شرق وجنوب شرق آسيا، أوقيانوسيا)،
// البرازيل ← «الدليل الرسمي» + «cartório de notas»، اليابان «公証役場»، الفلبين بلا دليل، «القريبين مني» فالأرجنتين بالإنجليزية وهايتي بالفرنسية، الموقع فطوكيو ← اليابان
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
    if (out.n !== 167 || out.groups.length !== 17 || !/أمريكا الوسطى والكاريبي:11/.test(out.groups[11]) || !/أمريكا الجنوبية:12/.test(out.groups[12]) || !/آسيا الوسطى والقوقاز:9/.test(out.groups[13]) || !/جنوب آسيا:6/.test(out.groups[14]) || !/شرق وجنوب شرق آسيا:15/.test(out.groups[15]) || !/أوقيانوسيا:4/.test(out.groups[16])) bad.push('cc list ' + out.n + ' ' + out.groups);
    const sub = await p.$eval('.page-head, .sec-head, h1', x => x.parentElement.textContent).catch(() => '');
    if (!/167 دولة/.test(sub)) bad.push('subtitle');
    // البرازيل ← الدليل الرسمي + «cartório de notas» فساو باولو
    await p.selectOption('#nt-f [name=cc]', 'BR'); await p.waitForSelector('#nt-dir', { timeout: 8000 }).catch(() => bad.push('BR dir'));
    await p.selectOption('#nt-f [name=city]', 'são paulo'); await p.waitForTimeout(200);
    const br = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), dir = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/cartório de notas/.test(br) || !/São Paulo/.test(br) || !/Brasil/.test(br) || !/notariado\.org\.br/.test(dir)) bad.push('BR links ' + br + ' ' + dir);
    if (!/البرازيل/.test(await p.$eval('#nt-list', x => x.textContent))) bad.push('BR card');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-br.png' });
    // اليابان ← 公証役場 فطوكيو + koshonin.gr.jp
    await p.selectOption('#nt-f [name=cc]', 'JP'); await p.waitForTimeout(400); await p.selectOption('#nt-f [name=city]', 'tokyo'); await p.waitForTimeout(200);
    const jp = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), jd = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/公証役場/.test(jp) || !/Tokyo/.test(jp) || !/koshonin\.gr\.jp/.test(jd)) bad.push('JP links ' + jp + ' ' + jd);
    // الفلبين ← بلا دليل، الخريطة «notary public» فمانيلا
    await p.selectOption('#nt-f [name=cc]', 'PH'); await p.waitForTimeout(400); await p.selectOption('#nt-f [name=city]', 'manila'); await p.waitForTimeout(200);
    const ph = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notary public/.test(ph) || !/Manila/.test(ph) || await p.$('#nt-dir')) bad.push('PH links ' + ph);
    // «القريبين مني»: إسبانيا ← بالإنجليزية، بلجيكا ← بالفرنسية
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'AR'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'buenos aires'); await p.waitForTimeout(200);
    const ar = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(ar) || !/Buenos Aires/.test(ar) || !/Argentina/.test(ar)) bad.push('AR nearby ' + ar);
    await p.selectOption('#nb-f [name=cc]', 'HT'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'port-au-prince'); await p.waitForTimeout(200);
    const ht = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/menuiserie aluminium/.test(ht) || !/Port-au-Prince/.test(ht) || !/Haïti/.test(ht)) bad.push('HT nearby ' + ht);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-ht.png' });
    await ctx.close();
  }
  // الموقع فطوكيو ← اليابان بوحدو
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 35.6762, longitude: 139.6503 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'JP' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → JP'));
    out.gps = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/公証役場/.test(out.gps) || !/@35\.6/.test(out.gps)) bad.push('gps map ' + out.gps);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v340');
})();
