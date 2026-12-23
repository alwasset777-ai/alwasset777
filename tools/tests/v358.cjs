// v358: 🏷️ «لحظة» حسب السؤال — المواضيع الجداد (المطابقة، الإعلان، العقد) + الترتيب (السؤال اللي فيه جوج مواضيع)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], out = {}, errs = [];
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_open_sound = '0'; });
  await p.route(/gstatic|vercel\.app|translate/, r => r.abort()); await F.install(p);
  await p.goto(BASE); await p.waitForTimeout(1500);
  const C = [
    ['شكون الزبناء اللي كيناسبهم آخر عقار؟', 'darija', 'المطابقة'],
    ['صاوب ليا إعلان للشقة ديال حمرية', 'darija', 'الإعلان'],
    ['انشر الفيلا فإنستغرام', 'darija', 'الإعلان'],
    ['حضّر ليا عقد كراء', 'darija', 'العقد'],
    ['شنو عندي من مواعيد غدا؟', 'darija', 'المواعيد'],
    ['بغيت شقة للبيع فالمنزه', 'darija', 'العقارات'],
    ['شحال الثمن ديال المتر؟', 'darija', 'نحسب'],
    ['من هم الزبائن المناسبون لهذا العقار؟', 'ar', 'المطابقات'],
    ['أريد إعلانًا لهذه الشقة', 'ar', 'الإعلان'],
    ['Prépare le contrat de bail', 'fr', 'contrat'],
    ['Make an ad for this villa', 'en', 'ad'],
    ['كيف داير؟', 'darija', '']];
  out.r = await p.evaluate(C => C.map(([q, L]) => window.W777_TEST.fillTopicOf(q, L)), C);
  C.forEach(([q, , want], i) => { const got = out.r[i]; if (want ? !got.includes(want) : got) bad.push(q + ' → ' + got); });
  console.log(JSON.stringify({ bad, out, errs }, null, 1)); if (!bad.length && !errs.length) console.log('OK v358');
  await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
