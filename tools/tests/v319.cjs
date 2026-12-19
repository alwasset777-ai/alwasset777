// v319: منير بجميع لغات التطبيق — القائمة (19 لغة + تلقائي)، التحية بكل لغة، «تلقائي» كيعرف اللغة من الكتابة، لغة التطبيق ← لغة منير
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const sent = [];
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.messages) { sent.push(j.lang); return r.fulfill({ json: { content: [{ type: 'text', text: 'ok' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const ask = async t => { await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(800); return sent[sent.length - 1]; };
  const greet = () => p.evaluate(() => (document.querySelector('#ag-body') || {}).innerText || '');
  await p.click('#agent-fab'); await p.waitForTimeout(700);
  const opts = await p.$$eval('#ag-lang option', o => o.map(x => x.value));
  out.opts = opts.length; if (opts.length !== 20) bad.push('options ' + opts.join(','));
  // كل لغة: التحية فيها «Mounir» ولا الاسم بحروفها، والرسالة كتمشي بنفس اللغة، والاتجاه صحيح
  const NAME = { ru: 'Мунир', zh: '穆尼尔', ko: '무니르', hi: 'मुनीर', ur: 'منیر', pa: 'منیر', fa: 'منیر', he: 'מוניר' };
  for (const l of ['es', 'it', 'de', 'nl', 'pt', 'da', 'ru', 'zh', 'ko', 'hi', 'ur', 'pa', 'fa', 'he', 'ber']) {
    await p.selectOption('#ag-lang', l); await p.waitForTimeout(350);
    const g = await greet(), dir = await p.$eval('#agent-panel', e => e.dir), ph = await p.$eval('#ag-text', e => e.placeholder);
    if (!g.includes(NAME[l] || 'Mounir')) bad.push(l + ' greeting ' + g.slice(0, 60));
    if (dir !== (/^(ur|pa|fa|he)$/.test(l) ? 'rtl' : 'ltr')) bad.push(l + ' dir ' + dir);
    if (!ph || /اكتب|كتب/.test(ph)) bad.push(l + ' placeholder ' + ph);
    if ((await ask('1 2 3')) !== l) bad.push(l + ' sent as ' + sent[sent.length - 1]);
  }
  // «تلقائي»: اللغة من الكتابة
  await p.selectOption('#ag-lang', 'auto'); await p.waitForTimeout(300);
  const det = {};
  for (const [t, want] of [['Какие встречи у меня завтра?', 'ru'], ['Welche Termine habe ich morgen?', 'de'], ['¿Qué citas tengo mañana?', 'es'], ['Quali appuntamenti ho domani?', 'it'],
    ['امروز چه قرارهایی دارم؟ یک آپارتمان کوچک', 'fa'], ['آج میری کون سی ملاقاتیں ہیں؟', 'ur'], ['我今天有哪些预约？', 'zh'], ['오늘 약속이 뭐가 있나요?', 'ko'], ['אילו פגישות יש לי היום?', 'he'],
    ['Quels sont mes rendez-vous demain ?', 'fr'], ['What appointments do I have tomorrow?', 'en'], ['واش عندي شي موعد غدا؟', 'darija'], ['ما هي مواعيد الغد؟', 'ar']]) {
    det[want] = await ask(t); if (det[want] !== want) bad.push('auto ' + want + ' → ' + det[want]);
  }
  out.det = det;
  // لغة التطبيق ← لغة منير
  await p.evaluate(() => { localStorage.setItem('w777_agent_lang', 'fr'); window.dispatchEvent(new CustomEvent('w777-lang', { detail: 'pt-PT' })); }); await p.waitForTimeout(400);
  out.app = await p.evaluate(() => localStorage.getItem('w777_agent_lang'));
  if (out.app !== 'pt' || !/Olá/.test(await greet())) bad.push('app lang pt-PT → ' + out.app);
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
