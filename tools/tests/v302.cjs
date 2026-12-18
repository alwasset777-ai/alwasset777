// v302: ذاكرة الصوت ديال منير — قاموس النطق، الصوت المختار، الحفظ فالجهاز (بلا طلب ثاني)، الجمل المسجّلة، والأداة learn_speech
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const wav = () => { const n = 4800, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(24000, 24); b.writeUInt32LE(48000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required'] }); const bad = [], errs = [];
  const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { try { localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_tip_media = '1'; localStorage.w777_agent_cfg = JSON.stringify({ name: 'منير', ai_enabled: true, speech: {} }); } catch (e) { /* */ } });
  const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
  let cfg = { id: 1, name: 'منير', ai_enabled: true, socials: {}, speech: {} }; const patches = [], tts = [];
  await p.route(/\/rest\/v1\/w777_agent_config/, async r => {
    if (r.request().method() === 'PATCH') { const d = JSON.parse(r.request().postData() || '{}'); patches.push(d); Object.assign(cfg, d); return r.fulfill({ status: 204, body: '' }); }
    return r.fulfill({ json: [cfg] });
  });
  await p.route(/\/functions\/v1\/w777-agent/, async r => {
    const d = JSON.parse(r.request().postData() || '{}');
    if (typeof d.tts === 'string') { tts.push(d); return r.fulfill({ status: 200, headers: { 'content-type': 'audio/wav' }, body: wav() }); }
    return r.fulfill({ json: { ok: true } });
  });
  await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(1200);

  // 1) قاعدة النطق: الكلمة بالتشكيل ولا بـ«و»، بلا ما تمس كلمة أطول
  const u = await p.evaluate(() => { const T = window.W777_TEST; return { a: T.agPron('مرحبا في مكناس ومَكْنَاسَ ومكناسة', [['مكناس', 'مِكْنَاس']]), v: T.agVoiceFor(100), w: T.agVoiceFor(220) }; });
  if (u.a !== 'مرحبا في مِكْنَاس ومِكْنَاس ومكناسة') bad.push('pron ' + u.a);
  if (!u.v.includes('Algenib') || !u.w.includes('Kore')) bad.push('voiceFor ' + JSON.stringify(u));

  // 2) الإعدادات ← النافذة: 10 أصوات، ▶️ كيطلب الصوت المختار، زيد قاعدة، طريقة الكلام، حفظ
  await p.evaluate(() => { location.hash = '#/settings?s=office&sp=1'; }); await p.waitForTimeout(1800);
  if (!(await p.$('#sp-voices'))) { await p.click('#ag-speech').catch(() => bad.push('no #ag-speech')); await p.waitForTimeout(400); }
  if ((await p.$$('#sp-voices .sp-v')).length !== 10) bad.push('voices ' + (await p.$$('#sp-voices .sp-v')).length);
  await p.click('[data-play=Orus]'); await p.waitForTimeout(600);
  if (!tts.some(x => x.voice === 'Orus')) bad.push('preview voice ' + JSON.stringify(tts.map(x => x.voice)));
  await p.check('[name=spv][value=Orus]');
  await p.fill('#sp-w', 'مكناس'); await p.fill('#sp-s', 'مِكْنَاس'); await p.click('#sp-add');
  if (!/مكناس/.test(await p.textContent('#sp-pron'))) bad.push('rule not listed');
  await p.fill('#sp-style', 'تكلّم بهدوء وبجمل قصيرة');
  if (SHOT) await p.screenshot({ path: SHOT + '/v302-modal.png' });
  await p.click('#sp-save'); await p.waitForTimeout(700);
  const sv = (patches[patches.length - 1] || {}).speech || {};
  if (sv.voice !== 'Orus' || !(sv.pron || []).length || sv.pron[0][1] !== 'مِكْنَاس' || !sv.v || sv.precise !== true || !/بهدوء/.test(sv.style || '')) bad.push('save ' + JSON.stringify(sv));
  await p.keyboard.press('Escape'); await p.evaluate(() => document.querySelectorAll('.modal-bg').forEach(x => x.remove()));

  // 3) منير كيتعلم: learn_speech بالتأكيد ← قاعدة ثانية؛ الإلغاء ← cancelled
  const pr = p.evaluate(() => window.W777_TEST.agTool('learn_speech', { word: 'W777', say: 'الوسيط سبعة سبعة سبعة', note: 'قل درهم بدل DH' }));
  await p.waitForSelector('#cf-ok', { timeout: 5000 }); await p.click('#cf-ok'); const r1 = await pr;
  const sp2 = (patches[patches.length - 1] || {}).speech || {};
  if (!r1.saved || (sp2.pron || []).length !== 2 || !/درهم/.test(sp2.style || '') || !/بهدوء/.test(sp2.style || '')) bad.push('learn ' + JSON.stringify(r1) + JSON.stringify(sp2));
  const pr2 = p.evaluate(() => window.W777_TEST.agTool('learn_speech', { word: 'x', say: 'y' }));
  await p.waitForSelector('#cf-ok'); await p.click('.modal [data-close]'); const r2 = await pr2;
  if (!r2.cancelled) bad.push('cancel ' + JSON.stringify(r2));

  // 4) الحفظ فالجهاز: نفس الجملة مرتين ← طلب واحد فقط، فيه نسخة الذاكرة sv
  const say = async t => p.evaluate(t => { const V = window.W777_VOICE; V.start(); V.feed(t); V.flush(); }, t);
  const T1 = 'مرحبًا بكم في مكتب الوسيط، هذه جملةٌ للتجربة الطويلة بما يكفي لتُقرأ كاملة الآن. ';
  tts.length = 0; await say(T1); await p.waitForTimeout(1500);
  const n1 = tts.length; if (n1 !== 1 || !tts[0].sv) bad.push('first read ' + JSON.stringify(tts.map(x => [x.tts && x.tts.slice(0, 20), x.sv])));
  await p.evaluate(() => window.W777_VOICE.stop()); tts.length = 0; await say(T1); await p.waitForTimeout(1500);
  if (tts.length !== 0) bad.push('not cached, requests ' + tts.length);
  await p.evaluate(() => window.W777_VOICE.stop());

  // 5) جملة مسجّلة بصوت المدير: الجملة كتبدا بيها ← ما كتمشيش للخادم، غير الباقي
  await p.evaluate(async (b64) => {
    const b = new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: 'audio/wav' });
    await new Promise((ok, ko) => { const q = indexedDB.open('w777_voice', 1); q.onupgradeneeded = () => q.result.createObjectStore('ph', { keyPath: 'id' }); q.onsuccess = () => { const t = q.result.transaction('ph', 'readwrite'); t.objectStore('ph').put({ id: 'ph1', text: 'أهلًا وسهلًا بكم في مجموعة الوسيط', blob: b }); t.oncomplete = ok; t.onerror = ko; }; q.onerror = ko; });
    await window.W777_TEST.vcLoad();
  }, wav().toString('base64'));
  const ph = await p.evaluate(() => window.W777_TEST.agPhraseOf('أهلا وسهلا بكم في مجموعة الوسيط، كيف يمكنني مساعدتك اليوم؟'));
  if (!ph || ph.rest !== 'كيف يمكنني مساعدتك اليوم؟') bad.push('phrase ' + JSON.stringify(ph && ph.rest));
  tts.length = 0; await say('أهلًا وسهلًا بكم في مجموعة الوسيط، هل تبحث عن شقة أو أرض أو فيلا في هذه المدينة الجميلة اليوم؟ ');
  await p.waitForTimeout(1500);
  if (tts.some(x => /مجموعة الوسيط/.test(x.tts)) || !tts.some(x => /تبحث عن شقة/.test(x.tts))) bad.push('phrase play ' + JSON.stringify(tts.map(x => x.tts)));
  await p.evaluate(() => window.W777_VOICE.stop());

  // 6) «اكتشف التطبيق» فيه الخانة
  await p.evaluate(() => { location.hash = '#/explore'; }); await p.waitForTimeout(900);
  // v328 (R10 «نلغيوه»): الخانة تحيدات من «اكتشف»، الرابط ?sp=1 باقي للمدير
  if (await p.$('a[href="#/settings?s=office&sp=1"]')) bad.push('explore link should be removed (v328)');
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
