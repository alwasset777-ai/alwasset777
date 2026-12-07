// v306: 🤖 النشر الأوتوماتيكي فتيليغرام لكل عقار جديد (القناة و/ولا المجموعة) + منير كينشر فـ«مجموعة تيليغرام»
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  const cfg = { id: 1, name: 'منير', ai_enabled: true, socials: {}, wa_group: null, tg_group: null, fb_group: null }; const pubs = [];
  await p.route(/\/rest\/v1\/w777_agent_config/, async r => {
    if (r.request().method() === 'PATCH') { Object.assign(cfg, JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 204, body: '' }); }
    return r.fulfill({ json: [cfg] });
  });
  await p.route(/\/rest\/v1\/rpc\/w777_has_secret/, r => r.fulfill({ json: true }));
  await p.route(/\/functions\/v1\/w777-agent/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (!d.social) return r.fulfill({ json: { ok: true } });
    if (d.social.op === 'status') return r.fulfill({ json: { telegram: { ok: true, bot: 'wasset_bot', chat: 'قناة الوسيط' }, telegram_group: { ok: true, chat: 'مجموعة الوسيط' }, meta: { ok: false, why: 'no_token' } } });
    pubs.push({ t: d.social.targets, img: (d.social.image || '').slice(0, 15), text: (d.social.text || '').slice(0, 40) });
    const results = {}; (d.social.targets || []).forEach(t => { results[t] = { ok: true, url: '' }; });
    return r.fulfill({ json: { results } });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
  const old = new Date(Date.now() - 864e5).toISOString();
  await p.evaluate(async old => {
    const base = { status: 'available', transaction: 'sale', type: 'apartment', city: 'مكناس', district: 'المنزه', priceMin: 650000, areaTotal: 90 };
    const ph = [{ id: 'f1', kind: 'photo' }];
    for (const [id, ref, extra] of [['a1', 'AP-1', { media: ph }], ['a2', 'AP-2', { media: ph, private: true }], ['a3', 'AP-3', { media: [] }], ['a4', 'AP-4', { media: ph, createdAt: old }]])
      await window.W777_DB.saveRec('properties', Object.assign({ id, ref, title: 'شقة ' + ref }, base, { createdAt: new Date(Date.now() + 5000).toISOString() }, extra));
    await window.W777_TEST.loadAll();
  }, old);

  // 1) «🔗 الربط» ← تيليغرام: خانة «🤖 انشر كل عقار جديد أوتوماتيكيا»
  await p.evaluate(() => { location.hash = '#/settings?s=office&lk=1'; }); await p.waitForTimeout(1800);
  await p.click('.lk[data-lk=telegram] summary'); await p.waitForTimeout(300);
  if ((await p.$$('#lk-autopub [data-ap]')).length !== 2) bad.push('autopub box');
  await p.check('#lk-autopub [data-ap=telegram]'); await p.waitForTimeout(500);
  await p.check('#lk-autopub [data-ap=telegram_group]'); await p.waitForTimeout(600);
  const au = (cfg.socials || {}).auto || {};
  if (!au.on || au.targets.join() !== 'telegram,telegram_group' || !au.since) bad.push('save auto ' + JSON.stringify(au));
  if (SHOT) { await p.$eval('#lk-autopub', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/v306-settings.png' }); }

  // 2) عقار جديد بالصورة ← كيتنشر فالقناة والمجموعة، مرة وحدة
  const run = id => p.evaluate(async id => { const x = await window.W777_DB.get('properties', id); await window.W777_TEST.autoPublish(x); }, id);
  await run('a1'); await p.waitForTimeout(500);
  if (pubs.length !== 1 || pubs[0].t.join() !== 'telegram,telegram_group' || !/^data:image\/jpeg/.test(pubs[0].img)) bad.push('auto publish ' + JSON.stringify(pubs));
  const ap = await p.evaluate(async () => (await window.W777_DB.get('properties', 'a1')).autoPub);
  if (!ap) bad.push('autoPub not saved');
  await run('a1'); await p.waitForTimeout(300);
  if (pubs.length !== 1) bad.push('published twice');
  // 3) خاص / بلا صورة / قديم ← ما كيتنشرش
  for (const id of ['a2', 'a3', 'a4']) await run(id);
  await p.waitForTimeout(400);
  if (pubs.length !== 1) bad.push('published private/no-photo/old ' + JSON.stringify(pubs.slice(1)));
  // 4) مطفي ← ما كيتنشرش
  await p.uncheck('#lk-autopub [data-ap=telegram]'); await p.waitForTimeout(400); await p.uncheck('#lk-autopub [data-ap=telegram_group]'); await p.waitForTimeout(500);
  if ((cfg.socials.auto || {}).on) bad.push('not turned off');
  await p.evaluate(async () => { const x = await window.W777_DB.get('properties', 'a3'); x.media = [{ id: 'f1', kind: 'photo' }]; await window.W777_DB.saveRec('properties', x); });
  await run('a3'); await p.waitForTimeout(400);
  if (pubs.length !== 1) bad.push('published while off');

  // 5) منير: «انشر AP-3 فمجموعة تيليغرام» ← publish_social بـ telegram_group (بالتأكيد)
  const pr = p.evaluate(() => window.W777_TEST.agTool('publish_social', { ref: 'AP-3', platforms: ['telegram_group'] }));
  await p.waitForSelector('#cf-ok', { timeout: 6000 }); const q = await p.textContent('.modal h3'); await p.click('#cf-ok');
  const r5 = await pr;
  if (!/مجموعة تيليغرام/.test(q || '') || !r5.results || !r5.results.telegram_group || !r5.results.telegram_group.published || JSON.stringify(pubs[1] && pubs[1].t) !== '["telegram_group"]') bad.push('munir group ' + q + JSON.stringify(r5) + JSON.stringify(pubs[1]));
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
