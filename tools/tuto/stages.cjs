// مراحل الفيديو التعليمي (الترتيب = ترتيب التعلم). كل مرحلة: عنوان + شعار + الدروس المرتبطة فـ docs/bureau/guide-data.js (أرقام الدروس) + سيناريو التصوير
// E.cap(نص, async () => {...}) = النص كيبان تحت الهاتف طول مدة هاد الحركات. E.open(url) = صفحة كاملة (بلا الحساب).
// ملي تتبدل الواجهة: بدّل المحددات هنا ← node tools/tuto/film.cjs RAW ← python3 tools/tuto/compose.py RAW docs/bureau/tuto ← python3 tools/tuto/player.py
const closeAll = E => E.eval(() => { document.querySelectorAll('.modal-back,.modal-bg,.sheet-back,.add-drop,.st-view').forEach(x => x.remove()); const c = document.querySelector('#ag-close'); if (c && c.offsetParent) c.click(); });
module.exports = [
  {
    n: 1, t: 'ثبّت التطبيق وادخل بالإيميل', tag: 'دقيقة واحدة وتكون جاهزا', lessons: [1, 2, 3], go: '#/qr',
    intro: 'التطبيق يعمل من الهاتف أو الحاسوب بلا متجر تطبيقات: رابط واحد، ثم «إضافة إلى الشاشة الرئيسية»، والدخول بكود يصلك في الإيميل.',
    async film(E) {
      await E.cap('صفحة «ثبّت التطبيق» تشرح الخطوات حسب هاتفك', async () => { await E.open('install.html', 1600); await E.hold(1500); await E.scroll(420, 1600); await E.hold(500); });
      await E.cap('بدون حساب؟ جرّب التطبيق كزائر بمعلومات خيالية', async () => { await E.open('?gate=visit#/', 2600); await E.hold(1800); });
      await E.cap('«دخول»: اكتب بريدك واضغط «أرسل الكود»', async () => { await E.open('?gate=1#/', 1800); await E.type('#au-mail', 'contact@exemple.ma'); await E.tap('#au-send', 1200); });
      await E.cap('اكتب الكود (6 أرقام) — بلا كلمة سر', async () => { await E.type('#au-code', '123456'); await E.live(2600); });
    },
  },
  {
    n: 2, t: 'الشاشة الرئيسية وزر «➕ إضافة»', tag: 'يومك كله في نظرة واحدة', lessons: [4, 5, 6], go: '#/',
    intro: 'الشاشة الرئيسية لوحة القيادة: أربع دوائر سريعة، سطرا الخدمات، المجموعات، والعدادات.',
    async film(E) {
      await E.cap('أربع دوائر: إضافة · بحث · إعلانات فورية · التمويل', async () => { await E.go('#/', 1500); await E.hold(1800); });
      await E.cap('«➕ إضافة»: عقار، طلب، موعد… في ضغطتين', async () => { await E.tap('.hs-circ [data-hm=add]', 1600); await E.hold(800); await closeAll(E); });
      await E.cap('سطرا «خدمات المجموعة» و«مجموعة الوسيط»', async () => { await E.go('#/', 900); await E.scrollTo('.hrow', 1000); await E.tap('.hrow[data-hr=svc] .hr-head', 1600); await E.hold(700); await closeAll(E); });
      await E.cap('العدادات و«📅 أسبوعك»: أرقام مكتبك أمامك', async () => { await E.go('#/', 900); await E.scrollTo('.hstats', 1400); await E.hold(1200); });
      await E.cap('«المزيد» و«🧭 اكتشف التطبيق»: كل الخدمات', async () => { await E.tap('#bn-more', 1500); await E.hold(600); await closeAll(E); await E.go('#/explore', 1300); await E.scroll(500, 1600); });
    },
  },
  {
    n: 3, t: 'أضف عقارك الأول', tag: 'ملف احترافي لكل عقار', lessons: [7, 8], go: '#/property/new',
    intro: 'كل عقار له ملف كامل: العملية، النوع، الموقع، المساحة، الثمن، الصور والوثائق. الخانات تتغير حسب نوع العقار.',
    async film(E) {
      await E.cap('اختر العملية ونوع العقار', async () => { await E.go('#/property/new', 1400); await E.hold(1400); await E.scroll(480, 1600); });
      await E.cap('المدينة والحي والثمن والمساحة — والباقي في «＋ المزيد»', async () => { await E.scroll(700, 2200); await E.hold(600); });
      await E.cap('«📝 صف عقارك» والصور: الغلاف والعلامة تلقائيا', async () => { await E.eval(() => { const d = [...document.querySelectorAll('details')].find(x => /صف عقارك/.test(x.textContent)); if (d) d.open = true; }); await E.scroll(900, 2400); await E.hold(900); });
    },
  },
  {
    n: 4, t: 'العقارات: القائمة، العرض والملصق', tag: 'اعرض عقاراتك كالمحترفين', lessons: [9, 10, 53, 54], go: '#/properties',
    intro: 'ابحث وصفّ عقاراتك في ثوان، ثم افتح أي عقار لتعرضه على الزبون أو تصنع له ملصقا برمز QR وتشاركه.',
    async film(E) {
      await E.cap('قائمة العقارات: الفلاتر و«🔒 خاص بيا»', async () => { await E.go('#/properties', 1400); await E.hold(1200); await E.scroll(600, 2000); });
      await E.cap('افتح العقار: الصور، التفاصيل والأزرار', async () => { await E.go('#/properties', 900); await E.tap('a[href^="#/property/"]:not([href$="/new"])', 1600); await E.hold(800); await E.scroll(600, 2000); });
      await E.cap('«🖼️ ملصق إعلاني»: الثمن، الشعار ورمز QR', async () => { await E.tap('#p-poster', 2400); await E.hold(1200); });
      await E.cap('«مشاركة»: كل الشبكات في لوحة واحدة', async () => { await E.tap('#pp-share', 1500); await E.hold(1200); await closeAll(E); });
    },
  },
  {
    n: 5, t: 'ملف العقار والخصوصية', tag: 'لا تبع عقارا ملفه ناقص', lessons: [11, 12, 18], go: '#/properties',
    intro: 'مراجعة الوثائق وعلامات الخطر، من يرى العقار وصوره، وورقة الزيارة الموقعة بالأصبع.',
    async film(E) {
      await E.cap('«📋 مراجعة ملف العقار» و«🚩 علامات الخطر»', async () => { await E.go('#/properties', 900); await E.tap('a[href^="#/property/"]:not([href$="/new"])', 1800); await E.scrollTo('.pck', 1800); await E.hold(1400); });
      await E.cap('«👁️ من يرى هذا العقار؟»: لك، للمشتركين، أو للزوار', async () => { await E.scrollTo('.vis-card, .vis-master', 1500); await E.hold(1400); });
      await E.cap('«👣 الزيارات»: الزائر يوقع بأصبعه', async () => { await E.scrollTo('#v-add', 1500); await E.hold(1300); });
    },
  },
  {
    n: 6, t: 'الزبناء والطلبات والمطابقة الذكية', tag: 'لن يضيع منك أي زبون', lessons: [13, 14, 15, 16], go: '#/requests',
    intro: 'سجّل طلب كل زبون — حتى بلصق رسالته من واتساب — والتطبيق يقترح عليه العقارات المناسبة تلقائيا.',
    async film(E) {
      await E.cap('طلبات الزبناء في مكان واحد', async () => { await E.go('#/requests', 1300); await E.hold(1400); });
      await E.cap('«📋 لصق رسالة الزبون»: الاستمارة تملأ نفسها', async () => { await E.go('#/request/new', 1300); await E.hold(1400); await E.scroll(500, 1600); });
      await E.cap('ملف الزبون والعقارات المقترحة له', async () => { await E.go('#/requests', 900); await E.tap('a[href^="#/request/"]:not([href$="/new"])', 1500); await E.scroll(700, 2200); });
      await E.cap('«المطابقة»: كل زبون مع العقار المناسب', async () => { await E.go('#/matching', 1300); await E.hold(1200); await E.scroll(500, 1800); });
    },
  },
  {
    n: 7, t: 'المواعيد والتذكيرات', tag: 'كل زيارة في وقتها', lessons: [17], go: '#/appointments',
    intro: 'نظّم زياراتك وتوقيعاتك مع التذكير، ومواعيد اليوم تظهر في الرئيسية وفي ترحيب منير.',
    async film(E) {
      await E.cap('مواعيد اليوم والقادمة', async () => { await E.go('#/appointments', 1300); await E.hold(1800); });
      await E.cap('موعد جديد: الزبون، العقار، اليوم والساعة', async () => { await E.go('#/appointment/new', 1300); await E.hold(1300); await E.scroll(500, 1800); });
    },
  },
  {
    n: 8, t: 'الأسعار والعقود ومراحل التملك', tag: 'أرقام ووثائق تقنع الجميع', lessons: [19, 20, 21], go: '#/estimate',
    intro: 'قارن الثمن بأثمان الحي، واطبع العقود الجاهزة، واشرح للزبون مراحل الشراء حتى التسجيل.',
    async film(E) {
      await E.cap('مقارنة الأسعار: ثمن المتر في الحي', async () => { await E.go('#/estimate', 1300); await E.hold(1200); await E.scroll(700, 2200); });
      await E.cap('مكتبة العقود: جاهزة للتعبئة والطباعة', async () => { await E.go('#/contracts', 1300); await E.hold(1000); await E.scroll(700, 2200); });
      await E.cap('مراحل تملك العقار خطوة بخطوة', async () => { await E.go('#/ownership', 1300); await E.hold(1000); await E.scroll(700, 2200); });
    },
  },
  {
    n: 9, t: 'التمويل العقاري وحساب القرض', tag: 'البنوك وشركات التمويل في جيبك', lessons: [52], go: '#/tamwil',
    intro: 'احسب القسط الشهري في ثوان، وتعرّف على جهات التمويل ومراحل الملف.',
    async film(E) {
      await E.cap('حساب القرض: الشهرية والدخل اللازم', async () => { await E.go('#/loan', 1300); await E.hold(1200); await E.scroll(500, 1800); });
      await E.cap('دائرة «التمويل العقاري» في الرئيسية', async () => { await E.go('#/', 1200); await E.tap('.hs-circ a[href="#/tamwil"]', 1800); await E.hold(900); await E.scroll(800, 2400); });
    },
  },
  {
    n: 10, t: 'الكراء والمداخيل والتقرير الشهري', tag: 'مداخيلك تحت السيطرة', lessons: [57, 58, 59], go: '#/finance',
    intro: 'تابع الكراء الشهري والوصولات، المداخيل والمصاريف والربح، واطبع تقرير الشهر بضغطة.',
    async film(E) {
      await E.cap('تدبير الكراء: الأداءات والمتأخرات', async () => { await E.go('#/rentals', 1300); await E.hold(1400); await E.scroll(400, 1400); });
      await E.cap('المداخيل والمصاريف والربح الصافي', async () => { await E.go('#/finance', 1300); await E.hold(1200); await E.scroll(600, 2000); });
      await E.cap('التقرير الشهري جاهز للطباعة PDF', async () => { await E.go('#/report', 1300); await E.hold(1200); await E.scroll(600, 2000); });
    },
  },
  {
    n: 11, t: 'منير: المساعد الذكي', tag: 'يكتب ويتكلم 19 لغة', lessons: [24, 25], go: '#/',
    intro: 'منير يعرف عقاراتك وطلباتك ومواعيدك، ويجيب بالكتابة والصوت، ويسجل لك عقارا أو طلبا أو موعدا بعد تأكيدك.',
    async film(E) {
      await E.cap('اضغط صورة منير: الترحيب ومواعيد اليوم', async () => { await E.go('#/', 1000); await E.tap('#agent-fab', 2000); await E.hold(1200); });
      await E.cap('اسأله: «شنو المواعيد ديال اليوم؟»', async () => { await E.type('#ag-text', 'شنو المواعيد ديال اليوم؟'); await E.page.keyboard.press('Enter'); await E.live(2600); await E.hold(1200); await closeAll(E); });
      await E.cap('الإعدادات: اللغة، الصوت، و«طريقة كلامك»', async () => { await E.go('#/settings?s=office', 1500); await E.scrollTo('#ag-vmode-set, #ag-lang', 1500); await E.hold(1200); });
    },
  },
  {
    n: 12, t: 'الأكاديمية والوسيط GAMES', tag: 'تعلّم المهنة وأنت تلعب', lessons: [22, 23], go: '#/learn',
    intro: 'سبع وحدات من مندوب إلى صاحب وكالة، بالاختبار والشهادة، وسبع ألعاب عقارية بالمدن المغربية.',
    async film(E) {
      await E.cap('أكاديمية الوسيط: 7 وحدات و42 درسا', async () => { await E.go('#/learn', 1800); await E.hold(1200); await E.scroll(700, 2200); });
      await E.cap('الدرس: الأهداف، المصطلحات، المثال والتمرين', async () => { await E.go('#/learn/M1/0', 1600); await E.hold(1000); await E.scroll(800, 2400); });
      await E.cap('الوسيط GAMES: سبع ألعاب بالمراحل والنجوم', async () => { await E.go('#/game', 1800); await E.hold(1400); await E.scroll(400, 1500); });
    },
  },
  {
    n: 13, t: 'مجموعة الوسيط وعقارات الشبكة', tag: 'أكبر شبكة عقارية مترابطة', lessons: [26, 27, 28], go: '#/agencies',
    intro: 'عقارات كل المشتركين في مكان واحد، ودليل المشتركين داخل المغرب وخارجه، والتنبيه عند نزول عقار يناسبك.',
    async film(E) {
      await E.cap('«مجموعة الوسيط»: كل الفئات وعدد المشتركين', async () => { await E.go('#/', 1000); await E.scrollTo('.hrow[data-hr=net]', 1000); await E.tap('.hrow[data-hr=net] .hr-head', 1600); await E.hold(900); await closeAll(E); });
      await E.cap('عقارات الشبكة: ابحث و«🔔 نبهني بالجديد»', async () => { await E.go('#/agencies', 1800); await E.hold(800); await E.scroll(900, 2600); });
      await E.cap('افتح العقار: «❤️ عجبني — تواصلو معايا»', async () => { await E.tap('a[href^="#/agencies/p/"]', 1800); await E.scroll(700, 2200); });
      await E.cap('الدليل: داخل المغرب وخارجه', async () => { await E.go('#/agencies/dir', 1500); await E.hold(900); await E.scroll(900, 2400); });
    },
  },
  {
    n: 14, t: 'الوسطاء والمقاولات والتشطيب والموثقون', tag: 'كل مهن العقار في مجموعة واحدة', lessons: [29, 30, 31], go: '#/finishing',
    intro: 'كل شركة تنشر خدماتها ومنتجاتها بالصور والثمن، والموثقون بأتعابهم والوثائق المطلوبة، مع حاسبة مصاريف الشراء.',
    async film(E) {
      await E.cap('الوسطاء العقاريون في مدينتك', async () => { await E.go('#/brokers', 1500); await E.hold(900); await E.scroll(500, 1600); });
      await E.cap('المقاولات: الخدمات وشارة «✅ مصنفة»', async () => { await E.go('#/contractors', 1600); await E.hold(900); await E.scroll(600, 1800); });
      await E.cap('التشطيب: المنتجات والخدمات بالصور والثمن', async () => { await E.go('#/finishing', 1600); await E.hold(900); await E.scroll(600, 1800); });
      await E.cap('الموثقون: الأتعاب، الوثائق، وحاسبة المصاريف', async () => { await E.go('#/notaries', 1600); await E.hold(1200); await E.scroll(500, 1600); });
    },
  },
  {
    n: 15, t: 'المستثمرون والمشاريع والجمعيات', tag: 'فكرتك تستحق مستثمرا', lessons: [32, 33, 34, 35], go: '#/projects',
    intro: 'طلبات وفرص الاستثمار، والمشاريع الباحثة عن تمويل، ومشاريع وحاجيات الجمعيات السكنية.',
    async film(E) {
      await E.cap('المستثمرون: الطلبات والفرص', async () => { await E.go('#/investors', 1600); await E.hold(1000); await E.scroll(500, 1600); });
      await E.cap('عرض المشاريع: ابحث عن تمويل أو شريك', async () => { await E.go('#/projects', 1500); await E.hold(1000); await E.scroll(700, 2200); });
      await E.cap('الجمعيات السكنية: المشاريع والحاجات', async () => { await E.go('#/associations', 1600); await E.hold(1000); await E.scroll(500, 1600); });
    },
  },
  {
    n: 16, t: 'الستوري والرسائل والمجموعات', tag: 'تواصل كالشبكات الاجتماعية', lessons: [42], go: '#/inbox',
    intro: 'انشر ستوري لعروضك، وراسل أي مشترك داخل التطبيق، وانضم لمجموعات الوسيط في فيسبوك وتيليغرام وواتساب.',
    async film(E) {
      await E.cap('الستوري: انشر عروضك اليومية', async () => { await E.go('#/', 1200); await E.tap('.pr-item.has-st >> nth=1', 1600); await E.live(1200); await closeAll(E); });
      await E.cap('«المجموعات» والدائرة الصفراء للرسائل', async () => { await E.go('#/', 1000); await E.scrollTo('.grp-side, .grp-logos', 1400); await E.hold(1300); });
      await E.cap('الرسائل بين المشتركين داخل التطبيق', async () => { await E.go('#/inbox', 1500); await E.hold(1000); await E.tap('a[href^="#/chat/"]', 1500); await E.hold(1000); });
    },
  },
  {
    n: 17, t: 'الأخبار والمناسبات والهبة', tag: 'العقار في خدمة الإنسان', lessons: [36, 37, 38], go: '#/events',
    intro: 'أخبار العقار تتجدد كل يوم، ومعارض وملتقيات لا تفوّتها، و«الهبة» لمساعدة أسر محتاجة على السكن.',
    async film(E) {
      await E.cap('الأخبار العقارية: المغرب والعالم', async () => { await E.go('#/news', 1500); await E.hold(1000); await E.scroll(600, 2000); });
      await E.cap('المناسبات: المعارض والملتقيات القادمة', async () => { await E.go('#/events', 1500); await E.hold(1000); await E.scroll(600, 2000); });
      await E.cap('«الهبة»: سقف لكل عائلة', async () => { await E.go('#/donations', 1500); await E.hold(1000); await E.scroll(600, 2000); });
    },
  },
  {
    n: 18, t: 'النزاعات والحلول القانونية', tag: 'اعرف حقك في دقيقة', lessons: [39, 40], go: '#/disputes',
    intro: 'صف مشكلتك العقارية فتحصل على الحل القانوني الأولي، ويمكن تحويل الملف لمحام أو موثق.',
    async film(E) {
      await E.cap('اختر نوع النزاع واكتب المشكل', async () => { await E.go('#/disputes', 1500); await E.hold(1200); await E.scroll(700, 2200); });
      await E.cap('الدليل القانوني وملفاتك', async () => { await E.go('#/disputes/guide', 1500); await E.hold(1000); await E.scroll(700, 2200); });
    },
  },
  {
    n: 19, t: 'الكتالوج والحجز الفوري والإعلانات', tag: 'زبناء جدد كل يوم', lessons: [41, 60, 67, 68, 69, 70], go: '#/catalog',
    intro: 'صفحة عمومية لعقاراتك، والكراء بالليلة، وصانع الإعلانات: صورة، فيديو Reels أو ملف PDF في دقيقة.',
    async film(E) {
      await E.cap('«🌐 الكتالوج»: زر لكل عقار يظهر للزبناء', async () => { await E.go('#/catalog', 1500); await E.hold(1200); await E.scroll(600, 2000); });
      await E.cap('«الحجز الفوري»: الكراء بالليلة في كل المغرب', async () => { await E.go('#/stays', 1500); await E.hold(1200); await E.scroll(500, 1600); });
      await E.cap('«إعلانات فورية»: منشور، Reels، أو PDF', async () => { await E.go('#/ad-maker', 1700); await E.hold(1200); await E.scroll(500, 1600); });
      await E.cap('REELS: فيديو عقاري من الصور', async () => { await E.go('#/ad-maker?m=reels', 2600); await E.hold(1600); });
    },
  },
  {
    n: 20, t: 'أدوات المكتب: الأمان والتحديث والتنزيلات', tag: 'تطبيق سريع وآمن دائما', lessons: [61, 63, 64, 65, 66], go: '#/check',
    intro: 'فحص التطبيق والتحديث، النسخة الاحتياطية المشفّرة، القفل والبصمة، شاشة QR، وكل ما حمّلته في «التنزيلات».',
    async film(E) {
      await E.cap('«🩺 فحص التطبيق»: كل شيء ✅ أو زر الإصلاح', async () => { await E.go('#/check', 3000); await E.hold(1400); });
      await E.cap('الأمان: القفل، البصمة، التحقق بخطوتين', async () => { await E.go('#/settings?s=security', 1500); await E.hold(1000); await E.scroll(600, 2000); });
      await E.cap('النسخة الاحتياطية المشفّرة بكلمة سر', async () => { await E.go('#/settings?s=data', 1500); await E.scrollTo('#bk-go, #bk-full', 1600); await E.hold(1000); });
      await E.cap('شاشة QR: «جرّب» و«سجّل» برابطك', async () => { await E.go('#/qr', 1500); await E.hold(1300); });
      await E.cap('«📥 التنزيلات»: كل ما حمّلته أو شاركته', async () => { await E.go('#/downloads', 1500); await E.hold(1300); });
    },
  },
  {
    n: 21, t: 'لوحة المدير', tag: 'كل المجموعة تحت سيطرتك', lessons: [43, 44, 45, 46, 47, 48, 49, 50, 51], go: '#/agencies/manage',
    intro: 'للمدير فقط: المشتركين والدعوات والأداءات، صحة التطبيق والأمان، المراجعة قبل النشر، والربط بالشبكات.',
    async film(E) {
      await E.cap('إدارة الحسابات والاشتراكات', async () => { await E.go('#/agencies/manage', 1800); await E.hold(1200); await E.scroll(700, 2200); });
      await E.cap('«➕ إضافة مشترك جديد»: دعوة بواتساب أو QR', async () => { await E.go('#/agencies/manage', 1600); await E.tap('#ag-new-mem', 1600); await E.hold(1000); await closeAll(E); });
      await E.cap('مراجعة المشاريع قبل النشر', async () => { await E.go('#/projects/review', 1500); await E.hold(1200); });
      await E.cap('«🔗 الربط»: الحسابات والمجموعات والنشر المباشر', async () => { await E.go('#/settings?s=office&lk=1', 1800); await E.scrollTo('.lk', 1400); await E.hold(1200); });
    },
  },
];
