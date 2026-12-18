// v284: 👨‍🏫 «الفصحى المشكولة» — الاختيار فالإعدادات (الأكاديمية افتراضياً / فكل مكان / بدون)، والطلب ديال منير كيصيفط tashkeel غير فالحالات الصحيحة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const sent = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_fusha = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
  await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (bd.ping || bd.tts !== undefined) return r.fulfill({ json: { ok: true } });
    if (typeof bd.tashkeel_text === 'string') return r.fulfill({ json: { ok: true, text: bd.tashkeel_text } }); // v317: المشكِّل
    sent.push(bd); r.fulfill({ json: { content: [{ type: 'text', text: 'يُوجَدُ عَقَارَانِ.' }], stop_reason: 'end_turn' } }); });
  await p.goto(BASE); await F.login(p, BASE);
  // 1) الإعدادات: 3 اختيارات، الافتراضي «في الأكاديمية»
  let found = false;
  for (const s of ['app', 'office', 'data', 'security']) { await p.goto(BASE + '#/settings?s=' + s); await p.waitForTimeout(1200); await p.evaluate(() => { const d = document.getElementById('ag-adv'); if (d) d.open = true; }); if (await p.isVisible('#ag-tash-set').catch(() => false)) { found = true; break; } }
  // v328 (R10 «نلغيوه»): الاختيار تحيد من الإعدادات — القيمة المحفوظة (localStorage w777_tashkeel) باقية خدامة
  if (found) bad.push('tashkeel setting should be removed (v328)');
  else if (false) {
    if (await p.$$eval('#ag-tash-set [data-tash]', a => a.length) !== 3) bad.push('3 chips');
    if (!(await p.$('#ag-tash-set [data-tash="learn"].on'))) bad.push('default learn');
  }
  const ask = async (hash, q) => {
    await p.goto(BASE + hash); await p.waitForTimeout(1200); await p.click('#agent-fab'); await p.waitForTimeout(700);
    const n = sent.length; await p.fill('#ag-text', q); await p.evaluate(() => document.getElementById('ag-form').requestSubmit());
    for (let i = 0; i < 25 && sent.length === n; i++) await p.waitForTimeout(200);
    await p.evaluate(() => document.getElementById('ag-close') && document.getElementById('ag-close').click()); await p.waitForTimeout(300);
    return (sent[sent.length - 1] || {}).tashkeel;
  };
  // 2) الافتراضي: الأكاديمية ← true، العقارات ← false
  if (await ask('#/learn', 'ما هو الرسم العقاري؟') !== true) bad.push('learn not tashkeel');
  if (await ask('#/properties', 'كم عقارًا عندي؟') !== false) bad.push('props should be false');
  // 3) «في كل مكان» ← true فالعقارات
  if (found) { await p.goto(BASE + '#/settings?s=app'); await p.waitForTimeout(300); for (const s of ['app', 'office', 'data', 'security']) { await p.goto(BASE + '#/settings?s=' + s); await p.waitForTimeout(900); await p.evaluate(() => { const d = document.getElementById('ag-adv'); if (d) d.open = true; }); if (await p.isVisible('#ag-tash-set').catch(() => false)) break; }
    await p.click('#ag-tash-set [data-tash="all"]'); await p.waitForTimeout(300);
    if (await p.evaluate(() => localStorage.w777_tashkeel) !== 'all') bad.push('all not saved'); }
  if (!found) await p.evaluate(() => { localStorage.w777_tashkeel = 'all'; });
  if (await ask('#/properties', 'كم عقارًا عندي؟') !== true) bad.push('all: props not tashkeel');
  // 4) «بدون» ← false حتى فالأكاديمية
  await p.evaluate(() => { localStorage.w777_tashkeel = 'off'; });
  if (await ask('#/learn', 'ما هو الرسم العقاري؟') !== false) bad.push('off: learn still tashkeel');
  // 5) الدارجة ← ديما false
  await p.evaluate(() => { localStorage.w777_tashkeel = 'all'; localStorage.w777_agent_lang = 'darija'; });
  if (await ask('#/properties', 'شحال من عقار؟') !== false) bad.push('darija tashkeel');
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
