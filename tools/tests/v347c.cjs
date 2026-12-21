// v347: 🔔 رنة التنبيه ديال الموعد — 7 رنات من الخفيفة للقوية: الاختيار كيسمّع وكيتحفظ مع الموعد، والقوة كتزاد
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [], out = {};
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_open_sound = '0'; });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  // القوة ديال كل رنة (RMS) فـ OfflineAudioContext
  out.rms = await p.evaluate(async () => {
    const r = [];
    for (let n = 1; n <= 7; n++) {
      const ac = new OfflineAudioContext(1, 44100 * 3, 44100); const dur = window.W777_TONE.playTone(n, ac);
      const d = (await ac.startRendering()).getChannelData(0); let s = 0, pk = 0; for (let i = 0; i < d.length; i++) { s += d[i] * d[i]; pk = Math.max(pk, Math.abs(d[i])); }
      r.push({ n, dur, rms: +Math.sqrt(s / d.length).toFixed(4), pk: +pk.toFixed(3) });
    }
    return r;
  });
  const R = out.rms;
  if (R.length !== 7 || R.some(x => !x.rms || x.pk >= 1)) bad.push('render ' + JSON.stringify(R));
  if (!(R[6].rms > R[0].rms * 2.5)) bad.push('strong not stronger ' + R[0].rms + '→' + R[6].rms);
  if (!(R[0].rms < R[3].rms && R[3].rms < R[6].rms)) bad.push('not increasing');
  // الاستمارة
  await p.evaluate(() => { window.__tones = []; const o = window.W777_TONE.playTone; }); 
  await p.evaluate(() => { location.hash = '#/appointment/new'; }); await p.waitForSelector('.tone-b', { timeout: 15000 }).catch(() => bad.push('no tone field'));
  out.n = await p.$$eval('.tone-b', a => a.length);
  if (out.n !== 7) bad.push('tones ' + out.n);
  out.def = await p.$eval('[name=tone]', i => i.value);
  if (out.def !== '4') bad.push('default ' + out.def);
  await p.click('.tone-b[data-tone="7"]'); await p.waitForTimeout(200);
  out.sel = await p.$eval('[name=tone]', i => i.value);
  out.saved = await p.evaluate(() => localStorage.getItem('w777_appt_tone'));
  if (out.sel !== '7' || out.saved !== '7') bad.push('select ' + out.sel + ' ' + out.saved);
  if (SHOT) await p.screenshot({ path: SHOT + '/v347-tone.png' });
  await p.fill('#af [name=name]', 'زبون الرنة'); await p.click('#af button[type=submit]'); await p.waitForTimeout(1200);
  out.appt = await p.evaluate(async () => { const all = await window.W777_DB.all('appointments'); const a = all.find(x => (x.client || {}).name === 'زبون الرنة'); return a && a.tone; }).catch(e => 'err ' + e.message);
  if (out.appt !== 7) bad.push('appt tone ' + out.appt);
  console.log(JSON.stringify({ out, bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
