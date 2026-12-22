// v353: 🎙️ صوت منير الطبيعي فاللعبة والجولة + 📊 عدّاد الصوت فـ«صحة التطبيق» + 🔁 «عاود قول»
// (1) 🔁 تحت جواب منير (حتى والصوت مطفي) ← نفس الجواب كيتقرا بالصوت الطبيعي (Live) بلا صوت الجهاز
// (2) العدّاد: جواب بالصوت الطبيعي ← ok، Live ساكت ← fb + busy ← w777_voice_hit (بلا نص)
// (3) اللعبة (W777_VOICE) ← نفس «القارئ» (Live) ماشي صوت الجهاز
// (4) «🩺 صحة التطبيق» ← سطر «🎙️ صوت منير الطبيعي» بالأرقام والنسبة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b.toString('base64'); }
const ANS = ['كاين عندنا شقة زوينة فحمرية بجوج بيوت، والثمن ديالها 78 مليون. واش باغي تشوفها غدا فالصباح؟', 'مزيان، نسجّل ليك موعد غدا مع العشرة. عطيني غير الاسم ديالك والرقم.'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }]; window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { if (String(u.text).trim()) window.__utt.push({ text: u.text }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const toks = []; let n = 0;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks.push(j); return r.fulfill({ json: { token: 'auth_tokens/reader' + toks.length, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') return r.fulfill({ status: 500, json: { error: 'x' } });
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) return r.fulfill({ json: { content: [{ type: 'text', text: ANS[n++ % ANS.length] }], stop_reason: 'end_turn' } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  const hits = [];
  await p.route(/rpc\/w777_voice_hit/, r => { hits.push(JSON.parse(r.request().postData() || '{}')); r.fulfill({ status: 204, body: '' }); });
  await p.route(/rpc\/w777_voice_stats/, r => r.fulfill({ json: [{ day: '2026-12-22', ok: 46, fb: 4, busy: 3, users: 5 }, { day: '2026-12-21', ok: 44, fb: 6, busy: 2, users: 4 }] }));
  await p.route(/rpc\/w777_errors_recent/, r => r.fulfill({ json: [] }));
  const said = []; let wsMode = 'ok';
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) ws.send(Buffer.from(JSON.stringify({ setupComplete: {} })));
      else if (m.clientContent) {
        said.push(m.clientContent.turns[0].parts[0].text);
        if (wsMode !== 'ok') return;
        setTimeout(() => { for (let k = 0; k < 4; k++) ws.send(JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(0.2) } }] } } })); setTimeout(() => ws.send(JSON.stringify({ serverContent: { turnComplete: true } })), 100); }, 200);
      }
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  await p.click('#agent-fab'); await p.waitForTimeout(800);
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };

  // (1) الصوت مطفي ← الجواب بلا صوت، ومن بعد 🔁 ← الصوت الطبيعي
  await send('بغيت شقة فحمرية'); await p.waitForTimeout(1500);
  out.silent = { toks: toks.length, said: said.length, utt: await p.evaluate(() => window.__utt.length) };
  if (said.length || out.silent.utt) bad.push('voice off but spoke ' + JSON.stringify(out.silent));
  if (process.env.SHOT) await p.screenshot({ path: process.env.SHOT + '-again.png' });
  out.btns = await p.$$eval('.ag-again', x => x.length); if (!out.btns) bad.push('no 🔁 button');
  await p.click('.ag-msg.bot .ag-again >> nth=-1'); await p.waitForTimeout(1800);
  out.again = said.join(' | '); out.againUtt = await p.evaluate(() => window.__utt.length);
  if (!/فحمرية/.test(out.again)) bad.push('🔁 did not read via live: ' + out.again);
  if (out.againUtt) bad.push('🔁 used device voice');
  out.vs1 = await p.evaluate(() => window.W777_TEST.vs()); if (!(out.vs1.ok >= 1)) bad.push('ok not counted ' + JSON.stringify(out.vs1));
  out.voiceStill = await p.evaluate(() => localStorage.w777_agent_voice); if (out.voiceStill !== '0') bad.push('🔁 changed the voice setting');

  // (2) Live ساكت ← صوت الجهاز + fb/busy
  await p.evaluate(() => { localStorage.w777_agent_voice = '1'; window.__utt = []; }); wsMode = 'silent';
  await send('واخا غدا'); await p.waitForTimeout(7500);
  out.fbUtt = await p.evaluate(() => window.__utt.length); if (!out.fbUtt) bad.push('no device fallback');
  out.vs2 = await p.evaluate(() => window.W777_TEST.vs()); if (!(out.vs2.fb >= 1 && out.vs2.busy >= 1)) bad.push('fallback not counted ' + JSON.stringify(out.vs2));
  await p.evaluate(() => window.W777_TEST.vsFlush()); await p.waitForTimeout(800);
  out.hits = hits; const h = hits[hits.length - 1] || {};
  if (!(h.p_ok >= 1 && h.p_fb >= 1 && h.p_busy >= 1)) bad.push('flush ' + JSON.stringify(hits));
  if (Object.keys(h).some(k => !/^p_(ok|fb|busy)$/.test(k))) bad.push('extra data sent ' + JSON.stringify(h));
  out.vs3 = await p.evaluate(() => window.W777_TEST.vs()); if (out.vs3.ok || out.vs3.fb) bad.push('not reset after flush');

  // (3) اللعبة ← Live
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); window.W777_TEST.lrReset(); window.__utt = []; }); wsMode = 'ok'; await p.waitForTimeout(400);
  const s0 = said.length;
  await p.evaluate(() => { const V = window.W777_VOICE; V.start(); V.feed('مرحبًا بك في لعبة وصلة العقار. اختر الإجابة الصحيحة الآن، وحاول أن تربح النجوم. '); V.flush(); });
  await p.waitForTimeout(2500);
  out.game = said.slice(s0).join(' | '); out.gameUtt = await p.evaluate(() => window.__utt.length);
  await p.evaluate(() => window.W777_VOICE.stop());
  if (!/وصلة العقار/.test(out.game)) bad.push('game not via live: ' + out.game);
  if (out.gameUtt) bad.push('game used device voice ' + out.gameUtt);

  // (4) «🩺 صحة التطبيق»
  await p.evaluate(() => { location.hash = '#/agencies/manage'; }); await p.waitForSelector('#app-health .ah-voice', { timeout: 10000 }).catch(() => bad.push('no voice line'));
  out.health = await p.evaluate(() => { const x = document.querySelector('#app-health .ah-voice'); return x ? x.innerText : null; });
  if (!out.health || !/90/.test(out.health) || !/10/.test(out.health)) bad.push('health line ' + out.health);
  if (process.env.SHOT) await (await p.$('#app-health')).screenshot({ path: process.env.SHOT + '-health.png' });
  out.errs = errs.filter(e => !/ResizeObserver/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK v353');
})();
