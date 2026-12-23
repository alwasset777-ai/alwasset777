// v362: 🎙️ «حضّر كاع العقارات» + 🔄 تبدّل الثمن ← التقديم كيتجدّد + 📺 «عرض للزبون» بصوت منير + ⬇️ خانات الرئيسية تحت العدّادات (الإعداد من vmem361)
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function pcm(sec, rate = 24000) { const n = Math.round(sec * rate), b = Buffer.alloc(n * 2); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(2 * Math.PI * 220 * i / rate) * 12000), i * 2); return b.toString('base64'); }
const ANS = ['مزيان، كاين عندنا شقة فحمرية بجوج بيوت. واش بغيتي تشوفها غدا؟', 'نهارك مبروك، أنا ديما هنا إلا احتاجيتي شي حاجة.'];
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] });
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }]; window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { if (String(u.text).trim()) window.__utt.push({ text: u.text, at: performance.now() }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const tts = []; let n = 0, tokQuota = false, toks = 0;
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (j.live_token) { toks++; if (tokQuota) return r.fulfill({ status: 429, json: { error: 'live_quota' } }); return r.fulfill({ json: { token: 'auth_tokens/t' + toks, model: 'gemini-3.1-flash-live-preview', try: 0, more: false } }); }
    if (typeof j.tts === 'string') { tts.push(j.tts); return r.fulfill({ status: 502, json: { error: 'tts', status: 429 } }); }
    if (typeof j.tashkeel_text === 'string') return r.fulfill({ json: { text: j.tashkeel_text, ok: true } });
    if (j.messages) return r.fulfill({ json: { content: [{ type: 'text', text: ANS[n++ % ANS.length] }], stop_reason: 'end_turn' } });
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_log_error/, r => { console.log('LOGERR', (r.request().postData() || '').slice(0, 400)); r.fulfill({ status: 204, body: '' }); });
  await p.route(/rpc\/w777_voice_hit/, r => r.fulfill({ status: 204, body: '' }));
  const sends = []; let ramble = false;
  await p.routeWebSocket(/generativelanguage\.googleapis\.com\/ws\//, ws => {
    const send = o => { try { ws.send(JSON.stringify(o)); } catch (e) { /* */ } };
    ws.onMessage(msg => {
      let m; try { m = JSON.parse(String(msg)); } catch (e) { return; }
      if (m.setup) { setTimeout(() => { try { ws.send(Buffer.from(JSON.stringify({ setupComplete: {} }))); } catch (e) { /* */ } }, 30); return; }
      if (!m.clientContent) return;
      const txt = m.clientContent.turns[0].parts[0].text.replace(/^[^«]*«|»$/g, '');
      sends.push(txt);
      const len = [...txt].length, sec = Math.max(0.6, len * 0.08), k = 4, said = ramble ? txt + ' الوسيط حلك بسيط ديما معاك' : txt;
      for (let i = 0; i < k; i++) setTimeout(() => send({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: pcm(sec / k) } }] } } }), 40 + i * 30);
      setTimeout(() => send({ serverContent: { outputTranscription: { text: said } } }), 120);
      setTimeout(() => send({ serverContent: { turnComplete: true } }), 220);
    });
  });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; localStorage.w777_vl_warm = '1'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  await p.evaluate(async () => { const DB = window.W777_DB, now = new Date().toISOString();
    await DB.saveRec('properties', { id: 'pq1', ref: 'W777-0911', type: 'apartment', transaction: 'rent', status: 'available', city: 'مكناس', district: 'المنزه', priceMin: 3500, area: 90, specs: { bedrooms: 2 }, owner: { name: 'مالك تجريبي', phone: '0600000000' }, createdAt: now, updatedAt: now, title: 'شقة' });
    if (window.W777_TEST.loadAll) await window.W777_TEST.loadAll(); });
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  const hits = () => p.evaluate(() => window.W777_TEST.vmHits());
  // نزيدو عقار ثاني متاح وعقار مباع (ما كيتحضّرش)
  await p.evaluate(async () => { const DB = window.W777_DB, now = new Date().toISOString();
    await DB.saveRec('properties', { id: 'pq2', ref: 'W777-0912', type: 'villa', transaction: 'sale', status: 'available', city: 'فاس', district: 'النرجس', priceMax: 2500000, area: 300, specs: { bedrooms: 4 }, createdAt: now, updatedAt: now, title: 'فيلا' });
    await DB.saveRec('properties', { id: 'pq3', ref: 'W777-0913', type: 'apartment', transaction: 'sale', status: 'sold', city: 'مكناس', priceMax: 600000, createdAt: now, updatedAt: now, title: 'مباعة' });
    await window.W777_TEST.loadAll(); });
  const waitQ = async () => { for (let i = 0; i < 40 && (await p.evaluate(() => window.W777_TEST.vmQ())); i++) await p.waitForTimeout(300); await p.waitForTimeout(800); };
  // (1) الإعدادات ← «🎙️ حضّر كاع العقارات»
  await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1800);
  out.st0 = await p.evaluate(() => window.W777_TEST.psState());
  if (out.st0.total !== 2 || out.st0.ready !== 0) bad.push('state0 ' + JSON.stringify(out.st0));
  if (!await p.$('#ps-go')) bad.push('no #ps-go');
  else {
    let s0 = sends.length; const t0 = tts.length;
    await p.click('#ps-go'); await p.waitForTimeout(500); await waitQ();
    out.all = { live: sends.slice(s0).map(x => x.slice(0, 26)), tts: tts.length - t0, st: await p.evaluate(() => window.W777_TEST.psState()) };
    if (out.all.live.length !== 2) bad.push('prep-all live sends ' + out.all.live.length);
    if (out.all.tts) bad.push('prep-all used TTS');
    if (out.all.st.ready !== 2) bad.push('prep-all ready ' + out.all.st.ready);
    await p.waitForTimeout(4500);
    out.stat = await p.textContent('#ps-stat');
    if (!/2\s*\/\s*2/.test(out.stat)) bad.push('ps-stat ' + out.stat);
    // مرة ثانية ← ما كيعاود والو
    s0 = sends.length; await p.click('#ps-go'); await p.waitForTimeout(1500);
    if (sends.length !== s0) bad.push('prep-all repeated ready ones');
  }
  // (2) تبدّل الثمن ← التقديم القديم كيتمسح والجديد كيتسجّل
  const oldSay = await p.evaluate(() => window.W777_TEST.propSay('pq1', 'darija'));
  await p.evaluate(() => { location.hash = '#/property/pq1/edit'; }); await p.waitForTimeout(1500);
  await p.fill('[name="priceMax"]', '4200'); await p.evaluate(() => { const i = document.querySelector('[name="priceMin"]'); i.value = '4200'; i.dispatchEvent(new Event('input', { bubbles: true })); });
  let s1 = sends.length;
  await p.click('button[type="submit"]:has-text("حفظ العقار")'); await p.waitForTimeout(3500); await waitQ();
  out.toast = await p.evaluate(() => [...document.querySelectorAll('.toast')].map(t => t.textContent).join(' | '));
  const newSay = await p.evaluate(() => window.W777_TEST.propSay('pq1', 'darija'));
  const ix = await p.evaluate(() => window.W777_TEST.vmIdx()), xs = Object.values(ix).map(v => v && v.x);
  out.redo = { newSay, sent: sends.slice(s1).map(x => x.slice(0, 40)), hasOld: xs.includes(oldSay), hasNew: xs.includes(newSay) };
  if (!/4\D?200/.test(newSay)) bad.push('price not changed ' + newSay);
  if (out.redo.hasOld) bad.push('old presentation still in memory');
  if (!out.redo.hasNew) bad.push('new presentation not recorded');
  // (3) «📺 عرض للزبون» ← منير كيقدّم من الذاكرة (بلا «القارئ» ولا صوت الجهاز)، 🔇 كيسكّت
  await p.evaluate(() => { location.hash = '#/property/pq1'; }); await p.waitForTimeout(1500);
  const h0 = await hits(); s1 = sends.length; await p.evaluate(() => { window.__utt = []; });
  await p.click('#p-pres'); await p.waitForTimeout(2200);
  out.pres = { btn: await p.isVisible('.pres-say'), label: await p.textContent('.pres-say').catch(() => ''), hits: (await hits()) - h0, live: sends.length - s1, utt: await p.evaluate(() => window.__utt.length) };
  if (!out.pres.btn) bad.push('no .pres-say');
  if (out.pres.hits < 1 || out.pres.live || out.pres.utt) bad.push('presentation voice not from memory ' + JSON.stringify(out.pres));
  if (out.pres.label.trim() !== '🔇') bad.push('pres label ' + out.pres.label);
  await p.click('.pres-say'); await p.waitForTimeout(300);
  if ((await p.textContent('.pres-say')).trim() !== '🔊') bad.push('hush toggle');
  await p.click('.pres-x'); await p.waitForTimeout(500);
  if (await p.$('.pres')) bad.push('presentation not closed');
  // (4) الرئيسية: الخانات تحت العدّادات
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(1800);
  out.home = await p.evaluate(() => { const hs = document.querySelector('.hboxes.hstats'), f = document.querySelector('#home-forgot'), w = document.querySelector('#home-wkp'), s = document.querySelector('#home-sreq');
    const after = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
    return { gauges: !!hs, forgotBelow: after(hs, f), wkpBelow: after(hs, w), sreqTop: after(s, hs), low: !!document.querySelector('.home-low #home-bk') }; });
  if (!out.home.gauges || !out.home.forgotBelow || !out.home.wkpBelow || !out.home.low) bad.push('home cards not under gauges ' + JSON.stringify(out.home));
  out.errs = errs.filter(e => !/ResizeObserver|Failed to fetch|ERR_INTERNET/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK vmem362');
})();
