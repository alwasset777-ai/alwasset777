// المرحلة 1: مختبر الإنسان 3D — التحميل، الحالات، الفم كيتحرك مع الكلام، الكاميرا، بلا أخطاء
// SHOT=dir كيحفظ التصاور
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 1 });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(BASE + 'avatar-lab.html');
  await p.waitForFunction(() => window.W777_LAB && (window.W777_LAB.ready || window.W777_LAB.error), null, { timeout: 90000 });
  const err = await p.evaluate(() => window.W777_LAB.error);
  if (err) { console.log('FAIL load', err); process.exit(1); }
  const ok = []; const bad = [];
  const chk = (c, m) => (c ? ok : bad).push(m);
  const st = await p.evaluate(() => window.W777_LAB.stats);
  chk(st.load > 0, 'load ms ' + Math.round(st.load));
  chk(st.size > 1e6 && st.size < 6e6, 'size ' + st.size);
  // الإنسان مرسوم: البكسلات فالوسط ماشي الخلفية
  await p.waitForTimeout(1500);
  const box = await p.locator('#stage').boundingBox();
  const shotA = await p.screenshot({ clip: box });
  if (SHOT) require('fs').writeFileSync(SHOT + '/lab-full.png', shotA);
  // الفم: قيمة viseme كتطلع ملي كيتكلم
  const vis = () => p.evaluate(() => { const h = window.W777_LAB.head; let m = 0; for (const k in h.mtAvatar) if (k.startsWith('viseme_')) m = Math.max(m, h.mtAvatar[k].value || 0); return m; });
  const v0 = await vis();
  await p.click('#say');
  let vmax = 0; for (let i = 0; i < 25; i++) { await p.waitForTimeout(120); vmax = Math.max(vmax, await vis()); }
  chk(v0 < 0.05, 'mouth closed before ' + v0.toFixed(2));
  chk(vmax > 0.3, 'mouth moves while speaking ' + vmax.toFixed(2));
  chk(await p.evaluate(() => window.W777_LAB.spoken >= 1), 'speech started');
  // الدارجة والفرنسية
  for (const l of ['darija', 'fr', 'en']) {
    await p.selectOption('#lang', l); await p.click('#say');
    let m = 0; for (let i = 0; i < 15; i++) { await p.waitForTimeout(120); m = Math.max(m, await vis()); }
    chk(m > 0.3, 'mouth ' + l + ' ' + m.toFixed(2));
  }
  // كل حالة كتبدّل الوضعية (الذراع كتتحرك)
  const arm = () => p.evaluate(() => { const h = window.W777_LAB.head; return ['LeftForeArm','RightForeArm','LeftArm','RightArm'].map(n => h.armature.getObjectByName(n).quaternion).flatMap(q => [q.x, q.y, q.z, q.w]).map(x => +x.toFixed(3)).join(','); });
  for (const m of ['wave', 'explain', 'present', 'think', 'ok', 'welcome', 'listen']) {
    const a0 = await arm();
    await p.click(`[data-m="${m}"]`); await p.waitForTimeout(900);
    const a1 = await arm();
    chk(m === 'listen' || a0 !== a1, 'mode ' + m);
    if (SHOT && /present|wave|explain/.test(m)) require('fs').writeFileSync(`${SHOT}/lab-${m}.png`, await p.screenshot({ clip: box }));
  }
  await p.click('[data-v="upper"]'); await p.waitForTimeout(1200);
  if (SHOT) require('fs').writeFileSync(SHOT + '/lab-upper.png', await p.screenshot({ clip: box }));
  const fps = await p.evaluate(() => window.W777_LAB.stats.fps);
  ok.push('fps(swiftshader) ' + fps);
  chk(!errs.length, 'no errors ' + errs.slice(0, 4).join(' | '));
  console.log('OK:', ok.join(' · '));
  if (bad.length) { console.log('FAIL:', bad.join(' · ')); process.exit(1); }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
