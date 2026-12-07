// v286: 📣 «شارك فمجموعات الوسيط» فصفحة العقار (واتساب، تيليغرام، فيسبوك: الإعلان كيتنسخ + المجموعة كتتحل)
//       🌐 «الكتالوج» فالقائمة الجانبية ← #/catalog (الرابط العمومي + زر لكل عقار)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const GRP = { wa_group: 'https://chat.whatsapp.com/TESTWA', tg_group: 'https://t.me/+TESTTG', fb_group: 'https://www.facebook.com/groups/testfb' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await c.addInitScript(() => {
    localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1';
    window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; };
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push(t); }, write: async (items) => { window.__clip.push('img:' + items[0].types.join()); } }, configurable: true });
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [Object.assign({ id: 1, name: 'منير', ai_enabled: true }, GRP)] }));
  await p.route(/\/rest\/v1\/w777_catalog/, r => r.fulfill({ status: 201, body: '[]', contentType: 'application/json' }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(async () => {
    const DB = window.W777_DB;
    await DB.saveRec('properties', { id: 'gs1', ref: 'GS-1', title: 'شقة للمجموعات', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMin: 650000, areaTotal: 90, catalog: true, media: [], createdAt: new Date().toISOString() });
    await DB.saveRec('properties', { id: 'gs2', ref: 'GS-2', title: 'محل بلا كتالوج', status: 'available', transaction: 'rent', type: 'shop', city: 'مكناس', priceMin: 4000, media: [], createdAt: new Date(Date.now() - 864e5).toISOString() });
  });
  await p.reload(); await p.waitForTimeout(1500);

  // 1) صفحة العقار: خانة المجموعات بالثلاثة
  await p.evaluate(() => { location.hash = '#/property/gs1'; }); await p.waitForTimeout(1800);
  const keys = await p.$$eval('#p-grp:not([hidden]) [data-gs]', a => a.map(x => x.dataset.gs));
  if (keys.join() !== 'wa,tg,fb') bad.push('group buttons ' + keys.join());
  if (!(await p.$('#p-cat-go[href="#/catalog"]'))) bad.push('no «👁️ الكتالوج» next to catalog button');
  if (SHOT) { await p.$eval('#p-grp', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/prop-groups.png' }); }
  // v304: كل زر ← لوحة «شارك» بالملصق: المجموعة كتتحل + الصورة منسوخة، و«📋 نسخ النص» فالدليل (فيه رابط الكتالوج)
  await p.waitForTimeout(1500); // الملصق كيتوجّد من قبل
  let guides = '';
  for (const k of ['wa', 'tg', 'fb']) {
    await p.click(`[data-gs=${k}]`); await p.waitForTimeout(700);
    guides += await p.textContent('#w7s-guide').catch(() => '');
    await p.click('#w7s-guide [data-g=text]').catch(() => bad.push('no text button ' + k)); await p.waitForTimeout(200);
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  }
  const st = await p.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice() }));
  if (JSON.stringify(st.o) !== JSON.stringify([GRP.wa_group, GRP.tg_group, GRP.fb_group])) bad.push('opened ' + JSON.stringify(st.o));
  const texts = st.c.filter(t => !/^img:/.test(t)), imgs = st.c.filter(t => /^img:/.test(t));
  if (imgs.length !== 3) bad.push('images copied ' + imgs.length);
  if (texts.length !== 3 || !texts.every(t => /catalog\.html\?o=.*#p=gs1/.test(t) && /📸 الصور/.test(t))) bad.push('clip ' + JSON.stringify(texts.map(t => t.slice(-90))));
  if (!/لصق/.test(guides)) bad.push('guide ' + guides.slice(0, 100));

  // 2) عقار بلا كتالوج: النص بلا رابط + بلا «👁️ الكتالوج»
  await p.evaluate(() => { window.__clip.length = 0; location.hash = '#/property/gs2'; }); await p.waitForTimeout(2500);
  if (await p.$('#p-cat-go')) bad.push('catalog link shown for non-catalog prop');
  await p.click('[data-gs=wa]'); await p.waitForTimeout(700); await p.click('#w7s-guide [data-g=text]').catch(() => {}); await p.waitForTimeout(200); await p.keyboard.press('Escape');
  const c2 = await p.evaluate(() => window.__clip.filter(t => !/^img:/.test(t)));
  if (c2.length !== 1 || /catalog\.html/.test(c2[0])) bad.push('clip2 ' + JSON.stringify(c2));

  // 3) القائمة الجانبية ← «الكتالوج»
  const nav = await p.$('.sidenav a[href="#/catalog"]');
  if (!nav) bad.push('no catalog in sidenav');
  await p.evaluate(() => { location.hash = '#/catalog'; }); await p.waitForTimeout(1200);
  if (!(await p.$('#cat-card .cat-link'))) bad.push('no catalog card');
  const sw = await p.$$eval('[data-catp]', a => a.map(x => x.dataset.catp + ':' + x.checked));
  if (!sw.includes('gs1:true') || !sw.includes('gs2:false')) bad.push('switches ' + sw.join());
  if (SHOT) await p.screenshot({ path: SHOT + '/catalog.png' });
  await p.click('label.cat-row:has([data-catp="gs2"])'); await p.waitForTimeout(1500);
  const cat2 = await p.evaluate(async () => (await window.W777_DB.get('properties', 'gs2')).catalog);
  if (cat2 !== true) bad.push('toggle not saved ' + cat2);
  const active = await p.$eval('.sidenav a[href="#/catalog"]', a => a.classList.contains('active')).catch(() => false);
  if (!active) bad.push('sidenav not active');


  // 4) الملصق ← «مشاركة» ← لوحة «شارك» بكل الشبكات (بحال استوديو النشر)
  await p.evaluate(() => { window.__opened.length = 0; window.__clip.length = 0; location.hash = '#/property/gs1'; }); await p.waitForTimeout(1500);
  await p.click('#p-poster'); await p.waitForFunction(() => { const i = document.querySelector('.poster-prev img'); return i && /^blob:/.test(i.src); }, null, { timeout: 15000 }).catch(() => bad.push('poster not rendered'));
  await p.click('#pp-share'); await p.waitForTimeout(500);
  const nets = await p.$$eval('.w7s #w7s-nets [data-net]', a => a.map(x => x.dataset.net));
  if (nets.length !== 12 || !['whatsapp', 'facebook', 'instagram', 'tiktok', 'telegram', 'messenger'].every(n => nets.includes(n))) bad.push('poster nets ' + nets.join());
  if (SHOT) await p.screenshot({ path: SHOT + '/poster-sheet.png' });
  await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(1200);
  // v296: واتساب فالحاسوب بلا قائمة الجهاز ← الصورة كتتنسخ وواتساب كيتحل مباشرة
  let st2 = await p.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice(), d: window.__dl }));
  if (!/web\.whatsapp\.com\/send\?text=/.test(st2.o[0] || '')) bad.push('poster wa url ' + st2.o[0]);
  if (!st2.c.some(x => /image\/png/.test(x))) bad.push('poster: image not copied ' + JSON.stringify(st2.c));
  // v296: إنستغرام ما مربوطش ← «اربط مرة وحدة» بلا ما تتحل صفحة
  await p.click('.w7s [data-net=instagram]'); await p.waitForTimeout(800);
  st2 = await p.evaluate(() => ({ o: window.__opened.slice() }));
  const gtxt = await p.textContent('#w7s-guide').catch(() => '');
  if (st2.o.length !== 1 || !/Instagram/.test(gtxt || '')) bad.push('poster ig ' + JSON.stringify(st2) + gtxt);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  if (await p.$('.w7s')) bad.push('sheet not closed by Escape');
  // 4b) حاسوب فيه المشاركة ديال النظام بالملفات (Safari ديال الماك): واتساب ← الصورة الحقيقية + النص للتطبيق، والدليل ظاهر
  await p.evaluate(() => { localStorage.w7s_wa = 'menu'; window.__shared = []; window.__opened.length = 0; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared.push({ f: (d.files || []).length, t: d.text || '' }); }; });
  await p.click('#pp-share'); await p.waitForTimeout(400);
  await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(600);
  const sh = await p.evaluate(() => ({ s: window.__shared.slice(), o: window.__opened.slice() }));
  // v294/v304: واتساب (الذاكرة «menu») ← قائمة المشاركة ديال الماك مباشرة بالملف (بحال الصور) + «📱 مباشر من التيليفون» للحالة
  if (sh.s.length !== 1 || sh.s[0].f !== 1 || sh.o.length) bad.push('mac wa system share ' + JSON.stringify(sh));
  const g2 = await p.textContent('#w7s-guide').catch(() => '');
  if (!(await p.$('#w7s-guide [data-g=qr]')) || !(await p.$('#w7s-guide [data-g=wamode]')) || !/المحادثة/.test(g2 || '')) bad.push('wa guide ' + g2); // v304
  if (SHOT) await p.screenshot({ path: SHOT + '/poster-sheet-mac.png' });
  await p.click('.w7s [data-net=facebook]'); await p.waitForTimeout(800);
  const g3 = await p.textContent('#w7s-guide').catch(() => '');
  if (!/Facebook/.test(g3 || '') || !/اربط|التيليفون/.test(g3 || '')) bad.push('fb guide ' + g3);
  // v294: X ← الصورة كتتنسخ والصفحة كتتحل فنفس الضغطة
  await p.evaluate(() => { window.__opened.length = 0; window.__clip.length = 0; });
  await p.click('.w7s [data-net=x]'); await p.waitForTimeout(600);
  const sx = await p.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice() }));
  if (!/x\.com\/intent\/post/.test(sx.o[0] || '') || !sx.c.some(x => /image\/png/.test(x)) || !/لصق/.test(await p.textContent('#w7s-guide'))) bad.push('x direct ' + JSON.stringify(sx));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // 5) REELS: «حفظ / مشاركة» ← نفس اللوحة بالفيديو
  const r = await c.newPage(); r.on('pageerror', e => errs.push('reels: ' + e.message));
  await r.route(/googleapis|gstatic|unpkg|jsdelivr/, x => x.abort());
  await r.goto(BASE + 'reels/index.html'); await r.waitForTimeout(1500);
  const ok = await r.evaluate(() => typeof saveVideo === 'function' && !!window.W777Share);
  if (!ok) bad.push('reels: no saveVideo/W777Share');
  else {
    await r.evaluate(() => saveVideo({ title: 'Annonce test', createdAt: Date.now(), ext: 'mp4', video: new Blob([new Uint8Array(64)], { type: 'video/mp4' }), caption: 'محل للبيع فمكناس #عقار' }));
    await r.waitForTimeout(500);
    const h = await r.textContent('.w7s h3').catch(() => '');
    if (!/الفيديو/.test(h || '')) bad.push('reels sheet title ' + h);
    if ((await r.$$('.w7s [data-net]')).length !== 12) bad.push('reels nets');
    // v296: تيك توك ← الفيديو كيتحمّل وصفحة الرفع كتتحل فنفس الضغطة
    await r.click('.w7s [data-net=tiktok]'); await r.waitForTimeout(800);
    const s3 = await r.evaluate(() => ({ o: window.__opened.slice(), d: window.__dl }));
    if (!/tiktok\.com\/tiktokstudio\/upload/.test(s3.o[0] || '') || s3.d < 1) bad.push('reels tiktok ' + JSON.stringify(s3));
    await r.click('.w7s [data-net=whatsapp]'); await r.waitForTimeout(600);
    const s4 = await r.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice() }));
    if (s4.c.some(x => /^img:/.test(x))) bad.push('reels: video should not be copied as image');
    if (SHOT) await r.screenshot({ path: SHOT + '/reels-sheet.png' });
  }

  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
