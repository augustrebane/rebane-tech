"""Eesti naabrite maa ja suured järved sõjakaartide taustaks → eestiavaandmed/yhis/naabrid.json.

Kaartidel on ka sündmusi Lätis ja Venemaal; ilma naabrite maata jääksid need tühjusesse. Tänapäeva riigipiire siin meelega ei ole: lood algavad aastast 1206.
Allikad: Natural Earth 1 : 10 000 000 (avalik omand): land-10m.json (world-atlas) ja ne_10m_lakes.geojson.
Käivita: PYTHONPATH=<shapely ja pyproj> python3 -B tooriistad/avaandmed/naabrid.py <kaust nende kahe failiga>
Kuju: [[x, y, dx, dy, …], …] sadades meetrites nagu sojapiirid.json; maa on tükkidena, järved on maast välja lõigatud.
"""
import json, sys
from pathlib import Path
from pyproj import Transformer
from shapely.geometry import Polygon, box, shape
from shapely.ops import transform, unary_union

KAUST, AVA = Path(sys.argv[1]), Path(__file__).resolve().parents[2] / 'eestiavaandmed'
LEST = Transformer.from_crs(4326, 3301, always_xy=True).transform
RAAM = box(11, 51.5, 41, 66)  # kõrgel telefoniekraanil on näha ka Leedu ja Poola rannik


def maa():
    d = json.loads((KAUST / 'land-10m.json').read_text()); (a, b), (e, f), K = d['transform']['scale'], d['transform']['translate'], []
    for q in d['arcs']:
        x = y = 0; L = []
        for dx, dy in q:
            x += dx; y += dy; L.append((x * a + e, y * b + f))
        K.append(L)
    ring = lambda R: [p for n, i in enumerate(R) for p in (K[i] if i >= 0 else K[~i][::-1])[1 if n else 0:]]
    T = []
    for g in d['objects']['land']['geometries']:
        for P in (g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]):
            p = Polygon(ring(P[0]), [ring(h) for h in P[1:]]).buffer(0)
            if p.intersects(RAAM):
                T.append(p.intersection(RAAM))
    return unary_union(T)


def kihelkonnad():
    """Eesti ise (ka Setumaa) on kaardil omaette värviga: selle alt lõikame naabrite maa välja."""
    T = []
    for _, _, _, R in json.loads((AVA / 'andmed/murded.json').read_text())['kihelkonnad']:
        for q in R:
            x = y = 0; L = []
            for i in range(0, len(q), 2):
                x += q[i]; y += q[i + 1]; L.append((36e4 + x * 100, 637e4 + y * 100))
            T.append(Polygon(L).buffer(0))
    return unary_union(T)


jarved = unary_union([shape(f['geometry']).buffer(0).intersection(RAAM) for f in json.loads((KAUST / 'ne_10m_lakes.geojson').read_text())['features'] if f['geometry'] and shape(f['geometry']).intersects(RAAM)])
koik, eesti = transform(LEST, maa().difference(jarved)), kihelkonnad()
# Rannajoon ei ole kahes allikas päris sama: Eesti ranna äärest jääks muidu kitsaid ribasid
muu = [p for p in getattr(koik.difference(eesti.buffer(4500)), 'geoms', []) if p.area > 6e6 and p.distance(eesti) < 4e5]
muu = [p for p in muu if not (p.area < 4e8 and p.distance(eesti) < 9000)]
naabrid = unary_union(muu).buffer(7000).intersection(koik).simplify(420).difference(eesti.buffer(150)).buffer(-250).buffer(250, join_style='mitre').simplify(120)
# Kaugem rand on ainult taust: seal piisab palju jämedamast joonest
LAHI = transform(LEST, box(19.3, 55.9, 31.8, 61.2).segmentize(.5))
kaugel = unary_union([p for p in naabrid.geoms if p.area > 4e8]).simplify(3200).buffer(0)
naabrid = unary_union([naabrid.intersection(LAHI.buffer(300)), kaugel.difference(LAHI)]).buffer(0)
V = []
for p in sorted(getattr(naabrid, 'geoms', [naabrid]), key=lambda p: -p.area):
    if p.area < (5e6 if p.intersects(LAHI) else 3e8):
        continue
    for r in [p.exterior, *[h for h in p.interiors if Polygon(h).area > (8e6 if Polygon(h).intersects(LAHI) else 6e8)]]:
        q, x0, y0 = [], 0, 0
        for x, y in list(r.coords)[:-1]:
            a, b = round((x - 36e4) / 100), round((y - 637e4) / 100); q += [a - x0, b - y0]; x0, y0 = a, b
        V.append(q)
(AVA / 'yhis/naabrid.json').write_text(json.dumps(V, separators=(',', ':')) + '\n')
print(len(V), 'kuju,', (AVA / 'yhis/naabrid.json').stat().st_size, 'baiti')
