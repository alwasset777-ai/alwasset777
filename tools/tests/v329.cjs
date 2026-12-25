// v329: 🧍 منير إنسان واقف ثلاثي الأبعاد (three.js) حدا التطبيق: كيبان بوحدو من بعد الدخول، الأزرار فمستطيل تحت رجليه،
// v342: الإنسان الواقف ولا اختياري (w777_man = '1')؛ الافتراضي = منير الأصلي فالدائرة
// الحركات حسب الحالة (يشرح/يعلّم/يقدّم/يفكّر/يسمع/يسلّم)، نافذة الكتابة غير بـ«✍️» ولا ملي كيكتب هو («ها هي» = present)،
// «⤵» كيخبّيه ← راس دائري، والضغط على الراس كيرجّع الإنسان (ماشي النافذة الكبيرة). صورة مخصصة ← اللوحة الكلاسيكية.
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const bad = [], errs = [], out = {};
  for (const [w, h, tag] of [[390, 844, 'ph'], [1280, 800, 'pc']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block' }); const p = await c.newPage(); let reply = 'مرحبًا.';
    p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.addInitScript(() => { localStorage.w777_man = '1'; localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_fusha = '1';
      window.__spk = []; window.speechSynthesis && (window.speechSynthesis.speak = u => { window.__spk.push(u.text); setTimeout(() => u.onend && u.onend(), 900); });
      if (!window.webkitSpeechRecognition) window.webkitSpeechRecognition = function () { this.start = () => {}; this.stop = () => {}; }; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
    await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (bd.ping || bd.tts !== undefined) return r.fulfill({ json: { ok: true } });
      if (typeof bd.tashkeel_text === 'string') return r.fulfill({ json: { ok: true, text: bd.tashkeel_text } });
      setTimeout(() => r.fulfill({ json: { content: [{ type: 'text', text: reply }], stop_reason: 'end_turn' } }).catch(() => {}), 1200); });
    await p.goto(BASE); await p.waitForTimeout(700); await F.login(p, BASE); await p.goto(BASE + '#/');
    // 1) كيبان بوحدو (بلا ضغط) من بعد الدخول، بلا نافذة الكتابة
    await p.waitForSelector('#agent-panel.ag-man', { timeout: 9000 }).catch(() => bad.push(tag + ' man did not auto-show'));
    await p.waitForSelector('#ag-3d.gl', { timeout: 12000 }).catch(() => bad.push(tag + ' no webgl man'));
    await p.waitForTimeout(1200);
    const st = await p.evaluate(() => {
      const P = document.getElementById('agent-panel'), vis = e => { if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden'; };
      const cv = P.querySelector('canvas.mn-gl'), cr = cv.getBoundingClientRect(), ctl = P.querySelector('#ag-ctl').getBoundingClientRect(), face = P.querySelector('.ag-face'), fr = face.getBoundingClientRect();
      // الكانفا فيها رسم (ماشي خاوية)
      return { cvBox: [cr.x, cr.y, cr.width, cr.height], win: vis(P.querySelector('#ag-win')), fab: vis(document.getElementById('agent-fab')), padBelow: ctl.top >= cr.bottom - 40, faceTop: fr.top - cr.top, faceH: fr.height, manH: cr.height,
        side: document.documentElement.dir === 'rtl' ? cr.left < innerWidth / 2 : cr.right > innerWidth / 2, pose: P.querySelector('#ag-stage').dataset.pose,
        btns: ['#ag-talk', '#ag-write', '#ag-voice', '#ag-new', '#ag-hide'].filter(s => vis(P.querySelector(s))).length, lang: !!P.querySelector('#ag-ctl #ag-lang') };
    });
    // الكانفا فيها رسم: صورة بالإنسان مقابل صورة بلا كانفا ← فرق ديال البيكسلات
    { const [x, y, cw, ch] = st.cvBox, clip = { x, y, width: cw, height: ch };
      const a = await p.screenshot({ clip }); await p.evaluate(() => { document.querySelector('canvas.mn-gl').style.visibility = 'hidden'; });
      const z = await p.screenshot({ clip }); await p.evaluate(() => { document.querySelector('canvas.mn-gl').style.visibility = ''; });
      st.drawn = await p.evaluate(async ([a, z]) => { const im = async d => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, c.width, c.height).data; };
        const A = await im(a), Z = await im(z); let n = 0; for (let i = 0; i < A.length; i += 16) if (Math.abs(A[i] - Z[i]) + Math.abs(A[i + 1] - Z[i + 1]) + Math.abs(A[i + 2] - Z[i + 2]) > 40) n++; return n; }, [a.toString('base64'), z.toString('base64')]); }
    delete st.cvBox; out[tag] = st;
    if (st.win) bad.push(tag + ' text window shown at start');
    if (st.fab) bad.push(tag + ' round fab visible with man');
    if (!(st.drawn > 200)) bad.push(tag + ' canvas empty ' + st.drawn);
    if (!st.padBelow) bad.push(tag + ' pad not under feet');
    if (!st.side) bad.push(tag + ' man not at the side');
    if (st.btns < 5 || !st.lang) bad.push(tag + ' buttons ' + st.btns + ' lang ' + st.lang);
    // الراس بالقياس: أقل من ربع طول الإنسان
    if (!(st.faceH > 10 && st.faceH < st.manH / 4)) bad.push(tag + ' head size ' + st.faceH + '/' + st.manH);
    if (SHOT) await p.screenshot({ path: SHOT + '-' + tag + '-1.png' });
    // v330: أول لمسة فالتطبيق ← منير كيسلّم بالصوت (مرة فالنهار)
    await p.mouse.click(w / 2, 200); await p.waitForTimeout(2500);
    const hi = await p.evaluate(() => window.__spk.filter(x => x && x.trim()).join(' | '));
    if (!/منير|Mounir/.test(hi.replace(/[\u064B-\u0652]/g, ''))) bad.push(tag + ' no voice greeting on first tap: ' + hi.slice(0, 80));
    if (await p.evaluate(() => localStorage.w777_man_hi) !== await p.evaluate(() => new Date().toDateString())) bad.push(tag + ' greeting day not saved');
    // 2) الحركات حسب الحالة: كيهضر ← explain، فالأكاديمية ← teach، كيفكّر ← think
    const modes = await p.evaluate(async () => {
      const r = {}, wait = ms => new Promise(f => setTimeout(f, ms)), st = document.getElementById('ag-stage');
      const P = document.getElementById('agent-panel');
      st.classList.add('talk'); await wait(450); r.talk = st.dataset.pose;
      const h0 = location.hash; history.replaceState(null, '', '#/learn'); await wait(250); st.classList.add('talk'); await wait(450); r.learn = st.dataset.pose; history.replaceState(null, '', h0 || '#/');
      st.classList.remove('talk'); await wait(450); r.after = st.dataset.pose;
      return r;
    });
    out[tag].modes = modes;
    if (modes.talk !== 'explain' || modes.learn !== 'teach' || modes.after !== 'idle') bad.push(tag + ' poses ' + JSON.stringify(modes));
    // 3) ✍️ ← النافذة كتبان + «ها هي» (present)
    await p.click('#ag-write'); await p.waitForTimeout(500);
    const w1 = await p.evaluate(() => { const e = document.getElementById('ag-win'), r = e.getBoundingClientRect(); return { vis: r.width > 0 && getComputedStyle(e).display !== 'none', pose: document.getElementById('ag-stage').dataset.pose, input: !!document.querySelector('#ag-win #ag-text') }; });
    if (!w1.vis || !w1.input) bad.push(tag + ' write window ' + JSON.stringify(w1));
    if (w1.pose !== 'present') bad.push(tag + ' no «ها هي» pose: ' + w1.pose);
    // 4) سؤال ← كيهضر ← explain
    reply = 'عندك ثلاثة عقارات متاحة اليوم في مكناس، وأنصحك بالاتصال بالزبائن الجدد صباحًا.';
    await p.fill('#ag-text', 'شنو عندي اليوم؟'); await p.press('#ag-text', 'Enter');
    const seen = new Set(); for (let i = 0; i < 16; i++) { await p.waitForTimeout(150); seen.add(await p.evaluate(() => document.getElementById('ag-stage').dataset.pose)); }
    if (!seen.has('think')) bad.push(tag + ' no think pose while waiting ' + [...seen]);
    if (SHOT) await p.screenshot({ path: SHOT + '-' + tag + '-2.png' });
    // ✕ كتسدّ النافذة والإنسان كيبقى
    await p.waitForTimeout(1500); await p.click('#ag-win-x'); await p.waitForTimeout(400);
    const w2 = await p.evaluate(() => ({ win: getComputedStyle(document.getElementById('ag-win')).display !== 'none' && document.getElementById('ag-win').getBoundingClientRect().width > 0, man: !!document.querySelector('#agent-panel.ag-man') }));
    if (w2.win || !w2.man) bad.push(tag + ' close window ' + JSON.stringify(w2));
    // 5) جواب فيه لائحة ← النافذة كتبان بوحدها
    reply = 'هذه العقارات:\n- شقة W777-0001\n- فيلا W777-0002\n- أرض W777-0003';
    await p.click('#ag-write'); await p.waitForTimeout(300); await p.click('#ag-win-x'); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('#ag-quick button, .ag-sugg button'); if (b) b.click(); });
    await p.waitForTimeout(3000);
    const w3 = await p.evaluate(() => { const e = document.getElementById('ag-win'); return getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; });
    if (!w3) bad.push(tag + ' list reply did not open the text window');
    // 6) ⤵ ← راس دائري ← الضغط عليه كيرجّع الإنسان (بلا النافذة)
    await p.click('#ag-hide'); await p.waitForTimeout(700);
    const h1 = await p.evaluate(() => { const f = document.getElementById('agent-fab'); return { panel: !!document.getElementById('agent-panel'), fab: !!f && f.getBoundingClientRect().width > 0, hide: localStorage.w777_man_hide }; });
    if (h1.panel || !h1.fab || h1.hide !== '1') bad.push(tag + ' hide ' + JSON.stringify(h1));
    await p.click('#agent-fab', { timeout: 4000 }).catch(e => bad.push(tag + ' fab click ' + JSON.stringify(h1)));  await p.waitForTimeout(1500);
    const h2 = await p.evaluate(() => ({ man: !!document.querySelector('#agent-panel.ag-man'), win: (() => { const e = document.getElementById('ag-win'); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; })() }));
    if (!h2.man || h2.win) bad.push(tag + ' fab → man ' + JSON.stringify(h2));
    // 7) المخبّي كيبقى مخبّي من بعد إعادة الفتح
    await p.click('#ag-hide'); await p.waitForTimeout(400); await p.reload(); await p.waitForTimeout(5500);
    if (await p.$('#agent-panel.ag-man')) bad.push(tag + ' hidden man came back after reload');
    await c.close();
  }
  // 8) صورة مخصصة ← اللوحة الكلاسيكية (بلا إنسان)
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
    p.on('pageerror', e => errs.push('custom: ' + e.message));
    await p.addInitScript(() => { localStorage.w777_man = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: 'icons/icon-192.png', ai_enabled: true }] }));
    await p.goto(BASE); await p.waitForTimeout(700); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(5000);
    if (await p.$('#agent-panel.ag-man')) bad.push('custom photo shows standing man');
    await p.click('#agent-fab', { timeout: 4000 }).catch(e => bad.push('custom fab click')); await p.waitForTimeout(900);
    const cl = await p.evaluate(() => ({ panel: !!document.getElementById('agent-panel'), man: !!document.querySelector('#agent-panel.ag-man') }));
    if (!cl.panel || cl.man) bad.push('custom classic ' + JSON.stringify(cl));
    await c.close();
  }
  await b.close();
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 4).join(' | '));
  console.log(bad.length ? 'FAIL\n' + bad.join('\n') : 'v329 OK');
  process.exit(bad.length ? 1 : 0);
})();
