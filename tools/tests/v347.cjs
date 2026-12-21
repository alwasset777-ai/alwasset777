// v347: التطبيق للوكالات والوسطاء و«آخر» — الموثقون/التشطيب/المقاولات/الجمعيات = اللوائح + «طلب خدمة»، المستثمرون مخبّيين، التسجيل 3 فئات، وتذكير 2000 مشترك للمدير
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  const block = async p => { await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await p.context().route(/www\.google\.com\/maps/, r => r.fulfill({ body: 'ok', contentType: 'text/html' })); };
  // 1) الزائر: كل فئة مقفولة = لائحة وحدة بلا «المنتجات والخدمات»، و«طلب خدمة» كاين
  {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('visit: ' + e.message));
    await p.addInitScript(init); await block(p);
    for (const [r, sel] of [['finishing', '.nb-t'], ['contractors', '.nb-t'], ['associations', '.nb-t'], ['notaries', '#nt-list']]) {
      await p.goto(BASE + '#/' + r); await p.waitForSelector(sel, { timeout: 20000 }); await p.waitForTimeout(400);
      const tabs = await p.$$eval('.chips .chip', a => a.map(x => x.textContent.trim()).filter(t => /📍|🛍|📇|🔑|📥|📤|🏘️ المشاريع/.test(t)));
      out[r] = tabs;
      if (tabs.length !== 1 || !/📍/.test(tabs[0])) bad.push(r + ' tabs ' + tabs);
      if (await p.$(`a[href="#/${r}/svc"]`)) bad.push(r + ' svc link');
      if (!await p.$('a[href^="#/ask"]')) bad.push(r + ' no ask link');
      // الرابط القديم ديال «المنتجات والخدمات» ← اللائحة
      await p.goto(BASE + '#/' + r + '/svc'); await p.waitForSelector(sel, { timeout: 20000 }).catch(() => bad.push(r + ' svc not redirected'));
    }
    await p.goto(BASE + '#/investors'); await p.waitForTimeout(1500);
    if (/investors/.test(p.url())) bad.push('investors still open ' + p.url());
    if (await p.$('.sidenav a[href="#/investors"]')) bad.push('investors in sidebar');
    // صفحة join.html: 3 فئات
    await p.goto(BASE + 'join.html'); await p.waitForSelector('#jt [data-k]');
    out.join = await p.$$eval('#jt [data-k]', a => a.map(x => x.dataset.k));
    if (out.join.join() !== 'agency,broker,member') bad.push('join kinds ' + out.join);
    await ctx.close();
  }
  // 2) المدير: «مجموعة الوسيط» بلا المستثمرين، «إضافة مشترك» 3 فئات، والتذكير ملي يفوتو 2000
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('admin: ' + e.message));
    await p.addInitScript(init); await block(p); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    await p.click('.hrow[data-hr=net] .hr-head').catch(() => bad.push('net head'));
    await p.waitForTimeout(700);
    out.net = await p.$$eval('.modal a[href^="#/"]', a => a.map(x => x.getAttribute('href')));
    if (out.net.some(h => /investors/.test(h))) bad.push('investors in net ' + out.net);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.evaluate(() => { location.hash = '#/agencies/manage?add=1'; }); await p.waitForSelector('.am-kinds', { timeout: 15000 }).catch(() => bad.push('add modal'));
    out.add = await p.$$eval('.am-kinds a', a => a.map(x => x.getAttribute('href').split('/')[1]));
    if (out.add.join() !== 'agencies,brokers,members') bad.push('add kinds ' + out.add);
    // الإدارة ديال فئة مقفولة باقية للمدير
    await p.evaluate(() => { location.hash = '#/notaries/manage'; }); await p.waitForTimeout(2500);
    if (!/الإدارة/.test(await p.$eval('.chips .chip.on', x => x.textContent).catch(() => ''))) bad.push('admin manage notaries');
    // التذكير: أقل من 2000 ← والو
    await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    if (await p.$('#home-goal .goal-card')) bad.push('goal shown early');
    await ctx.close();
  }
  {
    const ctx = await b.newContext({ viewport: { width: 1200, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push('goal: ' + e.message));
    await p.addInitScript(init); await block(p); await F.install(p);
    const many = Array.from({ length: 2001 }, (_, i) => ({ uid: 'u' + i, code: 'A' + i, name: 'وكالة ' + i, phone: '06' + String(10000000 + i), active: true, kind: 'agency', terms_at: '2026-12-01T00:00:00Z' }));
    await p.route(/\/rest\/v1\/w777_agencies\?select=uid/, r => { const m = /(\d+)-(\d+)/.exec(r.request().headers().range || '0-999'), a = +m[1], z = Math.min(+m[2], many.length - 1);
      r.fulfill({ json: many.slice(a, z + 1), headers: { 'content-range': `${a}-${z}/${many.length}`, 'access-control-expose-headers': 'Content-Range' } }); });
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2500);
    if (!await p.$('#home-goal .goal-card')) { await p.evaluate(() => window.W777_GOAL && window.W777_GOAL()); }
    await p.waitForSelector('#home-goal .goal-card', { timeout: 10000 }).catch(async () => bad.push('goal not shown ' + await p.evaluate(() => JSON.stringify({ g: !!window.W777_GOAL, slot: !!document.getElementById('home-goal') }))));
    out.goal = (await p.textContent('#home-goal').catch(() => '')).slice(0, 60);
    if (SHOT) await p.screenshot({ path: SHOT + '/v347-goal.png' });
    await p.click('#goal-ok').catch(() => {}); await p.waitForTimeout(300);
    if (await p.$('#home-goal .goal-card')) bad.push('goal not dismissed');
    await ctx.close();
  }
  console.log(JSON.stringify({ out, bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
