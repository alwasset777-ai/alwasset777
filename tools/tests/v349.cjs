// v349: منير — الدارجة بالحروف اللاتينية ← darija، صمّام الدارجة (الكلمات المصرية/الخليجية/الفصحى ← المغربية) فالكتابة والصوت،
// الصوت كيتقطع على الجمل الكاملة (ماشي 20 حرف ولا «:»)، الدارجة ← الصوت المغربي ar-MA، الفصحى ← ar-SA (بلا الصوت المصري)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    // صوت مزيف: كنسجلو كل جملة صوتية (النص، اللغة، الصوت)
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }, { name: 'Microsoft Jamal Online (Natural) - Arabic (Morocco)', lang: 'ar-MA', localService: false },
      { name: 'Microsoft Shakir Online (Natural) - Arabic (Egypt)', lang: 'ar-EG', localService: false }, { name: 'Thomas', lang: 'fr-FR', localService: true }];
    window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { window.__utt.push({ text: u.text, lang: u.lang, voice: u.voice && u.voice.name }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const sent = [];
  const DZ = 'دلوقتي كاين عندنا شقة زوينة فحمرية: فيها جوج بيوت وصالون، والثمن ديالها 78 مليون. يوجد حتى باركينغ، والسانديك خالص. واش باغي تشوفها غدا فالصباح؟';
  const AR = 'لدينا شقة في حي حمرية تضم غرفتي نوم، وثمنها سبعمائة وثمانون ألف درهم. هل ترغب في معاينتها غدًا صباحًا؟';
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.messages) { sent.push({ lang: j.lang, n: j.messages.length }); return r.fulfill({ json: { content: [{ type: 'text', text: j.lang === 'darija' ? DZ : AR }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'auto'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const ask = async t => { await p.evaluate(() => { window.__utt = []; }); await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(1500); };
  await p.click('#agent-fab'); await p.waitForTimeout(800);
  await p.evaluate(() => { localStorage.w777_agent_voice = '1'; }); // الصوت كيتشعل من بعد ما تبان خانة الكتابة
  // 1) الدارجة بالحروف اللاتينية ← darija
  await ask('3afak bghit chi chqa f hamria');
  out.s1 = sent[sent.length - 1];
  if (!out.s1 || out.s1.lang !== 'darija') bad.push('arabizi not darija ' + JSON.stringify(out.s1));
  // 2) صمّام الدارجة فالكتابة
  out.shown = await p.evaluate(() => { const m = [...document.querySelectorAll('#ag-body .ag-msg')].pop(); return m ? m.innerText : ''; });
  if (/دلوقتي|يوجد/.test(out.shown) || !/دابا/.test(out.shown) || !/كاين حتى/.test(out.shown)) bad.push('darija filter (display): ' + out.shown.slice(0, 120));
  // 3) الصوت: جمل كاملة، بلا كلمات مصرية، بالصوت المغربي
  out.utt1 = await p.evaluate(() => window.__utt);
  if (!out.utt1.length) bad.push('no speech');
  if (out.utt1.some(u => /دلوقتي|يوجد/.test(u.text))) bad.push('darija filter (voice)');
  if (out.utt1.length > 2) bad.push('too many speech pieces (choppy): ' + out.utt1.length);
  if (out.utt1.some((u, i) => i < out.utt1.length - 1 && u.text.length < 40)) bad.push('short piece: ' + JSON.stringify(out.utt1.map(u => u.text)));
  if (out.utt1.some(u => /:\s*$/.test(u.text))) bad.push('cut at colon');
  if (!out.utt1.every(u => u.lang === 'ar-MA' && /Jamal/.test(u.voice || ''))) bad.push('darija voice not ar-MA: ' + JSON.stringify(out.utt1.map(u => [u.lang, u.voice])));
  // 4) الفصحى ← ar + صوت ar-SA (ماشي المغربي ولا المصري)
  await ask('هل لديكم شقة للبيع في حي حمرية؟');
  out.s2 = sent[sent.length - 1];
  if (!out.s2 || out.s2.lang !== 'ar') bad.push('fusha not ar ' + JSON.stringify(out.s2));
  out.utt2 = await p.evaluate(() => window.__utt);
  // الفصحى: لغة ar-SA، والصوت الطبيعي (Natural) قبل العادي، وماشي المصري أبداً
  if (!out.utt2.length || !out.utt2.every(u => u.lang === 'ar-SA' && !/Egypt/.test(u.voice || ''))) bad.push('fusha voice: ' + JSON.stringify(out.utt2.map(u => [u.lang, u.voice])));
  // 5) كلمة محايدة (تحية) ← كتبقى نفس اللغة
  const det = await p.evaluate(() => window.W777_TEST && window.W777_TEST.detectLang ? ['السلام عليكم', 'عندي 80 مليون', 'الشقة فيها جوج بيوت؟', 'ميزانيتي مليون درهم تقريبًا'].map(t => window.W777_TEST.detectLang(t)) : null);
  out.det = det;
  if (det && JSON.stringify(det) !== JSON.stringify([null, null, 'darija', 'ar'])) bad.push('detect ' + JSON.stringify(det));
  console.log(JSON.stringify({ bad, out, errs }, null, 1)); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
