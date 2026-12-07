// v301: صور «خدمات المجموعة» بلغة التطبيق — الفرنسية من الأول، تبديل اللغة ← الصور كتتبدل، العربية ← الأصل، ملف ناقص ← العربية
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const LANGS = ['fr', 'en', 'es', 'it', 'de', 'nl', 'pt-PT', 'da', 'ru', 'zh-CN', 'ko', 'hi', 'ur', 'pa-Arab', 'fa', 'iw', 'ber-Latn', 'ber'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; if (!sessionStorage.v301) { localStorage.w777_lang = 'fr'; sessionStorage.v301 = '1'; } } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
  const imgs = () => p.$$eval('.hrow[data-hr=svc] img[data-l10n]', a => a.map(i => ({ f: i.dataset.l10n, src: i.getAttribute('src'), ok: i.complete && i.naturalWidth === 256 })));
  let im = await imgs();
  if (im.length !== 16) bad.push('svc imgs ' + im.length);
  im.forEach(x => { if (!x.src.includes('l10n/fr/' + x.f + '.webp') || !x.ok) bad.push('fr ' + JSON.stringify(x)); });
  if (SHOT) { await p.$eval('.hrow[data-hr=svc]', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/v301-fr.png' }); }
  // تبديل اللغة من الزر ← الألمانية ثم العربية
  for (const [lang, re] of [['de', /l10n\/de\//], ['ar', /^icons\/hub\/(guide|svc-[a-z]+)\.webp\?v=14$/]]) {
    await p.click('#btn-lang'); await p.waitForTimeout(400); await p.click(`.lang-opt[data-lang="${lang}"]`); await p.waitForTimeout(1500);
    im = await imgs(); if (!im.length || !im.every(x => re.test(x.src))) bad.push(lang + ' ' + JSON.stringify(im.slice(0, 2)));
  }
  // كل الملفات كاينين (18 لغة × 16 صورة)
  const miss = await p.evaluate(async ([langs, names]) => { const out = []; for (const l of langs) for (const n of names) { const r = await fetch(`icons/hub/l10n/${l}/${n}.webp?v=1`, { method: 'HEAD' }); if (!r.ok) out.push(l + '/' + n); } return out; }, [LANGS, im.map(x => x.f)]);
  if (miss.length) bad.push('missing ' + miss.slice(0, 5));
  // ملف ناقص ← الصورة العربية
  await p.evaluate(() => { const i = document.querySelector('.hrow[data-hr=svc] img[data-l10n]'); i.src = 'icons/hub/l10n/xx/none.webp'; });
  await p.waitForTimeout(600);
  const fb = await p.$eval('.hrow[data-hr=svc] img[data-l10n]', i => i.getAttribute('src'));
  if (!/^icons\/hub\/(guide|svc-[a-z]+)\.webp\?v=14$/.test(fb)) bad.push('fallback ' + fb);
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
