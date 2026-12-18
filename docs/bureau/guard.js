/* 🛡️ v210: حماية من «clickjacking» — إلا شي موقع آخر حط التطبيق داخل إطار (iframe) باش يخدع المستعمل،
   الصفحة كتخبّى وكتخرج للنافذة الكبيرة. الإطارات ديال التطبيق نفسو (نفس الموقع) مسموحة. */
(function () {
  try {
    if (window.top === window.self) return;
    if (window.top.location.origin === window.location.origin) return; // نفس الموقع: مسموح
    throw new Error('x');
  } catch (e) {
    document.documentElement.style.display = 'none';
    try { window.top.location.replace(window.location.href); } catch (er) { /* المتصفح منع الخروج: الصفحة كتبقى مخبية */ }
  }
})();

/* 🛟 v327: إلا ملف أساسي ديال التطبيق (app.js…) ما تقراش من الذاكرة (الصفحة كتبقى خاوية والصور «?»)
   ← مرة وحدة فالجلسة: كنحيدو الـ Service Worker وذاكرة النسخة (البيانات ما كتتمسّش) وكنعاودو نحلّو الصفحة من الخادم. */
(function () {
  var KEY = 'w777_rescue';
  function rescue() {
    try {
      if (!navigator.onLine || sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (e) { return; }
    var jobs = [];
    try {
      if (navigator.serviceWorker) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) { return Promise.all(rs.map(function (r) { return r.unregister(); })); }));
      if (window.caches) jobs.push(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return /^w777-bureau-/.test(k); }).map(function (k) { return caches.delete(k); })); }));
    } catch (e) { /* نكمّلو */ }
    Promise.all(jobs).catch(function () {}).then(function () { location.reload(); });
  }
  var CORE = /\/(app|db|sync|data|share-sheet)\.js(\?|$)/;
  window.addEventListener('error', function (e) {
    var t = e && e.target;
    if (t && t.tagName === 'SCRIPT' && CORE.test(t.src || '')) return rescue(); // الملف ما وصلش
    if (e && e.filename && CORE.test(e.filename) && /SyntaxError/i.test(String(e.message || ''))) rescue(); // الملف وصل مقطوع
  }, true);
})();
