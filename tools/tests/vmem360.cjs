// v360: 🧠 «ذاكرة منير» + 🎙️ المكتبة كتتسجّل بصوت منير الطبيعي (Live) — ماشي بالصوت القديم (TTS) اللي كان كيطيح (0 / 332)
// (1) جواب بالصوت الطبيعي ← كل جملة تقالت كاملة كتتحفظ فالجهاز (w777-vlib + w777_vmem)
// (2) نفس الجواب مرة أخرى ← كيتقال من الذاكرة فالحين: بلا «القارئ»، بلا صوت الجهاز
// (3) جملة زاد فيها النموذج كلام من عندو ← ما كتتحفظش
// (4) «سجّل المكتبة دابا» ← التسجيل بالـLive (بلا TTS) والعدّاد كيطلع؛ الحد المجاني سالا ← «⏸️» فالإعدادات
// (5) التسمية «🎙️ صوت منير الطبيعي (فالحين)»
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b.toString('base64'); }
const ANS = ['مزيان، كاين عندنا شقة فحمرية بجوج بيوت. واش بغيتي تشوفها غدا؟', 'نهارك مبروك، أنا ديما هنا إلا احتاجيتي شي حاجة.'];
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
  const tts = []; let n = 0, tokQuota = false, toks = 0;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks++; if (tokQuota) return r.fulfill({ status: 429, json: { error: 'live_quota' } }); return r.fulfill({ json: { token: 'auth_tokens/t' + toks, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') { tts.push(j.tts); return r.fulfill({ status: 502, json: { error: 'tts', status: 429 } }); }
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) return r.fulfill({ json: { content: [{ type: 'text', text: ANS[n++ % ANS.length] }], stop_reason: 'end_turn' } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_voice_hit/, r => r.fulfill({ status: 204, body: '' }));
  const sends = []; let ramble = false;
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    const send = o => { try { ws.send(JSON.stringify(o)); } catch (e) { /* */ } };
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) { setTimeout(() => { try { ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); } catch (e) { /* */ } }, 30); return; }
      if (!m.clientContent) return;
      const txt = m.clientContent.turns[0].parts[0].text.replace(/^[^«]*«|»$/g, '');
      sends.push(txt);
      const len = [...txt].length, sec = Math.max(0.6, len * 0.08), k = 4, said = ramble ? txt + ' الوسيط حلك بسيط ديما معاك' : txt;
      for (let i = 0; i < k; i++) setTimeout(() => send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(sec / k) } }] } } }), 40 + i * 30);
      setTimeout(() => send({ serverContent: { outputTranscription: { text: said } } }), 120);
      setTimeout(() => send({ serverContent: { turnComplete: true } }), 220);
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  await p.click('#agent-fab'); await p.waitForTimeout(1200);

  // (1) الجواب الأول ← بالـLive وكيتحفظ
  let s0 = sends.length; n = 0;
  await send('بغيت شقة فحمرية'); await p.waitForTimeout(5000);
  out.first = { live: sends.length - s0, mem: await p.evaluate(() => window.W777_TEST.vmCount()), utt: await p.evaluate(() => window.__utt.length) };
  if (!out.first.live) bad.push('first answer not via live');
  if (out.first.mem < 1) bad.push('nothing saved in memory');
  const cached = await p.evaluate(async () => (await (await caches.open('w777-vlib')).keys()).length); out.cached = cached;
  if (!cached) bad.push('cache w777-vlib empty');

  // (2) نفس الجواب ← من الذاكرة
  await p.evaluate(() => { window.__utt = []; }); s0 = sends.length; n = 0; const h0 = await p.evaluate(() => window.W777_TEST.vmHits());
  await send('بغيت شقة فحمرية عافاك'); await p.waitForTimeout(4000);
  out.second = { live: sends.length - s0, hits: (await p.evaluate(() => window.W777_TEST.vmHits())) - h0, utt: await p.evaluate(() => window.__utt.length) };
  if (out.second.live) bad.push('second answer still sent to live ' + JSON.stringify(out.second));
  if (out.second.hits < 1) bad.push('memory not used');
  if (out.second.utt) bad.push('device voice used on memory answer');

  // (3) النموذج زاد كلام ← ما كيتحفظش
  ramble = true; n = 1; const m0 = await p.evaluate(() => window.W777_TEST.vmCount());
  await send('شكرا بزاف'); await p.waitForTimeout(4000);
  out.ramble = (await p.evaluate(() => window.W777_TEST.vmCount())) - m0; if (out.ramble) bad.push('rambling sentence was saved');
  ramble = false;

  // (4) المكتبة بالـLive
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  out.label = await p.evaluate(() => [...document.querySelectorAll('#ag-vmode-set .chip')].map(x => x.textContent.trim()));
  if (!out.label.includes('🎙️ صوت منير الطبيعي (فالحين)')) bad.push('label missing ' + JSON.stringify(out.label));
  const t0 = tts.length; s0 = sends.length;
  await p.evaluate(() => { window.W777_TEST.vlWarm(true); });
  await p.waitForTimeout(9000);
  out.warm = { live: sends.length - s0, tts: tts.length - t0, st: await p.evaluate(() => window.W777_TEST.vlState()), stat: await p.evaluate(() => (document.querySelector('#vl-stat') || {}).textContent || '') };
  await p.evaluate(() => window.W777_TEST.vlStop()); for (let i = 0; i < 40 && (await p.evaluate(() => window.W777_TEST.vlState().warm)) === 1; i++) await p.waitForTimeout(300);
  if (out.warm.live < 5) bad.push('library warm not via live ' + JSON.stringify(out.warm));
  if (out.warm.tts) bad.push('library warm used TTS');
  if (out.warm.st.saved < 5) bad.push('library clips not saved');
  if (!/📚 [1-9]\d* \//.test(out.warm.stat)) bad.push('stat not progressing: ' + out.warm.stat);
  // الحد المجاني سالا ← ⏸️
  tokQuota = true; await p.evaluate(() => { window.W777_TEST.vlWarm(true); }); await p.waitForTimeout(3000);
  out.quota = { st: await p.evaluate(() => window.W777_TEST.vlState()), stat: await p.evaluate(() => (document.querySelector('#vl-stat') || {}).textContent || '') };
  if (out.quota.st.err !== 'quota' || !/⏸️/.test(out.quota.stat)) bad.push('quota not shown ' + JSON.stringify(out.quota));

  out.errs = errs.filter(e => !/ResizeObserver/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK vmem360');
})();
