"""Ajaloo kaartide andmed: eestiavaandmed/{muistne,moisad,vrakid,vabadussoda}/kohad.json (leht: yhis/kohad.js).

Kasutus: python3 tooriistad/avaandmed/ajalugu.py <vahemälu kaust>      (vajab teeki shapely; andmed muutuvad harva, seega käsitsi)
Allikad: kultuurimälestiste register (Muinsuskaitseamet), põhikaardi kultuuriloo kiht ja asustusüksuste piirid (Maa- ja Ruumiamet),
nimed, pildid ja artiklite pealkirjad Wikidatast (CC0). Rida: [x, y, rühm, nimi, kus, lisa]; lisa võib puududa.
Lisa: l liik, m mälestise number, w Vikipeedia artikkel, p pilt Wikimedia Commonsis, s vanad nimed, k kihelkond.
"""
import zipfile
import collections, csv, datetime, hashlib, html, json, math, os, re, sys, urllib.parse, urllib.request
from shapely import STRtree
from shapely.geometry import Point, box, shape

MALU, SIIA = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
WFS = 'https://gsavalik.envir.ee/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&srsName=EPSG:3301&typeNames='
WIKIDATA = '''PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX wd: <http://www.wikidata.org/entity/> PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#> PREFIX schema: <http://schema.org/>
SELECT ?i ?n ?c ?reg ?pilt ?et WHERE { ?i wdt:P17 wd:Q191 . ?i wdt:P625 ?c . ?i rdfs:label ?n . FILTER(LANG(?n)="et") OPTIONAL{?i wdt:P2948 ?reg} OPTIONAL{?i wdt:P18 ?pilt} OPTIONAL{?et schema:about ?i . ?et schema:isPartOf <https://et.wikipedia.org/>} }'''


def lae(nimi, url, data=None):
    tee = os.path.join(MALU, nimi)
    if not os.path.exists(tee):
        r = urllib.request.Request(url, data=data, headers={'User-Agent': 'andmeproov/1.0', 'Accept': '*/*' if data is None else 'application/sparql-results+json'})
        with urllib.request.urlopen(r, timeout=100) as v:
            open(tee, 'wb').write(v.read())
    return open(tee, encoding='utf-8-sig')


MAL = json.load(lae('mal.json', WFS + 'muinsuskaitse:kpo_malestised&outputFormat=application/json'))['features']
KULT = list(csv.DictReader(lae('kl.csv', WFS + 'huvipunkt:kultuurilugu&outputFormat=csv')))
ASULA = [(f['properties']['nimi'], shape(f['geometry'])) for f in json.load(lae('asustus.json', WFS + 'baasandmed:ehak_asustus&outputFormat=application/json'))['features']]
WD = json.load(lae('wd_kohad.json', 'https://qlever.dev/api/wikidata', urllib.parse.urlencode({'query': WIKIDATA}).encode()))['results']['bindings']
PUU = STRtree([g for _, g in ASULA])
# Merel ütleb saare nimi rohkem kui küla oma
SAAR = {'Kelnase küla': 'Prangli saar', 'Lääneotsa küla': 'Prangli saar', 'Tagaküla': 'Naissaar', 'Lõunaküla': 'Naissaar', 'Osmussaare küla': 'Osmussaar', 'Kesse küla': 'Kessulaid', 'Rammu küla': 'Rammu saar', 'Kersleti küla': 'Vormsi saar', 'Ruhnu küla': 'Ruhnu saar', 'Linaküla': 'Kihnu saar', 'Kesklinna linnaosa': 'Tallinna kesklinn', 'Põhja-Tallinna linnaosa': 'Põhja-Tallinn'}
lopp = lambda u, m: urllib.parse.unquote(u.rsplit(m, 1)[1]).replace('_', ' ')


def kus(x, y):
    """Küla või linn; merel lähim küla ja kaugus sinna."""
    p = Point(x, y)
    i = PUU.query(p, 'intersects')
    if len(i):
        return ASULA[i[0]][0].split(' / ')[0]
    i = PUU.nearest(p)
    d = ASULA[i][1].distance(p)
    n = SAAR.get(ASULA[i][0].split(' / ')[0], ASULA[i][0].split(' / ')[0])
    return n if d < 300 else f'{n}|{round(d / 1000, 1) if d < 9500 else round(d / 1000)}'


class W:  # Wikidata koht
    def __init__(s, r):
        s.n, s.reg = r['n']['value'], r.get('reg', {}).get('value')
        s.w = lopp(r['et']['value'], '/wiki/') if 'et' in r else ''
        s.p = lopp(r['pilt']['value'], 'FilePath/') if 'pilt' in r else ''
        m = re.match(r'POINT\(([-\d.]+) ([-\d.]+)', r['c']['value'], re.I)
        s.c = (float(m[1]), float(m[2])) if m else None


WK = {}
for r in WD:
    WK.setdefault(r['i']['value'], W(r))
REG = {w.reg: w for w in WK.values() if w.reg}


def lisa(w, **k):
    d = {a: b for a, b in k.items() if b}
    if w and w.w:
        d['w'] = w.w
    if w and w.p:
        d['p'] = w.p
    return d



def raja(L):
    """Pisipildi aadressi jaoks: Commonsi failinime räsi kaks esimest märki (lisa mh; h on tuletorni kõrgus)."""
    f = L.get('p') or (L.get('f') or [[None]])[0][0]
    if f:
        L['mh'] = hashlib.md5(f.replace(' ', '_').encode()).hexdigest()[:2]


def kirjuta(leht, ryhmad, K):
    K.sort(key=lambda r: (r[2], r[3], r[0]))
    os.makedirs(os.path.join(SIIA, leht), exist_ok=True)
    K = [r if r[5] else r[:5] for r in K]
    for r in K:
        if len(r) > 5:
            raja(r[5])
    json.dump({'seis': datetime.date.today().isoformat(), 'r': ryhmad, 'k': K}, open(os.path.join(SIIA, leht, 'kohad.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(leht, len(K), dict(collections.Counter(ryhmad[r[2]] for r in K)), 'lugu', sum('w' in r[5] for r in K if len(r) > 5), 'pilt', sum('p' in r[5] for r in K if len(r) > 5))


def keskkoht(f):
    c = shape(f['geometry']).representative_point()
    return round(c.x), round(c.y)


def muistne():
    R = ['Linnused', 'Kalmed ja kääpad', 'Kiviaja kohad', 'Muistsed külad', 'Kultusekivid', 'Ohvrikohad ja hiied', 'Vanad kalmistud ja kabelid', 'Muud leiukohad']
    SOBIB = [(7, r'^pelgupaik(?! ja ohvri)'), (5, r'^ohvri'), (1, r'^kivikalme'), (2, r'kiviaja|kiviaeg'), (1, r'kääbaskalmistu'), (0, r'linnus|linnam|kindlustatud|maalinn'), (6, r'kalmistu|kalmstu|kirik|kabel|surnuaed'), (1, r'kalm|kääb|kääp|žalnik|zalnik|haud|matus'), (3, r'(?<!rau)asula|asukoht|küla|elamu'), (4, r'kultusekiv|lohukiv|märkidega kivi'), (5, r'ohvri|hiie|hiis|püha|liukivi|rahvapärim|kultuse|ristimets'), (7, r'')]
    linnad = [(r['nimi'], float(r['x']), float(r['y'])) for r in KULT if r['alamgrupp'] == 'linnus']
    K = []
    for f in MAL:
        p = f['properties']
        n = re.sub(r'\s+', ' ', p['nimi'] or '').strip().replace('kalmstu', 'kalmistu')
        if 'rheoloog' not in (p['tyyp_nimi'] or '') or not f['geometry'] or re.search(r'vrak|vraki|varakk|^\d+$|laevavrakk', n, re.I):
            continue
        r = next(i for i, m in SOBIB if re.search(m, n, re.I))
        x, y = keskkoht(f)
        w = REG.get(p['vid'])
        liik, nimi = n, ''
        q = re.findall(r'["„“”]([^"„“”]+)["„“”]', n)
        if q:
            nimi, liik = ', '.join(s.strip(' ,') for s in q), re.sub(r'\s*,?\s*["„“”][^"„“”]*["„“”]\s*,?\s*', ' ', n).strip(' ,') or n
        elif r == 0:
            l = min(linnad, key=lambda l: (l[1] - x) ** 2 + (l[2] - y) ** 2)
            if (l[1] - x) ** 2 + (l[2] - y) ** 2 < 400 ** 2:
                nimi = l[0]
        if not nimi and w and w.w:
            nimi = re.sub(r'\s*\([^)]*\)$', '', w.n)
        nimi = nimi[:1].upper() + nimi[1:]
        liik = liik[:1].upper() + liik[1:]
        K.append([x, y, r, nimi or liik, kus(x, y), lisa(w, l=liik if nimi and nimi.lower() != liik.lower() else '', m=int(p['vid'].split('_')[0]))])
    kirjuta('muistne', R, K)


def vrakid():
    R = ['Allveelaevad', 'Sõjalaevad', 'Kauba- ja muud laevad', 'Purjelaevad', 'Nimeta vrakid']
    SOBIB = [(0, r'allveel'), (1, r'hävitaj|ristlej|miini|torpeedo|suurtük|valvel|vahil|liinil|soomus|fregat|transpordil'), (3, r'purjel|brigan|kuunar|galiot|kraier|prik|kaljas|nargen|viljo'), (2, r'auru?[il]|kaubal|tanker|jää|jaht|hüdro|pääste|mootor'), (4, r'')]
    K = []
    for f in MAL:
        n = re.sub(r'\s+', ' ', f['properties']['nimi']).strip()
        if not re.search(r'vrak|laevavarakk', n, re.I):
            continue
        r = next(i for i, m in SOBIB if re.search(m, n, re.I))
        x, y = keskkoht(f)
        n = n.replace('Laevavarakk', 'Laevavrakk').replace('S_345', 'S-345')
        m = re.match(r'(.*?(?:laeva|ristleja|hävitaja|paadi|traaleri|auriku|murdja|kuunari|brigantiini|galioti|kraieri|priki|kaljase|tankeri|veeskja|fregati)) (?!vrakk)(.+?) vrakk', n, re.I) or re.match(r'(Laevavrak)k,? nn (.+?) vrak', n) or re.match(r'(Laevavrak)k,? nn (.+)', n)
        w = REG.get(f['properties']['vid'])
        om = m[1] if m else ''
        nim = {'veeskja': 'veeskja', 'paadi': 'paat', 'auriku': 'aurik', 'traaleri': 'traaler', 'kuunari': 'kuunar', 'brigantiini': 'brigantiin', 'galioti': 'galiot', 'kraieri': 'kraier', 'priki': 'prikk', 'kaljase': 'kaljas', 'tankeri': 'tanker', 'fregati': 'fregatt', 'laeva': 'laev', 'Laevavrak': 'Laevavrakk'}
        for a, b in nim.items():
            om = re.sub(a + '$', b, om, flags=re.I)
        nimi = m[2].strip('" ') if m else re.sub(r'^Purjelaeva vrakk$', 'Purjelaev', n)
        if re.search(r'nn (Nargen|Viljo) vrakk', n):
            nimi, om = re.search(r'nn (\w+)', n)[1], 'Purjelaev'
        if re.match(r'nr \d', nimi):
            nimi = f'{om} {nimi}'
        K.append([x, y, r, nimi[:1].upper() + nimi[1:], kus(x, y), lisa(w, l=om[:1].upper() + om[1:], m=int(f['properties']['vid'].split('_')[0]))])
    kirjuta('vrakid', R, K)


def vabadussoda():
    R = ['Lahingupaigad', 'Mälestusmärgid', 'Hauad ja kalmistud']
    K = []
    for f in MAL:
        n = re.sub(r'\s+', ' ', f['properties']['nimi'] or '').strip()
        if not re.search(r'vabadussõ|vabadusrist', n, re.I):
            continue
        w = REG.get(f['properties']['vid'])
        x, y = keskkoht(f)
        k = kus(x, y)
        nimi = re.sub(r'\s*\([^)]*\)$', '', w.n) if w else ''
        r = 0 if re.search(r'lahing|dessan', n + nimi, re.I) and nimi != 'Orava Vabadussõja mälestussammas' else 2 if re.search(r'matmis|haud|kalmistu', n, re.I) else 1
        if not nimi or re.fullmatch(r'Vabadussõja mälestus(sammas|märk)', nimi):
            nimi = n if not re.fullmatch(r'Vabadussõja mälest[a-z]*(sammas|märk).*', n) else re.sub(r'( linn| küla| alevik| alev)?$', '', k) + '|' + 'Vabadussõja mälestussammas'
        nimi = nimi.replace('|', ' ')
        K.append([x, y, r, nimi[:1].upper() + nimi[1:], k, lisa(w, l=n if n != nimi and not re.search(r'mälest\w*(sammas|märk)$', n) else '', m=int(f['properties']['vid'].split('_')[0]))])
    kirjuta('vabadussoda', R, K)


def moisad():
    import math
    R = ['Peahoone on alles', 'Peahoonest on järel ase', 'Mõisa koht']
    RY = {'mõisa peahoone': 0, 'mõisa peahoone ase': 1, 'mõisa asukoht': 2}
    xy = lambda lon, lat: ((lon - 24) * 111320 * math.cos(math.radians(lat)), lat * 111320)   # ainult kauguse võrdlemiseks
    KAN = collections.defaultdict(list)
    for w in WK.values():
        m = re.match(r'(.+?) (?:mõis|kirikumõis|rüütlimõis|karjamõis|poolmõis|kroonumõis|loss|mõisa peahoone|mõisahoone|mõisahäärber)\b', w.n)
        if m and w.c and (w.w or w.p):
            KAN[m[1].lower()].append(w)
    from math import hypot
    K = []
    for r in KULT:
        if r['alamgrupp'] != 'mõis':
            continue
        x, y = round(float(r['x'])), round(float(r['y']))
        lon, lat = ll(x, y)
        a = xy(lon, lat)
        base = re.sub(r' (\w*mõis)$', '', r['nimi']).lower()
        L = sorted(((hypot(*(p - q for p, q in zip(a, xy(*w.c)))), not w.w, w.n, w) for w in KAN.get(base, [])), key=lambda t: (t[1], t[0]))
        L = [t for t in L if t[0] < 2500]
        art = next((t[3] for t in L if t[3].w and re.search('mõis|loss', t[3].w)), None)
        pilt = next((t[3].p for t in sorted(L, key=lambda t: ('peahoone' not in t[2], t[0])) if t[3].p), '')
        d = {'s': ', '.join(s.strip() for s in r['alias'].split(';') if s.strip()), 'k': r['markus'].replace(' kihelkond', '')}
        if art:
            d['w'] = art.w
        if pilt:
            d['p'] = pilt
        K.append([x, y, RY[r['tyypnimi']], r['nimi'], kus(x, y), {a: b for a, b in d.items() if b}])
    kirjuta('moisad', R, K)


def ll(x, y):
    """L-EST97 → pikkus- ja laiuskraad (sama valem mis yhis/kaart.js)."""
    import math
    a, f, e0 = 6378137, 1 / 298.257222101, None
    e = math.sqrt(2 * f - f * f)
    d = math.radians
    m = lambda b: math.cos(b) / math.sqrt(1 - (e * math.sin(b)) ** 2)
    t = lambda b: math.tan(math.pi / 4 - b / 2) / ((1 - e * math.sin(b)) / (1 + e * math.sin(b))) ** (e / 2)
    b1, b2, b0 = d(59 + 1 / 3), d(58), d(57.517553930555556)
    n = (math.log(m(b1)) - math.log(m(b2))) / (math.log(t(b1)) - math.log(t(b2)))
    F = m(b1) / (n * t(b1) ** n)
    r0 = a * F * t(b0) ** n
    dx, dy = x - 500000, r0 - (y - 6375000)
    r = math.hypot(dx, dy)
    T = (r / (a * F)) ** (1 / n)
    b = math.pi / 2 - 2 * math.atan(T)
    for _ in range(6):
        b = math.pi / 2 - 2 * math.atan(T * ((1 - e * math.sin(b)) / (1 + e * math.sin(b))) ** (e / 2))
    return math.degrees(math.atan2(dx, dy) / n) + 24, math.degrees(b)


def xy(lon, lat):
    """Pikkus- ja laiuskraad → L-EST97, täpsus alla 1 m (Newtoni samm valemile ll)."""
    import math
    x, y = 500000 + (lon - 24) * 111320 * math.cos(math.radians(lat)), 6375000 + (lat - 57.51755) * 111400
    for _ in range(5):
        a, b = ll(x, y)
        x += (lon - a) * 111320 * math.cos(math.radians(lat))
        y += (lat - b) * 111400
    return round(x), round(y)


# Praegune torn ja esimene tuletorn samas kohas: aastad on loetud Vikipeedia artiklitest; mida seal ei ole, jääb tühjaks
TORNID = {'Kõpu tuletorn': (1531, 0), 'Keri tuletorn': (1858, 1719), 'Vormsi tuletorn': (1864, 0), 'Norrby ülemine tuletorn': (1935, 0), 'Norrby alumine tuletorn': (1935, 0), 'Naissaare tuletorn': (1960, 1788), 'Tahkuna tuletorn': (1875, 0),
    'Kihnu tuletorn': (1865, 0), 'Sõrve tuletorn': (1960, 1646), 'Suurupi ülemine tuletorn': (1760, 0), 'Vilsandi tuletorn': (1809, 0), 'Mehikoorma tuletorn': (1938, 0), 'Loode tuletorn': (1955, 0), 'Abruka tuletorn': (1931, 1897), 'Narva-Jõesuu tuletorn': (1957, 1808),
    'Ruhnu tuletorn': (1877, 1646), 'Ristna tuletorn': (1874, 0), 'Osmussaare tuletorn': (1954, 1765), 'Pakri tuletorn': (1889, 1724), 'Anseküla tuletorn': (1953, 0), 'Virtsu tuletorn': (2026, 1866), 'Juminda tuletorn': (1937, 0), 'Mohni tuletorn': (1871, 1806), 'Ninaküla tuletorn': (1938, 0),
    'Sõru ülemine tuletorn': (1934, 0), 'Sõru alumine tuletorn': (1934, 0), 'Sõmeri tuletorn': (1954, 0), 'Paralepa alumine tuletorn': (1934, 0), 'Paralepa ülemine tuletorn': (1934, 0), 'Hiiessaare alumine tuletorn': (1953, 1876), 'Laidunina tuletorn': (1907, 0), 'Manilaiu tuletorn': (1933, 0),
    'Tallinna alumine tuletorn': (1806, 0), 'Tallinna ülemine tuletorn': (1896, 1835), 'Viimsi ülemine tuletorn': (1939, 1914), 'Sorgu tuletorn': (1904, 0), 'Käsmu tuletorn': (1892, 0), 'Pakri vana tuletorn': (1760, 1724), 'Vaindloo tuletorn': (1871, 0), 'Suurupi alumine tuletorn': (1859, 0),
    'Paslepa ülemine tuletorn': (1935, 0), 'Paslepa alumine tuletorn': (1935, 0), 'Rukkirahu tuletorn': (1940, 0), 'Prangli loode tuletorn': (1960, 0), 'Emmaste alumine tuletorn': (1935, 0), 'Letipea tuletorn': (1951, 0), 'Kaavi tuletorn': (1954, 0), 'Harilaiu tuletorn': (1940, 0), 'Ihasalu päevamärk': (1938, 0),
    'Pöörilaiu tuletorn': (1939, 0), 'Sääretüki tuletorn': (1954, 0), 'Kiipsaare tuletorn': (1933, 0), 'Viirelaiu tuletorn': (1881, 1857), 'Kübassaare tuletorn': (1924, 1915), 'Vergi tuletorn': (1936, 1924), 'Rannapungerja tuletorn': (1934, 1923)}
# Torni kõrgus ja tule kõrgus merepinnast (m): Transpordiameti navigatsioonimärkide andmekogu, 30.12.2026. Teistel tornidel on kõrgus Wikidatast
TORNIKORGUS = {'Kõpu tuletorn': (37.7, 103.6), 'Suurupi ülemine tuletorn': (23.2, 65.4), 'Keri tuletorn': (30.6, 32.2), 'Kihnu tuletorn': (28.3, 30.2), 'Mohni tuletorn': (26.6, 33.5),
    'Pakri tuletorn': (52.2, 73.9), 'Ristna tuletorn': (27.2, 35.9), 'Ruhnu tuletorn': (38.34, 64.7), 'Suurupi alumine tuletorn': (15.9, 20.0), 'Tahkuna tuletorn': (45.2, 46.6),
    'Tallinna alumine tuletorn': (18.0, 49.3), 'Tallinna ülemine tuletorn': (40.3, 81.1), 'Vaindloo tuletorn': (17.8, 21.3), 'Viirelaiu tuletorn': (13.8, 15.5), 'Vilsandi tuletorn': (38.7, 42.3),
    'Abruka tuletorn': (34.5, 37.3), 'Emmaste alumine tuletorn': (11.1, 10.5), 'Juminda tuletorn': (29.2, 36.7), 'Kübassaare tuletorn': (17.9, 20.4), 'Manilaiu tuletorn': (8.1, 9.1),
    'Mehikoorma tuletorn': (13.0, 14.3), 'Ninaküla tuletorn': (11.2, 14.6), 'Norrby alumine tuletorn': (21.6, 19.2), 'Norrby ülemine tuletorn': (31.5, 35.9), 'Paralepa alumine tuletorn': (15.9, 15.7),
    'Paralepa ülemine tuletorn': (34.2, 35.4), 'Paslepa alumine tuletorn': (9.9, 4.8), 'Paslepa ülemine tuletorn': (14.6, 15.5), 'Pöörilaiu tuletorn': (13.4, 14.8), 'Sorgu tuletorn': (18.2, 20.1),
    'Sõru alumine tuletorn': (11.1, 12.4), 'Sõru ülemine tuletorn': (16.8, 19.4), 'Vergi tuletorn': (9.7, 11.1), 'Viimsi ülemine tuletorn': (13.4, 66.6), 'Anseküla tuletorn': (27.5, 42.3),
    'Harilaiu tuletorn': (16.2, 18.3), 'Hiiessaare alumine tuletorn': (17.0, 18.8), 'Kaavi tuletorn': (16.0, 22.7), 'Letipea tuletorn': (14.8, 19.0), 'Loode tuletorn': (15.7, 22.5),
    'Naissaare tuletorn': (45.0, 47.8), 'Narva-Jõesuu tuletorn': (30.3, 36.0), 'Osmussaare tuletorn': (35.5, 39.5), 'Prangli loode tuletorn': (13.0, 16.1), 'Rukkirahu tuletorn': (17.4, 17.6),
    'Sääretüki tuletorn': (15.5, 19.7), 'Sõmeri tuletorn': (21.0, 23.8), 'Sõrve tuletorn': (53.0, 52.5), 'Karbimadala tuletorn': (14.9, 16.8), 'Rannapungerja tuletorn': (8.9, 17.9),
    'Tallinna madala tuletorn': (31.4, 30.1), 'Vahemadala tuletorn': (13.4, 15.2)}


def tuletornid():
    R = ['Enne 1800', '1800–1899', '1900–1939', 'Alates 1940', 'Aasta teadmata']
    r = json.load(open(os.path.join(MALU, 'torn.json')))['results']['bindings']   # Wikidata: Eesti tuletornid, kõrgused, pildid
    K, oli = [], set()
    for t in r:
        n = t['iLabel']['value']
        if n in oli or n == 'Kunda tuletorn':      # Kunda torn hävis 1999. aastal tulekahjus
            continue
        oli.add(n)
        g = lambda k: t.get(k, {}).get('value')
        a, e = TORNID.get(n, (0, 0))
        x, y = xy(*map(float, re.findall(r'[-\d.]+', g('c'))))
        d = {'a': a, 'e': e, 'q': n == 'Anseküla tuletorn', 'h': float(g('korgus') or 0), 'v': float(g('tuli') or 0), 'w': lopp(g('et'), '/wiki/') if g('et') else '', 'p': lopp(g('pilt'), 'FilePath/') if g('pilt') else ''}
        if n in TORNIKORGUS: d['h'], d['v'] = TORNIKORGUS[n]
        if n == 'Virtsu tuletorn': d.update(h=0, v=0, p='')   # vana torn varises 2026; kõrgus ja pilt olid vana torni omad
        K.append([x, y, 4 if not a else 0 if a < 1800 else 1 if a < 1900 else 2 if a < 1940 else 3, n, kus(x, y), {k: v for k, v in d.items() if v}])
    kirjuta('tuletornid', R, K)


def varinad():
    """Helsingi Ülikooli seismoloogia instituudi kataloogid: „Scandia" (uuem) ja „FENCAT". Mis on ainult vanemas, on märgitud kahtlaseks (u)."""
    R = ['Inimesed tundsid', 'Mõõtsid ainult seadmed', 'Meteoriidi jälg']
    KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember']
    read = {}
    for f, url in (('scandia.html', 'Scandia_updated.html'), ('fencat.html', 'FENCAT.html')):
        s = re.sub(r'<[^>]+>', '', lae(f, 'http://www.seismo.helsinki.fi/bulletin/list/catalog/' + url).read())
        for l in s.split('\n'):
            m = re.match(r'.{4}(\d{4})(\d\d)(\d\d).(?:(\d\d)(\d\d)?)?[\d.]*\s+(5\d\.\d+)\s+(2\d\.\d+)(.{0,11}?)(?:m|F| )(\d\.\d)', l)
            if not m or not (57.5 <= float(m[6]) <= 59.75 and 21.5 <= float(m[7]) <= 28.3):
                continue
            a, k, p = m[1], int(m[2]), int(m[3])
            v = re.match(r'(VII|VI|IV|V|III|II|I)', l[66:70])
            u = re.search(r'\s(\d{2,3})[UV]', l[70:90])
            vota = f'{a}{k:02}{p:02}' + (m[4] or '') + (m[5] or '')
            if f == 'fencat.html' and any(q[:8] == vota[:8] for q in read):
                continue
            if vota in read and float(m[9]) <= read[vota][1]:
                continue
            read[vota] = ((float(m[6]), float(m[7])), float(m[9]), f'{p}. {KUUD[k - 1]} {a}', {'t': f'{m[4]}:{m[5]}' if m[5] else '', 'i': v[1] if v else '', 'r': int(u[1]) if u else 0, 'f': 'FELT' in l, 'u': f == 'fencat.html', 'a': int(a)})
    K = []
    for (lat, lon), M, n, d in read.values():
        x, y = xy(lon, lat)
        tuntud = d['i'] or d.pop('f')
        d.pop('f', None)
        K.append([x, y, 0 if tuntud else 1, n, kus(x, y), {'M': M, **{k: v for k, v in d.items() if v}}])
    # läbimõõt meetrites; Kaali, Ilumetsa, Tsõõrikmäe, Kärdla ja Neugrund
    for n, lon, lat, lm, w in (('Kaali kraater', 22.66944, 58.37278, 110, 'Kaali kraater'), ('Kärdla kraater', 22.76667, 58.96667, 4000, 'Kärdla kraater'), ('Neugrundi kraater', 23.51667, 59.33333, 9000, 'Neugrundi kraater'), ('Ilumetsa Põrguhaud', 27.40270, 57.95990, 80, 'Ilumetsa kraatrid'), ('Tsõõrikmäe kraater', 27.46415, 58.08056, 40, 'Tsõõrikmäe meteoriidikraater')):
        x, y = xy(lon, lat)
        K.append([x, y, 2, n, kus(x, y), {'d': lm, 'w': w}])
    kirjuta('varinad', R, K)


# Suletud liinid jaamade järjekorras; joon ise tuleb OpenStreetMapist
LIINID = [('Rapla–Virtsu', ['Rapla', 'Raikküla', 'Koikse', 'Pühatu', 'Märjamaa', 'Vigala', 'Rumba', 'Rootsi', 'Kirbla', 'Lihula', 'Tuudi', 'Karuse', 'Virtsu']),
    ('Türi–Paide–Tamsalu', ['Türi', 'Paide', 'Vodja', 'Esna', 'Järva-Jaani', 'Vajangu', 'Tamsalu']), ('Sonda–Mustvee', ['Sonda', 'Sirtsi', 'Tudu', 'Suigu', 'Avinurme', 'Piilsi', 'Mustvee']), ('Sonda–Aseri', ['Sonda', (26.8595, 59.4497)]),
    ('Riisselja–Orajõe', ['Riisselja', 'Ristiküla', 'Timmkanali', 'Laiksaare', 'Massiaru', 'Orajõe', 'Ikla']), ('Viluvere–Vändra', ['Viluvere', 'Luuri', 'Selja', 'Vändra']), ('Pärnu–Mõisaküla', ['Papiniidu', 'Surju', 'Riisselja', 'Kilingi-Nõmme', 'Mõisaküla']),
    ('Mõisaküla–Viljandi', ['Mõisaküla', 'Laatre', 'Abja', 'Halliste', 'Kaarli', 'Loodi', 'Sinialliku', 'Viljandi']), ('Valga–Mõniste', ['Valga', 'Kaagjärve', 'Koikküla', 'Laanemetsa', 'Taheva', 'Mõniste', (26.62963, 57.53987)]),
    ('Turba–Haapsalu–Rohuküla', ['Turba', 'Risti', 'Palivere', 'Taebla', 'Haapsalu', 'Rohuküla']), ('Liiva–Vääna', ['Liiva', 'Nõmme-Väike', 'Nõmme-Kindluse', 'Sõrve', 'Vääna']), ('Lelle–Pärnu', ['Lelle', 'Eidapere', 'Viluvere', 'Tootsi', 'Tori', 'Papiniidu', 'Pärnu'])]
# Nõmme–Vääna lõiku OpenStreetMapis ei ole: joon on võetud 1930. aastate Eesti topokaardilt 1:50 000 (Maa- ja Ruumiamet, ew_50T), L-EST97
VAANA = [
    (523355, 6584284), (523434, 6584316), (523592, 6584400), (523789, 6584487), (523908, 6584532), (524039, 6584553), (524158, 6584584), (524316, 6584663), (524500, 6584763),
    (524684, 6584855), (524789, 6584934), (524855, 6585026), (524908, 6585158), (524974, 6585329), (525039, 6585474), (525105, 6585618), (525171, 6585671), (525263, 6585716),
    (525421, 6585789), (525605, 6585874), (525737, 6585916), (525829, 6585903), (525961, 6585863), (526066, 6585837), (526197, 6585850), (526316, 6585863), (526447, 6585874),
    (526513, 6585821), (526579, 6585742), (526645, 6585718), (526750, 6585737), (526855, 6585768), (526908, 6585816), (526921, 6585895), (526882, 6585974), (526803, 6586053),
    (526724, 6586132), (526697, 6586237), (526697, 6586342), (526671, 6586474), (526618, 6586592), (526618, 6586711), (526639, 6586842), (526663, 6586942), (526789, 6586987),
    (527105, 6587079), (527368, 6587163), (527500, 6587220), (527626, 6587226), (527737, 6587211), (527911, 6587141), (528479, 6586869), (528763, 6586731), (529268, 6586475),
    (529774, 6586222), (530184, 6586026), (530658, 6585789), (531068, 6585575), (531258, 6585489), (531605, 6585322), (531984, 6585133), (532363, 6584937), (532679, 6584773),
    (532868, 6584684), (533074, 6584589), (533416, 6584433), (533826, 6584231), (534142, 6584063), (534395, 6583937), (534837, 6583725), (535279, 6583517), (535689, 6583321),
    (535942, 6583188), (536132, 6583084), (536289, 6583043)]
KAIVAD = {'Rapla', 'Türi', 'Tamsalu', 'Sonda', 'Viljandi', 'Valga', 'Turba', 'Liiva', 'Lelle'}


def liida(G, a, b, vahe=2500):
    """Jupid üheks teeks: lühim tee punktist a punkti b mööda päris jooni; vahe jääb eraldi. Tagastab [(päris joon?, [punktid])]."""
    import heapq
    import numpy as np
    from shapely.ops import unary_union
    N, S, u = {}, collections.defaultdict(dict), unary_union(G)
    for g in getattr(u, 'geoms', [u]):
        g = g.segmentize(60)
        k = [N.setdefault((round(x), round(y)), len(N)) for x, y in g.coords]
        for m, n in zip(k, k[1:]):
            if m != n:
                S[m][n] = S[n][m] = (0, 1)
    P = np.array(list(N))
    for m in S:
        for n in S[m]:
            S[m][n] = (float(np.hypot(*(P[m] - P[n]))), 1)
    Q = [Point(q) for q in P]
    T = STRtree(Q)
    for m in [m for m in S if len(S[m]) == 1]:   # lahtised otsad: siit võib üle vahe minna
        for n in map(int, T.query(Q[m], 'dwithin', vahe)):
            d = float(np.hypot(*(P[m] - P[n])))
            if n != m and n not in S[m] and (len(S[n]) == 1 or d < 400):
                S[m][n] = S[n][m] = (d * 4 + 60, 0)
    A, B = (int(T.nearest(Point(q))) for q in (a, b))
    D, E, H = {A: 0}, {}, [(0, A)]
    while H:
        d, m = heapq.heappop(H)
        if m == B:
            break
        if d > D[m]:
            continue
        for n, (w, _) in S[m].items():
            if d + w < D.get(n, 1e12):
                D[n], E[n] = d + w, m
                heapq.heappush(H, (d + w, n))
    tee = [B]
    while tee[-1] in E:
        tee.append(E[tee[-1]])
    R = []
    for m, n in zip(tee, tee[1:]):
        paris = S[m][n][1] or float(np.hypot(*(P[m] - P[n]))) < 120   # sild või ülesõit
        if not R or R[-1][0] != bool(paris):
            R.append((bool(paris), [tuple(P[m])]))
        R[-1][1].append(tuple(P[n]))
    return R, tee[-1] == A


def pakijoon(q, tapsus=5):
    from shapely.geometry import LineString
    q = [(round(x), round(y)) for x, y in LineString(q).simplify(tapsus).coords]
    a = list(q[0])
    for u, v in zip(q, q[1:]):
        a += [v[0] - u[0], v[1] - u[1]]
    return [int(v) for v in a]


def tykid(g):
    return [x for x in getattr(g, 'geoms', [g]) if x.geom_type == 'LineString' and x.length > 1]


def suured(U, vahemalt, vahe):
    """Jätab alles jooned, mis koos naabritega (kuni vahe m kaugusel) on vähemalt nii pikad."""
    from shapely.ops import linemerge, unary_union
    if not U:
        return []
    U = unary_union(U)
    U = tykid(U if U.geom_type == 'LineString' else linemerge(U))
    ryhm, tree, pikkus = {}, STRtree(U), collections.Counter()
    for i in range(len(U)):
        if i not in ryhm:
            ryhm[i], ootel = i, [i]
            while ootel:
                for k in tree.query(U[ootel.pop()].buffer(vahe), 'intersects'):
                    if k not in ryhm:
                        ryhm[k] = i
                        ootel.append(k)
        pikkus[ryhm[i]] += U[i].length
    return [g for i, g in enumerate(U) if pikkus[ryhm[i]] >= vahemalt]


def hargnemata(U, laius):
    """Kõrvuti rööbastest jääb alles üks: pikemad enne, lühemast see osa, mis neist eemal on."""
    from shapely.ops import unary_union
    R, B = [], []
    for g in sorted(U, key=lambda g: -g.length):
        lahi = [b for b in B if b.intersects(g)]
        for x in tykid(g.difference(unary_union(lahi)) if lahi else g):
            if x.length > 2.5 * laius:
                R.append(x)
        B.append(g.buffer(laius))
    return R


# Pärandkaardil on raudteeks nimetatud ka muud asjad: hekk, allee, tee, mis meenutas raudteed, või plaan, mis jäi ehitamata
EI_OLE_RAUDTEE = r'hekk|allee|Kalevipoja|külatänav|veetrass|pumbamaja|Ronivere|Põrgu|Lõunalaagri tee'


# Tõstamaa lähedal on pärandkaardi joon ligi 700 m õigest kohast eemal: seal kehtib vana topokaart
PK_NIHKES = (493260, 6475150, 495900, 6476600)


def yhenda(R, muud, kaugus=175):
    """Kattuvate osade väljalõikamine jätab ristumiskohta tühiku: pikenda joone ots lähima raudteeni."""
    from shapely import STRtree
    from shapely.geometry import LineString
    G = [g for g, _, _ in R] + [x for m in muud for x in tykid(m)]
    puu, V = STRtree(G), []
    for i, (g, k, a) in enumerate(R):
        C = list(g.coords)
        for ots in (0, -1):
            p = Point(C[ots])
            e = g.interpolate(min(40, g.length / 2) if ots == 0 else max(g.length - 40, g.length / 2))
            sx, sy = p.x - e.x, p.y - e.y   # joone suund otsa juures: kõrvalrööpaga risti ei ühendata
            L = []
            for j in puu.query(p.buffer(kaugus)):
                d = p.distance(G[j])
                if j != i and d < kaugus:
                    q = G[j].interpolate(G[j].project(p))
                    L.append((d, d <= 1 or (q.x - p.x) * sx + (q.y - p.y) * sy > .3 * d * math.hypot(sx, sy), (q.x, q.y)))
            if L and min(L)[0] > 1:
                q = min((d, q) for d, sobib, q in L if sobib)[1] if any(x[1] for x in L) else None
                if q:
                    C = [q] + C if ots == 0 else C + [q]
        V.append((LineString(C), k, a))
    return V


def muud_raudteed(J, osm, pohi, teed):
    """Nimeta harud neljast allikast; varasem allikas jääb peale. k: pärandkaardi objekti koht, kui joonel on oma lugu."""
    from shapely.geometry import LineString
    from shapely.ops import linemerge, unary_union
    import parand
    parnu = Point(J['Pärnu'][0]).buffer(12000)
    osm = osm + [g for g in pohi if g.within(parnu)]
    tana = unary_union([g for g in pohi if not g.within(parnu)])
    R, LUGU = [], []   # (joon, koht või 0, kas täpne)

    def lisa(U, lai, vahemalt, vahe, k=0, tapne=True, jupp=250):
        kate = unary_union([teed.buffer(max(lai, 150)), tana.buffer(90)] + [g.buffer(lai) for g, _, _ in R])
        U = [x for g in U for x in tykid(g.difference(kate))]
        for g in suured(U, vahemalt, vahe):
            if g.length >= min(jupp, vahemalt):
                R.append((g, k, tapne))
    # 1. OpenStreetMap
    lisa(osm, 60, 800, 350)
    # 2. pärandkultuuri kaardi jooned; kui tippe on hõredalt, on koht ligikaudne
    for f in sorted(json.load(open(os.path.join(MALU, 'pk_raud.json')))['features'], key=lambda f: -len((f['geometry'] or {'coordinates': []})['coordinates'])):
        g, p = f['geometry'], f['properties']
        if not g or g['type'] != 'LineString' or re.search(EI_OLE_RAUDTEE, p['nimi']) or p['nimi'] == 'Raudtee' or 'Kavandatava' in (p['parimused'] or ''):
            continue
        q = LineString([c[:2] for c in g['coordinates']])
        koht = tuple(map(round, parand.keskkoht(g)))
        LUGU.append((q.buffer(110), koht))
        lisa(tykid(q.difference(box(*PK_NIHKES))), 110, 300, 400, koht, len(g['coordinates']) < 3 and q.length < 3500 or q.length / len(g['coordinates']) < 1200)
    # 3. Maa- ja Ruumiameti ETAK: rööpad, mis on viimase paarikümne aasta jooksul üles võetud
    lisa([shape(g) for g in json.load(open(os.path.join(MALU, 'etak_kadunud.json')))], 60, 1200, 60)
    # 4. vanadelt topokaartidelt üles joonistatud (raudteed_kaardilt.json)
    vanad = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raudteed_kaardilt.json'), encoding='utf-8'))
    for lig in (False, True):
        U, P = [], []   # samas kohas kaks korda joonistatud lõigust jääb esimene
        J4 = unary_union([LineString(r['j']) for r in vanad if bool(r.get('lig')) == lig])
        for g in sorted((x.simplify(12) for x in tykid(J4 if J4.geom_type == 'LineString' else linemerge(J4))), key=lambda g: -g.length):
            o = [b for b in P if b.intersects(g)]
            if not o or g.difference(unary_union(o)).length > .4 * g.length:
                U.append(g)
                P.append(g.buffer(35))
        lisa(U, 110, 300, 400, 0, not lig, 30)
    # Jupp, mis jookseb mööda pärandkaardi joont, saab sama loo külge
    def oma(g):
        n = [(g.intersection(b).length, k) for b, k in LUGU if b.intersects(g)]
        d, k = max(n, default=(0, 0), key=lambda x: x[0])
        return k if d > .6 * g.length else 0
    R = yhenda(R, [teed, tana])
    M = [(g, k or oma(g), a) for g, k, a in R]
    # Terve võrgu pikkus (km) iga joone juures: kaugelt vaates on näha ainult pikemad võrgud
    G, vork = [g for g, _, _ in M], [-1] * len(M)
    puu, pikkus = STRtree(G), {}
    for i in range(len(G)):
        if vork[i] < 0:
            vork[i], ootel, pikkus[i] = i, [i], 0
            while ootel:
                j = ootel.pop()
                pikkus[i] += G[j].length / 1000
                for q in puu.query(G[j], 'dwithin', 30):
                    if vork[q] < 0:
                        vork[q] = i
                        ootel.append(q)
    P = [round(pikkus[v], 1) for v in vork]
    return {'n': '', 'km': round(sum(g.length for g, _, _ in M) / 1000), 'j': [pakijoon(g.coords) for g, _, a in M if a], 'k': [k for _, k, a in M if a], 'v': [pakijoon(g.coords) for g, _, a in M if not a], 'w': [k for _, k, a in M if not a], 'p': [p for p, (_, _, a) in zip(P, M) if a], 'q': [p for p, (_, _, a) in zip(P, M) if not a]}


def raudteejooned(J):
    """jooned.json: liinid ühe joonena [{n, km, j: päris jooned, v: vahed}], viimane ilma nimeta (muud), ja t: raudteed, kus rong sõidab ka praegu."""
    from shapely.geometry import LineString
    from shapely.ops import linemerge, unary_union
    T = [LineString([J[s][0] if isinstance(s, str) else xy(*s) for s in S]) for _, S in LIINID]
    G, muu, soidab = [[] for _ in LIINID], [], []
    for f in json.load(open(os.path.join(MALU, 'rdt_overpass.kumi.systems.json')))['elements']:   # OSM: railway = abandoned, razed, disused, narrow_gauge
        t = f['tags']
        if t.get('service') in ('yard', 'siding', 'crossover'):
            continue
        g = LineString([xy(p['lon'], p['lat']) for p in f['geometry']])
        L = [i for i, l in enumerate(T) if l.distance(g.interpolate(.5, normalized=True)) < 3200] if not t.get('service') else []
        for i in L:
            G[i].append(g)
        if t['railway'] == 'narrow_gauge':   # Lavassaare ja Naissaare muuseumiraudtee sõidab
            soidab.append(g)
            continue
        muu.append(g)
    # Maa- ja Ruumiameti ETAK: Lelle–Pärnu rööpad ja tänased raudteed
    E = [(shape(f['geometry']), f['properties']) for f in json.load(open(os.path.join(MALU, 'etakn.json')))['features'] if f['geometry']]
    pohi = [g for g, p in E if p['tahtsus_tekst'] == 'Põhitee' and p['tyyp_tekst'] == 'Laiarööpmeline']
    G[next(i for i, l in enumerate(LIINID) if l[0] == 'Liiva–Vääna')].append(LineString(VAANA))
    lp = next(i for i, l in enumerate(LIINID) if l[0] == 'Lelle–Pärnu')
    G[lp] += [g for g in pohi if T[lp].distance(g) < 6000]
    V, teed = [], []
    for (n, _), g, t in zip(LIINID, G, T):
        R, kas = liida(g, t.coords[0], t.coords[-1])
        teed += [LineString(q) for _, q in R]
        V.append({'n': n, 'km': round(sum(LineString(q).length for _, q in R) / 1000), 'j': [pakijoon(q) for a, q in R if a], 'v': [pakijoon(q) for a, q in R if not a]})
        print(n, V[-1]['km'], 'km, päris juppe', len(V[-1]['j']), 'vahed km', [round(LineString(q).length / 1000, 1) for a, q in R if not a], '' if kas else 'EI OLE ÜHES TÜKIS')
    V.append(muud_raudteed(J, muu, pohi + soidab, unary_union(teed)))
    # Tänased rööpad: põhiteed ja pikemad harud (sadam, tehas, kaevandus)
    parnu = Point(J['Pärnu'][0]).buffer(12000)   # Pärnus rong enam ei sõida
    kinni, pohi = unary_union(teed).buffer(120), unary_union([g for g in pohi if not g.within(parnu)])
    harud = unary_union([g for g, p in E if p['tahtsus_tekst'] != 'Põhitee' and p['tyyp_tekst'] == 'Laiarööpmeline' and not g.within(parnu)]).difference(pohi.buffer(90))
    P = [g for g in tykid(linemerge(pohi.difference(kinni))) if g.length > 400]
    H = hargnemata(suured(tykid(harud.difference(kinni)), 2500, 40), 40)
    alles = [g for g in hargnemata(H, 110) if g.length > 500]
    P += alles
    kate = unary_union(P).buffer(60)
    for g in sorted(H, key=lambda g: g.length):   # lühike vahejupp jääb, kui mõlemad otsad ulatuvad pikema jooneni, aga ise ei jookse selle kõrval
        x = max(tykid(g.difference(kate)), key=lambda x: x.length, default=None)
        if x is not None and 40 < x.length < 900 and all(Point(c).distance(kate) < 80 for c in (x.coords[0], x.coords[-1])) and Point(x.coords[0]).distance(Point(x.coords[-1])) > .7 * x.length:
            P.append(x)
            kate = kate.union(x.buffer(60))
    P += [g for g in soidab if g.length > 100]
    P = [g for g, _, _ in yhenda([(g, 0, 0) for g in P], teed)]
    t = [pakijoon(g.coords, 15) for g in P]
    print('muu', V[-1]['km'], len(V[-1]['j']), 'täna', len(t), round(sum(g.length for g in P) / 1000), 'km')
    json.dump({'l': V, 't': t}, open(os.path.join(SIIA, 'raudteed', 'jooned.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return V


def jaamad_liinile(K, V):
    """Pärandkaardi jaam, mis on liini ääres, saab liini külge ka siis, kui teda jaamade loendis ei ole."""
    for i, l in enumerate(V[:-1]):
        P = []
        for a in l['j'] + l['v']:
            q = [(a[0], a[1])]
            for k in range(2, len(a), 2):
                q.append((q[-1][0] + a[k], q[-1][1] + a[k + 1]))
            P.append(shape({'type': 'LineString', 'coordinates': q}))
        for r in K:
            if r[2] == 0 and i not in r[5].get('L', []) and min(p.distance(Point(r[0], r[1])) for p in P) < 250:
                r[5].setdefault('L', []).append(i)


def raudteed():
    r = json.load(open(os.path.join(MALU, 'jaam.json')))['results']['bindings']   # Wikidata: raudteejaamad
    J = {}
    for t in r:
        if t.get('c'):
            J[re.sub(r' (raudteejaam|raudteepeatus)$', '', t['iLabel']['value'])] = (xy(*map(float, re.findall(r'[-\d.]+', t['c']['value']))), t['i']['value'])
    V = raudteejooned(J)
    # Kohad: suletud liinide jaamad (Wikidata) ja raudtee pärand lugudega (parand.py puhastatud failist, jutustajate nimedeta)
    R, K = ['Jaamad ja peatused', 'Veetornid', 'Sillad ja tammid', 'Muu'], []
    B = os.path.join(SIIA, 'parand')
    P = json.load(open(os.path.join(B, 'kaart.json'), encoding='utf-8'))
    li = next(i for i, l in enumerate(P['liigid']) if l[0] == 'Raudteerajatised')
    for ruut, p in P['p'].items():
        cx, cy = (int(v) * P['ruut'] for v in ruut.split('-'))
        L = None
        for j in range(0, len(p), 4):
            if p[j + 2] == li:
                L = L or json.load(open(os.path.join(B, 'lood', ruut + '.json'), encoding='utf-8'))
                _, n, k, s, lugu, mark = [v.replace('raudtejaam', 'raudteejaam') if isinstance(v, str) else v for v in (L[j // 4] + [''] * 6)[:6]]
                r = 1 if re.search('veetorn', n, re.I) else 3 if re.search('pumbajaam', n, re.I) else 0 if re.search('jaam|peatus', n, re.I) else 2 if re.search('sild|tamm|truup|viadukt', n, re.I) else 3
                K.append([cx + p[j], cy + p[j + 1], r, n[:1].upper() + n[1:], k, {a: b for a, b in {'t': lugu, 'o': mark, 's': s}.items() if b and not re.fullmatch(r'V(t|aata)\.? ?fotot?\.?', str(b))}])
    for i, (n, S) in enumerate(LIINID):
        for s in S:
            if not isinstance(s, str) or s in KAIVAD:
                continue
            (x, y), q = J[s]
            on = next((a for a in K if a[2] == 0 and (a[0] - x) ** 2 + (a[1] - y) ** 2 < 500 ** 2), None)
            w = WK.get(q)
            if on:
                on[5].setdefault('L', []).append(i) if i not in on[5].get('L', []) else None
                if w and w.p:
                    on[5].setdefault('p', w.p)
                if w and w.w:
                    on[5].setdefault('w', w.w)
            else:
                K.append([x, y, 0, s + ' raudteejaam', kus(x, y), {**lisa(w), 'L': [i]}])
    jaamad_liinile(K, V)
    kirjuta('raudteed', R, K)

# Vanad pildid: Wikimedia Commons. Koht on kindel ainult siis, kui failil on koordinaadid, fail kujutab Wikidata objekti
# või on objekti enda kategoorias. Asulad, linnaosad ja maastikud on liiga suured ja jäävad välja.
LAIAD = re.compile(r'village|district|\bcity\b|town$|township|alev|municipality|island|language|country|republic|state$|region|massacre|camp|battle|sea$|bay|river|lake|war of|urban area|protected|shipwreck|ship of|hill$|big city|neighbourhood|triad|old town|cultural region')
POLE = re.compile(r'daguer|dager|portree|portrait|ohvr|victim|klooga|hukatud|laip|corpse|grupi|perekond|maastiku|\bplaan\b|\bplan\b|план|\bmap\b|kaart(?!is)|karte|joonis|ritning|skeem|scheme|märk\b|badge|rahatäht|banknot|stamp|postmark|ajaleht|newspaper|\bpilet\b|autogra|allkiri|signature|vapp|lipp|poster|plakat|tagakülg|matus|surnu|haud |duatlon|triat|tennis|jõulu|teater |näitleja|muusik|ansamb|laulja|kitarr|saksofon|maikrahv|festival|tarbeklaas|direktor|president|kindral|koosolek|siluett|silhouette|maal\b|painting|lithograph|gravüür|engraving|drawing|litograaf|акварел|schlater|stavenhagen|tkm ', re.I)
VABA = re.compile(r'^(public domain|cc0|cc by|no restrictions|pdm)', re.I)


# Käsitsi üle vaadatud: vale koht, portree või joonis jääb välja; võõrkeelne faili nimi saab eestikeelse pealkirja
VALED = re.compile(r'Stryki|Sovande|Mannerheim|Bernhard|Heikel|Klovsk|^194749|Budova|Estonians 1931|Estonia 1920s|Heino Pehk|Juhan Karma|Esti Kittus|plaanid 1880|Réseau|Komöödia|värdinna|Balabin|De Fyra|Котовского|Troika|old town ruins|Tartu puusild|Käbin|Narva in 1860s|kaardil|^Jaani kirik Viljandi|Ellamaa elektrijaam 1918|Tiidemann|VBL Vehicle|1782|Arhiivikorr|Arhiiviteat|IMG 7529|heinategu|eskiis|Girl in red|Foto Jaan Riet (07|18)|Pääsuke 214|plaanil|Härjapea|Kropotkin|litograph|Riigivolikogu|Lauristin|communist leaders|klášter|Klášter|kolkaTart|kolka s|Tartu školka|BM10207|VS Sport|Tipner|tselluloositehas|Toomkiriku varemed-Riedel|Хиротония|Arkadio Laigo|K-1511|Diplomitöö|CPA |üleujutus|Saan, Peeter|Suure-Jaani kiriku? ?(roosaken)?.*JPG|Padise mõisa peahoone|Jakobsoni talumuuseum|Robert Natus Office')
NIMED = {'07742-Werro': 'Võru', 'Vastseliina fortress': 'Vastseliina linnus', 'Soviet Navy': 'Nõukogude sõjalaevad sadamas', 'Manoir Burchard': 'Burchardi suvemõis', 'Padise Monastery': 'Padise klooster', 'Šnelli Pond': 'Snelli tiik ja Toompea', 'Tartu Market Hall': 'Tartu turuhoone', 'Narva in 1860s': 'Narva', 'Lasva Wetlands': 'Raudtee läbi Lasva soo', 'Vastseliina Wetlands': 'Raudtee läbi Vastseliina soo', 'Tuderna Creek': 'Raudteesild üle Tuderna oja', 'Piusa River': 'Raudteesild üle Piusa jõe', 'Setos on': 'Setod jüripäeval Värskas', 'Reval, general view': 'Tallinna vaade', 'Frida, värd': 'Pakri saared', 'Rågöarna': 'Pakri saared', 'Taasavamine': 'Mälestussamba avamine Kosel', 'taasavamine Kosel': 'Mälestussamba avamine Kosel', 'üldlaulupeo rongkäik': 'Laulupeo rongkäik', 'Middendorf': 'Middendorfi ootepaviljon Paluperas'}


def vanapilt():
    b = lambda f: json.load(open(os.path.join(MALU, f)))
    v = lambda x, k: x.get(k, {}).get('value', '')
    faili = lambda u: urllib.parse.unquote(u.split('?')[0].rsplit('/', 1)[1]).replace('_', ' ')
    # Wikidata objektid: koordinaat, nimi, pilt, liigid
    O = {}
    for x in b('tyybid.json')['results']['bindings']:
        q = lopp(v(x, 'i'), '/')
        o = O.setdefault(q, {'c': v(x, 'c'), 'l': v(x, 'l'), 'p': faili(v(x, 'p')) if v(x, 'p') else '', 'w': lopp(v(x, 's'), '/wiki/').replace('_', ' ') if v(x, 's') else '', 't': set()})
        o['t'].add(v(x, 'tl'))
    KAT = {re.sub(r'^Category:', '', v(x, 'k')).replace('_', ' '): lopp(v(x, 'i'), '/') for x in b('kat_wd.json')['results']['bindings']}
    kitsas = lambda q: q in O and O[q]['l'] and not any(LAIAD.search(t) for t in O[q]['t'])
    def aasta(p, m):
        d = re.sub('<[^>]+>', '', (m.get('DateTimeOriginal') or {}).get('value', ''))
        r = re.search(r'(?<!\d)1[89]\d\d(?!\d)', d) or re.search(r'(?<!\d)1[89]\d\d(?!\d)', re.sub(r'Bild \d+-\S+', '', p['title']))      # „Bild 146-1988-031-06“ on arhiivinumber, mitte aasta
        return int(r[0]) if r else 0
    punkt = lambda s: tuple(map(float, re.findall(r'[-\d.]+', s)[:2]))
    # Koordinaadiga pilt läheb lähima objekti juurde (kuni 45 m); kui sellist ei ole, siis kuni 60 m kaugusel oleva teise pildi juurde
    ASU = {a[0] for a in ASULA}
    RUUT = collections.defaultdict(list)
    for x in b('kat_wd.json')['results']['bindings']:
        n, c = v(x, 'l'), punkt(v(x, 'c'))
        if n and 21 < c[0] < 28.4 and 57.4 < c[1] < 60 and n not in ASU and not re.search(r'(küla|linnaosa|vald|linn|asum|poolsaar|laht|meri|kaitseala|maastik|tänav|puiestee|maantee|park|jõgi|järv)$', n):
            X, Y = xy(*c)
            RUUT[X // 100, Y // 100].append((X, Y, n, lopp(v(x, 'i'), '/'), c, faili(v(x, 'p')) if v(x, 'p') else ''))
    def lahim(c):
        x, y = xy(*c)
        L = [(math.hypot(o[0] - x, o[1] - y), o) for i in (-1, 0, 1) for j in (-1, 0, 1) for o in RUUT.get((x // 100 + i, y // 100 + j), [])]
        d, o = min(L, default=(999, None), key=lambda t: t[0])
        return o if d <= 45 else None
    def kohale(t, c, a):
        o = lahim(c)
        if o:
            return lisa(o[3], o[2], o[4], t, a, O.get(o[3], {}).get('w', ''), o[5])
        x, y = xy(*c)
        for q, k in P.items():
            if q[0] == 'f' and math.hypot(k['xy'][0] - x, k['xy'][1] - y) < 60:
                return lisa(q, k['n'], k['c'], t, a)
        lisa('f' + t, nimest(t), c, t, a)
        P['f' + t]['xy'] = (x, y)
    P, naha = {}, set()   # koht: võti, nimi, x, y, pildid
    def lisa(voti, nimi, c, f, a, w='', uus=''):
        k = P.setdefault(voti, {'n': nimi, 'c': c, 'f': [], 'w': w, 'u': uus})
        if f not in naha:
            naha.add(f)
            k['f'].append([f, a])
    def sobib(p, a):
        i = (p.get('imageinfo') or [{}])[0]
        m = i.get('extmetadata') or {}
        t = p['title'][5:]
        kirj = re.sub('<[^>]+>', ' ', (m.get('ImageDescription') or {}).get('value', ''))
        return 1860 <= a <= 1991 and VABA.search((m.get('LicenseShortName') or {}).get('value', '')) and re.search(r'\.(jpe?g|tiff?|png)$', t, re.I) and not POLE.search(t) and not re.search(r'daguer|litho|litograaf|gravüür|engraving|akvarell', kirj, re.I) and i.get('width', 9999) >= 500
    V = b('cm_koik.json')
    for p in V.values():
        m = (p.get('imageinfo') or [{}])[0].get('extmetadata') or {}
        a = aasta(p, m)
        if not sobib(p, a):
            continue
        L = []
        for c in dict.fromkeys(c['title'][9:] for c in p.get('categories', [])):
            for n in (c, re.sub(r'^(Historical images|Interior|Exterior|Black and white photographs) of (the )?| in the \d+s$| in \d{4}$', '', c)):
                if n in KAT and kitsas(KAT[n]) and KAT[n] not in L:
                    L.append(KAT[n])
        if p.get('coordinates') and not L:
            c = p['coordinates'][0]
            kohale(p['title'][5:], (c['lon'], c['lat']), a)
        elif L:
            # Tänav on ebatäpne, hoone täpne: hoone enne tänavat ja parki
            q = sorted(L, key=lambda q: any(t in ('street', 'park', 'port') for t in O[q]['t']))[0]
            lisa(q, O[q]['l'], punkt(O[q]['c']), p['title'][5:], a, O[q]['w'], O[q]['p'])
    for p in b('lisa.json').values():
        a = int(p['aasta'])
        if not p.get('imageinfo') or not sobib(p, a):
            continue
        q = p['q']
        if q:
            if kitsas(q):
                lisa(q, O[q]['l'], punkt(O[q]['c']), p['title'][5:], a, O[q]['w'], O[q]['p'])
        else:
            kohale(p['title'][5:], punkt(p['punkt']), a)
    # Uued fotod samast kohast: objekti enda pilt või lähim koordinaatidega foto
    U, aastad = collections.defaultdict(list), {}
    f = os.path.join(MALU, 'ylev.json')   # {fail: {d: pildistamise aeg}}: objekti enda pilt sobib ainult siis, kui see on kindlalt uus
    AEG = {n: max(map(int, re.findall(r'(?<!\d)20[0-2]\d(?!\d)', x['d'])), default=0) for n, x in json.load(open(f)).items()} if os.path.exists(f) else {}
    for x in b('koik.json')['results']['bindings']:
        n, a = faili(v(x, 'u')), v(x, 'd')[:4]
        aastad[n] = a
        if a >= '2005' and re.search(r'\.jpe?g$', n, re.I):
            X, Y = xy(*punkt(v(x, 'c')))
            U[X // 100, Y // 100].append((X, Y, n))
    K = []
    for k in P.values():
        k['n'] = next((b for a, b in NIMED.items() if a in k['n']), k['n'].split(' - ')[0].strip())
        k['f'] = [f for f in k['f'] if not VALED.search(f[0])]
        if not k['f'] or not (21 < k['c'][0] < 28.4 and 57.4 < k['c'][1] < 60):
            continue
        x, y = xy(*k['c'])
        w = kus(x, y)
        if float((w + '|0').split('|')[1]) > 3:
            continue   # Läti, Soome
        u = k['u'] if k['u'] and AEG.get(k['u'], 2010) >= 2000 and k['u'] not in naha and not VALED.search(k['u']) and not re.search(r'(?<!\d)1[89]\d\d(?!\d)', k['u']) else ''
        if not u:
            sona = set(re.findall(r'\w{5,}', k['n'].lower())) - {'tallinn', 'tallinna', 'tartu', 'pärnu', 'narva', 'viljandi', 'kirik', 'raudtee', 'raudteejaam', 'raudteesild', 'tänav', 'väljak', 'estonia', 'mälestussammas'}
            L = [(math.hypot(X - x, Y - y), n) for i in (-1, 0, 1) for j in (-1, 0, 1) for X, Y, n in U.get((x // 100 + i, y // 100 + j), []) if math.hypot(X - x, Y - y) < 60 and sona & set(re.findall(r'\w{5,}', n.lower())) and not VALED.search(n)]   # nimi peab klappima, muidu satub pildile juhuslik asi
            u = min(L)[1] if L else ''
        f = sorted(k['f'], key=lambda f: f[1])[:12]
        K.append([x, y, 0 if f[0][1] < 1918 else 1 if f[0][1] <= 1940 else 2, k['n'], w, {a: z for a, z in (('f', f), ('n', u), ('w', k['w'])) if z}])
    kirjuta('vanapilt', ['Enne 1918', '1918–1940', '1941–1991'], K)


def nimest(t):
    """Faili nimest loetav pealkiri."""
    t = re.sub(r'\.\w+$', '', t)
    t = re.sub(r'\s*[-–,(]*\s*(AM|TLA|TLM|SLS|EFA|ERM|TKM|HKM)\b[\w .:-]*\d[\w ]*\)?|\(\d{6,}\)| - Railw.*| - Railr.*| - House of.*|_', ' ', t)
    return re.sub(r'\s+', ' ', t).strip(' .,-')[:90]


KUUD = 'jaanuar veebruar märts aprill mai juuni juuli august september oktoober november detsember'.split()


def vikitekst(t):
    """Vikipeedia lähtetekst tavaliseks tekstiks."""
    t = re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->|<ref.*$', '', t, flags=re.S)
    for _ in range(3):
        t = re.sub(r'\{\{0\}\}', '', t)
        t = re.sub(r'\{\{[^{}]*\}\}', '', t)
    t = re.sub(r'\[\[(?:Fail|File|Pilt):[^\]]*\]\]', '', t)
    t = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', t)
    t = re.sub(r"\[https?://\S+ ([^\]]*)\]|\[https?://\S+\]", r'\1', t)
    t = re.sub(r"'{2,}|<[^>]+>", '', html.unescape(t))
    return re.sub(r'(?<!\.)\.\.(?!\.)', '.', re.sub(r'\s+', ' ', t).replace(' .', '.').strip(' |'))


# Vead Vikipeedia tekstis, mis on üle kontrollitud
PARANDUS = (('Eesti Evangeeliumi Luteriusu Kirik', 'Eesti Evangeeliumi Luteri Usu Kirik'), ('Sõlmiti Montreali protokoll', 'Jõustus Montreali protokoll'))
AASTAPARANDUS = {('1984', 'Hispaania ja Portugal astusid Euroopa Ühendusse.'): 1986}


def ajaleht():
    """Päevade sündmused Vikipeediast (kuude kaupa) ja ajalehtede loend Rahvusraamatukogu avaandmetest."""
    V = json.load(open(os.path.join(MALU, 'paevad.json')))
    kaust = os.path.join(SIIA, 'ajaleht')
    os.makedirs(kaust, exist_ok=True)
    kokku = 0
    for m, kuu in enumerate(KUUD):
        O = {}
        for d in range(1, 32):
            t = V.get(f'{d}. {kuu}')
            if not t:
                continue
            j = re.search(r'==\s*Sündmused\s*==(.*?)(?=\n==[^=])', t, re.S)
            L, eesti = [], 0
            for r in j[1].split('\n') if j else []:
                if r.startswith('=='):
                    eesti = int('Eesti' in r)
                k = re.match(r'\*+\s*(?:\{\{0\}\})*\s*\[*(\d{3,4})\]*(?:\. aasta\w*)?\s*(?:[–—-]|&ndash;)\s*(.+)', r)
                if not k or '{{kas' in r.lower() or int(k[1]) < 1000:   # {{kas}}: Vikipeedia ise kahtleb
                    continue
                x = vikitekst(k[2])
                for a, b in PARANDUS:
                    x = x.replace(a, b)
                if 12 < len(x) and '{{' not in x and '[[' not in x:
                    L.append([AASTAPARANDUS.get((k[1], x), int(k[1])), x[0].upper() + x[1:], eesti])
            O[d] = L
            kokku += len(L)
        json.dump(O, open(os.path.join(kaust, f'{m + 1}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('ajaleht', kokku, 'sündmust')


# Europeana ajalehed: nimi pildi aadressis -> [nimi, ilmumiskoht, keel]. Nimede masintõlkeid („Postman") me ei kasuta.
AJALEHED = {'Лифляндские_губернские_ведомости_=_Livländische_Gouvernements-Zeitung': ['Livländische Gouvernements-Zeitung', 'Riia', 'vene ja saksa keeles'], 'Eestimaa_Kubermangu_Teataja': ['Eestimaa Kubermangu Teataja', 'Tallinn', 'vene ja saksa keeles'], 'Revaler_Bote': ['Revaler Bote', 'Tallinn', 'saksa keeles'],
            'Nool_Tartu': ['Nool', 'Tartu'], 'Nool_Tallinn': ['Nool', 'Tallinn'], 'Edasi': ['Edasi', 'Leningrad'], 'Sõnumed': ['Sõnumed', '']}
LEHEKOHT = {'Postimees': 'Tartu', 'Päevaleht': 'Tallinn', 'Sakala': 'Viljandi', 'Waba Maa': 'Tallinn', 'Kaja': 'Tallinn', 'Tallinna Teataja': 'Tallinn', 'Virumaa Teataja': 'Rakvere', 'Järva Teataja': 'Paide', 'Uudisleht': 'Tallinn', 'Eesti Postimees': 'Tartu', 'Uus Eesti': 'Tallinn', 'Saarlane': 'Kuressaare', 'Perno Postimees': 'Pärnu', 'Uus Eesti Pärnu Uudised': 'Pärnu', 'Maa Hääl': 'Tallinn', 'Uus Eesti Narva Uudised': 'Narva', 'Esmaspäev': 'Tallinn', 'Ühistegelised Uudised': 'Tallinn', 'Eesti Sõna': 'Tallinn', 'Eesti Kirik': 'Tallinn', 'Tallinna Sõber': 'Tallinn', 'Jutuleht': 'Tallinn', 'Maaliit': 'Tartu', 'Wirulane': 'Tallinn', 'Hommikleht': 'Tallinn', 'Film ja Elu': 'Tallinn', 'Tõe Hääl': 'Tartu', 'Üleriiklise Kaupmeeste Seltside Keskliidu Teated': 'Tallinn', 'Nõmme Sõna': 'Nõmme', 'Herold': 'Tartu', 'Läänemaa': 'Haapsalu', 'Lääne Teataja': 'Haapsalu', 'Lääne Hääl': 'Haapsalu', 'Abieluleht': 'Tallinn'}


def ajalehed():
    """Ajalehenumbrid, mille lehekülgi saab näidata meie lehel: https://download.europeana.eu/dataset/TTL/9200356.zip (Rahvusraamatukogu, vaba kasutus).
    Aasta fail: { "kuu-päev": [[lehe number loendis, kirje number 36-süsteemis, lehekülgi]] }; kuupäev on see, mis seisab lehe peal."""
    z, N = zipfile.ZipFile(os.path.join(MALU, '9200356.zip')), {}
    for f in z.namelist():
        s = z.read(f).decode()
        P = {m[0]: m for m in re.finditer(r'/image/NLE/([^/]+)/(\d{4})/(\d\d)/(\d\d)/[^>\s]*?(?=/full/full)', s)}
        if not P or 'creativecommons.org/publicdomain/mark' not in s:
            continue
        m = next(iter(P.values()))
        k = re.search(r'dcterms:issued\s+"#?(\d{4})-(\d\d)-(\d\d)"', s)
        a, kuu, p = map(int, k.groups() if k else m.groups()[1:])
        N.setdefault(m[1], []).append((a, kuu, p, int(re.search(r'_(\d+)\.ttl', f)[1]), len(P)))
    J = sorted(N, key=lambda n: (len(AJALEHED.get(n, '')) > 2, -len(N[n])))   # eestikeelsed ees, suuremad enne
    L, A = [], {}
    for i, n in enumerate(J):
        t = AJALEHED.get(n) or [n.replace('_', ' '), LEHEKOHT.get(n.replace('_', ' '), '')]
        L.append([t[0], t[1], min(N[n])[0], max(N[n])[0]] + t[2:])
        for a, kuu, p, nr, lk in N[n]:
            A.setdefault(a, {}).setdefault(f'{kuu}-{p}', []).append([i, alus36(nr), lk])
    kaust = os.path.join(SIIA, 'ajaleht', 'aastad')
    os.makedirs(kaust, exist_ok=True)
    for a, D in A.items():
        json.dump({k: sorted(D[k]) for k in sorted(D, key=lambda k: tuple(map(int, k.split('-'))))}, open(os.path.join(kaust, f'{a}.json'), 'w'), separators=(',', ':'))
    json.dump(L, open(os.path.join(SIIA, 'ajaleht', 'lehed.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('ajalehed', sum(map(len, N.values())), 'numbrit', len(L), 'lehte', min(A), max(A))


def alus36(n):
    s = ''
    while n:
        n, r = divmod(n, 36)
        s = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + s
    return s


MAAKONNAD = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru']


def nimed():
    """Statistikaameti nimede andmed tähe kaupa: [mehi, naisi, koht M, koht N, keskmine vanus, mediaan, vanused, maakonnad, kuud, nimepäev]; −1 = alla viie."""
    V = json.load(open(os.path.join(MALU, 'nimed_toor.json')))
    kaust = os.path.join(SIIA, 'nimed', 'andmed')
    os.makedirs(kaust, exist_ok=True)
    F, kokku = {}, 0
    for v, a in V.items():
        if not a or not a[0]:
            continue
        t = ' '.join(a[0])
        def mitu(sugu):
            m = re.search(r'(alla viiel|\d[\d ]*) ' + sugu, a[0][0])
            return 0 if not m else -1 if m[1].startswith('alla') else int(m[1].replace(' ', ''))
        me, na = mitu('mehel'), mitu('naisel')
        if me <= 0 and na <= 0:
            continue
        # nimi on lehel õige kirjapildiga: „eesnimi Mari-Liis 985 naisel“
        n = re.search(r'(?:ees|perekonna)nimi (.+?) (?:alla viiel|\d)', a[0][0])[1]
        km = re.search(r'(\d+)\. mehenimi|meeste puhul (\d+)\.', a[0][0])
        kn = re.search(r'(\d+)\. naisenimi|naiste puhul (\d+)\.', a[0][0])
        x = re.search(r'keskmiselt (\d+) aasta vanune \(mediaanvanus on (\d+)', t)
        g = a[1]
        rida = lambda k, jrk=None: ([] if k not in g else [dict(zip(g[k][0], g[k][1][0][1])).get(j) or 0 for j in jrk] if jrk else [y or 0 for y in g[k][1][0][1]])
        F.setdefault(n[0].upper(), {'e': {}, 'p': {}})[v[0]][n] = [me, na, int(km[1] or km[2]) if km else 0, int(kn[1] or kn[2]) if kn else 0, int(x[1]) if x else 0, int(x[2]) if x else 0, rida('age_groups'), rida('counties', MAAKONNAD), rida('months'), a[2] or '']
        kokku += 1
    for f in os.listdir(kaust):
        os.remove(os.path.join(kaust, f))
    for t, o in F.items():
        json.dump(o, open(os.path.join(kaust, f'{ord(t):x}.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print('nimed', kokku, 'faile', len(F))


if __name__ == '__main__':
    for f in (sys.argv[2:] or ['muistne', 'vrakid', 'vabadussoda', 'moisad', 'tuletornid', 'varinad', 'raudteed']):
        os.makedirs(os.path.join(SIIA, f), exist_ok=True)
        globals()[f]()
