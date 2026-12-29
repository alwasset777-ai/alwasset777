#!/usr/bin/env python3
"""v366: الحرفيين والشركات (التشطيب، المقاولات، الجمعيات السكنية) فالمغرب من Overture Maps places
(CDLA-Permissive-2.0) ← tools/trades/raw-overture.json. الاستخراج: pyarrow من s3://overturemaps-us-west-2/release/<نسخة>/theme=places
(ma.parquet ديال الـbbox ديال المغرب) ← هاد السكريبت كيصنّف كل بلاصة لحرفة وحدة (الاسم أولاً، من بعد صنف Overture)
وكيحتافظ غير باللي عندهم رقم الهاتف. الاستعمال: python3 tools/trades/classify.py ma.parquet
"""
import sys, json, re, duckdb, pathlib
R = pathlib.Path(__file__).resolve().parents[2]
I = re.I
# [kind, index فـNEAR_Q, regex على الاسم, أصناف Overture]
RULES = [
 ('association', 2, r'\bsyndic|اتحاد الملاك|سانديك|copropri', set()),
 ('association', 1, r'coop[ée]rative d.?habitat|coop[ée]rative.{0,25}(habitat|logement|sakan|iskane)|تعاونية.{0,15}(سكن|إسكان|السكنى)', {'housing_cooperative'}),
 ('association', 0, r'amicale.{0,25}(habitat|logement|sakan|iskane|résid)|association.{0,25}(habitat|logement|sakan|iskane)|ودادية.{0,15}(سكن|إسكان|السكنى)|جمعية.{0,15}(سكن|إسكان|السكنى)', set()),
 ('association', 3, r'logement (social|économique|economique)|habitat social|السكن (الاقتصادي|الاجتماعي)|\bal.?omrane\b|(^|\s)العمران($|\s)', {'housing_authority'}),
 ('finishing', 0, r'alumin|\balu\b|\balum\b|ألومني|ألمني|الومني|ألوميتال|الوميتال|\bpvc\b', {'windows_installation', 'window_supplier'}),
 ('finishing', 1, r'menuiserie(?! alu| métal| metal| pvc)|menuisier|ebénist|ébénist|ebenist|نجار|نجارة|\bbois\b', {'carpenter', 'lumber_store'}),
 ('finishing', 2, r'peinture|peintre|صباغ|دهان|painting', {'painting', 'paint_store'}),
 ('finishing', 3, r'pl[aâ]tr|\bstaff\b|gypse|\bplaco|جبس|plafond|ba13', set()),
 ('finishing', 4, r'carrelage|zellige|زليج|marbre|رخام|granit|faïence|faience|céramique|ceramique|سيراميك', {'tile_store', 'marble_and_granite_professional', 'masonry_concrete'}),
 ('finishing', 5, r'plomb|sanitaire|ترصيص|بلومبي|سباك|robinet', {'plumbing'}),
 ('finishing', 6, r'[ée]lectric|كهرباء|كهربائي|tableau [ée]lectrique', {'electrician', 'electrical_supply_store'}),
 ('finishing', 7, r'ferronn|forge|حداد|métallique|metallique|charpente métal|soudure|chaudronn', {'metal_fabricator', 'metal_supplier'}),
 ('finishing', 8, r'vitr|miroit|verre|زجاج', {'glass_and_mirror_sales_service', 'glass_manufacturer'}),
 ('finishing', 9, r'parquet|باركي|stratifi', set()),
 ('finishing', 10, r'[ée]tanch|isolation|isolant|عزل|تسرب', {'roofing'}),
 ('finishing', 11, r'cuisines\b|cuisine (équipée|equipee|moderne|design|italienne|en bois|alu)|مطابخ|kitchens\b|\bkitchen (design|studio|concept)', set()),
 ('finishing', 12, r'climatis|froid|تكييف|chauffage|hvac', {'hvac_service'}),
 ('finishing', 13, r'portes? (blind|automatique|sectionnel|de garage|en bois|alu|pvc|coupe|d.entr)|portes et fen|fen[êe]tres|أبواب|نوافذ|\bvolets?\b|garage door', {'garage_door_service', 'window_treatment_store'}),
 ('finishing', 14, r'mat[ée]riaux|quincaill|droguerie|مواد البناء|brico', {'building_supply_store', 'hardware_store', 'home_improvement_store', 'hardware_home_and_garden_store'}),
 ('finishing', 15, r'd[ée]cor|ديكور|aménagement intérieur|amenagement interieur|agencement', {'interior_design', 'home_decor_store'}),
 ('contractor', 9, r'promoteur|promotion immobili|\bpromo\b|إنعاش|انعاش|المنعش', {'home_developer'}),
 ('contractor', 7, r'laboratoire.{0,20}(btp|b\.t\.p|g[ée]otech|mat[ée]riaux|essai|sol)|\blpee\b|labo.{0,10}(btp|g[ée]otech)', set()),
 ('contractor', 6, r'g[ée]om[èe]tre|topograph|طبوغراف|مساح', {'land_surveying'}),
 ('contractor', 5, r"bureau d.?[ée]tude|\bbet\b|ing[ée]nierie|engineering|مكتب الدراسات|مكتب دراسات", {'engineering_service', 'structural_engineer', 'civil_engineer'}),
 ('contractor', 4, r'architect|مهندس معماري|هندسة معمارية', {'architectural_designer', 'architect'}),
 ('contractor', 8, r'location.{0,20}(engin|mat[ée]riel|grue|chantier)|كراء.{0,10}(آلات|الآلات)', set()),
 ('contractor', 3, r'travaux publics|\btp\b|\broutes?\b|voirie|terrassement|أشغال عمومية|الأشغال العمومية', {'paving_contractor'}),
 ('contractor', 2, r'r[ée]novation|r[ée]habilitation|ترميم|تهيئة|am[ée]nagement', set()),
 ('contractor', 1, r'construction.{0,20}villa|villa.{0,15}construction|بناء.{0,10}(فيلا|الفيلات|فلل)', set()),
 ('contractor', 0, r'\bbtp\b|b\.t\.p|construction|b[âa]timent|entreprise g[ée]n[ée]rale|travaux|مقاولة|مقاولات|البناء|contracting', {'building_or_construction_service', 'contractor', 'building_contractor'}),
]
RULES = [(k, i, re.compile(rx, I), cats) for k, i, rx, cats in RULES]
BAD = re.compile(r'informatique|computer|auto ?[ée]cole|voiture|\bauto\b|pi[èe]ces? auto|caf[ée]|restaurant|h[ôo]tel|pharmac|clinique|coiff|école|ecole|lyc[ée]e|banque|bank|assurance|t[ée]l[ée]com|mobile|phone|textile|agricol|vêtement|pressing|boucherie|boulangerie|patisserie|hammam|mosqu|مسجد|مدرسة|electrom[ée]nager|\briad|h[oô]stel|camping|beach|\bsurf|yoga|\bsalon|coiffure|حلاقة|قاعة|نكافة|مركز|librairie|papeterie|imprimerie|totalenergies|\bstation|mus[ée]e|museum|foundouk|fondouk|\bchef\b|kitchenette|traiteur|coffee|food|promotion nationale|rental|car rental|institut|school|licence|\bmaster|formation|universit|\bisga|\bistp|dentaire|dental|الاسنان|tp-?link|point s\b|carrosserie|السيارات|\bautos?\b|syndicat d|tourisme|ambulance|avion|\bbikes?\b|biotech|culturel|ambassad|f[ée]d[ée]ration|villa à|cabinet de r[ée]habilitation|\bdr\.? |docteur|كراء السيارات|evenementiel|événementiel|tapis|carpets', I)
c = duckdb.connect()
rows = c.execute(f"""select names.primary, taxonomy.primary, taxonomy.alternates, phones, websites, socials, emails, addresses[1].freeform, addresses[1].locality,
  (bbox.ymin+bbox.ymax)/2, (bbox.xmin+bbox.xmax)/2, confidence, operating_status
  from '{sys.argv[1]}' where addresses[1].country in ('MA','EH') and len(phones) > 0 and coalesce(operating_status,'open') = 'open'""").fetchall()
out, cnt = [], {}
for nm, tp, ta, ph, web, soc, em, addr, loc, lat, lng, conf, ops in rows:
    if not nm or lat < 21.4 or (conf or 0) < 0.25 or BAD.search(nm): continue
    cats = {tp} | set(ta or [])
    hit = None
    for k, i, rx, cs in RULES:
        if rx.search(nm): hit = (k, i); break
    if not hit:
        if (conf or 0) < 0.4 or re.search(r'immo|عقار|real estate', nm, I): continue
        for k, i, rx, cs in RULES:
            if tp in cs: hit = (k, i); break
    if not hit: continue
    cnt[hit] = cnt.get(hit, 0) + 1
    out.append([nm.strip(), hit[0], hit[1], ph[0], (web or [''])[0], [s for s in (soc or []) if s][:4], (em or [''])[0], addr or '', loc or '', round(lat, 5), round(lng, 5)])
json.dump({'src': 'Overture Maps Foundation — places, release 2026-12-16.0 (CDLA-Permissive-2.0 / ODbL)', 'url': 'https://overturemaps.org', 'at': '2026-12-29',
           'fields': ['name', 'kind', 'trade', 'phone', 'website', 'socials', 'email', 'address', 'locality', 'lat', 'lng'], 'list': out},
          open(R / 'tools/trades/raw-overture.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
for k in sorted(cnt): print(k, cnt[k])
print('total', len(out))
