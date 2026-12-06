// v294: «مشاركة» بضغطة وحدة (بحال «مشاركة» من الصور): واتساب/تيليغرام/البريد ← قائمة الجهاز بالملف،
//       فيسبوك/إنستغرام المربوطين ← نشر مباشر من الحاسوب، الغير مربوطين ← الرمز (QR) مباشرة، X ← نسخ + الصفحة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => {
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ }
    window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return {}; };
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push(t); }, write: async (items) => { window.__clip.push('img:' + items[0].types.join()); } }, configurable: true });
    window.__shared = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__shared.push({ f: (d.files || []).map(x => x.type).join(), t: d.text || '' }); };
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  const calls = [];
  await p.route(/\/functions\/v1\/w777-agent/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (!d.social) return r.fulfill({ json: { ok: true } });
    calls.push({ op: d.social.op, t: d.social.targets, img: (d.social.image || '').slice(0, 15), text: d.social.text });
    if (d.social.op === 'status') return r.fulfill({ json: { telegram: { ok: false, why: 'no_token' }, meta: { ok: true, page: 'مجموعة الوسيط', ig: null } } });
    return r.fulfill({ json: { results: { facebook: { ok: true, url: 'https://www.facebook.com/123_456' } } } });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
  const TEXT = 'محل تجاري للبيع 80 م² — 500 000 درهم';
  const openImg = () => p.evaluate(async (TEXT) => {
    const c = document.createElement('canvas'); c.width = 60; c.height = 80; c.getContext('2d').fillRect(0, 0, 60, 80);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.9));
    window.__shared.length = 0; window.__clip.length = 0; window.__opened.length = 0;
    window.W777Share.open({ blob, name: 'W777-0331.jpg', text: TEXT, title: 'محل' });
  }, TEXT);
  await openImg(); await p.waitForTimeout(900); // الحالة ديال الربط كتجي من الأول

  // 1) v296: فيسبوك مربوط ← النشر كيبدا فنفس الضغطة (الصورة + النص) ← رابط المنشور
  if (await p.$('.w7s .w7s-direct')) bad.push('v296: big QR button still there');
  await p.click('.w7s [data-net=facebook]'); await p.waitForTimeout(900);
  if (!(await p.$('#w7s-pubres'))) bad.push('fb: no direct publish ' + await p.textContent('#w7s-guide'));
  else {
    const pc = calls.find(x => x.op === 'publish');
    if (!pc || pc.t.join() !== 'facebook' || !/^data:image\//.test(pc.img) || pc.text !== TEXT) bad.push('publish call ' + JSON.stringify(calls));
    if (!/تنشر فـFacebook/.test(await p.textContent('#w7s-pubres')) || !(await p.$('#w7s-pubres a[href*="facebook.com/123_456"]'))) bad.push('publish result');
    if (SHOT) await p.screenshot({ path: SHOT + '/fb-direct.png' });
  }
  // 2) v296: إنستغرام (ما مربوطش) ← «اربط مرة وحدة» بلا رمز QR
  await p.click('.w7s [data-net=instagram]'); await p.waitForTimeout(300);
  const gi = await p.textContent('#w7s-guide');
  if (!/اربط/.test(gi) || await p.$('#w7s-qrbox')) bad.push('ig need link ' + gi);
  // 3) تيليغرام (ما مربوطش) + Safari ← قائمة الجهاز بالملف
  await p.click('.w7s [data-net=telegram]'); await p.waitForTimeout(300);
  let s = await p.evaluate(() => window.__shared.slice());
  if (s.length !== 1 || s[0].f !== 'image/jpeg' || s[0].t !== TEXT) bad.push('telegram system ' + JSON.stringify(s));
  // 4) LinkedIn ← النسخ + الصفحة فنفس الضغطة
  await p.click('.w7s [data-net=linkedin]'); await p.waitForTimeout(500);
  s = await p.evaluate(() => ({ o: window.__opened.slice(), c: window.__clip.slice() }));
  if (!/linkedin\.com/.test(s.o[0] || '') || !s.c.some(x => /image\/png/.test(x))) bad.push('linkedin ' + JSON.stringify(s));
  // 5) «🔗 اربط» من الرمز ← الإعدادات
  await p.click('.w7s [data-net=instagram]'); await p.waitForTimeout(300);
  const acc = await p.$('#w7s-guide [data-g=acc]');
  if (!acc) bad.push('no link-account button');
  else { await acc.click(); await p.waitForTimeout(800); if (!/settings\?s=office&lk=1/.test(await p.evaluate(() => location.hash)) || await p.$('.w7s')) bad.push('acc → settings'); }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
