// المرحلة 1 — مختبر الإنسان 3D (TalkingHead MIT + three.js 0.186 MIT)، صفحة منفصلة على التطبيق
const $ = s => document.querySelector(s);
const T0 = performance.now();
const stats = { load: 0, fps: 0, size: 0, err: '' };
const paint = () => {
  $('#stats').innerHTML = `⏱️ وقت التحميل: <b>${stats.load ? (stats.load / 1000).toFixed(1) + ' ث' : '…'}</b><br>` +
    `🎞️ الصور فالثانية: <b>${stats.fps || '…'}</b><br>` +
    `📦 حجم الإنسان: <b>${stats.size ? (stats.size / 1048576).toFixed(1) + ' ميغا' : '…'}</b>` +
    (stats.err ? '<br>⚠️ ' + stats.err.replace(/[<>&"]/g, '') : '');
};
paint();
window.W777_LAB = { stats, ready: false };

let head, LipsyncAr, LipsyncFr, LipsyncEn;
const AVATAR = 'avatar/agent-f.glb';

async function boot() {
  try {
    const m = await import('./vendor/talkinghead/talkinghead.bundle.js');
    ({ LipsyncAr, LipsyncFr, LipsyncEn } = m);
    head = new m.TalkingHead($('#avatar'), {
      cameraView: 'full',
      lipsyncModules: [],          // كنزيدوهم باليد (بلا import ديناميكي)
      lipsyncLang: 'ar',
      avatarMood: 'neutral',
      modelFPS: 30,
      modelPixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
      avatarIdleEyeContact: 0.4,
      avatarSpeakingEyeContact: 0.6,
      lightAmbientIntensity: 1.6,
      lightDirectIntensity: 22
    });
    head.lipsync = { ar: new LipsyncAr(), fr: new LipsyncFr(), en: new LipsyncEn() };
    try { const r = await fetch(AVATAR, { method: 'HEAD' }); stats.size = +r.headers.get('content-length') || 0; } catch (e) {}
    await head.showAvatar({ url: AVATAR, body: 'F', avatarMood: 'neutral', lipsyncLang: 'ar' }, ev => {
      if (ev.lengthComputable) $('#load').textContent = `⏳ ${Math.round(ev.loaded / ev.total * 100)}%`;
    });
    stats.load = performance.now() - T0;
    $('#load').remove();
    window.W777_LAB.ready = true;
    window.W777_LAB.head = head;
    paint();
    fpsLoop();
    setTimeout(() => mode('wave'), 400);
  } catch (e) {
    stats.err = 'ما تحمّلش: ' + (e && e.message || e);
    $('#load').textContent = '⚠️ ' + stats.err;
    window.W777_LAB.error = String(e && e.message || e);
    paint();
  }
}

function fpsLoop() {
  let n = 0, t = performance.now();
  const f = now => { n++; if (now - t >= 1000) { stats.fps = n; n = 0; t = now; paint(); } requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

// الحالات ديال منير ← حركات طبيعية
function mode(m) {
  if (!head) return;
  window.W777_LAB.mode = m;
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  switch (m) {
    case 'wave': head.setMood('happy'); head.playGesture('handup', 2.4); break;
    case 'welcome': head.setMood('happy'); head.playGesture('namaste', 2.4); break;
    case 'explain': head.setMood('happy'); head.playGesture('index', 3); break;
    case 'present': head.setMood('happy'); head.playGesture('side', 3, true); break;
    case 'think': head.setMood('neutral'); head.lookAt(null, null, 0); head.playGesture('shrug', 2); break;
    case 'listen': head.setMood('happy'); head.makeEyeContact(6000); break;
    case 'ok': head.setMood('happy'); head.playGesture('ok', 2.5); break;
  }
}

// الكلام بصوت الجهاز + الفم من الحروف (الأوقات تقديرية حسب طول كل كلمة)
const VTAG = { ar: 'ar', darija: 'ar-MA', fr: 'fr', en: 'en' };
function pickVoice(tag) {
  const vs = speechSynthesis.getVoices();
  const base = tag.slice(0, 2);
  return vs.find(v => v.lang.replace('_', '-').toLowerCase() === tag.toLowerCase()) ||
    vs.find(v => v.lang.toLowerCase().startsWith(base)) || null;
}
function speak(text, lang) {
  if (!head) return;
  stopSpeak();
  const ls = lang === 'darija' ? 'ar' : lang;
  const words = text.split(/\s+/).filter(Boolean);
  const cps = ls === 'ar' ? 13.5 : 14.5;
  const plain = w => w.replace(/[\u064B-\u0652\u0670]/g, '');
  let t = 0; const wt = [], wd = [];
  for (const w of words) {
    const d = Math.max(160, plain(w).length / cps * 1000);
    wt.push(t); wd.push(d); t += d + (/[.,،؟?!]$/.test(w) ? 260 : 40);
  }
  const ctx = head.audioCtx;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * (t + 300) / 1000), ctx.sampleRate);
  const go = () => {
    window.W777_LAB.spoken = (window.W777_LAB.spoken || 0) + 1;
    head.speakAudio({ audio: buf, words, wtimes: wt, wdurations: wd }, { lipsyncLang: ls });
  };
  if (window.speechSynthesis) {
    const u = new SpeechSynthesisUtterance(plain(text));
    u.lang = VTAG[lang]; const v = pickVoice(VTAG[lang]); if (v) u.voice = v;
    let started = false;
    u.onstart = () => { if (!started) { started = true; go(); } };
    setTimeout(() => { if (!started) { started = true; go(); } }, 900); // بلا صوت فالجهاز ← الفم بوحدو
    speechSynthesis.speak(u);
  } else go();
}
function stopSpeak() {
  try { speechSynthesis.cancel(); } catch (e) {}
  try { head && head.stopSpeaking(); } catch (e) {}
}

$('#modes').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) mode(b.dataset.m); });
$('#views').addEventListener('click', e => {
  const b = e.target.closest('[data-v]'); if (!b || !head) return;
  head.setView(b.dataset.v);
  document.querySelectorAll('#views button').forEach(x => x.classList.toggle('on', x === b));
});
const SAMPLE = {
  ar: 'مَرْحَبًا، أَنَا مُنِير، مُسَاعِدُكَ فِي مَجْمُوعَةِ الْوَسِيط. عِنْدَنَا شُقَّةٌ جَمِيلَةٌ فِي حَيِّ الْمَنْزَه.',
  darija: 'السلام، أنا منير ديال مجموعة الوسيط. عندنا واحد الشقة زوينة فالمنزه، واش بغيتي تشوفها؟',
  fr: "Bonjour, je suis Mounir, votre assistant du groupe Al Wasset. Nous avons un bel appartement à Menzah.",
  en: 'Hello, I am Mounir from Al Wasset group. We have a beautiful apartment in Menzah for you.'
};
$('#lang').addEventListener('change', e => { $('#txt').value = SAMPLE[e.target.value]; $('#txt').dir = /fr|en/.test(e.target.value) ? 'ltr' : 'rtl'; });
$('#say').addEventListener('click', () => { mode('explain'); speak($('#txt').value, $('#lang').value); });
$('#stop').addEventListener('click', stopSpeak);
document.addEventListener('visibilitychange', () => { if (!head) return; document.hidden ? head.stop() : head.start(); });

boot();
