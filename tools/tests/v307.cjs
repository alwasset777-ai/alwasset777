// (v347: الصوت ولا «ضربة سينمائية») v307: 🔔 صوت الفتح الجديد = رنة التيليفون الكلاسيكي (موجة مربعة، 9 نغمات، ≈ 1.9 ث)
// كنرسمو الصوت فـ OfflineAudioContext (بلا سماعات) ← كنقيسو الطول، عدد النغمات، وما كاينش تشبع (clipping)
// WAV=/path/out.wav ← كيحفظ الرنة باش تسمعها
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { localStorage.w777_man = '0';
    try { localStorage.w777_agent_voice = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_open_sound = '0'; } catch (e) { /* */ }
  });
  const fakeAC = () => {
    window.AudioContext = function () {
      const ac = new OfflineAudioContext(1, 44100 * 3, 44100);
      Object.defineProperty(ac, 'state', { get: () => 'running' }); ac.close = () => Promise.resolve(); ac.resume = () => Promise.resolve();
      (window.__oac = window.__oac || []).push(ac); return ac;
    };
    window.webkitAudioContext = window.AudioContext;
  };
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(() => { location.hash = '#/settings?s=app'; }); await p.waitForTimeout(1500);
  const lbl = await p.textContent('.snd-card');
  if (!/ضربة سينمائية/.test(lbl || '')) bad.push('label'); // v347: الصوت الجديد
  await p.evaluate(fakeAC); await p.click('#snd-try'); await p.waitForTimeout(300);
  const r = await p.evaluate(async () => {
    const ac = (window.__oac || []).slice(-1)[0]; if (!ac) return null;
    const buf = await ac.startRendering(), d = buf.getChannelData(0), sr = buf.sampleRate, win = Math.round(sr * 0.01);
    let peak = 0; const env = [];
    for (let i = 0; i < d.length; i += win) { let s = 0; for (let j = i; j < Math.min(i + win, d.length); j++) { s += d[j] * d[j]; peak = Math.max(peak, Math.abs(d[j])); } env.push(Math.sqrt(s / win)); }
    const on = env.map(v => v > 0.01), first = on.indexOf(true), last = on.lastIndexOf(true);
    let notes = 0; for (let i = 1; i < on.length; i++) if (on[i] && !on[i - 1]) notes++; if (on[0]) notes++;
    // WAV 16bit
    const wav = new DataView(new ArrayBuffer(44 + d.length * 2)); const w = (o, s) => [...s].forEach((ch, i) => wav.setUint8(o + i, ch.charCodeAt(0)));
    w(0, 'RIFF'); wav.setUint32(4, 36 + d.length * 2, true); w(8, 'WAVEfmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
    wav.setUint32(24, sr, true); wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true); w(36, 'data'); wav.setUint32(40, d.length * 2, true);
    for (let i = 0; i < d.length; i++) wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    let bin = ''; const u = new Uint8Array(wav.buffer); for (let i = 0; i < u.length; i += 8192) bin += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return { start: first / 100, end: last / 100, notes, peak, snd: window.__w777_snd, wav: btoa(bin) };
  });
  if (!r) bad.push('no audio context');
  else {
    if (r.snd !== 1) bad.push('counter ' + r.snd);
    if (r.start > 0.6 || r.end < 1.4 || r.end > 2.9) bad.push('length ' + r.start + '→' + r.end); // v347: النفخة كتبدا خافتة، الضربة فـ0.62 ث والوتر كيذوب حتى ≈ 2.4 ث
    if (r.notes < 1 || r.notes > 4) bad.push('segments ' + r.notes); // v347: نفخة + ضربة + وتر (ماشي 9 نغمات)
    if (r.peak >= 0.99 || r.peak < 0.05) bad.push('peak ' + r.peak);
    if (process.env.WAV) fs.writeFileSync(process.env.WAV, Buffer.from(r.wav, 'base64'));
  }
  const n = await p.evaluate(() => window.__w777_snd);

  // 2) التحديث: نسخة قديمة فالجهاز ← خانة «الجديد» + الرنة (حتى إلا منعها المتصفح ← مع أول لمسة)
  const p2 = await c.newPage(); p2.on('pageerror', e => errs.push(e.message));
  await p2.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p2);
  await p2.addInitScript(() => {
    try { localStorage.w777_open_sound = '1'; localStorage.w777_snd_day = new Date().toISOString().slice(0, 10); localStorage.w777_build = JSON.stringify({ v: 'v306', at: '2026-12-01' }); } catch (e) { /* */ }
    let st = 'suspended';
    window.AudioContext = function () {
      const ac = new OfflineAudioContext(1, 44100 * 3, 44100);
      Object.defineProperty(ac, 'state', { get: () => st }); ac.close = () => Promise.resolve(); ac.resume = () => { if (window.__tapped) st = 'running'; return Promise.resolve(); };
      return ac;
    };
    window.webkitAudioContext = window.AudioContext;
  });
  await p2.goto(BASE + '#/'); await p2.waitForTimeout(4500);
  const wn = await p2.evaluate(() => [!!document.querySelector('.wn-card'), window.__w777_snd || 0]);
  if (!wn[0]) bad.push('whatsNew card');
  if (wn[1] !== 0) bad.push('played without tap ' + wn[1]);
  await p2.evaluate(() => { window.__tapped = 1; }); await p2.mouse.click(5, 300); await p2.waitForTimeout(600);
  const after = await p2.evaluate(() => window.__w777_snd || 0);
  if (after !== 1) bad.push('update ring after tap ' + after);

  // 3) منير: «مع الوسيط حلّك بسيط» فالتحية (بداية الحوار) + فالسدّة من بعد حوار + للخادم
  await p.evaluate(() => { localStorage.w777_agent_cfg = JSON.stringify({ id: 1, name: 'منير', ai_enabled: true }); });
  let sent = null;
  await p.route(/\/functions\/v1\/w777-agent/, r => { const d = JSON.parse(r.request().postData() || '{}'); if (d.messages) sent = d; return r.fulfill({ json: { text: 'مرحبا' } }); });
  await p.click('.agent-fab'); await p.waitForTimeout(900);
  const hi = await p.textContent('#agent-panel');
  // الشدة كتتحيد من العرض (v316: التشكيل غير للصوت) ← «حلك» ولا «حلّك»
  if (!/^\s*مع الوسيط حلّ?ك بسيط/.test((await p.$$eval('#agent-panel .ag-msg, #agent-panel .msg, #agent-panel [class*=bot]', a => (a[0] || {}).textContent || '')) || '') && !/مع الوسيط حلّ?ك بسيط/.test(hi || '')) bad.push('greeting slogan');
  if (!(await p.$('#ag-text:visible')) && await p.$('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(250); } // v329: «بوحدو» ← ✍️
  await p.fill('#ag-text', 'شكرا'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  if (!sent || !sent.ctx || sent.ctx.slogan !== 'مع الوسيط حلّك بسيط') bad.push('ctx slogan ' + JSON.stringify(sent && sent.ctx && sent.ctx.slogan));
  await p.evaluate(() => { const b = document.querySelector('#agent-panel [data-ag-close], #agent-panel .ag-x, #ag-close'); if (b) b.click(); });
  await p.waitForTimeout(500);
  const tt = await p.evaluate(() => document.body.innerText);
  if (!/👋 مع الوسيط حلّك بسيط/.test(tt)) bad.push('farewell toast');
  console.log(JSON.stringify({ bad, errs, info: r && { start: r.start, end: r.end, notes: r.notes, peak: +r.peak.toFixed(3) }, n }));
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
