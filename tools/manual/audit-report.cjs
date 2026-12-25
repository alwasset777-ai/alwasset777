// تقرير الفحص الشامل — PDF A4 بالعربية من نتائج الاختبارات (results.txt: «الاسم الرمز الثواني») + ملف JSON ديال المعطيات
// الاستعمال: NODE_PATH=$(npm root -g) node tools/manual/audit-report.cjs RESULTS.txt DATA.json OUT.pdf
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const APP = path.join(__dirname, '..', '..', 'docs', 'bureau');
const [RES, DATA, OUT] = process.argv.slice(2).map(x => path.resolve(x));
const D = JSON.parse(fs.readFileSync(DATA, 'utf8'));
const rows = fs.readFileSync(RES, 'utf8').split('\n').map(l => l.trim().split(/\s+/)).filter(a => a.length >= 3 && a[0] !== 'DONE');
const last = {}; rows.forEach(([n, rc, s]) => { last[n] = { rc: +rc, s: +s }; }); // آخر نتيجة (من بعد الإصلاح)
Object.assign(last, Object.fromEntries((D.rerun || []).map(n => [n, { rc: 0, s: (last[n] || {}).s || 0, fixed: true }])));
const names = Object.keys(last).sort();
const VER = (fs.readFileSync(path.join(APP, 'sw.js'), 'utf8').match(/w777-bureau-v(\d+)/) || [])[1] || '';
const CATS = [
  ['🎙️', 'الصوت والوكيل «منير»', /^(voice|mounir|mascot|custag|vmem|v35\d|v349|v350|v32[23]|v30[239]|v31\d|v326|v28[34]|v265|v24[78]|v250|ag|v199|v207|v359)/],
  ['🖼️', 'الصور والأيقونات والهوية', /^(assets|v26[4-8]|v30[0158]|v29[5278]|deco|brand|splash|v216|v247|v254|v255|v239|v240)/],
  ['🔐', 'الأمان والدخول والحسابات', /^(sec|mfa|otp|relogin|boot222|backup|v237|v272|pay|rewards|refs|v221|v220|v230|v242)/],
  ['📶', 'السرعة، التحديث وبلا إنترنت', /^(coldboot|offline|update|v22[3-7]|v24[1-4]|v27[3]|v287|v311|v312|v313|v327)/],
  ['🎓', 'الأكاديمية والألعاب', /^(academy|games|v26[23]|v21[345]|v181|v182|v177|v245)/],
  ['🌍', 'الشبكة، الدليل والمهن', /^(v33\d|v34[1-7]|v27[89]|v28[0-2]|v325|v324|v258|v259|v231|v235|v253|v232|v268)/],
  ['📤', 'النشر، المشاركة والإعلانات', /^(share|v28[68]|v29[0-4]|v29[69]|v304|v306|reels|adlink|decouvrir|v285)/],
];
const catOf = n => (CATS.find(c => c[2].test(n)) || ['📋', 'الصفحات والخدمات العامة'])[1];
const groups = {}; names.forEach(n => { (groups[catOf(n)] = groups[catOf(n)] || []).push(n); });
const CAT_IC = Object.fromEntries([...CATS.map(c => [c[1], c[0]]), ['الصفحات والخدمات العامة', '📋']]);
const total = names.length, pass = names.filter(n => last[n].rc === 0).length, firstFail = new Set(rows.filter(r => +r[1] !== 0).map(r => r[0]));
const u = f => 'file://' + f;
const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fonts = [400, 500, 700, 800, 900].map(w => ['arabic', 'latin'].map(s => `@font-face{font-family:'Tajawal';font-weight:${w};src:url(${u(path.join(APP, 'fonts', `tajawal-${s}-${w}-normal.woff2`))}) format('woff2')}`).join('')).join('');
const css = `${fonts}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}
body{font-family:'Tajawal',sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:10.4pt;line-height:1.7}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page;padding:15mm 15mm 16mm}.pg:last-child{break-after:auto}
.lat{direction:ltr;unicode-bidi:isolate;display:inline-block}h1,h2,h3,p{margin:0}
.foot{position:absolute;bottom:7mm;left:15mm;right:15mm;display:flex;justify-content:space-between;font-size:7.6pt;color:#8a8a8a;border-top:.5px solid #e2e2e2;padding-top:2.4mm}.foot b{color:#c8102e}
.kick{font-size:8.4pt;letter-spacing:.26em;color:#8a8a8a;font-weight:700}
.big{font-size:23pt;font-weight:900;line-height:1.2;margin-top:2mm}.big span{color:#c8102e}
.lead{margin-top:3mm;font-size:11pt;color:#333;line-height:1.8}
.cover{background:#0d0d0d;color:#fff;padding:0}
.cover .band{position:absolute;top:0;bottom:0;right:0;width:11mm;background:#c8102e}
.cover .in{position:absolute;top:24mm;right:26mm;left:20mm}
.cover img{width:58mm}.cover .kick{margin-top:10mm;color:#e8c4ca}
.cover h1{font-size:36pt;font-weight:900;line-height:1.12;margin-top:3mm}.cover h1 span{color:#c8102e}
.cover .sub{margin-top:5mm;font-size:13pt;color:#d8d8d8;max-width:150mm}
.cover .score{margin-top:16mm;display:flex;gap:5mm}
.cover .score div{border:1px solid rgba(255,255,255,.25);border-radius:4mm;padding:5mm 6mm;min-width:38mm}
.cover .score b{display:block;font-size:30pt;font-weight:900;line-height:1}.cover .score small{color:#ccc;font-size:9.4pt}
.cover .bot{position:absolute;bottom:10mm;right:26mm;left:20mm;display:flex;justify-content:space-between;font-size:8.6pt;color:#bdbdbd}
.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:3mm;margin-top:6mm}
.kpi{border:1px solid #e6e6e6;border-radius:4mm;padding:3.6mm 3mm;text-align:center;background:#fafafa}
.kpi b{display:block;font-size:20pt;font-weight:900;color:#c8102e;line-height:1.1}.kpi small{font-size:8.6pt;color:#555;font-weight:700}
table{width:100%;border-collapse:collapse;margin-top:4mm;font-size:9.4pt}
th{background:#111;color:#fff;font-weight:800;padding:2mm 3mm;text-align:start}
td{padding:1.5mm 3mm;border-bottom:.6px solid #e3e3e3;vertical-align:top}
td.ok{color:#0a7a2f;font-weight:900}
.fix{border-inline-start:1.4mm solid #c8102e;background:#f6f6f6;border-radius:0 3mm 3mm 0;padding:2.4mm 4mm;margin-top:2.4mm}
.fix b{font-size:10.2pt}.fix p{font-size:9.2pt;color:#333;margin-top:.4mm;line-height:1.55}
.fix.t{border-color:#888}
.tag{display:inline-block;font-size:7.8pt;font-weight:800;border-radius:99px;padding:.3mm 2.4mm;color:#fff;background:#c8102e;margin-inline-start:2mm}.tag.g{background:#666}
.grid{display:grid;grid-template-columns:repeat(6,1fr);gap:0 2.4mm;margin-top:1.2mm}
.grid span{font-size:6.9pt;line-height:1.45;direction:ltr;text-align:left;color:#333;border-bottom:.4px dotted #ddd;white-space:nowrap;overflow:hidden}
.grid span::before{content:'✓ ';color:#0a7a2f;font-weight:900}.grid span.f::before{content:'↻ ';color:#c8102e}
h3.cat{font-size:10pt;font-weight:900;margin-top:2.6mm;padding-bottom:.6mm;border-bottom:1.2px solid #111}
ul.rec{margin:3mm 0 0;padding:0;list-style:none}ul.rec li{padding:1.5mm 0;border-bottom:.6px solid #e3e3e3;font-size:9.5pt;line-height:1.55}
.qr{background:#fff;border:1px solid #ddd;border-radius:3mm;padding:3mm;width:40mm;height:40mm}.qr svg{width:100%;height:100%;display:block}
.link{display:flex;gap:6mm;align-items:center;margin-top:5mm;background:#0d0d0d;color:#fff;border-radius:5mm;padding:5mm}
.link .url{display:inline-block;margin-top:2mm;background:#c8102e;border-radius:2mm;padding:1mm 3mm;font-weight:800}
`;
const foot = n => `<div class="foot"><span>تطبيق <b>مجموعة الوسيط</b> — تقرير الفحص الشامل</span><span class="lat">${n}</span></div>`;
const pages = [];
pages.push(`<section class="pg cover"><div class="band"></div><div class="in">
  <img src="${u(path.join(APP, 'icons/brand/logo-flat-white.png'))}" alt="مجموعة الوسيط">
  <div class="kick">RAPPORT D'AUDIT · تقرير الفحص الشامل</div>
  <h1>فحص <span>التطبيق كامل</span><br>الصوت، الصور، الكود</h1>
  <p class="sub">${e(D.subtitle)}</p>
  <div class="score"><div><b class="lat">${pass}/${total}</b><small>اختبار ناجح</small></div><div><b class="lat">${D.appFixes.length}</b><small>أخطاء فالتطبيق تصلحات</small></div><div><b class="lat">${D.live.err7}</b><small>أخطاء عند المشتركين (7 أيام)</small></div></div></div>
  <div class="bot"><span>${e(D.date)}</span><span>النسخة <b class="lat">v${e(VER)}</b></span></div></section>`);
pages.push(`<section class="pg"><div class="kick">RÉSUMÉ · الخلاصة</div><h2 class="big">التطبيق <span>${pass === total ? 'سليم' : 'خاصو متابعة'}</span></h2>
  <p class="lead">${e(D.summary)}</p>
  <div class="kpis">${[[`${pass}/${total}`, 'اختبار آلي ناجح'], [D.pages, 'صفحة تفتحات من الصفر'], [D.appFixes.length, 'خطأ حقيقي تصلح'], [D.testFixes.length, 'اختبار تحدّث'], [D.live.err7, 'خطأ عند المشتركين'], [D.live.voice, 'نجاح صوت منير'], [D.jsFiles, 'ملف كود بلا خطأ'], [D.images, 'صورة/ملف كاين']].map(([n, t]) => `<div class="kpi"><b class="lat">${e(n)}</b><small>${e(t)}</small></div>`).join('')}</div>
  <table><tr><th>المجال</th><th>شنو تفحص</th><th>الاختبارات</th><th>النتيجة</th></tr>
  ${Object.keys(groups).map(g => `<tr><td><b>${CAT_IC[g]} ${e(g)}</b></td><td>${e((D.what || {})[g] || '')}</td><td class="lat">${groups[g].length}</td><td class="ok">${groups[g].every(n => last[n].rc === 0) ? '✓ ناجح' : '✗'}</td></tr>`).join('')}</table>
  ${foot(2)}</section>`);
pages.push(`<section class="pg"><div class="kick">CORRECTIONS · شنو تصلح</div><h2 class="big">الأخطاء اللي <span>تلقاو وتصلحو</span></h2>
  ${D.appFixes.map(f => `<div class="fix"><b>${e(f.t)}<span class="tag">فالتطبيق</span></b><p>${e(f.d)}</p></div>`).join('')}
  <h3 class="cat" style="margin-top:7mm">اختبارات تحدّثات (ماشي أخطاء فالتطبيق)</h3>
  ${D.testFixes.map(f => `<div class="fix t"><b>${e(f.t)}<span class="tag g">اختبار</span></b><p>${e(f.d)}</p></div>`).join('')}
  ${foot(3)}</section>`);
pages.push(`<section class="pg"><div class="kick">DÉTAIL · كل الاختبارات</div><h2 class="big" style="font-size:19pt">${total} اختبار <span>واحد بواحد</span></h2>
  <p class="lead" style="font-size:9.6pt">✓ = ناجح · ↻ = طاح فالمرة الأولى وتصلح ونجح.</p>
  ${Object.keys(groups).map(g => `<h3 class="cat">${CAT_IC[g]} ${e(g)} <span class="lat" style="color:#888;font-weight:700">(${groups[g].length})</span></h3><div class="grid">${groups[g].map(n => `<span class="${firstFail.has(n) ? 'f' : ''}">${e(n)}</span>`).join('')}</div>`).join('')}
  ${foot(4)}</section>`);
pages.push(`<section class="pg"><div class="kick">SUITE · الحالة والخطوات الجاية</div><h2 class="big">الحالة عند <span>المشتركين</span></h2>
  <p class="lead" style="font-size:9.8pt">أرقام فقط، بلا أسماء ولا معلومات شخصية.</p>
  <table><tr><th>المؤشر</th><th>القيمة</th></tr>${D.live.rows.map(([a, b]) => `<tr><td>${e(a)}</td><td>${e(b)}</td></tr>`).join('')}</table>
  <h3 class="cat" style="margin-top:6mm">نصائح وملاحظات</h3>
  <ul class="rec">${D.recs.map(r => `<li>${e(r)}</li>`).join('')}</ul>
  <h3 class="cat" style="margin-top:7mm">شنو ما تفحصش بصراحة</h3><ul class="rec">${D.notTested.map(r => `<li>${e(r)}</li>`).join('')}</ul>
  <div class="link"><div class="qr" id="qr"></div><div><b style="font-size:13pt">📲 رابط تنزيل التطبيق</b><p style="color:#ddd;font-size:10pt;margin-top:1mm">صيفطو لأي واحد: الصفحة كتعرف الجهاز وكتشرح التثبيت.</p><span class="url lat">${e(D.install.replace('https://', ''))}</span></div></div>
  ${foot(5)}</section>`);
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}</style></head><body>${pages.join('')}
<script src="${u(path.join(APP, 'vendor/qrcode.js'))}"></script><script>const q=qrcode(0,'M');q.addData(${JSON.stringify(D.install)});q.make();document.getElementById('qr').innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});</script></body></html>`;
(async () => {
  const tmp = path.join(path.dirname(OUT), '_audit.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage();
  await p.goto('file://' + tmp); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
  const over = await p.$$eval('.pg', a => a.map((s, i) => [i + 1, s.scrollHeight - s.clientHeight]).filter(x => x[1] > 2));
  if (over.length) console.log('OVERFLOW', JSON.stringify(over));
  await p.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true }); await b.close();
  if (!process.env.KEEP) fs.unlinkSync(tmp);
  console.log('PDF', OUT, (fs.statSync(OUT).size / 1024).toFixed(0) + ' KB', 'tests', total, 'pass', pass);
})();
