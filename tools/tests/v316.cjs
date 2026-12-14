// v316: صوت الجهاز كينطق مزيان: منير كيكتب الجواب مشكول للصوت (التشكيل مخبّي فالشاشة) + الأرقام والوحدات بشكل كيفهمو الصوت
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const ANS = 'يُوجَدُ فِي مِكْنَاسَ شَقَّةٌ بِثَمَنِ 700 000 دِرْهَمٍ، وَمِسَاحَتُهَا 92 م². هَلْ تُرِيدُ زِيَارَتَهَا؟ ';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], errs = [], out = {};
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => {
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
  let body = null;
  const SSE = o => 'data: ' + JSON.stringify(o) + '\n\n';
  await p.route(/\/functions\/v1\/w777-agent/, r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (!j.messages) return r.fulfill({ json: { ok: true } });
    body = j;
    return r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: SSE({ t: ANS.slice(0, 40) }) + SSE({ t: ANS.slice(40) }) + SSE({ done: true, content: [{ type: 'text', text: ANS.trim() }], stop_reason: 'end_turn' }) });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);
  const ask = async q => {
    body = null; await p.evaluate(() => { window.__utt = []; });
    if (!(await p.$('#ag-text:visible'))) { await p.click('.agent-fab'); await p.waitForTimeout(700); }
    await p.fill('#ag-text', q); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(1500);
    const shown = await p.evaluate(() => { const ms = [...document.querySelectorAll('#ag-body .ag-msg, #ag-body [class*="bot"]')]; return ms.length ? ms[ms.length - 1].textContent : document.querySelector('#ag-body').textContent; });
    return { body, shown, said: await p.evaluate(() => window.__utt.join(' | ')) };
  };
  const HAR = /[ً-ْ]/;
  // 1) الصوت مشعول ← التشكيل كيتطلب للصوت، كيتخبّى فالشاشة، وكيتقرا
  let r = await ask('هل لديكم شقة في مكناس؟');
  out.r1 = { tk: r.body && r.body.tashkeel, tf: r.body && r.body.tash_for, shown: r.shown.slice(-90), said: r.said };
  if (!r.body || r.body.tashkeel !== true || r.body.tash_for !== 'voice') bad.push('voice: tashkeel not requested ' + JSON.stringify(out.r1.tk) + out.r1.tf);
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
  if (!/6 فاصِلَة 5 فِي الْمِائَةِ/.test(conv)) bad.push('decimal/% ' + conv);
  if (!/1250000/.test(conv)) bad.push('comma thousands ' + conv);
  if (!/5 دَرَاهِمَ/.test(conv) || !/8 أَمْتَارٍ مُرَبَّعَةٍ/.test(conv)) bad.push('count forms ' + conv);
  // 3) «الفصحى المشكولة» فكل مكان ← التشكيل كيبان فالشاشة
  await p.evaluate(() => { localStorage.w777_tashkeel = 'all'; });
  r = await ask('وماذا لديكم في الرباط؟');
  if (!r.body || r.body.tash_for !== 'show' || !HAR.test(r.shown)) bad.push('show mode ' + JSON.stringify({ tf: r.body && r.body.tash_for, s: r.shown.slice(-60) }));
  await p.evaluate(() => { localStorage.w777_tashkeel = 'learn'; });
  // 4) الصوت مطفي ← بلا تشكيل
  await p.evaluate(() => { localStorage.w777_agent_voice = '0'; });
  r = await ask('كم عقارا لديكم؟');
  if (!r.body || r.body.tashkeel !== false) bad.push('voice off: tashkeel ' + (r.body && r.body.tashkeel));
  // 5) الدارجة ← بلا تشكيل
  await p.evaluate(() => { localStorage.w777_agent_voice = '1'; localStorage.w777_agent_lang = 'darija'; });
  await p.reload(); await p.waitForTimeout(2000);
  r = await ask('عندكم شي دار؟');
  if (!r.body || r.body.tashkeel !== false || r.body.lang !== 'darija') bad.push('darija: ' + JSON.stringify({ tk: r.body && r.body.tashkeel, l: r.body && r.body.lang }));
  console.log(JSON.stringify({ bad, errs, out }, null, 1)); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
