// v266: صور الدوائر الجديدة ديال «خدمات المجموعة» (icons/hub/svc-*.webp) — كل صورة فبلاصتها، فسطر الرئيسية والنافذة، والصفحات كتحل
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
// العنوان ← الصورة اللي خاصها تكون فالدائرة
const MAP = { 'تعلم استعمال التطبيق': 'guide', 'أكاديمية مجموعة الوسيط': 'svc-academy', 'الأخبار العقارية': 'svc-news', 'الأخبار والمجتمع': 'svc-news', 'المطابقة الذكية': 'svc-matching',
  'تدبير الكراء': 'svc-rentals', 'مقارنة الأسعار': 'svc-estimate', 'حساب القرض': 'svc-loan', 'عرض المشاريع': 'svc-projects', 'الحجز الفوري': 'svc-stays',
  'المناسبات العقارية': 'svc-events', 'المداخيل والمصاريف': 'svc-finance', 'الخريطة العقارية': 'svc-map', 'الهبة': 'svc-donations', 'نزاعات وحلول': 'svc-disputes', 'قانون التطبيق': 'svc-terms', 'طباعة العقود': 'svc-contracts' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.goto(BASE + '#/'); await p.waitForSelector('.hrow[data-hr=svc] .hub-tile'); await p.waitForTimeout(1500);
  const read = sel => p.$$eval(sel, a => a.map(t => { const i = t.querySelector('.hi > img'); return { l: t.querySelector('b').textContent, href: t.getAttribute('href'), src: i ? i.getAttribute('src') : '', w: i ? i.naturalWidth : 0, emo: !!t.querySelector('.emo') }; }));
  const check = (rows, where) => {
    if (rows.length !== 18) bad.push(where + ' count ' + rows.length); // v328: الدوائر رجعو (R4/R5/R9) + الحاسبات والسوق
    for (const r of rows) {
      if (r.emo && /^(الحاسبات|السوق)$/.test(r.l)) continue; // v324: دوائر بالإيموجي
      const f = MAP[r.l]; if (!f) { bad.push(where + ' unknown ' + r.l); continue; }
      if (!r.src.includes('icons/hub/' + f + '.webp?v=14')) bad.push(where + ' wrong image ' + r.l + ' ' + r.src);
      if (r.w !== 256) bad.push(where + ' image not loaded ' + r.l + ' ' + r.w);
      if (r.emo) bad.push(where + ' small icon (emo) ' + r.l);
    }
  };
  // (لازم الصور يتحمّلو قبل القياس)
  await p.$$eval('.hrow[data-hr=svc] .hi > img', a => Promise.all(a.map(i => (i.loading = 'eager', i.decode().catch(() => {})))));
  check(await read('.hrow[data-hr=svc] .hub-tile'), 'row');
  if (SHOT) await p.screenshot({ path: SHOT + '/row.png' });
  await p.click('.hrow[data-hr=svc] .hr-head'); await p.waitForSelector('.modal .hub-menu .hub-tile'); await p.waitForTimeout(900);
  await p.$$eval('.modal .hub-menu .hi > img', a => Promise.all(a.map(i => i.decode().catch(() => {}))));
  const modal = await read('.modal .hub-menu .hub-tile'); check(modal, 'modal');
  // الصورة مدوّرة وكتعمّر الدائرة
  // الصورة كتعمّر الدائرة بحال «دليل» (داخل الحلقة الذهبية)
  const fit = await p.$$eval('.modal .hub-menu .hub-tile .hi > img', a => [...new Set(a.map(i => i.offsetWidth))]);
  if (fit.length !== 1 || fit[0] < 60) bad.push('images not the same size ' + JSON.stringify(fit));
  if (SHOT) await p.screenshot({ path: SHOT + '/modal.png' });
  // كل دائرة كتحل صفحتها (الروابط ما تبدلوش)
  const hrefs = modal.map(r => r.href);
  for (const h of ['#/learn', '#/news', '#/stays', '#/calc', '#/terms', '#/contracts']) if (!hrefs.includes(h)) bad.push('missing link ' + h);
  await p.click('.modal .hub-menu .hub-tile[href="#/terms"]'); await p.waitForTimeout(1200);
  if (!/#\/terms/.test(p.url())) bad.push('terms tile did not open ' + p.url());
  // (v267) الكلمة بالأسود: فوسط كل صورة (0.3–0.62 من العلو) ما كاين حتى أحمر قوي، وكاين بزاف ديال الأسود
  const ink = await p.evaluate(async names => { const r = {}; for (const n of names) {
    const i = new Image(); i.src = 'icons/hub/svc-' + n + '.webp?v=14'; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0); const d = x.getImageData(20, 77, 216, 82).data; let red = 0, blk = 0;
    for (let k = 0; k < d.length; k += 4) { if (d[k] - Math.max(d[k + 1], d[k + 2]) > 90) red++; if (Math.max(d[k], d[k + 1], d[k + 2]) < 60) blk++; }
    r[n] = [red, blk]; } return r; }, ['academy', 'news', 'matching', 'rentals', 'estimate', 'loan', 'projects', 'stays', 'events', 'finance', 'map', 'donations', 'disputes', 'terms', 'contracts']);
  for (const [n, [red, blk]] of Object.entries(ink)) { if (red > 40) bad.push('red left in word ' + n + ' ' + red); if (blk < 1500) bad.push('word not black ' + n + ' ' + blk); }
  console.log(JSON.stringify({ bad, errs, fit, ink })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
