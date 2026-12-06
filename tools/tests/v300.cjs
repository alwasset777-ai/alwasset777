// v300: صورة «إضافة طلب» الجديدة (ورقة + سهم «تقديم») كتبان فشريط «➕ إضافة»
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(2200);
  await p.click('.hs-circ [data-hm=add]'); await p.waitForTimeout(900);
  const im = await p.evaluate(() => { const a = [...document.querySelectorAll('.add-drop .ad-c, .add-drop a')].find(x => /إضافة طلب/.test(x.textContent || '')); const i = a && a.querySelector('img'); return i ? { src: i.getAttribute('src'), w: i.naturalWidth, ok: i.complete } : null; });
  if (!im || !/add-request\.webp/.test(im.src) || im.w !== 256) bad.push('add-request ' + JSON.stringify(im));
  // الصورة الجديدة: الوسط فاتح (الورقة) والزاوية شفافة، ماشي الزرقة القديمة
  const px = await p.evaluate(async () => { const i = new Image(); i.src = 'icons/hub/add-request.webp?v=14&t=' + Date.now(); await i.decode(); const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data); return { corner: d(3, 3), paper: d(100, 60), blue: d(60, 60) }; });
  if (px.corner[3] !== 0 || px.paper[0] < 230 || Math.abs(px.blue[2] - px.blue[0]) > 40) bad.push('pixels ' + JSON.stringify(px));
  if (SHOT) await p.screenshot({ path: SHOT + '/v300.png' });
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
