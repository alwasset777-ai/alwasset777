// v366: مربعات «📅 أسبوعك» ولاو روابط ← الصفحة ديال كل وحدة (بحال العدادات)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage({ viewport: { width: 1200, height: 900 } });
  const errs = [], bad = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.route(/\/rest\/v1\/rpc\/w777_week_stats/, r => r.fulfill({ json: { signups: 12, shares: 34, visits: 56, joins: 7 } }));
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.evaluate(async () => { const now = new Date().toISOString(); const D = window.W777_DB;
    await D.saveRec('properties', { id: 'wk1', ref: 'W777-9101', createdAt: now, updatedAt: now, status: 'available', type: 'apartment', transaction: 'sale', city: 'فاس', priceMin: 500000, media: [] });
    await D.saveRec('properties', { id: 'wk2', ref: 'W777-9102', createdAt: now, updatedAt: now, status: 'sold', type: 'villa', transaction: 'sale', city: 'مكناس', priceMin: 2500000, media: [] });
    if (window.W777_TEST) await window.W777_TEST.loadAll(); });
  const home = async () => { await p.goto(BASE + '#/game'); await p.goto(BASE + '#/'); await p.waitForTimeout(1800); };
  const go = async (k, want, chk) => { await home(); const a = await p.$(`#home-week a[data-wk="${k}"]`); if (!a) { bad.push('no link ' + k); return; }
    await a.click(); await p.waitForTimeout(1400); const h = await p.evaluate(() => location.hash); if (!h.startsWith(want)) bad.push(`${k} → ${h}`); if (chk) { const r = await chk(); if (r) bad.push(k + ' ' + r); } };
  await home();
  const n = await p.$$eval('#home-week a.wk-it', a => a.length); if (n !== 8) bad.push('links ' + n);
  await go('np', '#/properties', async () => { const t = await p.$$eval('.prop-card, .pcard, [data-pid]', a => a.map(x => x.textContent).join('|')); return /W777-9101/.test(t) ? '' : 'newest missing'; });
  await go('deal', '#/properties', async () => { const t = await p.evaluate(() => document.querySelector('#plist') ? document.querySelector('#plist').textContent : ''); return /W777-9102/.test(t) && !/W777-9101/.test(t) ? '' : 'deal filter ' + t.slice(0, 80); });
  await go('nr', '#/requests'); await go('ap', '#/appointments?f=all'); await go('su', '#/agencies/manage');
  await go('sh', '#/agencies/manage', async () => { await p.waitForTimeout(2500); const y = await p.evaluate(() => { const b = document.getElementById('share-stats'); return b ? Math.round(b.getBoundingClientRect().top) : null; }); return y !== null && (y < 450 || await p.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 4)) ? "" : "not scrolled " + y + " sy=" + await p.evaluate(() => scrollY + "/" + document.documentElement.scrollHeight); });
  // التيليفون: السطر باقي كيتسحب والضغطة كتخدم
  await p.setViewportSize({ width: 390, height: 844 }); await go('nr', '#/requests');
  console.log(JSON.stringify({ bad, errs: errs.slice(0, 5) })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
