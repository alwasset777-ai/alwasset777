// v368: «تحميل» الملصق ← فين تتحفظ الصورة: هاد الحاسوب (اختيار البلاصة) / صيفطها للتيليفون (QR) / «التنزيلات» ديال التطبيق؛ والتيليفون ← المشاركة ديال النظام
const { chromium, devices } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => {
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_man = '0'; } catch (e) { /* */ }
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
    window.__saved = 0; window.showSaveFilePicker = async o => { window.__pick = o.suggestedName; return { createWritable: async () => ({ write: async bl => { window.__saved = bl.size; }, close: async () => {} }) }; };
    window.__shared = 0; navigator.canShare = () => true; navigator.share = async d => { window.__shared = (d.files || []).length; };
  };
  const open = async (c) => {
    await c.addInitScript(init);
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
    await p.evaluate(async () => { await window.W777_DB.saveRec('properties', { id: 'dl8', ref: 'W777-0368', title: 'شقة', status: 'available', transaction: 'rent', type: 'apartment', city: 'مكناس', priceMin: 6000, media: [], createdAt: new Date().toISOString() }); await window.W777_TEST.loadAll(); location.hash = '#/property/dl8'; });
    await p.waitForTimeout(1500); await p.click('#p-poster');
    await p.waitForFunction(() => { const a = document.querySelector('#pp-dla'); return a && /^blob:/.test(a.href); }, null, { timeout: 15000 }).catch(() => bad.push('poster'));
    return p;
  };
  // 💻 الحاسوب
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  let p = await open(c);
  await p.click('#pp-dl'); await p.waitForTimeout(300);
  out.pc = await p.$$eval('.dl-pick [data-dl]', a => a.map(x => x.dataset.dl + ':' + x.textContent.trim()));
  if (out.pc.length !== 3 || !/الحاسوب/.test(out.pc[0]) || !/كتختار الدوسي/.test(out.pc[0])) bad.push('pc options ' + JSON.stringify(out.pc));
  const vis = await p.$eval('.dl-pick', e => { const r = e.getBoundingClientRect(); const bt = document.querySelector('#pp-dl').getBoundingClientRect(); return r.width > 200 && r.height > 100 && r.top >= bt.bottom - 1 && r.bottom <= innerHeight + 2; }); if (!vis) bad.push('menu not visible');
  if (SHOT) await p.screenshot({ path: SHOT + '/dl-pick-pc.png' });
  await p.click('.dl-pick [data-dl=here]'); await p.waitForTimeout(600);
  out.saved = await p.evaluate(() => [window.__pick, window.__saved]); if (out.saved[0] !== 'W777-0368.jpg' || !(out.saved[1] > 1000)) bad.push('save picker ' + out.saved);
  if (await p.$('.dl-pick')) bad.push('menu stays');
  if (await p.$('.dl-tip')) bad.push('tip shown with picker');
  // برّا ← كتسد
  await p.click('#pp-dl'); await p.click('.modal h3, h3'); await p.waitForTimeout(200); if (await p.$('.dl-pick')) bad.push('outside click');
  // التطبيق
  await p.click('#pp-dl'); await p.click('.dl-pick [data-dl=app]'); await p.waitForTimeout(700);
  // بلا showSaveFilePicker (Safari) ← التحميل العادي
  await p.evaluate(() => { delete window.showSaveFilePicker; window.showSaveFilePicker = undefined; });
  await p.click('#pp-dl'); await p.waitForTimeout(200);
  const lbl = await p.$eval('.dl-pick [data-dl=here]', x => x.textContent); if (!/التنزيلات/.test(lbl)) bad.push('safari label ' + lbl);
  // v369: الشرح باش تختار الدوسي (بلا showSaveFilePicker)
  if (!(await p.$('.dl-pick .dl-tip'))) bad.push('no folder tip'); else { await p.click('.dl-pick .dl-tip summary'); await p.waitForTimeout(200); out.tip = await p.$eval('.dl-pick .dl-tip', e => e.open && e.textContent.includes('Enregistrer')); if (!out.tip || !(await p.$('.dl-pick'))) bad.push('tip open'); if (SHOT) await p.screenshot({ path: SHOT + '/dl-tip.png' }); }
  await p.click('.dl-pick [data-dl=here]'); await p.waitForTimeout(300); if ((await p.evaluate(() => window.__dl)) !== 1) bad.push('plain download');
  // 📱 صيفطها للتيليفون ← لوحة «شارك» + الرمز
  await p.click('#pp-dl'); await p.click('.dl-pick [data-dl=phone]'); await p.waitForTimeout(800);
  out.qr = await p.evaluate(() => (document.querySelector('#w7s-guide, .w7s-guide') || {}).textContent || ''); if (!/الرمز|QR|التيليفون/.test(out.qr)) bad.push('phone qr ' + out.qr.slice(0, 80));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await p.evaluate(() => { location.hash = '#/downloads?k=image&n=general'; }); await p.waitForTimeout(1000);
  out.names = await p.$$eval('.dl-item .dl-meta b', a => a.map(x => x.textContent));
  if (!out.names.includes('W777-0368.jpg')) bad.push('not in app downloads ' + out.names);
  await c.close();
  // 📱 التيليفون
  const m = await b.newContext({ ...devices['iPhone 13'], serviceWorkers: 'block' });
  p = await open(m);
  await p.tap('#pp-dl'); await p.waitForTimeout(300);
  out.ph = await p.$$eval('.dl-pick [data-dl]', a => a.map(x => x.dataset.dl + ':' + x.textContent.trim()));
  if (out.ph.length !== 2 || !/التيليفون/.test(out.ph[0]) || out.ph.some(x => x.startsWith('phone'))) bad.push('phone options ' + JSON.stringify(out.ph));
  if (SHOT) await p.screenshot({ path: SHOT + '/dl-pick-phone.png' });
  await p.tap('.dl-pick [data-dl=here]'); await p.waitForTimeout(500);
  if ((await p.evaluate(() => window.__shared)) !== 1) bad.push('phone share sheet');
  console.log(JSON.stringify({ bad, errs, out }, null, 1)); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
