// v355: ⚡ «ميزانية الوقت» ديال صوت منير الطبيعي — كيعاود المشاكل اللي تقاسو حيين (22 دجنبر)
// (1) فتح اللوحة ← الرمز كيتجاب من دابا (قبل السؤال)
// (2) النموذج «كيهضر» بزاف على الجملة الأولى (بحال 14–24 ث) ← الجملة الثانية كتمشي من بعد الطول ديالها (ماشي حتى يسالي)، والدور القديم كيتقطع
// (3) سكت وسط الجملة بلا ما يسالي ← الجملة الجاية من بعد 2.5 ث
// (4) Live ساكت ← صوت الجهاز فـ≤ 3.5 ث، وباقي الجواب كامل بصوت الجهاز (بلا خلط)
// (5) الفتح بطيء (6 ث) ← صوت الجهاز فـ≤ 5 ث من أول جملة، والجواب الجاي بالصوت الطبيعي (الجلسة كملات)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b.toString('base64'); }
const ANS = [
  'كاين عندنا شقة زوينة فحمرية بجوج بيوت والثمن ديالها 78 مليون. واش باغي تشوفها غدا فالصباح مع العشرة؟ عطيني غير الرقم ديالك.',
  'مزيان، نسجّل ليك موعد غدا مع العشرة فالصباح. عطيني الاسم ديالك والرقم باش نأكد معاك. الله يعاونك.',
  'واخا، غادي نصيفط ليك التصاور ديال الشقة فالواتساب دابا. إلا عجبوك نحددو موعد للزيارة.',
  'الثمن ديال المتر فالمنزه كيتراوح بين تسعة وأربعطاش ألف درهم. واش بغيتي نقلب ليك؟',
  'العفو، أنا ديما هنا إلا احتاجيتي شي حاجة. نهارك مبروك.'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }]; window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { if (String(u.text).trim()) window.__utt.push({ text: u.text, at: performance.now() }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const toks = []; let n = 0;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks.push({ at: Date.now() }); return r.fulfill({ json: { token: 'auth_tokens/t' + toks.length, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') return r.fulfill({ status: 500, json: { error: 'x' } });
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) return r.fulfill({ json: { content: [{ type: 'text', text: ANS[n++ % ANS.length] }], stop_reason: 'end_turn' } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_voice_hit/, r => r.fulfill({ status: 204, body: '' }));
  const sends = []; let mode = 'ok', setupDelay = 0;
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    let turn = 0, timers = [];
    const stopTurn = () => { timers.forEach(clearTimeout); timers = []; };
    const send = o => { try { ws.send(JSON.stringify(o)); } catch (e) { /* */ } };
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) { setTimeout(() => { try { ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); } catch (e) { /* */ } }, setupDelay); return; }
      if (!m.clientContent) return;
      const txt = m.clientContent.turns[0].parts[0].text.replace(/^[^«]*«|»$/g, '');
      sends.push({ at: Date.now(), txt, mode });
      // دور جديد وسط دور قديم ← الخادم الحقيقي كيقطع القديم (interrupted + turnComplete) — تقاس حي
      if (turn) { stopTurn(); send({ serverContent: { interrupted: true } }); send({ serverContent: { turnComplete: true } }); }
      turn++;
      const md = mode, T = (ms, f) => timers.push(setTimeout(f, ms));
      const aud = () => send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.25) } }] } } });
      if (md === 'ok') { for (let k = 0; k < 4; k++) T(200 + k * 40, aud); T(400, () => { send({ serverContent: { turnComplete: true } }); turn = 0; }); }
      else if (md === 'ramble') { for (let k = 0; k < 80; k++) T(150 + k * 150, aud); T(150 + 80 * 150, () => { send({ serverContent: { turnComplete: true } }); turn = 0; }); } // 20 ث ديال الصوت فـ12 ث
      else if (md === 'stall') { T(200, aud); T(260, aud); } // جوج قطع وسكات بلا نهاية
      // silent: والو
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  const reset = () => p.evaluate(() => { window.W777_TEST.lrReset(); window.__utt = []; });

  // (1) فتح اللوحة ← الرمز من دابا
  const tk0 = toks.length; await p.click('#agent-fab'); await p.waitForTimeout(1200);
  out.warm = toks.length - tk0; if (out.warm < 1) bad.push('no reader token on panel open');

  // (2) ramble
  mode = 'ramble'; let s0 = sends.length; const t2 = Date.now();
  await send('بغيت شقة فحمرية'); await p.waitForTimeout(9000);
  const r2 = sends.slice(s0);
  out.ramble = r2.map(x => ({ dt: x.at - t2, len: [...x.txt].length }));
  if (r2.length < 2) bad.push('ramble: 2nd sentence not sent within 9s (waited for the model) ' + JSON.stringify(out.ramble));
  else { const cap = 1.2 + r2[0].len * 0.12, gap = (r2[1].at - r2[0].at) / 1000; out.rambleGap = gap; if (gap > cap * 0.8 + 1.5) bad.push('ramble gap ' + gap + ' > cap ' + cap); }
  out.utt2 = await p.evaluate(() => window.__utt.length); if (out.utt2) bad.push('ramble used device voice');

  // (3) stall
  await reset(); mode = 'stall'; s0 = sends.length; const t3 = Date.now();
  await send('واخا غدا'); await p.waitForTimeout(6500);
  const r3 = sends.slice(s0); out.stall = r3.map(x => x.at - t3);
  if (r3.length < 2) bad.push('stall: next sentence not sent after silence ' + JSON.stringify(out.stall));
  else if (r3[1].at - r3[0].at > 3800) bad.push('stall gap ' + (r3[1].at - r3[0].at));

  // (4) silent ← صوت الجهاز فـ≤ 3.5 ث وكامل الجواب بصوت الجهاز
  await reset(); mode = 'silent'; s0 = sends.length;
  await send('صيفط ليا التصاور');
  const t4 = await p.evaluate(() => performance.now()); await p.waitForTimeout(6000);
  const u4 = await p.evaluate(t => window.__utt.map(u => ({ dt: Math.round(u.at - t), t: u.text.slice(0, 20) })), t4);
  out.silent = { utt: u4, live: sends.length - s0 };
  if (!u4.length) bad.push('silent: no device voice'); else if (u4[0].dt > 4500) bad.push('silent: device voice too late ' + u4[0].dt);
  if (sends.length - s0 > 1) bad.push('silent: kept sending to live after fallback');

  // (5) slow open
  await reset(); await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(400);
  await p.evaluate(() => { window.W777_TEST.lrReset(); });
  mode = 'ok'; setupDelay = 6000;
  await p.click('#agent-fab'); await p.waitForTimeout(200);
  s0 = sends.length; await send('شحال المتر فالمنزه؟');
  const t5 = await p.evaluate(() => performance.now()); await p.waitForTimeout(7000);
  const u5 = await p.evaluate(t => window.__utt.map(u => Math.round(u.at - t)), t5);
  out.slowOpen = { utt: u5, live: sends.length - s0 };
  if (!u5.length) bad.push('slow open: no device voice'); else if (u5[0] > 5500) bad.push('slow open: device voice too late ' + u5[0]);
  setupDelay = 0; await p.waitForTimeout(1500); await p.evaluate(() => { window.__utt = []; });
  s0 = sends.length; await send('شكرا'); await p.waitForTimeout(2500);
  out.after = { live: sends.length - s0, utt: await p.evaluate(() => window.__utt.length) };
  if (!out.after.live) bad.push('after slow open: next answer not via live (session should be ready)');
  if (out.after.utt) bad.push('after slow open: device voice used');

  out.errs = errs.filter(e => !/ResizeObserver/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK v355');
})();
