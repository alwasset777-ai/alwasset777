// v366: «القريبين مني» (التشطيب، المقاولات، الجمعيات) ← كل حرفة كتحل لائحة داخل التطبيق (trades-data.js) بالهاتف والموقع والشبكات + الطريق فالخريطة
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, geolocation: { latitude: 33.5731, longitude: -7.5898 }, permissions: ['geolocation'] });
  const p = await ctx.newPage(); const errs = [], bad = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_nt_cc = 'MA'; localStorage.w777_nt_city = ''; });
  await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  const T = await p.evaluate(async () => { const s = document.createElement('script'); s.src = 'trades-data.js'; document.head.appendChild(s); await new Promise(r => s.onload = r); return window.W777_TRADES.T; });
  for (const [kind, route] of [['finishing', 'finishing'], ['contractor', 'contractors'], ['association', 'associations']]) {
    await p.goto(BASE + '#/'); await p.goto(BASE + `#/${route}/near`); await p.waitForTimeout(1500);
    const tiles = await p.$$eval('#nb-grid .nb-t', a => a.map(x => ({ h: x.getAttribute('href'), t: x.target, s: x.querySelector('small').textContent })));
    const withList = tiles.filter(t => t.h.includes('/near?t=')); if (!withList.length) { bad.push(kind + ' no list tiles ' + JSON.stringify(tiles.slice(0, 2))); continue; }
    if (tiles.some(t => !t.h.includes('/near?t=') && !t.h.startsWith('https://www.google.com/maps'))) bad.push(kind + ' bad href');
    const i = +withList[0].h.split('t=')[1], want = (T[kind][String(i)] || []).length;
    await p.click(`#nb-grid .nb-t[data-i="${i}"]`); await p.waitForTimeout(1500);
    const L = await p.evaluate(() => ({ grid: document.getElementById('nb-grid').hidden, n: document.querySelectorAll('#nb-list .tr-cell').length,
      tel: [...document.querySelectorAll('#nb-list .tr-cell')].every(c => /0[5-8]\u00a0\d\d/.test(c.querySelector('.ag-c-tel').textContent)),
      km: [...document.querySelectorAll('#nb-list .ag-c-km')].map(e => e.textContent).slice(0, 3), map: !!document.querySelector('#nb-list .ag-ib.map[href*="destination="]'),
      back: !!document.querySelector('#nb-list .tr-head a[href$="/near"]'), sw: document.documentElement.scrollWidth }));
    if (!L.grid || L.n !== want || !L.tel || !L.map || !L.back) bad.push(kind + ' list ' + JSON.stringify(L) + ' want ' + want);
    if (L.sw > 391) bad.push(kind + ' overflow ' + L.sw);
    if (kind === 'finishing') {
      // الموقع (الدار البيضاء) ← الأول هو الأقرب
      await p.click('#nb-gps'); await p.waitForTimeout(1200);
      const kms = await p.$$eval('#nb-list .ag-c-km', a => a.map(e => e.textContent));
      const v = kms.map(t => parseFloat(t.replace(',', '.')) * (/ م$/.test(t) ? .001 : 1)); if (!(v.length > 2 && v[0] <= v[1] && v[1] <= v[2])) bad.push('gps sort ' + kms.slice(0, 3));
      // البحث داخل اللائحة
      const n0 = await p.$$eval('#nb-list .tr-cell', a => a.length); const nm = await p.$eval('#nb-list .ag-c-name', e => e.textContent);
      await p.fill('#nb-f [name=q]', nm.split(' ')[0]); await p.waitForTimeout(500);
      const vis = await p.evaluate(() => getComputedStyle(document.getElementById('nb-grid')).display); if (vis !== 'none') bad.push('grid visible ' + vis);
      const n1 = await p.$$eval('#nb-list .tr-cell', a => a.length); if (!(n1 >= 1 && n1 < n0)) bad.push(`search ${n0}→${n1}`);
      await p.evaluate(() => { const l = document.getElementById('nb-list'); window.scrollTo(0, l.getBoundingClientRect().top + scrollY - 70); }); await p.waitForTimeout(400);
      await p.screenshot({ path: process.env.SHOT || '/tmp/claude-0/s/423365364717/scratchpad/v366b.png' });
      // «كل الحرف» ← الشبكة رجعات
      await p.click('#nb-list .tr-head a.chip'); await p.waitForTimeout(1200);
      if (await p.$eval('#nb-grid', e => e.hidden)) bad.push('back to grid');
    }
  }
  // بلاد أخرى ← الحرف كيحلّو الخريطة كيف قبل
  await p.evaluate(() => sessionStorage.removeItem('w777_nt_pos')); await ctx.clearPermissions();
  await p.goto(BASE + '#/'); await p.goto(BASE + '#/finishing/near'); await p.waitForTimeout(1500);
  await p.selectOption('#nb-f [name=cc]', 'FR'); await p.waitForTimeout(1800);
  const fr = await p.$$eval('#nb-grid .nb-t', a => a.map(x => x.getAttribute('href')));
  if (!fr.length || fr.some(h => h.includes('?t='))) bad.push('other country ' + fr[0]);
  console.log(JSON.stringify({ bad, errs: errs.slice(0, 5) })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
