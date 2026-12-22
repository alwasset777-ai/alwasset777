// v291: «🔗 الربط» فالإعدادات (9 حسابات) + النشر المباشر (تيليغرام/فيسبوك/إنستغرام) من الملصق ومن منير
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  // الخادم المزيف: الإعدادات (كتتحفظ)، المفاتيح (غير الأسماء)، والنشر
  let cfg = { id: 1, name: 'منير', ai_enabled: true, socials: {}, wa_group: null, tg_group: null, fb_group: null };
  const secs = new Set(), calls = [];
  await p.route(/\/rest\/v1\/w777_agent_config/, async r => {
    if (r.request().method() === 'PATCH') { Object.assign(cfg, JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 204, body: '' }); }
    return r.fulfill({ json: [cfg] });
  });
  await p.route(/\/rest\/v1\/rpc\/w777_(set|has)_secret/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (/set_secret/.test(r.request().url())) { if (d.v) secs.add(d.n); else secs.delete(d.n); return r.fulfill({ json: !!d.v }); }
    return r.fulfill({ json: secs.has(d.n) });
  });
  await p.route(/\/functions\/v1\/w777-agent/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (!d.social) return r.fulfill({ json: { ok: true } });
    calls.push({ op: d.social.op, targets: d.social.targets, img: (d.social.image || '').slice(0, 23), text: (d.social.text || '').length });
    if (d.social.op === 'status') return r.fulfill({ json: { telegram: secs.has('telegram_bot_token') && secs.has('telegram_chat_id') ? { ok: true, bot: 'wasset_bot', chat: 'قناة الوسيط' } : { ok: false, why: 'no_token' }, meta: secs.has('meta_page_token') ? { ok: true, page: 'مجموعة الوسيط', ig: 'wasset777' } : { ok: false, why: 'no_token' } } });
    const results = {}; (d.social.targets || []).forEach(t => { results[t] = { ok: true, url: 'https://example.com/' + t }; });
    return r.fulfill({ json: { results } });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);

  // 1) الخانة فالإعدادات: 9 حسابات بالترتيب
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1800);
  const ids = await p.$$eval('#links-card .lk', a => a.map(x => x.dataset.lk));
  if (ids.join() !== 'claude,azure,whatsapp,facebook,instagram,telegram,tiktok,snapchat,linkedin,x') bad.push('platforms ' + ids.join());
  if (await p.$eval('#links-card', e => e.hidden).catch(() => true)) bad.push('links card hidden in office tab');
  const svgs = await p.$$eval('#links-card .lk-ic svg', a => a.length); if (svgs < 7) bad.push('icons ' + svgs);

  // 2) إنستغرام + واتساب: الروابط كيتحفظو
  await p.click('.lk[data-lk=instagram] summary'); await p.fill('.lk[data-lk=instagram] [data-lkf=ig]', '@wasset777');
  await p.click('[data-lk-save=instagram]'); await p.waitForTimeout(800);
  if (cfg.socials.ig !== '@wasset777') bad.push('ig not saved ' + JSON.stringify(cfg.socials));
  if (!/مربوط/.test(await p.textContent('#lk-st-instagram'))) bad.push('ig status');
  await p.click('.lk[data-lk=whatsapp] summary'); await p.fill('.lk[data-lk=whatsapp] [data-lkf=wa]', '0612345678');
  await p.fill('.lk[data-lk=whatsapp] [data-lkf="@wa_group"]', 'https://chat.whatsapp.com/TEST');
  await p.click('[data-lk-save=whatsapp]'); await p.waitForTimeout(800);
  if (cfg.socials.wa !== '0612345678' || cfg.wa_group !== 'https://chat.whatsapp.com/TEST') bad.push('wa not saved ' + JSON.stringify(cfg));
  // رابط غالط ← ما كيتحفظش
  await p.click('.lk[data-lk=linkedin] summary'); await p.fill('.lk[data-lk=linkedin] [data-lkf=linkedin]', 'n importe quoi !!');
  await p.click('[data-lk-save=linkedin]'); await p.waitForTimeout(500);
  if (cfg.socials.linkedin) bad.push('bad linkedin saved');
  const soc = await p.evaluate(() => window.W777_TEST.agSocials());
  if (!soc || soc.instagram !== 'https://www.instagram.com/wasset777' || soc.whatsapp !== 'https://wa.me/212612345678' || soc.whatsapp_group !== 'https://chat.whatsapp.com/TEST') bad.push('agSocials ' + JSON.stringify(soc));

  // 3) تيليغرام: مفتاح غالط ← رفض؛ صحيح + القناة ← الأسماء فقط كيتسجلو، والحالة كتولي خضرا
  await p.click('.lk[data-lk=telegram] summary');
  await p.fill('[data-lks=telegram_bot_token]', 'abc'); await p.click('[data-lk-save=telegram]'); await p.waitForTimeout(500);
  if (secs.has('telegram_bot_token')) bad.push('bad token accepted');
  await p.fill('[data-lks=telegram_bot_token]', '123456789:AAEhBOweik6ad9r_QXMENQjcrGbqCr4K-ra');
  await p.fill('[data-lks=telegram_chat_id]', 'https://t.me/wasset_canal'); await p.click('[data-lk-save=telegram]'); await p.waitForTimeout(1200);
  if (!secs.has('telegram_bot_token') || !secs.has('telegram_chat_id')) bad.push('telegram secrets ' + [...secs]);
  if (!/النشر المباشر خدام/.test(await p.textContent('#lk-auto-telegram'))) bad.push('telegram status ' + await p.textContent('#lk-auto-telegram'));
  if (await p.inputValue('[data-lks=telegram_bot_token]')) bad.push('token stays in the field');
  // Meta (فيسبوك) ← حتى إنستغرام كيولي خدام
  await p.click('.lk[data-lk=facebook] summary');
  await p.fill('[data-lks=meta_page_token]', 'EAAG' + 'x'.repeat(60)); await p.click('[data-lk-save=facebook]'); await p.waitForTimeout(1200);
  if (!/الصفحة «مجموعة الوسيط»/.test(await p.textContent('#lk-auto-facebook'))) bad.push('fb status');
  if (!/@wasset777/.test(await p.textContent('#lk-auto-instagram'))) bad.push('ig auto status');
  // Claude
  await p.click('.lk[data-lk=claude] summary');
  await p.fill('#lk-claude-key', 'sk-ant-api03-' + 'a'.repeat(40)); await p.click('[data-lk-claude]'); await p.waitForTimeout(800);
  if (!secs.has('anthropic_api_key') || !/Claude/.test(await p.textContent('#lk-auto-claude'))) bad.push('claude');
  // 🧪 جرّب تيليغرام ← تأكيد ← نشر بلا صورة
  calls.length = 0;
  await p.click('[data-lk-test=telegram]'); await p.click('#cf-ok'); await p.waitForTimeout(800);
  const tc = calls.find(x => x.op === 'publish');
  if (!tc || tc.targets.join() !== 'telegram' || tc.img) bad.push('telegram test ' + JSON.stringify(calls));
  if (SHOT) { await p.$eval('#links-card', e => e.scrollIntoView()); await p.screenshot({ path: SHOT + '/links.png' }); }

  // 4) منير: publish_social ← تأكيد ← الملصق + الوصف للشبكات المربوطة
  await p.evaluate(async () => {
    await window.W777_DB.saveRec('properties', { id: 'pb1', ref: 'PB-1', title: 'شقة للنشر', status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMin: 650000, areaTotal: 90, media: [], createdAt: new Date().toISOString() });
    await window.W777_TEST.loadAll();
  });
  calls.length = 0;
  const pr = p.evaluate(() => window.W777_TEST.agTool('publish_social', { ref: 'PB-1' }));
  await p.waitForSelector('#cf-ok', { timeout: 5000 }); const q = await p.textContent('.modal h3, h3'); await p.click('#cf-ok');
  const out = await pr;
  const pc = calls.find(x => x.op === 'publish');
  if (!pc || pc.targets.sort().join() !== 'facebook,instagram,telegram' || !/^data:image\/jpeg/.test(pc.img) || pc.text < 20) bad.push('munir publish ' + JSON.stringify(calls));
  if (!out || !out.results || !out.results.telegram || !out.results.telegram.published) bad.push('munir result ' + JSON.stringify(out));
  // إلغاء ← cancelled بلا نشر
  calls.length = 0;
  const pr2 = p.evaluate(() => window.W777_TEST.agTool('publish_social', { ref: 'PB-1', platforms: ['telegram', 'tiktok'] }));
  await p.waitForSelector('#cf-ok'); await p.click('.modal [data-close], [data-close]');
  const out2 = await pr2;
  if (!out2.cancelled || calls.some(x => x.op === 'publish')) bad.push('cancel ' + JSON.stringify(out2));

  // 5) الملصق ← «🚀 انشر مباشرة» ← الشبكات المربوطة ← الروابط
  await p.evaluate(() => { location.hash = '#/property/pb1'; }); await p.waitForTimeout(1500);
  await p.click('#p-poster'); await p.waitForFunction(() => { const i = document.querySelector('.poster-prev img'); return i && /^blob:/.test(i.src); }, null, { timeout: 15000 }).catch(() => bad.push('poster'));
  await p.click('#pp-pub'); await p.waitForSelector('#pub-go', { timeout: 5000 }).catch(() => bad.push('no publish modal'));
  const picks = await p.$$eval('[name=soc]', a => a.map(x => x.value));
  if (picks.join() !== 'telegram,facebook,instagram') bad.push('picks ' + picks);
  calls.length = 0; await p.click('#pub-go'); await p.waitForTimeout(1200);
  const links = await p.$$eval('#pub-res a', a => a.map(x => x.href));
  if (links.length !== 3) bad.push('poster publish links ' + links);
  if (SHOT) await p.screenshot({ path: SHOT + '/publish.png' });
  console.log(JSON.stringify({ bad, errs, q })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
