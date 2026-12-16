// v305: (1) «🩺 الفحص»: زر «رجوع» حدا «عاود الفحص» و«الرئيسية» ← الصفحة اللي قبل
//       (2) كلمة «المجموعات» كتتبدل مع اللغة (18 لغة × النهار/الليل) + اللمعة كتبع نفس الكلمة
//       (3) العدادات بالأحمر والأسود والأبيض
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const LANGS = ['fr', 'en', 'es', 'it', 'de', 'nl', 'pt-PT', 'da', 'ru', 'zh-CN', 'ko', 'hi', 'ur', 'pa-Arab', 'fa', 'iw', 'ber-Latn', 'ber'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ id: 1, name: 'منير', ai_enabled: true, socials: {}, wa_group: 'https://chat.whatsapp.com/AbCdEfGhIjK123', tg_group: 'https://t.me/x', fb_group: 'https://www.facebook.com/groups/x' }] }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(async () => { const t = new Date().toISOString(); await W777_DB.saveRec('properties', { id: 'g1', ref: 'W777-0101', type: 'apartment', transaction: 'sale', status: 'available', city: 'مكناس', priceMax: 500000, createdAt: t, updatedAt: t }); await W777_TEST.loadAll(); location.hash = '#/x'; }); await p.waitForTimeout(500);
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);

  // 3) العدادات: الرقم أحمر، القوس أسود ← أحمر، الإطار أبيض
  const g = await p.$$eval('.hst', a => a.map(x => { const n = x.querySelector('.hnum'); const bf = getComputedStyle(x, '::before').backgroundImage; return { n: n ? getComputedStyle(n).color : '', bg: getComputedStyle(x).backgroundColor, arc: /rgb\(17, 17, 17\)/.test(bf) && /rgb\(215, 25, 32\)/.test(bf) }; }));
  if (g.length < 4) bad.push('gauges ' + g.length);
  g.forEach((x, i) => { if (x.n !== 'rgb(215, 25, 32)' || x.bg !== 'rgb(255, 255, 255)' || !x.arc) bad.push('gauge ' + i + ' ' + JSON.stringify(x)); });
  if (SHOT) { await p.$eval('.hstats', e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(2500); await p.screenshot({ path: SHOT + '/v305-gauges.png' }); }

  // 2) «المجموعات» بالفرنسية ← l10n/fr، والرجوع للعربية ← الأصل
  const gw = () => p.$$eval('.grp-word2', a => a.map(w => ({ src: [...w.querySelectorAll('img')].map(i => i.getAttribute('src')), ok: [...w.querySelectorAll('img.gw-day')].every(i => i.complete && i.naturalHeight === 120), m: w.style.getPropertyValue('--gwm') })));
  let w0 = await gw();
  if (!w0.length || !/icons\/brand\/majmouat-dark\.webp/.test(w0[0].src[0])) bad.push('ar word ' + JSON.stringify(w0));
  await p.click('#btn-lang'); await p.waitForTimeout(400); await p.click('.lang-opt[data-lang="fr"]'); await p.waitForTimeout(1500);
  w0 = await gw();
  if (!w0.length || !/l10n\/fr\/majmouat-dark/.test(w0[0].src[0]) || !/l10n\/fr\/majmouat-white/.test(w0[0].src[1]) || !/l10n\/fr\/majmouat-dark/.test(w0[0].m) || !w0[0].ok) bad.push('fr word ' + JSON.stringify(w0));
  if (SHOT) { await p.$eval('.grp-word2', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/v305-fr.png' }); }
  await p.click('#btn-lang'); await p.waitForTimeout(400); await p.click('.lang-opt[data-lang="ar"]'); await p.waitForTimeout(1500);
  w0 = await gw();
  if (!/^icons\/brand\/majmouat-dark\.webp/.test(w0[0].src[0])) bad.push('back to ar ' + JSON.stringify(w0));
  const miss = await p.evaluate(async langs => { const out = []; for (const l of langs) for (const v of ['dark', 'white']) { const r = await fetch(`icons/brand/l10n/${l}/majmouat-${v}.webp?v=1`, { method: 'HEAD' }); if (!r.ok) out.push(l + '/' + v); } return out; }, LANGS);
  if (miss.length) bad.push('missing ' + miss);

  // 1) «🩺 الفحص» ← «رجوع» كيرجع للصفحة اللي قبل
  await p.evaluate(() => { location.hash = '#/properties'; }); await p.waitForTimeout(900);
  await p.evaluate(() => { location.hash = '#/check'; }); await p.waitForTimeout(2500);
  const btns = await p.$$eval('#ck-again, #ck-back, .btn-row a[href="#/"]', a => a.map(x => x.id || 'home'));
  if (btns.join() !== 'ck-again,ck-back,home') bad.push('check buttons ' + btns);
  if (SHOT) await p.screenshot({ path: SHOT + '/v305-check.png' });
  await p.click('#ck-back'); await p.waitForTimeout(800);
  const h = await p.evaluate(() => location.hash);
  if (h !== '#/properties') bad.push('back → ' + h);
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
