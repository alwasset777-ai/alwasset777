// v359: 🎙️ «مكتبة منير الصوتية»
// (1) الفهم فالجهاز: علّمني التطبيق، العقود (عقد كراء ← العقد بالضبط، «عمّر ليا عقد» ← الذكاء)، الألعاب، العقارات، الدروس، الخدمات، «شكون نتا»
// (2) ADPCM: الضغط والفك بلا خسارة كبيرة
// (3) «بغيت عقد كراء سكني» ← بطاقة + صوت من المكتبة (المرة الثانية بلا tts ولا القارئ) + الضغط ← #/contracts?c=… والعقد كيضوي
// (4) «علّمني التطبيق» ← درس 1 بالصور ← الدرس 2 بوحدو ملي يسالي الصوت
// (5) «بغيت شقة للكراء» ← العقارات، الضغط ← صفحة العقار؛ «حل الخريطة» ← بطاقة + افتح ← #/map؛ «عمّر ليا عقد كراء» ← الذكاء
// (6) الإعدادات: «📚 … جملة محفوظة»
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b; }
function wav(sec) { const d = pcm(sec), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(24000, 24); h.writeUInt32LE(48000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); return Buffer.concat([h, d]); }
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 1200, height: 860 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off'; localStorage.w777_vl_warm = '1';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }]; window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { if (String(u.text).trim()) window.__utt.push(u.text); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const tts = [], chat = [];
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) return r.fulfill({ json: { token: 'auth_tokens/t', model: 'gemini-3.1-flash-live-preview', try: 0, more: false } });
    if (typeof j.tts === 'string') { tts.push({ t: j.tts, l: j.lang }); return r.fulfill({ status: 200, headers: { 'Content-Type': 'audio/wav' }, body: wav(0.6) }); }
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) { chat.push(j.messages[j.messages.length - 1]); return r.fulfill({ json: { content: [{ type: 'text', text: 'واخا، عطيني سمية المكري.' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_voice_hit/, r => r.fulfill({ status: 204, body: '' }));
  const sends = [];
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    const send = o => { try { ws.send(JSON.stringify(o)); } catch (e) { /* */ } };
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) { setTimeout(() => { try { ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); } catch (e) { /* */ } }, 50); return; }
      if (!m.clientContent) return;
      sends.push(m.clientContent.turns[0].parts[0].text);
      setTimeout(() => send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.3).toString('base64') } }] } } }), 150);
      setTimeout(() => send({ serverContent: { turnComplete: true } }), 300);
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const DB = window.W777_DB, now = new Date().toISOString();
    for (const [id, ref, tr, pr] of [['pv1', 'W777-0901', 'rent', 3500], ['pv2', 'W777-0902', 'rent', 4200], ['pv3', 'W777-0903', 'sale', 850000]]) await DB.saveRec('properties', { id, ref, type: 'apartment', transaction: tr, status: 'available', city: 'مكناس', district: 'المنزه', priceMin: pr, specs: { bedrooms: 2 }, createdAt: now, updatedAt: now, title: 'شقة' });
    if (window.W777_TEST.loadAll) await window.W777_TEST.loadAll(); });
  // (1)
  const lib = await p.evaluate(() => window.W777_TEST.vlib()); out.lib = lib;
  if (lib.ents < 100 || lib.keys < 250) bad.push('library small ' + JSON.stringify(lib));
  const R = await p.evaluate(() => { const T = window.W777_TEST.vlRoute; return {
    teach: T('علمني التطبيق'), teach2: T('بغيت نتعلم التطبيق'), who: T('شكون نتا؟'), ct: T('بغيت عقد كراء سكني'), cts: T('عطيني العقود'), fill: T('عمّر ليا عقد كراء'),
    games: T('بغيت نلعب'), game: T('حل لعبة كاشف النصب'), props: T('بغيت شقة للكراء'), map: T('حل الخريطة'), loan: T('كيفاش نحسب القرض'), add: T('كيفاش نزيد عقار'),
    acad: T('شرح ليا درس من هو الوكيل العقاري'), data: T('شحال من موعد عندي اليوم؟'), hello: T('السلام عليكم'), news: T('شنو الجديد فالتطبيق؟') }; });
  out.R = R;
  const exp = { teach: 'teach', teach2: 'teach', who: 'who', ct: 'contracts', cts: 'contracts', games: 'games', game: 'entry', props: 'props', map: 'entry', loan: 'entry', add: 'entry', acad: 'academy', news: 'entry' };
  Object.entries(exp).forEach(([k, v]) => { if (!R[k] || R[k].type !== v) bad.push('route ' + k + ' → ' + JSON.stringify(R[k])); });
  if (R.fill) bad.push('fill contract must go to AI'); if (R.data) bad.push('data question hijacked'); if (R.hello) bad.push('hello hijacked');
  if (!R.ct || !(R.ct.top || [])[0] || R.ct.top[0] !== 'ct-01-bail-habitation') bad.push('contract top wrong ' + JSON.stringify(R.ct));
  if (R.game && R.game.id !== 'game-scam') bad.push('game id ' + R.game.id);
  if (R.map && R.map.id !== 'g55') bad.push('map id ' + R.map.id);
  if (R.loan && R.loan.id !== 'g51') bad.push('loan id ' + R.loan.id);
  if (R.add && !/^g(6|4)$/.test(R.add.id)) bad.push('add id ' + R.add.id);
  // (2)
  const ad = await p.evaluate(() => window.W777_TEST.adpRound()); out.adp = ad; if (ad.n !== 2400 || ad.sr !== 24000 || ad.err > 0.05) bad.push('adpcm ' + JSON.stringify(ad));
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  // (3) العقد
  await p.click('#agent-fab'); await p.waitForTimeout(1500);
  let t0 = tts.length, s0 = sends.length;
  await send('بغيت عقد كراء سكني'); await p.waitForTimeout(2500);
  const card = await p.$('.ag-lib[data-vl="ct-01-bail-habitation"]'); if (!card) bad.push('contract card missing');
  out.ttsFirst = tts.slice(t0).map(x => x.t.slice(0, 30)); if (!tts.slice(t0).length) bad.push('first time: clip not recorded');
  if (chat.length) bad.push('contract went to AI');
  await p.waitForTimeout(2500);
  t0 = tts.length; s0 = sends.length; await p.evaluate(() => { window.__utt = []; });
  await send('بغيت عقد كراء سكني'); await p.waitForTimeout(1500);
  out.second = { tts: tts.length - t0, live: sends.length - s0, dev: await p.evaluate(() => window.__utt.length), n: (await p.evaluate(() => window.W777_TEST.vlib())).n };
  if (out.second.tts || out.second.live || out.second.dev || !out.second.n) bad.push('second time not from library ' + JSON.stringify(out.second));
  await p.click('.ag-lib[data-vl="ct-01-bail-habitation"] .vl-go'); await p.waitForTimeout(1500);
  out.ctHash = await p.evaluate(() => location.hash); if (out.ctHash !== '#/contracts?c=01-bail-habitation') bad.push('contract nav ' + out.ctHash);
  out.hit = await p.evaluate(() => !!document.querySelector('.doc-card.vl-hit [data-agfill="01-bail-habitation"]')); if (!out.hit) bad.push('contract not highlighted');
  // (4) علّمني التطبيق
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(600);
  if (!(await p.isVisible('#ag-text'))) { await p.click('#agent-fab').catch(() => {}); await p.waitForTimeout(800); }
  await send('علمني التطبيق'); await p.waitForTimeout(1200);
  const imgs = await p.$$eval('.ag-lib[data-vl="g0"] .vl-shots img', a => a.map(x => ({ src: x.getAttribute('src'), ok: x.complete && x.naturalWidth > 0 })));
  out.imgs = imgs; if (imgs.length !== 2 || imgs.some(x => !x.ok)) bad.push('lesson 1 images ' + JSON.stringify(imgs));
  await p.waitForSelector('.ag-lib[data-vl="g1"]', { timeout: 15000 }).catch(() => bad.push('tour did not advance to lesson 2'));
  out.tour = (await p.evaluate(() => window.W777_TEST.vlib())).tour;
  await p.click('[data-vlstop]').catch(() => {}); await p.waitForTimeout(400);
  // (5) العقارات + الخريطة + الذكاء
  await send('بغيت شقة للكراء'); await p.waitForTimeout(1500);
  const pc = await p.$$eval('.vl-props a.ag-card', a => a.map(x => x.getAttribute('href')));
  out.props = pc.length; if (!pc.length) bad.push('no property cards');
  if (pc.length) { await p.click('.vl-props a.ag-card'); await p.waitForTimeout(1200); out.propHash = await p.evaluate(() => location.hash); if (!/^#\/property\//.test(out.propHash)) bad.push('property nav ' + out.propHash); }
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(600);
  if (!(await p.isVisible('#ag-text'))) { await p.click('#agent-fab').catch(() => {}); await p.waitForTimeout(800); }
  await send('حل الخريطة'); await p.waitForTimeout(1200);
  if (!(await p.$('.ag-lib[data-vl="g55"] .vl-go'))) bad.push('map card missing'); else { await p.click('.ag-lib[data-vl="g55"] .vl-go'); await p.waitForTimeout(1000); out.mapHash = await p.evaluate(() => location.hash); if (out.mapHash !== '#/map') bad.push('map nav ' + out.mapHash); }
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(600);
  if (!(await p.isVisible('#ag-text'))) { await p.click('#agent-fab').catch(() => {}); await p.waitForTimeout(800); }
  const c0 = chat.length; await send('عمّر ليا عقد كراء'); await p.waitForTimeout(2500); if (chat.length !== c0 + 1) bad.push('fill contract did not reach AI');
  // (6) الإعدادات
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(2500);
  out.stat = await p.evaluate(() => (document.querySelector('#vl-stat') || {}).textContent || ''); if (!/\d+ \/ \d+/.test(out.stat)) bad.push('stat ' + out.stat);
  await p.screenshot({ path: process.env.SHOT || '/tmp/v359.png' });
  if (errs.length) bad.push('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify(out, null, 1));
  console.log(bad.length ? 'FAIL\n- ' + bad.join('\n- ') : 'PASS');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
