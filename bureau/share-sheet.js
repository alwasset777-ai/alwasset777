/* 📤 لوحة «شارك» — كل مواقع التواصل، الصورة/الفيديو والنص (نفس استوديو النشر)
   - التيليفون (بالصبع): المشاركة ديال النظام بالملف (واتساب والحالة، إنستغرام… بالصورة).
   - الحاسوب، واتساب / تيليغرام / البريد: المشاركة ديال النظام بالملف ← التطبيق المثبّت كياخد الصورة الحقيقية + النص
     (واتساب فالماك: «Modifier les extensions…» مرة وحدة).
   - الحاسوب، باقي المواقع: المتصفح ما يقدرش يلصق صورة فموقع آخر بوحدو ← الصورة كتتنسخ (ولا كتتحمّل)، الصفحة كتتحل،
     ودليل الخطوات كيبقى ظاهر فاللوحة (ماشي رسالة كتختفي).
   - v290 «📱 نشر مباشر من التيليفون»: الملف + النص كيترفعو مؤقتاً (bucket w777-share، 3 أيام) ← QR ← share.html فالتيليفون
     ← «شارك» ديال التيليفون (واتساب والحالة، فيسبوك، إنستغرام، تيك توك…) مباشرة. الرفع: W777Share.uploader (كيعمّرو app.js).
   - v290 واتساب فالحاسوب: قائمة الماك ما فيهاش واتساب ← الصورة كتتنسخ + 3 اختيارات (التيليفون، التطبيق، الويب).
     المواقع ما كتتحلّش بوحدها: الدليل كيبان أول وزر «↗️ حل …» (قبل كانت الصفحة كتغطي الدليل).
   - v294 «ضغطة وحدة = مشاركة مباشرة» (بحال «مشاركة» من الصور): الحاسوب ←
       واتساب / تيليغرام / البريد: قائمة المشاركة ديال الماك مباشرة بالملف (بحال تطبيق الصور)؛
       فيسبوك / إنستغرام / تيليغرام المربوطين (المدير، «🔗 الربط»): نشر مباشر من الحاسوب (W777Share.publisher)؛
       فيسبوك / إنستغرام / تيك توك / سناب / Pinterest الغير مربوطين: الرمز (QR) كيبان مباشرة ← «شارك» من التيليفون؛
       X / Threads / LinkedIn / Messenger: الصورة كتتنسخ والصفحة كتتحل مباشرة ← «لصق».
   - v296 (طلب المدير: «بلا رمز QR، المشاركة عادية ومباشرة»): الزر الأخضر الكبير والرمز التلقائي تحيدو.
       فيسبوك / إنستغرام / تيليغرام المربوطين ← النشر كيبدا فنفس الضغطة (بلا زر ثاني) ← رابط المنشور؛
       فيسبوك / إنستغرام الغير مربوطين ← بطاقة وحدة «اربط الصفحة مرة وحدة» (الحاسوب ممنوع يدخّل ملف لفيسبوك)؛
       واتساب بلا قائمة الجهاز ← الصورة كتتنسخ + تطبيق واتساب كيتحل مباشرة؛ تيك توك/Pinterest ← التحميل + صفحة الرفع.
   - v304 (طلب المدير: «المشاركة مباشرة حتى فالمجموعات»): واتساب فالحاسوب كيتفكر الطريقة (localStorage «w7s_wa»):
       «menu» = قائمة الماك فيها WhatsApp ← الملف والنص مباشرة؛ «app» (الافتراضي) = الصورة كتتنسخ + تطبيق WhatsApp كيتحل (والنص معمّر).
       o.group = { net: whatsapp|telegram|facebook, url, name }: «📣 شارك فمجموعات الوسيط» ← العمل كيبدا فنفس الضغطة:
       تيليغرام مربوط بالبوت (telegram_group) ← نشر مباشر فالمجموعة؛ ولا قائمة الماك (Telegram) بالملف؛
       واتساب ← المجموعة كتتحل فالتطبيق (whatsapp://chat?code=) والصورة منسوخة؛ فيسبوك ← المجموعة كتتحل والصورة منسوخة.
   الاستعمال: W777Share.open({ blob, name, text, title, group }[, { qr: true }]) — صفحة العقار (الملصق)، REELS، PDF، والاستوديو. */
(function () {
  'use strict';
  if (window.W777Share) return;
  // المجلد ديال هاد الملف (bureau/) ← share.html و vendor/qrcode.js (حتى من reels/ و project/)
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var BASE = SRC ? SRC.replace(/[^/]*$/, '') : location.href.replace(/[^/]*$/, '');
  var api = { uploader: null, publisher: null, recorder: null };
  // v299 «📥 التنزيلات»: كل تحميل/مشاركة كيتسجل فالتطبيق (من هاد الصفحة ولا من التطبيق الأم)
  function recf() {
    if (api.recorder) return api.recorder;
    try { var p = window.parent; if (p && p !== window && p.W777Share && p.W777Share.recorder) return p.W777Share.recorder; } catch (x) { /* */ }
    return null;
  }
  // v294: النشر المباشر (المدير): من هاد الصفحة ولا من التطبيق الأم
  function pubr() {
    var x = api.publisher;
    if (!x) { try { var p = window.parent; if (p && p !== window && p.W777Share) x = p.W777Share.publisher; } catch (y) { /* */ } }
    try { return x && x.ok && x.ok() ? x : null; } catch (y) { return null; }
  }
  var SHEET_NETS = { whatsapp: 1, telegram: 1, email: 1 }, API_NETS = { facebook: 1, instagram: 1, telegram: 1 }, PHONE_NETS = { facebook: 1, instagram: 1, tiktok: 1, snapchat: 1, pinterest: 1 };
  // الرفع: من هاد الصفحة ولا من التطبيق الأم (reels/project داخل التطبيق)
  function upl() {
    if (api.uploader) return api.uploader;
    try { var p = window.parent; if (p && p !== window && p.W777Share && p.W777Share.uploader) return p.W777Share.uploader; } catch (x) { /* موقع آخر */ }
    return null;
  }
  function loadQr() {
    if (window.qrcode) return Promise.resolve(true);
    return new Promise(function (ok) { var s = document.createElement('script'); s.src = BASE + 'vendor/qrcode.js'; s.onload = function () { ok(!!window.qrcode); }; s.onerror = function () { ok(false); }; document.head.appendChild(s); });
  }
  var P = {"whatsapp":"M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z","facebook":"M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z","instagram":"M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077","tiktok":"M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z","messenger":"M12 0C5.24 0 0 4.952 0 11.64c0 3.499 1.434 6.521 3.769 8.61a.96.96 0 0 1 .323.683l.065 2.135a.96.96 0 0 0 1.347.85l2.381-1.053a.96.96 0 0 1 .641-.046A13 13 0 0 0 12 23.28c6.76 0 12-4.952 12-11.64S18.76 0 12 0m6.806 7.44c.522-.03.971.567.63 1.094l-4.178 6.457a.707.707 0 0 1-.977.208l-3.87-2.504a.44.44 0 0 0-.49.007l-4.363 3.01c-.637.438-1.415-.317-.995-.966l4.179-6.457a.706.706 0 0 1 .977-.21l3.87 2.505c.15.097.344.094.491-.007l4.362-3.008a.7.7 0 0 1 .364-.13","telegram":"M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z","x":"M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z","threads":"M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z","pinterest":"M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z","snapchat":"M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z","email":"M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z"};
  var e = encodeURIComponent;
  var svg = function (k) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + P[k] + '"/></svg>'; };
  // m: paste = الصورة كتتلصق (⌘V) ؛ upload = الملف كيتختار ؛ system = المشاركة ديال النظام بالملف
  var NETS = [
    { id: 'whatsapp', n: 'WhatsApp', bg: '#25d366', m: 'wa', inUrl: 1, w: 'اختار المحادثة', url: function (t) { return 'https://web.whatsapp.com/send?text=' + e(t); } },
    { id: 'facebook', n: 'Facebook', bg: '#0866ff', m: 'paste', w: 'ضغط «Quoi de neuf ?» (ولا «Créer une publication» فالصفحة/المجموعة)', url: function () { return 'https://www.facebook.com/'; } },
    { id: 'instagram', n: 'Instagram', bg: 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)', m: 'upload', w: 'ضغط «➕ Créer» ← «Sélectionner sur l’ordinateur»', url: function () { return 'https://www.instagram.com/'; } },
    { id: 'tiktok', n: 'TikTok', bg: '#111111', m: 'upload', w: 'ضغط «Sélectionner» ولا جرّ الملف للصفحة', url: function () { return 'https://www.tiktok.com/tiktokstudio/upload'; } },
    { id: 'messenger', n: 'Messenger', bg: 'linear-gradient(45deg,#0695ff,#a334fa,#ff6968)', m: 'paste', w: 'اختار المحادثة وضغط فخانة الكتابة', url: function () { return 'https://www.messenger.com/'; } },
    { id: 'telegram', n: 'Telegram', bg: '#26a5e4', m: 'system', w: 'اختار المحادثة وضغط فخانة الكتابة', url: function () { return 'https://web.telegram.org/a/'; } },
    { id: 'x', n: 'X', bg: '#000000', m: 'paste', inUrl: 1, w: 'ضغط فخانة المنشور (النص معمّر)', url: function (t) { return 'https://x.com/intent/post?text=' + e(t.slice(0, 270)); } },
    { id: 'threads', n: 'Threads', bg: '#111111', m: 'paste', inUrl: 1, w: 'ضغط فخانة المنشور (النص معمّر)', url: function (t) { return 'https://www.threads.net/intent/post?text=' + e(t.slice(0, 490)); } },
    { id: 'linkedin', n: 'LinkedIn', bg: '#0a66c2', m: 'paste', inUrl: 1, w: 'ضغط فخانة المنشور (النص معمّر)', ic: '<b class="w7s-in">in</b>', url: function (t) { return 'https://www.linkedin.com/feed/?shareActive=true&text=' + e(t); } },
    { id: 'pinterest', n: 'Pinterest', bg: '#e60023', m: 'upload', w: 'ضغط على الخانة ديال الصورة', url: function () { return 'https://www.pinterest.com/pin-builder/'; } },
    { id: 'snapchat', n: 'Snapchat', bg: '#fffc00', fg: '#111', m: 'upload', w: 'Snapchat ما كيقبلش القصص من الحاسوب: صيفط الملف لتيليفونك (AirDrop) ونشرو من التطبيق', url: function () { return 'https://www.snapchat.com/'; } },
    { id: 'email', n: 'البريد', bg: '#ea4335', m: 'system', inUrl: 1, w: 'اختار «Mail»', url: function (t) { return 'mailto:?subject=' + e(t.split('\n')[0].slice(0, 120)) + '&body=' + e(t); } },
  ];
  var CSS = '.w7s-bg{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;font-family:Tajawal,Cairo,system-ui,sans-serif}' +
    '@media(min-width:640px){.w7s-bg{align-items:center}}' +
    '.w7s{direction:rtl;width:100%;max-width:440px;max-height:90vh;overflow-y:auto;background:#fff;color:#121212;border-radius:24px 24px 0 0;padding:20px;box-sizing:border-box;box-shadow:0 20px 60px rgba(0,0,0,.3)}' +
    '@media(min-width:640px){.w7s{border-radius:24px}}' +
    '.w7s-hd{display:flex;align-items:center;gap:12px;margin-bottom:16px}.w7s-th{width:56px;height:56px;border-radius:12px;object-fit:cover;box-shadow:0 2px 8px rgba(0,0,0,.15);background:#111;flex:none}' +
    '.w7s-hd h3{margin:0;font-size:18px;font-weight:900}.w7s-hd p{margin:2px 0 0;font-size:12px;color:#888;font-weight:700}.w7s-tt{flex:1;min-width:0}' +
    '.w7s-x{width:36px;height:36px;border-radius:50%;border:0;background:#f1f1f1;font-size:18px;cursor:pointer;flex:none;color:#333}' +
    '.w7s-g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}' +
    '.w7s-n{display:flex;flex-direction:column;align-items:center;gap:6px;border:0;background:none;cursor:pointer;padding:0;font:inherit}' +
    '.w7s-n i{width:56px;height:56px;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transition:transform .12s}' +
    '.w7s-n:active i{transform:scale(.94)}.w7s-n.done i{box-shadow:0 0 0 4px rgba(37,211,102,.4)}.w7s-n svg{width:26px;height:26px}' +
    '.w7s-n span{font-size:11px;font-weight:700;color:#333}.w7s-in{font-weight:900;font-size:19px;font-style:normal}' +
    '.w7s-gd{border:2px solid #25d366;background:#f0fbf4;border-radius:16px;padding:12px;margin-bottom:14px}.w7s-gd b{display:block;font-size:14px;font-weight:900;margin-bottom:6px}' +
    '.w7s-gd ol{margin:0 0 8px;padding:0 20px 0 0;font-size:13px;font-weight:700;color:#333;line-height:1.7}.w7s-gd .w7s-gb{display:flex;gap:8px;flex-wrap:wrap}' +
    '.w7s-gd .w7s-gb button{padding:7px 12px;border-radius:12px;border:1px solid #ddd;background:#fff;font:inherit;font-weight:900;font-size:12px;cursor:pointer;color:#121212}' +
    '.w7s-direct{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;margin:0 0 14px;padding:12px;border-radius:16px;border:0;background:linear-gradient(135deg,#0f9d58,#25d366);color:#fff;font:inherit;cursor:pointer;box-shadow:0 6px 18px rgba(37,211,102,.35)}' +
    '.w7s-direct b{font-size:15px;font-weight:900}.w7s-direct small{font-size:11.5px;font-weight:700;opacity:.95}' +
    '.w7s-ok{margin:8px 0 0;font-size:13px;font-weight:900;color:#0f5132}.w7s-ko{margin:8px 0 0;font-size:13px;font-weight:900;color:#b00020}' +
    '.w7s-gd .w7s-gb button.w7s-gq{background:#0f9d58;color:#fff;border-color:#0f9d58}' +
    '.w7s-qr{display:flex;justify-content:center;align-items:center;gap:8px;margin:4px 0 10px;min-height:60px;font-size:13px;font-weight:800;color:#333}.w7s-qr svg{width:210px;height:210px;background:#fff;border-radius:12px;padding:6px;box-shadow:0 1px 6px rgba(0,0,0,.12)}' +
    '.w7s-link{direction:ltr;font-size:11px;color:#555;word-break:break-all;text-align:center;margin:0 0 8px}' +
    '.w7s-phone{display:block;width:100%;margin:0 0 10px;padding:10px 12px;border-radius:14px;border:1px dashed #25d366;background:#f6fffa;font:inherit;font-weight:800;font-size:13px;color:#0f5132;cursor:pointer;text-align:center}' +
    '.w7s-pdf{display:flex;align-items:center;justify-content:center;color:#fff;background:#c8102e;font-style:normal;font-weight:900;font-size:15px}' +
    '.w7s-a{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.w7s-a button{padding:10px 4px;border-radius:16px;border:0;background:#f4f4f4;font:inherit;font-weight:900;font-size:14px;cursor:pointer;color:#121212}' +
    '.w7s-a button.dk{background:#121212;color:#fff}.w7s-tip{font-size:11px;color:#888;line-height:1.6;margin:12px 0 0}.w7s-tip bdi{direction:ltr}' +
    '.w7s-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483001;background:#121212;color:#fff;padding:10px 16px;border-radius:14px;font:700 13px/1.5 Tajawal,Cairo,system-ui,sans-serif;direction:rtl;max-width:90vw;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.3)}';

  function css() { if (document.getElementById('w7s-css')) return; var s = document.createElement('style'); s.id = 'w7s-css'; s.textContent = CSS; document.head.appendChild(s); }
  var tmT = 0;
  function toast(m) {
    var t = document.querySelector('.w7s-toast'); if (!t) { t = document.createElement('div'); t.className = 'w7s-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = m; t.hidden = false; clearTimeout(tmT); tmT = setTimeout(function () { t.hidden = true; }, 4000);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.dataset.w7rec = '1'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  // JPEG → PNG (الحافظة ديال المتصفحات كتقبل غير PNG للصور)
  function toPng(blob) {
    if (blob.type === 'image/png') return Promise.resolve(blob);
    return createImageBitmap(blob).then(function (b) {
      var c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); if (b.close) b.close();
      return new Promise(function (ok, ko) { c.toBlob(function (x) { x ? ok(x) : ko(new Error('png')); }, 'image/png'); });
    });
  }
  // نسخ الصورة: خاصها تكون وسط الضغطة (Safari)
  function copyImage(blob) {
    try {
      var CI = window.ClipboardItem; if (!CI || !navigator.clipboard || !navigator.clipboard.write) return Promise.resolve(false);
      return navigator.clipboard.write([new CI({ 'image/png': toPng(blob) })]).then(function () { return true; }, function () { return false; });
    } catch (x) { return Promise.resolve(false); }
  }
  function copyText(t) {
    try { return navigator.clipboard ? navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; }) : Promise.resolve(false); } catch (x) { return Promise.resolve(false); }
  }
  // فتح تطبيق (whatsapp://) — الاختبارات كتشدّو بـ window.__w7nav
  function goApp(u) { if (window.__w7nav) { window.__w7nav(u); return; } location.href = u; }
  function fileOf(o) { return new File([o.blob], o.name, { type: o.blob.type || 'application/octet-stream' }); }
  function canFiles(o) { try { return !!(navigator.canShare && navigator.canShare({ files: [fileOf(o)] })); } catch (x) { return false; } }
  // المشاركة ديال النظام بالملف (وسط الضغطة). ملغية ← والو ؛ ما خدماتش ← تحميل
  function sysShare(o) {
    try {
      return navigator.share({ files: [fileOf(o)], text: o.text || '' }).then(function () { return 'shared'; }, function (x) { if (x && x.name === 'AbortError') return 'cancel'; download(o.blob, o.name); return 'downloaded'; });
    } catch (x) { download(o.blob, o.name); return Promise.resolve('downloaded'); }
  }

  function open(o, opt) {
    if (!o || !o.blob) return;
    css();
    o.name = o.name || 'wasset'; o.text = o.text || '';
    var recd = {};
    function rec(id) { if (recd[id]) return; recd[id] = 1; var r = recf(); if (r) { try { r(o.blob, o.name, id, o.text); } catch (x) { /* */ } } }
    var type = o.blob.type || '', video = /^video\//.test(type), pdf = /pdf$/.test(type) || /\.pdf$/i.test(o.name), image = !video && !pdf;
    var can = canFiles(o);
    var touch = typeof matchMedia === 'function' && !matchMedia('(pointer: fine)').matches, mob = touch && can;
    var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), paste = isMac ? '⌘V' : 'Ctrl+V';
    var what = video ? 'الفيديو' : pdf ? 'الملف' : 'الصورة';
    var url = URL.createObjectURL(o.blob);
    var bg = document.createElement('div'); bg.className = 'w7s-bg'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', 'شارك');
    bg.innerHTML = '<div class="w7s"><div class="w7s-hd">' + (video ? '<video class="w7s-th" muted playsinline preload="metadata"></video>' : pdf ? '<i class="w7s-th w7s-pdf">PDF</i>' : '<img class="w7s-th" alt="">') +
      '<div class="w7s-tt"><h3>📤 ' + (o.group ? '📣 ' + esc(o.group.name || 'المجموعة') : video ? 'شارك الفيديو' : pdf ? 'شارك الـ PDF' : 'شارك الإعلان') + '</h3><p>' + (mob ? 'اختار التطبيق — ' + what + ' والنص كيمشيو معاه' : 'ضغط على أي شبكة ← المشاركة كتبدا مباشرة') + '</p></div>' +
      '<button class="w7s-x" type="button" aria-label="إغلاق">✕</button></div>' +
      '<div class="w7s-g" id="w7s-nets">' + NETS.map(function (n) { return '<button type="button" class="w7s-n" data-net="' + n.id + '"><i style="background:' + n.bg + (n.fg ? ';color:' + n.fg : '') + '">' + (n.ic || svg(n.id)) + '</i><span>' + n.n + '</span></button>'; }).join('') + '</div>' +
      '<div class="w7s-gd" id="w7s-guide" hidden></div>' +
      '<div class="w7s-a"><button type="button" data-act="copy-text">📋 نسخ النص</button><button type="button" class="dk" data-act="download">⬇️ تحميل</button>' +
      (image ? '<button type="button" data-act="system">↗️ أخرى</button>' : '<button type="button" data-act="open">👁️ فتح</button>') + '</div>' +
      (mob ? '' : '<div class="w7s-tip" id="w7s-tip">💡 <bdi>WhatsApp · Telegram · Mail</bdi> ← كيتحلّو مباشرة ب' + what + '. <bdi>Facebook · Instagram</bdi> ← ' + (pubr() && image ? 'كينشر نيشان فالصفحة المربوطة («🔗 الربط»)' : 'من التيليفون') + '.</div>') +
      '</div>';
    var th = bg.querySelector('.w7s-th'); if (!pdf) th.src = url;
    var pngB = null; if (image) toPng(o.blob).then(function (x) { pngB = x; }, function () { /* */ });
    function copyNow() {
      try {
        var CI = window.ClipboardItem; if (!CI || !navigator.clipboard || !navigator.clipboard.write) return Promise.resolve(false);
        return navigator.clipboard.write([new CI({ 'image/png': pngB || toPng(o.blob) })]).then(function () { return true; }, function () { return false; });
      } catch (x) { return Promise.resolve(false); }
    }
    var PB = image ? pubr() : null, LINK = null;
    var linkP = PB ? Promise.resolve().then(function () { return PB.linked(); }).then(function (l) { LINK = l || []; return LINK; }, function () { LINK = []; return LINK; }) : Promise.resolve([]);
    var gd = bg.querySelector('#w7s-guide');
    function close() { bg.remove(); document.removeEventListener('keydown', onKey); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); }
    function onKey(ev) { if (ev.key === 'Escape') close(); }
    // الدليل: الخطوات كيبقاو ظاهرين + أزرار «نسخ النص»، «حل الشبكة»/«عاود»، واتساب بلا الإضافة
    function guide(n, ok, steps, extra) {
      var again = n.m === 'system' && can ? '<button type="button" data-g="again">↗️ عاود</button>' : (n.id === 'snapchat' || n.m === 'wa' ? '' : '<button type="button" data-g="page">↗️ ' + (n.opened ? 'عاود حل ' : 'حل ') + esc(n.n) + '</button>');
      gd.innerHTML = '<b>' + (ok ? '✓' : '⬇️') + ' ' + esc(n.n) + ' — شنو دير دابا:</b><ol>' + steps.filter(Boolean).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' +
        '<div class="w7s-gb">' + (extra || '') + '<button type="button" data-g="qr">📱 من التيليفون</button>' + again + '<button type="button" data-g="text">📋 نسخ النص</button></div>';
      gd.querySelector('[data-g=qr]').onclick = function () { qr(n); };
      var wb = gd.querySelector('[data-g=waweb]'); if (wb) wb.onclick = function () { window.open(n.url(o.text), '_blank', 'noopener'); };
      gd.hidden = false; var tip = bg.querySelector('#w7s-tip'); if (tip) tip.hidden = true;
      gd.querySelector('[data-g=text]').onclick = function () { copyText(o.text).then(function (k) { toast(k ? '✓ تنسخ النص' : 'ما قدرتش ننسخ النص'); }); };
      var a = gd.querySelector('[data-g=again]'); if (a) a.onclick = function () { sysShare(o); };
      var pg = gd.querySelector('[data-g=page]'); if (pg) pg.onclick = function () { window.open(n.url(o.text), '_blank', 'noopener'); };
      var wa = gd.querySelector('[data-g=wa]'); if (wa) wa.onclick = function () { waDirect(n); };
    }
    // واتساب بلا «الإضافة» ديال الماك: الصورة كتتنسخ (ولا الملف كيتحمّل) + تطبيق واتساب كيتحل ← «لصق» فالمحادثة
    function waChoice(n) {
      var btns = '<button type="button" data-g="wa">💬 تطبيق WhatsApp</button><button type="button" data-g="waweb">🌐 WhatsApp Web</button>';
      var after = function (ok) {
        guide(n, ok, [ok ? 'الصورة تنسخات ✓' : what + ' تحمّل (Téléchargements) ✓',
          'الحالة (Statut) ولا أي واحد بلا لصق ← «📱 مباشر من التيليفون» (سكاني الرمز ← «شارك» ← WhatsApp)',
          'من الحاسوب ← «💬 تطبيق WhatsApp» ولا «🌐 WhatsApp Web» ← اختار المحادثة ← ' + (ok ? '«لصق» (' + paste + ')' : 'جرّ ' + what + ' للمحادثة') + ' ← «إرسال»'], btns);
      };
      if (image) copyNow().then(function (ok) { if (!ok) download(o.blob, o.name); after(ok); });
      else { download(o.blob, o.name); after(false); }
    }
    function waMode() { try { return localStorage.getItem('w7s_wa') || ''; } catch (x) { return ''; } }
    function setWa(m) { try { localStorage.setItem('w7s_wa', m); } catch (x) { /* */ } }
    // v304: واتساب فالحاسوب ← الطريقة اللي كتخدم عندك (كتتفكر)
    function waGo(n, grp) {
      if (waMode() === 'menu' && can) {
        sysShare(o);
        guide(n, true, ['قائمة المشاركة تحلّات ← «WhatsApp» ← ' + (grp ? 'المجموعة «' + (grp.name || '') + '»' : 'المحادثة') + ' ← «إرسال» — ' + what + ' والنص مع بعض ✓'],
          '<button type="button" data-g="wamode">💬 WhatsApp ما كيبانش فالقائمة؟</button>');
        var m = gd.querySelector('[data-g=wamode]'); if (m) m.onclick = function () { setWa('app'); waDirect(n, grp); };
        return;
      }
      waDirect(n, grp);
    }
    function waDirect(n, grp) {
      var code = grp && /chat\.whatsapp\.com\/(?:invite\/)?([A-Za-z0-9]{10,})/.exec(grp.url || '');
      var go = function () {
        if (grp) { if (code && !touch) goApp('whatsapp://chat?code=' + code[1]); else window.open(grp.url, '_blank', 'noopener'); return; }
        if (isMac && !touch) goApp('whatsapp://send?text=' + e(o.text)); else window.open(n.url(o.text), '_blank', 'noopener');
      };
      var menuBtn = can ? '<button type="button" data-g="wamenu">↗️ WhatsApp كاين فقائمة المشاركة ديالي</button>' : '';
      var bindMenu = function () { var b = gd.querySelector('[data-g=wamenu]'); if (b) b.onclick = function () { setWa('menu'); waGo(n, grp); }; };
      if (image) {
        copyNow().then(function (ok) {
          if (!ok) download(o.blob, o.name);
          guide(n, ok, grp
            ? (ok ? ['WhatsApp تحلّ على المجموعة «' + (grp.name || '') + '» والصورة منسوخة ✓', 'ضغط فخانة الكتابة ← «لصق» (' + paste + ') ← الصورة كتبان', 'ضغط «📋 نسخ النص» هنا ← رجع «لصق» فالتعليق ← «إرسال» ✓']
              : ['الصورة تحمّلات (Téléchargements) وWhatsApp تحلّ على المجموعة', 'جرّ الصورة للمحادثة (ولا 📎)', '«📋 نسخ النص» ← «لصق» فالتعليق ← «إرسال» ✓'])
            : (ok ? ['تطبيق واتساب تحلّ والنص معمّر — اختار المحادثة ولا المجموعة', 'ضغط فخانة الكتابة ودير «لصق» (' + paste + ') ← الصورة كتبان مع النص', 'ضغط «إرسال» ✓']
              : ['الصورة تحمّلات (Téléchargements)', 'فواتساب اختار المحادثة وجرّ الصورة ليها (ولا 📎)', 'ضغط «إرسال» ✓']), menuBtn);
          bindMenu();
        });
      } else {
        download(o.blob, o.name);
        guide(n, true, [what + ' تحمّل (Téléchargements)', 'فواتساب اختار المحادثة وجرّ ' + what + ' من «Téléchargements» للمحادثة (ولا 📎)', 'النص معمّر ← «إرسال» ✓']);
      }
      go();
    }
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (ev) { if (ev.target === bg) close(); });
    bg.querySelector('.w7s-x').onclick = close;
    bg.querySelectorAll('[data-net]').forEach(function (b) {
      b.onclick = function () {
        var n = NETS.filter(function (x) { return x.id === b.dataset.net; })[0]; if (!n) return;
        bg.querySelectorAll('.w7s-n.done').forEach(function (x) { x.classList.remove('done'); }); b.classList.add('done');
        rec(n.id);
        if (mob) { sysShare(o); return; }
        // v294: ضغطة وحدة = مشاركة مباشرة
        if (API_NETS[n.id] && PB && LINK && LINK.indexOf(n.id) >= 0) { apiPub(n); return; }
        // v296: فيسبوك / إنستغرام (الحاسوب): مربوط ← نشر فنفس الضغطة؛ ما مربوطش ← «اربط مرة وحدة»
        if ((n.id === 'facebook' || n.id === 'instagram') && image) {
          if (PB && LINK === null) { showGd('<b>⏳ ' + esc(n.n) + '…</b>'); linkP.then(function (l) { if (l.indexOf(n.id) >= 0) apiPub(n); else needLink(n); }); return; }
          needLink(n); return;
        }
        if (n.id === 'whatsapp') { waGo(n); return; } // v304
        if (SHEET_NETS[n.id] && can) {
          sysShare(o);
          var app0 = n.id === 'email' ? 'Mail' : n.n;
          guide(n, true, ['القائمة ديال المشاركة تحلّات (بحال «مشاركة» من الصور) ← اختار «' + app0 + '» — ' + what + ' والنص كيمشيو مباشرة',
            'ما كاينش «' + app0 + '» فالقائمة؟ ضغط «Modifier les extensions…» (ولا «Plus…») وشعّل ' + app0 + ' — مرة وحدة فقط',
            n.id === 'whatsapp' ? 'الحالة (Statut): «📱 مباشر من التيليفون»' : ''],
            n.id === 'whatsapp' ? '<button type="button" data-g="wa">💬 بلا الإضافة</button><button type="button" data-g="waweb">🌐 WhatsApp Web</button>' : '');
          return;
        }
        if (n.id === 'whatsapp') { waDirect(n); return; }
        if (n.id === 'snapchat') { qr(n); return; }
        if (n.m === 'system' && can) {
          sysShare(o);
          var app = n.id === 'email' ? 'Mail' : n.n;
          guide(n, true, ['فالقائمة اللي بانت اختار «' + app + '» — ' + what + ' والنص كيمشيو معاه نيشان',
            'ما كاينش «' + app + '» فالقائمة؟ ضغط «Modifier les extensions…» وشعّل ' + app + ' (مرة وحدة فقط)',
            n.id === 'whatsapp' ? 'ولا ضغط «💬 بلا الإضافة» تحت: ' + (image ? 'الصورة كتتنسخ' : what + ' كيتحمّل') + ' وواتساب كيتحل' : '',
            n.id === 'whatsapp' ? 'الحالة (Statut) كتتزاد من التيليفون ← «📱 صيفطو للتيليفون»' : ''],
            n.id === 'whatsapp' ? '<button type="button" data-g="wa">💬 بلا الإضافة</button>' : '');
          return;
        }
        if (n.id === 'whatsapp') { waChoice(n); return; }
        if ((n.m === 'paste' || n.m === 'system') && image) {
          // v294: النسخ والصفحة فنفس الضغطة (بلا زر ثاني)
          var cp = copyNow(); window.open(n.url(o.text), '_blank', 'noopener'); n.opened = 1;
          cp.then(function (ok) {
            if (!ok) download(o.blob, o.name);
            guide(n, ok, ok
              ? [n.n + ' تحلّ فصفحة جديدة والصورة منسوخة ✓', 'فـ' + n.n + ': ' + n.w, 'دير «لصق» (' + paste + ') ← الصورة كتبان', n.inUrl ? 'النص معمّر ← ضغط «نشر» ✓' : 'رجع هنا ضغط «📋 نسخ النص» ولصقو تحت الصورة، ومن بعد «نشر»']
              : [n.n + ' تحلّ والصورة تحمّلات (Téléchargements)', 'فـ' + n.n + ': ' + n.w + ' وزيد الصورة (📷)', 'ضغط «📋 نسخ النص» ولصقو، ومن بعد «نشر»']);
          });
          return;
        }
        // upload (ولا فيديو / PDF): الملف كيتحمّل والنص كيتنسخ
        download(o.blob, o.name);
        if (n.id !== 'snapchat') { window.open(n.url(o.text), '_blank', 'noopener'); n.opened = 1; } // v296: الصفحة كتتحل فنفس الضغطة
        copyText(o.text).then(function (ok) {
          guide(n, true, [what + (image ? ' تحمّلات' : ' تحمّل') + ' (Téléchargements)' + (ok && o.text ? ' والنص تنسخ' : '') + (n.id === 'snapchat' ? '' : ' و' + n.n + ' تحلّ'), 'فـ' + n.n + ': ' + (image || n.m === 'upload' ? n.w : 'ضغط «Photo/vidéo» ولا 📎'),
            n.id === 'snapchat' ? '' : 'اختار ' + what + ' من «Téléchargements» (ولا جرّو للصفحة)', n.id === 'snapchat' ? '' : 'فالوصف دير «لصق» (' + paste + ') ← النص، ومن بعد «نشر»']);
        });
      };
    });
    bg.querySelector('[data-act=copy-text]').onclick = function () { copyText(o.text).then(function (ok) { toast(ok ? '✓ تنسخ النص' : 'ما قدرتش ننسخ النص'); }); };
    bg.querySelector('[data-act=download]').onclick = function () { rec('general'); download(o.blob, o.name); toast('✓ ' + what + ' كيتحمّل ← «Téléchargements»'); };
    var sy = bg.querySelector('[data-act=system]'); if (sy) sy.onclick = function () { rec('other'); if (can) sysShare(o); else { download(o.blob, o.name); toast('✓ ' + what + ' كيتحمّل'); } };
    var op = bg.querySelector('[data-act=open]'); if (op) op.onclick = function () { var w = window.open(url, '_blank'); if (!w) { download(o.blob, o.name); toast('✓ ' + what + ' كيتحمّل ← «Téléchargements»'); } };
    // 📱 نشر مباشر من التيليفون: رفع مؤقت ← QR ← share.html ← «شارك» ديال التيليفون
    var hand = null;
    function showGd(h) { gd.innerHTML = h; gd.hidden = false; var tip = bg.querySelector('#w7s-tip'); if (tip) tip.hidden = true; try { gd.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { /* */ } }
    function airBtn() { return can ? '<button type="button" data-g="air">AirDrop</button>' : ''; }
    function bindAir() { var a = gd.querySelector('[data-g=air]'); if (a) a.onclick = airdrop; }
    function qr(n) {
      n = n && n.id ? n : null;
      var hd = n ? '📱 ' + esc(n.n) + ' — من التيليفون مباشرة (بحال الصور)' : '📱 سكاني هاد الرمز بكاميرا التيليفون';
      var lk = n && API_NETS[n.id] && PB && image ? '<button type="button" data-g="acc">🔗 اربط ' + esc(n.n) + ' مرة وحدة ← النشر من الحاسوب بضغطة</button>' : '';
      var bindAcc = function () { var b = gd.querySelector('[data-g=acc]'); if (b) b.onclick = function () { close(); try { PB.settings(); } catch (x) { /* */ } }; };
      var up = upl();
      bg.querySelectorAll('.w7s-n.done').forEach(function (x) { x.classList.remove('done'); });
      if (!up) {
        showGd('<b>' + hd + ':</b><ol><li>دخل لحسابك فتطبيق «مجموعة الوسيط» باش يخدم الرمز (QR)</li>' + (can ? '<li>ولا «AirDrop» ← التيليفون ديالك ← من تمّ «مشاركة» لأي تطبيق</li>' : '<li>ولا حمّل ' + what + ' وصيفطو لتيليفونك</li>') + '</ol><div class="w7s-gb">' + airBtn() + lk + '</div>');
        bindAir(); bindAcc(); return;
      }
      showGd('<b>' + hd + ':</b><div class="w7s-qr">⏳ كنوجّد الرمز… (' + what + ' كيترفع)</div>');
      hand = hand || Promise.resolve().then(function () { return up(o.blob, o.name, o.text); });
      hand.then(function (path) {
        var link = BASE + 'share.html?f=' + path;
        return loadQr().then(function (has) {
          var svgq = '';
          if (has) { try { var q = window.qrcode(0, 'M'); q.addData(link); q.make(); svgq = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }); } catch (x) { svgq = ''; } }
          showGd('<b>' + hd + ':</b><div class="w7s-qr" id="w7s-qrbox">' + (svgq || '🔗') + '</div><p class="w7s-link">' + esc(link) + '</p>' +
            '<ol><li>حل «الكاميرا» فالتيليفون ووجّهها للرمز ← ضغط على الرابط اللي كيبان</li><li>ضغط «📤 شارك» ← اختار ' + (n ? esc(n.n) : 'WhatsApp (الحالة ولا شي حد)، Facebook، Instagram (ستوري ولا منشور)، TikTok…') + '</li><li>' + what + ' والنص كيمشيو مباشرة ✓</li></ol>' +
            '<div class="w7s-gb"><button type="button" data-g="link">📋 نسخ الرابط</button><button type="button" data-g="wame">💬 صيفط الرابط فواتساب</button>' + airBtn() + lk + '</div><p class="w7s-tip">🔒 الرابط سري (رقم عشوائي) وكيتمسح من بعد 3 أيام.</p>');
          gd.dataset.link = link;
          gd.querySelector('[data-g=link]').onclick = function () { copyText(link).then(function (k) { toast(k ? '✓ تنسخ الرابط' : link); }); };
          bindAcc();
          gd.querySelector('[data-g=wame]').onclick = function () { window.open('https://wa.me/?text=' + e('📱 ' + (o.title || what) + '\n' + link), '_blank', 'noopener'); };
          bindAir();
        });
      }, function (er) {
        hand = null;
        var off = /fetch|network|load failed|timeout/i.test(String((er && er.message) || er));
        showGd('<b>⚠️ ' + (n ? esc(n.n) + ': ' : '') + 'ما قدرتش نوجّد الرمز</b><ol><li>' + (off ? 'ما كاينش الإنترنت — تأكد وعاود' : /nologin|غير متصل|SESSION/i.test(String((er && er.message) || er)) ? 'خاصك تدخل لحسابك فالتطبيق' : /413|too large|size/i.test(String((er && er.message) || er)) ? what + ' كبير بزاف (أكثر من 50 ميغا)' : 'عاود من بعد شوية') + '</li>' + (can ? '<li>ولا «AirDrop» ← التيليفون ديالك</li>' : '') + '</ol><div class="w7s-gb"><button type="button" class="w7s-gq" data-g="retry">↻ عاود</button>' + airBtn() + '</div>');
        gd.querySelector('[data-g=retry]').onclick = function () { qr(n); }; bindAir();
      });
    }
    var dq = bg.querySelector('[data-act=qr]'); if (dq) dq.onclick = function () { qr(); };
    // 🚀 v294: النشر المباشر من الحاسوب (الصفحة/القناة المربوطة)
    function apiPub(n) {
      showGd('<b>🚀 ' + esc(n.n) + ' — نشر مباشر من الحاسوب</b><ol><li>' + what + ' والنص غادي يتنشرو فـ' + (n.id === 'telegram' ? 'القناة' : n.id === 'telegram_group' ? 'المجموعة' : 'الصفحة') + ' ديالك المربوطة</li></ol>' +
        '<div class="w7s-gb"><button type="button" class="w7s-gq" data-g="pub">🚀 انشر دابا</button></div><div id="w7s-pubres"></div>');
      var b = gd.querySelector('[data-g=pub]');
      var go = function () {
        b.disabled = true; b.textContent = '⏳ كننشر…';
        Promise.resolve().then(function () { return PB.publish(o.blob, o.text, [n.id]); }).then(function (res) {
          var r = (res && res[n.id]) || {};
          gd.querySelector('#w7s-pubres').innerHTML = r.ok ? '<p class="w7s-ok">✅ تنشر فـ' + esc(n.n) + (r.url ? ' — <a href="' + esc(r.url) + '" target="_blank" rel="noopener">شوف المنشور</a>' : '') + '</p>' : '<p class="w7s-ko">⚠️ ما تنشرش' + (r.error ? ': ' + esc(r.error) : '') + ' — جرّب «📱 من التيليفون»</p>';
          b.textContent = r.ok ? '✓ تنشر' : '🚀 عاود'; b.disabled = !!r.ok;
        }, function (er) {
          gd.querySelector('#w7s-pubres').innerHTML = '<p class="w7s-ko">⚠️ ' + esc(String((er && er.message) || er).slice(0, 120)) + '</p>';
          b.disabled = false; b.textContent = '🚀 عاود';
        });
      };
      b.onclick = go; go(); // v296: النشر كيبدا فنفس الضغطة
    }
    // v296: فيسبوك / إنستغرام ما مربوطينش: المتصفح ممنوع يدخّل ملف لفيسبوك ← الربط مرة وحدة (فابور) هو النشر المباشر
    function needLink(n) {
      var acc = PB ? '<button type="button" class="w7s-gq" data-g="acc">🔗 اربط ' + esc(n.n) + ' دابا (مرة وحدة)</button>' : '';
      showGd('<b>' + esc(n.n) + ' — النشر المباشر من الحاسوب</b><ol>' +
        (PB ? '<li>اربط صفحة ' + esc(n.n) + (n.id === 'instagram' ? ' (الحساب المهني)' : '') + ' مرة وحدة فـ«🔗 الربط» — فابور</li><li>من بعد: ضغطة وحدة على ' + esc(n.n) + ' هنا ← الإعلان كيتنشر نيشان ✓</li>'
          : '<li>' + esc(n.n) + ' ما كيقبلش ' + what + ' من متصفح الحاسوب (ممنوع)</li><li>من التيليفون كيمشي نيشان: «مشاركة» ← ' + esc(n.n) + '</li>') +
        '</ol><div class="w7s-gb">' + acc + '<button type="button" data-g="qr">📱 من التيليفون</button></div>');
      var a = gd.querySelector('[data-g=acc]'); if (a) a.onclick = function () { close(); try { PB.settings(); } catch (x) { /* */ } };
      gd.querySelector('[data-g=qr]').onclick = function () { qr(n); };
    }
    function airdrop() {
      sysShare(o);
      gd.innerHTML = '<b>📱 AirDrop — شنو دير دابا:</b><ol><li>فالقائمة اللي بانت اختار «AirDrop» ← التيليفون ديالك</li><li>فالتيليفون ' + what + ' كيتحفظ (الصور ولا Fichiers)</li><li>من التيليفون: «مشاركة» ← واتساب (حتى «الحالة»)، فيسبوك، إنستغرام، تيك توك… كلشي مباشر</li></ol>';
      gd.hidden = false; var tip = bg.querySelector('#w7s-tip'); if (tip) tip.hidden = true;
    };
    document.body.appendChild(bg);
    var first = bg.querySelector('[data-net]'); if (first && !mob) first.focus({ preventScroll: true });
    if (opt && opt.qr) qr();
    // 📣 v304: مجموعات الوسيط ← العمل كيبدا فنفس الضغطة
    function runGroup(g) {
      var n0 = NETS.filter(function (x) { return x.id === g.net; })[0]; if (!n0) return;
      var n = {}; for (var k in n0) n[k] = n0[k];
      n.url = function () { return g.url; }; n.m = g.net === 'whatsapp' ? 'wa' : 'paste';
      var b = bg.querySelector('[data-net="' + n.id + '"]'); if (b) b.classList.add('done');
      rec(n.id);
      if (mob) { sysShare(o); showGd('<b>📣 ' + esc(g.name || n.n) + '</b><ol><li>اختار «' + esc(n.n) + '» ← المجموعة ← «إرسال» — ' + what + ' والنص مع بعض ✓</li></ol>'); return; }
      if (g.net === 'whatsapp') { waGo(n, g); return; }
      if (g.net === 'telegram') {
        var ln = null; try { ln = PB && PB.linkedNow ? PB.linkedNow() : null; } catch (x) { ln = null; }
        if (image && ln && ln.indexOf('telegram_group') >= 0) { apiPub({ id: 'telegram_group', n: 'مجموعة تيليغرام' }); return; }
        if (can) {
          sysShare(o);
          guide(n, true, ['القائمة تحلّات ← «Telegram» ← المجموعة «' + (g.name || '') + '» ← «Envoyer» — ' + what + ' والنص مع بعض ✓',
            'ما كاينش Telegram فالقائمة؟ «Modifier les extensions…» ← شعّلو (مرة وحدة)',
            PB ? 'بلا حتى ضغطة: زيد البوت للمجموعة واربطها فـ«🔗 الربط» ← النشر كيولي أوتوماتيكي' : ''], '<button type="button" data-g="again">↗️ عاود</button>');
          return;
        }
      }
      var cp = image ? copyNow() : Promise.resolve(false);
      if (!image) download(o.blob, o.name);
      window.open(g.url, '_blank', 'noopener'); n.opened = 1;
      cp.then(function (ok) {
        if (image && !ok) download(o.blob, o.name);
        guide(n, ok, [(n.id === 'facebook' ? 'المجموعة «' : 'تيليغرام تحلّ على «') + (g.name || '') + '» ✓' + (ok ? ' والصورة منسوخة' : ' و' + what + ' تحمّل'),
          n.id === 'facebook' ? 'ضغط «Écrivez quelque chose…» (اكتب شيئاً)' : 'ضغط فخانة الكتابة',
          ok ? '«لصق» (' + paste + ') ← الصورة كتبان' : 'زيد ' + what + ' من «Téléchargements» (📷)',
          'ضغط «📋 نسخ النص» هنا ← «لصق» ← «نشر» ✓']);
      });
    }
    if (o.group && o.group.url && o.group.auto !== false) runGroup(o.group);
    else if (o.group && o.group.url) showGd('<b>📣 ' + esc(o.group.name || '') + '</b><div class="w7s-gb"><button type="button" class="w7s-gq" data-g="grp">▶️ شارك فـ«' + esc(o.group.name || '') + '»</button></div>'), gd.querySelector('[data-g=grp]').onclick = function () { runGroup(o.group); };
    return { close: close, url: url, qr: qr };
  }
  api.open = open; api.nets = NETS.map(function (n) { return n.id; }); api.base = BASE;
  api.icon = function (id) { return P[id] ? svg(id) : ''; }; // v291: الأيقونات فـ«🔗 الربط»
  window.W777Share = api;
})();
