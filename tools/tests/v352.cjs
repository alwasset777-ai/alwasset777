// v352: 🎙️ «منير كيهضر بصوتو» — Gemini Live كيقرا الجواب المكتوب (اختيار المدير: التسجيل رقم 1)
// (1) الافتراضي «live» للجميع (حتى اللي كان مختار صوت الجهاز قبل)، الخانة فالإعدادات
// (2) الجواب ← رمز «القارئ» (reader: true، اللغة) ← WebSocket ← النص كامل ← الصوت كيتلعب والفم كيتحرك، بلا صوت الجهاز
// (3) الجواب الثاني ← نفس الجلسة (بلا رمز جديد)
// (4) Live ساكت 6 ث ← نفس الجملة بصوت الجهاز، والجواب الجاي مباشرة بصوت الجهاز (القارئ كيرتاح)
// (5) الرمز مرفوض (الحصة) ← صوت الجهاز فالحين
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, hz = 220, rate = 24000) {
  const n = Math.round(sec * rate), b = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * hz * i / rate) * 12000 * (0.6 + 0.4 * Math.sin(i / rate * 9))), i * 2);
  return b.toString('base64');
}
const ANS = ['كاين عندنا شقة زوينة فحمرية بجوج بيوت، والثمن ديالها 78 مليون. واش باغي تشوفها غدا فالصباح؟', 'مزيان، نسجّل ليك موعد غدا مع العشرة. عطيني غير الاسم ديالك والرقم.', 'واخا، غادي نصيفط ليك التصاور فالواتساب دابا.', 'الله يعاونك، أي حاجة خصّاتك أنا هنا.'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    if (!sessionStorage.__init) { sessionStorage.__init = 1; localStorage.w777_voice_mode = 'device'; } // كان مختار صوت الجهاز قبل v352
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }];
    window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { window.__utt.push({ text: u.text, lang: u.lang }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const toks = [], tts = []; let n = 0, tokMode = 'ok';
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks.push(j); if (tokMode === 'quota') return r.fulfill({ status: 429, json: { error: 'live_quota', limit: 150 } }); return r.fulfill({ json: { token: 'auth_tokens/reader' + toks.length, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') { tts.push(j.tts); return r.fulfill({ status: 500, json: { error: 'x' } }); }
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) return r.fulfill({ json: { content: [{ type: 'text', text: ANS[n++ % ANS.length] }], stop_reason: 'end_turn' } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  const wsLog = []; let wsMode = 'ok';
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    const rec = { url: ws.url(), msgs: [] }; wsLog.push(rec);
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      rec.msgs.push(m);
      if (m.setup) ws.send(Buffer.from(JSON.stringify({ setupComplete: {} })));
      else if (m.clientContent && wsMode === 'extra') { // كيقرا النص وكيزيد «الوسيط حلك» + صوت زايد
        const t = m.clientContent.turns[0].parts[0].text.replace(/^[^«]*«|»$/g, '');
        setTimeout(() => {
          for (let k = 0; k < 4; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.2) } }] } } }));
          ws.send(JSON.stringify({ serverContent: { outputTranscription: { text: t + ' الوسيط حلك' } } }));
          for (let k = 0; k < 8; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.2) } }] } } }));
          setTimeout(() => ws.send(JSON.stringify({ serverContent: { turnComplete: true } })), 100);
        }, 200);
      }
      else if (m.clientContent && wsMode === 'ok') {
        setTimeout(() => {
          for (let k = 0; k < 5; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.2) } }] } } }));
          setTimeout(() => ws.send(JSON.stringify({ serverContent: { turnComplete: true } })), 100);
        }, 250);
      }
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  out.mode = await p.evaluate(() => localStorage.w777_voice_mode); if (out.mode !== 'live') bad.push('default mode ' + out.mode);
  await p.click('#agent-fab'); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__utt = []; localStorage.w777_agent_voice = '1'; });
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  const mouth = async ms => { const o = []; for (let i = 0; i < ms / 60; i++) { o.push(await p.evaluate(() => +getComputedStyle(document.querySelector('#ag-face')).getPropertyValue('--open') || 0)); await p.waitForTimeout(60); } return Math.max(...o); };

  // (2) الجواب الأول بصوت منير
  await send('بغيت شقة فحمرية');
  out.mouth = await mouth(1500); await p.waitForTimeout(800);
  const t0 = toks[0] || {}; out.tok = { reader: t0.reader, lang: t0.lang };
  if (!t0.reader || t0.lang !== 'darija') bad.push('reader token ' + JSON.stringify(t0));
  const w0 = wsLog[0] || { msgs: [] }, cc = w0.msgs.filter(m => m.clientContent).map(m => m.clientContent.turns[0].parts[0].text);
  out.said = cc; out.utt1 = await p.evaluate(() => window.__utt.length);
  if (!/BidiGenerateContentConstrained\?access_token=auth_tokens%2Freader1$/.test(w0.url || '')) bad.push('ws url ' + w0.url);
  if (!cc.join(' ').includes('فحمرية') || !cc.join(' ').includes('غدا')) bad.push('text not read ' + JSON.stringify(cc));
  if (cc.some(t => /W777|\*\*|https?:/.test(t))) bad.push('raw symbols sent');
  if (out.utt1) bad.push('device voice used in live mode ' + out.utt1);
  if (!(out.mouth > 0.12)) bad.push('mouth ' + out.mouth);

  // (3) الجواب الثاني ← نفس الجلسة
  await send('واخا غدا'); await p.waitForTimeout(2200);
  out.toks2 = toks.length; out.ws2 = wsLog.length; out.said2 = wsLog[0].msgs.filter(m => m.clientContent).length;
  if (toks.length !== 1 || wsLog.length !== 1) bad.push('new session for 2nd answer ' + toks.length + '/' + wsLog.length);
  if (!(out.said2 >= 2)) bad.push('2nd answer not read');

  // (3b) النموذج زاد كلام من عندو ← الصوت الزايد ما كيتلعبش (4 قطع من 12)
  wsMode = 'extra'; const p0 = await p.evaluate(() => window.W777_TEST.lrPlayed());
  await send('شكرا بزاف'); await p.waitForTimeout(2500);
  out.extraPlayed = await p.evaluate(p0 => window.W777_TEST.lrPlayed() - p0, p0);
  if (out.extraPlayed !== 4) bad.push('extra words not cut: played ' + out.extraPlayed);

  // (4) Live ساكت ← صوت الجهاز بعد 6 ث، والجواب الجاي مباشرة بصوت الجهاز
  wsMode = 'silent'; await p.evaluate(() => { window.__utt = []; });
  await send('صيفط ليا التصاور'); await p.waitForTimeout(7500);
  out.utt3 = await p.evaluate(() => window.__utt.map(u => u.text).join(' | '));
  if (!/التصاور|الواتساب|يعاونك/.test(out.utt3)) bad.push('silent live → no device fallback: ' + out.utt3);
  const nt = toks.length; await p.evaluate(() => { window.__utt = []; });
  await send('شكرا'); await p.waitForTimeout(1500);
  out.utt4 = await p.evaluate(() => window.__utt.length);
  if (!out.utt4) bad.push('after fallback: no device voice'); if (toks.length !== nt) bad.push('reader retried during rest');

  // (5) الرمز مرفوض ← صوت الجهاز فالحين
  await p.evaluate(() => { window.__utt = []; });
  tokMode = 'quota'; wsMode = 'ok';
  await p.evaluate(() => { /* نخرجو من الراحة */ for (const k in window) { /* */ } });
  await p.evaluate(() => window.W777_TEST && window.W777_TEST.lrReset && window.W777_TEST.lrReset());
  await send('بغيت فيلا'); await p.waitForTimeout(1500);
  out.utt5 = await p.evaluate(() => window.__utt.length); out.toks5 = toks.length - nt;
  if (!out.toks5) bad.push('quota case: no token request (lrReset?)');
  if (!out.utt5) bad.push('quota → no device voice');
  const FT = await p.evaluate(() => ['darija', 'ar', 'fr', 'en'].flatMap(L => (window.W777_TEST && window.W777_TEST.fillAll) ? window.W777_TEST.fillAll(L) : [])).catch(() => []); // v356: جمل «لحظة» كتتحضّر مرة وحدة (مسموح)
  const ttsX = tts.filter(t => !FT.includes(t)); if (ttsX.length) bad.push('cloud tts used ' + ttsX.length);

  // (1) الخانة فالإعدادات
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(500);
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  out.chip = await p.evaluate(() => { const b = document.querySelector('#ag-vmode-set [data-vmode="live"]'); return b ? b.classList.contains('on') + ' ' + b.textContent : null; });
  if (!out.chip || !/^true/.test(out.chip)) bad.push('settings chip ' + out.chip);
  out.errs = errs.filter(e => !/ResizeObserver/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK v352');
})();
