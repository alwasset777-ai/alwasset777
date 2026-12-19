// v315: منير كيصيفط لائحة العقارات المتاحة (سطور قصيرة) مع كل سؤال — بلا معلومات المالك/الهاتف/الملاحظات
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  let body = null;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.messages) { body = j; return r.fulfill({ json: { content: [{ type: 'text', text: 'جواب' }], stop_reason: 'end_turn' } }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  // عقار متاح فيه معلومات المالك ← ما خاصهاش تمشي
  await p.evaluate(async () => {
    await window.W777_DB.put('properties', { id: 'p-t315', createdAt: new Date().toISOString(), ref: 'W777-T315', type: 'apartment', transaction: 'sale', status: 'available', city: 'مكناس', district: 'حمرية', priceMax: 850000, areaTotal: 92, specs: { bedrooms: 2 },
      owner: { name: 'SECRET-OWNER', phone: '0600000000' }, notes: 'SECRET-NOTE' });
    await window.W777_TEST.loadAll();
  }).catch(e => errs.push('saveProp ' + e.message));
  await p.click('#agent-fab'); await p.waitForTimeout(700);
  await p.fill('#ag-text', 'شنو عندكم من شقق فحمرية؟'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(1200);
  const av = body && body.ctx && body.ctx.avail; out.total = av && av.total; out.rows = av && av.list.length; out.row = av && av.list.find(x => x[0] === 'W777-T315');
  if (!av || !Array.isArray(av.list) || !av.list.length) bad.push('no avail list');
  if (!out.row) bad.push('new property not in list');
  else if (out.row[5] !== 850000 || out.row[4] !== 'حمرية') bad.push('row fields ' + JSON.stringify(out.row));
  const raw = JSON.stringify(body || {});
  if (/SECRET-OWNER|0600000000|SECRET-NOTE/.test(raw)) bad.push('private data leaked to agent');
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
