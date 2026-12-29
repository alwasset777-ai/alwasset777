// v367: منير كيعطي أقرب الحرفيين («بغيت نجار فمكناس») من لائحة trades-data.js — فالجهاز، بلا ذكاء
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const c = await b.newContext({ viewport: { width: 1200, height: 860 }, serviceWorkers: 'block' }); const p = await c.newPage();
  const bad = [], errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_lang_auto = '1'; localStorage.w777_ag_lang = 'darija'; });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const chat = [];
  await p.route(/functions\/v1\/w777-agent/, async r => { const j = JSON.parse(r.request().postData() || '{}'); if (j.messages) { chat.push(1); return r.fulfill({ json: { content: [{ type: 'text', text: 'جواب الذكاء' }], stop_reason: 'end_turn' } }); } return r.fulfill({ json: { ok: true } }); });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.goto(BASE + '#/'); await p.waitForTimeout(1200);
  await p.evaluate(() => window.W777_TEST.vlib());
  const R = await p.evaluate(() => { const T = window.W777_TEST.vlRoute; return Object.fromEntries([
    'بغيت نجار فمكناس', 'فين نلقى شي بلومبي قريب', 'خاصني صباغ فالرباط', 'بغيت مقاول باش نبني دار', 'محتاج مهندس معماري', 'je cherche un plombier à Fès',
    'كاين شي سانديك فكازا؟', 'بغيت شقة فيها ديكور', 'شنو هو الباركي', 'بغيت الألومنيوم الأقرب ليا'].map(t => [t, T(t)])); });
  const want = { 'بغيت نجار فمكناس': ['finishing', 1], 'فين نلقى شي بلومبي قريب': ['finishing', 5], 'خاصني صباغ فالرباط': ['finishing', 2], 'بغيت مقاول باش نبني دار': ['contractor', 1], 'محتاج مهندس معماري': ['contractor', 4],
    'je cherche un plombier à Fès': ['finishing', 5], 'كاين شي سانديك فكازا؟': ['association', 2], 'بغيت الألومنيوم الأقرب ليا': ['finishing', 0] };
  for (const [t, w] of Object.entries(want)) { const r = R[t]; if (!r || r.type !== 'trades' || r.kind !== w[0] || r.i !== w[1]) bad.push(`route ${t} → ${JSON.stringify(r)}`); }
  if (R['بغيت شقة فيها ديكور'] && R['بغيت شقة فيها ديكور'].type === 'trades') bad.push('props stolen');
  if (R['شنو هو الباركي'] && R['شنو هو الباركي'].type === 'trades') bad.push('no intent stolen');
  // فالمحادثة: البطاقة بـ3 فمكناس، بلا الذكاء
  await p.click('#agent-fab').catch(() => {}); await p.waitForTimeout(800);
  if (!(await p.isVisible('#ag-text')) && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); }
  await p.fill('#ag-text', 'بغيت نجار فمكناس'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(2500);
  const card = await p.evaluate(() => { const c = [...document.querySelectorAll('.vl-props')].pop(); return c && { n: c.querySelectorAll('.tr-ag').length, head: c.querySelector('b').textContent,
    cities: [...c.querySelectorAll('.tr-ag small')].map(s => s.textContent), tel: c.querySelectorAll('.tr-ag a[href^="tel:"]').length, map: c.querySelectorAll('.tr-ag a[href*="destination="]').length, more: (c.querySelector('.ag-more') || {}).getAttribute && c.querySelector('.ag-more').getAttribute('href') }; });
  if (!card || card.n !== 3 || card.tel !== 3 || card.map !== 3 || card.more !== '#/finishing/near?t=1' || !/مكناس/.test(card.head)) bad.push('card ' + JSON.stringify(card));
  if (card && !/مكناس/.test(card.cities[0])) bad.push('nearest not in Meknes ' + card.cities[0]);
  if (chat.length) bad.push('AI called ' + chat.length);
  await p.screenshot({ path: process.env.SHOT || '/tmp/claude-0/s/423365364717/scratchpad/v367.png' });
  await p.click('.vl-props .ag-more'); await p.waitForTimeout(1500);
  const h = await p.evaluate(() => location.hash), n = await p.$$eval('#nb-list .tr-cell', a => a.length).catch(() => 0);
  if (h !== '#/finishing/near?t=1' || !n) bad.push(`more → ${h} ${n}`);
  console.log(JSON.stringify({ bad, errs: errs.slice(0, 5), card })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
