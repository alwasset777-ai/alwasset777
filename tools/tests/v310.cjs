// v310: (1) 👄 الفم كيتبع الحروف: «م/ب» مسدود، «ا» محلول، «و» مدوّر (2) 🎙️ «طريقة كلامك»: التسجيل ← السرعة/الطبقة/الوقفات ← صوت منير كيتبعهم
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block', permissions: ['microphone'] });
  await c.addInitScript(() => { localStorage.w777_man = '0';
    try { localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_agent_voice = '1'; } catch (e) { /* */ }
    const V = [{ name: 'Majed (Enhanced)', lang: 'ar-001', localService: true }];
    window.__utt = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.voice = null; this.lang = ''; this.rate = 1; this.pitch = 1; } };
    try {
      Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => V });
      Object.defineProperty(window.speechSynthesis, 'cancel', { value: () => {} });
      // صوت مزيف: كيعطي onboundary لكل كلمة (بحال Safari)، 380ms للكلمة
      Object.defineProperty(window.speechSynthesis, 'speak', { value: u => {
        window.__utt.push({ t: u.text, rate: u.rate, pitch: u.pitch });
        const words = []; const re = /\S+/g; let m; while ((m = re.exec(u.text))) words.push([m.index, m[0].length]);
        setTimeout(() => u.onstart && u.onstart(), 10);
        words.forEach(([i, n], k) => setTimeout(() => u.onboundary && u.onboundary({ name: 'word', charIndex: i, charLength: n }), 20 + k * 380));
        setTimeout(() => u.onend && u.onend(), 40 + words.length * 380);
      } });
    } catch (e) { /* */ }
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const cfg = { id: 1, name: 'منير', ai_enabled: true, speech: {} };
  await p.route(/\/rest\/v1\/w777_agent_config/, async r => { if (r.request().method() === 'PATCH') { Object.assign(cfg, JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 204, body: '' }); } return r.fulfill({ json: [cfg] }); });
  let uploads = 0; await p.route(/\/storage\/v1\/object\/w777-voice\//, r => { uploads++; return r.fulfill({ json: { Key: 'x' } }); });
  await p.route(/\/functions\/v1\/w777-agent/, r => r.fulfill({ json: { content: [{ type: 'text', text: 'مرحبا' }] } }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1200);

  // 1) شكل الفم لكل حرف
  const v = await p.evaluate(() => ['م', 'ب', 'ا', 'و', 'ي', ' '].map(ch => window.W777_TEST.agVis(ch)));
  if (!(v[0][0] < 0.05 && v[1][0] < 0.05 && v[2][0] > 0.8 && v[3][1] < -0.5 && v[4][1] > 0.5 && v[5][0] < 0.1)) bad.push('visemes ' + JSON.stringify(v));
  // الفم فالحركة: «ماما بابا» ← كيتسد (م/ب) وكيتحل (ا) داخل نفس الكلمة
  await p.click('.agent-fab'); await p.waitForTimeout(700);
  const samples = await p.evaluate(async () => {
    const face = document.getElementById('ag-face'); const out = [];
    window.W777_VOICE.start(); window.W777_VOICE.feed('ماما بابا ماما بابا. '); window.W777_VOICE.flush();
    for (let i = 0; i < 70; i++) { await new Promise(r => setTimeout(r, 25)); out.push(+getComputedStyle(face).getPropertyValue('--open') || 0); }
    window.W777_VOICE.stop(); return out;
  });
  const mx = Math.max(...samples), mid = samples.slice(10, 60), closes = mid.filter(x => x < 0.12).length, opens = mid.filter(x => x > 0.45).length;
  if (mx < 0.45 || closes < 3 || opens < 3) bad.push('mouth ' + JSON.stringify({ mx, closes, opens }));
  await p.click('#ag-close'); await p.waitForTimeout(400);

  // 2) «🎙️ طريقة كلامك» فالإعدادات
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  await p.evaluate(() => { const d = document.getElementById('ag-adv'); if (d) d.open = true; }); await p.waitForTimeout(200);
  // v328 (R10 «نلغيوه»): «طريقة كلامك» تحيدات من الإعدادات
  if (await p.$('#ag-myvoice')) bad.push('voice box should be removed (v328)');
  else if (false) {
    await p.click('#mv-rec'); await p.waitForTimeout(3500); await p.click('#mv-stop'); await p.waitForTimeout(2500);
    const st = await p.textContent('#mv-st'); const dev = (cfg.speech || {}).dev;
    if (!dev || !dev.rate || !dev.pitch || !/محفوظ/.test(st)) bad.push('profile ' + st + JSON.stringify(dev));
    if (dev && !dev.f) bad.push('recording not uploaded'); if (uploads < 1) bad.push('uploads ' + uploads);
    // منير كيتكلم بنفس السرعة والطبقة
    const n0 = await p.evaluate(() => window.__utt.length);
    await p.click('#mv-test'); await p.waitForTimeout(800);
    const u = await p.evaluate(n => window.__utt.slice(n), n0);
    if (!u.length || (dev && (u[0].rate !== dev.rate || u[0].pitch !== dev.pitch))) bad.push('applied ' + JSON.stringify({ u: u[0], dev }));
    // رجّع العادي
    await p.click('#mv-reset'); await p.waitForTimeout(800);
    if ((cfg.speech || {}).dev) bad.push('reset');
  }
  console.log(JSON.stringify({ bad, errs, dev: (cfg.speech || {}).dev || null })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
