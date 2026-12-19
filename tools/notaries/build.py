#!/usr/bin/env python3
# 📜 v332: دليل الموثقين فالمغرب — من «Annuaire des Notaires» الرسمي (CNONM، notaires.org.ma/annuaire/annuaire.php)
# المدخل: tools/notaries/raw.json = {rows: [...], geo: {مدينة: [lat, lng]}, addr: {i: [lat, lng] | null}}
#   rows: nom, prenom, ville, ck (المدينة الموحّدة), lines (Téléphone fixe / Adresse), tels, email, num
# المخرج: docs/bureau/notaries-data.js ← window.W777_NOTARIES = { src, at, n, cities: {ck: [ar, lat, lng]}, list: [[الاسم، ck، الهاتف، العنوان، الإيميل، lat، lng، دقيق 1/0]] }
# الإحداثيات: OpenStreetMap (Nominatim) — المدينة لكلشي، والعنوان بالضبط غير ملي لقاه (أقل من 25 كم من وسط المدينة)
import json, re, sys, pathlib, datetime
ROOT = pathlib.Path(__file__).resolve().parents[2]
raw = json.load(open(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'tools/notaries/raw.json'))
AR = {
 'agadir': 'أكادير', 'ain aouda': 'عين عودة', 'ain atiq': 'عين عتيق', 'ain harrouda': 'عين حرودة', 'ain taoujdate': 'عين تاوجطات',
 'ait ourir': 'آيت أورير', 'al hoceima': 'الحسيمة', 'azemmour': 'أزمور', 'azrou': 'أزرو', 'ben ahmed': 'ابن أحمد', 'ben guerir': 'ابن جرير',
 'beni mellal': 'بني ملال', 'benslimane': 'بنسليمان', 'berkane': 'بركان', 'berrechid': 'برشيد', 'bouskoura': 'بوسكورة', 'bouznika': 'بوزنيقة',
 'casablanca': 'الدار البيضاء', 'chichaoua': 'شيشاوة', 'dakhla': 'الداخلة', 'dcheira el jihadia': 'الدشيرة الجهادية', 'deroua': 'الدروة',
 'el hajeb': 'الحاجب', 'el jadida': 'الجديدة', 'ksar el kebir': 'القصر الكبير', 'errachidia': 'الرشيدية', 'essaouira': 'الصويرة', 'fes': 'فاس',
 'fnideq': 'الفنيدق', 'fkih ben salah': 'الفقيه بن صالح', 'guelmim': 'كلميم', 'guercif': 'جرسيف', 'gueznaia': 'كزناية', 'had soualem': 'حد السوالم',
 'inezgane': 'إنزكان', 'el kelaa des sraghna': 'قلعة السراغنة', 'kenitra': 'القنيطرة', 'khemisset': 'الخميسات', 'khenifra': 'خنيفرة',
 'khouribga': 'خريبكة', 'laayoune': 'العيون', 'larache': 'العرائش', 'bir jdid': 'البئر الجديد', 'marrakech': 'مراكش', 'martil': 'مرتيل',
 'mediouna': 'مديونة', 'meknes': 'مكناس', 'midelt': 'ميدلت', 'mohammedia': 'المحمدية', 'nador': 'الناظور', 'ouarzazate': 'ورزازات',
 'oued zem': 'وادي زم', 'oujda': 'وجدة', 'oulad teima': 'أولاد تايمة', 'rabat': 'الرباط', 'safi': 'آسفي', 'sale': 'سلا', 'sefrou': 'صفرو',
 'settat': 'سطات', 'sidi banour': 'سيدي بنور', 'sidi kacem': 'سيدي قاسم', 'sidi rahal': 'سيدي رحال', 'sidi slimane': 'سيدي سليمان',
 'skhirat': 'الصخيرات', 'souk arbaa el gharb': 'سوق أربعاء الغرب', 'souk sebt oulad nemma': 'سوق السبت أولاد النمة', 'tahannaout': 'تحناوت',
 'tamesna': 'تامسنا', 'tanger': 'طنجة', 'taourirt': 'تاوريرت', 'taroudant': 'تارودانت', 'taza': 'تازة', 'temara': 'تمارة', 'tetouan': 'تطوان',
 'tiflet': 'تيفلت', 'tit mellil': 'تيط مليل', 'tiznit': 'تيزنيت', 'youssoufia': 'اليوسفية',
}
rows, geo, addr = raw['rows'], raw['geo'], raw.get('addr', {})
miss = sorted({r['ck'] for r in rows} - set(AR))
if miss: raise SystemExit(f'مدن بلا اسم عربي: {miss}')
nogeo = sorted({r['ck'] for r in rows if not geo.get(r['ck'])})
if nogeo: raise SystemExit(f'مدن بلا إحداثيات: {nogeo}')
cap = lambda s: ' '.join(w[:1].upper() + w[1:].lower() for w in re.split(r'\s+', s.strip()) if w)
def field(r, lab):
    for l in r['lines']:
        if l.startswith(lab): return l.split(':', 1)[1].strip()
    return ''
out, seen = [], set()
for i, r in enumerate(rows):
    name = cap(f"{r['prenom']} {r['nom']}")
    tel = re.sub(r'\s+', ' ', (r['tels'] or [field(r, 'Téléphone')])[0]).strip()
    key = (name.lower(), tel)
    if key in seen: continue
    seen.add(key)
    p = addr.get(str(i))
    lat, lng = (p if p else geo[r['ck']])
    out.append([name, r['ck'], tel, field(r, 'Adresse'), r.get('email', ''), round(lat, 5), round(lng, 5), 1 if p else 0])
out.sort(key=lambda x: (x[1], x[0]))
cities = {c: [AR[c], round(geo[c][0], 5), round(geo[c][1], 5)] for c in sorted({x[1] for x in out})}
data = {'src': 'https://notaires.org.ma/annuaire/annuaire.php', 'at': raw.get('at') or datetime.date.today().isoformat(), 'n': len(out), 'cities': cities, 'list': out}
js = ('// 📜 v332: دليل الموثقين فالمغرب (مولّد بـ tools/notaries/build.py — ما تبدلوش باليد)\n'
      '// المصدر: Annuaire des Notaires — Conseil National de l\'Ordre des Notaires du Maroc. الإحداثيات © OpenStreetMap (ODbL).\n'
      'window.W777_NOTARIES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
(ROOT / 'docs/bureau/notaries-data.js').write_text(js, encoding='utf-8')
print(f"{len(out)} موثق، {len(cities)} مدينة، دقيق: {sum(x[7] for x in out)}، الحجم: {len(js.encode()) // 1024} KB")
