// v299: «📥 التنزيلات» (#/downloads): كل تحميل/مشاركة كيتسجل ← الصور / الفيديو / الملفات ← الشبكة ← الأحدث أولاً
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => {
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ }
    window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return {}; };
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {}, write: async () => {} }, configurable: true });
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
  // 1) القائمة الجانبية: آخر رابط = التنزيلات
  const last = await p.$$eval('.sidenav a[href]', a => a[a.length - 1].getAttribute('href'));
  if (last !== '#/downloads') bad.push('sidenav last ' + last);
  // 2) لوحة «شارك»: صورة ← فيسبوك + تحميل؛ فيديو ← واتساب؛ PDF ← تحميل
  const openSheet = (kind) => p.evaluate(async (kind) => {
    let blob, name;
    if (kind === 'img') { const c = document.createElement('canvas'); c.width = 40; c.height = 50; c.getContext('2d').fillRect(0, 0, 40, 50); blob = await new Promise(r => c.toBlob(r, 'image/jpeg')); name = 'W777-0330.jpg'; }
    else if (kind === 'vid') { blob = new Blob([new Uint8Array(2048)], { type: 'video/mp4' }); name = 'reel.mp4'; }
    else { blob = new Blob(['%PDF-1.4 test'], { type: 'application/pdf' }); name = 'projet.pdf'; }
    window.W777Share.open({ blob, name, text: 'شقة للكراء' });
  }, kind);
  await openSheet('img'); await p.waitForTimeout(400);
  await p.click('.w7s [data-net=facebook]'); await p.waitForTimeout(300);
  await p.click('.w7s [data-act=download]'); await p.waitForTimeout(300);
  await p.keyboard.press('Escape');
  await openSheet('vid'); await p.waitForTimeout(300); await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await openSheet('pdf'); await p.waitForTimeout(300); await p.click('.w7s [data-act=download]'); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  // 3) الصفحة: 3 خانات بالعدد
  await p.evaluate(() => { location.hash = '#/downloads'; }); await p.waitForTimeout(900);
  const folders = await p.$$eval('.dl-folder', a => a.map(x => x.textContent.replace(/\s+/g, ' ')));
  if (folders.length !== 3 || !/الصور/.test(folders[0]) || !/2 ·/.test(folders[0]) || !/1 ·/.test(folders[1]) || !/1 ·/.test(folders[2])) bad.push('folders ' + JSON.stringify(folders));
  if (SHOT) await p.screenshot({ path: SHOT + '/dl-home.png' });
  // 4) الصور ← الشبكات (الأحدث أولاً: تحميل عادي من بعد فيسبوك)
  await p.click('.dl-folder[href$="k=image"]'); await p.waitForTimeout(700);
  const nets = await p.$$eval('.dl-net', a => a.map(x => x.getAttribute('href').split('n=')[1]));
  if (nets.join() !== 'general,facebook') bad.push('nets ' + nets);
  if (SHOT) await p.screenshot({ path: SHOT + '/dl-nets.png' });
  await p.click('.dl-net[href$="n=facebook"]'); await p.waitForTimeout(700);
  if ((await p.$$('.dl-item')).length !== 1 || !(await p.$('.dl-item img'))) bad.push('facebook items');
  // 5) الترتيب + التحميل من جديد + المسح
  if (!(await p.$('.dl-ord a[href$="o=old"]'))) bad.push('no order');
  await p.evaluate(() => { window.__dl = 0; }); await p.click('.dl-item [data-dl-get]'); await p.waitForTimeout(200);
  if ((await p.evaluate(() => window.__dl)) !== 1) bad.push('redownload');
  if (SHOT) await p.screenshot({ path: SHOT + '/dl-items.png' });
  await p.click('.dl-item [data-dl-del]'); await p.click('#cf-ok'); await p.waitForTimeout(700);
  if ((await p.$$('.dl-item')).length !== 0) bad.push('delete');
  // 6) الملصق: زر «تحميل» العادي كيتسجل
  await p.evaluate(async () => { await window.W777_DB.saveRec('properties', { id: 'dl1', ref: 'DL-1', title: 'شقة', status: 'available', transaction: 'rent', type: 'apartment', city: 'مكناس', priceMin: 6000, media: [], createdAt: new Date().toISOString() }); await window.W777_TEST.loadAll(); location.hash = '#/property/dl1'; });
  await p.waitForTimeout(1500); await p.click('#p-poster');
  await p.waitForFunction(() => { const a = document.querySelector('#pp-dla'); return a && /^blob:/.test(a.href); }, null, { timeout: 15000 }).catch(() => bad.push('poster'));
  await p.click('#pp-dl'); await p.click('.dl-pick [data-dl=app]'); await p.waitForTimeout(800); await p.keyboard.press('Escape'); // v368: «تحميل» ← فين تتحفظ
  await p.evaluate(() => { location.hash = '#/downloads?k=image&n=general'; }); await p.waitForTimeout(900);
  const names = await p.$$eval('.dl-item .dl-meta b', a => a.map(x => x.textContent));
  if (!names.includes('DL-1.jpg')) bad.push('poster download not recorded ' + names);
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
