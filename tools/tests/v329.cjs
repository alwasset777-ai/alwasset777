// v329: 🕴️ منير شخص كامل ببدلة + «بوحدو»: ملي الصوت مشعول كيبان غير هو والأزرار تحتو؛ «✍️» كتحل الكتابة؛
// ملي كيكتب شي حاجة (لائحة/روابط) ولا الصوت تطفى ← نافذة الكتابة كتبان. صورة مخصصة ← الدائرة القديمة.
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  for (const [w, h, tag] of [[390, 844, 'ph'], [1280, 800, 'pc']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }); const p = await c.newPage(); let reply = 'مرحبًا.';
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_fusha = '1';
      // صوت مزيف + ميكرو مزيف باش «بوحدو» يتشعل
      window.speechSynthesis && (window.speechSynthesis.speak = u => { setTimeout(() => u.onend && u.onend(), 50); });
      if (!window.webkitSpeechRecognition) window.webkitSpeechRecognition = function () { this.start = () => {}; this.stop = () => {}; }; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
    await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (bd.ping || bd.tts !== undefined) return r.fulfill({ json: { ok: true } });
      if (typeof bd.tashkeel_text === 'string') return r.fulfill({ json: { ok: true, text: bd.tashkeel_text } });
      r.fulfill({ json: { content: [{ type: 'text', text: reply }], stop_reason: 'end_turn' } }); });
    await p.goto(BASE); await p.waitForTimeout(700); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(1500);
    await p.click('#agent-fab'); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => {
      const P = document.getElementById('agent-panel'), vis = s => { const e = P.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== 'none'; };
      const stage = P.querySelector('#ag-stage').getBoundingClientRect(), ctl = P.querySelector('#ag-ctl').getBoundingClientRect(), pr = P.getBoundingClientRect();
      const suit = P.querySelector('.ag-suit'), face = P.querySelector('.ag-face .ag-base');
      return { solo: P.classList.contains('ag-solo'), person: !!P.querySelector('.ag-3d.ag-person'), suit: suit && suit.naturalWidth > 0, face: face && face.naturalWidth > 0 && /agent-mounir-cut/.test(face.src),
        body: vis('#ag-body'), input: vis('#ag-form'), talk: vis('#ag-talk'), langInHead: !!P.querySelector('.ag-head #ag-lang'), langInCtl: !!P.querySelector('#ag-ctl #ag-lang'),
        below: ctl.top >= stage.bottom - 1, inside: ctl.bottom <= pr.bottom + 1, quickBelow: (() => { const q = P.querySelector('#ag-quick'); return !q || q.getBoundingClientRect().top >= ctl.bottom - 1; })() };
    });
    out[tag] = st;
    if (!st.solo || !st.person || !st.suit || !st.face) bad.push(tag + ' person ' + JSON.stringify(st));
    if (st.body || st.input) bad.push(tag + ' solo shows text ' + JSON.stringify(st));
    if (!st.talk || st.langInHead || !st.langInCtl || !st.below || !st.inside || !st.quickBelow) bad.push(tag + ' controls ' + JSON.stringify(st));
    if (SHOT) await p.screenshot({ path: `${SHOT}/v329-${tag}-solo.png` });
    // ✍️ ← الكتابة كتبان، و🕴️ ← رجوع
    await p.click('#ag-write'); await p.waitForTimeout(300);
    const t1 = await p.evaluate(() => ({ txt: document.getElementById('agent-panel').classList.contains('ag-txtm'), input: getComputedStyle(document.getElementById('ag-form')).display !== 'none', focus: document.activeElement && document.activeElement.id }));
    if (!t1.txt || !t1.input || t1.focus !== 'ag-text') bad.push(tag + ' write ' + JSON.stringify(t1));
    if (SHOT) await p.screenshot({ path: `${SHOT}/v329-${tag}-text.png` });
    await p.click('#ag-write'); await p.waitForTimeout(300);
    if (!(await p.evaluate(() => document.getElementById('agent-panel').classList.contains('ag-solo')))) bad.push(tag + ' back to solo');
    // جواب عادي (كيتقرا) ← كيبقى «بوحدو»؛ جواب فيه لائحة ← الكتابة كتبان بوحدها
    await p.evaluate(() => window.W777_TEST && window.W777_TEST.agSend ? 0 : 0);
    const ask = async q => { await p.evaluate(q => { const ta = document.getElementById('ag-text'); ta.value = q; document.getElementById('ag-form').requestSubmit(); }, q); await p.waitForTimeout(1800); };
    await ask('مرحبا');
    if (!(await p.evaluate(() => document.getElementById('agent-panel').classList.contains('ag-solo')))) bad.push(tag + ' plain reply left solo');
    reply = 'هذه العقارات:\n- شقة في حمرية\n- فيلا في المنزه';
    await ask('أعطني لائحة');
    if (!(await p.evaluate(() => document.getElementById('agent-panel').classList.contains('ag-txtm')))) bad.push(tag + ' list reply did not open text');
    // الصوت مطفي ← الكتابة
    await p.click('#ag-write'); await p.waitForTimeout(200); await p.click('#ag-voice'); await p.waitForTimeout(200);
    if (!(await p.evaluate(() => document.getElementById('agent-panel').classList.contains('ag-txtm')))) bad.push(tag + ' voice off did not open text');
    await c.close();
  }
  // صورة مخصصة ← الدائرة (بلا بدلة)
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
    await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'سارة', photo: 'icons/icon-192.png', ai_enabled: true }] }));
    await p.goto(BASE); await p.waitForTimeout(700); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(1800);
    await p.click('#agent-fab'); await p.waitForTimeout(1500);
    out.custom = await p.evaluate(() => ({ person: !!document.querySelector('.ag-3d.ag-person'), txt: document.getElementById('agent-panel').classList.contains('ag-txtm') }));
    if (out.custom.person || !out.custom.txt) bad.push('custom photo ' + JSON.stringify(out.custom));
    await c.close();
  }
  await b.close();
  console.log(JSON.stringify({ bad, errs, out }));
  process.exit(bad.length || errs.length ? 1 : 0);
})();
