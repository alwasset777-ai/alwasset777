// v285: REELS ما كيتسدّش فـSafari — الصور اللي كتمشي للاستوديو: 12 على الأكثر، مصغّرة لـ2048px (fitBlob)، والصفحة كتبقى
const { chromium } = require('playwright'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_demo = '1'; localStorage.w777_open_sound = '0'; });
  await p.route(/googleapis|gstatic|vercel\.app|unpkg|supabase\.co/, r => r.abort());
  await p.goto(BASE); await p.waitForTimeout(3000);
  // 1) fitBlob: 4000×3000 ← 2048×1536؛ صورة صغيرة كتبقى كيف هي
  const r = await p.evaluate(async () => {
    const mk = (w, h) => new Promise(res => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#c33'; x.fillRect(0, 0, w, h); c.toBlob(res, 'image/jpeg', 0.9); });
    const big = await mk(4000, 3000), small = await mk(800, 600);
    const a = await window.W777_TEST.fitBlob(big, 2048), s = await window.W777_TEST.fitBlob(small, 2048);
    const dim = async bl => { const i = await createImageBitmap(bl); return [i.width, i.height]; };
    return { a: await dim(a), same: s === small };
  });
  if (r.a[0] !== 2048 || r.a[1] !== 1536 || !r.same) bad.push('fitBlob ' + JSON.stringify(r));
  // 2) صفحة العقار ← «🎬 فيديو Reels» ← الصفحة كتبقى والاستوديو كيتحل
  await p.goto(BASE + '#/properties'); await p.waitForTimeout(1500);
  const href = await p.$eval('a[href^="#/property/"]:not([href$="/new"])', a => a.getAttribute('href')).catch(() => null);
  if (!href) bad.push('no property'); else {
    await p.goto(BASE + href); await p.waitForTimeout(1200);
    await p.click('a[href*="m=reels&p="]', { force: true }); await p.waitForTimeout(5000);
    const st = await p.evaluate(() => ({ h: location.hash, fr: !!document.getElementById('reels-frame') }));
    if (!/m=reels/.test(st.h) || !st.fr) bad.push('reels page ' + JSON.stringify(st));
    const fr = p.frames().find(f => /reels\/index\.html/.test(f.url()));
    const n = fr ? await fr.evaluate(() => (typeof S !== 'undefined' && S.photos) ? S.photos.length : -1).catch(() => -2) : -3;
    if (n > 12) bad.push('photos ' + n);
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
