/* ============================================================
   المزامنة السحابية (Supabase) — نفس البيانات على الهاتف والماك
   - الحساب: بريد + كلمة سر (Supabase Auth)
   - الجدول: w777_records (انظر supabase.sql)
   - الصور والفيديو: Storage bucket «w777-media» (خاص)
   - التطبيق يبقى يعمل بدون إنترنت، والمزامنة تتم عند توفر الاتصال
   ============================================================ */
(function () {
  'use strict';
  const DB = window.W777_DB;
  const LS = 'w777_cloud';
  const BUCKET = 'w777-media';
  const TABLE = 'w777_records';
  const STORES = ['properties', 'requests', 'appointments'];
  const LISTS = ['ledger', 'leases', 'works']; // v235: 📋 ملفات المهنة

  let st = null;
  const DEMO = !!(DB && DB.isDemo); // 🎬 v223: وضع العرض ← بلا سحابة، والحساب الحقيقي ما كيتمسّش
  try { st = DEMO ? null : JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { st = null; }
  const save = () => { if (DEMO) return; if (st) localStorage.setItem(LS, JSON.stringify(st)); else localStorage.removeItem(LS); };

  let status = { state: 'off', msg: '', at: null };
  const statusCbs = [];
  const changeCbs = [];
  const pullHooks = [];
  const setStatus = (state, msg) => { status = { state, msg: msg || '', at: new Date().toISOString() }; statusCbs.forEach(f => f(status)); };

  function defaults() {
    const c = window.__ALWASSET_SUPABASE__ || {};
    return { url: (st && st.url) || c.url || '', key: (st && st.key) || c.anonKey || '' };
  }
  const cleanUrl = u => String(u || '').trim().replace(/\/+$/, '');

  /* ---------- المصادقة ---------- */
  async function authCall(url, key, path, body) {
    const res = await fetch(url + path, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const er = new Error(data.error_description || data.msg || data.message || data.error || ('HTTP ' + res.status)); er.status = res.status; er.code = data.error_code || data.error || ''; throw er; }
    return data;
  }
  function takeSession(url, key, d) {
    const prev = st;
    try { localStorage.removeItem('w777_relogin'); localStorage.setItem('w777_known', '1'); } catch (e) { /* */ } // v272: هاد الجهاز فيه حساب ← شاشة الدخول ماشي وضع الزائر
    st = {
      url, key, email: d.user && d.user.email, uid: d.user && d.user.id,
      access: d.access_token, refresh: d.refresh_token,
      exp: d.expires_at || Math.floor(Date.now() / 1000) + (d.expires_in || 3600),
    };
    // حساب موظف: كنحتافظو بالمكتب والصلاحية عند تجديد الجلسة
    if (prev && prev.uid === st.uid) { st.owner = prev.owner; st.srole = prev.srole; st.staffAt = prev.staffAt; }
    save();
  }
  // حسابات الشبكة بلا @: «agence001»/«1» ← وكالة، «wasit001»/«W001» ← وسيط،
  // «btp001»/«B001» ← مقاولة، «finition001»/«F001» ← تشطيب (…@alwasset777.ma)
  const PREFIX = { staff: 'staff', s: 'staff', agence: 'agence', agency: 'agence', ag: 'agence', a: 'agence', '': 'agence', wasit: 'wasit', w: 'wasit', btp: 'btp', b: 'btp', finition: 'finition', f: 'finition', invest: 'invest', i: 'invest', notaire: 'notaire', n: 'notaire', jamia: 'jamia', j: 'jamia' };
  function normEmail(e) {
    e = String(e || '').trim().toLowerCase();
    if (e.includes('@')) return e;
    const m = e.match(/^([a-z]*)[\s-]*0*(\d{1,5})$/);
    return m && Object.prototype.hasOwnProperty.call(PREFIX, m[1]) ? PREFIX[m[1]] + m[2].padStart(3, '0') + '@alwasset777.ma' : e;
  }
  // 👥 حساب موظف ← كيخدم على بيانات المكتب ديال مولاه (حسب الصلاحية)
  const dOwner = () => (st && (st.owner || st.uid));
  async function resolveStaff(force) {
    if (!st || (!force && st.staffAt && Date.now() - st.staffAt < 3600000)) return;
    try {
      const res = await api(`/rest/v1/w777_staff?uid=eq.${st.uid}&active=is.true&select=owner,role`);
      if (!res.ok) return;
      const r = (await res.json())[0];
      // موظف تحيّد ولا توقف: كنمسحو بيانات المكتب من هاد الجهاز وكنخرجو
      if (st.owner && !r) {
        for (const k of [...STORES, 'files']) await DB.clear(k).catch(() => {});
        for (const k of [...LISTS, 'sync_dirty', 'sync_cursor', 'sync_uploaded']) await DB.setMeta(k, k === 'sync_dirty' || k === 'sync_uploaded' ? {} : (LISTS.includes(k) ? [] : null));
        signOut(); setStatus('error', 'الحساب ديالك ما بقاش مفعّل فالمكتب'); changeCbs.forEach(f => f(1));
        throw new Error('staff revoked');
      }
      st.owner = r ? r.owner : null; st.srole = r ? r.role : null; st.staffAt = Date.now(); save();
    } catch (e) { if (e && e.message === 'staff revoked') throw e; /* كنعاودو من بعد */ }
  }
  // 🔐 التحقق بخطوتين (تطبيق Google Authenticator، فابور): الجلسة كتسنى الرمز فالذاكرة بلا ما تتحفظ
  let pend = null;
  async function authReq(url, key, path, tok, body, method = 'POST') {
    const res = await fetch(url + path, { method, headers: { apikey: key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error_description || data.msg || data.message || data.error || ('HTTP ' + res.status));
    return data;
  }
  const mfaVerify = async (url, key, tok, fid, code) => {
    const ch = await authReq(url, key, `/auth/v1/factors/${fid}/challenge`, tok, {});
    return authReq(url, key, `/auth/v1/factors/${fid}/verify`, tok, { challenge_id: ch.id, code: String(code || '').replace(/\D/g, '') });
  };
  async function signIn(url, key, email, password, captcha) {
    url = cleanUrl(url); key = String(key || '').trim(); email = normEmail(email);
    const d = await authCall(url, key, '/auth/v1/token?grant_type=password', Object.assign({ email, password }, captcha ? { gotrue_meta_security: { captcha_token: captcha } } : {}));
    const f = ((d.user && d.user.factors) || []).find(x => x.status === 'verified' && x.factor_type === 'totp');
    if (f) { pend = { url, key, d, fid: f.id }; return { mfa: true }; }
    return finishSignIn(url, key, d);
  }
  // الرمز ديال 6 أرقام من التطبيق ← الدخول كيكمل
  async function mfaLogin(code) {
    if (!pend) throw new Error('عاود الدخول من الأول');
    const { url, key, d, fid } = pend;
    const v = await mfaVerify(url, key, d.access_token, fid, code);
    pend = null;
    return finishSignIn(url, key, v);
  }
  const mfaCancel = () => { pend = null; };
  async function mfaFactors() {
    const u = await (await ok(await api('/auth/v1/user'))).json();
    return (u.factors || []).filter(f => f.factor_type === 'totp');
  }
  async function mfaEnroll() {
    // كنمسحو المحاولات القديمة اللي ما تكملاتش
    for (const f of await mfaFactors()) if (f.status !== 'verified') await api('/auth/v1/factors/' + f.id, { method: 'DELETE' });
    return (await ok(await api('/auth/v1/factors', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ factor_type: 'totp', friendly_name: 'W777 ' + Date.now() }) }))).json();
  }
  async function mfaConfirm(fid, code) {
    if (st.exp * 1000 < Date.now() + 60000) await refreshToken();
    takeSession(st.url, st.key, await mfaVerify(st.url, st.key, st.access, fid, code));
  }
  async function mfaRemove(fid) { await ok(await api('/auth/v1/factors/' + fid, { method: 'DELETE' })); await refreshToken(); }
  async function finishSignIn(url, key, d) {
    takeSession(url, key, d);
    await resolveStaff(true);
    // موظف كيدخل: ما نرفعوش بيانات هاد الجهاز للمكتب (غير كنجيبو بيانات المكتب)
    if (st.owner) { await DB.setMeta('sync_dirty', {}); await DB.setMeta('sync_cursor', null); await DB.setMeta('sync_uploaded', {}); }
    else await firstSyncPrep();
    setStatus('idle');
    syncNow();
    return st;
  }
  // ✉️ الدخول بالإيميل بلا كلمة سر: كود 6 أرقام كيوصل للإيميل (ولا الرابط اللي فنفس الإيميل)
  const mailOf = e => String(e || '').trim().toLowerCase();
  const capOf = t => (t ? { gotrue_meta_security: { captcha_token: t } } : {});
  async function otpSend(email, captcha) {
    const { url, key } = defaults();
    await authCall(cleanUrl(url), key, '/auth/v1/otp', Object.assign({ email: mailOf(email), create_user: true }, capOf(captcha)));
  }
  async function otpVerify(email, code) {
    const { url, key } = defaults();
    const d = await authCall(cleanUrl(url), key, '/auth/v1/verify', { type: 'email', email: mailOf(email), token: String(code || '').replace(/\D/g, '') });
    return otpFinish(cleanUrl(url), key, d);
  }
  // الرابط اللي فالإيميل كيرجع للتطبيق بـ #access_token=…&refresh_token=…
  async function otpFromLink(h) {
    const { url, key } = defaults(), u = cleanUrl(url), access = h.get('access_token');
    const user = await authReq(u, key, '/auth/v1/user', access, null, 'GET');
    return otpFinish(u, key, { access_token: access, refresh_token: h.get('refresh_token'), expires_in: +h.get('expires_in') || 3600, expires_at: +h.get('expires_at') || 0, user });
  }
  function otpFinish(url, key, d) {
    const f = ((d.user && d.user.factors) || []).find(x => x.status === 'verified' && x.factor_type === 'totp');
    if (f) { pend = { url, key, d, fid: f.id }; return { mfa: true }; }
    return finishSignIn(url, key, d);
  }
  async function signUp(url, key, email, password) {
    url = cleanUrl(url); key = String(key || '').trim();
    const d = await authCall(url, key, '/auth/v1/signup', { email, password });
    if (d.access_token) { takeSession(url, key, d); await firstSyncPrep(); setStatus('idle'); syncNow(); return { confirmed: true }; }
    return { confirmed: false };
  }
  function signOut() { st = null; save(); setStatus('off'); signed = {}; try { localStorage.removeItem(SIGN_LS); } catch (e) { /* */ } clearApiCache(); }
  // 📴 آخر قراءة من السحابة (الدليل، الشبكة، الأخبار…) كتبقى فالجهاز ← بلا إنترنت كنعرضوها بدل الخطأ.
  // غير القراءة (GET + دوال القراءة)، وكتتمسح ملي يخرج الحساب.
  const API_C = 'w777-api';
  const READ_RPC = /^\/rest\/v1\/rpc\/(w777_is_admin|w777_cert_uids|w777_certs|w777_staff_brand|w777_my_status|w777_stay_busy|w777_owner_bookings)$/;
  // غير الجداول العمومية ديال الشبكة كتتحفظ — ماشي كلمات السر، الرموز، الرسائل ولا إعدادات الوكيل
  const SAFE_TBL = /^\/rest\/v1\/(w777_agencies|w777_shared_props|w777_news|w777_events|w777_projects|w777_stays|w777_donations|w777_disputes|w777_invest|w777_stories|w777_story_likes|w777_story_comments|w777_academy)\?/;
  const NO_CACHE = /secret|password|token|staff|partner|msgs|agent_/i;
  // خطأ ديال الشبكة (ماشي خطأ فالكود ولا من الخادم) — نفس الفحص فكل التطبيق
  const isNetErr = e => /Failed to fetch|NetworkError|Load failed|Network request failed|ERR_INTERNET/i.test(String((e && e.message) || e || ''));
  // staleAt: أقدم تاريخ ديال نسخة محفوظة تعرضات (0 = المعلومات جديدة من السحابة)
  let offAt = 0, staleAt = 0, okAt = 0;
  function clearApiCache() { try { if (self.caches) caches.delete(API_C).catch(() => {}); } catch (e) { /* */ } }
  async function request(path, opts = {}) {
    const m = String(opts.method || 'GET').toUpperCase();
    const h = opts.headers || {};
    const ok2c = self.caches && st && !NO_CACHE.test(path) && ((m === 'GET' && SAFE_TBL.test(path)) || (m === 'POST' && READ_RPC.test(path)));
    // المفتاح: Range وPrefer والطلب كيتزادو فـ query (الذاكرة كتحيد أي حاجة من بعد #)
    const uid = st && st.uid;
    const key = ok2c ? 'https://w777.cache/' + uid + path + (path.includes('?') ? '&' : '?') + '__k=' + encodeURIComponent((h.Range || '') + '|' + (h.Prefer || '') + '|' + (m === 'POST' ? opts.body || '' : '')) : null;
    try {
      const res = await ok(await api(path, opts));
      if (key) {
        // 206 (جزء من اللائحة) ما كيتقبلش فالذاكرة ← كنحفظوه كـ 200 مع Content-Range
        const body = await res.clone().text();
        const hd = { 'Content-Type': res.headers.get('Content-Type') || 'application/json', 'X-W777-At': String(Date.now()) };
        const cr = res.headers.get('Content-Range'); if (cr) hd['Content-Range'] = cr;
        // ما نكتبوش إلا خرج الحساب ولا تبدل فهاد الوقت
        if (st && st.uid === uid) caches.open(API_C).then(c => (st && st.uid === uid ? c.put(key, new Response(body, { headers: hd })) : 0)).catch(() => {});
      }
      offAt = 0; staleAt = 0; okAt = Date.now();
      return res;
    } catch (e) {
      if (key && (isNetErr(e) || !navigator.onLine)) {
        const hit = await caches.open(API_C).then(c => c.match(key)).catch(() => null);
        if (hit) { offAt = Date.now(); const at = +hit.headers.get('X-W777-At') || 1; staleAt = staleAt ? Math.min(staleAt, at) : at; return hit; }
      }
      throw e;
    }
  }
  // 🔐 v222: تجديد الجلسة مرة وحدة فالمرة (بزاف ديال الطلبات فنفس الوقت كيتسناو نفس التجديد)،
  // وإلا الحماية قطعات الجلسة (تفعيل التحقق بخطوتين، «خروج من الأجهزة الأخرى»، طرد…) ← كنخرجو نقيين بلا تكرار:
  // المعلومات ديال الجهاز كتبقى، والتطبيق كيطلب الدخول من جديد بكلام واضح.
  const EXPIRED = 'SESSION_EXPIRED';
  const isExpired = e => !!(e && (e.expired || String(e.message || e) === EXPIRED || /refresh token|refresh_token_(not_found|already_used)|session_not_found|session_expired/i.test(String((e && (e.message + ' ' + (e.code || ''))) || e))));
  let refreshing = null;
  function expireSession() {
    if (!st) return;
    try { localStorage.setItem('w777_relogin', st.email || '1'); } catch (e) { /* */ }
    st = null; save(); signed = {}; try { localStorage.removeItem(SIGN_LS); } catch (e) { /* */ } clearApiCache();
    setStatus('expired', 'خاصك تدخل من جديد');
  }
  function refreshToken() {
    if (refreshing) return refreshing;
    const cur = st;
    refreshing = (async () => {
      // صفحة أخرى (ولا نافذة) جددات قبلنا ← كناخدو الرمز الجديد بلا ما نستعملو القديم (القديم كيقطع الجلسة)
      try {
        const s2 = JSON.parse(localStorage.getItem(LS) || 'null');
        if (s2 && cur && s2.uid === cur.uid && s2.refresh && s2.refresh !== cur.refresh && s2.exp * 1000 > Date.now() + 60000) { Object.assign(cur, { access: s2.access, refresh: s2.refresh, exp: s2.exp }); return; }
      } catch (e) { /* */ }
      try {
        const d = await authCall(cur.url, cur.key, '/auth/v1/token?grant_type=refresh_token', { refresh_token: cur.refresh });
        if (st === cur) takeSession(cur.url, cur.key, d);
      } catch (e) {
        if (!isNetErr(e) && e.status >= 400 && e.status < 500 && isExpired(e)) { if (st === cur) expireSession(); const x = new Error(EXPIRED); x.expired = true; throw x; }
        throw e;
      }
    })().finally(() => { refreshing = null; });
    return refreshing;
  }
  async function api(path, opts = {}, retry = true) {
    if (!st) { if (localStorage.getItem('w777_relogin')) { const x = new Error(EXPIRED); x.expired = true; throw x; } throw new Error('غير متصل بالحساب'); }
    if (st.exp * 1000 < Date.now() + 60000) await refreshToken();
    const headers = Object.assign({ apikey: st.key, Authorization: 'Bearer ' + st.access }, opts.headers || {});
    // ⏱️ v226: مهلة 25 ث (رفع الملفات 3 دقايق) ← «ما كاينش الإنترنت» بلاصة صفحة معلّقة
    let ctl = null, tm = null;
    if (!opts.signal && typeof AbortController === 'function') {
      ctl = new AbortController();
      const big = /^\/storage\/v1\/object\/(?!list|sign)/.test(path) && String(opts.method || 'GET').toUpperCase() !== 'GET';
      tm = setTimeout(() => ctl.abort(), big ? 180000 : 25000);
    }
    let res;
    try { res = await fetch(st.url + path, Object.assign({}, opts, { headers }, ctl ? { signal: ctl.signal } : {})); }
    catch (e) { if (ctl && ctl.signal.aborted) throw new Error('Failed to fetch (timeout)'); throw e; }
    finally { if (tm) clearTimeout(tm); }
    if (res.status === 401 && retry) { await refreshToken(); return api(path, opts, false); }
    return res;
  }
  async function ok(res) {
    if (res.ok) return res;
    const t = await res.text().catch(() => '');
    let m = t;
    try { const j = JSON.parse(t); m = j.message || j.error || j.msg || t; } catch (e) { /* */ }
    throw new Error(m || ('HTTP ' + res.status));
  }

  /* عند أول ربط: كل البيانات المحلية تُرفع */
  async function firstSyncPrep() {
    // ⚡ v225: نفس الحساب فنفس الجهاز (تقطعات الجلسة ودخل من جديد) ← ما نعاودوش نرفعو آلاف الصور والمعلومات
    const prevUid = await DB.getMeta('sync_uid', null);
    if (st && prevUid && prevUid === st.uid) return;
    const dirty = await DB.getMeta('sync_dirty', {});
    const now = Date.now();
    for (const s of STORES) (await DB.all(s)).forEach(o => { dirty[s + ':' + o.id] = now; });
    dirty['meta:settings'] = now;
    dirty['meta:customDistricts'] = now;
    LISTS.forEach(k => { dirty['meta:' + k] = now; });
    await DB.setMeta('sync_dirty', dirty);
    await DB.setMeta('sync_cursor', null);
    await DB.setMeta('sync_uploaded', {});
    if (st) await DB.setMeta('sync_uid', st.uid);
  }
  // ⚡ v225: قبل ما نرفعو بزاف ديال الصور، كنشوفو شنو كاين ديجا فالسحابة (لائحة وحدة) ← ما نعاودوش نرفعوهم
  async function cloudNames() {
    const names = new Set();
    for (let off = 0; off < 20000; off += 1000) {
      const r = await api(`/storage/v1/object/list/${BUCKET}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefix: dOwner(), limit: 1000, offset: off, sortBy: { column: 'name', order: 'asc' } }) });
      if (!r.ok) break;
      const rows = await r.json().catch(() => []);
      if (!Array.isArray(rows)) break;
      rows.forEach(x => { if (x && x.name) names.add(String(x.name)); });
      if (rows.length < 1000) break;
    }
    return names;
  }

  /* ---------- السحب ---------- */
  async function pull() {
    let cursor = await DB.getMeta('sync_cursor', null);
    // تداخل دقيقتين لتفادي ضياع أي تعديل متزامن
    let since = cursor ? new Date(Date.parse(cursor) - 120000).toISOString() : '1970-01-01T00:00:00Z';
    let changed = 0;
    for (;;) {
      const res = await ok(await api(`/rest/v1/${TABLE}?select=kind,id,data,deleted,synced_at,edited_by&owner=eq.${dOwner()}&synced_at=gt.${encodeURIComponent(since)}&order=synced_at.asc&limit=1000`));
      const rows = await res.json();
      for (const r of rows) changed += await apply(r);
      if (rows.length) {
        since = rows[rows.length - 1].synced_at;
        if (!cursor || since > cursor) cursor = since;
      }
      if (rows.length < 1000) break;
    }
    if (cursor) await DB.setMeta('sync_cursor', cursor);
    return changed;
  }
  async function apply(row) {
    const dirty = await DB.getMeta('sync_dirty', {});
    const dkey = row.kind + ':' + row.id;
    if (STORES.includes(row.kind)) {
      const local = await DB.get(row.kind, row.id);
      const rT = (row.data && row.data.updatedAt) || '';
      const lT = (local && local.updatedAt) || '';
      if (row.deleted) {
        if (local && lT <= rT) {
          await DB.del(row.kind, row.id);
          if (row.kind === 'properties') await DB.delFilesOf(row.id);
          delete dirty[dkey]; await DB.setMeta('sync_dirty', dirty);
          return 1;
        }
        return 0;
      }
      // حذف محلي لم يُرفع بعد: يبقى محذوفا إلا إذا عُدّل على جهاز آخر بعد الحذف
      if (!local && dirty[dkey] && Date.parse(rT || 0) <= dirty[dkey]) return 0;
      if (!local || rT > lT) {
        if (row.edited_by && row.data) row.data._by = row.edited_by; // شكون دار آخر تعديل
        await DB.put(row.kind, row.data);
        delete dirty[dkey]; await DB.setMeta('sync_dirty', dirty);
        return 1;
      }
      return 0;
    }
    if (row.kind === 'meta' && row.id === 'customDistricts') {
      const local = await DB.getMeta('customDistricts', {});
      const remote = (row.data && row.data.value) || {};
      const merged = Object.assign({}, local);
      let grew = false, localExtra = false;
      Object.entries(remote).forEach(([c, ds]) => {
        const cur = new Set(merged[c] || []);
        ds.forEach(d => { if (!cur.has(d)) { cur.add(d); grew = true; } });
        merged[c] = Array.from(cur);
      });
      Object.entries(local).forEach(([c, ds]) => { ds.forEach(d => { if (!(remote[c] || []).includes(d)) localExtra = true; }); });
      if (grew) await DB.setMeta('customDistricts', merged);
      if (localExtra) { dirty[dkey] = Date.now(); await DB.setMeta('sync_dirty', dirty); }
      return grew ? 1 : 0;
    }
    // لوائح (الحسابات، عقود الكراء): كل عنصر بوحدو — الأحدث كيربح، والحذف علامة deleted
    if (row.kind === 'meta' && LISTS.includes(row.id)) {
      const local = await DB.getMeta(row.id, []);
      const remote = (row.data && row.data.value) || [];
      if (!Array.isArray(remote)) return 0;
      const map = new Map(local.map(x => [x.id, x])), rmap = new Map(remote.map(x => [x.id, x]));
      let grew = false, localExtra = false;
      remote.forEach(r => { const l = map.get(r.id); if (!l || (r.updatedAt || '') > (l.updatedAt || '')) { map.set(r.id, r); grew = true; } });
      local.forEach(l => { const r = rmap.get(l.id); if (!r || (l.updatedAt || '') > (r.updatedAt || '')) localExtra = true; });
      if (grew) await DB.setMeta(row.id, Array.from(map.values()));
      if (localExtra) { dirty[dkey] = Date.now(); await DB.setMeta('sync_dirty', dirty); }
      return grew ? 1 : 0;
    }
    if (row.kind === 'meta' && row.id === 'settings') {
      const local = await DB.getMeta('settings', {});
      const remote = (row.data && row.data.value) || {};
      if ((remote.updatedAt || '') > (local.updatedAt || '')) { await DB.setMeta('settings', remote); return 1; }
      return 0;
    }
    return 0;
  }

  /* ---------- الرفع ---------- */
  async function push() {
    // موظف «مشاهدة فقط»: ما كيرفع والو
    if (st.owner && st.srole === 'view') { await DB.setMeta('sync_dirty', {}); return; }
    const snap = await DB.getMeta('sync_dirty', {});
    const keys = Object.keys(snap);
    if (!keys.length) return;
    const rows = [];
    const fileDeletes = [];
    for (const k of keys) {
      const i = k.indexOf(':');
      const kind = k.slice(0, i), id = k.slice(i + 1);
      if (kind === 'file') { fileDeletes.push(id); continue; }
      let data = null;
      if (kind === 'meta') data = { value: await DB.getMeta(id, {}), updatedAt: new Date().toISOString() };
      else data = await DB.get(kind, id);
      rows.push({ owner: dOwner(), kind, id, data: data || { updatedAt: new Date().toISOString() }, deleted: !data });
    }
    for (let i = 0; i < rows.length; i += 200) {
      await ok(await api(`/rest/v1/${TABLE}?on_conflict=owner,kind,id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(rows.slice(i, i + 200)),
      }));
    }
    if (fileDeletes.length) {
      const prefixes = fileDeletes.flatMap(id => [dOwner() + '/' + id, dOwner() + '/' + id + '.t']);
      await api(`/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes }) });
      const up = await DB.getMeta('sync_uploaded', {});
      fileDeletes.forEach(id => delete up[id]);
      await DB.setMeta('sync_uploaded', up);
    }
    // إزالة ما تم رفعه فقط (إن لم يتغير أثناء الرفع)
    const now = await DB.getMeta('sync_dirty', {});
    keys.forEach(k => { if (now[k] === snap[k]) delete now[k]; });
    await DB.setMeta('sync_dirty', now);
  }

  /* نسخة مصغرة للسحابة (المساحة المجانية 1 جيغا) — الأصل يبقى كما هو على الجهاز */
  const CLOUD_MAX = 1280, CLOUD_Q = 0.72, CLOUD_MIN_BYTES = 220 * 1024;
  async function cloudImage(blob) {
    if (!blob || !/^image\/(jpeg|png|webp|heic|heif)/i.test(blob.type || '') || blob.size <= CLOUD_MIN_BYTES) return blob;
    try {
      let bmp;
      try { bmp = await createImageBitmap(blob); } catch (e) {
        // Safari كيقرا HEIC عبر <img>
        const url = URL.createObjectURL(blob);
        try { bmp = new Image(); bmp.src = url; await bmp.decode(); } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
      }
      const bw = bmp.naturalWidth || bmp.width, bh = bmp.naturalHeight || bmp.height;
      const k = Math.min(1, CLOUD_MAX / Math.max(bw, bh));
      const w = Math.round(bw * k), h = Math.round(bh * k);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(bmp, 0, 0, w, h);
      if (bmp.close) bmp.close();
      const out = await new Promise(r => c.toBlob(r, 'image/jpeg', CLOUD_Q));
      return out && out.size < blob.size ? out : blob;
    } catch (e) { return blob; }
  }

  // ترتيب الرفع: الصور أولا (العقارات الجديدة قبل القديمة)، من بعد المستندات، والفيديوهات فالأخير.
  // ملف فشل كيتعاود من بعد مدة (ما كيبقاش يوقف الطابور)، وملف أكبر من الحد كيبقى فالجهاز.
  const UP_MAX = 48 * 1048576, UP_PAR = 3, UP_BUDGET = 40000;
  async function uploadFiles() {
    const up = await DB.getMeta('sync_uploaded', {});
    const fail = await DB.getMeta('sync_fail', {});
    const skip = await DB.getMeta('sync_skip', {});
    // العقارات، الطلبات، وعقود الكراء (الوثائق والصور ديالهم)
    const owners = [...(await DB.all('properties')), ...(await DB.all('requests')), ...((await DB.getMeta('leases', [])) || []).filter(x => !x.deleted)];
    // غير الملفات اللي كاينة فهاد الجهاز (بلا ما نقلبو على آلاف الصور اللي جات من السحابة)
    const local = new Set((await DB.fileIndex()).map(f => f.id));
    const now = Date.now();
    const todo = [];
    owners.forEach(o => (o.media || []).forEach(m => {
      if (up[m.id] || skip[m.id] || !local.has(m.id)) return;
      const f = fail[m.id];
      if (f && now - f.at < Math.min(6, f.n) * 10 * 60000) return;
      const rank = m.kind === 'photo' ? 0 : m.kind === 'video' ? 2 : 1;
      todo.push({ id: m.id, rank, t: o.createdAt || '', size: m.size || 0 });
    }));
    todo.sort((a, b) => a.rank - b.rank || (a.rank === 2 ? a.size - b.size : b.t.localeCompare(a.t)));
    if (todo.length > 20) {
      try {
        const have = await cloudNames();
        if (have.size) {
          let n = 0;
          for (let k = todo.length - 1; k >= 0; k--) if (have.has(todo[k].id)) { up[todo[k].id] = 1; todo.splice(k, 1); n++; }
          if (n) await DB.setMeta('sync_uploaded', up);
        }
      } catch (e) { /* كنكملو بالرفع العادي */ }
    }
    if (!todo.length) return { failed: 0, more: 0, big: Object.keys(skip).length };
    let failed = 0, done = 0, i = 0;
    const t0 = Date.now();
    const put = (path, blob, type) => api(`/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST', headers: { 'Content-Type': type || blob.type || 'application/octet-stream', 'x-upsert': 'true', 'cache-control': '31536000' }, body: blob,
    }).then(ok);
    async function one(item) {
      const rec = await DB.get('files', item.id);
      if (!rec || !rec.blob) return;
      try {
        const body = await cloudImage(rec.blob);
        if (body.size > UP_MAX) { skip[rec.id] = { size: body.size, at: Date.now() }; return; }
        await put(dOwner() + '/' + rec.id, body, body.type || rec.mime);
        // مصغرة ما تصغراتش (HEIC ما تقراش) = نسخة من الأصل: ما نرفعوهاش، كنقراو الأصل بلاصتها
        if (rec.thumb && rec.thumb !== rec.blob && rec.thumb.size < 300 * 1024) await put(dOwner() + '/' + rec.id + '.t', rec.thumb, 'image/jpeg');
        up[rec.id] = 1; delete fail[rec.id];
      } catch (e) {
        failed++;
        const m = String(e && e.message || e);
        if (/too large|exceeded|413|maximum allowed size/i.test(m)) skip[rec.id] = { size: rec.blob.size, at: Date.now() };
        else fail[rec.id] = { n: ((fail[rec.id] && fail[rec.id].n) || 0) + 1, at: Date.now() };
      }
      done++;
      setStatus('syncing', `رفع الصور والملفات ${done}/${todo.length}`);
    }
    async function worker() {
      while (i < todo.length && Date.now() - t0 < UP_BUDGET) {
        await one(todo[i++]);
        // كنحفظو التقدم بانتظام (إلا تسد التطبيق ما يضيعش اللي ترفع)
        if (done % 5 === 0) await DB.setMeta('sync_uploaded', up);
      }
    }
    await Promise.all(Array.from({ length: UP_PAR }, worker));
    await DB.setMeta('sync_uploaded', up);
    await DB.setMeta('sync_fail', fail);
    await DB.setMeta('sync_skip', skip);
    return { failed, more: todo.length - i, big: Object.keys(skip).length };
  }
  /* تنزيل ملف غير موجود على هذا الجهاز (رابط موقّع: طلب واحد لعدة ملفات، والملف الناقص كيبان بلا ما نطلبوه) */
  async function fetchFile(id, thumb) {
    if (!st || !navigator.onLine) return null;
    try {
      const u = await netPhotoUrl(dOwner(), id, thumb);
      if (!u) return null;
      const res = await fetch(u);
      return res.ok ? res.blob() : null;
    } catch (e) { return null; }
  }
  /* روابط موقّعة (7 أيام) لصور عقارات الشبكة: طلب واحد لعشرات الصور، والمتصفح
     كيحمّلهم مباشرة ويحتفظ بهم فالذاكرة — أسرع بزاف من تحميل كل صورة بوحدها */
  const SIGN_LS = 'w777_signed', SIGN_TTL = 7 * 86400;
  let signed = {};
  try { signed = JSON.parse(localStorage.getItem(SIGN_LS) || '{}') || {}; } catch (e) { signed = {}; }
  let signQ = new Map(), signT = null;
  function saveSigned() {
    const now = Date.now();
    const keys = Object.keys(signed);
    keys.forEach(k => { if (signed[k].e < now) delete signed[k]; });
    if (Object.keys(signed).length > 4000) signed = {};
    try { localStorage.setItem(SIGN_LS, JSON.stringify(signed)); } catch (e) { signed = {}; try { localStorage.removeItem(SIGN_LS); } catch (x) { /* */ } }
  }
  function signedUrl(path) {
    const c = signed[path];
    if (c && c.e > Date.now() + 3600000) return Promise.resolve(c.u);
    if (!st || !navigator.onLine) return Promise.resolve(null);
    if (signQ.has(path)) return signQ.get(path).p;
    let res; const p = new Promise(r => { res = r; });
    signQ.set(path, { p, res });
    if (!signT) signT = setTimeout(flushSign, 25);
    return p;
  }
  async function flushSign() {
    signT = null;
    const batch = signQ; signQ = new Map();
    const paths = [...batch.keys()];
    for (let i = 0; i < paths.length; i += 100) {
      const part = paths.slice(i, i + 100);
      let out = [];
      try {
        const r = await api(`/storage/v1/object/sign/${BUCKET}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: SIGN_TTL, paths: part }) });
        if (r.ok) out = await r.json();
      } catch (e) { out = []; }
      const got = {};
      (Array.isArray(out) ? out : []).forEach(x => { if (x && x.signedURL && !x.error) got[x.path] = st.url + '/storage/v1' + x.signedURL; });
      part.forEach(pth => { const u = got[pth] || null; if (u) signed[pth] = { u, e: Date.now() + SIGN_TTL * 1000 }; batch.get(pth).res(u); });
    }
    saveSigned();
  }
  /* رابط صورة عقار مشترك (المصغرة إن وُجدت) */
  async function netPhotoUrl(owner, id, thumb) {
    const full = signedUrl(owner + '/' + id);
    if (thumb) { const t = await signedUrl(owner + '/' + id + '.t'); if (t) return t; }
    return full;
  }
  /* صورة عقار مشترك من حساب آخر (شبكة الوكالات) */
  async function fetchPath(owner, id, thumb) {
    if (!st || !navigator.onLine) return null;
    const get = async path => {
      const res = await api(`/storage/v1/object/authenticated/${BUCKET}/${path}`);
      return res.ok ? res.blob() : null;
    };
    try {
      if (thumb) { const t = await get(owner + '/' + id + '.t'); if (t) return t; }
      return await get(owner + '/' + id);
    } catch (e) { return null; }
  }

  /* ---------- التشغيل ---------- */
  let running = null;
  let again = false;
  async function syncNow() {
    if (!st) { setStatus('off'); return; }
    if (!navigator.onLine) { setStatus('offline', 'بدون إنترنت — ستتم المزامنة عند عودة الاتصال'); return; }
    if (running) { again = true; return running; }
    running = (async () => {
      setStatus('syncing', 'جاري المزامنة…');
      try {
        await resolveStaff();
        let changed = await pull();
        for (const h of pullHooks) { try { const n = await h(); if (n) changed += n; } catch (e) { console.warn('pull hook', e); } }
        await push();
        const { failed, more, big } = await uploadFiles();
        await DB.setMeta('sync_last', new Date().toISOString());
        if (st && !st.owner) await DB.setMeta('sync_uid', st.uid);
        if (more) { again = true; setStatus('syncing', `بقي ${more} ملف للرفع…`); }
        else if (failed) setStatus('warn', `تعذر رفع ${failed} ملف — غادي نعاودو المحاولة أوتوماتيكيا`);
        else setStatus('ok', big ? `تمت المزامنة · ${big} فيديو كبير بزاف (أكثر من 48 MB) بقى غير فهاد الجهاز` : 'تمت المزامنة');
        if (changed) changeCbs.forEach(f => f(changed));
      } catch (e) {
        const m = String(e && e.message || e);
        if (m === 'staff revoked') return;
        if (/refresh|invalid.*token|JWT/i.test(m)) setStatus('error', 'انتهت الجلسة — المرجو تسجيل الدخول من جديد');
        else if (/w777_records|relation|schema cache/i.test(m)) setStatus('error', 'قاعدة البيانات غير مهيأة — نفّذ ملف supabase.sql');
        else setStatus('error', m);
      } finally {
        running = null;
        if (again) { again = false; setTimeout(syncNow, 500); }
      }
    })();
    return running;
  }
  let timer = null;
  function schedule() {
    if (!st) return;
    clearTimeout(timer);
    timer = setTimeout(syncNow, 3000);
  }

  window.addEventListener('online', () => syncNow());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow(); });
  setInterval(() => { if (document.visibilityState === 'visible') syncNow(); }, 3 * 60 * 1000);

  window.W777_SYNC = {
    isOn: () => !!st,
    account: () => st && { email: st.email, url: st.url },
    defaults,
    signIn, signUp, signOut, otpSend, otpVerify, otpFromLink, mfaLogin, mfaCancel, mfaFactors, mfaEnroll, mfaConfirm, mfaRemove, syncNow, schedule, fetchFile, fetchPath, netPhotoUrl, normEmail,
    status: () => status,
    lastSync: () => DB.getMeta('sync_last', null),
    pending: async () => Object.keys(await DB.getMeta('sync_dirty', {})).length,
    onStatus: f => statusCbs.push(f),
    onChange: f => changeCbs.push(f),
    // يُنفَّذ بعد كل سحب (مثلا: جلب عقارات الوكالات الشريكة)
    onPulled: f => pullHooks.push(f),
    request, isExpired, relogin: () => { try { return localStorage.getItem('w777_relogin') || ''; } catch (e) { return ''; } }, offlineAt: () => offAt, staleAt: () => staleAt, staleReset: () => { staleAt = 0; }, okAt: () => okAt, clearApiCache, isNetErr,
    uid: () => st && st.uid,
    // مول البيانات (المكتب) — الموظف كيخدم على بيانات مولاه
    dataOwner: dOwner,
    staff: () => (st && st.owner ? { owner: st.owner, role: st.srole } : null),
  };
})();
