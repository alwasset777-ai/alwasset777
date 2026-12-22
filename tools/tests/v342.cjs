// v342: منير الأصلي رجع هو الافتراضي: الوجه وسط الدائرة (#agent-fab) بلا الإنسان الواقف؛ الضغط ← اللوحة الكلاسيكية + الوجه الحي
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  for (const vp of [{ width: 390, height: 844 }, { width: 1200, height: 900 }]) {
    const p = await b.newPage({ viewport: vp }); p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg|translate/, r => r.abort()); await F.install(p);
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
    await p.goto(BASE + '#/'); await p.waitForTimeout(4500);
    const s = await p.evaluate(() => { const f = document.getElementById('agent-fab'), r = f && f.getBoundingClientRect(), pn = document.getElementById('agent-panel');
      return { fab: !!r && r.width > 30 && getComputedStyle(f).display !== 'none', img: !!(f && f.querySelector('img')), panel: !!pn && pn.getBoundingClientRect().width > 0, man: !!document.querySelector('.ag-man, #ag-ctl canvas, .man3d') && !!(pn && pn.classList.contains('man')) }; });
    out[vp.width] = s;
    if (!s.fab || !s.img) bad.push(vp.width + ' no round face');
    if (s.panel) bad.push(vp.width + ' panel opened by itself');
    await p.click('#agent-fab'); await p.waitForTimeout(1200);
    const o = await p.evaluate(() => { const pn = document.getElementById('agent-panel'); return { panel: !!pn && pn.getBoundingClientRect().width > 0, face: !!(pn && pn.querySelector('.ag-face')), ctl: !!document.getElementById('ag-ctl'), text: !!document.getElementById('ag-text') }; });
    out[vp.width + 'o'] = o;
    if (!o.panel || !o.face || !o.text) bad.push(vp.width + ' classic panel ' + JSON.stringify(o));
    if (await p.$('#ag-hide')) /* v350: ✍️ ولا كاين حتى فالكلاسيكي */ bad.push(vp.width + ' standing-man buttons shown');
    if (vp.width === 390) await p.screenshot({ path: (process.env.SHOT || '/tmp') + '/v342-open.png' });
    await p.close();
  }
  console.log(JSON.stringify(out));
  if (errs.length) bad.push('errors: ' + errs.slice(0, 3).join(' | '));
  console.log(bad.length ? 'FAIL: ' + bad.join(' · ') : 'OK v342');
  await b.close(); process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
