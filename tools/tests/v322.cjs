// v322: 📞 مكالمة مباشرة مع منير (Gemini Live) — خادم مزيف + Live API مزيف (routeWebSocket):
// الزر، طلب الرمز المؤقت، الاتصال بـBidiGenerateContentConstrained، الميكرو PCM 16kHz، الصوت 24kHz والفم، الكتابة فالمحادثة،
// السكات ملي المستعمل كيقاطع، النموذج الاحتياطي، والرجوع لمنير العادي ملي يكون خطأ (الحصة، الاتصال)، والمفتاح ما كاينش فالمتصفح.
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const KEY = /AIza[\w-]{20,}/;
function pcm(sec, hz = 220, rate = 24000) { // موجة صوتية 16-bit
  const n = Math.round(sec * rate), b = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * hz * i / rate) * 12000 * (0.6 + 0.4 * Math.sin(i / rate * 9))), i * 2);
  return b.toString('base64');
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [], seen = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ['microphone'], serviceWorkers: 'block' });
  const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  p.on('request', r => seen.push(r.url() + ' ' + (r.postData() || '')));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_agent_lang = 'ar'; });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  let mode = 'ok', toks = [], chat = [];
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) {
      toks.push(j);
      if (mode === 'quota') return r.fulfill({ status: 429, json: { error: 'live_quota', limit: 20 } });
      const more = mode === 'fallback' && !j.try;
      return r.fulfill({ json: { token: 'auth_tokens/fake' + toks.length, model: j.try ? 'gemini-2.5-flash-native-audio-preview-09-2025' : 'gemini-3.1-flash-live-preview', try: j.try || 0, more, max_sec: 300, left: 19 } });
    }
    if (j.messages) { chat.push(j.messages); return r.fulfill({ json: { content: [{ type: 'text', text: 'تفضّل.' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  // Live API مزيف
  const wsLog = []; let wsMode = 'ok', sock = null;
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    const rec = { url: ws.url(), msgs: [] }; wsLog.push(rec); sock = ws;
    if (wsMode === 'close' || (wsMode === 'fallback' && wsLog.length === 1)) { setTimeout(() => ws.close({ code: 1008, reason: 'models/x is not found' }), 150); return; }
    let started = false;
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      rec.msgs.push(m);
      if (m.setup) ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); // Google كيصيفط binary
      else if (m.realtimeInput && !started) {
        started = true;
        setTimeout(() => {
          ws.send(JSON.stringify({ serverContent: { inputTranscription: { text: 'ما هي مواعيدي اليوم؟' } } }));
          ws.send(JSON.stringify({ serverContent: { outputTranscription: { text: 'لديك اليوم موعدان،' } } }));
          for (let k = 0; k < 6; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.25) } }] } } }));
          ws.send(JSON.stringify({ serverContent: { outputTranscription: { text: ' الأول على الساعة العاشرة.' } } }));
          setTimeout(() => ws.send(JSON.stringify({ serverContent: { turnComplete: true } })), 300);
        }, 200);
      }
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  await p.click('#agent-fab'); await p.waitForTimeout(700);
  const st = () => p.evaluate(() => ({ bar: !document.querySelector('#ag-callbar').classList.contains('hidden'), live: document.querySelector('#ag-callbar').classList.contains('live'),
    form: getComputedStyle(document.querySelector('#ag-form')).display !== 'none', body: document.querySelector('#ag-body').innerText.replace(/[\u064B-\u0652]/g, ''), btnOn: document.querySelector('#ag-call-btn').classList.contains('on') }));

  // 1) الزر
  out.btn = await p.isVisible('#ag-call-btn'); if (!out.btn) bad.push('no call button');

  // 2) المكالمة العادية
  await p.click('#ag-call-btn');
  let opens = [];
  for (let i = 0; i < 40; i++) { opens.push(await p.evaluate(() => +getComputedStyle(document.querySelector('#ag-face')).getPropertyValue('--open') || 0)); await p.waitForTimeout(60); }
  await p.waitForTimeout(600);
  const t = toks[0] || {}; out.tokReq = { lang: t.lang, try: t.try, ctx: !!(t.ctx && t.ctx.avail && t.ctx.book) };
  if (!t.live_token || t.lang !== 'ar' || !out.tokReq.ctx) bad.push('token req ' + JSON.stringify(out.tokReq));
  const w = wsLog[0] || { url: '', msgs: [] };
  out.wsUrl = w.url.replace(/access_token=[^&]+/, 'access_token=…');
  if (!/BidiGenerateContentConstrained\?access_token=auth_tokens%2Ffake1$/.test(w.url)) bad.push('ws url ' + w.url);
  const setup = w.msgs.find(m => m.setup);
  if (!setup || setup.setup.model !== 'models/gemini-3.1-flash-live-preview') bad.push('setup ' + JSON.stringify(setup));
  const au = w.msgs.filter(m => m.realtimeInput);
  out.micChunks = au.length; out.mime = au[0] && au[0].realtimeInput.audio.mimeType; out.chunkB = au[0] && au[0].realtimeInput.audio.data.length;
  if (!au.length || out.mime !== 'audio/pcm;rate=16000' || !(out.chunkB > 1000)) bad.push('mic ' + JSON.stringify({ n: au.length, m: out.mime, b: out.chunkB }));
  out.mouthMax = Math.max(...opens); if (!(out.mouthMax > 0.15)) bad.push('mouth ' + out.mouthMax);
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT });
  let s1 = await st(); out.during = { bar: s1.bar, live: s1.live, form: s1.form };
  if (!s1.bar || !s1.live || s1.form || !s1.btnOn) bad.push('during ' + JSON.stringify(out.during));
  if (!/ما هي مواعيدي اليوم/.test(s1.body) || !/لديك اليوم موعدان، الأول على الساعة العاشرة/.test(s1.body)) bad.push('transcript ' + s1.body.slice(-200));

  // 3) المقاطعة: جواب طويل ← interrupted ← السكات
  sock.send(JSON.stringify({ serverContent: { outputTranscription: { text: 'وجدتُ لك شققًا كثيرة' } } }));
  for (let k = 0; k < 12; k++) sock.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.25, 300) } }] } } }));
  await p.waitForTimeout(700);
  const talkA = await p.evaluate(() => document.querySelector('#ag-stage').classList.contains('talk'));
  sock.send(JSON.stringify({ serverContent: { interrupted: true } }));
  await p.waitForTimeout(500);
  const after = await p.evaluate(() => ({ talk: document.querySelector('#ag-stage').classList.contains('talk'), open: +getComputedStyle(document.querySelector('#ag-face')).getPropertyValue('--open') || 0 }));
  out.interrupt = { talkBefore: talkA, ...after };
  if (!talkA || after.talk || after.open > 0.05) bad.push('interrupt ' + JSON.stringify(out.interrupt));

  // 4) إنهاء ← منير العادي (الكتابة رجعات، والمكالمة فالمحادثة)
  await p.click('#lv-end'); await p.waitForTimeout(400);
  const s2 = await st(); if (s2.bar || !s2.form || s2.btnOn) bad.push('after end ' + JSON.stringify({ bar: s2.bar, form: s2.form }));
  await p.fill('#ag-text', 'شكرًا'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(900);
  const hist = JSON.stringify(chat[chat.length - 1] || []);
  if (!/ما هي مواعيدي اليوم/.test(hist) || !/لديك اليوم موعدان/.test(hist)) bad.push('history ' + hist.slice(0, 200));

  // 5) النموذج الاحتياطي: الأول ما تفتحش ← رمز جديد بـtry=1 ← المكالمة خدامة
  mode = 'fallback'; wsMode = 'fallback'; wsLog.length = 0; toks = [];
  await p.click('#ag-call-btn'); await p.waitForTimeout(2200);
  const s3 = await st(); out.fallback = { tokens: toks.map(x => x.try || 0), ws: wsLog.length, live: s3.live };
  if (toks.length !== 2 || toks[1].try !== 1 || !s3.live) bad.push('fallback ' + JSON.stringify(out.fallback));
  await p.click('#lv-end'); await p.waitForTimeout(300);

  // 6) الحصة ← رسالة بالعربية + رجوع للعادي
  mode = 'quota'; wsMode = 'ok';
  await p.click('#ag-call-btn'); await p.waitForTimeout(900);
  const s4 = await st(); out.quota = { bar: s4.bar, form: s4.form, msg: /حد المكالمات/.test(s4.body) };
  if (s4.bar || !s4.form || !out.quota.msg) bad.push('quota ' + JSON.stringify(out.quota));

  // 7) الاتصال تقطع قبل ما يبدا ← رسالة + رجوع
  mode = 'ok'; wsMode = 'close';
  await p.click('#ag-call-btn'); await p.waitForTimeout(1200);
  const s5 = await st(); out.wsfail = { bar: s5.bar, form: s5.form, msg: /تعذر بدء المكالمة/.test(s5.body) };
  if (s5.bar || !s5.form || !out.wsfail.msg) bad.push('ws fail ' + JSON.stringify(out.wsfail));

  // 8) الدارجة: الرسالة بالدارجة
  mode = 'quota';
  await p.selectOption('#ag-lang', 'darija'); await p.waitForTimeout(400);
  await p.click('#ag-call-btn'); await p.waitForTimeout(900);
  if (!/وصلتي للحد/.test((await st()).body)) bad.push('darija msg');

  // 9) المفتاح ما كاينش فالمتصفح
  const dump = await p.evaluate(() => JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + document.documentElement.outerHTML);
  out.keyLeak = KEY.test(dump) || seen.some(x => KEY.test(x)) || wsLog.some(x => KEY.test(x.url));
  if (out.keyLeak) bad.push('key leak');

  // 10) CSP فيه wss ديال Gemini
  const csp = await p.$eval('meta[http-equiv="Content-Security-Policy"]', m => m.content);
  if (!/connect-src[^;]*wss:\/\/generativelanguage\.googleapis\.com/.test(csp)) bad.push('csp');
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
