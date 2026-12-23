// v360: الأفكار 6، 7، 8، 9، 11، 12
// (6) «زبون نسيتيه»: طلب مفتوح عمرو 10 أيام ← البطاقة + واتساب برسالة + «✓ تواصلت» ← كتختفي
// (7) «عقار الأسبوع»: العقار اللي فيه صور ← البطاقة + الملصق + ✕ ← كتختفي (حتى من بعد التحديث)
// (8) «📤 شارك» فـ«أسبوعك» ← رسالة الحصيلة
// (9) المدير: وكالة من «كل الوكالات» تسجّلات (نفس الرقم) ← البطاقة ← «✓ شفتهم» ← كتختفي
// (11) 40 يوم بلا نسخة احتياطية ← التذكير ← «من بعد» ← كيختفي
// (12) «🩺 صحة التطبيق»: الفتح تعطّل 4 مرات ← «🔴 إنذار السرعة»
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const bad = [], out = {}, errs = [];
  F.agencies.push({ uid: '00000000-0000-4000-8000-00000000a999', code: 'V999', name: 'وكالة دارنا (اختبار)', kind: 'agency', city: 'آسفي', country: 'المغرب', active: true, phone: '0669108689', terms_at: new Date(Date.now() - 2 * 864e5).toISOString(), created_at: new Date().toISOString(), services: [] });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; window.__open = []; window.open = (u) => { window.__open.push(String(u)); return null; }; });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.route(/rpc\/w777_errors_recent/, r => r.fulfill({ json: [{ kind: 'boot', place: 'boot-timeout @route', msg: 'timeout', n: 4, ua: 'iPhone', ver: 'v359', last_at: new Date().toISOString() }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(async () => {
    sessionStorage.w777_gate = '1'; localStorage.w777_bk_first = new Date(Date.now() - 40 * 864e5).toISOString();
    const DB = window.W777_DB, old = new Date(Date.now() - 10 * 864e5).toISOString(), now = new Date().toISOString();
    await DB.saveRec('requests', { id: 'rq-old', ref: 'DM-0901', status: 'new', transaction: 'rent', city: 'مكناس', client: { name: 'سعيد الإدريسي', phone: '0611223344' }, types: ['apartment'], createdAt: old, updatedAt: old, contactedAt: old });
    await DB.saveRec('properties', { id: 'pw1', ref: 'W777-0951', type: 'villa', transaction: 'sale', status: 'available', city: 'مكناس', district: 'المنزه', priceMin: 3500000, media: [{ id: 'm1', kind: 'photo' }, { id: 'm2', kind: 'photo' }, { id: 'm3', kind: 'photo' }], createdAt: now, updatedAt: now, title: 'فيلا زوينة' });
    location.hash = '#/';
  });
  await p.reload(); await p.waitForTimeout(3500);
  // (6)
  out.fg = await p.evaluate(() => { const c = document.querySelector('#home-forgot .fg-card'); return c ? { t: c.textContent.replace(/\s+/g, ' ').slice(0, 120), wa: (c.querySelector('a.wa') || {}).href || '' } : null; });
  if (!out.fg || !/سعيد/.test(out.fg.t)) bad.push('forgot card missing ' + JSON.stringify(out.fg));
  else if (!/wa\.me\/212611223344\?text=/.test(out.fg.wa) || !decodeURIComponent(out.fg.wa).includes('سعيد')) bad.push('forgot wa link ' + out.fg.wa);
  await p.click('#home-forgot button[data-fg]').catch(() => bad.push('no ✓ button')); await p.waitForTimeout(900);
  out.fgAfter = await p.evaluate(() => !!document.querySelector('#home-forgot .fg-card')); if (out.fgAfter) bad.push('forgot card stays after ✓');
  // (7)
  out.wkp = await p.evaluate(() => { const c = document.querySelector('#home-wkp .wkp-card'); return c ? c.textContent.replace(/\s+/g, ' ').slice(0, 100) : ''; });
  if (!/فيلا زوينة/.test(out.wkp)) bad.push('week property ' + out.wkp);
  await p.click('#wkp-poster').catch(() => bad.push('no poster btn')); await p.waitForTimeout(1500);
  out.poster = await p.evaluate(() => !!document.querySelector('.modal-bg')); if (!out.poster) bad.push('poster modal not opened');
  await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(x => x.remove())); await p.waitForTimeout(300);
  await p.click('#wkp-x'); await p.reload(); await p.waitForTimeout(3000);
  out.wkpHidden = await p.evaluate(() => !document.querySelector('#home-wkp .wkp-card')); if (!out.wkpHidden) bad.push('week property not dismissed');
  // (8)
  await p.click('#wk-share').catch(() => bad.push('no week share btn')); await p.waitForTimeout(500);
  out.share = await p.evaluate(() => decodeURIComponent(window.__open.find(u => /wa\.me/.test(u)) || ''));
  if (!/حصيلة الأسبوع/.test(out.share) || !/طلبات جداد: \d/.test(out.share)) bad.push('week share text ' + out.share.slice(0, 80));
  // (9)
  out.joined = await p.evaluate(() => { const c = document.querySelector('#home-joined .fg-card'); return c ? c.textContent.replace(/\s+/g, ' ').slice(0, 120) : ''; });
  if (!/دارنا/.test(out.joined)) bad.push('joined card ' + out.joined);
  await p.click('#jn-ok').catch(() => {}); await p.reload(); await p.waitForTimeout(3500);
  if (await p.evaluate(() => !!document.querySelector('#home-joined .fg-card'))) bad.push('joined card stays');
  // (11)
  out.bk = await p.evaluate(() => (document.querySelector('#home-bk') || {}).textContent || ''); if (!/نسخة احتياطية/.test(out.bk)) bad.push('backup reminder ' + out.bk.slice(0, 60));
  await p.click('#bk-later').catch(() => {}); await p.reload(); await p.waitForTimeout(3000);
  if (/نسخة احتياطية/.test(await p.evaluate(() => (document.querySelector('#home-bk') || {}).textContent || ''))) bad.push('backup reminder not snoozed');
  // (12)
  await p.evaluate(() => { location.hash = '#/agencies/manage'; }); await p.waitForTimeout(4000);
  out.alarm = await p.evaluate(() => (document.querySelector('.ah-alarm') || {}).textContent || ''); if (!/إنذار السرعة/.test(out.alarm)) bad.push('speed alarm missing');
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1500);
  await p.screenshot({ path: process.env.SHOT || '/tmp/v360.png', fullPage: false });
  if (errs.length) bad.push('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(JSON.stringify(out, null, 1));
  console.log(bad.length ? 'FAIL\n- ' + bad.join('\n- ') : 'PASS');
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
