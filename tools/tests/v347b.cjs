// v347: «مقارنة الأسعار» ← ثمن المتر فكل مدن المغرب، مرتبين من الأقرب (الموقع ولا المدينة)، والضغط على مدينة ← الأحياء ديالها
const { chromium } = require('playwright'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const init = () => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_hide = '1'; localStorage.w777_guide_seen = '1'; localStorage.w777_man = '0'; };
  for (const [name, geo] of [['city', null], ['gps', { latitude: 33.589, longitude: -7.603 }]]) {
    const ctx = await b.newContext(Object.assign({ viewport: { width: 390, height: 844 } }, geo ? { geolocation: geo, permissions: ['geolocation'] } : {}));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); await p.addInitScript(init);
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort());
    await p.goto(BASE + '#/estimate'); await p.waitForSelector('#eall .eall-row', { timeout: 20000 }); await p.waitForTimeout(geo ? 1500 : 300);
    const rows = await p.$$eval('#eall .eall-row', a => a.map(x => x.dataset.c));
    out[name] = { n: rows.length, first: rows.slice(0, 3), city: await p.$eval('#ef [name=city]', s => s.value) };
    if (rows.length < 50) bad.push(name + ' rows ' + rows.length);
    if (!geo && rows[0] !== out[name].city) bad.push('city first ' + rows[0]);
    if (geo && (rows[0] !== 'الدار البيضاء' || out[name].city !== 'الدار البيضاء')) bad.push('gps first ' + rows[0] + ' ' + out[name].city);
    if (SHOT) await p.screenshot({ path: `${SHOT}/v347-est-${name}.png`, fullPage: false });
    // الضغط على فاس ← الأحياء ديال فاس فوق
    await p.click('#eall .eall-row[data-c="فاس"]'); await p.waitForTimeout(600);
    if (!/فاس/.test(await p.textContent('#etab'))) bad.push(name + ' click fes');
    await ctx.close();
  }
  console.log(JSON.stringify({ out, bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
