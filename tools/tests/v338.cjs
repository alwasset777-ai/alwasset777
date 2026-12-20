// v338: 🇪🇺 78 دولة (7 مجموعات: + أوروبا الغربية)، فرنسا ← «الدليل الرسمي» notaires.fr + الخريطة «notaire» فليون، ألمانيا «Notar»،
// «القريبين مني» فإسبانيا بالإنجليزية وبلجيكا بالفرنسية، الموقع فباريس ← فرنسا بوحدو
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
    if (out.n !== 78 || out.groups.length !== 7 || !/أوروبا الغربية:12/.test(out.groups[6])) bad.push('cc list ' + out.n + ' ' + out.groups);
    const sub = await p.$eval('.page-head, .sec-head, h1', x => x.parentElement.textContent).catch(() => '');
    if (!/78 دولة/.test(sub)) bad.push('subtitle');
    // فرنسا ← الدليل الرسمي + الخريطة «notaire» فليون
    await p.selectOption('#nt-f [name=cc]', 'FR'); await p.waitForSelector('#nt-dir', { timeout: 8000 }).catch(() => bad.push('FR dir'));
    await p.selectOption('#nt-f [name=city]', 'lyon'); await p.waitForTimeout(200);
    const fr = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), dir = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/notaire/.test(fr) || !/Lyon/.test(fr) || !/France/.test(fr) || !/notaires\.fr/.test(dir)) bad.push('FR links ' + fr + ' ' + dir);
    if (!/notaires\.fr/.test(await p.$eval('#nt-src', x => x.textContent))) bad.push('FR src');
    if (!/فرنسا/.test(await p.$eval('#nt-list', x => x.textContent))) bad.push('FR card');
    if (SHOT) await p.screenshot({ path: SHOT + '/nt-fr.png' });
    // ألمانيا ← «Notar» فبرلين + Bundesnotarkammer
    await p.selectOption('#nt-f [name=cc]', 'DE'); await p.waitForTimeout(400); await p.selectOption('#nt-f [name=city]', 'berlin'); await p.waitForTimeout(200);
    const de = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => '')), dd = await p.$eval('#nt-dir', a => a.href).catch(() => '');
    if (!/Notar/.test(de) || !/Berlin/.test(de) || !/notar\.de/.test(dd)) bad.push('DE links ' + de + ' ' + dd);
    // «القريبين مني»: إسبانيا ← بالإنجليزية، بلجيكا ← بالفرنسية
    await p.goto(BASE + '#/finishing'); await p.waitForSelector('.nb-t', { timeout: 20000 });
    await p.selectOption('#nb-f [name=cc]', 'ES'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'madrid'); await p.waitForTimeout(200);
    const es = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/aluminium windows/.test(es) || !/Madrid/.test(es) || !/España/.test(es)) bad.push('ES nearby ' + es);
    await p.selectOption('#nb-f [name=cc]', 'BE'); await p.waitForTimeout(400); await p.selectOption('#nb-f [name=city]', 'brussels'); await p.waitForTimeout(200);
    const be = decodeURIComponent(await p.$eval('.nb-t', a => a.href));
    if (!/menuiserie aluminium/.test(be) || !/Brussels/.test(be) || !/Belgique/.test(be)) bad.push('BE nearby ' + be);
    if (SHOT) await p.screenshot({ path: SHOT + '/nb-be.png' });
    await ctx.close();
  }
  // الموقع فباريس ← فرنسا بوحدو
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 }, geolocation: { latitude: 48.8566, longitude: 2.3522 }, permissions: ['geolocation'] });
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push('gps: ' + e.message)); await p.addInitScript(init); await block(p);
    await p.goto(BASE + '#/notaries'); await p.waitForSelector('.nt-card', { timeout: 20000 });
    await p.waitForFunction(() => document.querySelector('#nt-f [name=cc]').value === 'FR' && /موقعك/.test(document.querySelector('#nt-from').textContent), null, { timeout: 15000 }).catch(() => bad.push('gps → FR'));
    out.gps = decodeURIComponent(await p.$eval('#nt-gmap', a => a.href).catch(() => ''));
    if (!/notaire/.test(out.gps) || !/@48\.85/.test(out.gps)) bad.push('gps map ' + out.gps);
    await ctx.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } else console.log('OK v338');
})();
