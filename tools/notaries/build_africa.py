#!/usr/bin/env python3
# 🌍 v334: الدول العربية فإفريقيا (المرحلة 1) — المدن + الموثقين من الدلائل الرسمية (ما تبدلش docs/bureau/world-data.js باليد)
# المدخل:
#   tools/notaries/raw-africa1.json  ← الدلائل الرسمية: تونس (وزارة العدل، جدول عدول الإشهاد PDF)، الصومال (وزارة العدل، nootaayo.moj.gov.so)،
#                                      جزر القمر (الغرفة الوطنية للموثقين، notairescomores.com)
#   tools/notaries/cities-africa1.json ← المدن الكبرى (GeoNames عبر حزمة all-the-cities، CC-BY 4.0) — الأسماء العربية هنا فـ AR
# المخرج: docs/bureau/world-data.js ← window.W777_WORLD = { countries, cities, notaries }
import json, re, sys, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parents[2]
raw = json.load(open(ROOT / 'tools/notaries/raw-africa1.json'))
top = json.load(open(ROOT / 'tools/notaries/cities-africa1.json'))
# 🌍 v335: المرحلة 2 (غرب ووسط إفريقيا) — الدلائل: السنغال، النيجر، ساحل العاج، غينيا، الطوغو، إفريقيا الوسطى (raw-africa2.json)
raw2 = json.load(open(ROOT / 'tools/notaries/raw-africa2.json'))
top.update(json.load(open(ROOT / 'tools/notaries/cities-africa2.json')))
# 🌍 v336: المرحلة 3 (شرق وجنوب إفريقيا) — الدلائل: رواندا، زيمبابوي، موريشيوس، مدغشقر (raw-africa3.json)
raw3 = json.load(open(ROOT / 'tools/notaries/raw-africa3.json'))
top.update(json.load(open(ROOT / 'tools/notaries/cities-africa3.json')))
# 🌙 v337: الدول العربية فآسيا — الدليل: البحرين (وزارة العدل، الموثقين الخاصين المرخصين، raw-asia1.json)
raw4 = json.load(open(ROOT / 'tools/notaries/raw-asia1.json'))
top.update(json.load(open(ROOT / 'tools/notaries/cities-asia1.json')))
# 🇪🇺 v338: أوروبا الغربية — المدن فقط (الدلائل الرسمية ← زر «📜 الدليل الرسمي»؛ لوائح الموثقين فأوروبا معطيات شخصية محمية بـRGPD ← ما كنسخوهاش)
top.update(json.load(open(ROOT / 'tools/notaries/cities-europe1.json')))
# 🌍 v339: باقي أوروبا (الشمال، الوسط والشرق، الجنوب والبلقان) + أمريكا الشمالية — المدن فقط + زر «📜 الدليل الرسمي»
top.update(json.load(open(ROOT / 'tools/notaries/cities-europe2.json')))
# 🌎 v340: أمريكا اللاتينية + آسيا + أوقيانوسيا — المدن فقط + «📜 الدليل الرسمي» (ما كنسخوش اللوائح)
top.update(json.load(open(ROOT / 'tools/notaries/cities-world1.json')))

# الدول: الاسم، الاسم اللاتيني (للبحث فالخريطة)، لغة البحث فـGoogle Maps، العلم، رمز الهاتف، وشنو كيوثّق العقود
COUNTRIES = {
  'MA': ['المغرب', 'Maroc', 'fr', '🇲🇦', '212', 'notaire'],
  'DZ': ['الجزائر', 'Algérie', 'fr', '🇩🇿', '213', 'notaire'],
  'TN': ['تونس', 'Tunisie', 'fr', '🇹🇳', '216', 'عدل إشهاد'],
  'LY': ['ليبيا', 'Libya', 'ar', '🇱🇾', '218', 'محرر عقود'],
  'EG': ['مصر', 'Egypt', 'ar', '🇪🇬', '20', 'مكتب الشهر العقاري والتوثيق'],
  'MR': ['موريتانيا', 'Mauritanie', 'fr', '🇲🇷', '222', 'notaire'],
  'SD': ['السودان', 'Sudan', 'ar', '🇸🇩', '249', 'محامي موثق'],
  'SO': ['الصومال', 'Somalia', 'en', '🇸🇴', '252', 'notary public'],
  'DJ': ['جيبوتي', 'Djibouti', 'fr', '🇩🇯', '253', 'notaire'],
  'KM': ['جزر القمر', 'Comores', 'fr', '🇰🇲', '269', 'notaire'],
  # v335: غرب إفريقيا
  'SN': ['السنغال', 'Sénégal', 'fr', '🇸🇳', '221', 'notaire'], 'ML': ['مالي', 'Mali', 'fr', '🇲🇱', '223', 'notaire'],
  'NE': ['النيجر', 'Niger', 'fr', '🇳🇪', '227', 'notaire'], 'BF': ['بوركينا فاسو', 'Burkina Faso', 'fr', '🇧🇫', '226', 'notaire'],
  'CI': ['ساحل العاج', "Côte d'Ivoire", 'fr', '🇨🇮', '225', 'notaire'], 'GN': ['غينيا', 'Guinée', 'fr', '🇬🇳', '224', 'notaire'],
  'GW': ['غينيا بيساو', 'Guinea-Bissau', 'en', '🇬🇼', '245', 'notario'], 'GM': ['غامبيا', 'Gambia', 'en', '🇬🇲', '220', 'notary public'],
  'SL': ['سيراليون', 'Sierra Leone', 'en', '🇸🇱', '232', 'notary public'], 'LR': ['ليبيريا', 'Liberia', 'en', '🇱🇷', '231', 'notary public'],
  'GH': ['غانا', 'Ghana', 'en', '🇬🇭', '233', 'notary public'], 'TG': ['الطوغو', 'Togo', 'fr', '🇹🇬', '228', 'notaire'],
  'BJ': ['البنين', 'Bénin', 'fr', '🇧🇯', '229', 'notaire'], 'NG': ['نيجيريا', 'Nigeria', 'en', '🇳🇬', '234', 'notary public'],
  'CV': ['الرأس الأخضر', 'Cabo Verde', 'en', '🇨🇻', '238', 'cartório notarial'],
  # v335: وسط إفريقيا
  'CM': ['الكاميرون', 'Cameroun', 'fr', '🇨🇲', '237', 'notaire'], 'TD': ['التشاد', 'Tchad', 'fr', '🇹🇩', '235', 'notaire'],
  'CF': ['إفريقيا الوسطى', 'Centrafrique', 'fr', '🇨🇫', '236', 'notaire'], 'GA': ['الغابون', 'Gabon', 'fr', '🇬🇦', '241', 'notaire'],
  'CG': ['الكونغو', 'Congo Brazzaville', 'fr', '🇨🇬', '242', 'notaire'], 'CD': ['الكونغو الديمقراطية', 'RD Congo', 'fr', '🇨🇩', '243', 'notaire'],
  'GQ': ['غينيا الاستوائية', 'Guinea Ecuatorial', 'en', '🇬🇶', '240', 'notario'], 'ST': ['ساو تومي وبرينسيب', 'São Tomé', 'en', '🇸🇹', '239', 'cartório notarial'],
  # v336: شرق إفريقيا
  'ET': ['إثيوبيا', 'Ethiopia', 'en', '🇪🇹', '251', 'notary'], 'ER': ['إريتريا', 'Eritrea', 'en', '🇪🇷', '291', 'notary public'],
  'KE': ['كينيا', 'Kenya', 'en', '🇰🇪', '254', 'notary public'], 'UG': ['أوغندا', 'Uganda', 'en', '🇺🇬', '256', 'notary public'],
  'TZ': ['تنزانيا', 'Tanzania', 'en', '🇹🇿', '255', 'notary public'], 'RW': ['رواندا', 'Rwanda', 'en', '🇷🇼', '250', 'notary'],
  'BI': ['بوروندي', 'Burundi', 'fr', '🇧🇮', '257', 'notaire'], 'SS': ['جنوب السودان', 'South Sudan', 'en', '🇸🇸', '211', 'notary public'],
  'SC': ['سيشل', 'Seychelles', 'en', '🇸🇨', '248', 'notary'], 'MU': ['موريشيوس', 'Maurice', 'fr', '🇲🇺', '230', 'notaire'],
  'MG': ['مدغشقر', 'Madagascar', 'fr', '🇲🇬', '261', 'notaire'],
  # v336: جنوب إفريقيا
  'ZA': ['جنوب إفريقيا', 'South Africa', 'en', '🇿🇦', '27', 'notary public'], 'NA': ['ناميبيا', 'Namibia', 'en', '🇳🇦', '264', 'notary public'],
  'BW': ['بوتسوانا', 'Botswana', 'en', '🇧🇼', '267', 'notary public'], 'ZW': ['زيمبابوي', 'Zimbabwe', 'en', '🇿🇼', '263', 'notary public'],
  'ZM': ['زامبيا', 'Zambia', 'en', '🇿🇲', '260', 'notary public'], 'MW': ['مالاوي', 'Malawi', 'en', '🇲🇼', '265', 'notary public'],
  'MZ': ['موزمبيق', 'Mozambique', 'en', '🇲🇿', '258', 'notário'], 'AO': ['أنغولا', 'Angola', 'en', '🇦🇴', '244', 'cartório notarial'],
  'LS': ['ليسوتو', 'Lesotho', 'en', '🇱🇸', '266', 'notary public'], 'SZ': ['إسواتيني', 'Eswatini', 'en', '🇸🇿', '268', 'notary public'],
  # v337: الدول العربية فآسيا (البحث فالخريطة بالعربية)
  'SA': ['السعودية', 'السعودية', 'ar', '🇸🇦', '966', 'موثق'], 'AE': ['الإمارات', 'الإمارات', 'ar', '🇦🇪', '971', 'كاتب عدل'],
  'QA': ['قطر', 'قطر', 'ar', '🇶🇦', '974', 'توثيق'], 'KW': ['الكويت', 'الكويت', 'ar', '🇰🇼', '965', 'توثيق'],
  'BH': ['البحرين', 'البحرين', 'ar', '🇧🇭', '973', 'موثق'], 'OM': ['عُمان', 'عمان', 'ar', '🇴🇲', '968', 'كاتب بالعدل'],
  'YE': ['اليمن', 'اليمن', 'ar', '🇾🇪', '967', 'أمين شرعي'], 'JO': ['الأردن', 'الأردن', 'ar', '🇯🇴', '962', 'كاتب العدل'],
  'LB': ['لبنان', 'لبنان', 'ar', '🇱🇧', '961', 'كاتب العدل'], 'SY': ['سوريا', 'سوريا', 'ar', '🇸🇾', '963', 'كاتب العدل'],
  'IQ': ['العراق', 'العراق', 'ar', '🇮🇶', '964', 'كاتب العدل'], 'PS': ['فلسطين', 'فلسطين', 'ar', '🇵🇸', '970', 'كاتب العدل'],
  # v338: أوروبا الغربية (الموثق بلغة البلاد فالخريطة؛ الحرف بالفرنسية ولا الإنجليزية)
  'FR': ['فرنسا', 'France', 'fr', '🇫🇷', '33', 'notaire'], 'ES': ['إسبانيا', 'España', 'en', '🇪🇸', '34', 'notario'],
  'BE': ['بلجيكا', 'Belgique', 'fr', '🇧🇪', '32', 'notaire'], 'NL': ['هولندا', 'Nederland', 'en', '🇳🇱', '31', 'notaris'],
  'IT': ['إيطاليا', 'Italia', 'en', '🇮🇹', '39', 'notaio'], 'DE': ['ألمانيا', 'Deutschland', 'en', '🇩🇪', '49', 'Notar'],
  'PT': ['البرتغال', 'Portugal', 'en', '🇵🇹', '351', 'notário'], 'CH': ['سويسرا', 'Suisse', 'fr', '🇨🇭', '41', 'notaire'],
  'LU': ['لوكسمبورغ', 'Luxembourg', 'fr', '🇱🇺', '352', 'notaire'], 'AT': ['النمسا', 'Österreich', 'en', '🇦🇹', '43', 'Notar'],
  'GB': ['المملكة المتحدة', 'United Kingdom', 'en', '🇬🇧', '44', 'notary public'], 'IE': ['أيرلندا', 'Ireland', 'en', '🇮🇪', '353', 'notary public'],
  # v339: شمال أوروبا
  'SE': ['السويد', 'Sverige', 'en', '🇸🇪', '46', 'notarius publicus'], 'NO': ['النرويج', 'Norge', 'en', '🇳🇴', '47', 'notarius publicus'],
  'DK': ['الدنمارك', 'Danmark', 'en', '🇩🇰', '45', 'notar'], 'FI': ['فنلندا', 'Suomi', 'en', '🇫🇮', '358', 'notary public'],
  'IS': ['آيسلندا', 'Ísland', 'en', '🇮🇸', '354', 'notary public'],
  # v339: وسط وشرق أوروبا
  'PL': ['بولندا', 'Polska', 'en', '🇵🇱', '48', 'notariusz'], 'CZ': ['التشيك', 'Česko', 'en', '🇨🇿', '420', 'notář'],
  'SK': ['سلوفاكيا', 'Slovensko', 'en', '🇸🇰', '421', 'notár'], 'HU': ['المجر', 'Magyarország', 'en', '🇭🇺', '36', 'közjegyző'],
  'RO': ['رومانيا', 'România', 'en', '🇷🇴', '40', 'notar public'], 'BG': ['بلغاريا', 'България', 'en', '🇧🇬', '359', 'нотариус'],
  'EE': ['إستونيا', 'Eesti', 'en', '🇪🇪', '372', 'notar'], 'LV': ['لاتفيا', 'Latvija', 'en', '🇱🇻', '371', 'notārs'],
  'LT': ['ليتوانيا', 'Lietuva', 'en', '🇱🇹', '370', 'notaras'], 'UA': ['أوكرانيا', 'Україна', 'en', '🇺🇦', '380', 'нотаріус'],
  'MD': ['مولدوفا', 'Moldova', 'en', '🇲🇩', '373', 'notar'], 'BY': ['بيلاروسيا', 'Беларусь', 'en', '🇧🇾', '375', 'нотариус'],
  'RU': ['روسيا', 'Россия', 'en', '🇷🇺', '7', 'нотариус'],
  # v339: جنوب أوروبا والبلقان
  'GR': ['اليونان', 'Ελλάδα', 'en', '🇬🇷', '30', 'συμβολαιογράφος'], 'CY': ['قبرص', 'Cyprus', 'en', '🇨🇾', '357', 'property lawyer'],
  'MT': ['مالطا', 'Malta', 'en', '🇲🇹', '356', 'notary'], 'HR': ['كرواتيا', 'Hrvatska', 'en', '🇭🇷', '385', 'javni bilježnik'],
  'SI': ['سلوفينيا', 'Slovenija', 'en', '🇸🇮', '386', 'notar'], 'RS': ['صربيا', 'Srbija', 'en', '🇷🇸', '381', 'javni beležnik'],
  'BA': ['البوسنة والهرسك', 'Bosna i Hercegovina', 'en', '🇧🇦', '387', 'notar'], 'ME': ['الجبل الأسود', 'Crna Gora', 'en', '🇲🇪', '382', 'notar'],
  'MK': ['مقدونيا الشمالية', 'North Macedonia', 'en', '🇲🇰', '389', 'нотар'], 'AL': ['ألبانيا', 'Shqipëri', 'en', '🇦🇱', '355', 'noter'],
  'TR': ['تركيا', 'Türkiye', 'en', '🇹🇷', '90', 'noter'],
  # v339: أمريكا الشمالية
  'CA': ['كندا', 'Canada', 'en', '🇨🇦', '1', 'notary'], 'US': ['الولايات المتحدة', 'USA', 'en', '🇺🇸', '1', 'notary public'],
  'MX': ['المكسيك', 'México', 'en', '🇲🇽', '52', 'notaría'],
  # v340: أمريكا الوسطى والكاريبي
  'GT': ['غواتيمالا', 'Guatemala', 'en', '🇬🇹', '502', 'notario'], 'SV': ['السلفادور', 'El Salvador', 'en', '🇸🇻', '503', 'notario'],
  'HN': ['هندوراس', 'Honduras', 'en', '🇭🇳', '504', 'notario'], 'NI': ['نيكاراغوا', 'Nicaragua', 'en', '🇳🇮', '505', 'notario'],
  'CR': ['كوستاريكا', 'Costa Rica', 'en', '🇨🇷', '506', 'notario'], 'PA': ['بنما', 'Panamá', 'en', '🇵🇦', '507', 'notaría'],
  'CU': ['كوبا', 'Cuba', 'en', '🇨🇺', '53', 'notaría'], 'DO': ['الدومينيكان', 'República Dominicana', 'en', '🇩🇴', '1', 'notario'],
  'HT': ['هايتي', 'Haïti', 'fr', '🇭🇹', '509', 'notaire'], 'JM': ['جامايكا', 'Jamaica', 'en', '🇯🇲', '1', 'notary public'],
  'TT': ['ترينيداد وتوباغو', 'Trinidad and Tobago', 'en', '🇹🇹', '1', 'notary public'],
  # v340: أمريكا الجنوبية
  'BR': ['البرازيل', 'Brasil', 'en', '🇧🇷', '55', 'cartório de notas'], 'AR': ['الأرجنتين', 'Argentina', 'en', '🇦🇷', '54', 'escribanía'],
  'CL': ['تشيلي', 'Chile', 'en', '🇨🇱', '56', 'notaría'], 'CO': ['كولومبيا', 'Colombia', 'en', '🇨🇴', '57', 'notaría'],
  'PE': ['البيرو', 'Perú', 'en', '🇵🇪', '51', 'notaría'], 'VE': ['فنزويلا', 'Venezuela', 'en', '🇻🇪', '58', 'notaría pública'],
  'EC': ['الإكوادور', 'Ecuador', 'en', '🇪🇨', '593', 'notaría'], 'BO': ['بوليفيا', 'Bolivia', 'en', '🇧🇴', '591', 'notaría'],
  'PY': ['الباراغواي', 'Paraguay', 'en', '🇵🇾', '595', 'escribanía'], 'UY': ['الأوروغواي', 'Uruguay', 'en', '🇺🇾', '598', 'escribanía'],
  'GY': ['غيانا', 'Guyana', 'en', '🇬🇾', '592', 'notary public'], 'SR': ['سورينام', 'Suriname', 'en', '🇸🇷', '597', 'notaris'],
  # v340: آسيا الوسطى والقوقاز
  'KZ': ['كازاخستان', 'Kazakhstan', 'en', '🇰🇿', '7', 'нотариус'], 'UZ': ['أوزبكستان', 'Uzbekistan', 'en', '🇺🇿', '998', 'notarius'],
  'KG': ['قيرغيزستان', 'Kyrgyzstan', 'en', '🇰🇬', '996', 'нотариус'], 'TJ': ['طاجيكستان', 'Tajikistan', 'en', '🇹🇯', '992', 'нотариус'],
  'TM': ['تركمانستان', 'Turkmenistan', 'en', '🇹🇲', '993', 'notarius'], 'AZ': ['أذربيجان', 'Azerbaijan', 'en', '🇦🇿', '994', 'notariat'],
  'GE': ['جورجيا', 'Georgia', 'en', '🇬🇪', '995', 'notary'], 'AM': ['أرمينيا', 'Armenia', 'en', '🇦🇲', '374', 'notary'],
  'AF': ['أفغانستان', 'Afghanistan', 'en', '🇦🇫', '93', 'notary'],
  # v340: جنوب آسيا
  'IR': ['إيران', 'ایران', 'en', '🇮🇷', '98', 'دفتر اسناد رسمی'], 'PK': ['باكستان', 'Pakistan', 'en', '🇵🇰', '92', 'notary public'],
  'IN': ['الهند', 'India', 'en', '🇮🇳', '91', 'notary'], 'BD': ['بنغلاديش', 'Bangladesh', 'en', '🇧🇩', '880', 'notary public'],
  'LK': ['سريلانكا', 'Sri Lanka', 'en', '🇱🇰', '94', 'notary public'], 'NP': ['النيبال', 'Nepal', 'en', '🇳🇵', '977', 'notary public'],
  # v340: شرق وجنوب شرق آسيا
  'CN': ['الصين', 'China', 'en', '🇨🇳', '86', '公证处'], 'JP': ['اليابان', 'Japan', 'en', '🇯🇵', '81', '公証役場'],
  'KR': ['كوريا الجنوبية', 'South Korea', 'en', '🇰🇷', '82', '공증사무소'], 'TW': ['تايوان', 'Taiwan', 'en', '🇹🇼', '886', '公證人'],
  'MN': ['منغوليا', 'Mongolia', 'en', '🇲🇳', '976', 'нотариат'], 'ID': ['إندونيسيا', 'Indonesia', 'en', '🇮🇩', '62', 'notaris'],
  'MY': ['ماليزيا', 'Malaysia', 'en', '🇲🇾', '60', 'notary public'], 'SG': ['سنغافورة', 'Singapore', 'en', '🇸🇬', '65', 'notary public'],
  'TH': ['تايلاند', 'Thailand', 'en', '🇹🇭', '66', 'notary public'], 'VN': ['فيتنام', 'Việt Nam', 'en', '🇻🇳', '84', 'văn phòng công chứng'],
  'PH': ['الفلبين', 'Philippines', 'en', '🇵🇭', '63', 'notary public'], 'KH': ['كمبوديا', 'Cambodia', 'en', '🇰🇭', '855', 'notary'],
  'LA': ['لاوس', 'Laos', 'en', '🇱🇦', '856', 'notary'], 'MM': ['ميانمار', 'Myanmar', 'en', '🇲🇲', '95', 'notary public'],
  'BN': ['بروناي', 'Brunei', 'en', '🇧🇳', '673', 'notary public'],
  # v340: أوقيانوسيا
  'AU': ['أستراليا', 'Australia', 'en', '🇦🇺', '61', 'notary public'], 'NZ': ['نيوزيلندا', 'New Zealand', 'en', '🇳🇿', '64', 'notary public'],
  'FJ': ['فيجي', 'Fiji', 'en', '🇫🇯', '679', 'notary public'], 'PG': ['بابوا غينيا الجديدة', 'Papua New Guinea', 'en', '🇵🇬', '675', 'notary public'],
}
# v337: الدليل الرسمي على الإنترنت (للدول اللي اللائحة ديالها ما كتتنسخش ولا ما كايناش مفتوحة) ← زر فالتطبيق
DIR = {'SA': ['https://mwathiq.sa/MowathiqenSearch/MowathiqenSearchIndex', 'دليل الموثقين المرخّصين — وزارة العدل السعودية'],
       'AE': ['https://www.dc.gov.ae/PublicServices/PrivateNotaryOffices.aspx?lang=ar', 'الكتّاب العدل الخاصون — محاكم دبي'],
       'QA': ['https://sak.gov.qa/map.html', 'مكاتب التسجيل والتوثيق — وزارة العدل القطرية'],
       'KW': ['https://www.moj.gov.kw/AR/pages/DeptDisplay.aspx?I=58', 'إدارة التوثيق — وزارة العدل الكويتية'],
       'OM': ['https://www.sjc.gov.om/', 'الكاتب بالعدل — المجلس الأعلى للقضاء بعُمان'],
       'JO': ['https://moj.gov.jo/EN/List/Notary_Public_Guide', 'دليل مكاتب كاتب العدل — وزارة العدل الأردنية'],
       'IQ': ['https://www.moj.gov.iq/notary/', 'دائرة الكتّاب العدول — وزارة العدل العراقية'],
       'PS': ['https://www.moj.ps/site/adel/serviceDetails/28', 'كاتب العدل — وزارة العدل الفلسطينية'],
       # v338: أوروبا — الدلائل الرسمية ديال غرف/هيئات الموثقين
       'FR': ['https://www.notaires.fr/fr/annuaire-notaires', 'Annuaire des notaires de France — notaires.fr'],
       'ES': ['https://guianotarial.notariado.org/guianotarial/buscar-notarios', 'Guía Notarial — Consejo General del Notariado'],
       'BE': ['https://www.notaire.be/notaire/recherchez', 'Trouver un notaire — notaire.be (Fednot)'],
       'NL': ['https://particulieren.notaris.nl/notariszoeker', 'Notariszoeker — KNB'],
       'IT': ['https://www.notariato.it/it/trova-notaio/', 'Trova Notaio — Consiglio Nazionale del Notariato'],
       'DE': ['https://www.notar.de/notarsuche/notarsuche', 'Notarsuche — Bundesnotarkammer'],
       'PT': ['https://notarios.pt/', 'Ordem dos Notários (Portugal)'],
       'CH': ['https://snv-fsn.ch/notarin-notar-finden', 'Trouver un notaire — Fédération suisse des notaires'],
       'LU': ['https://www.notariat.lu/', 'Chambre des notaires du Luxembourg'],
       'AT': ['https://ihr-notariat.at/notariatsfinder/', 'Notariatsfinder — Österreichische Notariatskammer'],
       'GB': ['https://www.thenotariessociety.org.uk/', 'The Notaries Society (England & Wales)'],
       'IE': ['https://www.notarypublic.ie/find-a-notary/', 'Find a Notary — Faculty of Notaries Public in Ireland'],
       # v339: باقي أوروبا وأمريكا الشمالية (الدلائل الرسمية ديال الغرف/الوزارات؛ الولايات المتحدة وقبرص بلا دليل وطني ← الخريطة)
       'SE': ['https://www.lansstyrelsen.se/stockholm/samhalle/tillstand-for-att-utova-verksamhet/notarius-publicus.html', 'Notarius publicus — Länsstyrelsen'],
       'NO': ['https://www.domstol.no/no/notarialbekreftelse/', 'Notarius publicus — Norges domstoler'],
       'DK': ['https://www.domstol.dk/alle-emner/notar/', 'Notar — Danmarks Domstole'],
       'FI': ['https://dvv.fi/allekirjoituksen-oikeaksi-todistaminen', 'Julkinen notaari — Digi- ja väestötietovirasto'],
       'IS': ['https://island.is/s/syslumenn', 'Sýslumenn — island.is'],
       'PL': ['https://znajdznotariusza.rejestry-notarialne.pl/', 'Znajdź notariusza — Krajowa Rada Notarialna'],
       'CZ': ['https://www.nkcr.cz/seznam-notaru', 'Seznam notářů — Notářská komora ČR'],
       'SK': ['https://www.notar.sk/notarske-urady/', 'Notárske úrady — Notárska komora SR'],
       'HU': ['https://kozjegyzok.mokk.hu/', 'Közjegyzőkereső — MOKK'],
       'RO': ['https://www.uniuneanotarilor.ro/', 'Uniunea Națională a Notarilor Publici din România'],
       'BG': ['https://www.notary-chamber.bg/bg/notaries', 'Нотариуси — Нотариална камара на България'],
       'EE': ['https://www.notar.ee/', 'Notarite Koda (Eesti)'],
       'LV': ['https://www.latvijasnotars.lv/notaries_map', 'Meklēt notāru — Latvijas Zvērinātu notāru padome'],
       'LT': ['https://www.notarurumai.lt/notarai/4', 'Notarai — Lietuvos notarų rūmai'],
       'UA': ['https://ern.minjust.gov.ua/pages/default.aspx', 'Єдиний реєстр нотаріусів — Мін’юст України'],
       'MD': ['https://justice.gov.md/ro/content/registrul-de-stat-al-notarilor-0', 'Registrul de stat al notarilor — Ministerul Justiției'],
       'BY': ['https://belnotary.by/', 'Белорусская нотариальная палата'],
       'RU': ['https://data.notariat.ru/directory/notary/', 'Справочник нотариусов — Федеральная нотариальная палата'],
       'GR': ['https://e-justice.europa.eu/topics/find-legal-professional/notaries_el', 'Συμβολαιογράφοι — e-Justice (ΕΕ)'],
       'MT': ['https://www.notariesofmalta.org/findnotary.php', 'Find a Notary — Notarial Council of Malta'],
       'HR': ['https://www.hjk.hr/', 'Hrvatska javnobilježnička komora'],
       'SI': ['https://www.notar-z.si/', 'Notarska zbornica Slovenije'],
       'RS': ['https://www.beleznik.org/', 'Javnobeležnička komora Srbije'],
       'BA': ['https://www.notaribih.ba/staff-members', 'Notari — Notarska komora FBiH'],
       'ME': ['https://notarskakomora.me/notari/', 'Notari — Notarska komora Crne Gore'],
       'MK': ['https://www.nkrm.org.mk/index.php/pages/imenik-na-notari', 'Именик на нотари — Нотарска комора'],
       'AL': ['https://notariati.al/lista-e-notereve/', 'Lista e noterëve — Dhoma Kombëtare e Noterisë'],
       'TR': ['https://tnb.org.tr/', 'Noter Bul — Türkiye Noterler Birliği'],
       'CA': ['https://trouverunnotaire.cnq.org/', 'Trouver un notaire — Chambre des notaires du Québec'],
       'MX': ['https://www.notariadomexicano.org.mx/directorio-de-notarios/', 'Directorio — Colegio Nacional del Notariado Mexicano'],
       # v340: أمريكا اللاتينية وآسيا وأوقيانوسيا (الفلبين، باكستان، إيران والدول الصغيرة بلا دليل مفتوح ← الخريطة)
       'BR': ['https://www.notariado.org.br/cartorios/', 'Localizador de cartórios — Colégio Notarial do Brasil'],
       'AR': ['https://publico2.colegio-escribanos.org.ar:8445/nomina-escribanos-publica/nominas/inicio', 'Nómina de escribanos — Colegio de Escribanos (Buenos Aires)'],
       'CL': ['https://fiscaliajudicial.pjud.cl/', 'Directorio nacional de notarías — Poder Judicial de Chile'],
       'CO': ['https://www.supernotariado.gov.co/notarias/', 'Notarías — Superintendencia de Notariado y Registro'],
       'PE': ['https://www.gob.pe/institucion/minjus/informes-publicaciones/1770599-directorio-notarial-del-peru-notarias-por-distrito-notarial/', 'Directorio notarial del Perú — Ministerio de Justicia'],
       'EC': ['https://www.funcionjudicial.gob.ec/pesnot/', 'PESNOT — Consejo de la Judicatura'],
       'BO': ['https://www.dirnoplu.gob.bo/', 'Dirección del Notariado Plurinacional (DIRNOPLU)'],
       'PY': ['http://www.cep.org.py/v2/buscador/', 'Buscador — Colegio de Escribanos del Paraguay'],
       'UY': ['https://www.aeu.org.uy/Herramientas/Escribanos-habilitados-uc101', 'Escribanos habilitados — Asociación de Escribanos del Uruguay'],
       'VE': ['https://www.saren.gob.ve/', 'SAREN — Registros y Notarías'],
       'GT': ['https://portal.sat.gob.gt/portal/consulta-de-notarios-con-huella-digital/', 'Consulta de notarios — SAT Guatemala'],
       'CR': ['https://consulta.dnn.go.cr/', 'Consulta de notarios — Dirección Nacional de Notariado'],
       'PA': ['https://colegionotariospanama.com/notarias/', 'Notarías — Colegio de Notarios Públicos de Panamá'],
       'DO': ['https://www.colegiodenotarios.org.do/', 'Colegio Dominicano de Notarios'],
       'HN': ['https://www.poderjudicial.gob.hn/DependenciasPJ/ContralNotariado/ListadoNotarios/index.aspx', 'Listado de notarios — Poder Judicial de Honduras'],
       'SV': ['https://www.csj.gob.sv/busqueda-del-estado-de-abogados-y-notarios-de-la-republica/', 'Abogados y notarios — Corte Suprema de Justicia'],
       'KZ': ['https://enis.kz/NotarySearch', 'Поиск нотариуса — ЕНИС (Казахстан)'],
       'UZ': ['https://e-notarius.uz/notary', 'Нотариусы — e-notarius.uz (Минюст)'],
       'KG': ['https://data.gov.kg/dataset/peectp-hacthbix-hotapnycob', 'Реестр частных нотариусов — data.gov.kg'],
       'AZ': ['https://justice.gov.az/en/activities/14', 'Notary offices — Ministry of Justice of Azerbaijan'],
       'GE': ['https://www.notary.ge/index.php?id=62&lang=eng', 'Notary bureaus — Notary Chamber of Georgia'],
       'AM': ['https://www.e-notary.am/en/staff/browse', 'Notaries — e-notary.am'],
       'IN': ['https://notary.legalaffairs.gov.in/', 'List of Notaries — Department of Legal Affairs'],
       'BD': ['https://old.lawjusticediv.gov.bd/static/notary_public_circular.php', 'Register of Notaries — Law and Justice Division'],
       'LK': ['https://rgd.gov.lk/web/index.php?Itemid=335&lang=en&option=com_districts&view=districts', 'Find a notary — Registrar General’s Department'],
       'NP': ['https://notarypublic.org.np/notary-public-list', 'Notary Public List — Nepal Notary Public Council'],
       'CN': ['https://app.gjzwfw.gov.cn/jmopen/webapp/html5/sfbgzccx/index.html', '公证处查询 — 司法部'],
       'JP': ['https://www.koshonin.gr.jp/list', '公証役場一覧 — 日本公証人連合会'],
       'KR': ['https://koreanotary.or.kr/?page_id=2396', '전국 공증인 사무소 — 대한공증인협회'],
       'TW': ['https://www.judicial.gov.tw/tw/lp-152-1.html', '民間公證人名冊 — 司法院'],
       'MN': ['https://notary.mn/', 'Монголын Нотариатчдын Танхим'],
       'ID': ['https://ini.id/cek-kta', 'Cek notaris — Ikatan Notaris Indonesia'],
       'MY': ['https://eservices.agc.gov.my/login.php?modulType=na', 'Notary public — Attorney General’s Chambers'],
       'SG': ['https://legalisation.sal.sg/Directory', 'Notaries Public — Singapore Academy of Law'],
       'TH': ['https://www.lawyerscouncil.or.th/services', 'Notarial Services Attorney — Lawyers Council of Thailand'],
       'VN': ['https://data.moj.gov.vn/danh-sach-tap-du-lieu?nhomDuLieuId=57069b01-febc-e474-94b2-e5b9eba11c7e', 'Tổ chức hành nghề công chứng — Bộ Tư pháp'],
       'AU': ['https://www.smartraveller.gov.au/notarial', 'Notarial services — Australian Government'],
       'NZ': ['https://notarypublic.org.nz/', 'Find a Notary — New Zealand Society of Notaries']}
# المنطقة (المجموعات فخانة «البلاد»)
REGION = {**{k: 'ar' for k in ['MA', 'DZ', 'TN', 'LY', 'EG', 'MR', 'SD', 'SO', 'DJ', 'KM']},
          **{k: 'west' for k in ['SN', 'ML', 'NE', 'BF', 'CI', 'GN', 'GW', 'GM', 'SL', 'LR', 'GH', 'TG', 'BJ', 'NG', 'CV']},
          **{k: 'central' for k in ['CM', 'TD', 'CF', 'GA', 'CG', 'CD', 'GQ', 'ST']},
          **{k: 'east' for k in ['ET', 'ER', 'KE', 'UG', 'TZ', 'RW', 'BI', 'SS', 'SC', 'MU', 'MG']},
          **{k: 'south' for k in ['ZA', 'NA', 'BW', 'ZW', 'ZM', 'MW', 'MZ', 'AO', 'LS', 'SZ']},
          **{k: 'asia' for k in ['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'YE', 'JO', 'LB', 'SY', 'IQ', 'PS']},
          **{k: 'europe' for k in ['FR', 'ES', 'BE', 'NL', 'IT', 'DE', 'PT', 'CH', 'LU', 'AT', 'GB', 'IE']},
          **{k: 'north' for k in ['SE', 'NO', 'DK', 'FI', 'IS']},
          **{k: 'easteu' for k in ['PL', 'CZ', 'SK', 'HU', 'RO', 'BG', 'EE', 'LV', 'LT', 'UA', 'MD', 'BY', 'RU']},
          **{k: 'southeu' for k in ['GR', 'CY', 'MT', 'HR', 'SI', 'RS', 'BA', 'ME', 'MK', 'AL', 'TR']},
          **{k: 'america' for k in ['CA', 'US', 'MX']},
          **{k: 'central_am' for k in ['GT', 'SV', 'HN', 'NI', 'CR', 'PA', 'CU', 'DO', 'HT', 'JM', 'TT']},
          **{k: 'south_am' for k in ['BR', 'AR', 'CL', 'CO', 'PE', 'VE', 'EC', 'BO', 'PY', 'UY', 'GY', 'SR']},
          **{k: 'central_as' for k in ['KZ', 'UZ', 'KG', 'TJ', 'TM', 'AZ', 'GE', 'AM', 'AF']},
          **{k: 'south_as' for k in ['IR', 'PK', 'IN', 'BD', 'LK', 'NP']},
          **{k: 'east_as' for k in ['CN', 'JP', 'KR', 'TW', 'MN', 'ID', 'MY', 'SG', 'TH', 'VN', 'PH', 'KH', 'LA', 'MM', 'BN']},
          **{k: 'oceania' for k in ['AU', 'NZ', 'FJ', 'PG']}}
# كيفاش كيتسمى الموثق فكل دولة (كيبان فالصفحة)
WHO = {'DZ': 'الموثقين', 'TN': 'عدول الإشهاد', 'LY': 'محرري العقود', 'EG': 'مكاتب الشهر العقاري والتوثيق', 'MR': 'الموثقين',
       'SD': 'المحامين الموثقين', 'SO': 'الموثقين', 'DJ': 'الموثقين', 'KM': 'الموثقين',
       'AE': 'الكتّاب العدل', 'QA': 'مكاتب التوثيق', 'KW': 'مكاتب التوثيق', 'OM': 'الكتّاب بالعدل', 'YE': 'الأمناء الشرعيين',
       'SE': 'الموثقين العموميين', 'NO': 'الموثقين العموميين', 'DK': 'الموثقين العموميين', 'FI': 'الموثقين العموميين', 'IS': 'الموثقين العموميين',
       'US': 'الموثقين العموميين', 'CY': 'محامي العقارات',
       'AR': 'كتّاب العدل (Escribanos)', 'PY': 'كتّاب العدل (Escribanos)', 'UY': 'كتّاب العدل (Escribanos)', 'BR': 'مكاتب التوثيق (Cartórios)',
       'IR': 'مكاتب التوثيق الرسمي', 'CN': 'مكاتب التوثيق', 'JP': 'مكاتب التوثيق', 'KR': 'مكاتب التوثيق', 'TW': 'الموثقين',
       'PK': 'الموثقين العموميين', 'IN': 'الموثقين العموميين', 'BD': 'الموثقين العموميين', 'AU': 'الموثقين العموميين', 'NZ': 'الموثقين العموميين',
       'JO': 'مكاتب كاتب العدل', 'LB': 'الكتّاب العدل', 'SY': 'الكتّاب العدل', 'IQ': 'دوائر الكتّاب العدول', 'PS': 'الكتّاب العدل'}

# الأسماء العربية (GeoNames ← العربية). اللي ماشي هنا ما كيدخلش (الأحياء والضواحي محيّدين عمداً)
AR = {
 'DZ': {'Algiers': 'الجزائر العاصمة', 'Boumerdas': 'بومرداس', 'Oran': 'وهران', 'Tébessa': 'تبسة', 'Constantine': 'قسنطينة', 'Biskra': 'بسكرة',
        'Sétif': 'سطيف', 'Batna': 'باتنة', 'Annaba': 'عنابة', 'Sidi Bel Abbès': 'سيدي بلعباس', 'Blida': 'البليدة', 'Tiaret': 'تيارت',
        'Chlef': 'الشلف', 'Bordj Bou Arreridj': 'برج بوعريريج', 'Bejaïa': 'بجاية', 'Skikda': 'سكيكدة', 'Souk Ahras': 'سوق أهراس', 'Djelfa': 'الجلفة',
        'Mascara': 'معسكر', 'Jijel': 'جيجل', 'Médéa': 'المدية', 'Tizi Ouzou': 'تيزي وزو', 'Béchar': 'بشار', 'El Oued': 'الوادي', 'Tlemcen': 'تلمسان',
        'Relizane': 'غليزان', 'Mostaganem': 'مستغانم', 'Ouargla': 'ورقلة', 'El Eulma': 'العلمة', 'Saïda': 'سعيدة', 'Guelma': 'قالمة',
        'Aïn Oussera': 'عين وسارة', 'Khenchela': 'خنشلة', 'Laghouat': 'الأغواط', 'Aïn Beïda': 'عين البيضاء'},
 'TN': {'Tunis': 'تونس', 'Sfax': 'صفاقس', 'Sousse': 'سوسة', 'Kairouan': 'القيروان', 'Bizerte': 'بنزرت', 'Gabès': 'قابس', 'Ariana': 'أريانة',
        'Kasserine': 'القصرين', 'Gafsa': 'قفصة', 'La Goulette': 'حلق الوادي', 'Zarzis': 'جرجيس', 'Ben Arous': 'بن عروس', 'Monastir': 'المنستير',
        'Al Marsá': 'المرسى', 'Msaken': 'مساكن', 'Houmt El Souk': 'حومة السوق (جربة)', 'Tataouine': 'تطاوين', 'El Hamma': 'الحامة', 'Medenine': 'مدنين',
        'Béja': 'باجة', 'Nabeul': 'نابل', 'Hammamet': 'الحمامات', 'Jendouba': 'جندوبة', 'El Kef': 'الكاف', 'Hammam-Lif': 'حمام الأنف',
        'Menzel Bourguiba': 'منزل بورقيبة', 'Mahdia': 'المهدية', 'Radès': 'رادس', 'Manouba': 'منوبة', 'Grombalia': 'قرمبالية', 'Zaghouan': 'زغوان',
        'Siliana': 'سليانة', 'Tozeur': 'توزر', 'Sidi Bouzid': 'سيدي بوزيد', 'Kebili': 'قبلي'},
 'LY': {'Tripoli': 'طرابلس', 'Benghazi': 'بنغازي', 'Mişrātah': 'مصراتة', 'Tarhuna': 'ترهونة', 'Al Khums': 'الخمس', 'Az Zāwīyah': 'الزاوية',
        'Ajdabiya': 'أجدابيا', 'Al Ajaylat': 'العجيلات', 'Sabhā': 'سبها', 'Sirte': 'سرت', 'Tobruk': 'طبرق', 'Zliten': 'زليتن', 'Şabrātah': 'صبراتة',
        'Tagiura': 'تاجوراء', 'Al Marj': 'المرج', 'Gharyan': 'غريان', 'Darnah': 'درنة', 'Al Bayḑā’': 'البيضاء'},
 'EG': {'Cairo': 'القاهرة', 'Alexandria': 'الإسكندرية', 'Giza': 'الجيزة', 'Port Said': 'بورسعيد', 'Suez': 'السويس', 'Al Maḩallah al Kubrá': 'المحلة الكبرى',
        'Luxor': 'الأقصر', 'Asyūţ': 'أسيوط', 'Al Manşūrah': 'المنصورة', 'Tanda': 'طنطا', 'Al Fayyūm': 'الفيوم', 'Zagazig': 'الزقازيق',
        'Ismailia': 'الإسماعيلية', 'Kafr ad Dawwār': 'كفر الدوار', 'Aswan': 'أسوان', 'Qinā': 'قنا', 'Ḩalwān': 'حلوان', 'Damanhūr': 'دمنهور',
        'Al Minyā': 'المنيا', 'Sohag': 'سوهاج', 'New Cairo': 'القاهرة الجديدة', 'Banī Suwayf': 'بني سويف', 'Shibīn al Kawm': 'شبين الكوم',
        'Banhā': 'بنها', 'Kafr ash Shaykh': 'كفر الشيخ', 'Mallawī': 'ملوي', 'Idfū': 'إدفو', 'Bilbays': 'بلبيس', 'Arish': 'العريش', 'Jirjā': 'جرجا',
        'Disūq': 'دسوق', 'Qalyūb': 'قليوب', 'Akhmīm': 'أخميم'},
 'MR': {'Nouakchott': 'نواكشوط', 'Nouadhibou': 'نواذيبو', 'Néma': 'النعمة', 'Kaédi': 'كيهيدي', 'Rosso': 'روصو', 'Kiffa': 'كيفة',
        'Zouerate': 'ازويرات', 'Atar': 'أطار', 'Sélibaby': 'سيليبابي'},
 'SD': {'Khartoum': 'الخرطوم', 'Omdurman': 'أم درمان', 'Nyala': 'نيالا', 'Port Sudan': 'بورتسودان', 'Kassala': 'كسلا', 'El Obeid': 'الأبيض',
        'Al Qadarif': 'القضارف', 'Kosti': 'كوستي', 'Wad Medani': 'ود مدني', 'El Daein': 'الضعين', 'El Fasher': 'الفاشر', 'Singa': 'سنجة',
        'Ad-Damazin': 'الدمازين', 'Geneina': 'الجنينة', 'Rabak': 'ربك', 'Sinnar': 'سنار', 'Atbara': 'عطبرة', 'An Nuhūd': 'النهود'},
 'SO': {'Mogadishu': 'مقديشو', 'Hargeysa': 'هرجيسا', 'Berbera': 'بربرة', 'Kismayo': 'كسمايو', 'Marka': 'مركة', 'Baidoa': 'بيدوا',
        'Burao': 'برعو', 'Bosaso': 'بوصاصو', 'Afgooye': 'أفجوي', 'Gaalkacyo': 'جالكعيو', 'Laascaanood': 'لاسعانود', 'Garoowe': 'جروي',
        'Beledweyne': 'بلدوين', 'Jawhar': 'جوهر', 'Jilib': 'جلب', 'Baardheere': 'بارديري', 'Ceerigaabo': 'عيرجابو', 'Luuq': 'لوق',
        'Hobyo': 'هوبيو', 'Dhuusamarreeb': 'طوسمريب', 'Xuddur': 'حدر', 'Buulobarde': 'بولوبردي', 'Jalalaqsi': 'جلالقسي'},
 'DJ': {'Djibouti': 'جيبوتي', "'Ali Sabieh": 'علي صبيح', 'Tadjourah': 'تاجورة', 'Obock': 'أبخ', 'Dikhil': 'دخيل'},
 'KM': {'Moroni': 'موروني', 'Moutsamoudou': 'موتسامودو', 'Fomboni': 'فومبوني', 'Domoni': 'دوموني'},
}
# مدن ناقصة فـ GeoNames (إحداثيات وسط المدينة تقريبية) — الصومال: المقاطعات اللي فيها موثقين
EXTRA = {
 'TN': {'Grombalia': [36.600, 10.500]},
 'SO': {'Balcad': [2.359, 45.386], 'Guriceel': [5.310, 45.880], 'Cadaado': [6.140, 46.620], 'Beled Hawo': [3.920, 41.870],
        'Warsheekh': [2.300, 45.800], 'Diinsoor': [2.410, 42.980], 'Baraawe': [1.110, 44.030], 'Buuhoodle': [8.230, 46.330],
        'Caabudwaaq': [6.140, 46.390], 'Raage Ceelle': [2.570, 45.980], 'Wanlaweyn': [2.619, 44.894], 'Qardho': [9.500, 49.090]},
}
AR.update(json.load(open(ROOT / 'tools/notaries/ar-africa2.json')))
EXTRA['SN'] = {'Mbour': [14.420, -16.960], 'Rufisque': [14.715, -17.273], 'Diamniadio': [14.720, -17.180]}
AR.update(json.load(open(ROOT / 'tools/notaries/ar-africa3.json')))
AR.update(json.load(open(ROOT / 'tools/notaries/ar-asia1.json')))
AR.update(json.load(open(ROOT / 'tools/notaries/ar-europe1.json')))
AR.update(json.load(open(ROOT / 'tools/notaries/ar-europe2.json')))
AR.update(json.load(open(ROOT / 'tools/notaries/ar-world1.json')))
EXTRA['MG'] = {'Vatomandry': [-19.333, 48.983]}
EXTRA['ZA'] = {'Sandton': [-26.107, 28.057]}
# رواندا: مقر كل مقاطعة (تقريبي)
EXTRA['RW'] = {'Gasabo': [-1.935, 30.118], 'Nyarugenge': [-1.955, 30.060], 'Kicukiro': [-1.985, 30.105], 'Bugesera': [-2.149, 30.093],
  'Musanze': [-1.500, 29.635], 'Muhanga': [-2.074, 29.757], 'Rubavu': [-1.703, 29.256], 'Huye': [-2.597, 29.739], 'Rwamagana': [-1.949, 30.435],
  'Gicumbi': [-1.576, 30.067], 'Kayonza': [-1.900, 30.509], 'Kamonyi': [-2.003, 29.896], 'Nyagatare': [-1.298, 30.326], 'Gatsibo': [-1.600, 30.400],
  'Rusizi': [-2.485, 28.907], 'Nyanza': [-2.352, 29.751], 'Nyamasheke': [-2.317, 29.083], 'Karongi': [-2.060, 29.348], 'Ruhango': [-2.217, 29.783],
  'Rulindo': [-1.730, 30.050], 'Nyabihu': [-1.633, 29.533], 'Ngoma': [-2.160, 30.543], 'Nyamagabe': [-2.464, 29.574], 'Kirehe': [-2.266, 30.700],
  'Gakenke': [-1.700, 29.783], 'Gisagara': [-2.603, 29.833], 'Ngororero': [-1.865, 29.623], 'Rutsiro': [-1.950, 29.350], 'Burera': [-1.474, 29.833],
  'Nyaruguru': [-2.633, 29.567]}
AR['SO'].update({'Balcad': 'بلعد', 'Guriceel': 'جوريعيل', 'Cadaado': 'عدادو', 'Beled Hawo': 'بلد حاوو', 'Warsheekh': 'ورشيخ',
                 'Diinsoor': 'دينسور', 'Baraawe': 'براوة', 'Buuhoodle': 'بوهودلي', 'Caabudwaaq': 'عابودواق', 'Raage Ceelle': 'راجي عيلي', 'Wanlaweyn': 'ونلوين', 'Qardho': 'قردو'})

cities, keyOf = {}, {}
for cc in COUNTRIES:
    if cc == 'MA': continue  # المغرب: المدن ديال notaries-data.js (v332)
    C = {}
    for name, lat, lng, pop in top.get(cc, []):
        if name in AR[cc]: C[name.lower()] = [AR[cc][name], lat, lng, name]
    for name, (lat, lng) in EXTRA.get(cc, {}).items(): C.setdefault(name.lower(), [AR[cc][name], lat, lng, name])
    miss = [n for n in AR[cc] if n.lower() not in C]
    if miss: raise SystemExit(f'{cc}: مدن بلا إحداثيات: {miss}')
    cities[cc] = dict(sorted(C.items(), key=lambda kv: kv[1][0]))
    keyOf[cc] = {v[0]: k for k, v in C.items()}

def intl(cc, d):
    d = re.sub(r'\D', '', d or '')
    code = COUNTRIES[cc][4]
    if d.startswith('00'): d = d[2:]
    if d.startswith(code) and len(d) > 9: d = d[len(code):]
    if cc != 'CI': d = d.lstrip('0')  # ساحل العاج: الرقم 10 أرقام كيبدا بـ0
    if not d: return ''
    # التجميع حسب البلاد: تونس 2-3-3، الصومال 2-3-4، جزر القمر 3-2-2
    # الباقي حسب الطول: 8 ← 2-2-2-2، 9 ← 2-3-2-2، 10 ← 2-2-2-2-2، 7 ← 3-2-2
    # v336: رواندا 3-3-3، مدغشقر 2-2-3-2، موريشيوس 3-4 (الثابت) ولا 4-4 (المحمول)
    grp = {'TN': (2, 3, 3), 'SO': (2, 3, 4), 'KM': (3, 2, 2), 'GN': (3, 2, 2, 2), 'RW': (3, 3, 3), 'MG': (2, 2, 3, 2),
           'MU': (4, 4) if len(d) == 8 else (3, 4), 'BH': (4, 4)}.get(cc) or {7: (3, 2, 2), 8: (2, 2, 2, 2), 9: (2, 3, 2, 2), 10: (2, 2, 2, 2, 2)}.get(len(d), (2, 3, 3))
    parts, i = [], 0
    for n in grp:
        if i < len(d): parts.append(d[i:i + n]); i += n
    if i < len(d): parts.append(d[i:])
    return '+' + code + ' ' + ' '.join(parts)
MOBILE = {'TN': r'^[2459]', 'SO': r'^(6|7|90)', 'KM': r'^3', 'SN': r'^7', 'NE': r'^[89]', 'CI': r'^0[157]', 'GN': r'^6', 'TG': r'^[79]', 'CF': r'^7', 'RW': r'^7', 'MU': r'^5', 'MG': r'^3', 'BH': r'^3'}
def is_mob(cc, tel):
    d = re.sub(r'\D', '', tel)[len(COUNTRIES[cc][4]):]
    return bool(re.match(MOBILE[cc], d))

notaries = {}
# 🇹🇳 تونس — المحكمة ← المدينة، ولا المدينة المكتوبة فالعنوان إلا كانت معروفة
TN_COURT = {'تونس': 'tunis', 'تونس2': 'tunis', 'تونس 2': 'tunis', 'أريانة': 'ariana', 'اريانة': 'ariana', 'بن عروس': 'ben arous', 'منوبة': 'manouba',
            'بنزرت': 'bizerte', 'باجة': 'béja', 'قرمبالية': 'grombalia', 'نابل': 'nabeul', 'زغوان': 'zaghouan', 'الكاف': 'el kef', 'جندوبة': 'jendouba',
            'سليانة': 'siliana', 'القصرين': 'kasserine', 'سوسة': 'sousse', 'سوسة2': 'sousse', 'القيروان': 'kairouan', 'القيراون': 'kairouan',
            'المنستير': 'monastir', 'المهدية': 'mahdia', 'صفاقس1': 'sfax', 'صفاقس2': 'sfax', 'صفاقس 1': 'sfax', 'صفاقس 2': 'sfax', 'قفصة': 'gafsa',
            'توزر': 'tozeur', 'سيدي بوزيد': 'sidi bouzid', 'قابس': 'gabès', 'قبلي': 'kebili', 'مدنين': 'medenine', 'تطاوين': 'tataouine'}
tn_names = sorted(((v[0].split(' (')[0], k) for k, v in cities['TN'].items()), key=lambda x: -len(x[0]))
L, seen = [], set()
for r in raw['TN']['rows']:
    ck = TN_COURT.get(r['court']) or TN_COURT.get(r['circ'].split(' و ')[0])
    if not ck: raise SystemExit(f"TN: محكمة ما معروفاش: {r['court']} / {r['circ']}")
    for nm, k in tn_names:
        if re.search(r'(^|\s)' + re.escape(nm) + r'(\s|$)', r['addr']): ck = k; break
    tels = [intl('TN', t) for t in r['tels'] if len(t) == 8]
    mob = next((t for t in tels if is_mob('TN', t)), '')
    key = (r['name'], tels[0] if tels else r['addr'])
    if key in seen: continue
    seen.add(key)
    c = cities['TN'][ck]
    L.append([r['name'], ck, tels[0] if tels else '', r['addr'], '', c[1], c[2], 0, mob])
notaries['TN'] = {'src': raw['TN']['src'], 'org': 'وزارة العدل التونسية — جدول عدول الإشهاد', 'list': L}

# 🇸🇴 الصومال — بنادر ← مقديشو، والباقي بالمقاطعة
SO_D = {'balcad': 'balcad', 'baydhabo': 'baidoa', 'guriceel': 'guriceel', 'jowhar': 'jawhar', 'hobyo': 'hobyo', 'cadaado': 'cadaado',
        'dhuusamareeb': 'dhuusamarreeb', 'dhusamareeb': 'dhuusamarreeb', 'gaalkacyo': 'gaalkacyo', 'beledweyne': 'beledweyne', 'beladweyne': 'beledweyne',
        'baladweyne': 'beledweyne', 'boosaaso': 'bosaso', 'garoowe': 'garoowe', 'kismaayo': 'kismayo', 'buuloburdo': 'buulobarde', 'warsheekh': 'warsheekh',
        'diinsoor': 'diinsoor', 'xudur': 'xuddur', 'baraawe': 'baraawe', 'caabudwaaq': 'caabudwaaq', 'cabudwaaq': 'caabudwaaq', 'beled-xaawo': 'beled hawo',
        'buuhoodle': 'buuhoodle', 'raage-ceelle': 'raage ceelle', 'jalalaqsi': 'jalalaqsi', 'luuq': 'luuq', 'afgooye': 'afgooye', 'ceelasha': 'afgooye', 'sh/dhexe': 'jawhar', 'bandiirad': 'dhuusamarreeb', 'baxdo': 'dhuusamarreeb',
        'gedo': 'luuq', 'wisil': 'hobyo', 'balanbale': 'caabudwaaq', 'wanlaweyn': 'wanlaweyn', 'qardho': 'qardho'}
L = []
for r in raw['SO']['rows']:
    code, owner, office, tel, mail, state, dist = r[0], r[1], r[2], r[3], r[4], r[5], r[6]
    if r[7] != 'Active': continue
    office = re.sub(r'\s*Code:.*$', '', office).strip()
    d = dist.lower()
    ck = 'mogadishu' if 'banaadir' in state.lower() else next((v for k, v in SO_D.items() if k in d), None)
    if not ck:
        print('SO: مقاطعة بلا مدينة ← مقديشو:', state, dist); ck = 'mogadishu'
    c = cities['SO'][ck]
    t = intl('SO', tel)
    L.append([f'{office} — {owner}' if office and office.lower() != owner.lower() else owner, ck, t, f'{dist}، {state.replace("Gobolka ", "")}', mail if '@' in mail else '',
              c[1], c[2], 0, t if t and is_mob('SO', t) else ''])
notaries['SO'] = {'src': raw['SO']['src'], 'org': 'وزارة العدل الصومالية — سجل الموثقين المعتمدين', 'list': L}

# 🇰🇲 جزر القمر — الجزيرة ← المدينة الكبيرة
L = []
for r in raw['KM']['rows']:
    name, rest = r[0], r[1:]
    tel = next((x for x in rest if re.search(r'\d{3}', x) and '@' not in x), '')
    mail = next((x for x in rest if '@' in x), '')
    place = next((x for x in reversed(rest) if x not in (tel, mail)), '')
    p = place.lower()
    ck = 'fomboni' if ('moheli' in p or 'mohéli' in p) else 'moutsamoudou' if 'anjouan' in p else 'moroni'
    c = cities['KM'][ck]
    t = intl('KM', tel)
    L.append([name.title(), ck, t, place, mail, c[1], c[2], 0, t if t and is_mob('KM', t) else ''])
notaries['KM'] = {'src': raw['KM']['src'], 'org': 'الغرفة الوطنية للموثقين بجزر القمر', 'list': L}

# 🌍 v335: المرحلة 2 — نفس الشكل لكل الدلائل (الاسم، المدينة، العنوان، الهواتف، الإيميل)، المدينة ← أقرب اسم معروف ولا العاصمة
import unicodedata
def fold(x): return re.sub(r'[^a-z ]', ' ', unicodedata.normalize('NFKD', (x or '').lower()).encode('ascii', 'ignore').decode())
CAPITAL = {'SN': 'dakar', 'NE': 'niamey', 'CI': 'abidjan', 'GN': 'conakry', 'TG': 'lomé', 'CF': 'bangui'}
ALIAS = {'SN': {'saly': 'mbour', 'ngaparou': 'mbour', 'sangalkam': 'rufisque'}}
ORG = {'SN': 'Chambre des notaires du Sénégal — annuaire 2025–2028', 'NE': 'Chambre nationale des notaires du Niger (SIGeN)',
       'CI': "Chambre des notaires de Côte d'Ivoire", 'GN': 'Chambre des notaires de Guinée', 'TG': 'Chambre nationale des notaires du Togo',
       'CF': 'Ministère de la Justice — Chambre des notaires (Centrafrique)'}
for cc in ORG:
    C = cities[cc]; keys = sorted(C, key=lambda k: -len(k)); L, seen = [], set()
    for r in raw2[cc]['rows']:
        f = ' ' + fold(r['city'] + ' ' + r['address']) + ' '
        ck = next((v for a, v in ALIAS.get(cc, {}).items() if a in f), None) or next((k for k in keys if ' ' + fold(k).strip() + ' ' in f), None) or CAPITAL[cc]
        tels = [t for t in (intl(cc, p) for p in r['phones']) if len(re.sub(r'\D', '', t)) > len(COUNTRIES[cc][4]) + 6]
        name = re.sub(r'^(Me|Maître|Maitre)\s+', '', r['name']).strip()
        if name.isupper(): name = name.title()
        key = name.lower()
        if key in seen: continue
        seen.add(key); c = C[ck]
        mob = next((t for t in tels if is_mob(cc, t)), '')
        L.append([name, ck, tels[0] if tels else '', r['address'], r['email'], c[1], c[2], 0, mob])
    notaries[cc] = {'src': raw2[cc]['src'], 'org': ORG[cc], 'list': L}

# 🌍 v336: المرحلة 3 — رواندا (المقاطعة)، موريشيوس، مدغشقر (المدينة) ← المدينة المكتوبة أولاً من بعد العنوان؛ زيمبابوي ← المدينة من العنوان ولا رمز الإقليم
CAPITAL.update({'RW': 'nyarugenge', 'ZW': 'harare', 'MU': 'port louis', 'MG': 'antananarivo'})
ALIAS.update({'RW': {'nyarugeneg': 'nyarugenge', 'muhoza': 'musanze', 'kigali': 'nyarugenge'}, 'MG': {'nosy be': 'hell-ville', 'taolagnaro': 'tôlanaro'},
              'MU': {'port louis': 'port louis'}})
ZW_PROV = {'har': 'harare', 'bul': 'bulawayo', 'mid': 'gweru', 'ml': 'mutare', 'msv': 'masvingo', 'mlw': 'chinhoyi', 'mle': 'marondera',
           'mls': 'gwanda', 'mln': 'lupane', 'mlc': 'bindura'}
ORG3 = {'RW': 'Ministry of Justice (Rwanda) — Notary Registry', 'ZW': 'Law Society of Zimbabwe — Notaries Public',
        'MU': "Notaires de l'Île Maurice — notairemaurice.org", 'MG': 'Chambre nationale des notaires de Madagascar'}
def city_of(cc, *texts):
    C = cities[cc]; keys = sorted(C, key=lambda k: -len(k))
    for t in texts:
        f = ' ' + fold(t) + ' '
        ck = next((v for a, v in ALIAS.get(cc, {}).items() if ' ' + a + ' ' in f), None) or next((k for k in keys if ' ' + fold(k).strip() + ' ' in f), None)
        if ck: return ck
    return None
for cc in ORG3:
    C = cities[cc]; L, seen = [], set()
    for r in raw3[cc]['rows']:
        addr = (r.get('address') or '').strip()
        if cc == 'ZW':
            prov = addr.rsplit(',', 1)[-1].strip().split(' ')[0].lower() if ',' in addr else ''
            addr = re.sub(r',\s*(Har|Bul|MID|MLW|MLE|MLS|MLN|MLC|ML|MSV)\b.*$', '', addr).strip().strip(',')
            if addr.upper() == 'ZIMBABWE': addr = ''
            ck = city_of(cc, addr) or ZW_PROV.get(prov) or CAPITAL[cc]
            if r.get('firm'): addr = r['firm'] + (' — ' + addr if addr else '')
        else:
            ck = city_of(cc, r.get('city') or '', addr) or CAPITAL[cc]
        phones = [x for p in r.get('phones') or [] for x in re.split(r'\s*(?:/|&|,|;|\bor\b)\s*', p)]
        tels = [t for t in (intl(cc, p) for p in phones) if len(re.sub(r'\D', '', t)) > len(COUNTRIES[cc][4]) + 6]
        name = re.sub(r'^(Me|Maître|Maitre|Mr|Mrs|Ms)\.?\s+', '', r['name']).strip()
        if name.isupper(): name = name.title()
        key = name.lower()
        if key in seen: continue
        seen.add(key); c = C[ck]
        mob = next((t for t in tels if is_mob(cc, t)), '') if cc in MOBILE else ''
        mail = r.get('email') or ''
        L.append([name, ck, tels[0] if tels else '', addr, mail if '@' in mail else '', c[1], c[2], 0, mob])
    notaries[cc] = {'src': raw3[cc]['src'], 'org': ORG3[cc], 'list': L}

# 🇧🇭 v337: البحرين — العنوان بالعربية ← المنطقة ولا رقم المجمع (2xx المحرق، 8xx مدينة عيسى، 9xx الرفاع، 12xx مدينة حمد)، والباقي المنامة
BH_W = [('مدينة عيسى', 'madīnat ‘īsá'), ('مدينة حمد', 'madīnat ḩamad'), ('المحرق', 'al muharraq'), ('البسيتين', 'al muharraq'), ('عراد', 'al muharraq'),
        ('الحد', 'al ḩadd'), ('الرفاع', 'ar rifā‘'), ('سترة', 'sitrah'), ('جدحفص', 'jidd ḩafş')]
L, seen = [], set()
for r in raw4['BH']['rows']:
    a = r['address'].strip(' -')
    ck = next((k for w, k in BH_W if w in a), None)
    if not ck:
        m = re.search(r'مجمع\s*(\d{3,4})', a)
        b = int(m.group(1)) if m else 0
        ck = 'al muharraq' if 200 <= b < 300 else 'madīnat ‘īsá' if 800 <= b < 900 else 'ar rifā‘' if 900 <= b < 1000 else 'madīnat ḩamad' if 1200 <= b < 1300 else 'manama'
    tels = []
    for p in r['phones']:
        t = intl('BH', p)
        if len(re.sub(r'\D', '', t)) == 11 and t not in tels: tels.append(t)
    tels.sort(key=lambda t: not is_mob('BH', t))  # المحمول أولاً (واتساب)
    name = r['name'].strip()
    if name in seen: continue
    seen.add(name); c = cities['BH'][ck]
    L.append([name, ck, tels[0] if tels else '', a if a != '-' else '', r['email'] if '@' in r['email'] else '', c[1], c[2], 0, next((t for t in tels if is_mob('BH', t)), '')])
notaries['BH'] = {'src': raw4['BH']['src'], 'org': 'وزارة العدل البحرينية — الموثقون الخاصون المرخّصون', 'list': L}

for cc, v in notaries.items():
    v['list'].sort(key=lambda x: (cities[cc][x[1]][0], x[0])); v['n'] = len(v['list'])
data = {'at': raw.get('at') or datetime.date.today().isoformat(),
        'countries': {k: {'ar': v[0], 'lat': v[1], 'q': v[2], 'flag': v[3], 'code': v[4], 'nq': v[5], 'who': WHO.get(k, 'الموثقين'), 'rg': REGION[k], **({'dir': DIR[k]} if k in DIR else {})} for k, v in COUNTRIES.items()},
        'cities': cities, 'notaries': notaries}
js = ('// 🌍 v334–v338: إفريقيا كاملة + الدول العربية فآسيا + أوروبا الغربية — المدن والموثقين (مولّد بـ tools/notaries/build_africa.py — ما تبدلوش باليد)\n'
      '// المصادر: وزارة العدل التونسية، وزارة العدل الصومالية، الغرفة الوطنية للموثقين بجزر القمر، غرف الموثقين بالسنغال والنيجر وساحل العاج وغينيا والطوغو، وزارة العدل بإفريقيا الوسطى، وزارة العدل برواندا، هيئة المحامين بزيمبابوي، موثقو موريشيوس، الغرفة الوطنية للموثقين بمدغشقر، وزارة العدل البحرينية. المدن © GeoNames (CC-BY 4.0).\n'
      'window.W777_WORLD = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
(ROOT / 'docs/bureau/world-data.js').write_text(js, encoding='utf-8')
print({k: len(v) for k, v in cities.items()}, {k: v['n'] for k, v in notaries.items()}, f'{len(js.encode()) // 1024} KB')
