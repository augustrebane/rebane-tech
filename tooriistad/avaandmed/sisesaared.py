"""Järvede, jõgede ja teiste siseveekogude saared OpenStreetMapist lehele „Saared": eestiavaandmed/saared/sisesaared.json

Kasutus: PYTHONPATH=<osmium, shapely, pyproj, pyshp> python3 tooriistad/avaandmed/sisesaared.py <kaart.pbf> <asustusyksus.shp>
Kaardil on veekogu sees auk: see ongi saar. Kaasa lähevad saared, millel on nimi või mis on nimega veekogus ja vähemalt 100 m² suured.
Meresaari siin ei ole, need tulevad keskkonnaregistrist (saared.py). Vald ja küla: Maa- ja Ruumiameti asustusüksuste piirid.
Rida: [kood, x, y, pindala hektarites, nimi, veekogu, koht, piirjoon: muutused meetrites eelmisest punktist, esimene keskkohast].
"""
import json, math, os, sys
import osmium, shapefile, shapely
from pyproj import Transformer
from shapely.geometry import Point, Polygon, shape
from shapely.strtree import STRtree

KAART, PIIRID = sys.argv[1:3]
KAUST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/saared')
LEST = Transformer.from_crs(4326, 3301, always_xy=True)
# Saared, mille veekogu kaardilt ei selgu (suure järve kaart on poolik või on jõgi kaardil joonena): kontrollitud asukoha ja Vikipeedia järgi
VETES = {n: v for v, L in {
    'Peipsi järv': 'Piirissaar', 'Lämmijärv': 'Tagasaar|Sakinukk', 'Värska laht': 'Lobotka|Kirbusaar', 'Võrtsjärv': 'Tondisaar|Pähksaar|Ainsaar', 'Ermistu järv': 'Kivissaar', 'Emajõgi': 'Otisaar', 'Võhandu jõgi': 'Volbasaar',
    'Narva jõgi': 'Permisküla saar|Suursaar|Väikesaar|Kreenholmi saar|Joaoru saar', 'Narva veehoidla': 'Kuningasaar|Põhja-Svariksaar|Lõuna-Svariksaar'}.items() for n in L.split('|')}
VESI = lambda t: t.get('natural') == 'water' or t.get('waterway') == 'riverbank'
SAAR = lambda t: t.get('place') in ('island', 'islet')
nimi = lambda t: t.get('name:et') or t.get('name') or ''


def kuju(P):
    """Piirkraadid L-EST97 hulknurgaks."""
    return Polygon(list(zip(*LEST.transform([p[0] for p in P], [p[1] for p in P])))).buffer(0)


class Seosed(osmium.SimpleHandler):
    """Suure järve kaart võib olla poolik (Peipsi idakallas jääb failist välja), siis võtame saared otse veekogu seosest."""
    def __init__(s): super().__init__(); s.sees = {}

    def relation(s, r):
        if VESI(r.tags):
            for m in r.members:
                if m.type == 'w' and m.role == 'inner': s.sees[m.ref] = (nimi(r.tags), r.tags.get('water', ''))


class Kujud(osmium.SimpleHandler):
    def __init__(s, sees): super().__init__(); s.sees, s.augud, s.kohad, s.rand, s.nimed = sees, [], [], [], []

    def node(s, n):
        if SAAR(n.tags) and nimi(n.tags): s.nimed.append((nimi(n.tags), n.location.lon, n.location.lat))

    def way(s, w):
        if w.tags.get('natural') == 'coastline': s.rand.append([(n.lon, n.lat) for n in w.nodes if n.location.valid()])
        if w.id in s.sees and w.is_closed():
            try: s.augud.append(([(n.lon, n.lat) for n in w.nodes], *s.sees[w.id]))
            except osmium.InvalidLocationError: pass

    def area(s, a):
        vesi, saar = VESI(a.tags), SAAR(a.tags)
        if not vesi and not saar: return
        for r in a.outer_rings():
            if saar: s.kohad.append((nimi(a.tags), [(n.lon, n.lat) for n in r]))
            elif vesi: s.augud += [([(n.lon, n.lat) for n in q], nimi(a.tags), a.tags.get('water', '')) for q in a.inner_rings(r)]


S = Seosed(); S.apply_file(KAART)
K = Kujud(S.sees); K.apply_file(KAART, locations=True, idx='flex_mem')
print('auke', len(K.augud), 'nimega alasid', len(K.kohad), 'nimega punkte', len(K.nimed))

F = shapefile.Reader(PIIRID, encoding='cp1252')
ASULAD = [(r.record.as_dict(), shape(r.shape.__geo_interface__)) for r in F.iterShapeRecords()]
AP = STRtree([g for _, g in ASULAD])


def koht(p):
    k = p.representative_point(); L = [ASULAD[i][0] for i in AP.query(k, predicate='intersects')]
    return f"{L[0]['ONIMI']}, {L[0]['ANIMI']}".split(' / ')[0] if L else None


M = json.load(open(os.path.join(KAUST, 'saared.json'), encoding='utf-8')); MT = STRtree([Point(s[1], s[2]) for s in M])
RAND = [shapely.LineString(list(zip(*LEST.transform([p[0] for p in r], [p[1] for p in r])))) for r in K.rand if len(r) > 1]; RT = STRtree(RAND)
# [kuju, veekogu, veekogu liik, nimi]
L = []
for P, n, liik in K.augud:
    if len(P) < 4: continue
    p = kuju(P)
    if p.area >= 20 and koht(p): L.append([p, n, liik, ''])
T, kadunud, U = STRtree([r[0] for r in L]), set(), []
for i, r in enumerate(L):
    if i in kadunud: continue
    for j in T.query(r[0]):
        if L[j][0].intersection(r[0]).area > .8 * r[0].area: kadunud.add(int(j)); r[1] = r[1] or L[j][1]; r[2] = r[2] or L[j][2]
    U.append(r)
T = STRtree([r[0] for r in U])
for n, P in K.kohad:
    p = kuju(P)
    if not n or not koht(p): continue
    sama = [j for j in T.query(p) if U[j][0].intersection(p).area > .5 * max(U[j][0].area, p.area)]
    if sama: U[sama[0]][3] = n
    elif not len(RT.query(p, predicate='dwithin', distance=2)) and not len(MT.query(p.buffer(60), predicate='contains')): U.append([p, '', '', n]); print('  ainult nimega ala:', n, round(p.area / 1e4, 1), koht(p))
T = STRtree([r[0] for r in U])
for n, x, y in K.nimed:
    for j in T.query(Point(*LEST.transform(x, y)), predicate='intersects'): U[j][3] = U[j][3] or n
R = []
for p, vesi, liik, n in U:
    vesi = 'Võhandu jõgi' if vesi == 'Võhandu' else vesi or VETES.get(n, '')
    if not n and (not vesi or p.area < 100) or len(MT.query(p.buffer(30), predicate='contains')): continue
    k = p.representative_point(); x, y = round(k.x), round(k.y); q = max(p.geoms, key=lambda g: g.area) if p.geom_type == 'MultiPolygon' else p; q = q.simplify(max(.7, min(4, math.sqrt(q.area) / 150))); J, a, b = [], x, y
    for u, v in q.exterior.coords[:-1]: u, v = round(u), round(v); J += [u - a, v - b]; a, b = u, v
    ha = p.area / 1e4; R.append([x // 10 * 10 ** 6 + y // 10, x, y, round(ha, 3 if ha < 1 else 1), n, vesi, koht(p), J])
R.sort(key=lambda r: -r[3]); assert len({r[0] for r in R}) == len(R)
fail = os.path.join(KAUST, 'sisesaared.json')
with open(fail, 'w', encoding='utf8') as f: f.write('[' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + ']\n')
print(len(R), 'saart, nimega', sum(1 for r in R if r[4]), os.path.getsize(fail) // 1024, 'KB')
for r in R[:12]: print(r[:7])
print('veekogudeta:', [(r[4], r[6]) for r in R if not r[5]])
