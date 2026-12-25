// صور «دليل الاستعمال» (docs/bureau/guide/*.webp) من النسخة الحالية ديال التطبيق — معلومات خيالية (tools/tuto/fake.cjs)
// الاستعمال: cd docs && python3 -m http.server 8777 &  ثم  NODE_PATH=$(npm root -g) node tools/manual/guide-shots.cjs [OUT] [id…]
// OUT الافتراضي = docs/bureau/guide ؛ الصور: 390×844 بدقة ×1.5 (webp). ملي تبدل الواجهة عاود شغلو (والنصوص فـ guide-data.js).
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs');
const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const BASE = 'http://localhost:8777/bureau/';
// UI=fr: الواجهة بالفرنسية (ترجمة التطبيق، كتحتاج الإنترنت) ← docs/bureau/guide/fr (التطبيق كيختارها ملي اللغة فرنسية)
const UI = process.env.UI || ''; const XW = UI ? 1800 : 0;
const OUT = process.argv[2] || path.join(__dirname, '../../docs/bureau/guide' + (UI ? '/' + UI : '')); const ONLY = process.argv.slice(3);
const TMP = fs.mkdtempSync(path.join(require('os').tmpdir(), 'gshots-'));
const TILE = fs.readFileSync(path.join(__dirname, 'map-tile.png'));
const IMG = fs.readFileSync(path.join(__dirname, '../../docs/bureau/game/img/salon.webp'));
const now = new Date().toISOString(), ins = new Date(Date.now() + 200 * 864e5).toISOString().slice(0, 10);
const SVC_K = {
  finishing: [
  { owner: 'o1', id: 's1', agency: 'لمسة ديكور', phone: '0600000112', city: 'مكناس', photos: ['o1/svc/s1/a.jpg'], updated_at: new Date().toISOString(), data: { ptype: 'خدمة', title: 'صباغة داخلية فاخرة', cat: 'صباغة', pmode: 'للمتر المربع (م²)', price: 40, desc: 'صباغة الشقق والفيلات بمواد عالية الجودة، مع ضمان سنة.', delay: 3, warranty: 12 } },
  { owner: 'o2', id: 's2', agency: 'زليج الأصالة', phone: '0600000113', city: 'فاس', photos: ['o2/svc/s2/a.jpg'], updated_at: new Date().toISOString(), data: { ptype: 'منتج', title: 'زليج بلدي يدوي', cat: 'زليج ورخام', pmode: 'من… إلى…', price: 250, price2: 450, desc: 'زليج فاسي تقليدي، تركيب وصيانة.' } },
  { owner: 'o3', id: 's3', agency: 'جبس الإبداع', phone: '0600000114', city: 'الرباط', photos: ['o3/svc/s3/a.jpg'], updated_at: new Date().toISOString(), data: { ptype: 'خدمة', title: 'ديكور جبس وPlaco', cat: 'جبس وPlaco', pmode: 'عند الاتصال', desc: 'أسقف وديكورات عصرية.' } }],
  contractor: [
    { owner: 'c1', id: 'cert1', agency: 'مقاولة البناء المتين', phone: '0600000110', city: 'مكناس', photos: [], updated_at: now, data: { isCert: true, cls: 'الصنف 3', years: 12, staff: 40, insEnd: ins, sectors: ['بناء فيلات وعمارات'] } },
    { owner: 'c1', id: 'c1s', agency: 'مقاولة البناء المتين', phone: '0600000110', city: 'مكناس', photos: ['c1/svc/c1s/a.jpg'], updated_at: now, data: { title: 'بناء فيلا مفتاح فاليد', cat: 'بناء مفتاح فاليد', pmode: 'للمتر المربع (م²)', price: 4200, delay: 300, desc: 'من الأساس حتى التسليم، مع مهندس متابع.' } },
    { owner: 'c2', id: 'c2s', agency: 'شركة الأساس للأشغال', phone: '0600000111', city: 'فاس', photos: ['c2/svc/c2s/a.jpg'], updated_at: now, data: { title: 'ترميم دار قديمة', cat: 'ترميم', pmode: 'عند الاتصال' } }],
  notary: [
    { owner: 'n1', id: 'n1s', agency: 'مكتب التوثيق النور', phone: '0600000116', city: 'مكناس', photos: [], updated_at: now, data: { title: 'عقد بيع شقة محفّظة', cat: 'عقود البيع', pmode: 'نسبة من ثمن العقد (%)', price: 1, delay: 30, docs: 'البطاقة الوطنية، شهادة الملكية' } },
    { owner: 'n2', id: 'n2s', agency: 'مكتب التوثيق الأمان', phone: '0600000117', city: 'الدار البيضاء', photos: [], updated_at: now, data: { title: 'الوعد بالبيع', cat: 'الوعد بالبيع', pmode: 'ثمن ثابت', price: 3000 } }],
  investor: [
    { owner: 'i1', id: 'i1s', agency: 'مستثمر — عبر مكتب الوسيط', phone: null, city: 'مكناس', photos: [], updated_at: now, data: { wt: 'i_want', anon: true, title: 'أبحث عن عمارة مكراة', cat: 'سكني', mode: 'شراء', price: 3000000, priceMax: 6000000, yield: 7 } },
    { owner: 'i2', id: 'i2s', agency: 'مجموعة الاستثمار الأخضر', phone: '0600000115', city: 'إفران', photos: [], updated_at: now, data: { wt: 'i_opp', title: 'فندق صغير — نبحث عن شريك', cat: 'سياحي / فندقي', need: 'شريك', price: 2500000, yield: 12 } }],
  association: [
    { owner: 'a1', id: 'a1s', agency: 'ودادية الأمل السكنية', phone: '0600000118', city: 'مكناس', photos: [], updated_at: now, data: { wt: 'a_proj', title: 'تجزئة الأمل — 60 بقعة', units: 60, members: 45, land: 'محفظة', stage: 'الدراسات والرخص', contrib: 180000, open: 'مفتوح', desc: 'بقع من 120 م² قرب الخدمات.' } },
    { owner: 'a2', id: 'a2s', agency: 'تعاونية النخيل للسكن', phone: '0600000119', city: 'مراكش', photos: [], updated_at: now, data: { wt: 'a_need', title: 'نبحث عن: مقاول — مراكش', cat: 'مقاول', budget: 5000000 } }],
};
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const errs = [];
  const ctx = async (extra) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, serviceWorkers: 'block', isMobile: true, hasTouch: true });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept().catch(() => {}));
    await p.addInitScript(() => { Object.assign(localStorage, { w777_agent_voice: '0', w777_guide_seen: '1', w777_guide_hide: '1', w777_open_sound: '0', w777_lite: '1', w777_tip_media: '1', w777_lang_auto: '1' }); }); if (UI) await p.addInitScript(ui => { localStorage.w777_lang = ui; }, UI);
    await p.route(UI ? /fonts\.googleapis|gstatic|unpkg|jsdelivr|cdnjs|vercel\.app/ : /googleapis|gstatic|unpkg|jsdelivr|cdnjs|vercel\.app|translate/, r => r.abort());
    await F.install(p);
    await p.route(/tile\.openstreetmap\.org/, r => r.fulfill({ body: TILE, contentType: 'image/png' }));
    await p.route(/\/storage\/v1\/object\/public\/w777-catalog\//, r => r.fulfill({ body: IMG, contentType: 'image/webp' }));
    await p.route(/\/rest\/v1\/w777_services/, r => { if (r.request().method() !== 'GET') return r.fulfill({ status: 201, body: '' }); const k = (r.request().url().match(/kind=eq\.(\w+)/) || [])[1]; return r.fulfill({ json: SVC_K[k] || [] }); });
    if (extra) await extra(p);
    return p;
  };
  const clean = p => p.evaluate(() => { document.querySelectorAll('.toast,.wn-card,.gd-tip-float,.cel-fx,.cel-card,#to-top').forEach(m => m.remove());
    const fx = t => t.replace(/http:\/\/localhost:8777/g, 'https://groupealwasset.vercel.app');
    document.querySelectorAll('input,textarea').forEach(i => { if (/localhost:8777/.test(i.value)) i.value = fx(i.value); });
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/localhost:8777/.test(n.nodeValue)) n.nodeValue = fx(n.nodeValue); });
  let n = 0;
  const shot = async (p, id) => {
    if (ONLY.length && !ONLY.includes(id)) return;
    await p.waitForTimeout(700 + XW); await clean(p);
    const png = path.join(TMP, id + '.png'); await p.screenshot({ path: png });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-quality', '66', '-compression_level', '6', path.join(OUT, id + '.webp')]);
    n++; console.log('✓', id);
  };
  const go = async (p, h, w = 1500) => { await p.evaluate(h => { if (location.hash === h) location.hash = '#/x'; location.hash = h; }, h); await p.waitForTimeout(w); };
  const to = async (p, sel, off = 96) => { await p.evaluate(([s, o]) => { const e = document.querySelector(s); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -o); } }, [sel, off]); await p.waitForTimeout(500); };
  const y = async (p, px) => { await p.evaluate(px => window.scrollTo(0, px), px); await p.waitForTimeout(500); };
  const tap = async (p, sel, w = 900) => { try { await p.click(sel, { timeout: 4000 }); } catch (e) { console.log('  (tap)', sel, e.message.split('\n')[0]); } await p.waitForTimeout(w); };
  const esc = async p => { await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal-back,.modal-bg,.sheet-back').forEach(m => m.remove())); await p.waitForTimeout(300); };

  // 0) الزائر بلا حساب (وضع الزائر) + صفحة التثبيت + شاشة الدخول
  { const p = await ctx();
    await p.goto(BASE + 'install.html' + (UI ? '?lang=' + UI : '')); await p.waitForTimeout(1500); await shot(p, 'a01-welcome');
    await p.goto(BASE + '?gate=visit#/'); await p.waitForTimeout(2600); await shot(p, 'a01b-visit');
    await p.goto(BASE + '?gate=1#/'); await p.waitForTimeout(1800); await shot(p, 'k01-email');
    await p.context().close(); }
  { // الدخول بالكود (بحال shots.cjs)
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, serviceWorkers: 'block', isMobile: true, hasTouch: true }); const a = await c.newPage();
    const user = { id: '22222222-2222-2222-2222-222222222222', email: 'nouveau@exemple.ma', factors: [] };
    await a.addInitScript(ui => { localStorage.w777_open_sound = '0'; localStorage.w777_lite = '1'; if (ui) localStorage.w777_lang = ui; }, UI);
    await a.route(UI ? /fonts\.googleapis|gstatic/ : /translate|fonts\.googleapis|gstatic/, r => r.abort());
    await a.route(/\/(rest|storage|functions)\/v1\//, r => r.fulfill({ json: [] }));
    if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
    await a.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
    await a.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: false, ok: true, email: user.email } }));
    await a.route(/\/auth\/v1\/otp/, r => r.fulfill({ json: {} }));
    await a.route(/\/auth\/v1\/verify/, r => r.fulfill({ json: { access_token: 't', refresh_token: 'r', expires_in: 3600, user } }));
    await a.route(/\/auth\/v1\/user/, r => r.fulfill({ json: user }));
    await a.goto(BASE + '?gate=1#/'); await a.waitForTimeout(1500);
    try { await a.fill('#au-mail', user.email); await a.click('#au-send'); await a.waitForTimeout(900); await shot(a, 'k01b-code');
      await a.fill('#au-code', '123456'); await a.waitForTimeout(2400); await shot(a, 'k01c-register'); } catch (e) { console.log('otp', e.message); }
    await c.close(); }

  // 1) حساب المدير التجريبي (مكتب خيالي)
  const ago = d => new Date(Date.now() - d * 864e5).toISOString();
  const p = await ctx(async p => {
    await p.route(/\/rest\/v1\/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ id: 1, name: 'منير', ai_enabled: true, wa_group: 'https://chat.whatsapp.com/Exemple', tg_group: 'https://t.me/exemple', fb_group: 'https://facebook.com/groups/exemple' }] }) : r.fulfill({ status: 204, body: '' }));
    await p.route(/rpc\/w777_errors_recent/, r => r.fulfill({ json: [{ day: ago(1).slice(0, 10), kind: 'error', msg: 'TypeError: network', place: 'route #/property', ver: 'v318', ua: 'android-chrome', n: 1, last_at: ago(1) }] }));
    await p.route(/rpc\/w777_app_versions/, r => r.fulfill({ json: [{ ver: 'v320', n: 14, last_at: ago(0) }, { ver: 'v312', n: 3, last_at: ago(2) }, { ver: 'v291', n: 1, last_at: ago(6) }] }));
    await p.route(/rpc\/w777_app_stale/, r => r.fulfill({ json: [{ name: 'وكالة الأطلس للعقار', code: 'agence014', kind: 'agency', phone: '0600000101', app_ver: 'v291', app_seen: ago(6) }] }));
    await p.route(/rpc\/w777_sec_watch/, r => r.fulfill({ json: { admin_sessions: [{ at: ago(0), ip: '105.66.1.1', ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) Safari/604.1', aal: 'aal1' }], admin_mfa: 0, multi_ip: [], agent_limit_hits: [] } }));
    await p.route(/rpc\/w777_share_stats/, r => r.fulfill({ json: [{ kind: 'demo', via: 'view', d7: 12, d30: 40, total: 55 }, { kind: 'demo', via: 'join', d7: 4, d30: 9, total: 11 }, { kind: 'demo', via: 'signup', d7: 2, d30: 5, total: 6 }, { kind: 'malaf', via: 'file', d7: 3, d30: 5, total: 9 }] }));
    await p.route(/rpc\/w777_pay_list/, r => r.fulfill({ json: [{ id: 3, uid: 'u1', method: 'transfer', amount: 199, ref: 'CP-2291', proof: 'u1/recu.jpg', status: 'pending', created_at: ago(0), name: 'وكالة البوغاز', code: 'agence058', phone: '0600000104' }] }));
    await p.route(/\/rest\/v1\/w777_invites/, r => r.request().method() === 'GET' ? r.fulfill({ json: [
      { id: 1, kind: 'agency', name: 'وكالة النخيل', phone: '212600000201', created_at: ago(4), reminded_at: null, reminders: 0 },
      { id: 2, kind: 'broker', name: 'سمير — وسيط عقاري', phone: '212600000108', created_at: ago(6), reminded_at: null, reminders: 0 },
      { id: 3, kind: 'notary', name: 'مكتب التوثيق السلام', phone: '212600000203', created_at: ago(0), reminded_at: null, reminders: 0 }] }) : r.fulfill({ status: 204, body: '' }));
    // منير بالفرنسية (UI=fr)
    if (UI === 'fr') await p.route(/functions\/v1\/w777-agent/, r => r.fulfill({ json: { ok: true, stop_reason: 'end_turn', content: [{ type: 'text', text: 'Aujourd’hui vous avez deux rendez-vous : la visite de la villa W777-0102 au Riad à 10h00 avec Youssef El Mourabit, et la signature de la promesse de vente à 16h00. Deux clients sont à relancer aujourd’hui : Nadia Cherkaoui et Youssef El Mourabit.' }] } }));
  }); await p.goto(BASE); await p.waitForTimeout(1500);
  const sd = await p.$('#seed'); if (sd) { await sd.click(); await p.waitForTimeout(1500); }
  await F.addPhotos(p, BASE);
  // الأمثلة كتولي «عادية» فالصور (بلا شارة 🧪 مثال)
  await F.seedExtras(p); // الأمثلة عادية + مواعيد + كراء + مداخيل + GPS
  await F.login(p, BASE);
  const pid = await p.evaluate(async () => { const a = await window.W777_DB.all('properties'); return (a.find(x => x.type === 'villa' && (x.media || []).length) || a.find(x => (x.media || []).length) || a[0]).id; });
  const rid = await p.evaluate(async () => { const a = await window.W777_DB.all('requests'); return (a[0] || {}).id; });

  // الرئيسية والتنقل
  await go(p, '#/', 2600); await shot(p, 'a02-home');
  await to(p, '.hstats.hboxes, .hstats', 110); await shot(p, 'a02b-home-stats');
  await to(p, '.hrow', 100); await shot(p, 'b01-home');
  await y(p, 0); await tap(p, '.hs-circ [data-hm=add]', 1300); await shot(p, 'a03-fab'); await esc(p); await go(p, '#/', 1200);
  await tap(p, '.hrow[data-hr=svc] .hr-head', 1300); await shot(p, 'b01b-hub'); await esc(p);
  await go(p, '#/', 1200); await tap(p, '.hrow[data-hr=net] .hr-head', 1300); await shot(p, 'b01c-net'); await esc(p);
  await go(p, '#/', 1200); await tap(p, '#bn-more', 1200); await shot(p, 'a03b-more'); await esc(p);
  await go(p, '#/explore', 1500); await shot(p, 'a03c-explore');
  await go(p, '#/', 1200); await to(p, '.grp-side, .groups-card, .grp-logos', 120); await shot(p, 'e11-groups');

  // العقارات
  await go(p, '#/property/new', 1800); await shot(p, 'a04-form1');
  await to(p, '#pf-sec-3, .fsec:nth-of-type(3), [data-sec="3"]', 90); await y(p, 700); await shot(p, 'a04-form2');
  await p.evaluate(() => { const d = [...document.querySelectorAll('details')].find(x => /صف عقارك/.test(x.textContent)); if (d) { d.open = true; d.scrollIntoView({ block: 'start' }); window.scrollBy(0, -96); } }); await p.waitForTimeout(600); await shot(p, 'a04-form3');
  await to(p, '.dz-c, .dropzone, [class*=dz]', 140); await shot(p, 'a04-form4');
  await go(p, '#/properties', 1800); await shot(p, 'a05-props');
  await go(p, '#/property/' + pid, 2200); await shot(p, 'a06-prop');
  await to(p, '.pd-actions', 110); await shot(p, 'a06c-prop');
  await to(p, '.vis-card, .vis-master', 100); await shot(p, 'a06e-vis');
  await to(p, '.pck', 100); await shot(p, 'a06d-check');
  await p.waitForTimeout(1200); await to(p, '#v-add', 160); await shot(p, 'e06-visits');
  await go(p, '#/property/' + pid, 1800); await tap(p, '#p-pres', 1800); await shot(p, 'e02b-pres'); await esc(p);
  await go(p, '#/property/' + pid, 1800); await tap(p, '#p-poster', 2600); await shot(p, 'e03-poster');
  await tap(p, '#pp-share', 1500); await shot(p, 's01-share'); await esc(p);

  // الطلبات، المطابقة، المواعيد
  await go(p, '#/requests', 1600); await shot(p, 'a07-reqs');
  await go(p, '#/request/new', 1600); await shot(p, 'a08-reqform');
  await p.evaluate(() => { const t = document.querySelector('#paste-msg'); if (t) { const d = t.closest('details'); if (d) d.open = true; } });
  await to(p, '#paste-msg', 130); await shot(p, 'a08b-paste');
  if (rid) { await go(p, '#/request/' + rid, 1800); await shot(p, 'a09-req'); await y(p, 700); await shot(p, 'a09b-req'); }
  await go(p, '#/matching', 1800); await shot(p, 'a10-match');
  await go(p, '#/appointments', 1600); await shot(p, 'a11-appts');
  await go(p, '#/appointment/new', 1600); await shot(p, 'a12-apptform');
  await go(p, '#/estimate', 1600); await shot(p, 'a13-estimate'); await y(p, 700); await shot(p, 'a13b-estimate');
  await go(p, '#/contracts', 1600); await shot(p, 'a14-contracts');
  await go(p, '#/ownership', 1600); await shot(p, 'a15-own'); await y(p, 800); await shot(p, 'a15b-own');
  await go(p, '#/learn', 2400); await shot(p, 'a16-learn');
  await go(p, '#/learn/M1/0', 1800); await shot(p, 'a16b-lesson');
  await go(p, '#/game', 2000); await shot(p, 'k03-games');

  // منير
  await go(p, '#/', 1500); await tap(p, '#agent-fab', 2200); await shot(p, 'a19-agent0');
  try { await p.fill('#ag-text', UI === 'fr' ? 'Quels sont mes rendez-vous aujourd’hui ?' : 'شنو المواعيد ديال اليوم؟'); await p.keyboard.press('Enter'); await p.waitForTimeout(2600); } catch (e) { /* */ } await shot(p, 'a19-agent');
  await esc(p); await p.evaluate(() => { try { if (window.agClose) window.agClose(); } catch (e) { /* */ } document.querySelectorAll('.ag-panel.open, #ag-panel').forEach(x => x.classList.remove('open')); });
  await go(p, '#/settings?s=office', 1800); await to(p, '#ag-vmode-set, #ag-lang, .ag-card', 110); await shot(p, 'a19b-voice');

  // مجموعة الوسيط
  await go(p, '#/agencies', 2400); await to(p, '.net-card, .prop-card, a[href^="#/agencies/p/"]', 300); await shot(p, 'b02-netprops');
  await tap(p, 'a[href^="#/agencies/p/"]', 2000); await y(p, 0); await shot(p, 'b03-netprop');
  await go(p, '#/agencies/dir', 2000); await shot(p, 'b04-agdir');
  await go(p, '#/', 1800); await p.evaluate(() => { const b = [...document.querySelectorAll('button.fl-item[data-iso]')].find(x => x.dataset.iso !== 'MA') || document.querySelector('button.fl-item[data-iso]'); if (b) b.click(); }); await p.waitForTimeout(1500); await shot(p, 'b04b-country'); await esc(p);
  await go(p, '#/brokers', 2000); await shot(p, 'b06-brokers');
  await go(p, '#/contractors', 2000); await shot(p, 'b07b-contractors');
  await go(p, '#/finishing', 2000); await shot(p, 'b08b-finishing');
  await go(p, '#/notaries', 2000); await shot(p, 'b08c-notaries');
  await go(p, '#/investors', 2000); await shot(p, 'b08d-investors');
  await go(p, '#/associations', 2000); await shot(p, 'b08e-assoc');
  await go(p, '#/projects', 2000); await shot(p, 'b09b-projects');
  await go(p, '#/projects/new', 1800); await shot(p, 'b10-pjform');
  await go(p, '#/projects/mine', 1800); await shot(p, 'b11-pjmine');
  await go(p, '#/events', 1800); await shot(p, 'b12-events');
  await go(p, '#/events/past', 1800); await shot(p, 'b12b-past');
  await go(p, '#/news', 1800); await shot(p, 'b13-news');
  await go(p, '#/news/world', 1800); await shot(p, 'b14-world');
  await go(p, '#/donations', 1800); await shot(p, 'b15b-donations');
  await go(p, '#/donations/new', 1800); await shot(p, 'b16-dnform');
  await go(p, '#/disputes', 1800); await shot(p, 'b17-disputes'); await y(p, 700); await shot(p, 'b17b-disputes');
  await go(p, '#/disputes/guide', 1800); await shot(p, 'b19-guide');
  await go(p, '#/disputes/mine', 1800); await shot(p, 'b20-mine');
  await go(p, '#/stays', 1800); await shot(p, 'b21-stays');
  await go(p, '#/inbox', 1800); await shot(p, 'e11-inbox');
  await tap(p, 'a[href^="#/chat/"]', 1600); await shot(p, 'e11b-chat');

  // لوحة المدير
  await go(p, '#/agencies/manage', 2400); await shot(p, 'c01d-manage');
  await tap(p, '#ag-new-mem', 1400); await shot(p, 'c01e-newmem'); await esc(p);
  await go(p, '#/agencies/manage', 2400); await to(p, '#invites', 100); await shot(p, 'c02-invites');
  await to(p, '#pay-admin', 100); await shot(p, 'c02b-pay');
  await to(p, '#app-health', 100); await shot(p, 'c06-health');
  await to(p, '#sec-watch', 100); await shot(p, 'c06b-security');
  await go(p, '#/projects/review', 1800); await shot(p, 'c03-pjreview');
  await go(p, '#/donations/review', 1800); await shot(p, 'c04-dnreview');
  await go(p, '#/disputes/all', 1800); await shot(p, 'c05-dsall');
  await go(p, '#/settings?s=office&lk=1', 2200); await to(p, '.lk', 120); await shot(p, 'c07-links');
  await go(p, '#/settings?s=office&sp=1', 2400); await shot(p, 'c08-speech'); await esc(p);

  // الأدوات
  await go(p, '#/loan', 1600); try { await p.fill('#lq-price', '850000'); await p.fill('#lq-down', '170000'); } catch (e) { /* */ } await p.waitForTimeout(600); await shot(p, 'e01-loan');
  await go(p, '#/tamwil', 2400); await shot(p, 'e01b-loan');
  await go(p, '#/settings?s=office', 1800); await to(p, '#wm-card, [id*=wm], .wm-card', 100); await shot(p, 'e04-wm');
  await go(p, '#/map', 2600); await shot(p, 'e05-map');
  await go(p, '#/rentals', 1800); await shot(p, 'e07-rentals');
  await tap(p, 'a[href^="#/rental/"]', 1600); await shot(p, 'e07b-rental');
  await go(p, '#/finance', 1800); await shot(p, 'e08-finance'); await y(p, 700); await shot(p, 'e08b-chart');
  await go(p, '#/report', 2000); await shot(p, 'e09-report');
  await go(p, '#/catalog', 1800); await shot(p, 'e10-catalog');
  await go(p, '#/settings?s=security', 1800); await shot(p, 'e13-push');
  await go(p, '#/settings?s=office', 1800); await to(p, '#staff-card, [id*=staff]', 100); await shot(p, 'e14-staff');
  await go(p, '#/settings?s=data', 1800); await to(p, '#bk-go, #bk-full', 260); await shot(p, 'e15-backup');
  await go(p, '#/settings?s=app', 1800); await shot(p, 'e16b-app');
  await go(p, '#/check', 3200); await shot(p, 'e16-check');
  await go(p, '#/qr', 1800); await shot(p, 'e17-qr');
  await p.evaluate(async () => { const R = window.W777Share && window.W777Share.recorder; if (!R) return;
    for (const [f, net] of [['villa', 'whatsapp'], ['salon', 'facebook'], ['pool', 'instagram'], ['building', 'general']]) { const b = await (await fetch('game/img/' + f + '.webp')).blob(); await R(new File([b], f + '.webp', { type: 'image/webp' }), 'annonce-' + f + '.webp', net, 'فيلا للبيع — مكناس'); } });
  await go(p, '#/downloads', 1800); await shot(p, 'e18-downloads');
  await go(p, '#/ad-maker', 2000); await shot(p, 'r01-admaker');
  await go(p, '#/ad-maker?m=reels', 3200); await shot(p, 'r02-home');
  await go(p, '#/ad-maker?m=project', 3200); await shot(p, 'p01-pdf');
  await p.context().close();

  // 2) شركة تشطيب (ملفاتي المهنية + المنتجات)
  { const q = await ctx(async q => {
      await q.route(/\/rest\/v1\/rpc\/w777_is_admin/, r => r.fulfill({ json: false }));
      await q.route(/\/rest\/v1\/rpc\/w777_my_status/, r => r.fulfill({ json: { admin: false, staff: false, member: true, ok: true } }));
      await q.route(/\/rest\/v1\/w777_agencies\?uid=eq/, r => r.fulfill({ json: [{ code: 'F007', name: 'لمسة ديكور', phone: '0600000112', kind: 'finishing', city: 'مكناس', active: true, terms_at: new Date().toISOString(), seat_no: 9, seat_zone: 'ma' }] }));
    });
    await q.goto(BASE); await q.waitForTimeout(800); await F.login(q, BASE);
    await go(q, '#/', 2000); await tap(q, '.hs-circ [data-hm=add]', 1300); await shot(q, 'w00-add'); await esc(q);
    await go(q, '#/work/f_prod/new', 1800); await shot(q, 'w02-form');
    try { await q.fill('#wkf [name=title]', 'صباغة داخلية فاخرة'); await q.selectOption('#wkf [name=cat]', 'صباغة'); await q.selectOption('#wkf [name=pmode]', 'للمتر المربع (م²)'); await q.fill('#wkf [name=price]', '40');
      await q.setInputFiles('#svc-file', { name: 'a.webp', mimeType: 'image/webp', buffer: IMG }); await q.waitForTimeout(1500); await q.click('#wk-save'); await q.waitForTimeout(1800); } catch (e) { console.log('work', e.message.split('\n')[0]); }
    await go(q, '#/works', 1600); await shot(q, 'w01-works');
    await go(q, '#/finishing/svc', 2000); await shot(q, 'w03-services'); // v333: التبويب الأول ولا «القريبين مني»
    await tap(q, '.svc-card, [data-svc]', 1500); await shot(q, 'w03b-service');
    await q.context().close(); }

  await b.close();
  console.log('صور:', n, '· أخطاء الصفحة:', [...new Set(errs)].slice(0, 8));
})();
