/* 🧍 v329: منير 3D — إنسان واقف ببدلة أنيقة (three.js، فابور، فالجهاز بلا خادم).
   الجسم مجسّم بالضوء والظل (البدلة، القميجة، الكرافاطة، الصباط) بمفاصل حقيقية (الكتف، الكوع، اليد، الصوابع، الصدر، الحوض)،
   والوجه الحي (الفم، النظارات) كيبقى هو نفسو فوق الرقبة (DOM) — هاد الملف كيعطي فين يتحط (head()).
   الحالات: idle (واقف كيتنفس)، explain (كيشرح بيديه)، teach (المعلم: كيشير بالصبع)، present («ها هي»: كيقدّم بيدو للنافذة)،
   think (كيفكر: اليد تحت الدقن)، listen (كيسمع: مايل شوية)، wave (كيسلّم). */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/three-room-env.js'; // v330: انعكاسات غرفة حقيقية (القماش، الصباط، الجلد)

const C = { suit: 0x222a38, suitHi: 0x313b4d, shirt: 0xf3f5f8, tie: 0xc8102e, skin: 0xb9785a, shoe: 0x0c0c0e, sole: 0x2a1c14, button: 0x0f1218, square: 0xffffff };

export function createMan(canvas, opt = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.98;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50);
  // الضوء: سماء + ضوء رئيسي من القدام فوق + ضوء من الخلف كيبيّن الحواشي (3D)
  // v330: ضوء «استوديو» حقيقي (انعكاسات الغرفة) باش البدلة والجلد والصباط يبانو مجسّمين
  try { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32; pm.dispose(); } catch (e) { /* */ }
  scene.add(new THREE.HemisphereLight(0xffffff, 0x5a4a40, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-1.6, 3, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xd8e4ff, 0.7); fill.position.set(2.5, 1.2, 2); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xfff1d6, 2.2); rim.position.set(0.5, 2.2, -3); scene.add(rim);

  // v330: نسيج الصوف (twill مايل) — bump صغير كيبيّن الثوب
  const wool = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const d = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const v = 128 + 52 * Math.sin((x + y) * 0.9) + (Math.random() - 0.5) * 60; const i = (y * 128 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t; })();
  const M = {
    suit: new THREE.MeshPhysicalMaterial({ color: C.suit, roughness: 0.66, sheen: 0.85, sheenColor: new THREE.Color(0x6b7c9c), sheenRoughness: 0.42, bumpMap: wool, bumpScale: 0.35 }),
    lapel: new THREE.MeshPhysicalMaterial({ color: C.suitHi, roughness: 0.38, sheen: 0.6, sheenColor: new THREE.Color(0x8fa2c4), sheenRoughness: 0.3 }),
    shirt: new THREE.MeshStandardMaterial({ color: C.shirt, roughness: 0.55 }),
    tie: new THREE.MeshPhysicalMaterial({ color: C.tie, roughness: 0.32, sheen: 1, sheenColor: new THREE.Color(0xff6a6a), clearcoat: 0.3 }),
    skin: new THREE.MeshPhysicalMaterial({ color: C.skin, roughness: 0.5, sheen: 0.4, sheenColor: new THREE.Color(0xffc9a8), sheenRoughness: 0.6 }),
    shoe: new THREE.MeshPhysicalMaterial({ color: C.shoe, roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08 }),
    sole: new THREE.MeshStandardMaterial({ color: C.sole, roughness: 0.8 }),
    button: new THREE.MeshPhysicalMaterial({ color: C.button, roughness: 0.25, clearcoat: 1 }),
    sq: new THREE.MeshStandardMaterial({ color: C.square, roughness: 0.5 }),
    red: new THREE.MeshStandardMaterial({ color: C.tie, roughness: 0.45 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.3, metalness: 0.8 }),
  };
  const mesh = (g, m, p) => { const o = new THREE.Mesh(g, m); if (p) o.position.set(...p); return o; };
  const grp = (p) => { const g = new THREE.Group(); if (p) g.position.set(...p); return g; };

  // ---------- الهيكل ----------
  const root = grp(); scene.add(root);
  const hips = grp([0, 0.95, 0]); root.add(hips);
  const spine = grp([0, 0.02, 0]); hips.add(spine);
  const chest = grp([0, 0.22, 0]); spine.add(chest);
  const neck = grp([0, 0.33, 0]); chest.add(neck);
  const headAnchor = grp([0, 0.05, 0.012]); neck.add(headAnchor); // الدقن

  // الجاكيطة: شكل دائري (lathe) مسطّح من القدام/الخلف
  const prof = [[0.001, -0.36], [0.172, -0.36], [0.178, -0.3], [0.17, -0.18], [0.158, -0.08], [0.17, 0.04], [0.182, 0.14], [0.19, 0.22], [0.188, 0.27], [0.165, 0.31], [0.12, 0.335], [0.07, 0.345], [0.001, 0.35]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const torsoG = new THREE.LatheGeometry(prof, 48); torsoG.scale(1, 1, 0.62);
  const torso = mesh(torsoG, M.suit); chest.add(torso);
  const frontZ = (r) => r * 0.62; // سطح الصدر القدامي
  // الكتفين (حشوة)
  for (const s of [-1, 1]) { const sh = mesh(new THREE.SphereGeometry(0.064, 24, 16), M.suit, [s * 0.178, 0.25, 0]); sh.scale.set(1, 0.8, 0.95); chest.add(sh); }
  // القميجة (V) + الكرافاطة + الفيست (lapels)
  const vShape = new THREE.Shape(); vShape.moveTo(-0.065, 0.335); vShape.lineTo(0.065, 0.335); vShape.lineTo(0, 0.05); vShape.lineTo(-0.065, 0.335);
  const vee = mesh(new THREE.ShapeGeometry(vShape), M.shirt, [0, 0, frontZ(0.2) + 0.004]); vee.rotation.x = -0.12; chest.add(vee);
  const tieS = new THREE.Shape(); tieS.moveTo(-0.017, 0.3); tieS.lineTo(0.017, 0.3); tieS.lineTo(0.026, 0.1); tieS.lineTo(0, 0.07); tieS.lineTo(-0.026, 0.1); tieS.lineTo(-0.017, 0.3);
  const tie = mesh(new THREE.ExtrudeGeometry(tieS, { depth: 0.008, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), M.tie, [0, 0, frontZ(0.2) + 0.006]); tie.rotation.x = -0.12; chest.add(tie);
  const knot = mesh(new THREE.CylinderGeometry(0.02, 0.013, 0.032, 12), M.tie, [0, 0.302, frontZ(0.2) + 0.01]); knot.rotation.x = -0.12; knot.scale.set(1, 1, 0.6); chest.add(knot);
  // جناحين ديال الياقة البيضاء حدا العقدة
  for (const s of [-1, 1]) { const cw = new THREE.Shape(); cw.moveTo(0, 0.345); cw.lineTo(s * 0.06, 0.34); cw.lineTo(s * 0.022, 0.285); cw.lineTo(0, 0.345); const c = mesh(new THREE.ExtrudeGeometry(cw, { depth: 0.004, bevelEnabled: false }), M.shirt, [0, 0, frontZ(0.2) + 0.012]); c.rotation.x = -0.12; chest.add(c); }
  for (const s of [-1, 1]) {
    const L = new THREE.Shape();
    L.moveTo(s * 0.066, 0.34); L.lineTo(s * 0.11, 0.33); L.lineTo(s * 0.13, 0.24); L.lineTo(s * 0.16, 0.25); L.lineTo(s * 0.12, 0.17); L.lineTo(s * 0.006, 0.045); L.lineTo(s * 0.066, 0.34);
    const lap = mesh(new THREE.ExtrudeGeometry(L, { depth: 0.01, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), M.lapel, [0, 0, frontZ(0.2) - 0.002]);
    lap.rotation.x = -0.12; lap.rotation.y = s * 0.18; chest.add(lap);
  }
  // الأزرار + الجيب + المنديل + الشارة الذهبية
  for (const y of [0.0, -0.11]) { const b = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16), M.button, [0, y, frontZ(0.165) + 0.004]); b.rotation.x = Math.PI / 2; chest.add(b); }
  const pocket = mesh(new THREE.BoxGeometry(0.075, 0.008, 0.01), M.lapel, [0.105, 0.16, frontZ(0.19) - 0.01]); pocket.rotation.y = 0.35; chest.add(pocket);
  const sq = mesh(new THREE.ConeGeometry(0.02, 0.03, 3), M.sq, [0.095, 0.178, frontZ(0.19) - 0.01]); chest.add(sq);
  const sq2 = mesh(new THREE.ConeGeometry(0.014, 0.026, 3), M.red, [0.118, 0.175, frontZ(0.19) - 0.012]); chest.add(sq2);
  const pin = mesh(new THREE.SphereGeometry(0.008, 12, 8), M.gold, [-0.1, 0.22, frontZ(0.2) + 0.02]); chest.add(pin);
  // الرقبة + الياقة البيضاء
  neck.add(mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.1, 20), M.skin, [0, 0.02, 0]));
  const collar = mesh(new THREE.CylinderGeometry(0.064, 0.07, 0.045, 24, 1, true), M.shirt, [0, -0.005, 0]); collar.material = M.shirt.clone(); collar.material.side = THREE.DoubleSide; neck.add(collar);

  // ---------- الذراعين ----------
  const arms = {};
  for (const [side, s] of [['R', -1], ['L', 1]]) { // R = اليمين ديالو (يسار الشاشة)
    const sh = grp([s * 0.19, 0.24, 0]); chest.add(sh);
    sh.add(mesh(new THREE.CapsuleGeometry(0.054, 0.22, 8, 16), M.suit, [0, -0.15, 0]));
    const el = grp([0, -0.3, 0]); sh.add(el);
    el.add(mesh(new THREE.CapsuleGeometry(0.047, 0.2, 8, 16), M.suit, [0, -0.12, 0]));
    el.add(mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.03, 16), M.shirt, [0, -0.25, 0]));
    const wr = grp([0, -0.27, 0]); el.add(wr);
    const palm = mesh(new THREE.SphereGeometry(0.04, 20, 14), M.skin, [0, -0.045, 0]); palm.scale.set(0.95, 1.25, 0.55); wr.add(palm);
    const fingers = [];
    for (let i = 0; i < 4; i++) {
      const f = grp([(i - 1.5) * 0.017 * -s, -0.088, 0]); wr.add(f);
      f.add(mesh(new THREE.CapsuleGeometry(0.0085, 0.035 - Math.abs(i - 1.5) * 0.004, 4, 8), M.skin, [0, -0.022, 0]));
      fingers.push(f);
    }
    const th = grp([-s * 0.033, -0.04, 0.015]); wr.add(th);
    th.add(mesh(new THREE.CapsuleGeometry(0.01, 0.03, 4, 8), M.skin, [0, -0.02, 0])); th.rotation.z = s * 0.5;
    arms[side] = { sh, el, wr, fingers, th, s };
  }
  // ---------- الرجلين والصباط ----------
  const legs = {};
  for (const [side, s] of [['R', -1], ['L', 1]]) {
    const hp = grp([s * 0.09, -0.02, 0]); hips.add(hp);
    hp.add(mesh(new THREE.CylinderGeometry(0.083, 0.066, 0.46, 20), M.suit, [0, -0.23, 0]));
    const kn = grp([0, -0.46, 0]); hp.add(kn);
    kn.add(mesh(new THREE.SphereGeometry(0.066, 16, 12), M.suit, [0, 0, 0]));
    kn.add(mesh(new THREE.CylinderGeometry(0.064, 0.058, 0.42, 20), M.suit, [0, -0.21, 0]));
    const an = grp([0, -0.43, 0]); kn.add(an);
    const shoe = mesh(new THREE.CapsuleGeometry(0.046, 0.12, 8, 16), M.shoe, [0, -0.02, 0.045]); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1, 0.75); an.add(shoe);
    const sole = mesh(new THREE.BoxGeometry(0.095, 0.014, 0.24), M.sole, [0, -0.052, 0.045]); an.add(sole);
    legs[side] = { hp, kn, an };
  }
  // ظل تحت الرجلين
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const shadow = mesh(new THREE.PlaneGeometry(0.75, 0.32), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), [0, 0.002, 0.03]); shadow.rotation.x = -Math.PI / 2; root.add(shadow);

  // ---------- الحركات ----------
  // كل مفصل: هدف (x,y,z) + الحالي كيقرب ليه بنعومة
  const J = [];
  const joint = (o, base = [0, 0, 0]) => { const j = { o, base, t: [...base], c: [...base] }; J.push(j); return j; };
  const jRoot = joint(root), jHips = joint(hips), jSpine = joint(spine), jChest = joint(chest), jNeck = joint(neck);
  const A = {}; for (const k of ['R', 'L']) A[k] = { wr: joint(arms[k].wr), f: arms[k].fingers.map(f => joint(f)),
    hand: new THREE.Vector3(), cur: new THREE.Vector3(), pole: new THREE.Vector3(), curPole: new THREE.Vector3() };
  // 🦾 IK بجوج عظام: كنعطيو بلاصة اليد (فإحداثيات الصدر) والكتف والكوع كيتحسبو بوحدهم — الحركة كتجي طبيعية
  const UPPER = 0.3, FORE = 0.27, DOWN = new THREE.Vector3(0, -1, 0);
  const _d = new THREE.Vector3(), _n = new THREE.Vector3(), _e = new THREE.Vector3(), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  function solveArm(k) {
    const arm = arms[k], a = A[k], S0 = arm.sh.position;
    _d.copy(a.cur).sub(S0); let d = _d.length(); d = Math.min(Math.max(d, 0.08), UPPER + FORE - 0.004); _d.normalize();
    const cosA = (UPPER * UPPER + d * d - FORE * FORE) / (2 * UPPER * d), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    _n.copy(a.curPole).addScaledVector(_d, -a.curPole.dot(_d)); if (_n.lengthSq() < 1e-6) _n.set(0, 0, -1); _n.normalize();
    _e.copy(_d).multiplyScalar(cosA * UPPER).addScaledVector(_n, sinA * UPPER); // الكوع (من الكتف)
    arm.sh.quaternion.setFromUnitVectors(DOWN, _v.copy(_e).normalize());
    _v.copy(_d).multiplyScalar(d).sub(_e).normalize(); // الساعد (فإحداثيات الصدر)
    _q.copy(arm.sh.quaternion).invert(); _v.applyQuaternion(_q);
    arm.el.quaternion.setFromUnitVectors(DOWN, _v);
  }
  const hand = (k, x, y, z, px = 0, py = -1, pz = -0.5) => { A[k].hand.set(x, y, z); A[k].pole.set(px, py, pz); };
  const Lg = {}; for (const k of ['R', 'L']) Lg[k] = { hp: joint(legs[k].hp), kn: joint(legs[k].kn), an: joint(legs[k].an) };
  const set = (j, x = 0, y = 0, z = 0) => { j.t[0] = x; j.t[1] = y; j.t[2] = z; };
  const curl = (k, a, point) => A[k].f.forEach((f, i) => set(f, (point && i === 0) ? 0 : a, 0, 0));
  let mode = 'idle', since = 0, talk = false;
  const S = Math.sin;
  // ملاحظة الاتجاهات: R (يمينو = يسار الشاشة): رفع للجنب z < 0؛ L: z > 0. للقدام x < 0. الكوع للقدام x < 0.
  function pose(t) {
    const a = t - since, br = S(t * 1.6) * 0.012;
    // v330: الجسم كيدور شوية (3D): تمايل بطيء، ونحو النافذة ملي كيقدّم
    set(jRoot, 0, S(t * 0.33) * 0.17 + (mode === 'present' ? 0.3 : mode === 'teach' ? -0.12 : 0), 0);
    // الأساس: واقف، كيتنفس، كيحوّل الوزن بشوية
    set(jHips, 0, S(t * 0.35) * 0.05, S(t * 0.5) * 0.018);
    set(jSpine, br, 0, -S(t * 0.5) * 0.012);
    set(jChest, br * 0.6, 0, 0); set(jNeck, 0, 0, S(t * 0.7) * 0.02);
    hand('R', -0.235, -0.31 + S(t * 0.9) * 0.006, 0.03, -1, -0.3, -1); set(A.R.wr, 0, -0.3, 0); curl('R', 0.35);
    hand('L', 0.235, -0.31 + S(t * 0.9 + 1) * 0.006, 0.03, 1, -0.3, -1); set(A.L.wr, 0, 0.3, 0); curl('L', 0.35);
    set(Lg.R.hp, 0, 0, -0.035 + S(t * 0.5) * 0.01); set(Lg.L.hp, 0, 0, 0.035 + S(t * 0.5) * 0.01);
    set(Lg.R.kn, 0.0 + Math.max(0, S(t * 0.5)) * 0.06, 0, 0); set(Lg.L.kn, Math.max(0, -S(t * 0.5)) * 0.06, 0, 0);
    const m = mode;
    if (m === 'explain') { // كيشرح: اليدين قدامو مفتوحين (الكف لفوق)، كيتحركو مع الكلام بحال اللي كيوضّح
      const b1 = S(t * 4.2), b2 = S(t * 3.3 + 1.2), sw = S(t * 1.1);
      set(jChest, br, sw * 0.08, 0);
      hand('R', -0.17 - sw * 0.05, -0.02 + b1 * 0.05, 0.24 + b1 * 0.02, -1, -1, -0.2); set(A.R.wr, 0.3, -1.5, 0); curl('R', 0.1);
      hand('L', 0.16 - sw * 0.05, -0.04 + b2 * 0.05, 0.23, 1, -1, -0.2); set(A.L.wr, 0.3, 1.5, 0); curl('L', 0.1);
      set(jNeck, b1 * 0.03, 0, S(t * 1.3) * 0.03);
    } else if (m === 'teach') { // المعلم: كيرفع يدو وكيشير بالصبع (بحال السبورة)، والأخرى ماسكة قدام الصدر
      const p = S(t * 3) * 0.035;
      set(jChest, br, -0.14, 0.02); set(jHips, 0, -0.06, 0.02);
      hand('R', -0.36 - p, 0.6 + p, 0.12, -1, -0.2, -0.3); set(A.R.wr, 0, -0.4, 0.1); curl('R', 1.6, true);
      hand('L', 0.06, 0.02, 0.21, 1, -1, -0.2); set(A.L.wr, 0.2, 1.2, 0); curl('L', 0.8);
      set(jNeck, 0.02, 0, -0.07 + p);
    } else if (m === 'present') { // «ها هي»: كيدور شوية للنافذة وكيمد يدو مفتوحة (الكف لفوق)
      const k = Math.min(1, a / 0.6), w = S(t * 2) * 0.02;
      set(jChest, br, 0.22 * k, 0); set(jHips, 0, 0.1 * k, 0);
      hand('L', 0.24 + 0.15 * k, -0.3 + 0.4 * k + w, 0.03 + 0.31 * k, 1, -1, -0.3); set(A.L.wr, 0.4 * k, 1.8 * k, 0); curl('L', 0.05);
      hand('R', -0.23 + 0.12 * k, -0.3 + 0.27 * k, 0.03 + 0.18 * k, -1, -1, -0.3); set(A.R.wr, 0.2, -1.3 * k, 0); curl('R', 0.2);
      set(jNeck, 0.04, 0.12 * k, -0.04 * k);
    } else if (m === 'think') { // كيفكر: اليد تحت الدقن، والأخرى ساندة الكوع
      set(jChest, br, 0.05, 0); set(jNeck, 0.06, 0, 0.08 + S(t * 0.8) * 0.02);
      hand('R', -0.02, 0.33, 0.13, -0.6, -1, 0.3); set(A.R.wr, 0.6, -0.4, 0.3); curl('R', 1.2);
      hand('L', -0.1, 0.04, 0.2, 1, -1, 0); set(A.L.wr, 0, 1, 0); curl('L', 0.6);
    } else if (m === 'listen') { // كيسمع: مايل شوية للقدام، الراس مايل، اليدين مجموعين قدامو
      set(jSpine, 0.05 + br, 0, 0); set(jNeck, 0.05, 0, 0.12);
      hand('R', -0.035, -0.08, 0.2, -1, -1, -0.2); set(A.R.wr, 0, -0.8, 0); curl('R', 0.9);
      hand('L', 0.035, -0.08, 0.2, 1, -1, -0.2); set(A.L.wr, 0, 0.8, 0); curl('L', 0.9);
    } else if (m === 'wave') { // كيسلّم
      const wv = S(t * 7) * 0.09;
      hand('R', -0.36 + wv, 0.58, 0.06, -1, -0.6, -0.3); set(A.R.wr, 0, -1.4, 0); curl('R', 0.05);
      set(jNeck, 0, 0, 0.05);
    }
    if (talk && m === 'idle') set(jNeck, S(t * 5) * 0.025, 0, S(t * 1.3) * 0.03);
  }
  // ---------- الرسم ----------
  const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  let w = 0, h = 0, raf = 0, last = 0, t0 = performance.now(), alive = true, fps = opt.fps || 30;
  function size() {
    const r = canvas.getBoundingClientRect(); w = Math.max(10, r.width); h = Math.max(10, r.height);
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // الإطار: من الصباط حتى فوق الراس (+ مكان لليد ملي كتطلع)
    cam.position.set(0, 1.05, 7.6); cam.lookAt(0, 1.02, 0); cam.fov = 18.5; cam.updateProjectionMatrix();
  }
  size();
  const ro = 'ResizeObserver' in window ? new ResizeObserver(size) : null; if (ro) ro.observe(canvas);
  function frame(now) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    if (document.hidden || now - last < 1000 / fps) return;
    const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
    const t = (now - t0) / 1000;
    pose(t);
    const k = 1 - Math.exp(-dt * (mode === 'wave' ? 10 : 7));
    for (const j of J) { for (let i = 0; i < 3; i++) j.c[i] += (j.t[i] - j.c[i]) * k; j.o.rotation.set(j.c[0], j.c[1], j.c[2]); }
    for (const s of ['R', 'L']) { const a = A[s]; if (!a.init) { a.cur.copy(a.hand); a.curPole.copy(a.pole); a.init = 1; } a.cur.lerp(a.hand, k); a.curPole.lerp(a.pole, k); solveArm(s); }
    renderer.render(scene, cam);
    if (opt.onHead) opt.onHead(head());
  }
  // فين يتحط الوجه الحي (بالبيكسل داخل الـcanvas): المركز، القياس، والميلان
  function head() {
    headAnchor.getWorldPosition(tmpV); const chin = tmpV.clone().project(cam);
    tmpV2.set(0, 0.3, 0); headAnchor.localToWorld(tmpV2); const top = tmpV2.project(cam);
    const cx = (chin.x + 1) / 2 * w, cy = (1 - chin.y) / 2 * h, tx = (top.x + 1) / 2 * w, ty = (1 - top.y) / 2 * h;
    const len = Math.hypot(tx - cx, ty - cy); // 0.3 م = من الدقن حتى فوق الشعر
    // v330: دوران الراس يمين/يسار (باش الوجه يدور معاه)
    headAnchor.getWorldQuaternion(tmpQ); tmpV.set(0, 0, 1).applyQuaternion(tmpQ);
    return { cx, cy, px: len / 0.3, ang: Math.atan2(tx - cx, cy - ty), yaw: Math.atan2(tmpV.x, tmpV.z) };
  }
  raf = requestAnimationFrame(frame);
  return {
    setMode(m) { if (m !== mode) { mode = m; since = (performance.now() - t0) / 1000; } },
    setTalk(on) { talk = !!on; },
    get mode() { return mode; },
    head,
    dispose() { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); renderer.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); },
  };
}
