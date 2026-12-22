// v316/v317: صوت الجهاز كينطق مزيان: كل جملة كتمشي «للمشكِّل» (tashkeel_text) قبل ما تتقرا، الشاشة بلا تشكيل، «الفصحى المشكولة» كتصحّح التشكيل اللي كيبان + الأرقام والوحدات
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const ANS = 'يوجد في مكناس شقة بثمن 700\u00a0000 درهم، ومساحتها 92 م². هل تريد زيارتها؟ ';
// «المشكِّل» المزيف: فتحة من بعد أول حرف ديال كل كلمة عربية
const TK = t => t.replace(/(^|\s)([\u0621-\u064A])(?![\u064B-\u0652])/g, '$1$2\u064E');
let ANSWER = ANS;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], errs = [], out = {};
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { localStorage.w777_man = '0';
    try { localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; if (!localStorage.w777_agent_voice) localStorage.w777_agent_voice = '1'; localStorage.w777_lang_auto = '1'; localStorage.w777_agent_lang = localStorage.w777_agent_lang || 'ar'; } catch (e) { /* */ }
    const V = [{ name: 'Majed', lang: 'ar-001', localService: true }];
    window.__utt = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.voice = null; this.lang = ''; this.rate = 1; this.pitch = 1; } };
    try {
      Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => V });
      Object.defineProperty(window.speechSynthesis, 'cancel', { value: () => {} });
      Object.defineProperty(window.speechSynthesis, 'speak', { value: u => { window.__utt.push(u.text); setTimeout(() => u.onstart && u.onstart(), 5); setTimeout(() => u.onend && u.onend(), 60); } });
    } catch (e) { /* */ }
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ id: 1, name: 'منير', ai_enabled: true, speech: {} }] }));
  let body = null, tkn = 0, tkDelay = 0;
  const SSE = o => 'data: ' + JSON.stringify(o) + '\n\n';
  await p.route(/\/functions\/v1\/w777-agent/, r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (typeof j.tashkeel_text === 'string') { tkn++; return new Promise(ok => setTimeout(() => ok(r.fulfill({ json: { ok: true, text: TK(j.tashkeel_text) } })), tkDelay)); }
    if (!j.messages) return r.fulfill({ json: { ok: true } });
    body = j;
    return r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: SSE({ t: ANSWER.slice(0, 40) }) + SSE({ t: ANSWER.slice(40) }) + SSE({ done: true, content: [{ type: 'text', text: ANSWER.trim() }], stop_reason: 'end_turn' }) });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);
  const ask = async (q, wait) => {
    body = null; tkn = 0; await p.evaluate(() => { window.__utt = []; });
    if (!(await p.$('#ag-text:visible'))) { if (!(await p.$('#agent-panel'))) { await p.click('.agent-fab'); await p.waitForTimeout(700); } if (!(await p.$('#ag-text:visible')) && await p.$('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(250); } if (!(await p.$('#ag-text:visible')) && await p.$('#ag-voice')) { await p.click('#ag-voice'); await p.waitForTimeout(250); await p.evaluate(() => { localStorage.w777_agent_voice = '1'; }); } } /* v349: الصوت مشعول ← اللوحة «تحدّث معي» بلا خانة الكتابة ← 🔇 كتبيّن الكتابة، ومن بعد الصوت كيرجع */ // v329: «بوحدو» ← ✍️ كتحل الكتابة
    await p.fill('#ag-text', q); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(wait || 1800);
    const shown = await p.evaluate(() => { const ms = [...document.querySelectorAll('#ag-body .ag-msg, #ag-body [class*="bot"]')]; return ms.length ? ms[ms.length - 1].textContent : document.querySelector('#ag-body').textContent; });
    return { body, shown, tkn, said: await p.evaluate(() => window.__utt.join(' | ')) };
  };
  const HAR = /[ً-ْ]/;
  // 1) الصوت مشعول ← كل جملة كتمشي «للمشكِّل»، الشاشة بلا تشكيل، والصوت كيقرا النص المشكول
  let r = await ask('هل لديكم شقة في مكناس؟');
  out.r1 = { tk: r.body && r.body.tashkeel, tkn: r.tkn, shown: r.shown.slice(-90), said: r.said };
  if (!r.body || r.body.tashkeel !== false) bad.push('voice: chat should stay plain (fast) ' + out.r1.tk);
  if (r.tkn < 2) bad.push('voice: sentences not sent to the diacritizer ' + r.tkn);
  if (!/يَوجد فَي مَكناس/.test(r.said)) bad.push('voice: diacritized sentence not spoken');
  if (!/يوجد في مكناس شقة/.test(r.shown) || HAR.test(r.shown)) bad.push('voice: harakat shown on screen');
  if (!/700 000/.test(r.shown)) bad.push('screen number changed');
  if (!HAR.test(r.said)) bad.push('voice: spoken text without harakat');
  if (!/أَنَا مُنِير/.test(r.said)) bad.push('greeting not diacritized for voice');
  if (!/700000/.test(r.said) || /700[  ]000/.test(r.said)) bad.push('voice: number not joined ' + r.said);
  if (!/92 مِتْرًا مُرَبَّعًا/.test(r.said) || /م²/.test(r.said)) bad.push('voice: m² not spoken');
  // 2) أرقام ووحدات أخرى (الدالة مباشرة عبر الصوت)
  const conv = await p.evaluate(async () => { window.__utt = []; window.W777_VOICE.start(); window.W777_VOICE.feed('الثمن بين 600 000 - 750 000 DH والمردودية 6,5% وكل 1,250,000 للعقار و5 DH و8 م². '); window.W777_VOICE.flush(); await new Promise(r => setTimeout(r, 400)); window.W777_VOICE.stop(); return window.__utt.join(' '); });
  out.conv = conv;
  if (!/600000 إِلَى 750000 دِرْهَمٍ/.test(conv)) bad.push('range/DH ' + conv);
  if (!/6 فَ?اصِلَة 5 فِي ال?ْمِائَةِ/.test(conv.replace(/اَلْ/g, 'الْ'))) bad.push('decimal/% ' + conv);
  if (!/1250000/.test(conv)) bad.push('comma thousands ' + conv);
  if (!/5 دَرَاهِمَ/.test(conv) || !/8 أَمْتَارٍ مُرَبَّعَةٍ/.test(conv)) bad.push('count forms ' + conv);
  // 3) «الفصحى المشكولة» فكل مكان ← التشكيل كيبان فالشاشة ومصحّح بالمشكِّل
  await p.evaluate(() => { localStorage.w777_tashkeel = 'all'; });
  r = await ask('وماذا لديكم في الرباط؟', 2500);
  if (!r.body || r.body.tashkeel !== true || !/يَوجد فَي مَكناس/.test(r.shown)) bad.push('show mode ' + JSON.stringify({ tk: r.body && r.body.tashkeel, s: r.shown.slice(-60) }));
  // 3b) المشكِّل بطيء (5 ث) ← الصوت ما كيتسناش أكثر من ~3.2 ث (كيقرا بلا تشكيل)
  await p.evaluate(() => { localStorage.w777_tashkeel = 'learn'; }); tkDelay = 5000; ANSWER = 'توجد في فاس فيلا جميلة بثمن 3 200 000 درهم. هل تريد صورها؟ ';
  r = await ask('هل لديكم فيلا في فاس؟', 4600);
  if (!/توجد فَ?ي فَ?اس/.test(r.said)) // v326: الكلمات المعروفة كتاخد التشكيل من القاموس
    bad.push('slow diacritizer blocked the voice ' + r.said.slice(-80));
  tkDelay = 0; ANSWER = ANS;
  await p.evaluate(() => { localStorage.w777_tashkeel = 'learn'; });
  // 4) الصوت مطفي ← بلا تشكيل
  await p.evaluate(() => { localStorage.w777_agent_voice = '0'; });
  r = await ask('كم عقارا لديكم؟');
  if (!r.body || r.body.tashkeel !== false || r.tkn) bad.push('voice off: tashkeel ' + (r.body && r.body.tashkeel) + ' calls ' + r.tkn);
  // 5) الدارجة ← بلا تشكيل
  await p.evaluate(() => { localStorage.w777_agent_voice = '1'; localStorage.w777_agent_lang = 'darija'; });
  await p.reload(); await p.waitForTimeout(2000);
  r = await ask('عندكم شي دار؟');
  if (r.tkn) bad.push('darija sent to diacritizer');
  if (!r.body || r.body.tashkeel !== false || r.body.lang !== 'darija') bad.push('darija: ' + JSON.stringify({ tk: r.body && r.body.tashkeel, l: r.body && r.body.lang }));
  console.log(JSON.stringify({ bad, errs, out }, null, 1)); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
