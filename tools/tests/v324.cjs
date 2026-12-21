// (v347: كيشعل الفئات القديمة بـ w777_all_kinds) v324: منير الجديد (الفرز: سؤال عام / خدمة فالتطبيق) + التنظيف (التبويبات، «خدمات المجموعة» أخف، بلا الدليل الشامل والاستثمار القديم)
// + «🧮 الحاسبات» + «🛒 السوق» + خانات التخصص ديال التشطيب.
const fs = require('fs'); const path = require('path');
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const bad = [], out = {}, errs = [];
  // 1) الخادم: الفرز ديال الأسئلة (بلا Gemini)
  const src = fs.readFileSync(path.join(__dirname, '../../supabase/functions/w777-agent/index.ts'), 'utf8');
  const rx = n => eval(src.match(new RegExp('const ' + n + ' = (/.*/[a-z]*);'))[1]);
  const FT = rx('FORCE_TOOL'), AH = rx('APP_HINT'), NQ = rx('NEWS_Q');
  const general = q => !AH.test(q) && !FT.test(q);
  for (const q of ['كم عدد سكان المغرب؟', 'عطيني وصفة ديال الطاجين', 'Quelle est la capitale du Canada ?', 'اكتب ليا رسالة عيد ميلاد لصديقي', 'what is photosynthesis']) if (!general(q)) bad.push('should be general: ' + q);
  for (const q of ['زيد موعد غدا مع أحمد', 'شنو عندي اليوم؟', 'بغيت شقة فحمرية', 'افتح W777-0012', 'كيفاش نزيد تصاور العقار فالتطبيق']) if (general(q)) bad.push('should be app: ' + q);
  for (const q of ['زيد موعد غدا مع أحمد', 'افتح W777-0012']) if (!FT.test(q)) bad.push('should force tool: ' + q);
  for (const q of ['كم عدد سكان المغرب؟', 'شحال ثمن الذهب اليوم', 'how much is a flight to Paris']) if (FT.test(q)) bad.push('should not force: ' + q);
  if (!NQ.test('شنو آخر الأخبار') || !NQ.test('what is the weather today')) bad.push('news regex');
  if (!/THREE kinds|three kinds/i.test(src) || !/GENERAL: anything else/.test(src) || !/geminiSearch/.test(src)) bad.push('system/search missing');

  // 2) التطبيق
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_all_kinds = '1'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  await p.route(/w777_services\?|w777_catalog\?/, r => r.fulfill({ json: /w777_services/.test(r.request().url())
    ? [{ owner: 'o1', id: 's1', kind: 'finishing', agency: 'ألومنيوم الأطلس', phone: '0600000000', city: 'فاس', data: { title: 'نافذة ألومنيوم منزلقة', cat: 'ألومنيوم', wt: 'f_prod', al_item: 'باب منزلق (Coulissant)', glass: 'زجاج مزدوج (عازل)', pmode: 'للمتر المربع', price: 1200 }, photos: [], updated_at: '2026-12-10' },
      { owner: 'o3', id: 's2', kind: 'notary', agency: 'مكتب التوثيق', phone: '0611111111', city: 'مكناس', data: { title: 'عقد بيع شقة', cat: 'عقود البيع', wt: 'n_prod' }, photos: [], updated_at: '2026-12-11' }]
    : [{ id: 'p1', owner: 'o2', data: { title: 'شقة فحمرية', city: 'مكناس', priceMax: 750000, transaction: 'sale' }, photos: [], updated_at: '2026-12-12' }] }));
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  const svc = await p.$$eval('.hrow[data-hr=svc] .hub-tile', a => a.map(x => x.getAttribute('href')));
  out.svc = svc.length;
  // v328: اختيارات المدير (R4/R5/R9 «نخليوه») ← الدوائر رجعو لبلايصهم، والتبويبات باقيين
  if (svc.length !== 18 || !svc.includes('#/calc') || !svc.includes('#/market')) bad.push('svc row ' + svc.join(','));
  for (const h of ['#/loan', '#/projects', '#/events', '#/donations', '#/disputes']) if (!svc.includes(h)) bad.push('svc missing ' + h);
  const side = await p.$$eval('.sidenav a', a => a.map(x => x.getAttribute('href')));
  for (const h of ['#/loan', '#/projects', '#/events', '#/donations', '#/disputes']) if (!side.includes(h)) bad.push('sidenav missing ' + h);
  for (const h of ['#/calc', '#/market', '#/news', '#/tamwil']) if (!side.includes(h)) bad.push('sidenav missing ' + h);
  // التبويبات
  const tabsOf = async h => { await p.evaluate(h => { location.hash = h; }, h); await p.waitForTimeout(1200); return p.$$eval('#main > .grp-tabs a', a => a.map(x => x.getAttribute('href') + (x.classList.contains('on') ? '*' : ''))); };
  out.news = await tabsOf('#/news'); if (out.news.join() !== '#/news*,#/events,#/donations,#/disputes') bad.push('community tabs ' + out.news);
  out.tamwil = await tabsOf('#/tamwil'); if (out.tamwil.join() !== '#/tamwil*,#/loan') bad.push('finance tabs ' + out.tamwil);
  // v347: المستثمرون مخبّيين ← مجموعة «المستثمرون/المشاريع» تحيدات (المشاريع بوحدها)
  await tabsOf('#/loan'); await p.click('#main > .grp-tabs a[href="#/tamwil"]'); await p.waitForTimeout(1200);
  if (!/#\/tamwil/.test(await p.evaluate(() => location.hash)) || !(await p.$('#main > .grp-tabs a.on[href="#/tamwil"]'))) bad.push('tab click');
  await p.evaluate(() => { location.hash = '#/investors'; }); await p.waitForTimeout(1200);
  if (/فرص الاستثمار/.test(await p.evaluate(() => (document.querySelector('#main .tabs, #main .seg, #main') || {}).innerText.slice(0, 600)))) bad.push('old invest tab');
  // الدليل الشامل
  await p.evaluate(() => { location.hash = '#/guide'; }); await p.waitForTimeout(1200);
  if (await p.$('a[href*="dalil-majmouat"], [data-share-pdf="dalil"]')) bad.push('dalil still shown');
  // الحاسبات
  await p.evaluate(() => { localStorage.removeItem('w777_calc_paint'); localStorage.removeItem('w777_calc_land'); location.hash = '#/calc?t=paint'; }); await p.waitForTimeout(900);
  out.paint = await p.$$eval('.calc-row', r => r.map(x => x.innerText.replace(/\s+/g, ' ')));
  if (!out.paint.some(x => /53 م²/.test(x)) || !out.paint.some(x => /11 لتر/.test(x))) bad.push('paint ' + out.paint);
  await p.fill('[name=coats]', '3'); await p.waitForTimeout(200);
  if (!(await p.$$eval('.calc-row', r => r.some(x => /17 لتر/.test(x.innerText))))) bad.push('paint recalc');
  const wa = await p.getAttribute('#calc-wa', 'href'); if (!/^https:\/\/wa\.me\/\?text=/.test(wa) || !/%D8%A7%D9%84%D8%B5%D8%A8%D8%A7%D8%BA%D8%A9/.test(wa)) bad.push('calc wa');
  await p.evaluate(() => { location.hash = '#/calc?t=land'; }); await p.waitForTimeout(700);
  if (!(await p.$$eval('.calc-row', r => r.some(x => /540/.test(x.innerText))))) bad.push('land 540');
  await p.evaluate(() => { location.hash = '#/calc?t=guides'; }); await p.waitForTimeout(700);
  if ((await p.$$('.calc-guides section')).length !== 3) bad.push('guides');
  for (const t of ['cost', 'mat', 'tiles', 'yield', 'assoc']) { await p.evaluate(t => { location.hash = '#/calc?t=' + t; }, t); await p.waitForTimeout(500); if ((await p.$$('.calc-row')).length < 2) bad.push('calc ' + t); }
  // السوق
  await p.evaluate(() => { location.hash = '#/market'; }); await p.waitForTimeout(1500);
  out.market = (await p.$$('#mk-grid .svc-card')).length; if (out.market !== 3) bad.push('market cards ' + out.market);
  await p.fill('[name=mq]', 'ألومنيوم'); await p.waitForTimeout(300);
  if ((await p.$$('#mk-grid .svc-card')).length !== 1) bad.push('market search');
  await p.click('#mk-grid [data-mk]'); await p.waitForTimeout(500);
  out.spec = await p.evaluate(() => (document.querySelector('.svc-spec') || {}).innerText || '');
  if (!/زجاج مزدوج/.test(out.spec) || !/باب منزلق/.test(out.spec)) bad.push('spec ' + out.spec);
  await p.keyboard.press('Escape');
  // خانات التخصص فـ«منتج / خدمة»
  await p.evaluate(() => { location.hash = '#/work/f_prod/new'; }); await p.waitForTimeout(1200);
  const vis = () => p.evaluate(() => ['al_item', 'wd_item', 'pt_item', 'dims'].map(k => { const el = document.querySelector(`[name=${k}]`); return el ? !el.closest('[hidden]') : null; }));
  await p.selectOption('[name=cat]', 'ألومنيوم'); await p.waitForTimeout(200); out.al = await vis();
  await p.selectOption('[name=cat]', 'نجارة'); await p.waitForTimeout(200); out.wd = await vis();
  await p.selectOption('[name=cat]', 'صباغة'); await p.waitForTimeout(200); out.pt = await vis();
  if (out.al.join() !== 'true,false,false,true' || out.wd.join() !== 'false,true,false,true' || out.pt.join() !== 'false,false,true,false') bad.push('when ' + JSON.stringify([out.al, out.wd, out.pt]));
  // إعدادات الصوت المتقدمة
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  // v328 (R10 «نلغيوه»): الإعدادات المتقدمة تحيدات، «صوت المساعد» باقي
  const adv = await p.evaluate(() => !document.querySelector('#ag-adv') && !document.querySelector('#ag-mouth-set') && !document.querySelector('#ag-speech') && !!document.querySelector('#ag-vmode-set'));
  if (!adv) bad.push('voice adv');
  console.log(JSON.stringify({ bad, out, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
