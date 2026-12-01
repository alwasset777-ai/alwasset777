// v273: الخانات اللي كتتعمّر من بعد الانتظار (التحقق بخطوتين، الموظفين، الشركاء، 🩺 الفحص) ما كيطيحوش خطأ ملي المستعمل كيبدل الصفحة وسط التحميل
// (السجلات: «null is not an object ($('#mfa-on')…)» فالآيفون ملي كيتنقل بزربة بين الإعدادات والفحص)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const errs = [], logged = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/rpc\/w777_my_status/, r => r.fulfill({ json: { ok: true, admin: true, member: true } }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.route(/rpc\/w777_log_error/, r => { logged.push(JSON.parse(r.request().postData() || '{}').p_msg); r.fulfill({ status: 204, body: '' }); });
  // كل طلب للسحابة بطيء (1.2 ث) ← الخانات كتسالي من بعد ما المستعمل خرج
  let slow = false;
  await p.route(/\/(rest|auth|functions)\/v1\//, async r => { if (slow) await new Promise(f => setTimeout(f, 1200)); return r.fallback(); });
  slow = true;
  for (const h of ['#/settings?s=security', '#/settings?s=office', '#/settings?s=data', '#/settings?s=app', '#/check']) {
    await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(250);
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(250);
  }
  await p.waitForTimeout(4000);
  const bad = errs.filter(m => /null is not an object|Cannot set properties of null|Cannot read properties of null/.test(m)).concat(logged.filter(m => /null/.test(m || '')));
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
