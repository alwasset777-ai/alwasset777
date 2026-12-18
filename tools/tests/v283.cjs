// v283: 🗣️ صمّام الفصحى ديال منير — الكلمات المغربية اللي كتطيح من الذكاء («للزبناء»، «واش»، «دابا»…) كتتبدل فالعرض والصوت،
// الأزرار السريعة والرسائل ديالها بالفصحى، والدارجة كتبقى كيف هي ملي يختارها المستعمل
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const REPLY = 'يوجد حاليًا في مكتبكم 126 عقارًا متاحًا، و5 طلبات مفتوحة للزبناء. واش نفتح لك صفحة الطلبات دابا؟ رقم التيليفون محفوظ.';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const sent = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_fusha = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (bd.ping || bd.tts !== undefined) return r.fulfill({ json: { ok: true } });
    sent.push(bd); r.fulfill({ json: { content: [{ type: 'text', text: REPLY }], stop_reason: 'end_turn' } }); });
  await p.goto(BASE); await F.login(p, BASE);
  // 1) الدالة
  const fx = await p.evaluate(t => window.W777_TEST.fushaFix(t), REPLY);
  if (/زبناء|واش|دابا|التيليفون/.test(fx) || !/للزبائن/.test(fx) || !/هل نفتح/.test(fx) || !/الآن/.test(fx) || !/الهاتف/.test(fx) || !/126 عقارًا متاحًا، و5 طلبات/.test(fx)) bad.push('fix ' + fx);
  const keep = await p.evaluate(() => window.W777_TEST.fushaFix('الواشنطن كيفاشي شحالات المزيانين — الخاصية'));
  if (keep !== 'الواشنطن كيفاشي شحالات المزيانين — الخاصية') bad.push('changed inside words ' + keep);
  // 2) منير بالفصحى: الأزرار + الجواب مصحّح + الطلب السريع بالفصحى
  await p.goto(BASE + '#/notaries'); await p.waitForTimeout(1200); await p.click('#agent-fab'); await p.waitForTimeout(800);
  const q = await p.$$eval('#ag-quick button', a => a.map(x => x.textContent.trim()).join('|'));
  if (!/سجِّل عقارًا/.test(q) || !/سجِّل طلبًا/.test(q) || !/سجِّل موعدًا/.test(q) || /بالكلام/.test(q)) bad.push('quick ' + q);
  await p.fill('#ag-text', 'ما هي إحصائيات المكتب؟'); await p.evaluate(() => document.getElementById('ag-form').requestSubmit());
  await p.waitForFunction(() => /مكتبكم/.test(document.getElementById('ag-body').textContent), null, { timeout: 8000 }).catch(() => bad.push('no reply'));
  const shown = await p.$$eval('#ag-body .ag-msg.bot', a => a[a.length - 1].textContent);
  if (/زبناء|واش|دابا|التيليفون/.test(shown) || !/للزبائن/.test(shown)) bad.push('shown ' + shown);
  await p.click('#ag-quick [data-q="req"]'); await p.waitForTimeout(1200);
  const last = (sent[sent.length - 1] || {}).messages || []; const um = last.filter(m => m.role === 'user').pop();
  const ut = typeof (um || {}).content === 'string' ? um.content : JSON.stringify((um || {}).content);
  if (!/أريد تسجيل طلب عميل جديد/.test(ut) || /بغيت|سولني/.test(ut)) bad.push('quick msg ' + String(ut).slice(0, 120));
  // 3) الدارجة كتبقى ملي يختارها
  await p.selectOption('#ag-lang', 'darija'); await p.waitForTimeout(800);
  const qd = await p.$$eval('#ag-quick button', a => a.map(x => x.textContent.trim()).join('|')); if (!/سجّل عقار/.test(qd)) bad.push('darija quick ' + qd);
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
