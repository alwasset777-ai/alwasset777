// v373: «عرض المشاريع» — كل مشروع من المراجع عندو ملف PDF «فرصة استثمارية» (project/ بلا واجهة)
// (1) الجداد (0332 مقهى، 0335 شقة) ← POST فيه pdf + الملف مرفوع %PDF؛ النص ديال الذكاء بلا رقم ولا اسم المالك
// (2) مشروع قديم بلا PDF (0328) ← PATCH كيزيد الـPDF؛ (3) العدد فوق الخانات + الحالة؛ (4) ✕ كيحيد المرجع؛ (5) 0802 ملغي؛ (6) زر «ملف المستثمر» كيحل الرابط
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const fs = require('fs'); const BASE = 'http://localhost:8777/bureau/';
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const bad = [], out = {}, errs = [], posts = [], patches = [], pdfs = [], prompts = [];
  const SHOT = process.env.SHOT;
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', deviceScaleFactor: SHOT ? 2 : 1 }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const ME = F.ME, OLD = { id: 'aaaaaaaa-0000-4000-8000-000000000028', owner: ME, owner_name: 'مكتب الوسيط', title: 'محل قديم', category: 'مشروع تجاري', city: 'مكناس', amount: 800000, status: 'approved', created_at: new Date().toISOString(),
    files: [{ p: ME + '/x/shop.jpg', n: 'shop.jpg', t: 'photo', s: 1000 }, { t: 'prop', id: 'pp-0328', ref: 'W777-0328' }] };
  const PROJ = [OLD];
  await p.route(/rest\/v1\/w777_projects/, async r => {
    const m = r.request().method();
    if (m === 'POST') { posts.push(JSON.parse(r.request().postData() || '{}')); return r.fulfill({ status: 201, body: '' }); }
    if (m === 'PATCH') { const d = JSON.parse(r.request().postData() || '{}'); patches.push(d); if (d.files) OLD.files = d.files; return r.fulfill({ status: 204, body: '' }); }
    const u = new URL(r.request().url()); let rows = PROJ.concat(posts.map(x => Object.assign({ owner: ME, created_at: new Date().toISOString() }, x)));
    if (u.searchParams.get('owner')) rows = rows.filter(x => x.owner === ME);
    return r.fulfill({ json: rows });
  });
  await p.route(/storage\/v1\/object\/sign\/w777-projects/, r => { const d = JSON.parse(r.request().postData() || '{}'); return r.fulfill({ json: (d.paths || []).map(x => ({ path: x, signedURL: '/object/sign/w777-projects/' + x + '?token=t' })) }); });
  await p.route(/storage\/v1\/object\/w777-projects\//, r => { if (r.request().method() === 'POST') { const buf = r.request().postDataBuffer(); if (/pdf/.test(r.request().headers()['content-type'] || '')) pdfs.push(buf); } return r.fulfill({ json: { Key: 'ok' } }); });
  await p.route(/functions\/v1\/w777-agent/, r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (!d.sample) return r.fallback();
    prompts.push(d.sample.prompt || '');
    return r.fulfill({ json: { json: { tagline: 'فرصة تجارية في قلب حمرية', description: 'محل تجاري في موقع حيوي بحي حمرية بمكناس، مناسب لنشاط تجاري مربح. للتواصل 0612345678.', strengths: ['موقع تجاري حيوي', 'مساحة مناسبة للنشاط', 'حي مطلوب'], risks: ['التحقق من الرسم العقاري', 'مراجعة الرخص'] } } });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(async base => {
    sessionStorage.w777_gate = '1';
    const DB = window.W777_DB, now = new Date().toISOString(), blob = await (await fetch(base + 'game/img/shop.webp')).blob();
    const ph = async (pid, n) => { const L = []; for (let i = 0; i < n; i++) { const id = 'ph-' + pid + i; await DB.put('files', { id, owner: pid, kind: 'photo', name: 'p.webp', mime: 'image/webp', size: blob.size, blob, thumb: blob }); L.push({ id, kind: 'photo', name: 'p.webp', mime: 'image/webp', size: blob.size }); } return L; };
    const P = [['pp-cafe', 'W777-0332', 'cafe', 'مقهى للبيع بحمرية', 120, 1200000, 5], ['pp-apt', 'W777-0335', 'apartment', 'شقة للبيع', 90, 650000, 1],
      ['pp-0328', 'W777-0328', 'shop', 'محل قديم', 80, 800000, 3], ['pp-hotel', 'W777-0331', 'hotel', 'فندق خاص', 900, 9000000, 1], ['pp-agri', 'W777-0802', 'land_agri', 'أرض فلاحية 2 هكتار', 20000, 1500000, 1]];
    for (const [id, ref, type, title, area, price, n] of P) {
      const media = await ph(id, n);
      await DB.saveRec('properties', { id, ref, type, transaction: 'sale', status: 'available', city: 'مكناس', district: 'حمرية', title, areaTotal: area, priceMin: price, titleStatus: 'محفظ (رسم عقاري)',
        description: 'للتواصل 0612345678 — موقع ممتاز.', owner: { name: 'مالك سري', phone: '0699999999' }, media, cover: media[0].id, createdAt: now, updatedAt: now, private: id === 'pp-hotel' || undefined });
    }
    if (window.W777_TEST && window.W777_TEST.loadAll) await window.W777_TEST.loadAll();
  }, BASE);
  await p.goto(BASE + '#/projects'); await p.waitForTimeout(25000);
  // (1) جوج جداد، كل واحد بملف PDF
  out.posts = posts.map(x => [x.title, (x.files || []).map(f => f.t).join('+')]);
  if (posts.length !== 2 || posts.some(x => !(x.files || []).some(f => f.t === 'pdf'))) bad.push('new with pdf ' + JSON.stringify(out.posts));
  // (2) القديم ← PATCH بالـPDF
  out.patches = patches.map(x => (x.files || []).map(f => f.t).join('+'));
  if (!patches.some(x => (x.files || []).some(f => f.t === 'pdf') && (x.files || []).some(f => f.t === 'prop'))) bad.push('old upgraded ' + JSON.stringify(out.patches));
  out.pdfs = pdfs.map(x => x.length);
  if (pdfs.length !== 3 || pdfs.some(x => x.slice(0, 5).toString() !== '%PDF-' || x.length < 60000)) bad.push('pdf files ' + JSON.stringify(out.pdfs));
  if (prompts.some(x => /0612345678|0699999999|مالك سري|للتواصل/.test(x))) bad.push('private data in prompt');
  if (posts.some(x => /0612345678|•••|للتواصل|مالك سري/.test(x.description || ''))) bad.push('private data in description');
  if (pdfs[0]) fs.writeFileSync((SHOT || '/tmp') + '/v373-opp.pdf', pdfs[0]);
  // (3) «من عقاراتي» ← العدد + الحالة
  await p.goto(BASE + '#/projects/props'); await p.waitForTimeout(3500);
  out.box = await p.evaluate(() => { const c = document.querySelector('.pjr-card'); return c ? { sum: c.querySelector('.pjr-sum').textContent.replace(/[\u2066-\u2069]/g, '').replace(/\s+/g, ' '), n: c.querySelectorAll('.pjr-chip').length, pdf: c.querySelectorAll('.pjr-pdf').length, priv: c.querySelectorAll('.pjr-priv').length, has802: /0802/.test(c.querySelector('.pjr-list').textContent) } : null; });
  if (!out.box || out.box.n !== 26 || out.box.pdf !== 3 || out.box.priv !== 1 || out.box.has802 || !/26 مرجع/.test(out.box.sum) || !/3 بملف PDF/.test(out.box.sum)) bad.push('box ' + JSON.stringify(out.box));
  if (SHOT) await p.screenshot({ path: SHOT + '/pjr373.png' });
  // (4) ✕ ← كيتحيد
  await p.click('[data-pjrx="328"]'); await p.waitForTimeout(400); await p.click('.modal .btn.gold, .modal [data-ok], .modal button.primary').catch(() => {});
  await p.waitForTimeout(1500);
  out.after = await p.evaluate(() => ({ n: document.querySelectorAll('.pjr-chip').length, off: localStorage.w777_pj_refs_off }));
  if (out.after.n !== 25 || !/"328"/.test(out.after.off || '')) bad.push('remove ref ' + JSON.stringify(out.after));
  // (6) زر «ملف المستثمر» فالبطاقة
  await p.goto(BASE + '#/projects'); await p.waitForTimeout(2500);
  const nPdf = await p.$$eval('[data-pjpdf]', x => x.length); out.cardPdf = nPdf;
  if (nPdf < 3) bad.push('card pdf buttons ' + nPdf);
  await c.route(/object\/sign\/w777-projects\/.*token=t/, r => r.fulfill({ contentType: 'application/pdf', body: pdfs[0] || Buffer.from('%PDF-1.4') }));
  const pop = c.waitForEvent('page', { timeout: 6000 }).catch(() => null);
  await p.click('[data-pjpdf]'); const w = await pop; await p.waitForTimeout(1200);
  out.popup = w ? w.url() : null; if (!w || !/sign\/w777-projects/.test(out.popup)) bad.push('pdf open ' + out.popup);
  if (errs.length) bad.push('page errors');
  console.log(JSON.stringify({ bad, errs, out }, null, 1));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
