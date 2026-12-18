// v313: منير بالصوت — من بعد آخر كلمة بـ1.1 ث الرسالة كتصيفط (المتصفح المزيف ما كيسالي أبداً بوحدو)،
// وتسخين الخادم ديال منير من بعد الفتح (طلب ping واحد).
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0';
    localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1';
    // ميكروفون مزيف: كيعطي «سلام منير» ومن بعد كيبقى ساكت بلا ما يسالي (بحال Safari)
    class FakeSR { start() { setTimeout(() => this.onresult && this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: 'سلام منير' }], { isFinal: false })] }), 300); }
      stop() { window.__srStop = Date.now(); setTimeout(() => this.onend && this.onend(), 50); } abort() { } }
    window.SpeechRecognition = window.webkitSpeechRecognition = FakeSR;
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  let pings = 0, chat = 0, tChat = 0;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.ping) { pings++; return r.fulfill({ json: { ok: true } }); }
    if (j.messages) { chat++; tChat = Date.now(); return r.fulfill({ json: { content: [{ type: 'text', text: 'مرحباً' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: {} });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(6000);
  out.pingsAfterOpen = pings;
  if (pings < 1) bad.push('no warm-up ping after open');
  await p.click('#agent-fab, .agent-fab'); await p.waitForTimeout(800);
  const t0 = Date.now(); await p.click('#ag-mic'); await p.waitForTimeout(3500);
  out.chat = chat; out.sendMs = tChat ? tChat - t0 : -1;
  if (!chat) bad.push('voice message not sent after silence');
  else if (out.sendMs > 2500) bad.push('voice sent late ' + out.sendMs);
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
