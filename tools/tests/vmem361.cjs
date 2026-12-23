// v361 (مبني على v360): 🏠 تقديم العقار بالصوت + 🧠 لائحة الذاكرة + 🔁 بلا إنترنت — 🧠 «ذاكرة منير» + 🎙️ المكتبة كتتسجّل بصوت منير الطبيعي (Live) — ماشي بالصوت القديم (TTS) اللي كان كيطيح (0 / 332)
// (1) جواب بالصوت الطبيعي ← كل جملة تقالت كاملة كتتحفظ فالجهاز (w777-vlib + w777_vmem)
// (2) نفس الجواب مرة أخرى ← كيتقال من الذاكرة فالحين: بلا «القارئ»، بلا صوت الجهاز
// (3) جملة زاد فيها النموذج كلام من عندو ← ما كتتحفظش
// (4) «سجّل المكتبة دابا» ← التسجيل بالـLive (بلا TTS) والعدّاد كيطلع؛ الحد المجاني سالا ← «⏸️» فالإعدادات
// (5) التسمية «🎙️ صوت منير الطبيعي (فالحين)»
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
    await DB.saveRec('properties', { id: 'pq1', ref: 'W777-0911', type: 'apartment', transaction: 'rent', status: 'available', city: 'مكناس', district: 'المنزه', priceMin: 3500, area: 90, specs: { bedrooms: 2 }, createdAt: now, updatedAt: now, title: 'شقة' });
    if (window.W777_TEST.loadAll) await window.W777_TEST.loadAll(); });
  const send = async t => { const w = await p.isVisible('#ag-text'); if (!w && await p.isVisible('#ag-write')) { await p.click('#ag-write'); await p.waitForTimeout(300); } await p.fill('#ag-text', t); await p.press('#ag-text', 'Enter'); };
  const hits = () => p.evaluate(() => window.W777_TEST.vmHits());
  // (1) تقديم العقار كيتسجّل مسبقاً بالـLive
  out.say = await p.evaluate(() => window.W777_TEST.propSay('pq1', 'darija'));
  if (!/عندنا .*للكراء .*فالمنزه/.test(out.say) || !/3\D?500/.test(out.say)) bad.push('propSay text ' + out.say);
  let s0 = sends.length, t0 = tts.length;
  await p.evaluate(() => window.W777_TEST.propPrep('pq1'));
  for (let i = 0; i < 30 && (await p.evaluate(() => window.W777_TEST.vmQ())); i++) await p.waitForTimeout(300);
  await p.waitForTimeout(800);
  const ix = await p.evaluate(() => window.W777_TEST.vmIdx());
  out.prep = { live: sends.slice(s0).map(x => x.slice(0, 30)), tts: tts.length - t0, saved: Object.values(ix).filter(v => v && v.x && /عندنا/.test(v.x)).length };
  if (!out.prep.live.length) bad.push('presentation not sent to live');
  if (out.prep.tts) bad.push('presentation used TTS');
  if (!out.prep.saved) bad.push('presentation not in memory');
  // (2) صفحة العقار ← «🔊 منير يقدّمو» من الذاكرة
  await p.evaluate(() => { location.hash = '#/property/pq1'; }); await p.waitForTimeout(1500);
  if (!await p.isVisible('#p-say')) bad.push('no #p-say button');
  else {
    s0 = sends.length; const h0 = await hits(); await p.evaluate(() => { window.__utt = []; });
    await p.click('#p-say'); await p.waitForTimeout(1500);
    out.page = { live: sends.length - s0, hits: (await hits()) - h0, utt: await p.evaluate(() => window.__utt.length) };
    if (out.page.live || out.page.utt || out.page.hits < 1) bad.push('property voice not from memory ' + JSON.stringify(out.page));
  }
  // (3) 🔁 بلا إنترنت
  await p.evaluate(() => { location.hash = '#/'; }); await p.waitForTimeout(800);
  await p.click('#agent-fab'); await p.waitForTimeout(1200);
  s0 = sends.length; n = 0;
  await send('بغيت شقة فحمرية'); await p.waitForTimeout(5000);
  if (sends.length - s0 < 1) bad.push('answer not via live');
  await c.setOffline(true); s0 = sends.length; const h1 = await hits(); await p.evaluate(() => { window.__utt = []; });
  const ag = await p.$$('.ag-again'); out.againBtns = ag.length;
  if (!ag.length) bad.push('no again button');
  else { await ag[ag.length - 1].click(); await p.waitForTimeout(2000); }
  out.again = { live: sends.length - s0, hits: (await hits()) - h1, utt: await p.evaluate(() => window.__utt.length) };
  if (out.again.live || out.again.utt || out.again.hits < 1) bad.push('again offline not from memory ' + JSON.stringify(out.again));
  await c.setOffline(false);
  // (4) الإعدادات: اللائحة، سمع، مسح
  await p.evaluate(() => { const x = document.querySelector('#ag-close'); if (x) x.click(); }); await p.waitForTimeout(800); await p.evaluate(() => { location.hash = '#/settings?s=office'; }); await p.waitForTimeout(1500);
  out.dbg = await p.evaluate(() => ({ h: location.hash, st: !!document.querySelector('#vl-stat'), chips: !!document.querySelector('#ag-vmode-set') })); if (!await p.$('#vm-box')) bad.push('no #vm-box');
  else {
    await p.evaluate(() => { const d = document.querySelector('#vm-box'); d.open = true; d.dispatchEvent(new Event('toggle')); }); await p.waitForTimeout(400);
    const rows = await p.$$eval('.vm-row', r => r.map(x => x.textContent.trim().slice(0, 30))); out.rows = rows;
    if (rows.length < 2) bad.push('memory list rows ' + rows.length);
    const h2 = await hits(); await p.click('.vm-row [data-vmplay]'); await p.waitForTimeout(800);
    if ((await hits()) - h2 < 1) bad.push('list play not from memory');
    const n0 = await p.evaluate(() => Object.keys(window.W777_TEST.vmIdx()).length);
    await p.click('.vm-row [data-vmdel]'); await p.waitForTimeout(600);
    const n1 = await p.evaluate(() => Object.keys(window.W777_TEST.vmIdx()).length);
    out.del = [n0, n1]; if (n1 !== n0 - 1) bad.push('delete failed ' + n0 + '>' + n1);
    if ((await p.$$('.vm-row')).length !== rows.length - 1) bad.push('list not refreshed after delete');
  }
  out.errs = errs.filter(e => !/ResizeObserver|Failed to fetch|ERR_INTERNET/.test(e)); if (out.errs.length) bad.push('errors ' + out.errs.join(' ; '));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
  if (bad.length) { console.log('FAIL', bad); process.exit(1); } console.log('OK vmem361');
})();
