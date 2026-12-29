#!/usr/bin/env python3
"""v366: لائحة الحرفيين والشركات (التشطيب، المقاولات، الجمعيات السكنية) ← docs/bureau/trades-data.js (ما تبدلوش باليد).
المصدر: tools/trades/raw-overture.json (Overture Maps places، CDLA-Permissive-2.0، كيتولد بـ classify.py).
المدن من notaries-data.js (locality ولا أقرب مدينة). غير اللي عندهم رقم الهاتف؛ نفس الرقم فنفس الحرفة ← مرة وحدة.
"""
import json, math, re, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
js = (R / 'docs/bureau/notaries-data.js').read_text(encoding='utf-8')
C = json.loads(js[js.index('{'):js.rindex('}') + 1])['cities']
def km(a, b):
    p = math.pi / 180; d = (1 - math.cos((b[0]-a[0])*p))/2 + math.cos(a[0]*p)*math.cos(b[0]*p)*(1 - math.cos((b[1]-a[1])*p))/2
    return 12742 * math.asin(math.sqrt(d))
def tel(t):
    d = re.sub(r'\D', '', t or '')
    if d.startswith('00212'): d = d[5:]
    elif d.startswith('212'): d = d[3:]
    elif d.startswith('0'): d = d[1:]
    if len(d) != 9 or d[0] not in '5678': return ''
    return '0' + d[0] + ' ' + ' '.join(d[i:i+2] for i in range(1, 9, 2))
ALIAS = {'marrakesh': 'marrakech', 'casa': 'casablanca', 'fès': 'fes', 'tangier': 'tanger', 'tétouan': 'tetouan', 'kénitra': 'kenitra', 'salé': 'sale'}
def nrm(t): return re.sub(r'\s+', ' ', (t or '').strip().lower())
LOC = {}
for c, v in C.items(): LOC[nrm(c)] = c; LOC[nrm(v[0])] = c
def city_of(loc, lat, lng):
    k = nrm(loc); k = ALIAS.get(k, k); c = LOC.get(k)
    if c and km((lat, lng), (C[c][1], C[c][2])) < 40: return c
    return min(C, key=lambda c: km((lat, lng), (C[c][1], C[c][2])))
SOC = re.compile(r'facebook\.com|fb\.com|instagram\.com|linkedin\.com|tiktok\.com|youtube\.com|twitter\.com|x\.com', re.I)
raw = json.load(open(R / 'tools/trades/raw-overture.json', encoding='utf-8'))
T, seen, n = {}, set(), 0
for nm, kind, ti, ph, web, soc, em, addr, loc, lat, lng in raw['list']:
    t = tel(ph)
    if not t: continue
    key = (kind, ti, t)
    if key in seen: continue
    seen.add(key)
    socs = [s for s in soc if SOC.search(s)]
    if web and SOC.search(web): socs.insert(0, web); web = ''
    row = [nm.strip(), city_of(loc, lat, lng), t, re.sub(r'\s+', ' ', addr).strip(' ,'), web.strip(), sorted(set(socs))[:3], (em or '').strip(), lat, lng]
    T.setdefault(kind, {}).setdefault(str(ti), []).append(row); n += 1
for k in T:
    for i in T[k]: T[k][i].sort(key=lambda x: (C[x[1]][0], x[0].lower()))
data = {'src': raw['url'], 'at': raw['at'], 'n': n, 'fields': ['name', 'city', 'tel', 'addr', 'web', 'socials', 'email', 'lat', 'lng'], 'T': T}
(R / 'docs/bureau/trades-data.js').write_text(
    '// 🧰 v366: الحرفيين والشركات (التشطيب، المقاولات، الجمعيات السكنية) فالمغرب من Overture Maps (CDLA-Permissive-2.0)\n'
    '// مولّد بـ tools/trades/build.py — ما تبدلوش باليد\n'
    'window.W777_TRADES = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
print('n', n, {k: {i: len(v) for i, v in T[k].items()} for k in T})
