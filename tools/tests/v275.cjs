// v275: 🏠 الزائر كيشوف العقارات الحقيقية (الكتالوج العمومي w777_catalog) بلاصة الأمثلة — الأمثلة القديمة كتتمسح، الصور من الرابط العمومي، والتواصل مع الوكالة
const { chromium } = require('playwright'); const BASE = 'http://localhost:8777/bureau/'; const fs = require('fs');
const SHOT = process.env.SHOT; const IMG = fs.readFileSync(__dirname + '/../../docs/bureau/game/img/villa.webp');
const ROWS = Array.from({ length: 5 }, (_, i) => ({ id: 'cat' + i, owner: '00000000-0000-0000-0000-00000000000a', updated_at: new Date(Date.now() - i * 3600e3).toISOString(),
  photos: ['o/p' + i + 'a.webp', 'o/p' + i + 'b.webp'],
  data: { ref: 'MK-10' + i, title: 'شقة حقيقية ' + i, type: 'apartment', transaction: i % 2 ? 'rent' : 'sale', city: 'مكناس', district: 'المنزه', priceMax: 500000 + i * 1000, priceUnit: 'درهم', areaTotal: 90 + i, specs: { bedrooms: 2 } } }));
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const run = async (tag, opt = {}) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); let imgs = 0;
    p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort());
    await p.route(/supabase\.co/, r => { const u = r.request().url();
      if (/\/storage\/v1\/object\/public\/w777-catalog\//.test(u)) { imgs++; return r.fulfill({ body: IMG, contentType: 'image/webp' }); }
      if (opt.off) return r.abort();
      if (/\/rest\/v1\/w777_catalog\?/.test(u)) return r.fulfill({ json: ROWS });
      if (/\/rest\/v1\/w777_catalog_owner/.test(u)) return r.fulfill({ json: [{ owner: ROWS[0].owner, name: 'مكتب تجريبي', phone: '0600000000', city: 'مكناس' }] });
      return r.fulfill({ status: 204, body: '' }); });
    return { c, p, imgs: () => imgs };
  };
  // 1) زائر جديد ← العقارات الحقيقية (بلا الأمثلة) + الصور
  {
    const { c, p, imgs } = await run('real');
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(2500);
    const st = await p.evaluate(async () => { const a = await window.W777_DB.all('properties'); return { n: a.length, pub: a.filter(x => x.pub).length, demo: a.filter(x => x.demo).length, reqs: (await window.W777_DB.all('requests')).length }; });
    if (st.n !== 5 || st.pub !== 5 || st.demo || st.reqs) bad.push('real listings ' + JSON.stringify(st));
    const cta = await p.$eval('.visit-cta p', e => e.textContent).catch(() => '');
    if (!/5\D{0,3} عقار حقيقي/.test(cta)) bad.push('visitor card text ' + cta);
    await p.evaluate(() => { location.hash = '#/properties'; }); await p.waitForTimeout(1500);
    const cards = await p.$$eval('.prop-card, .p-card, [href^="#/property/"]', a => a.length).catch(() => 0);
    const txt = await p.evaluate(() => document.getElementById('main').innerText);
    if (!/شقة حقيقية 0/.test(txt) || /W777-0001/.test(txt) || /مثال/.test(txt)) bad.push('list shows real ' + cards);
    await p.waitForTimeout(800); if (imgs() < 1) bad.push('no public photo loaded');
    if (SHOT) await p.screenshot({ path: SHOT + '/real-list.png' });
    // صفحة العقار: التواصل مع الوكالة، بلا «صاحب العقار» وأدوات المكتب
    await p.evaluate(() => { location.hash = '#/property/pub-cat0'; }); await p.waitForTimeout(1500);
    const pc = await p.$eval('.pub-contact', e => e.textContent).catch(() => '');
    if (!/مكتب تجريبي/.test(pc) || !(await p.$('.pub-contact a[href*="wa.me/212600000000"]'))) bad.push('contact card ' + pc);
    if (await p.evaluate(() => [...document.querySelectorAll('.card')].some(x => !x.hidden && x.offsetParent && /صاحب العقار/.test(x.textContent)))) bad.push('owner card visible');
    if (await p.evaluate(() => { const e = document.querySelector('.pd-groups'); return e && e.offsetParent !== null; })) bad.push('office tools visible');
    if (SHOT) { await p.screenshot({ path: SHOT + '/real-prop.png', fullPage: true }); }
    await c.close();
  }
  // 2) زائر قديم عندو الأمثلة (v272) ← كتتمسح وكيجيو الحقيقيين
  {
    const { c, p } = await run('old', { off: true });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar'); await p.waitForTimeout(2500);
    const n0 = await p.evaluate(async () => (await window.W777_DB.all('properties')).filter(x => !x.pub).length);
    if (!(n0 > 0)) bad.push('offline fallback: no examples ' + n0);
    await p.unroute(/supabase\.co/); await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
