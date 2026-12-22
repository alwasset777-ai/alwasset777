// v354: 🎙️ الجولة بصوت منير الطبيعي للمشترك
// (1) المشترك (بالحساب) كيضغط «▶️ عرض أوتوماتيكي» ← رمز «القارئ» كيتجاب قبل وضع العرض ← الجولة كتتقرا بالصوت الطبيعي، بلا صوت التيليفون
// (2) الزائر بلا حساب (وضع العرض بلا رمز) ← صوت التيليفون كيف قبل، وبلا طلب رمز
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b.toString('base64'); }
async function setup(b, bad, errs, toks, said) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }]; window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { if (String(u.text).trim()) window.__utt.push({ text: u.text }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks.push(j); return r.fulfill({ json: { token: 'auth_tokens/tour' + toks.length, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') return r.fulfill({ status: 500, json: { error: 'x' } });
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    said.urls.push(ws.url());
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) ws.send(Buffer.from(JSON.stringify({ setupComplete: {} })));
      else if (m.clientContent) {
        said.t.push(m.clientContent.turns[0].parts[0].text);
        setTimeout(() => { for (let k = 0; k < 4; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.2) } }] } } })); setTimeout(() => ws.send(JSON.stringify({ serverContent: { turnComplete: true } })), 100); }, 200);
      }
    });
  });
  return p;
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  // (1) المشترك
  const toks = [], said = { t: [], urls: [] };
  const p = await setup(b, bad, errs, toks, said);
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'ar'; location.hash = '#/settings?s=app'; }); await p.reload(); await p.waitForTimeout(2500);
  out.mode = await p.evaluate(() => localStorage.w777_voice_mode);
  await p.click('[data-tour] >> nth=0'); await p.waitForTimeout(9000);
  out.demo = await p.evaluate(() => localStorage.w777_demo); out.bar = await p.isVisible('#tour-bar');
  out.toks = toks.map(t => ({ reader: t.reader, lang: t.lang })); out.urls = said.urls; out.said = said.t.map(t => t.slice(-60));
  out.utt = await p.evaluate(() => window.__utt.map(u => u.text.slice(0, 40)));
  out.pre = await p.evaluate(() => sessionStorage.w777_tour_rt || null);
  if (out.demo !== '1' || !out.bar) bad.push('tour did not start in demo ' + out.demo + ' ' + out.bar);
  if (toks.length !== 1 || !toks[0].reader) bad.push('reader token before tour ' + JSON.stringify(out.toks));
  if (!said.urls.some(u => /access_token=auth_tokens%2Ftour1$/.test(u))) bad.push('ws not opened with tour token ' + JSON.stringify(said.urls));
  if (said.t.length < 2) bad.push('tour steps not read via live: ' + said.t.length);
  if (out.utt.length) bad.push('device voice used in member tour ' + JSON.stringify(out.utt));
  if (out.pre) bad.push('token not consumed');
  await p.evaluate(() => { const x = document.querySelector('#tb-x'); x && x.click(); localStorage.removeItem('w777_demo'); });
  await p.context().close();

  // (2) الزائر: وضع العرض بلا رمز ← صوت التيليفون
  const toks2 = [], said2 = { t: [], urls: [] };
  const q = await setup(b, bad, errs, toks2, said2);
  await q.goto(BASE + '?demo=1&tour=1'); await q.waitForTimeout(9000);
  out.v = { bar: await q.isVisible('#tour-bar'), toks: toks2.length, ws: said2.urls.length, utt: await q.evaluate(() => window.__utt.length) };
  if (!out.v.bar) bad.push('visitor tour not shown');
  if (out.v.toks || out.v.ws) bad.push('visitor tour asked for live voice');
  if (!out.v.utt) bad.push('visitor tour without device voice');
  out.errs = errs.filter(e => !/ResizeObserver/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK v354');
})();
