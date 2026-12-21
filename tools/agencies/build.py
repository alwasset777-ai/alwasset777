#!/usr/bin/env python3
"""v341: دليل الوكالات العقارية فالمغرب ← docs/bureau/agencies-data.js (ما تبدلوش باليد).
المصدر: OpenStreetMap (ODbL) — الوكالات اللي مسجلة فالخريطة الحرة. المدن من notaries-data.js (أقرب مدينة).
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
    out.append([nm.strip(), ck, tel(ph), addr.strip(), web.strip(), lat, lng])
out.sort(key=lambda x: (C[x[1]][0], x[0].lower()))
data = {'src': 'https://www.openstreetmap.org', 'at': raw['at'], 'n': len(out), 'list': out}
(R / 'docs/bureau/agencies-data.js').write_text(
    '// 🏢 v341: الوكالات العقارية فالمغرب من OpenStreetMap (مولّد بـ tools/agencies/build.py — ما تبدلوش باليد)\n'
    '// © OpenStreetMap contributors (ODbL). المدن ← notaries-data.js\n'
    'window.W777_AGENCIES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print(len(out), 'وكالة')
