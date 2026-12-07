// v288: (1) PDF/REELS/الملصق كيستعملو نفس لوحة «شارك» (+ «👁️ فتح»، «📱 للتيليفون»، واتساب بلا الإضافة)
//       (2) «🧭 اكتشف التطبيق» (#/explore): كل الخدمات المخبّية بزر، وكل رابط كيحل صفحة خدامة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => {
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* إطار خارجي */ }
    window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return {}; };
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push(t); }, write: async (items) => { window.__clip.push('img:' + items[0].types.join()); } }, configurable: true });
    window.__shared = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared.push({ f: (d.files || []).map(x => x.type).join(), t: d.text || '' }); };
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);

  // 1) PDF: اللوحة كتبان بـ«👁️ فتح» و«📱 للتيليفون» بلا «أخرى»
  await p.evaluate(() => window.W777Share.open({ blob: new Blob(['%PDF-1.4'], { type: 'application/pdf' }), name: 'PROJECT-T.pdf', text: 'مدرسة للبيع' }));
  await p.waitForTimeout(300);
  if (!/الـ PDF/.test(await p.textContent('.w7s h3'))) bad.push('pdf title');
  if (!(await p.$('.w7s [data-act=open]')) || await p.$('.w7s [data-act=system]')) bad.push('pdf actions');
  await p.click('.w7s [data-act=open]'); await p.waitForTimeout(200);
  let st = await p.evaluate(() => ({ o: window.__opened.slice() }));
  if (!/^blob:/.test(st.o[0] || '')) bad.push('pdf open ' + JSON.stringify(st));
  // v290: AirDrop ولا داخل «📱 نشر مباشر من التيليفون» (بلا حساب ← الدليل + AirDrop)
  await p.evaluate(() => { window.__up = window.W777Share.uploader; window.W777Share.uploader = null; });
  await p.click('.w7s [data-net=snapchat]'); await p.waitForTimeout(300);
  await p.click('#w7s-guide [data-g=air]'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.W777Share.uploader = window.__up; });
  st = await p.evaluate(() => ({ s: window.__shared.slice() }));
  if (st.s.length !== 1 || st.s[0].f !== 'application/pdf') bad.push('phone share ' + JSON.stringify(st));
  if (!/AirDrop/.test(await p.textContent('#w7s-guide'))) bad.push('phone guide');
  // فيسبوك مع PDF (v294): ← التيليفون (الرمز)، بلا نسخ صورة
  await p.evaluate(() => { window.__clip.length = 0; window.__dl = 0; window.__opened.length = 0; });
  await p.click('.w7s [data-net=facebook]'); await p.waitForTimeout(400);
  st = await p.evaluate(() => ({ c: window.__clip.slice(), o: window.__opened.slice(), d: window.__dl }));
  if (st.c.some(x => /^img:/.test(x)) || st.d !== 1 || !/facebook/.test(st.o[0] || '')) bad.push('pdf fb ' + JSON.stringify(st));
  if (SHOT) await p.screenshot({ path: SHOT + '/pdf-sheet.png' });
  await p.keyboard.press('Escape');

  // 2) واتساب (v290): بلا قائمة الماك ← زر «💬 تطبيق WhatsApp» ← الصورة كتتنسخ + واتساب كيتحل
  await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 40; c.height = 40; c.getContext('2d').fillRect(0, 0, 40, 40); const blob = await new Promise(r => c.toBlob(r, 'image/jpeg')); window.__shared.length = 0; window.W777Share.open({ blob, name: 'a.jpg', text: 'شقة للبيع' }); });
  await p.waitForTimeout(300);
  await p.evaluate(() => { window.__clip.length = 0; window.__opened.length = 0; localStorage.removeItem('w7s_wa'); });
  await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(600);
  // v304: بلا ذاكرة ← التطبيق مباشرة (الصورة منسوخة + واتساب كيتحل)، بلا قائمة الجهاز
  if ((await p.evaluate(() => window.__shared.length)) !== 0) bad.push('wa: used the system menu by default (v304)');
  st = await p.evaluate(() => ({ c: window.__clip.slice(), o: window.__opened.slice() }));
  if (!st.c.some(x => /image\/png/.test(x)) || !/whatsapp/.test(st.o[0] || '')) bad.push('wa direct ' + JSON.stringify(st));
  if (!/لصق/.test(await p.textContent('#w7s-guide'))) bad.push('wa direct guide');
  if (!(await p.$('#w7s-guide [data-g=wamenu]'))) bad.push('no «WhatsApp كاين فالقائمة»');
  await p.keyboard.press('Escape');

  // 3) صفحة PDF (project) كتحمّل اللوحة، و«777» ما كيبقاش حدا الشعار
  const pj = await c.newPage(); pj.on('pageerror', e => errs.push('project: ' + e.message));
  await pj.route(/googleapis|gstatic|unpkg|jsdelivr/, r => r.abort());
  await pj.goto(BASE + 'project/index.html'); await pj.waitForTimeout(1200);
  if (!(await pj.evaluate(() => !!window.W777Share))) bad.push('project: no W777Share');
  await pj.close();

  // 4) «🧭 اكتشف التطبيق»
  if (!(await p.$('.sidenav a[href="#/explore"]'))) bad.push('no explore in sidenav');
  // v289: «الكتالوج» فآخر القائمة
  const last = await p.$$eval('.sidenav a[href]', a => a[a.length - 1].getAttribute('href'));
  if (last !== '#/downloads') bad.push('downloads not last: ' + last); // v299
  await p.evaluate(() => { location.hash = '#/explore'; }); await p.waitForTimeout(1000);
  const items = await p.$$eval('.xp-it', a => a.map(x => ({ h: x.getAttribute('href'), ext: x.target === '_blank', tour: x.hasAttribute('data-tour') })));
  if (items.length < 25) bad.push('explore items ' + items.length);
  if (SHOT) await p.screenshot({ path: SHOT + '/explore.png', fullPage: true });
  // كل رابط داخلي كيحل صفحة بلا «⚠️» ولا خطأ
  const seen = new Set();
  for (const it of items.filter(x => !x.ext && !x.tour)) {
    if (seen.has(it.h)) continue; seen.add(it.h);
    await p.evaluate(h => { location.hash = h; }, it.h); await p.waitForTimeout(700);
    const t = await p.evaluate(() => (document.querySelector('#main') || document.body).innerText.slice(0, 400));
    if (!t.trim() || /ما تحلّاتش|عاود \/ 🏠|الصفحة ما كايناش/.test(t)) bad.push('route ' + it.h + ': ' + t.slice(0, 60));
  }
  for (const it of items.filter(x => x.ext)) if (!/\.html|catalog/.test(it.h)) bad.push('ext ' + it.h);
  console.log(JSON.stringify({ bad, errs, n: items.length, routes: seen.size })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
