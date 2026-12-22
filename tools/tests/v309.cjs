// v309: منير — (1) اللغة «تلقائي» حسب كتابة المستعمل (الدارجة/الفصحى/الفرنسية) (2) صوت الجهاز المحسّن الافتراضي، الصوت الطبيعي اختيار
// (3) خانة «🔊 صوت منير» فالإعدادات + «▶️ جرّب» + خطوات التنزيل
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { localStorage.w777_man = '0';
    try { localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_agent_lang = 'ar'; } catch (e) { /* */ }
    // صوت جهاز مزيف: «Majed (Enhanced)» + صوت عادي
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }, { name: 'Majed (Enhanced)', lang: 'ar-001', localService: true }, { name: 'Thomas', lang: 'fr-FR', localService: true }];
    window.__said = [];
    window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.voice = null; this.lang = ''; } };
    try {
      Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => V });
      Object.defineProperty(window.speechSynthesis, 'speak', { value: u => { window.__said.push({ t: u.text, v: u.voice && u.voice.name, l: u.lang }); setTimeout(() => u.onend && u.onend(), 30); } });
    } catch (e) { /* */ }
  });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  let sent = [], tts = 0;
  await p.route(/\/functions\/v1\/w777-agent/, r => { const d = JSON.parse(r.request().postData() || '{}'); if (d.tts) { tts++; return r.fulfill({ status: 502, json: { error: 'tts' } }); } if (d.messages) sent.push(d.lang); return r.fulfill({ json: { content: [{ type: 'text', text: 'مرحبا' }], provider: 'gemini' } }); });
  await p.route(/\/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ id: 1, name: 'منير', ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);

  // 1) الكشف عن اللغة
  const det = await p.evaluate(() => ['شنو كاين اليوم فالمكتب؟', 'ما هي الوثائق اللازمة لبيع شقة؟', 'بغيت نبيع داري', 'Combien coûte un appartement à Meknès ?', 'كم ثمن المتر؟', 'عافاك عطيني نصيحة'].map(t => window.W777_TEST.agDetectLang(t)));
  if (det.join() !== 'darija,ar,darija,fr,ar,darija') bad.push('detect ' + det);
  // 2) «تلقائي» هو الافتراضي (حتى اللي كان مختار الفصحى قبل) ← الرسالة كتمشي بلغتها
  if ((await p.evaluate(() => localStorage.getItem('w777_agent_lang'))) !== 'auto') bad.push('auto default');
  await p.click('.agent-fab'); await p.waitForTimeout(700);
  for (const q of ['شنو كاين اليوم؟', 'ما هي الوثائق اللازمة؟', 'Bonjour, combien pour un appartement ?']) { if (!(await p.$('#ag-text:visible'))) { if (!(await p.$('#agent-panel'))) { await p.click('.agent-fab'); await p.waitForTimeout(700); } if (!(await p.$('#ag-text:visible')) && await p.$('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(250); } if (!(await p.$('#ag-text:visible')) && await p.$('#ag-voice')) { await p.click('#ag-voice'); await p.waitForTimeout(250); await p.evaluate(() => { localStorage.w777_agent_voice = '1'; }); } } /* v349: الصوت مشعول ← اللوحة «تحدّث معي» بلا خانة الكتابة ← 🔇 كتبيّن الكتابة، ومن بعد الصوت كيرجع */ // v329: «بوحدو» ← ✍️ كتحل الكتابة
    await p.fill('#ag-text', q); await p.keyboard.press('Enter'); await p.waitForTimeout(900); }
  if (sent.join() !== 'darija,ar,fr') bad.push('sent langs ' + sent);
  // 3) الصوت: صوت الجهاز المحسّن فالحين، بلا طلب للصوت الطبيعي
  const said = await p.evaluate(() => window.__said);
  if (tts !== 0) bad.push('cloud tts called ' + tts);
  if (said.length && said.some(x => x.v && x.v !== 'Majed (Enhanced)' && x.l !== 'fr-FR')) bad.push('voice ' + JSON.stringify(said));
  if (await p.evaluate(() => window.W777_TEST.agCloudOK())) bad.push('cloudOK in device mode');
  await p.evaluate(() => { localStorage.w777_voice_mode = 'cloud'; });
  if (!(await p.evaluate(() => window.W777_TEST.agCloudOK()))) bad.push('cloudOK not on in cloud mode');
  await p.evaluate(() => { localStorage.w777_voice_mode = 'device'; });
  await p.click('#ag-close'); await p.waitForTimeout(400);
  // 4) الإعدادات: «🔊 صوت منير»
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  if (!(await p.$('#ag-vmode-set'))) bad.push('no voice setting');
  else {
    const nm = await p.textContent('#ag-vname'); if (!/Majed \(Enhanced\)/.test(nm)) bad.push('vname ' + nm);
    await p.click('[data-vmode=cloud]'); await p.waitForTimeout(300);
    if ((await p.evaluate(() => localStorage.w777_voice_mode)) !== 'cloud') bad.push('mode save');
    await p.click('[data-vmode=device]'); await p.waitForTimeout(300);
    const n0 = (await p.evaluate(() => window.__said.length)); await p.click('#ag-vtry'); await p.waitForTimeout(600);
    if ((await p.evaluate(() => window.__said.length)) <= n0) bad.push('try button silent');
    const lang = await p.$eval('#ag-lang-set', s => s.value); if (lang !== 'auto') bad.push('lang select ' + lang);
  }
  console.log(JSON.stringify({ bad, errs, det, sent })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
