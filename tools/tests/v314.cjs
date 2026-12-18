// v314: منير — تبديل اللغة فالحين (محادثة جديدة باللغة الجديدة)، العربية ← الفصحى، الدارجة كتتعرف، التحية باسم منير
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
    if (j.messages) { sent.push({ lang: j.lang, n: j.messages.length }); return r.fulfill({ json: { content: [{ type: 'text', text: 'جواب' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const ask = async t => { await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(900); };
  const greet = () => p.evaluate(() => (document.querySelector('#ag-body .ag-msg, #ag-body') || {}).innerText || '');
  await p.click('#agent-fab'); await p.waitForTimeout(700);
  // «تلقائي»: دارجة ← فصحى (محادثة جديدة)
  await ask('واش كاين شي شقة زوينة فحمرية؟');
  await ask('ما هي أفضل الشقق المتاحة الآن؟');
  out.auto = sent.slice(-2);
  if (sent[0] && sent[0].lang !== 'darija') bad.push('darija not detected ' + JSON.stringify(sent[0]));
  if (!(sent[1] && sent[1].lang === 'ar' && sent[1].n === 1)) bad.push('switch to fusha kept old history ' + JSON.stringify(sent[1]));
  // التبديل من القائمة ← الفرنسية فالحين: التحية بالفرنسية واسم منير، والرسالة الجاية بلا التاريخ القديم
  await p.selectOption('#ag-lang', 'fr'); await p.waitForTimeout(700);
  out.frGreet = (await greet()).slice(0, 120);
  if (!/Mounir/.test(out.frGreet)) bad.push('fr greeting without Mounir: ' + out.frGreet);
  await ask('Bonjour, combien de biens disponibles ?');
  const last = sent[sent.length - 1]; out.fr = last;
  if (!(last.lang === 'fr' && last.n === 1)) bad.push('fr switch not clean ' + JSON.stringify(last));
  // لغة التطبيق ← العربية: منير ← الفصحى (ماشي الدارجة)
  await p.evaluate(() => { localStorage.setItem('w777_agent_lang', 'fr'); window.dispatchEvent(new CustomEvent('w777-lang', { detail: 'ar' })); });
  await p.waitForTimeout(500);
  out.afterAppAr = await p.evaluate(() => localStorage.getItem('w777_agent_lang'));
  if (out.afterAppAr !== 'ar') bad.push('app lang ar → agent ' + out.afterAppAr);
  out.arGreet = (await greet()).slice(0, 140);
  if (!/منير/.test(out.arGreet)) bad.push('ar greeting without منير');
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
