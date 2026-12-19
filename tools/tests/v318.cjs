// v318: «بنك المعلومات» ديال منير — العقارات الأخرى، الطلبات المفتوحة والمواعيد (14 يوم) كيمشيو مع كل سؤال؛ بلا هواتف/ملاحظات/مالك، والزبون بالاسم الأول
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
  await p.evaluate(async () => {
    const d = n => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10), now = new Date().toISOString();
    await window.W777_DB.put('properties', { id: 'p-s318', createdAt: now, ref: 'W777-S318', type: 'villa', transaction: 'sale', status: 'sold', city: 'مكناس', district: 'المنزه', priceMax: 3200000, owner: { name: 'SECRET-OWNER', phone: '0611111111' }, notes: 'SECRET-NOTE' });
    await window.W777_DB.put('requests', { id: 'r-318', createdAt: now, ref: 'DM-318', status: 'new', client: { name: 'يوسف العلوي', phone: '0622222222' }, types: ['apartment'], transaction: 'sale', city: 'مكناس', districts: ['مرجان'], budgetMax: 700000, notes: 'SECRET-RNOTE', followUp: d(1) });
    await window.W777_DB.put('appointments', { id: 'a-318', createdAt: now, date: d(1), time: '10:30', type: 'visit', status: 'planned', place: 'مرجان', client: { name: 'نادية بنعلي', phone: '0633333333' }, propId: 'p-s318', notes: 'SECRET-ANOTE' });
    await window.W777_TEST.loadAll();
  }).catch(e => errs.push('seed ' + e.message));
  await p.click('#agent-fab'); await p.waitForTimeout(700);
  await p.fill('#ag-text', 'ما هي مواعيد الغد؟'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(1200);
  const bk = body && body.ctx && body.ctx.book;
  out.book = bk && { others: bk.others.total, reqs: bk.reqs.total, appts: bk.appts.total };
  if (!bk) bad.push('no book');
  else {
    const o = bk.others.list.find(x => x[0] === 'W777-S318'); if (!o || !/مباع|بيع/.test(o[3]) || o[6] !== 3200000) bad.push('sold property row ' + JSON.stringify(o));
    const r = bk.reqs.list.find(x => x[0] === 'DM-318'); if (!r || r[1] !== 'يوسف' || r[5] !== 'مرجان' || r[7] !== 700000) bad.push('request row ' + JSON.stringify(r));
    const a = bk.appts.list.find(x => x[1] === '10:30'); if (!a || a[4] !== 'نادية' || a[5] !== 'W777-S318' || /🏠/.test(a[2])) bad.push('appt row ' + JSON.stringify(a));
  }
  const raw = JSON.stringify(body || {});
  if (/SECRET|0611111111|0622222222|0633333333|العلوي|بنعلي/.test(raw)) bad.push('private data leaked: ' + (raw.match(/SECRET[-A-Z]*|06\d{8}|العلوي|بنعلي/) || [])[0]);
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
