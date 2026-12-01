// v272: 👋 وضع الزائر — بلا حساب ← التطبيق كيبان مباشرة بمعلومات خيالية + «اشترك مجاناً» و«دخول» باينين؛ شاشة الدخول كتبقى لروابط الدعوة والأجهزة اللي فيها حساب
// (فالتطوير localhost البوابة طافية ← ?gate=visit كيحاكي الموقع الحقيقي)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const ctx = async (tag, init) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
    p.on('pageerror', e => errs.push(tag + ': ' + e.message));
    await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    if (init) await p.addInitScript(init);
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|supabase\.co/, r => r.abort()); return { c, p }; };
  // 1) زائر جديد ← التطبيق (ماشي شاشة الدخول) + الشريط + خانة الرئيسية + المعلومات الخيالية
  {
    const { c, p } = await ctx('visit');
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('#demo-bar', { timeout: 10000 }).catch(() => bad.push('no visitor bar'));
    await p.waitForTimeout(1500);
    if (await p.$('.auth-card')) bad.push('auth wall shown to visitor');
    if (!(await p.evaluate(() => document.body.classList.contains('is-visitor')))) bad.push('no is-visitor');
    const bar = await p.$eval('#demo-bar', e => e.textContent).catch(() => '');
    if (!/اشترك مجاناً/.test(bar) || !/دخول/.test(bar)) bad.push('bar buttons ' + bar);
    if (!(await p.$('.visit-cta [data-join]'))) bad.push('home visitor card');
    const n = await p.evaluate(async () => (await window.W777_DB.all('properties')).length).catch(() => -1);
    if (!(n > 0)) bad.push('demo data not seeded ' + n);
    if (SHOT) await p.screenshot({ path: SHOT + '/visit-home.png' });
    for (const h of ['#/properties', '#/requests', '#/appointments', '#/learn', '#/game']) {
      await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(900);
      if (await p.$('.auth-card')) bad.push('auth wall on ' + h);
      if (!(await p.$('#demo-bar'))) bad.push('bar gone on ' + h);
    }
    // «اشترك» ← شاشة الدخول بعنوان الاشتراك
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(700);
    await p.click('#demo-bar [data-join]'); await p.waitForSelector('.auth-card', { timeout: 10000 }).catch(() => bad.push('join → no auth'));
    const h1 = await p.$eval('.auth-card h1', e => e.textContent).catch(() => '');
    if (!/اشترك/.test(h1) || !(await p.$('.join-note'))) bad.push('join title ' + h1);
    if (await p.$('#demo-bar')) bad.push('bar on auth screen');
    if (SHOT) { await p.waitForTimeout(1800); await p.screenshot({ path: SHOT + '/visit-join.png' }); }
    // «جرّب» ← رجوع للتطبيق، و«دخول» ← شاشة الدخول العادية
    await p.click('.auth-card [data-demo-in]'); await p.waitForSelector('#demo-bar', { timeout: 10000 }).catch(() => bad.push('try again → no app'));
    await p.waitForTimeout(800);
    await p.click('#demo-bar [data-demo-exit]:not([data-join])'); await p.waitForSelector('.auth-card', { timeout: 10000 }).catch(() => bad.push('login → no auth'));
    if (await p.$('.join-note')) bad.push('join note on plain login');
    await c.close();
  }
  // 2) رابط الدعوة ?gate=1 ← شاشة الدخول مباشرة
  {
    const { c, p } = await ctx('invite');
    await p.goto(BASE + '?gate=1&ref=WASSET'); await p.waitForSelector('.auth-card', { timeout: 10000 }).catch(() => bad.push('invite link → no auth'));
    if (await p.$('#demo-bar')) bad.push('demo bar on invite link'); await c.close();
  }
  // 3) جهاز سبق فيه الدخول ← شاشة الدخول (ماشي العرض)
  {
    const { c, p } = await ctx('known', () => { localStorage.w777_known = '1'; });
    await p.goto(BASE + '?gate=visit'); await p.waitForSelector('.auth-card', { timeout: 10000 }).catch(() => bad.push('known device → no auth'));
    if (await p.$('#demo-bar')) bad.push('demo bar on known device'); await c.close();
  }
  // 4) المشترك (داخل) ← بلا شريط الزائر
  {
    const { c, p } = await ctx('member'); await p.unroute(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|supabase\.co/); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1200);
    if (await p.$('#demo-bar') || await p.$('.visit-cta')) bad.push('visitor ui for member');
    if (!(await p.evaluate(() => localStorage.w777_known === '1'))) bad.push('w777_known not set after login'); await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
