// v357: 🎯 «لحظة» حسب السؤال + ✍️ الجمل ديال المدير + 👋 التحية بالصوت الطبيعي من الذاكرة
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
  const patches = [];
  await p.route(/w777_agent_config/, r => { if (r.request().method() === 'GET') return r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }); patches.push(r.request().postData() || ''); return r.fulfill({ status: 204, body: '' }); });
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

  // (1) التحضير: التحية + 3 عامة + 4 حسب السؤال
  await p.click('#agent-fab'); await p.waitForTimeout(9000);
  const D = await p.evaluate(() => ({ g: window.W777_TEST.fillT.darija, t: window.W777_TEST.fillTopic.map(x => x.darija) }));
  out.prep = tts.length; if (!D.g.concat(D.t).every(x => tts.includes(x))) bad.push('topic/generic not prepared ' + JSON.stringify(tts));
  if (tts.length < 8) bad.push('greeting not prepared (' + tts.length + ')');
  // (2) إعادة الفتح ← التحية من الذاكرة بلا «القارئ» وبلا صوت التيليفون
  await p.reload(); await p.waitForTimeout(2500);
  let s0 = sends.length; await p.evaluate(() => { window.__utt = []; });
  await p.click('#agent-fab'); await p.waitForTimeout(1500);
  const g = await p.evaluate(() => window.W777_TEST.fill()); out.greet = g.greet;
  if (g.greet !== 1) bad.push('greeting not from cache');
  out.greetSends = sends.slice(s0).filter(x => /منير/.test(x.txt)).length; if (out.greetSends) bad.push('greeting sent to live reader');
  if (await p.evaluate(() => window.__utt.length)) bad.push('greeting used device voice');
  // (3) حسب السؤال
  await p.waitForTimeout(3000);
  await p.evaluate(() => window.W777_TEST.fillReset());
  await send('شنو عندي من مواعيد اليوم؟'); await p.waitForTimeout(1900);
  out.topic = (await fill()).last; if (out.topic !== D.t[0]) bad.push('topic filler wrong: ' + out.topic);
  await p.waitForTimeout(3000);
  // (4) الجمل ديال المدير
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(600);
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(800);
  if (await p.evaluate(() => location.hash) !== '#/settings?s=office') { await p.evaluate(() => { location.hash = '#/settings?s=office'; }); }
  await p.waitForSelector('#ag-fill', { state: 'attached', timeout: 8000 }).catch(() => {});
  await p.evaluate(() => { const d = document.querySelector('#ag-fill'); if (d) { d.open = true; d.scrollIntoView(); } }); await p.waitForTimeout(400);
  if (!(await p.isVisible('#ag-fill-txt'))) bad.push('fill box missing');
  else {
    out.defTxt = await p.inputValue('#ag-fill-txt'); if (!out.defTxt.includes(D.g[0])) bad.push('default phrases not shown');
    await p.selectOption('#ag-fill-lang', 'darija'); await p.fill('#ag-fill-txt', 'تشرفنا، دقيقة وحدة.\nمرحبا بيك، غادي نشوف.'); await p.click('#ag-fill-save'); await p.waitForTimeout(2500);
    out.mine = await p.evaluate(() => localStorage.w777_fill); if (!/تشرفنا/.test(out.mine || '')) bad.push('custom not saved locally');
    out.patch = patches.some(x => /"fill"/.test(x) && /تشرفنا/.test(x)); if (!out.patch) bad.push('custom not saved to cloud (admin)');
    if (!tts.includes('تشرفنا، دقيقة وحدة.')) bad.push('custom phrase not prepared');
    await p.evaluate(() => { location.hash = '#/'; window.W777_TEST.fillReset(); }); await p.waitForTimeout(1200);
    await p.click('#agent-fab'); await p.waitForTimeout(800);
    await send('أهلا، كيف داير؟'); await p.waitForTimeout(1900);
    out.custom = (await fill()).last; if (out.custom !== 'تشرفنا، دقيقة وحدة.') bad.push('custom filler not used: ' + out.custom);
    await p.waitForTimeout(3000);
  }
  if (!(await p.isVisible('#ag-text'))) { await p.click('#agent-fab').catch(() => {}); await p.waitForTimeout(800); }
  // (5) صوت الجهاز + حسب السؤال
  await p.evaluate(() => { localStorage.w777_voice_mode = 'device'; window.W777_TEST.fillReset(); window.__utt = []; });
  await send('بغيت شقة للكراء فحمرية'); await p.waitForTimeout(5000);
  out.dev = await p.evaluate(() => window.__utt.map(u => u.text));
  if (out.dev[0] !== D.t[D.t.length - 1]) bad.push('device topic filler: ' + JSON.stringify(out.dev));
  console.log(JSON.stringify({ bad, out, errs }, null, 1)); if (!bad.length && !errs.length) console.log('OK v357');
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
