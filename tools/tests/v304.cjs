// v304: 📣 المشاركة المباشرة فالمجموعات (بالصورة + النص) + واتساب فالحاسوب كيتفكر الطريقة
//  - واتساب (المجموعة): الصورة كتتنسخ + WhatsApp كيتحل على المجموعة (whatsapp://chat?code=) فنفس الضغطة
//  - «WhatsApp كاين فقائمة المشاركة» ← كيتفكر ← المرة الجاية: قائمة الجهاز بالملف + النص مباشرة
//  - تيليغرام: البوت مربوط بالمجموعة ← نشر مباشر (telegram_group)؛ فيسبوك ← المجموعة كتتحل والصورة منسوخة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const GRP = { wa_group: 'https://chat.whatsapp.com/AbCdEfGhIjK123', tg_group: 'https://t.me/wassetgroup', fb_group: 'https://www.facebook.com/groups/wasset' };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await c.addInitScript(() => {
    localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1';
    window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; };
    window.__nav = []; window.__w7nav = u => window.__nav.push(u);
    window.__clip = []; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip.push('txt:' + t.slice(0, 40)); }, write: async (items) => { window.__clip.push('img:' + items[0].types.join()); } }, configurable: true });
    window.__share = []; navigator.canShare = () => true; navigator.share = async (d) => { window.__share.push({ files: (d.files || []).map(f => f.type), text: (d.text || '').slice(0, 30) }); };
    window.__dl = 0; const oc = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { window.__dl++; return; } return oc.call(this); };
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [Object.assign({ id: 1, name: 'منير', ai_enabled: true, socials: {} }, GRP)] }));
  const pubs = [];
  await p.route(/\/functions\/v1\/w777-agent/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (d.social && d.social.op === 'status') return r.fulfill({ json: { telegram: { ok: true, bot: 'wasset_bot', chat: 'قناة' }, telegram_group: { ok: true, chat: 'مجموعة الوسيط' }, meta: { ok: false, why: 'no_token' } } });
    if (d.social && d.social.op === 'publish') { pubs.push({ t: d.social.targets, img: (d.social.image || '').slice(0, 15) }); return r.fulfill({ json: { results: { telegram_group: { ok: true, url: '' } } } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(async () => {
    await window.W777_DB.saveRec('properties', { id: 'g4', ref: 'GS-4', title: 'شقة للمجموعات', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMin: 650000, areaTotal: 90, media: [], createdAt: new Date().toISOString() });
  });
  await p.reload(); await p.waitForTimeout(1500);
  await p.evaluate(() => { location.hash = '#/property/g4'; }); await p.waitForTimeout(3500); // الملصق كيتوجّد من قبل
  const reset = () => p.evaluate(() => { window.__opened.length = 0; window.__nav.length = 0; window.__clip.length = 0; window.__share.length = 0; document.querySelectorAll('.w7s-bg').forEach(x => x.remove()); });

  // 1) واتساب (أول مرة): الصورة منسوخة + WhatsApp كيتحل على المجموعة
  await p.click('[data-gs=wa]'); await p.waitForTimeout(700);
  let st = await p.evaluate(() => ({ nav: window.__nav.slice(), clip: window.__clip.slice(), share: window.__share.length, gd: (document.querySelector('#w7s-guide') || {}).textContent || '' }));
  if (st.nav[0] !== 'whatsapp://chat?code=AbCdEfGhIjK123') bad.push('wa nav ' + JSON.stringify(st.nav));
  if (!st.clip.some(x => /^img:image\/png/.test(x))) bad.push('wa clip ' + JSON.stringify(st.clip));
  if (st.share) bad.push('wa used menu first time');
  if (!/المجموعة/.test(st.gd) || !/لصق/.test(st.gd)) bad.push('wa guide ' + st.gd.slice(0, 120));
  if (SHOT) await p.screenshot({ path: SHOT + '/v304-wa.png' });
  // «WhatsApp كاين فقائمة المشاركة ديالي» ← القائمة بالملف + كيتفكر
  await p.click('#w7s-guide [data-g=wamenu]'); await p.waitForTimeout(400);
  st = await p.evaluate(() => ({ share: window.__share.slice(), mode: localStorage.w7s_wa }));
  if (st.mode !== 'menu' || !st.share.length || st.share[0].files[0] !== 'image/jpeg') bad.push('wa menu ' + JSON.stringify(st));
  await reset();
  await p.click('[data-gs=wa]'); await p.waitForTimeout(600);
  st = await p.evaluate(() => ({ share: window.__share.slice(), nav: window.__nav.slice() }));
  if (st.share.length !== 1 || st.nav.length || !/شقة|للبيع|مكناس|GS/.test(st.share[0].text + ' ')) bad.push('wa remembered ' + JSON.stringify(st));
  await reset();

  // 2) تيليغرام: البوت مربوط بالمجموعة ← نشر مباشر
  await p.click('[data-gs=tg]'); await p.waitForTimeout(1500);
  const res = await p.textContent('#w7s-pubres').catch(() => '');
  if (!pubs.length || JSON.stringify(pubs[0].t) !== '["telegram_group"]' || !/^data:image\/jpeg/.test(pubs[0].img) || !/تنشر/.test(res || '')) bad.push('tg ' + JSON.stringify(pubs) + res);
  if (SHOT) await p.screenshot({ path: SHOT + '/v304-tg.png' });
  await reset();

  // 3) فيسبوك: المجموعة كتتحل + الصورة منسوخة + «نسخ النص»
  await p.click('[data-gs=fb]'); await p.waitForTimeout(700);
  st = await p.evaluate(() => ({ o: window.__opened.slice(), clip: window.__clip.slice() }));
  if (st.o[0] !== GRP.fb_group || !st.clip.some(x => /^img:/.test(x))) bad.push('fb ' + JSON.stringify(st));
  await p.click('#w7s-guide [data-g=text]'); await p.waitForTimeout(300);
  if (!(await p.evaluate(() => window.__clip.some(x => /^txt:/.test(x))))) bad.push('fb text copy');
  await reset();

  // 4) «مشاركة» العادية: واتساب كيتبع نفس الذاكرة (menu) ← القائمة؛ بلا ذاكرة ← التطبيق + النص معمّر
  const openSheet = () => p.evaluate(async () => { const cv = document.createElement('canvas'); cv.width = 40; cv.height = 40; const bl = await new Promise(r => cv.toBlob(r, 'image/jpeg')); window.W777Share.open({ blob: bl, name: 'a.jpg', text: 'شقة للبيع' }); });
  await openSheet(); await p.waitForTimeout(300); await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(400);
  if ((await p.evaluate(() => window.__share.length)) !== 1) bad.push('sheet wa menu');
  await reset(); await p.evaluate(() => { localStorage.removeItem('w7s_wa'); });
  await openSheet(); await p.waitForTimeout(300); await p.click('.w7s [data-net=whatsapp]'); await p.waitForTimeout(600);
  st = await p.evaluate(() => ({ share: window.__share.length, nav: window.__nav.concat(window.__opened), clip: window.__clip.slice() }));
  // الماك ← whatsapp://send?text= ؛ هنا (Linux) ← WhatsApp Web بالنص
  if (st.share || !/^(whatsapp:\/\/send\?text=|https:\/\/web\.whatsapp\.com\/send\?text=)/.test(st.nav[0] || '') || !st.clip.some(x => /^img:/.test(x))) bad.push('sheet wa app ' + JSON.stringify(st));
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
