// v350: (1) صوت Azure: مربوط ← الدارجة كتمشي للخادم (الصوت الطبيعي) بلا صوت الجهاز، ومطفي ← صوت الجهاز؛ خانة Azure فـ«🔗 الربط» + الحفظ
// (2) ✍️ فاللوحة الكلاسيكية ملي الصوت مشعول ← خانة الكتابة؛ (3) منير ← فيشة «طلب جديد» معمّرة، التعديل، الحفظ ← created
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
function wav() { const sr = 24000, n = sr / 2, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin(i / 8) * 9000), 44 + i * 2); return b; }
async function run(b, azure) {
  const bad = [], out = {}, errs = [];
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
  p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => {
    localStorage.w777_man = '0'; localStorage.w777_agent_voice = '0'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_tashkeel = 'off';
    const V = [{ name: 'Maged', lang: 'ar-SA', localService: true }, { name: 'Microsoft Jamal Online (Natural) - Arabic (Morocco)', lang: 'ar-MA', localService: false }];
    window.__utt = [];
    const ss = { speaking: false, getVoices: () => V, cancel() {}, speak(u) { window.__utt.push({ text: u.text, lang: u.lang }); setTimeout(() => { u.onstart && u.onstart(); setTimeout(() => u.onend && u.onend(), 30); }, 5); }, onvoiceschanged: null };
    Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg|translate/, r => r.abort()); await F.install(p);
  const tts = [], secrets = [], toolRes = [];
  let mode = 'talk';
  await p.route(/functions\/v1\/w777-agent/, async r => {
    const j = JSON.parse(r.request().postData() || '{}');
    if (typeof j.tts === 'string') { tts.push({ lang: j.lang, t: j.tts }); return r.fulfill({ status: 200, headers: { 'content-type': 'audio/wav', 'x-tts': 'azure:ar-MA-JamalNeural:300', 'access-control-expose-headers': 'X-TTS' }, body: wav() }); }
    if (j.social) return r.fulfill({ json: { telegram: {}, meta: {}, azure: { ok: true, region: 'westeurope', moroccan: true } } });
    if (j.messages) {
      const last = j.messages[j.messages.length - 1];
      const tr = Array.isArray(last.content) && last.content.find(x => x.type === 'tool_result');
      if (tr) { toolRes.push(tr.content); return r.fulfill({ json: { content: [{ type: 'text', text: 'تسجّل الطلب ديالك، الوكالة غادي تعيط ليك.' }], stop_reason: 'end_turn' } }); }
      if (mode === 'req') return r.fulfill({ json: { content: [{ type: 'tool_use', id: 'tu1', name: 'create_request', input: { client_name: 'سعيد', phone: '0612345678', transaction: 'sale', property_type: 'apartment', city: 'مكناس', districts: 'حمرية', budget_max: 800000, bedrooms_min: 2, notes: 'طابق أول ولا تاني، مصعد' } }], stop_reason: 'tool_use' } });
      return r.fulfill({ json: { content: [{ type: 'text', text: 'كاين عندنا شقة زوينة فحمرية بجوج بيوت، والثمن ديالها 78 مليون. واش باغي تشوفها غدا فالصباح؟' }], stop_reason: 'end_turn' } });
    }
    return r.fulfill({ json: { ok: true } });
  });
  await p.route(/w777_agent_config/, r => r.request().method() === 'GET' ? r.fulfill({ json: [{ name: 'منير', photo: null, ai_enabled: true, azure_tts: azure }] }) : r.fulfill({ status: 204, body: '' }));
  await p.route(/rpc\/w777_set_secret/, r => { secrets.push(JSON.parse(r.request().postData() || '{}').n); return r.fulfill({ json: true }); });
  await p.goto(BASE); await p.waitForTimeout(600); await F.login(p, BASE);
  await p.evaluate(() => { sessionStorage.w777_gate = '1'; localStorage.w777_agent_lang = 'darija'; location.hash = '#/'; }); await p.reload(); await p.waitForTimeout(2500);
  await p.click('#agent-fab'); await p.waitForTimeout(800);
  await p.evaluate(() => { window.__utt = []; localStorage.w777_agent_voice = '1'; });
  await p.fill('#ag-text', 'بغيت شقة فحمرية'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(2500);
  out.tts = tts.length; out.utt = await p.evaluate(() => window.__utt.length);
  if (azure) { if (!tts.length || tts.some(x => x.lang !== 'darija')) bad.push('azure: no darija tts ' + JSON.stringify(tts)); if (out.utt) bad.push('azure: device voice used too: ' + out.utt); }
  else { if (tts.length) bad.push('no azure: cloud tts used ' + tts.length); if (!out.utt) bad.push('no azure: no device voice'); }
  if (azure) {
    // (2) ✍️: نسدّو ونعاودو نحلّو بالصوت مشعول ← اللوحة صوتية ← ✍️ ← الكتابة
    await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); }); await p.waitForTimeout(500);
    await p.click('#agent-fab'); await p.waitForTimeout(800);
    out.solo = await p.evaluate(() => document.querySelector('#agent-panel').classList.contains('ag-solo'));
    const wv = await p.isVisible('#ag-write');
    if (!out.solo) bad.push('panel not solo with voice on'); if (!wv) bad.push('✍️ hidden');
    else { await p.click('#ag-write'); await p.waitForTimeout(400); if (!(await p.isVisible('#ag-text'))) bad.push('✍️ → no text box'); out.wicon = await p.textContent('#ag-write'); }
    // (3) فيشة الطلب
    mode = 'req';
    await p.fill('#ag-text', 'سميتي سعيد، 0612345678'); await p.press('#ag-text', 'Enter'); await p.waitForTimeout(1500);
    const card = await p.evaluate(() => { const g = k => { const i = document.querySelector(`[data-rq="${k}"]`); return i ? i.value : null; }; return { name: g('client_name'), phone: g('phone'), tr: g('transaction'), type: g('property_type_ar'), city: g('city'), d: g('districts'), bud: g('budget_max'), bed: g('bedrooms_min'), notes: g('notes') }; });
    out.card = card;
    if (card.name !== 'سعيد' || card.phone !== '0612345678' || card.city !== 'مكناس' || card.d !== 'حمرية' || !/800/.test(card.bud || '') || card.bed !== '2' || !card.type) bad.push('request card ' + JSON.stringify(card));
    await p.fill('[data-rq="client_name"]', 'سعيد العلوي'); await p.fill('[data-rq="budget_max"]', '850 000');
    await p.screenshot({ path: process.env.SHOT || '/tmp/claude-0/-home-user/a8f7599f-b70e-5901-ac8f-688f4329abc5/scratchpad/v350/card.png' });
    await p.click('#rq-ok'); await p.waitForTimeout(1800);
    out.toolRes = toolRes;
    if (!toolRes.length || !/created/.test(JSON.stringify(toolRes))) bad.push('no created tool result ' + JSON.stringify(toolRes));
    const saved = await p.evaluate(async () => { const r = await window.W777_DB.all('requests'); const x = r.find(q => q.client && q.client.name === 'سعيد العلوي'); return x ? { b: x.budgetMax, c: x.city, d: x.districts, bed: x.bedroomsMin, n: x.notes } : null; }).catch(e => 'err ' + e.message);
    out.saved = saved;
    if (!saved || saved.b !== 850000 || saved.c !== 'مكناس' || saved.bed !== '2') bad.push('saved request ' + JSON.stringify(saved));
    // (1b) «🔗 الربط» ← خانة Azure + الحفظ
    await p.evaluate(() => { const x = document.querySelector('#ag-close'); x && x.click(); location.hash = '#/settings?s=office&lk=1'; }); await p.waitForTimeout(1800);
    const has = await p.waitForSelector('[data-lk="azure"]', { timeout: 8000 }).catch(() => null);
    if (!has) bad.push('no azure link item');
    else {
      await p.evaluate(() => { document.querySelector('[data-lk="azure"]').open = true; }); await p.waitForTimeout(300);
      await p.fill('[data-lks="azure_speech_key"]', 'a1B2c3D4e5F6a1B2c3D4e5F6a1B2c3D4'); await p.fill('[data-lks="azure_speech_region"]', 'WestEurope');
      await p.click('[data-lk-save="azure"]'); await p.waitForTimeout(1500);
      out.secrets = secrets; out.azSt = await p.textContent('#lk-auto-azure');
      if (!secrets.includes('azure_speech_key') || !secrets.includes('azure_speech_region')) bad.push('secrets not saved ' + JSON.stringify(secrets));
      if (!/🟢/.test(out.azSt || '')) bad.push('azure status ' + out.azSt);
      await p.fill('[data-lks="azure_speech_key"]', 'bad key!'); await p.click('[data-lk-save="azure"]'); await p.waitForTimeout(600);
      if (secrets.length !== 2) bad.push('bad key accepted');
    }
  }
  await c.close();
  return { azure, bad, out, errs };
}
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
  const r1 = await run(b, true), r2 = await run(b, false);
  console.log(JSON.stringify([r1, r2], null, 1)); await b.close();
  process.exit(r1.bad.length || r2.bad.length || r1.errs.length || r2.errs.length ? 1 : 0);
})();
