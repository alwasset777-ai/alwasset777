// v265: منير بالعربية الفصحى فكل بلاصة — الافتراضي «ar»، الدارجة القديمة كتتحول مرة وحدة، الترحيب بالعدد الصحيح،
// اللعبة «وصلة العقار» كتصيفط «ar» وكتهضر بالفصحى، والعرض الأوتوماتيكي كيقرا بالفصحى
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const DARIJA = /(شنو|واش|كيفاش|دابا|ديال|باش|غادي|سولني|كيفكر|صيفط|عاود|بزاف|ماشي)/;
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }); const bad = [], errs = [];
  // 1) التطبيق: مستعمل كان مختار الدارجة ← كيتحول للفصحى مرة وحدة، والطلب كيمشي بـ lang: 'ar'
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const sent = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg/, r => r.abort()); await F.install(p);
    await p.route(/rest\/v1\/w777_agent_config/, r => r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }));
    await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (bd.ping || bd.tts !== undefined) return r.fulfill({ json: { ok: true } });
      sent.push(bd); r.fulfill({ json: { content: [{ type: 'text', text: 'لديك عقاران متاحان.' }], stop_reason: 'end_turn' } }); });
    await p.goto(BASE); await F.login(p, BASE);
    await p.evaluate(() => { localStorage.removeItem('w777_fusha'); localStorage.w777_agent_lang = 'darija'; }); await p.goto(BASE + '#/properties'); await p.reload(); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => ({ lang: localStorage.w777_agent_lang, flag: localStorage.w777_fusha }));
    if (st.lang !== 'ar' || st.flag !== '1') bad.push('migration ' + JSON.stringify(st));
    await p.click('#agent-fab'); await p.waitForTimeout(800);
    const hi = await p.$eval('#ag-body .ag-msg.bot', e => e.textContent);
    if (DARIJA.test(hi) || !/(صباح|مساء) الخير/.test(hi)) bad.push('hello ' + hi.slice(0, 100));
    const sel = await p.$eval('#ag-lang', e => e.value); if (sel !== 'ar') bad.push('select ' + sel);
    await p.fill('#ag-text', 'شحال من عقار عندي؟'); await p.evaluate(() => document.getElementById('ag-form').requestSubmit());
    for (let i = 0; i < 20 && !sent.length; i++) await p.waitForTimeout(300);
    if ((sent[0] || {}).lang !== 'ar') bad.push('sent lang ' + (sent[0] || {}).lang);
    // الدارجة باقية اختيار: إلا اختارها ما كتتبدلش من بعد
    await p.selectOption('#ag-lang', 'darija'); await p.waitForTimeout(500); await p.reload(); await p.waitForTimeout(1500);
    if (await p.evaluate(() => localStorage.w777_agent_lang) !== 'darija') bad.push('darija choice not kept');
    // العدد مع المعدود فالفصحى
    const nums = await p.evaluate(() => [1, 2, 3, 10, 11, 25, 100].map(n => window.W777_TEST && window.W777_TEST.arN ? window.W777_TEST.arN(n, ['عقار واحد', 'عقاران', 'عقارات', 'عقارًا', 'عقار']) : null));
    if (nums.join('|') !== 'عقار واحد|عقاران|3 عقارات|10 عقارات|11 عقارًا|25 عقارًا|100 عقار') bad.push('arN ' + nums.join('|'));
    await c.close();
  }
  // 2) اللعبة «وصلة العقار»: الواجهة ومنير بالفصحى + lang: 'ar' للسيرفر
  for (const url of [BASE + 'game.html', BASE + '#/game/wasla']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); let sent = null;
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic/, r => r.abort());
    await p.route(/functions\/v1\/w777-agent/, r => { const bd = JSON.parse(r.request().postData() || '{}'); if (!bd.game) return r.fulfill({ json: { ok: true } }); sent = bd; r.fulfill({ status: 200, contentType: 'text/event-stream', body: 'data: {"t":"كلمة النافذة تعني فتحة في الجدار."}\n\ndata: [DONE]\n\n' }); });
    await p.route(/supabase\.co\/(rest|auth)/, r => r.abort());
    await p.addInitScript(() => { localStorage.w777_wasla = JSON.stringify({ lang: 'ar', seenHow: 1 }); localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; });
    await p.goto(url); await p.waitForTimeout(1800);
    await p.click('[data-g="0"]'); await p.waitForTimeout(300); await p.click('.wl-c.sel'); await p.waitForTimeout(300); await p.click('[data-ask]'); await p.waitForTimeout(500);
    const ui = await p.evaluate(() => document.body.innerText);
    const askBox = await p.evaluate(() => { const m = [...document.querySelectorAll('.wl-chat, .wl-modal, .modal, [class*=ask]')].map(e => e.innerText).join(' '); return m; });
    if (DARIJA.test(askBox)) bad.push('game darija ' + (askBox.match(DARIJA) || [])[0] + ' @' + url);
    if (!/اسألني/.test(ui)) bad.push('game hi @' + url);
    const chip = await p.$$eval('button', bs => bs.map(x => x.textContent).find(t => /اشرح لي هذه الكلمة/.test(t)));
    if (!chip) bad.push('chips @' + url);
    else { await p.evaluate(() => [...document.querySelectorAll('button')].find(x => /اشرح لي هذه الكلمة/.test(x.textContent)).click()); for (let i = 0; i < 20 && !sent; i++) await p.waitForTimeout(250); if (!sent || sent.lang !== 'ar') bad.push('game lang ' + (sent && sent.lang) + ' @' + url); }
    await c.close();
  }
  // 3) العرض الأوتوماتيكي: منير كيقرا بالفصحى
  {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage(); const said = [];
    p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(() => { localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1';
      window.speechSynthesis && (window.speechSynthesis.speak = u => { (window.__said = window.__said || []).push(u.text); }); });
    await p.route(/googleapis|gstatic|vercel\.app|unpkg|supabase\.co/, r => r.abort());
    await p.goto(BASE + '?demo=1&tour=1'); await p.waitForTimeout(9000);
    const s = await p.evaluate(() => (window.__said || []).join(' | '));
    if (s && DARIJA.test(s)) bad.push('tour darija ' + s.slice(0, 120));
    await c.close();
  }
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
