// v326: منير كينطق كل كلمة بالفصحى من التشكيل — (1) الخادم: الصوت الطبيعي كيتشكّل حتى إلا كانت فيه شي حركات (mostlyVoweled)،
// تعليمات المشكِّل بالإعراب الكامل، والمكالمة المباشرة بقاعدة النطق؛ (2) التطبيق: المشكِّل طاح ← الكلمات المعروفة كتاخد التشكيل من القاموس (بالوقف) ماشي بلا تشكيل،
// القاموس كيتعلّم من كل جملة مشكولة، واللعبة كتدوز حتى هي من المشكِّل
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const bad = [], errs = [], out = {};
  // 1) الخادم
  const src = fs.readFileSync(path.join(__dirname, '../../supabase/functions/w777-agent/index.ts'), 'utf8');
  const mv = new Function(src.match(/function mostlyVoweled\(t: string\) \{([\s\S]*?)\n\}/)[1].replace(/\?\?/g, '||').replace(/^/, 'return (t => {').concat('})(arguments[0]);'));
  if (mv('شقة بمساحة 92 مِتْرًا مُرَبَّعًا في مكناس') !== false) bad.push('partly voweled should be diacritized');
  if (mv('شَقَّةٌ بِمِسَاحَةِ اثْنَيْنِ وَتِسْعِينَ مِتْرًا') !== true) bad.push('voweled text should pass');
  if (!/!mostlyVoweled\(text\)\) text = await tashkeelStrong/.test(src)) bad.push('tts not using mostlyVoweled');
  if (!/إعراب كامل/.test(src) || !/pausal form/.test(src) || !/pronounce EVERY diacritic/.test(src)) bad.push('tash/tts/live rules missing');
  // 2) التطبيق
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { localStorage.w777_man = '0';
    try { localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_agent_voice = '1'; localStorage.w777_lang_auto = '1'; localStorage.w777_agent_lang = 'ar'; } catch (e) { /* */ }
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
  let mode = 'ok', tkn = 0, ANSWER = '';
  const SSE = o => 'data: ' + JSON.stringify(o) + '\n\n';
  // مشكِّل مزيف «صحيح» لجوج كلمات باش نتأكدو من التعلّم
  const GOOD = { 'البيت': 'الْبَيْتُ', 'الواسع': 'الْوَاسِعُ', 'جميل': 'جَمِيلٌ' };
  await p.route(/\/functions\/v1\/w777-agent/, r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (typeof j.tashkeel_text === 'string') { tkn++; if (mode === 'fail') return r.fulfill({ status: 503, json: { error: 'busy' } });
      return r.fulfill({ json: { ok: true, text: j.tashkeel_text.replace(/[\u0621-\u064A]+/g, w => GOOD[w] || w) } }); }
    if (!j.messages) return r.fulfill({ json: { ok: true } });
    return r.fulfill({ status: 200, headers: { 'content-type': 'text/event-stream' }, body: SSE({ t: ANSWER }) + SSE({ done: true, content: [{ type: 'text', text: ANSWER.trim() }], stop_reason: 'end_turn' }) });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);
  const ask = async (q, a) => {
    ANSWER = a; tkn = 0; await p.evaluate(() => { window.__utt = []; });
    if (!(await p.$('#ag-text:visible'))) { if (!(await p.$('#agent-panel'))) { await p.click('.agent-fab'); await p.waitForTimeout(700); } if (!(await p.$('#ag-text:visible')) && await p.$('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(250); } } // v329: «بوحدو» ← ✍️ كتحل الكتابة
    await p.fill('#ag-text', q); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(2600);
    return p.evaluate(() => window.__utt.join(' | '));
  };
  // أ) المشكِّل خدام ← القاموس كيتعلّم «الْبَيْت» (بالوقف)
  await ask('صف لي البيت', 'هذا البيت الواسع جميل جدا. ');
  out.learned = await p.evaluate(() => { const m = new Map(JSON.parse(localStorage.w777_tkw1 || '[]')); return [m.get('البيت'), m.get('الواسع'), m.get('جميل')]; });
  if (out.learned.join() !== 'الْبَيْت,الْوَاسِع,جَمِيل') bad.push('learn ' + out.learned);
  // ب) المشكِّل طاح ← الكلمات المعروفة (القاموس الأصلي + اللي تعلم) كتاخد التشكيل، ماشي بلا تشكيل
  mode = 'fail';
  out.fail = await ask('ماذا لديك؟', 'توجد شقة متاحة للبيع في مكناس قرب البيت الواسع. ');
  if (!/شَقَّة مُتَاحَة لِلْبَيْع فِي مِكْنَاس/.test(out.fail)) bad.push('seed words not voweled: ' + out.fail.slice(-90));
  if (!/الْبَيْت الْوَاسِع/.test(out.fail)) bad.push('learned words not used: ' + out.fail.slice(-90));
  if (tkn < 1) bad.push('diacritizer not asked');
  // ج) اللعبة (W777_VOICE) كتدوز حتى هي من المشكِّل
  mode = 'ok'; tkn = 0;
  out.game = await p.evaluate(async () => { window.__utt = []; window.W777_VOICE.start(); window.W777_VOICE.feed('هذا البيت الواسع جميل. '); window.W777_VOICE.flush(); await new Promise(r => setTimeout(r, 1800)); window.W777_VOICE.stop(); return window.__utt.join(' | '); });
  if (tkn < 1) bad.push('game: diacritizer not used'); if (!/الْبَيْتُ الْوَاسِعُ جَمِيلٌ/.test(out.game)) bad.push('game said ' + out.game);
  console.log(JSON.stringify({ bad, errs, out })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
