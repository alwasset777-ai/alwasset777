// «دليل الاستعمال المصوّر» — PDF A4 بالعربية من نفس دروس التطبيق (guide-data.js + الصور guide/*.webp)
// الغلاف، التثبيت (QR)، الفهرس، صفحة لكل جزء، صفحة لكل درس (الخطوات + الصور + النصيحة + فين تلقاه)، الختام.
// الاستعمال: NODE_PATH=$(npm root -g) node tools/manual/tutorial.cjs OUT.pdf
// (عاود صوّر الصور قبل: NODE_PATH=$(npm root -g) node tools/manual/guide-shots.cjs)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const vm = require('vm');
const APP = path.join(__dirname, '..', '..', 'docs', 'bureau'); const OUT = path.resolve(process.argv[2] || 'tutorial.pdf');
const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(APP, 'guide-data.js'), 'utf8'), ctx);
const G = ctx.window.W777_GUIDE;
const VER = (fs.readFileSync(path.join(APP, 'sw.js'), 'utf8').match(/w777-bureau-v(\d+)/) || [])[1] || '';
const SITE = 'https://groupealwasset.vercel.app/bureau/';
const INSTALL = SITE + 'install.html';
const u = f => 'file://' + f;
// الصور كتتصغّر لـJPEG (500px) باش الملف يبقى خفيف للواتساب
const CACHE = path.join(path.dirname(OUT), '_tut_img'); fs.mkdirSync(CACHE, { recursive: true });
for (const f of fs.readdirSync(path.join(APP, 'guide'))) {
  if (!f.endsWith('.webp')) continue; const o = path.join(CACHE, f.replace(/\.webp$/, '.jpg'));
  if (!fs.existsSync(o)) require('child_process').execFileSync('convert', [path.join(APP, 'guide', f), '-resize', '500x>', '-strip', '-quality', '80', o]);
}
const img = n => u(path.join(CACHE, n + '.jpg'));
const e = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const COL = ['#c8102e', '#111111', '#0b6e4f', '#8a5a00', '#1f4e9c', '#7b2d8b', '#3d5a40'];
const fonts = [400, 500, 700, 800, 900].map(w => ['arabic', 'latin'].map(s => `@font-face{font-family:'Tajawal';font-weight:${w};src:url(${u(path.join(APP, 'fonts', `tajawal-${s}-${w}-normal.woff2`))}) format('woff2')}`).join('')).join('');
const phone = (n, cls = '') => `<div class="ph ${cls}"><img src="${img(n)}" alt=""></div>`;
// الرابط داخل التطبيق ← اسم مفهوم
const goName = g => {
  if (!g) return '';
  const m = { '#/': 'الرئيسية', '#/qr': 'شاشة QR', '#/settings': 'الإعدادات', '#/properties': 'العقارات', '#/requests': 'الطلبات', '#/appointments': 'المواعيد', '#/matching': 'المطابقة الذكية', '#/learn': 'أكاديمية الوسيط', '#/game': 'الوسيط GAMES', '#/contracts': 'مكتبة العقود', '#/agencies': 'عقارات الشبكة', '#/explore': 'اكتشف التطبيق', '#/downloads': 'التنزيلات', '#/catalog': 'الكتالوج', '#/check': 'فحص التطبيق', '#/map': 'الخريطة العقارية', '#/calc': 'الحاسبات', '#/market': 'السوق', '#/works': 'ملفاتي المهنية' };
  const k = g.split('?')[0];
  return m[k] || '';
};

const css = `${fonts}
@page{size:A4;margin:0}
*{box-sizing:border-box}html,body{margin:0;padding:0}
body{font-family:'Tajawal',sans-serif;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-size:10.6pt;line-height:1.7}
.pg{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page;padding:15mm 15mm 16mm}
.pg:last-child{break-after:auto}
.lat{direction:ltr;unicode-bidi:isolate;display:inline-block}
h1,h2,h3,p{margin:0}
.foot{position:absolute;bottom:7mm;left:15mm;right:15mm;display:flex;justify-content:space-between;align-items:center;font-size:7.6pt;color:#8a8a8a;border-top:.5px solid #e2e2e2;padding-top:2.4mm}
.foot b{color:#c8102e}
.ph{border-radius:7mm;padding:1.6mm;background:#111;box-shadow:0 5mm 12mm -6mm rgba(0,0,0,.5),0 0 0 .4mm #2c2c2c inset;flex:none}
.ph img{display:block;width:100%;height:auto;border-radius:5.6mm}
.kick{font-size:8.4pt;letter-spacing:.26em;color:#8a8a8a;font-weight:700}
.big{font-size:25pt;font-weight:900;line-height:1.2;margin-top:2mm}
.big span{color:#c8102e}
.lead{margin-top:4mm;font-size:11.4pt;color:#333;line-height:1.85}
/* الغلاف */
.cover{background:#0d0d0d;color:#fff;padding:0}
.cover .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:9mm 9mm}
.cover .band{position:absolute;top:0;bottom:0;right:0;width:11mm;background:#c8102e}
.cover .top{position:absolute;top:20mm;right:24mm;left:18mm}
.cover .top img{width:60mm;height:auto;display:block}
.cover .kick{margin-top:9mm;color:#e8c4ca}
.cover h1{margin-top:3mm;font-size:37pt;line-height:1.1;font-weight:900}
.cover h1 span{color:#c8102e}
.cover .sub{margin-top:5mm;font-size:13pt;color:#d8d8d8;font-weight:500;max-width:150mm}
.cover .chips{margin-top:6mm;display:flex;flex-wrap:wrap;gap:2.2mm;max-width:160mm}
.cover .chips span{border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:1mm 3.6mm;font-size:8.6pt;color:#eee}
.cover .phones{position:absolute;bottom:24mm;left:14mm;right:26mm;height:118mm}
.cover .phones .ph{position:absolute;width:54mm}
.cover .phones .p1{left:0;bottom:0;transform:rotate(-8deg)}
.cover .phones .p2{left:58mm;bottom:12mm;width:60mm;z-index:2}
.cover .phones .p3{left:122mm;bottom:0;transform:rotate(8deg)}
.cover .bot{position:absolute;bottom:9mm;right:24mm;left:18mm;display:flex;justify-content:space-between;font-size:8.6pt;color:#bdbdbd}
.cover .bot b{color:#fff}
/* التثبيت */
.inst{display:grid;grid-template-columns:1fr 1fr;gap:5mm;margin-top:7mm}
.inst .card{border:1.2px solid #111;border-radius:4mm;padding:4.4mm}
.inst .card h3{font-size:13pt;font-weight:900;margin-bottom:2mm}
.inst ol{margin:0;padding:0;list-style:none;counter-reset:s}
.inst ol li{counter-increment:s;position:relative;padding-inline-start:8mm;margin-bottom:2mm;font-size:10pt;line-height:1.6}
.inst ol li::before{content:counter(s);position:absolute;inset-inline-start:0;top:.3mm;width:5.6mm;height:5.6mm;border-radius:50%;background:#c8102e;color:#fff;font-size:8pt;font-weight:800;display:grid;place-items:center}
.qrbox{margin-top:7mm;display:flex;gap:7mm;align-items:center;background:#0d0d0d;color:#fff;border-radius:5mm;padding:6mm}
.qrbox .qr{background:#fff;border-radius:3mm;padding:3mm;width:44mm;height:44mm;flex:none}
.qrbox .qr svg{width:100%;height:100%;display:block}
.qrbox h3{font-size:15pt;font-weight:900}
.qrbox p{font-size:10.4pt;color:#ddd;margin-top:1.6mm;line-height:1.75}
.qrbox .url{display:inline-block;margin-top:2.4mm;background:#c8102e;color:#fff;border-radius:2mm;padding:1.2mm 3mm;font-size:10.6pt;font-weight:800}
.notes{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin-top:6mm}
.notes div{background:#f5f5f5;border-radius:3mm;padding:3mm 3.4mm;font-size:9.2pt;line-height:1.6}
.notes b{display:block;font-size:10.4pt;margin-bottom:.6mm}
/* الفهرس */
.toc{margin-top:4mm;columns:2;column-gap:8mm}
.toc .tp{break-inside:avoid;margin-bottom:2.6mm}
.toc .tp h3{font-size:10.6pt;font-weight:900;display:flex;gap:2mm;align-items:center;padding-bottom:1.2mm;border-bottom:1.2px solid #111;margin-bottom:1mm}
.toc .tp h3 i{font-style:normal;width:6.4mm;height:6.4mm;border-radius:1.8mm;display:inline-grid;place-items:center;color:#fff;font-size:8.4pt}
.toc .row{display:flex;gap:2mm;font-size:8pt;padding:.15mm 0;border-bottom:.5px dotted #cfcfcf;line-height:1.4}
.toc .row b{color:#c8102e;min-width:6mm}.toc .row span{flex:1}.toc .row em{font-style:normal;color:#8a8a8a}
/* صفحة الجزء */
.part{color:#fff;padding:0}
.part .in{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 22mm}
.part .grid{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.09) 1px,transparent 1.2px);background-size:6mm 6mm}
.part .ic{font-size:44pt;line-height:1}
.part .a{margin-top:5mm;font-size:12pt;letter-spacing:.2em;font-weight:700;opacity:.8}
.part h2{font-size:38pt;font-weight:900;line-height:1.15;margin-top:2mm}
.part ul{margin:9mm 0 0;padding:0;list-style:none;columns:2;column-gap:8mm}
.part li{font-size:11pt;padding:1.4mm 0;border-bottom:.5px solid rgba(255,255,255,.25);break-inside:avoid}
.part li b{opacity:.7;margin-inline-end:2mm}
/* الدرس */
.ls .head{display:flex;align-items:flex-start;gap:4mm;padding-bottom:3mm;border-bottom:1.4px solid #111}
.ls .num{font-size:28pt;font-weight:900;line-height:.95;color:#c8102e;min-width:15mm}
.ls .head h2{font-size:18pt;font-weight:900;line-height:1.25}
.ls .head small{display:block;font-size:9.8pt;color:#666;font-weight:700;margin-top:.6mm}
.ls .chip{margin-inline-start:auto;font-size:7.8pt;font-weight:800;color:#fff;border-radius:99px;padding:.8mm 3.2mm;white-space:nowrap;align-self:flex-start}
.ls .phones{display:flex;gap:4mm;justify-content:center;margin-top:5mm}
.ls .phones .ph{width:var(--pw,56mm)}
.ls h4{font-size:11pt;font-weight:900;margin:5mm 0 2mm;display:flex;align-items:center;gap:1.6mm}
.ls h4 i{font-style:normal;width:5.4mm;height:5.4mm;border-radius:1.4mm;background:#c8102e;color:#fff;display:inline-grid;place-items:center;font-size:7.6pt}
.ls ol{margin:0;padding:0;list-style:none;counter-reset:s}
.ls ol li{counter-increment:s;position:relative;padding-inline-start:8mm;margin-bottom:2mm;font-size:10.3pt;line-height:1.7}
.ls ol li::before{content:counter(s);position:absolute;inset-inline-start:0;top:.5mm;width:5.6mm;height:5.6mm;border-radius:50%;background:#111;color:#fff;font-size:8pt;font-weight:800;display:grid;place-items:center}
.ls .tip{margin-top:4mm;background:#111;color:#fff;border-radius:3.4mm;padding:3.4mm 4.4mm;font-size:9.9pt;line-height:1.7;display:flex;gap:3mm}
.ls .tip b{color:#ffcfd6;white-space:nowrap}
.ls .where{margin-top:3mm;font-size:9.4pt;color:#444;background:#f4f4f4;border-radius:2.6mm;padding:2.2mm 3.4mm}
.ls .where b{color:#c8102e}
/* الختام */
.end{background:#0d0d0d;color:#fff}
.end .grid{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.2px);background-size:6mm 6mm}
.end .in{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:6mm}
.end img.lg{width:72mm;height:auto}
.end h2{font-size:24pt;font-weight:900}
.end .slog{font-size:15pt;color:#ffcfd6;font-weight:700}
.end .qr{background:#fff;border-radius:4mm;padding:4mm;width:46mm;height:46mm}
.end .qr svg{width:100%;height:100%;display:block}
.end .ct{font-size:11pt;line-height:2;color:#ddd}
.end .ct b{color:#fff}
.end .band{position:absolute;bottom:0;left:0;right:0;height:7mm;background:#c8102e}
`;
const foot = (n, label) => `<div class="foot"><span>تطبيق <b>مجموعة الوسيط</b> — دليل الاستعمال المصوّر</span><span>${e(label || '')}</span><span class="lat">${n}</span></div>`;
const pages = []; let pg = 0; const P = () => ++pg;

// ترقيم الصفحات من قبل باش الفهرس يكون صحيح: غلاف(1) تثبيت(2) فهرس(3) ثم لكل جزء: صفحة الجزء + الدروس
const plan = []; let at = 4;
G.parts.forEach((p, pi) => { const ls = G.lessons.map((l, i) => [l, i]).filter(([l]) => l.p === pi); plan.push({ p, pi, page: at, ls: ls.map(([l, i]) => ({ l, i, page: ++at })) }); at++; });
const endPage = at;

// 1) الغلاف
P(); pages.push(`<section class="pg cover"><div class="grid"></div><div class="band"></div>
  <div class="top"><img src="${u(path.join(APP, 'icons/brand/logo-flat-white.png'))}" alt="مجموعة الوسيط">
    <div class="kick">GUIDE ILLUSTRÉ · دليل الاستعمال المصوّر</div>
    <h1>تطبيق <span>مجموعة الوسيط</span><br>خطوة بخطوة، بالصور</h1>
    <p class="sub">${G.lessons.length} درساً قصيراً فـ${G.parts.length} أجزاء: من التثبيت والتسجيل حتى إدارة المكتب، الشبكة، الإعلانات، والوكيل الذكي «منير».</p>
    <div class="chips">${G.parts.map(p => `<span>${p.ic} ${e(p.t)}</span>`).join('')}</div></div>
  <div class="phones">${phone('a02-home', 'p1')}${phone(G.lessons[3].img[0], 'p2')}${phone(G.lessons[6].img[0], 'p3')}</div>
  <div class="bot"><span>مكناس · المملكة المغربية · <b class="lat">2026</b></span><span>النسخة <b class="lat">v${e(VER)}</b></span></div></section>`);

// 2) التثبيت
P(); pages.push(`<section class="pg"><div class="kick">INSTALLATION · التثبيت</div>
  <h2 class="big">ثبّت التطبيق <span>فدقيقة</span>، بلا متجر</h2>
  <p class="lead">التطبيق كيتثبّت مباشرة من المتصفح (فابور، بلا App Store ولا Google Play)، وكيبان فالشاشة ديالك بحال أي تطبيق. صيفط هاد الرابط لأي واحد بغا ينزّلو:</p>
  <div class="qrbox"><div class="qr" id="qr1"></div><div><h3>📲 رابط التثبيت</h3>
    <p>سكاني الرمز بكاميرا التيليفون، ولا حل الرابط. الصفحة كتعرف الجهاز ديالك وكتوريك الخطوات.</p>
    <span class="url lat">${e(INSTALL.replace('https://', ''))}</span></div></div>
  <div class="inst">
    <div class="card"><h3>🍎 آيفون / آيباد</h3><ol><li>حل الرابط فـ<b>Safari</b>.</li><li>ضغط على زر المشاركة <b>⬆️</b> لتحت.</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b> ← «إضافة».</li><li>حل التطبيق من الأيقونة الجديدة.</li></ol></div>
    <div class="card"><h3>🤖 أندرويد</h3><ol><li>حل الرابط فـ<b>Chrome</b>.</li><li>ضغط على <b>«📲 ثبّت دابا»</b> فالصفحة، ولا <b>⋮</b> ← «تثبيت التطبيق».</li><li>وافق على «تثبيت».</li><li>الأيقونة كتبان فالشاشة الرئيسية.</li></ol></div>
  </div>
  <div class="notes">
    <div><b>💻 فالحاسوب</b>حل <span class="lat">${e(SITE.replace('https://', ''))}</span> فـChrome ولا Edge ← أيقونة التثبيت فخانة العنوان.</div>
    <div><b>👀 جرّب بلا حساب</b>أي زائر كيدخل مباشرة ويشوف التطبيق بمعلومات خيالية، و«اشترك مجاناً» ملي يبغي.</div>
    <div><b>📝 التسجيل</b>بالإيميل فقط، بلا كلمة سر: رمز كيوصل للإيميل وكتدخل بيه.</div>
  </div>
  ${foot(pg)}</section>`);

// 3) الفهرس
P(); pages.push(`<section class="pg"><div class="kick">SOMMAIRE · الفهرس</div><h2 class="big">${G.lessons.length} درساً <span>فـ${G.parts.length} أجزاء</span></h2>
  <div class="toc">${plan.map(({ p, pi, page, ls }) => `<div class="tp"><h3><i style="background:${COL[pi % COL.length]}">${p.ic}</i>${e(p.a)} — ${e(p.t)}<em class="lat" style="margin-inline-start:auto;font-style:normal;color:#8a8a8a;font-weight:700">${page}</em></h3>
    ${ls.map(({ l, i, page }) => `<div class="row"><b class="lat">${String(i + 1).padStart(2, '0')}</b><span>${e(l.t)}</span><em class="lat">${page}</em></div>`).join('')}</div>`).join('')}</div>
  ${foot(pg)}</section>`);

// 4) الأجزاء والدروس
plan.forEach(({ p, pi, ls }) => {
  const c = COL[pi % COL.length];
  P(); pages.push(`<section class="pg part" style="background:${c}"><div class="grid"></div><div class="in"><div class="ic">${p.ic}</div><div class="a">${e(p.a)}</div><h2>${e(p.t)}</h2>
    <ul>${ls.map(({ l, i }) => `<li><b class="lat">${String(i + 1).padStart(2, '0')}</b>${e(l.t)}</li>`).join('')}</ul></div></section>`);
  ls.forEach(({ l, i }) => {
    P(); const n = l.img.length, w = n >= 3 ? 50 : n === 2 ? 60 : 66, where = goName(l.go);
    pages.push(`<section class="pg ls"><div class="head"><div class="num lat">${String(i + 1).padStart(2, '0')}</div><div><h2>${e(l.t)}</h2><small>${e(l.tag || '')}</small></div><span class="chip" style="background:${c}">${p.ic} ${e(p.t)}</span></div>
      <div class="phones" style="--pw:${w}mm">${l.img.map(x => phone(x)).join('')}</div>
      <h4><i>✓</i>الخطوات</h4><ol>${l.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol>
      ${l.tip ? `<div class="tip"><b>💡 نصيحة:</b><span>${e(l.tip)}</span></div>` : ''}
      ${where ? `<div class="where">📍 فين تلقاه: <b>${e(where)}</b></div>` : ''}
      ${foot(pg, p.t)}</section>`);
  });
});

// 5) الختام
P(); pages.push(`<section class="pg end"><div class="grid"></div><div class="in">
  <img class="lg" src="${u(path.join(APP, 'icons/brand/logo-flat-white.png'))}" alt="مجموعة الوسيط">
  <h2>جاهز تبدا؟</h2><p class="slog">مع الوسيط… حلّك بسيط</p>
  <div class="qr" id="qr2"></div>
  <p class="ct">سكاني الرمز ولا حل: <b class="lat">${e(INSTALL)}</b><br>التسجيل بالإيميل · فابور فالبداية<br>🤖 أي سؤال؟ سول «منير» داخل التطبيق، ولا شوف «دليل التطبيق» فالقائمة.</p></div><div class="band"></div></section>`);
if (pg !== endPage) console.log('WARN pages', pg, 'plan', endPage);

const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>${css}</style></head><body>${pages.join('')}
<script src="${u(path.join(APP, 'vendor/qrcode.js'))}"></script><script>for(const id of ['qr1','qr2']){const q=qrcode(0,'M');q.addData(${JSON.stringify(INSTALL)});q.make();document.getElementById(id).innerHTML=q.createSvgTag({cellSize:4,margin:0,scalable:true});}</script></body></html>`;
(async () => {
  const tmp = path.join(path.dirname(OUT), '_tutorial.html'); fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const p = await b.newPage();
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  // الصفحة اللي فاتت 297mm ← الصور كيصغرو شوية بشوية حتى تدخل
  const fixed = await p.$$eval('.pg.ls', a => {
    let n = 0;
    for (const s of a) {
      const ph = s.querySelector('.phones'); const foot = s.querySelector('.foot');
      const over = () => { const last = foot.previousElementSibling; return last && last.getBoundingClientRect().bottom > foot.getBoundingClientRect().top - 6; };
      let w = parseFloat(getComputedStyle(ph).getPropertyValue('--pw')) || 56;
      while (over() && w > 30) { w -= 2; ph.style.setProperty('--pw', w + 'mm'); n++; }
    }
    return n;
  });
  const imgs = await p.$$eval('img', a => a.filter(i => !i.complete || !i.naturalWidth).map(i => i.src));
  if (imgs.length) console.log('BROKEN IMG', imgs.join('\n'));
  const over = await p.$$eval('.pg', a => a.map((s, i) => { const f = s.querySelector('.foot'); const l = f && f.previousElementSibling; return [i + 1, (s.scrollHeight - s.clientHeight) || (l && f && l.getBoundingClientRect().bottom > f.getBoundingClientRect().top ? 1 : 0)]; }).filter(x => x[1] > 0));
  if (over.length) console.log('OVERFLOW', JSON.stringify(over));
  await p.pdf({ path: OUT, preferCSSPageSize: true, printBackground: true });
  await b.close(); if (!process.env.KEEP) { fs.unlinkSync(tmp); fs.rmSync(CACHE, { recursive: true, force: true }); }
  console.log('PDF', OUT, (fs.statSync(OUT).size / 1048576).toFixed(1) + ' MB', 'pages', pages.length, 'shrunk', fixed);
})();
