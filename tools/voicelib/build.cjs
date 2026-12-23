/* 🎙️ v359: مكتبة منير الصوتية — التحضير والتجميع
   node tools/voicelib/build.cjs texts          ← tools/voicelib/texts.json (كل الجمل + البصمة) + شحال ناقصين
   node tools/voicelib/build.cjs pack DIR VOICE ← DIR/<h>.mp3 (من التسجيل) ← docs/bureau/voice/<h>.mp3 + index.json
   التسجيل كيدوز بنفس خادم منير (w777-agent، body.tts) بنفس الصوت ديال speech.voice، بحساب تجريبي مؤقت كيتمسح من بعد. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), B = path.join(ROOT, 'docs', 'bureau'), OUT = path.join(B, 'voice');
global.window = {};
const V = require(path.join(B, 'voice-lib.js'));
require(path.join(B, 'guide-data.js')); require(path.join(B, 'academy-data.js'));
const app = fs.readFileSync(path.join(B, 'app.js'), 'utf8');
const grab = (re) => { const m = re.exec(app); if (!m) throw new Error('not found ' + re); return m[1]; };
const CONTRACTS = Function('return ' + grab(/const CONTRACTS = (\[[\s\S]*?\n  \]);/))();
const WN = Function('return ' + grab(/const WHATS_NEW = (\{[\s\S]*?\n  \});/))();
const BUILD = grab(/const APP_BUILD = '(v\d+)'/);
const hi = L => grab(new RegExp(L + ": \\{ hi: '([^']+)'"));
const ctx = { guide: window.W777_GUIDE, acad: window.W777_ACAD, contracts: CONTRACTS, news: WN[BUILD] || [], greet: { darija: hi('darija'), ar: hi('ar') } };
const mode = process.argv[2];
const idxF = path.join(OUT, 'index.json');
const idx = fs.existsSync(idxF) ? JSON.parse(fs.readFileSync(idxF, 'utf8')) : { clips: {} };
if (mode === 'texts') {
  const T = V.texts(ctx);
  fs.writeFileSync(path.join(__dirname, 'texts.json'), JSON.stringify(T));
  const miss = T.filter(x => !idx.clips[x.h]);
  console.log('texts', T.length, 'chars', T.reduce((a, x) => a + x.text.length, 0), 'missing', miss.length);
} else if (mode === 'pack') {
  const dir = process.argv[3], voice = process.argv[4] || idx.voice || 'Charon';
  fs.mkdirSync(OUT, { recursive: true });
  const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'texts.json'), 'utf8')), want = new Set(T.map(x => x.h));
  let n = 0;
  for (const f of fs.readdirSync(dir)) {
    const m = /^([0-9a-f]{16})\.mp3$/.exec(f); if (!m || !want.has(m[1])) continue;
    fs.copyFileSync(path.join(dir, f), path.join(OUT, f));
    const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(OUT, f)]).toString().trim();
    idx.clips[m[1]] = Math.round(d * 10) / 10; n++;
  }
  // الملفات اللي ما بقاتش فالنصوص كتتمسح
  for (const h of Object.keys(idx.clips)) if (!want.has(h)) { delete idx.clips[h]; try { fs.unlinkSync(path.join(OUT, h + '.mp3')); } catch (e) { /* */ } }
  idx.voice = voice; idx.at = new Date().toISOString().slice(0, 10); idx.n = Object.keys(idx.clips).length;
  fs.writeFileSync(idxF, JSON.stringify(idx));
  console.log('packed', n, 'total', idx.n, 'of', T.length);
}
