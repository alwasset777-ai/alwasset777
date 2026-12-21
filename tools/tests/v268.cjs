// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v268: صور «مجموعة الوسيط» الجداد (icons/hub/net-*.webp) — كل صورة فبلاصتها، فالسطر والنافذة، الترتيب والعدد والنبض باقيين
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const MAP = { 'مشترك جديد': 'net-new', 'الوكالات العقارية': 'net-agencies', 'الوسطاء': 'net-brokers', 'الموثقون': 'net-notaries',
  'شركات المقاولات': 'net-contractors', 'شركات التشطيب': 'net-finishing', 'المستثمرون': 'net-investors', 'الجمعيات السكنية': 'net-associations' };
const ORDER = Object.keys(MAP);
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE);
  await p.goto(BASE + '#/'); await p.waitForSelector('.hrow[data-hr=net] .hub-tile'); await p.waitForTimeout(1500);
  const read = async sel => { await p.$$eval(sel + ' .hi > img', a => Promise.all(a.map(i => (i.loading = 'eager', i.decode().catch(() => {})))));
    return p.$$eval(sel, a => a.map(t => { const i = t.querySelector('.hi > img'); return { l: t.querySelector('b').textContent.replace(/ · \d+$/, ''), src: i ? i.getAttribute('src') : '', w: i ? i.naturalWidth : 0, ow: i ? i.offsetWidth : 0, emo: !!t.querySelector('.emo'), ring: !!t.querySelector('.nm-ring') }; })); };
  const check = (rows, where, ord = ORDER) => {
    if (rows.map(r => r.l).join('|') !== ord.join('|')) bad.push(where + ' order ' + rows.map(r => r.l).join('|'));
    for (const r of rows) { const f = MAP[r.l];
      if (!r.src.includes('icons/hub/' + f + '.webp?v=' + (f === 'net-new' ? 15 : 14))) bad.push(where + ' wrong image ' + r.l + ' ' + r.src);
      if (r.w !== 256) bad.push(where + ' not loaded ' + r.l + ' ' + r.w);
      if (r.emo) bad.push(where + ' small icon ' + r.l); }
    if (ord[0] === 'مشترك جديد' && (!rows[0] || !rows[0].ring)) bad.push(where + ' new member pulse ring missing');
    const ws = [...new Set(rows.map(r => r.ow))]; if (ws.length !== 1) bad.push(where + ' sizes ' + ws);
  };
  // v331: سطر الرئيسية بلا «مشترك جديد» و«المستثمرون» (النافذة فيها الثمانية)
  check(await read('.hrow[data-hr=net] .hub-tile'), 'row', ORDER.filter(l => l !== 'مشترك جديد' && l !== 'المستثمرون'));
  const counts = await p.$$eval('.hrow[data-hr=net] .hub-tile b', a => a.filter(x => / · \d+$/.test(x.textContent)).length);
  if (counts < 1) bad.push('member counts gone');
  if (SHOT) { await p.$eval('.hrow[data-hr=net]', e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: SHOT + '/net-row.png' }); }
  // (v269) قائمة «➕ إضافة» (الشريط اللي كينزل): «مشترك جديد» بنفس الصورة الجديدة، معمّرة الدائرة
  await p.evaluate(() => scrollTo(0, 0)); await p.click('.hs-circ [data-hm=add]'); await p.waitForSelector('.add-drop .ad-it'); await p.waitForTimeout(900);
  const nm = await p.evaluate(async () => { const a = [...document.querySelectorAll('.add-drop .ad-it')].find(x => /مشترك جديد/.test(x.textContent)); if (!a) return null;
    const i = a.querySelector('.ad-c > img'); if (!i) return { noimg: true }; await i.decode().catch(() => {}); const c = a.querySelector('.ad-c');
    return { src: i.getAttribute('src'), w: i.naturalWidth, iw: i.offsetWidth, cw: c.clientWidth }; });
  if (!nm || !/net-new\.webp\?v=15/.test(nm.src || '') || nm.w !== 256 || Math.abs(nm.iw - nm.cw) > 2) bad.push('add menu new member ' + JSON.stringify(nm));
  if (SHOT) await p.screenshot({ path: SHOT + '/add-drop.png' });
  await p.click('.hs-circ [data-hm=add]'); await p.waitForTimeout(400);
  await p.click('.hrow[data-hr=net] .hr-head'); await p.waitForSelector('.modal .hub-menu .hub-tile'); await p.waitForTimeout(900);
  check(await read('.modal .hub-menu .hub-tile'), 'modal');
  if (SHOT) await p.screenshot({ path: SHOT + '/net-modal.png' });
  await p.click('.modal .hub-menu .hub-tile[href="#/brokers"]'); await p.waitForTimeout(1200);
  if (!/#\/brokers/.test(p.url())) bad.push('brokers tile did not open ' + p.url());
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
