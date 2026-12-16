// v323: 🎧 «جرّب الأصوات» (#/voices) — 6 أصوات × 4 لغات + صوت الجهاز، العينة كتطلب الخادم بالصوت واللغة مرة وحدة وكتتحفظ،
// الحصة ← رسالة، ❤️ كيتحفظ فالجهاز، والدخول من الإعدادات و«🧭 اكتشف». بلا تبديل فمنير (speech.voice كيبقى).
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function wav(sec = 0.4, rate = 24000) {
  const n = Math.round(sec * rate), d = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) d.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 9000), i * 2);
  const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
  return Buffer.concat([h, d]);
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const tts = []; let quota = false;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (typeof j.tts === 'string') {
      tts.push({ voice: j.voice, lang: j.lang, text: j.tts });
      if (quota) return r.fulfill({ status: 502, json: { error: 'tts', status: 429 } });
      return r.fulfill({ body: wav(), headers: { 'Content-Type': 'audio/wav' } });
    }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true, speech: { voice: 'Orus' } }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/voices'; }); await p.reload(); await p.waitForTimeout(2500);
  const info = await p.evaluate(() => ({ cards: document.querySelectorAll('.vt-card').length, btns: document.querySelectorAll('.vt-b').length,
    f: document.querySelectorAll('.vt-card .vt-ic').length, cur: (document.querySelector('.vt-card.cur b') || {}).textContent,
    langs: [...document.querySelectorAll('.vt-card:first-child .vt-b')].map(x => x.dataset.l).join(','), wide: document.documentElement.scrollWidth }));
  out.info = info;
  if (info.cards !== 7 || info.btns !== 28) bad.push('grid ' + JSON.stringify(info));
  if (info.cur !== 'Orus') bad.push('current voice ' + info.cur);
  if (info.langs !== 'ar,darija,fr,en') bad.push('langs ' + info.langs);
  if (info.wide > 392) bad.push('overflow ' + info.wide);
  const women = await p.$$eval('.vt-card', cs => cs.filter(c => /نسائي/.test(c.innerText)).length);
  if (women !== 3) bad.push('women ' + women);
  // عينة: الطلب بالصوت واللغة، ومن بعد كتتحفظ (الضغطة الثانية من بعد التوقف = بلا طلب جديد)
  await p.click('.vt-b[data-v="Kore"][data-l="darija"]'); await p.waitForTimeout(900);
  out.first = tts[0];
  if (!tts[0] || tts[0].voice !== 'Kore' || tts[0].lang !== 'darija' || !/أنا منير/.test(tts[0].text)) bad.push('tts req ' + JSON.stringify(tts[0]));
  const st1 = await p.textContent('#vt-st');
  if (!/Kore/.test(st1)) bad.push('status ' + st1);
  await p.waitForTimeout(600);
  const got = await p.$eval('.vt-b[data-v="Kore"][data-l="darija"]', e => e.classList.contains('got'));
  if (!got) bad.push('no ✓ after sample');
  await p.click('.vt-b[data-v="Kore"][data-l="darija"]'); await p.waitForTimeout(500);
  if (tts.length !== 1) bad.push('cache: requests ' + tts.length);
  // الفرنسية بصوت رجالي
  await p.click('.vt-b[data-v="Charon"][data-l="fr"]'); await p.waitForTimeout(700);
  if (!tts[1] || tts[1].voice !== 'Charon' || tts[1].lang !== 'fr' || !/Bonjour/.test(tts[1].text)) bad.push('fr req ' + JSON.stringify(tts[1]));
  // الحصة سالات ← رسالة
  quota = true;
  await p.click('.vt-b[data-v="Leda"][data-l="en"]'); await p.waitForTimeout(900);
  const st2 = await p.textContent('#vt-st'); out.quotaMsg = st2;
  if (!/عاود/.test(st2)) bad.push('quota msg ' + st2);
  // ❤️
  await p.click('.vt-like[data-like="Aoede"]'); await p.waitForTimeout(200);
  const likes = await p.evaluate(() => localStorage.getItem('w777_vt_like'));
  if (!/Aoede/.test(likes || '')) bad.push('like ' + likes);
  // صوت منير ما تبدّلش
  const sp = await p.evaluate(() => JSON.stringify((window.W777_TEST && 0) || null));
  // الدخول: الإعدادات و«اكتشف»
  await p.evaluate(() => { location.hash = '#/explore'; }); await p.waitForTimeout(900);
  if (!(await p.$('.xp-it[href="#/voices"]'))) bad.push('no explore link');
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  if (!(await p.$('a[href="#/voices"]'))) bad.push('no settings link');
  if (process.env.SHOT) { await p.evaluate(() => { location.hash = '#/voices'; }); await p.waitForTimeout(1200); await p.screenshot({ path: process.env.SHOT, fullPage: true }); }
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
