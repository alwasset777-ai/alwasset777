// v320: «دليل الاستعمال» الجديد — 73 درس بصور من النسخة الحالية، كل صورة كاينة وكتتحمّل، الدرس كيتحل، والفيديوهات (21) كاينين
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/'; const DOCS = path.join(__dirname, '../../docs/bureau');
(async () => {
  const bad = [];
  global.window = {}; require(path.join(DOCS, 'guide-data.js')); const G = window.W777_GUIDE;
  if (G.lessons.length < 70) bad.push('lessons ' + G.lessons.length);
  const imgs = [...new Set(G.lessons.flatMap(l => l.img))];
  imgs.forEach(x => { if (!fs.existsSync(path.join(DOCS, 'guide', x + '.webp'))) bad.push('missing guide/' + x); });
  G.lessons.forEach((l, i) => { if (!l.steps.length || !l.go || !G.parts[l.p]) bad.push('lesson ' + (i + 1)); if (/«\+» الأحمر|agence001|كلمة السر ديالك/.test(JSON.stringify(l))) bad.push('old text ' + (i + 1)); });
  // صور الدليل القديمة ما بقاتش (كل ملف فـ guide/ مستعمل)
  fs.readdirSync(path.join(DOCS, 'guide')).filter(f => f.endsWith('.webp')).forEach(f => { if (!imgs.includes(f.replace(/\.webp$/, ''))) bad.push('unused guide/' + f); });
  // الفيديوهات
  const S = require('../tuto/stages.cjs');
  S.forEach(s => ['mp4', 'jpg'].forEach(x => { if (!fs.existsSync(path.join(DOCS, 'tuto', String(s.n).padStart(2, '0') + '.' + x))) bad.push('tuto ' + s.n + '.' + x); }));
  S.forEach(s => s.lessons.forEach(n => { if (!G.lessons[n - 1]) bad.push('stage ' + s.n + ' lesson ' + n); }));
  const idx = fs.readFileSync(path.join(DOCS, 'tuto/index.html'), 'utf8'); if (!idx.includes(`${S.length} فيديو`)) bad.push('tuto index count');
  // فالتطبيق: صفحة الدليل + درس
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(() => { location.hash = '#/guide'; }); await p.waitForTimeout(1500);
  const n = await p.$$eval('.gd-card', a => a.length); if (n !== G.lessons.length) bad.push('cards ' + n + '/' + G.lessons.length);
  const vid = await p.$eval('a[href="tuto/"]', a => a.textContent); if (!vid.includes(`(${S.length})`)) bad.push('video btn ' + vid);
  await p.evaluate(() => { location.hash = '#/guide/5'; }); await p.waitForTimeout(1500);
  const ok = await p.$$eval('.gd-shots img', a => a.length && a.every(i => i.complete && i.naturalWidth > 300)); if (!ok) bad.push('lesson images');
  const t = await p.$eval('.gd-text h1', e => e.textContent); if (t !== G.lessons[4].t) bad.push('lesson title ' + t);
  await p.click('#gd-try'); await p.waitForTimeout(1200); if (!/^#\/?$/.test(await p.evaluate(() => location.hash))) bad.push('try → ' + await p.evaluate(() => location.hash));
  await b.close();
  if (errs.length) bad.push('errs ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify({ lessons: G.lessons.length, images: imgs.length, videos: S.length, bad }));
  process.exit(bad.length ? 1 : 0);
})();
