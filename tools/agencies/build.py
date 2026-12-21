#!/usr/bin/env python3
"""v341/v343: دليل الوكالات العقارية فالمغرب ← docs/bureau/agencies-data.js (ما تبدلوش باليد).
المصادر الحرة: OpenStreetMap (ODbL, raw-osm.json) + Overture Maps places (CDLA-Permissive-2.0, raw-overture.json:
الاستخراج بـDuckDB من s3://overturemaps-us-west-2/release/<آخر نسخة>/theme=places، الأصناف ديال الوكالات + الأسماء «immobilier/agence/عقار»).
المدن من notaries-data.js (أقرب مدينة). نفس الهاتف ولا نفس الاسم فأقل من 300 م ← مرة وحدة.
"""
import json, math, re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
raw = json.load(open(R / 'tools/agencies/raw-osm.json', encoding='utf-8'))
js = (R / 'docs/bureau/notaries-data.js').read_text(encoding='utf-8')
C = json.loads(js[js.index('{'):js.rindex('}') + 1])['cities']
# ماشي وكالات: رموز مجهولة، إدارات، تمويل، أسماء ناقصة
SKIP = re.compile(r'^(cas|casa|moh|jad|gue)\s*\d+$|ancfcc|conservation|المحافظة|تمويل|^hassan$|^مقر حسن$|^wafa$|^الحول|wafe immobilier', re.I)
def km(a, b):
    p = math.pi / 180; d = (1 - math.cos((b[0]-a[0])*p))/2 + math.cos(a[0]*p)*math.cos(b[0]*p)*(1 - math.cos((b[1]-a[1])*p))/2
    return 12742 * math.asin(math.sqrt(d))
def tel(t):
    d = re.sub(r'\D', '', t or '')
    if d.startswith('212'): d = d[3:]
    elif d.startswith('0'): d = d[1:]
    elif d: return t.strip()  # رقم أجنبي كيبقى كيف هو
    if len(d) != 9: return ''
    return '0' + d[0] + ' ' + ' '.join(d[i:i+2] for i in range(1, 9, 2))
out, seen = [], set()
for nm, lat, lng, ph, addr, web, _c, oid in raw['list']:
    if SKIP.search(nm.strip()): continue
    k = (nm.lower().strip(), round(lat, 3), round(lng, 3))
    if k in seen: continue
    seen.add(k)
    ck = min(C, key=lambda c: km((lat, lng), (C[c][1], C[c][2])))
    out.append([nm.strip(), ck, tel(ph), re.sub(r'\s+', ' ', addr.replace('\\n', ' ')).strip(' ,'), web.strip(), lat, lng])
# v343: Overture Maps — المدينة من «locality» (بالعربية ولا اللاتينية) إلا كانت فاللائحة وقريبة (< 40 كلم)، وإلا أقرب مدينة
ALIAS = {'marrakesh': 'marrakech', 'casa': 'casablanca', 'fès': 'fes', 'tangier': 'tanger', 'tétouan': 'tetouan', 'kénitra': 'kenitra', 'salé': 'sale', 'el jadida': 'el jadida'}
def nrm(t): return re.sub(r'\s+', ' ', (t or '').strip().lower())
LOC = {}
for c, v in C.items():
    LOC[nrm(c)] = c; LOC[nrm(v[0])] = c
def city_of(loc, lat, lng):
    k = nrm(loc); k = ALIAS.get(k, k)
    c = LOC.get(k)
    if c and km((lat, lng), (C[c][1], C[c][2])) < 40: return c
    return min(C, key=lambda c: km((lat, lng), (C[c][1], C[c][2])))
ov = json.load(open(R / 'tools/agencies/raw-overture.json', encoding='utf-8'))
def l9(t): return re.sub(r'\D', '', t or '')[-9:]
def nn(t): return re.sub(r'[^a-z0-9\u0600-\u06ff]', '', (t or '').lower())
out = [x for x in out if x[2]]  # v346: بطلب المدير ← غير الوكالات اللي عندها رقم الهاتف (قبل الدمج باش النسخة اللي فيها الرقم تبقى)
seen_ph = {l9(x[2]) for x in out if x[2]}
for nm, lat, lng, ph, loc, addr, web in ov['list']:
    if SKIP.search(nm.strip()) or lat < 21.4: continue  # تحت 21.4 = نواذيبو (موريتانيا)
    p9 = l9(ph)
    if p9 and len(p9) == 9 and p9 in seen_ph: continue
    if any(nn(nm) == nn(o[0]) and km((lat, lng), (o[5], o[6])) < 0.3 for o in out): continue
    ck = city_of(loc, lat, lng)
    out.append([nm.strip(), ck, tel(ph), re.sub(r'\s+', ' ', addr.replace('\\n', ' ')).strip(' ,'), web.strip(), lat, lng])
    if p9: seen_ph.add(p9)
out = [x for x in out if x[2]]  # v346: بلا رقم ← ما كتدخلش
out.sort(key=lambda x: (C[x[1]][0], x[0].lower()))
data = {'src': 'https://www.openstreetmap.org', 'src2': 'https://overturemaps.org', 'at': ov['at'], 'n': len(out), 'list': out}
(R / 'docs/bureau/agencies-data.js').write_text(
    '// 🏢 v341: الوكالات العقارية فالمغرب من OpenStreetMap (مولّد بـ tools/agencies/build.py — ما تبدلوش باليد)\n'
    '// © OpenStreetMap contributors (ODbL) + Overture Maps Foundation (CDLA-Permissive-2.0). المدن ← notaries-data.js\n'
    'window.W777_AGENCIES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(out), 'وكالة')
