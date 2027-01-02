"""Leht „Tallinna ühistransport läbi aegade“: eestiavaandmed/tallinnatransport/vork.json.

Käivitamine (korra, kui liinid muutuvad):
  PYTHONPATH=<osmium, shapely> python3 -B -W ignore tallinnatransport.py <kaust failidega geom.json, liinid.json, arvud.json> <N59E024.pbf>

geom.json: trammi- ja trolliteede lõigud koos aastatega, 1922.–1937. aasta bussiliinid (ligikaudsed) ja praegune bussivõrk (ühistranspordi avaandmed).
liinid.json: liinide lõpp-peatused ja muutused aastate kaupa. arvud.json: allikates leitud sõidukite arvud ja meie arvutatud võrgu pikkus.
Allikad: Tallinna Linnatransport, Vikipeedia, transphoto.org, OpenStreetMap, Maa- ja Ruumiamet, ühistranspordi avaandmed.
"""
import heapq
import json
import math
import pathlib
import sys

import osmium
from shapely.geometry import LineString, Polygon, box
from shapely.ops import polygonize, unary_union

LAHTE = pathlib.Path(sys.argv[1])
VALJA = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed' / 'tallinnatransport' / 'vork.json'
X0, Y0 = 530000, 6575000
VIRU = (542620, 6588935)  # Viru väljak: siit hakkavad liinid kasvama
LIIGID = ['hobutramm', 'aurutramm', 'mootortramm', 'elektritramm', 'troll', 'buss']
LOPP = 2026

G = json.load(open(LAHTE / 'geom.json'))
LIINID = json.load(open(LAHTE / 'liinid.json'))
ARVUD = json.load(open(LAHTE / 'arvud.json'))


def vahed(P):
    """Punktide rida ühe loendina: esimene punkt ja edasi vahed meetrites."""
    o, x, y = [], X0, Y0
    for a, b in P:
        a, b = round(a), round(b)
        if o and a == x and b == y:
            continue
        o += [a - x, b - y]
        x, y = a, b
    return o


def kaugus(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def sirgeks(P, viga=6):
    return list(LineString(P).simplify(viga).coords) if len(P) > 2 else [tuple(p) for p in P]


# ---- lõigud
LOIGUD, NR = [], {}
for d in G['loigud'] + G['varased_bussid']:
    P = [tuple(p) for p in d['c']]
    if kaugus(P[-1], VIRU) < kaugus(P[0], VIRU):
        P = P[::-1]
    A = []
    for p in d['perioodid']:
        lopp = p['y1'] if p['y1'] is not None else (1941 if p['mode'] == 'buss' else 0)  # bussiliini lõpp ei ole teada: pärast 1940. aastat ei näita
        A.append([LIIGID.index(p['mode']), round(p['y0'], 2), round(lopp, 2)])
    NR[d['id']] = len(LOIGUD)
    LOIGUD.append([d['nimi'], int(d['tapsus'] != 'täpne'), A, d['pikkus_m'], vahed(sirgeks(P, 3))])


# ---- liinide teed: lõikudest üks järjest läbitav joon
def tee(idd):
    """Pikim lühim tee lõikudest koosneval võrgul: lõpp-peatusest lõpp-peatuseni."""
    jooned = [[tuple(p) for p in next(d for d in G['loigud'] + G['varased_bussid'] if d['id'] == i)['c']] for i in idd]
    S, punktid = {}, []

    def lisa(a, b, w):
        S.setdefault(a, {})[b] = min(w, S.get(a, {}).get(b, 1e9))
        S.setdefault(b, {})[a] = min(w, S.get(b, {}).get(a, 1e9))
    for j, L in enumerate(jooned):
        for i, p in enumerate(L):
            punktid.append(((j, i), p))
            if i:
                lisa((j, i - 1), (j, i), kaugus(L[i - 1], p))
    # lõikude otsad ühenduvad teiste lõikude lähima punktiga
    for j, L in enumerate(jooned):
        for i in (0, len(L) - 1):
            lah = sorted((kaugus(L[i], p), k) for k, p in punktid if k[0] != j)
            for d, k in lah[:4]:
                if d < 260:
                    lisa((j, i), k, d * 3 + 1)
    KOHT = dict(punktid)

    def kaugemad(a):
        D, E, Q = {a: 0}, {}, [(0, a)]
        while Q:
            d, u = heapq.heappop(Q)
            if d > D[u]:
                continue
            for v, w in S.get(u, {}).items():
                if d + w < D.get(v, 1e18):
                    D[v] = d + w
                    E[v] = u
                    heapq.heappush(Q, (D[v], v))
        return D, E
    D, _ = kaugemad((0, 0))
    a = max(D, key=D.get)
    D, E = kaugemad(a)
    b = max(D, key=D.get)
    P = [b]
    while P[-1] != a:
        P.append(E[P[-1]])
    return sirgeks([KOHT[p] for p in P], 5), len(D) / len(KOHT)


def aasta(s, lopp=False):
    p = [int(x) for x in s.split('-')]
    return round(p[0] + (1 if lopp and len(p) == 1 else 0) + ((p[1] - 1 + (1 if lopp and len(p) == 2 else 0)) / 12 if len(p) > 1 else 0) + ((p[2] - 1) / 365 if len(p) > 2 else 0), 2)


NIMED = {'Vene turg': 'Viru väljak', 'Vana turg': 'Vana turg', 'Heeringa (Turu) tänav': 'Turu tänav', 'Raudtee ülesõit': 'Pärnu mnt raudteeülesõit', 'Pärnu mnt raudtee ülesõit': 'Pärnu mnt raudteeülesõit', 'Tartu mnt (Lubja)': 'Lubja tänav', 'Vene turg (Viru väljak)': 'Viru väljak', 'Lasnamäe tõusu algus': 'Tartu maantee',
         'Telliskivi': 'Telliskivi tänav', 'Tartu mnt': 'Lubja tänav', 'Estonia': 'Estonia teater', 'Kalamaja (Volta tänav)': 'Kalamaja', 'Tallinn (Vene turg)': 'Viru väljak', 'Vana-Lõuna': 'Vana-Lõuna tänav'}
TEED, TNR, VARIANDID = [], {}, []


def tee_nr(idd):
    k = tuple(sorted(idd))
    if k not in TNR:
        P, osa = tee(list(idd))
        TNR[k] = len(TEED)
        TEED.append(vahed(P))
        if osa < .97:
            print('katkine tee', idd, round(osa, 2))
    return TNR[k]


for l in LIINID:
    C = [c for c in l['changes'] if c.get('loigud') and c.get('date')]
    if l.get('kavandatud') or not C or not l['opened']:
        continue
    for i, c in enumerate(C):
        if 'sama_liin' in c:
            continue
        a = aasta(c['date'])
        b = aasta(C[i + 1]['date']) if i + 1 < len(C) else (aasta(l['closed'], True) if l['closed'] else 0)
        if c.get('until'):
            b = min(b or 9999, aasta(c['until'], True))
        nr = l['line'] if l['line'] and l['line'].isdigit() else ''
        if l['mode'] == 'buss':
            if a >= 1941:
                continue
            b = b or 1941
        if l['id'] == 'tartu-elekter' and 1928.5 <= a < 1945:
            nr = '2'
        if l['id'] == 'mootor-parnu' and a >= 1928.5:
            nr = '3'
        if l['id'] in ('mootor-kopli', 'kopli-elekter') and a >= 1932.4:
            nr = '4'
        if l['id'] == 'T1' and (a < 1928.5 or 1945 < a < 1948.9):
            nr = ''
        if l['id'] == 'T7':
            continue  # ühe öö liin
        if l['id'] == 'tartu-elekter' and 1945 < a < 1948.9:
            continue  # sama ringliin on T1 all
        f, t = (NIMED.get(c[k], c[k]) for k in ('from', 'to'))
        if 'ring' in t and l['id'] == 'T1':
            f, t = 'Tondi ja Kadrioru', 'ringliin'
        VARIANDID.append([LIIGID.index(l['mode']), nr, f, t, a, b, tee_nr(c['loigud'])])
VARIANDID.sort(key=lambda v: (v[0], v[4]))

# ---- praegune bussivõrk
BUSS = [[q['n'], *vahed(list(zip(q['c'][::2], q['c'][1::2])))] for q in G['bussivork']]


# ---- meri, maa ja järved OpenStreetMapist
class Rand(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.rand, self.jarved, self.osad = [], [], {}

    def way(self, w):
        try:
            P = [lest(n.lon, n.lat) for n in w.nodes]
        except osmium.InvalidLocationError:
            return
        if w.tags.get('natural') == 'coastline':
            self.rand.append(P)
        if w.id in JARVED_TEED:
            self.osad[w.id] = P


class Suhted(osmium.SimpleHandler):
    def relation(self, r):
        if r.id in (967594, 382389, 1922555):  # Ülemiste, Harku ja Raku järv
            JARVED[r.id] = [m.ref for m in r.members if m.role == 'outer']


def lest(lon, lat):
    """Geograafilised koordinaadid L-EST97 süsteemi (EPSG:3301), GRS80 ellipsoid."""
    a, f = 6378137.0, 1 / 298.257222101
    e = math.sqrt(2 * f - f * f)
    r = math.radians
    m = lambda p: math.cos(p) / math.sqrt(1 - e * e * math.sin(p) ** 2)
    t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    p1, p2, p0 = r(58), r(59 + 20 / 60), r(57 + 31 / 60 + 3.19415 / 3600)
    n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2)))
    F = m(p1) / (n * t(p1) ** n)
    R = lambda p: a * F * t(p) ** n
    th = n * (r(lon) - r(24))
    return 500000 + R(r(lat)) * math.sin(th), 6375000 + R(p0) - R(r(lat)) * math.cos(th)


JARVED = {}
Suhted().apply_file(sys.argv[2])
JARVED_TEED = {i for L in JARVED.values() for i in L}
h = Rand()
h.apply_file(sys.argv[2], locations=True)
RAAM = box(526000, 6574000, 558000, 6602000)
jooned = [LineString(P) for P in h.rand if len(P) > 1]
jooned = [j.intersection(RAAM) for j in jooned if j.intersects(RAAM)]
tykid = list(polygonize(unary_union([*jooned, RAAM.exterior])))
# rannajoonest vasakul on maa: loeme iga tüki jaoks, kummal pool tema ääres olev rannajoon on
MAA = []
for T in tykid:
    hinne = 0
    for P in h.rand:
        for (x1, y1), (x2, y2) in list(zip(P, P[1:]))[::3]:
            d = math.hypot(x2 - x1, y2 - y1)
            if d < .5 or not RAAM.contains(LineString([(x1, y1), (x2, y2)])):
                continue
            mx, my, nx, ny = (x1 + x2) / 2, (y1 + y2) / 2, -(y2 - y1) / d, (x2 - x1) / d
            if T.distance(LineString([(x1, y1), (x2, y2)])) > .5:
                continue
            from shapely.geometry import Point
            if T.contains(Point(mx + nx * .4, my + ny * .4)):
                hinne += 1
            elif T.contains(Point(mx - nx * .4, my - ny * .4)):
                hinne -= 1
        if abs(hinne) > 40:
            break
    if hinne > 0:
        MAA.append(T)
MAA = unary_union(MAA).simplify(14)
def kaugele(x, y):
    """Maa servad andmete piiril viime kaugele, et kaardi äärt ei oleks näha."""
    return (430000 if x < 526001 else 680000 if x > 557999 else x), (6450000 if y < 6574001 else 6720000 if y > 6601999 else y)


maa = [T for T in (MAA.geoms if hasattr(MAA, 'geoms') else [MAA]) if T.area > 2.5e4]
JARV = [T for L in JARVED.values() for T in polygonize(unary_union([LineString(h.osad[i]) for i in L if i in h.osad]))]
JARV = [Polygon(T.exterior).simplify(10) for T in JARV if T.area > 1e5]

# ---- arvud
KM = []
for r in ARVUD['arvutatud']:
    KM.append([round(r['km'].get(l, 0), 1) for l in LIIGID[:5]])
SOIDUKID = {}
for r in ARVUD['read']:
    if r['naitaja'] == 'soidukid' and r['mode'] in ('tramm', 'troll', 'buss'):
        SOIDUKID.setdefault(r['mode'], []).append([r['year'], r['value']])
for L in SOIDUKID.values():
    L.sort()

D = {'x': X0, 'y': Y0, 'l': LOIGUD, 't': TEED, 'v': VARIANDID, 'b': BUSS, 'maa': [vahed([kaugele(*p) for p in T.exterior.coords]) for T in maa], 'jarv': [vahed(T.exterior.coords) for T in JARV], 'km': KM, 's': SOIDUKID}
VALJA.write_text(json.dumps(D, ensure_ascii=False, separators=(',', ':')))
print(VALJA.stat().st_size, 'baiti;', len(LOIGUD), 'lõiku,', len(VARIANDID), 'liiniaega,', len(TEED), 'teed,', len(BUSS), 'bussitükki, maa', len(maa), 'järvi', len(JARV))
