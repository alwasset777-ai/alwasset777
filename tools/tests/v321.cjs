// v321: صور «دليل الاستعمال» بالفرنسية — guide/fr/ فيها نفس الصور، التطبيق بالفرنسية كيعرضها، العربية كتبقى، وصورة ناقصة ← العربية
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const path = require('path');
const BASE = 'http://localhost:8777/bureau/'; const DOCS = path.join(__dirname, '../../docs/bureau');
(async () => {
  const bad = [];
  global.window = {}; require(path.join(DOCS, 'guide-data.js')); const G = window.W777_GUIDE;
  const imgs = [...new Set(G.lessons.flatMap(l => l.img))];
  imgs.forEach(x => { if (!fs.existsSync(path.join(DOCS, 'guide/fr', x + '.webp'))) bad.push('missing guide/fr/' + x); });
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const errs = [];
  const run = async (lang, block) => {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(l => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; if (l) localStorage.w777_lang = l; }, lang);
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
    if (block) await p.route(new RegExp('guide/fr/' + block), r => r.fulfill({ status: 404, body: '' }));
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.evaluate(() => { location.hash = '#/guide/5'; }); await p.waitForTimeout(1800);
    const r = await p.$$eval('.gd-shots img', a => a.map(i => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 300 })));
    await p.close(); return r;
  };
  const ar = await run('', null); if (!ar.length || !ar.every(x => x.ok && /^guide\/a03/.test(x.src))) bad.push('ar ' + JSON.stringify(ar));
  const fr = await run('fr', null); if (!fr.length || !fr.every(x => x.ok && /^guide\/fr\//.test(x.src))) bad.push('fr ' + JSON.stringify(fr));
  const fb = await run('fr', 'a03-fab'); if (!fb.length || !fb.every(x => x.ok && /^guide\/a03/.test(x.src))) bad.push('fallback ' + JSON.stringify(fb));
  await b.close();
  if (errs.length) bad.push('errs ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify({ fr: imgs.length, bad }));
  process.exit(bad.length ? 1 : 0);
})();
