// v303: ☁️ جمل منير بصوت المدير فالسحابة — التسجيل كيترفع + اللائحة فـspeech.phrases (بلا تبديل نسخة الأصوات)، جهاز آخر كينزلها، المسح من الجميع
const { chromium } = require('playwright'); const F = require('../tuto/fake.cjs'); const BASE = 'http://localhost:8777/bureau/';
const SHOT = process.env.SHOT;
const wav = () => { const n = 4800, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(24000, 24); b.writeUInt32LE(48000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); return b; };
(async () => {
  const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--autoplay-policy=no-user-gesture-required', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const bad = [], errs = [];
  // السحابة المزيفة (مشتركة بين الجهازين)
  const cfg = { id: 1, name: 'منير', ai_enabled: true, socials: {}, speech: { v: 111, voice: 'Charon' } }; const files = {}, log = [];
  const dev = async () => {
    const c = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
    await c.grantPermissions(['microphone'], { origin: 'http://localhost:8777' });
    await c.addInitScript(() => { try { localStorage.w777_agent_voice = '1'; localStorage.w777_open_sound = '0'; localStorage.w777_guide_seen = '1'; localStorage.w777_guide_hide = '1'; localStorage.w777_tip_media = '1'; } catch (e) { /* */ } });
    const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(/googleapis|gstatic|vercel\.app|tile\.openstreetmap|unpkg/, r => r.abort()); await F.install(p);
    p.tts = [];
    await p.route(/\/rest\/v1\/w777_agent_config/, async r => {
      if (r.request().method() === 'PATCH') { const d = JSON.parse(r.request().postData() || '{}'); log.push(['patch', d.speech]); Object.assign(cfg, d); return r.fulfill({ status: 204, body: '' }); }
      return r.fulfill({ json: [cfg] });
    });
    await p.route(/\/storage\/v1\/object\/(authenticated\/)?w777-voice/, async r => {
      const m = r.request().method(), path = decodeURIComponent(new URL(r.request().url()).pathname.replace(/.*w777-voice\/?/, ''));
      if (m === 'POST') { files[path] = r.request().postDataBuffer(); log.push(['up', path, r.request().headers()['content-type']]); return r.fulfill({ json: { Key: path } }); }
      if (m === 'DELETE') { const d = JSON.parse(r.request().postData() || '{}'); (d.prefixes || []).forEach(x => delete files[x]); log.push(['del', d.prefixes]); return r.fulfill({ json: [] }); }
      log.push(['get', path]); return files[path] ? r.fulfill({ status: 200, headers: { 'content-type': 'audio/wav' }, body: wav() }) : r.fulfill({ status: 404, json: {} });
    });
    await p.route(/\/functions\/v1\/w777-agent/, async r => {
      const d = JSON.parse(r.request().postData() || '{}');
      if (typeof d.tts === 'string') { p.tts.push(d.tts); return r.fulfill({ status: 200, headers: { 'content-type': 'audio/wav' }, body: wav() }); }
      return r.fulfill({ json: { ok: true } });
    });
    await p.goto(BASE); await p.waitForTimeout(800); await F.login(p, BASE); await p.waitForTimeout(800);
    await p.reload(); await p.waitForTimeout(1500); // بحال التطبيق ملي كيتحل والحساب مفتوح
    return { c, p };
  };
  // 1) الجهاز الأول (المدير): سجّل جملة ← كترفع للسحابة
  const A = await dev(), p = A.p;
  await p.evaluate(() => { location.hash = '#/settings?s=office&sp=1'; }); await p.waitForTimeout(1800);
  if (!(await p.$('#sp-ph-t'))) { await p.click('#ag-speech'); await p.waitForTimeout(400); }
  await p.fill('#sp-ph-t', 'أهلًا وسهلًا بكم في مجموعة الوسيط');
  await p.click('#sp-ph-rec'); await p.waitForTimeout(1600); await p.click('#sp-ph-rec'); await p.waitForTimeout(1500);
  const up = log.find(x => x[0] === 'up'), ph = (cfg.speech.phrases || [])[0];
  if (!up || !/^ph\/ph[a-z0-9]+\.(webm|m4a|ogg|wav)$/.test(up[1]) || /;/.test(up[2] || '')) bad.push('upload ' + JSON.stringify(up));
  if (!ph || ph.text !== 'أهلًا وسهلًا بكم في مجموعة الوسيط' || ph.f !== (up || [])[1]) bad.push('phrases ' + JSON.stringify(cfg.speech));
  if (cfg.speech.v !== 111) bad.push('voice cache version changed ' + cfg.speech.v);
  if (!/☁️/.test(await p.textContent('#sp-ph'))) bad.push('no cloud mark');
  if (SHOT) await p.screenshot({ path: SHOT + '/v303-modal.png' });
  // «💾 حفظ» من بعد ما كيمسحش الجملة
  await p.click('#sp-save'); await p.waitForTimeout(700);
  if ((cfg.speech.phrases || []).length !== 1) bad.push('save dropped phrases');

  // 2) الجهاز الثاني: كينزل الجملة وكيقراها بصوت المدير (بلا طلب للخادم)
  const B = await dev(), q = B.p;
  await q.waitForTimeout(4500); await q.evaluate(() => window.W777_TEST.vcSync());
  if (!log.some(x => x[0] === 'get')) bad.push('device 2 did not download');
  const m = await q.evaluate(() => window.W777_TEST.agPhraseOf('أهلا وسهلا بكم في مجموعة الوسيط، تفضل'));
  if (!m || m.rest !== 'تفضل') bad.push('device 2 phrase ' + JSON.stringify(m && m.rest));
  await q.evaluate(() => { const V = window.W777_VOICE; V.start(); V.feed('أهلًا وسهلًا بكم في مجموعة الوسيط، هل تبحث عن شقة أو أرض أو فيلا في هذه المدينة الجميلة اليوم؟ '); V.flush(); });
  await q.waitForTimeout(1500);
  if (q.tts.some(t => /مجموعة الوسيط/.test(t)) || !q.tts.some(t => /تبحث عن شقة/.test(t))) bad.push('device 2 play ' + JSON.stringify(q.tts));
  await q.evaluate(() => window.W777_VOICE.stop());

  // 3) المسح من الجهاز الأول ← من السحابة، والجهاز الثاني كيمسحها ملي يتزامن
  await p.click('#sp-ph [data-hd]'); await p.waitForTimeout(900);
  if ((cfg.speech.phrases || []).length !== 0 || !log.some(x => x[0] === 'del')) bad.push('delete ' + JSON.stringify(cfg.speech.phrases));
  await q.reload(); await q.waitForTimeout(5000); await q.evaluate(() => window.W777_TEST.vcSync());
  const left = await q.evaluate(() => window.W777_TEST.agPhraseOf('أهلا وسهلا بكم في مجموعة الوسيط'));
  if (left) bad.push('device 2 still has deleted phrase');
  console.log(JSON.stringify({ bad, errs })); await b.close(); process.exit(bad.length || errs.length ? 1 : 0);
})();
