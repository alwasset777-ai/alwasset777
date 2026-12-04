// v290: 📤 «شارك» فالحاسوب ← «📱 نشر مباشر من التيليفون» (رفع مؤقت ← QR ← share.html ← «شارك» ديال التيليفون)
//       واتساب فالحاسوب بلا قائمة الماك (الصورة كتتنسخ + 3 اختيارات)، والمواقع ما كتتحلّش بوحدها (الدليل أولاً)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const store = new Map(); // الخانة المؤقتة (w777-share) فالاختبار
  const shareRoute = async r => {
    const url = new URL(r.request().url()), m = r.request().method();
    const pub = url.pathname.match(/\/storage\/v1\/object\/public\/w777-share\/(.+)$/);
    if (pub) { const x = store.get(pub[1]); return x ? r.fulfill({ body: x.body, contentType: x.ct, headers: { 'access-control-allow-origin': '*' } }) : r.fulfill({ status: 400, json: { error: 'not_found' }, headers: { 'access-control-allow-origin': '*' } }); }
    if (/\/object\/list\/w777-share$/.test(url.pathname)) return r.fulfill({ json: [{ name: 'old-1.jpg', created_at: new Date(Date.now() - 5 * 864e5).toISOString() }] });
    const up = url.pathname.match(/\/storage\/v1\/object\/w777-share\/(.+)$/);
    if (up && m === 'POST') { store.set(decodeURIComponent(up[1]), { body: r.request().postDataBuffer(), ct: r.request().headers()['content-type'] }); return r.fulfill({ json: { Key: 'w777-share/' + up[1] } }); }
    if (/\/storage\/v1\/object\/w777-share$/.test(url.pathname) && m === 'DELETE') { store.set('__deleted', { body: Buffer.from(r.request().postData() || ''), ct: 'x' }); return r.fulfill({ json: [] }); }
    return r.fallback();
  };
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => {
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ }
    window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return {}; };
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push(t); }, write: async (items) => { window.__clip.push('img:' + items[0].types.join()); } }, configurable: true });
    window.__shared = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared.push({ f: (d.files || []).map(x => x.type).join(), t: d.text || '' }); };
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/\/storage\/v1\/object\//, shareRoute);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
  const TEXT = 'شقة للبيع فالمنزه — 650 000 درهم\n📞 0600000000\n#مكناس';
  const openImg = () => p.evaluate(async (TEXT) => {
    const c = document.createElement('canvas'); c.width = 60; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#c8102e'; g.fillRect(0, 0, 60, 80);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
    window.__shared.length = 0; window.__clip.length = 0; window.__opened.length = 0; window.__dl = 0;
    window.W777Share.open({ blob, name: 'W777-0329.jpg', text: TEXT, title: 'شقة للبيع' });
  }, TEXT);

  // 1) الزر الكبير «📱 نشر مباشر من التيليفون» فوق الشبكات (الحاسوب)
  await openImg(); await p.waitForTimeout(300);
  if (!(await p.$('.w7s .w7s-direct[data-act=qr]'))) bad.push('no direct phone button');
  const order = await p.$$eval('.w7s > *', a => a.map(x => x.className || x.id));
  if (order.indexOf('w7s-direct') < 0 || order.indexOf('w7s-direct') > order.indexOf('w7s-g')) bad.push('direct button not above nets ' + order.join());

  // 2) واتساب: بلا قائمة الماك، الصورة كتتنسخ، والدليل فيه 3 اختيارات — حتى صفحة ما كتتحل بوحدها
  await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(500);
  let st = await p.evaluate(() => ({ s: window.__shared.length, c: window.__clip.slice(), o: window.__opened.slice() }));
  if (st.s !== 0) bad.push('wa opened the Mac share menu');
  if (!st.c.some(x => /image\/png/.test(x))) bad.push('wa image not copied ' + JSON.stringify(st.c));
  if (st.o.length) bad.push('wa opened a page by itself ' + st.o);
  for (const g of ['qr', 'wa', 'waweb', 'text']) if (!(await p.$(`#w7s-guide [data-g=${g}]`))) bad.push('wa guide missing ' + g);
  if (!/الحالة/.test(await p.textContent('#w7s-guide'))) bad.push('wa guide no status hint');
  await p.click('#w7s-guide [data-g=waweb]'); await p.waitForTimeout(200);
  st = await p.evaluate(() => window.__opened.slice());
  if (!/web\.whatsapp\.com\/send\?text=/.test(st[0] || '')) bad.push('waweb ' + st);

  // 3) فيسبوك: الصورة كتتنسخ، الصفحة ما كتتحلّش حتى يضغط «↗️ حل Facebook»
  await p.evaluate(() => { window.__opened.length = 0; window.__clip.length = 0; });
  await p.click('.w7s [data-net=facebook]'); await p.waitForTimeout(500);
  st = await p.evaluate(() => ({ c: window.__clip.slice(), o: window.__opened.slice() }));
  if (!st.c.some(x => /image\/png/.test(x)) || st.o.length) bad.push('fb ' + JSON.stringify(st));
  if (!(await p.$('#w7s-guide [data-g=qr]')) || !(await p.$('#w7s-guide [data-g=page]'))) bad.push('fb guide buttons');
  await p.click('#w7s-guide [data-g=page]'); await p.waitForTimeout(200);
  if (!/facebook\.com/.test((await p.evaluate(() => window.__opened[0])) || '')) bad.push('fb page not opened by button');

  // 4) QR: الرفع (الصورة + النص) ← الرمز ← الرابط share.html?f=uid/id
  await p.click('#w7s-guide [data-g=qr]');
  await p.waitForSelector('#w7s-qrbox svg', { timeout: 8000 }).catch(() => bad.push('no qr svg'));
  const link = await p.$eval('#w7s-guide', g => g.dataset.link).catch(() => '');
  if (!/\/bureau\/share\.html\?f=[0-9a-f-]{36}\/[a-z0-9-]+$/.test(link || '')) bad.push('qr link ' + link);
  const keys = [...store.keys()];
  if (!keys.some(k => /\.jpg$/.test(k)) || !keys.some(k => /\.json$/.test(k))) bad.push('upload ' + keys.join());
  const meta = JSON.parse((store.get(keys.find(k => /\.json$/.test(k))) || { body: '{}' }).body.toString());
  if (meta.t !== TEXT || meta.x !== 'jpg') bad.push('meta ' + JSON.stringify(meta));
  await p.waitForTimeout(400);
  if (!/old-1\.jpg/.test((store.get('__deleted') || { body: '' }).body.toString())) bad.push('old share files not cleaned');
  if (SHOT) await p.screenshot({ path: SHOT + '/qr-desktop.png' });
  // نفس الرمز مرة ثانية بلا رفع جديد
  const n1 = store.size; await p.click('.w7s [data-act=qr]'); await p.waitForTimeout(600);
  if (store.size !== n1) bad.push('re-uploaded on second click');
  await p.click('#w7s-guide [data-g=link]'); await p.waitForTimeout(200);
  if (!(await p.evaluate(l => window.__clip.includes(l), link))) bad.push('copy link');

  // 5) التيليفون: share.html ← المعاينة + «📤 شارك» بالملف والنص
  const ph = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await ph.addInitScript(() => {
    window.__shared = []; navigator.canShare = (d) => !!(d && d.files); navigator.share = async (d) => { window.__shared.push({ f: (d.files || []).map(x => x.type + ':' + x.size).join(), t: d.text || '' }); };
    document.execCommand = () => true;
  });
  const q = await ph.newPage(); q.on('pageerror', e => errs.push('share.html: ' + e.message));
  await q.route(/\/storage\/v1\/object\//, shareRoute);
  await q.route(/googleapis|gstatic/, r => r.abort());
  await q.goto(link.replace(/^https?:\/\/[^/]+/, 'http://localhost:8777')); await q.waitForTimeout(1500);
  if (!(await q.$('.pv img'))) bad.push('share.html no preview');
  if (!(await q.$('#go'))) bad.push('share.html no share button');
  else {
    await q.click('#go'); await q.waitForTimeout(300);
    const s = await q.evaluate(() => window.__shared.slice());
    if (s.length !== 1 || !/^image\/jpeg:\d+/.test(s[0].f) || s[0].t !== TEXT) bad.push('phone share ' + JSON.stringify(s));
  }
  if ((await q.textContent('#txt').catch(() => '')) !== TEXT) bad.push('share.html text');
  if (SHOT) await q.screenshot({ path: SHOT + '/share-phone.png' });
  // رابط ما بقاش ← رسالة واضحة
  await q.goto('http://localhost:8777/bureau/share.html?f=11111111-2222-3333-4444-555555555555/zzzzzz-1'); await q.waitForTimeout(1200);
  if (!/ما بقاش/.test(await q.textContent('#box'))) bad.push('expired msg');
  await q.goto('http://localhost:8777/bureau/share.html?f=../x'); await q.waitForTimeout(600);
  if (!/ناقص ولا غالط/.test(await q.textContent('#box'))) bad.push('bad link msg');
  await ph.close();

  // 6) بلا حساب (وضع العرض ولا خرج) ← رسالة «دخل لحسابك» بلا رفع
  await p.keyboard.press('Escape');
  await p.evaluate(() => { window.__savedUp = window.W777Share.uploader; window.W777Share.uploader = async () => { throw new Error('nologin'); }; });
  await openImg(); await p.click('.w7s [data-act=qr]'); await p.waitForTimeout(500);
  if (!/تدخل لحسابك/.test(await p.textContent('#w7s-guide'))) bad.push('nologin msg ' + (await p.textContent('#w7s-guide')));
  if (!(await p.$('#w7s-guide [data-g=retry]'))) bad.push('no retry');
  await p.keyboard.press('Escape');
  await p.evaluate(() => { window.W777Share.uploader = window.__savedUp; });

  // 7) صفحة العقار: «شارك» فالحاسوب ← نفس اللوحة (ماشي قائمة الماك)
  await p.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 40; c.height = 40; const blob = await new Promise(r => c.toBlob(r, 'image/jpeg'));
    await window.W777_DB.put('files', { id: 'v290ph', owner: 'v290p', blob, type: 'image/jpeg' });
    await window.W777_DB.saveRec('properties', { id: 'v290p', ref: 'V-290', title: 'شقة للتجربة', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', priceMin: 500000, media: [{ id: 'v290ph', kind: 'photo', wm: true }], createdAt: new Date().toISOString() });
  });
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = '#/property/v290p'; }); await p.waitForTimeout(1500);
  const shb = await p.$('#p-share');
  if (shb) {
    await p.evaluate(() => { window.__shared.length = 0; }); await shb.click(); await p.waitForTimeout(800);
    const sheet = await p.$('.w7s'); const sh = await p.evaluate(() => window.__shared.length);
    if (!sheet && sh) bad.push('property share still uses the system menu on desktop');
    else if (!sheet) bad.push('property share: no sheet (photo blob missing?)');
  } else bad.push('no #p-share');
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
