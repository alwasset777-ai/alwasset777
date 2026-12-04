/* v290: share.html?f=<uid>/<id> — صفحة التيليفون ديال «📱 نشر مباشر من التيليفون»
   الملف (صورة/فيديو/PDF) + النص كيتجابو من الخانة العمومية المؤقتة w777-share، و«📤 شارك» كيحل
   المشاركة ديال التيليفون بالملف ← واتساب (حتى الحالة)، فيسبوك، إنستغرام (ستوري/منشور)، تيك توك… مباشرة. */
(function () {
  'use strict';
  var box = document.getElementById('box');
  var cfg = window.__ALWASSET_SUPABASE__ || {};
  var f = (new URLSearchParams(location.search).get('f') || '').trim();
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var tmT = 0;
  function toast(m) {
    var t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(tmT); tmT = setTimeout(function () { t.hidden = true; }, 3500);
  }
  function fail(m) { box.innerHTML = '<div class="msg">' + m + '</div>'; }
  if (!/^[0-9a-f-]{36}\/[a-z0-9-]{6,48}$/.test(f) || !cfg.url) { fail('⚠️ الرابط ناقص ولا غالط.<br><span class="mut">رجع للتطبيق فالحاسوب وضغط «📱 نشر مباشر من التيليفون» من جديد.</span>'); return; }
  var pub = String(cfg.url).replace(/\/+$/, '') + '/storage/v1/object/public/w777-share/' + f;
  // النسخ بلا انتظار (وسط الضغطة) باش «شارك» يبقى مسموح فالآيفون
  function copyNow(t) {
    try { var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length); var ok = document.execCommand('copy'); a.remove(); return ok; } catch (x) { return false; }
  }
  fetch(pub + '.json', { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error('gone'); return r.json(); }).then(function (m) {
    var ext = /^[a-z0-9]{2,5}$/.test(m.x || '') ? m.x : 'jpg';
    return fetch(pub + '.' + ext).then(function (r) { if (!r.ok) throw new Error('gone'); return r.blob(); }).then(function (b) { return { m: m, b: b, ext: ext }; });
  }).then(function (d) {
    var text = String(d.m.t || ''), type = d.b.type || d.m.ty || 'image/jpeg';
    var name = String(d.m.n || ('wasset.' + d.ext)).replace(/[^\w.\-؀-ۿ]+/g, '-').slice(0, 80) || 'wasset.' + d.ext;
    var file = new File([d.b], name, { type: type });
    var video = /^video\//.test(type), pdf = /pdf$/.test(type), what = video ? 'الفيديو' : pdf ? 'الملف' : 'الصورة';
    var url = URL.createObjectURL(d.b);
    var can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [file] })); } catch (x) { can = false; }
    box.innerHTML = '<div class="pv">' + (video ? '<video src="' + url + '" controls playsinline muted></video>' : pdf ? '<div class="pdf">📄 PDF<br><small>' + esc(name) + '</small></div>' : '<img src="' + url + '" alt="">') + '</div>' +
      (can ? '<button class="go" id="go" type="button"><b>📤 شارك</b><small>واتساب (حتى الحالة) · فيسبوك · إنستغرام · تيك توك · ماسنجر…</small></button>'
        : '<p class="msg" style="padding:14px 0 6px">💡 حل هاد الصفحة فالتيليفون باش تشارك مباشرة.</p>') +
      '<div class="row"><button type="button" id="cp">📋 نسخ النص</button><a id="dl" href="' + url + '" download="' + esc(name) + '">⬇️ حفظ ' + what + '</a></div>' +
      (text ? '<div class="txt" id="txt"></div>' : '') +
      '<ol class="tips"><li>واتساب: اختار «حالتي» (Mon statut) ولا شي حد ولا مجموعة — ' + what + ' والنص كيمشيو معاً</li>' +
      '<li>إنستغرام، تيك توك، فيسبوك: النص كيتنسخ بوحدو ← فالوصف دير «لصق» (Coller)</li>' +
      (video || pdf ? '' : '<li>بغيتي تحفظ الصورة فالتيليفون؟ «📤 شارك» ← «Enregistrer l’image»</li>') + '</ol>';
    if (text) document.getElementById('txt').textContent = text;
    document.getElementById('cp').onclick = function () {
      var ok = copyNow(text);
      if (ok) toast('✓ تنسخ النص'); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('✓ تنسخ النص'); }, function () { toast('ما قدرتش ننسخ'); });
    };
    var go = document.getElementById('go');
    if (go) go.onclick = function () {
      if (text) copyNow(text);
      try {
        navigator.share({ files: [file], text: text }).then(function () { toast('✓ تشارك'); }, function (x) {
          if (x && x.name === 'AbortError') return;
          // بعض التطبيقات ما كتقبلش الملف مع النص ← الملف بوحدو (النص راه منسوخ)
          navigator.share({ files: [file] }).catch(function () { toast('ما خدماتش المشاركة — ضغط «⬇️ حفظ» ونشر من الصور'); });
        });
      } catch (x) { toast('ما خدماتش المشاركة — ضغط «⬇️ حفظ»'); }
    };
  }).catch(function () {
    fail('⌛ هاد الإعلان ما بقاش (الرابط كيبقى 3 أيام).<br><span class="mut">رجع للتطبيق فالحاسوب وضغط «📱 نشر مباشر من التيليفون» من جديد.</span>');
  });
})();
