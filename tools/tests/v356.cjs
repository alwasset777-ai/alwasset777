// v356: 💬 «لحظة…» بصوت منير وهو كيفكر + ⚡ اقتراح صوت التيليفون ملي الإنترنت بطيء
// (1) فتح اللوحة ← جمل «لحظة» كتتحضّر بالصوت الطبيعي (tts) مرة وحدة
// (2) جواب بطيء (2.5 ث) ← «لحظة» من الذاكرة بالصوت الطبيعي، بلا صوت التيليفون، والجواب من موراها بالصوت الطبيعي
// (3) جواب ثاني فأقل من 30 ث ← بلا «لحظة»؛ جواب سريع ← بلا «لحظة»
// (4) وضع «صوت الجهاز» ← «لحظة» بصوت الجهاز قبل الجواب
// (5) الصوت الطبيعي ساكت جوج مرات ← نافذة «صوت التيليفون» ← نعم ← الإعداد تبدّل
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b; }
function wav(sec) { const d = pcm(sec), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(24000, 24); h.writeUInt32LE(48000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); return Buffer.concat([h, d]); }
const ANS = 'كاين عندنا شقة زوينة فحمرية بجوج بيوت والثمن ديالها 78 مليون. واش باغي تشوفها غدا فالصباح مع العشرة؟';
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
  const tts = []; let delay = 2500;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) return r.fulfill({ json: { token: 'auth_tokens/t', model: 'gemini-3.1-flash-live-preview', try: 0, more: false } });
    if (typeof j.tts === 'string') { tts.push(j.tts); return r.fulfill({ status: 200, headers: { 'Content-Type': 'audio/wav' }, body: wav(0.8) }); }
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) { await new Promise(ok => setTimeout(ok, delay)); return r.fulfill({ json: { content: [{ type: 'text', text: ANS }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_voice_hit/, r => r.fulfill({ status: 204, body: '' }));
  const sends = []; let mode = 'ok';
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    let timers = [];
    const send = o => { try { ws.send(JSON.stringify(o)); } catch (e) { /* */ } };
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) { setTimeout(() => { try { ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); } catch (e) { /* */ } }, 50); return; }
      if (!m.clientContent) return;
      sends.push({ at: Date.now(), txt: m.clientContent.turns[0].parts[0].text.replace(/^[^«]*«|»$/g, '') });
      if (mode !== 'ok') return; // silent
      const aud = () => send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.25).toString('base64') } }] } } });
      for (let k = 0; k < 4; k++) timers.push(setTimeout(aud, 200 + k * 40));
      timers.push(setTimeout(() => send({ serverContent: { turnComplete: true } }), 400));
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  const fill = () => p.evaluate(() => window.W777_TEST.fill());

  // (1) التحضير
  await p.click('#agent-fab'); await p.waitForTimeout(7500);
  const FT = await p.evaluate(() => window.W777_TEST.fillT.darija);
  out.prep = tts.slice(); if (!FT.every(t => tts.includes(t))) bad.push('filler not prepared: ' + JSON.stringify(tts));
  // (2) جواب بطيء
  let s0 = sends.length;
  await p.evaluate(() => { window.__utt = []; window.W777_TEST.fillReset(); });
  await send('بغيت شقة فحمرية'); await p.waitForTimeout(1900);
  const f2 = await fill(); out.fill2 = f2; if (f2.n !== 1) bad.push('no natural-voice filler on slow answer');
  await p.waitForTimeout(3500);
  out.live2 = sends.length - s0; out.utt2 = await p.evaluate(() => window.__utt.length);
  if (out.live2 < 1) bad.push('answer not spoken with natural voice after filler'); if (out.utt2) bad.push('device voice used in live mode');
  const FA = await p.evaluate(() => window.W777_TEST.fillAll('darija')); if (tts.some(t => !FA.includes(t))) bad.push('extra tts'); // v357: + التحية والجمل حسب السؤال
  // (3) فأقل من 30 ث ← بلا «لحظة»؛ سريع ← بلا «لحظة»
  await send('شحال الثمن؟'); await p.waitForTimeout(4000);
  if ((await fill()).n !== 1) bad.push('filler repeated within 30s');
  await p.evaluate(() => window.W777_TEST.fillReset()); delay = 0;
  await send('شكرا'); await p.waitForTimeout(2500);
  if ((await fill()).n !== 0) bad.push('filler on fast answer');
  // (4) صوت الجهاز
  await p.evaluate(() => { localStorage.w777_voice_mode = 'device'; window.W777_TEST.fillReset(); window.__utt = []; }); delay = 2500;
  await send('بغيت فيلا فالمنزه'); await p.waitForTimeout(5000);
  out.dev = await p.evaluate(() => window.__utt.map(u => u.text));
  const FA2 = await p.evaluate(() => window.W777_TEST.fillAll('darija')); if (!out.dev.length || !FA2.includes(out.dev[0])) bad.push('device filler missing/not first: ' + JSON.stringify(out.dev)); // v357: جملة حسب السؤال مقبولة
  if (out.dev.length < 2) bad.push('device answer missing after filler');
  // (5) الصوت الطبيعي ساكت جوج مرات ← الاقتراح
  await p.evaluate(() => { localStorage.w777_voice_mode = 'live'; localStorage.removeItem('w777_tip_slow'); window.W777_TEST.lrReset(); window.W777_TEST.fillReset(); window.__utt = []; }); mode = 'silent'; delay = 0;
  await send('بغيت شقة'); await p.waitForTimeout(4500);
  await p.evaluate(() => window.W777_TEST.lrUnrest());
  await send('فين كاينة؟'); await p.waitForTimeout(6500);
  out.tip = await p.isVisible('#cf-ok');
  if (!out.tip) bad.push('slow tip not shown');
  else { await p.click('#cf-ok'); await p.waitForTimeout(400); out.vmode = await p.evaluate(() => localStorage.w777_voice_mode); if (out.vmode !== 'device') bad.push('tip did not switch to device'); }
  out.uttSilent = await p.evaluate(() => window.__utt.length); if (!out.uttSilent) bad.push('silent live: no device fallback');
  console.log(JSON.stringify({ bad, out, errs }, null, 1)); if (!bad.length && !errs.length) console.log('OK v356');
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
