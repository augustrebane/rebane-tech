#!/usr/bin/env python3
"""Mis metsas mõni söögiseen kasvab → eestiavaandmed/seenekaart/seenekaart.json ja metsad.webp. Kord aastas.
Seeneleiud: GBIF (leidjate nimesid ei küsi). Mets: metsaregistri eraldised (Keskkonnaagentuur) 10 km ruutude kaupa.
Arvutus: iga leiukoht saab metsaeraldise, mille sisse see jääb. Eraldise hinne on kolme suhte korrutis: kui palju sagedamini on seent leitud sellise peapuuliigi, kasvukohatüübi ja vanusega metsast, kui sellist metsa üldse on.
Hea mets on see neljandik Eesti metsast, mille hinne on kõige kõrgem. Kontroll: viiendik leidudest jääb arvutusest välja ja vaatame, mitu neist on heas metsas.
Kasutus: PYTHONPATH=<numpy, shapely, pyproj, pillow> python3 -B tooriistad/avaandmed/seenekaart.py <töökaust>"""
import bisect
import collections
import concurrent.futures
import glob
import json
import math
import os
import pathlib
import random
import sys
import time
import urllib.parse
import urllib.request

import numpy as np
import shapely
import shapely.prepared
from PIL import Image
from pyproj import Transformer

KAUST = pathlib.Path(sys.argv[1])
SIHT = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed'
GBIF = 'https://api.gbif.org/v1/occurrence/search?'
WFS = 'https://gsavalik.envir.ee/geoserver/metsaregister/wfs?'
SEENED = {'kukeseen': 5249504, 'lehter': 2554536, 'kivipuravik': 5954958, 'kasepuravik': 9141390, 'haavapuravik': 2524513, 'voitatik': 7777157, 'kuuseriisikas': 7925734, 'porgandriisikas': 5248629,
          'kitsemampel': 2529415, 'narmik': 2554716, 'sirmik': 8914748, 'musttorbik': 2554662}
X0, Y0, LAI, KORGE, SILU = 370000, 6370000, 370, 250, 25


def kysi(u, aeg=90):
    for k in range(4):
        try:
            return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'avaandmed/1.0'}), timeout=aeg))
        except Exception as e:
            v = e
            time.sleep(2 + 3 * k)
    raise v


def leiud():
    """{seen: [[pikkuskraad, laiuskraad, määramatus m, kuupäev], …]}"""
    f = KAUST / 'leiud.json'
    if f.exists():
        return json.load(open(f))

    def yks(n):
        o, i = [], 0
        while True:
            d = kysi(GBIF + urllib.parse.urlencode(dict(country='EE', taxonKey=SEENED[n], hasCoordinate='true', limit=300, offset=i)))
            o += [[round(r['decimalLongitude'], 6), round(r['decimalLatitude'], 6), r.get('coordinateUncertaintyInMeters'), (r.get('eventDate') or '')[:10]] for r in d['results']]
            i += 300
            if d['endOfRecords']:
                return n, o
    with concurrent.futures.ThreadPoolExecutor(3) as t:
        D = dict(t.map(yks, SEENED))
    json.dump(D, open(f, 'w'))
    return D


def vanus(v):
    return -1 if v is None else 0 if v < 20 else 1 if v < 40 else 2 if v < 60 else 3 if v < 90 else 4


def ruut(a):
    """Ühe 10 km ruudu metsad: hektarid kilomeetriruudu ja metsa liigi kaupa ning see, mis metsas on leiukohad."""
    X, Y, P = a
    f = KAUST / 'ruut' / f'{X}_{Y}.json'
    if f.exists():
        return
    d = kysi(WFS + urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', typeNames='metsaregister:eraldis', outputFormat='application/json', srsName='EPSG:3301',
                                               propertyName='pindala,kasvukoht_kood,peapuuliik_kood,keskm_vanus,shape', cql_filter=f'BBOX(shape,{Y},{X},{Y + 10000},{X + 10000})')))
    C, S = collections.defaultdict(float), []
    for z in d['features']:
        g, p = z['geometry'], z['properties']
        if not g:
            continue
        A = np.asarray(g['coordinates'][0][0] if g['type'] == 'MultiPolygon' else g['coordinates'][0], dtype=float)[:, :2]
        if A[0, 0] > 5e6:
            A = A[:, ::-1]
        x, y = A.mean(0)
        k = (p['kasvukoht_kood'] or '', p['peapuuliik_kood'] or '', vanus(p['keskm_vanus']))
        if X <= x < X + 10000 and Y <= y < Y + 10000:
            C[(int(x // 1000), int(y // 1000), *k)] += float(p['pindala'] or 0)
        lo, hi = A.min(0), A.max(0)
        L = [q for q in P if lo[0] <= q[1] <= hi[0] and lo[1] <= q[2] <= hi[1]]
        if L:
            K = shapely.Polygon(A)
            S += [[q[0], *k] for q in L if K.contains(shapely.Point(q[1], q[2]))]
    json.dump(dict(n=len(d['features']), c=[[*k, round(v, 2)] for k, v in C.items()], s=S), open(f, 'w'))


def main():
    random.seed(4)
    D, TR = leiud(), Transformer.from_crs(4326, 3301, always_xy=True)
    L = [(n, *TR.transform(a[0], a[1]), a) for n, o in D.items() for a in o]
    os.makedirs(KAUST / 'ruut', exist_ok=True)
    R = [(x, y, [(i, q[1], q[2]) for i, q in enumerate(L) if x <= q[1] < x + 10000 and y <= q[2] < y + 10000]) for x in range(370000, 740000, 10000) for y in range(6370000, 6620000, 10000)]
    with concurrent.futures.ThreadPoolExecutor(3) as t:
        list(t.map(ruut, R))
    B, RUUT, MUST = collections.Counter(), collections.defaultdict(list), {}
    for f in glob.glob(str(KAUST / 'ruut' / '*.json')):
        d = json.load(open(f))
        for x, y, k, p, v, ha in d['c']:
            B[(k, p, v)] += ha
            RUUT[(x - X0 // 1000, y - Y0 // 1000)].append(((k, p, v), ha))
        for s in d['s']:
            MUST[s[0]] = tuple(s[1:4])
    KOKKU = sum(B.values())
    OSA = [collections.Counter(), collections.Counter(), collections.Counter()]
    for t, h in B.items():
        for j in range(3):
            OSA[j][t[j]] += h / KOKKU
    KOHAD = collections.defaultdict(dict)          # seen → {koht umbes 100 m täpsusega: metsa liik}
    for i, t in MUST.items():
        n, _, _, a = L[i]
        if a[2] is None or a[2] <= 300:
            KOHAD[n].setdefault((round(a[0], 3), round(a[1], 3)), t)

    def kaal(X):
        W = []
        for j in range(3):
            C = collections.Counter(t[j] for t in X)
            W.append({q: round(math.log(max(.02, (C[q] + SILU * b) / (len(X) + SILU) / b)), 2) for q, b in OSA[j].items()})
        return W

    def hinne(W, t):
        return sum(W[j].get(t[j], -1) for j in range(3))

    def piirid(W, *Q):
        Z, s, o = sorted((hinne(W, t), h) for t, h in B.items()), 0, []
        for z, h in Z:
            while len(o) < len(Q) and s + h >= Q[len(o)] * KOKKU:
                o.append(round(z, 2))
            s += h
        return o

    VALD = json.load(open(SIHT / 'rahvastik' / 'piirid.json', encoding='utf-8'))['k']
    OV = {}
    for n, P in VALD.items():
        for q in P:
            x, y, o = 360000, 6370000, []
            for i in range(0, len(q), 2):
                x += q[i] * 100
                y += q[i + 1] * 100
                o.append((x, y))
            K = shapely.prepared.prep(shapely.Polygon(o).buffer(0))
            x0, y0, x1, y1 = shapely.Polygon(o).bounds
            for i in range(int(x0 // 1000), int(x1 // 1000) + 1):
                for j in range(int(y0 // 1000), int(y1 // 1000) + 1):
                    if K.contains(shapely.Point(i * 1000 + 500, j * 1000 + 500)):
                        OV[(i - X0 // 1000, j - Y0 // 1000)] = n
    PILT, S = np.zeros((KORGE * 3, LAI * 4), np.uint8), []
    for nr, n in enumerate(SEENED):
        X = list(KOHAD[n].values())
        W = kaal(X)
        q50, q75 = piirid(W, .5, .75)
        random.shuffle(X)
        hea = 0
        for k in range(5):
            w = kaal([x for i, x in enumerate(X) if i % 5 != k])
            z = piirid(w, .75)[0]
            hea += sum(hinne(w, t) >= z for t in X[k::5])
        V, M = collections.Counter(), collections.Counter()
        for (i, j), A in RUUT.items():
            h = sum(ha for t, ha in A if hinne(W, t) >= q75)
            if 0 <= i < LAI and 0 <= j < KORGE:
                PILT[(nr // 4) * KORGE + KORGE - 1 - j, (nr % 4) * LAI + i] = min(15, round(h / 100 * 15)) * 17
            if (i, j) in OV:
                V[OV[(i, j)]] += h
        for v in OV.values():
            M[v] += 100
        jaotus = lambda j: [[q, round(100 * v / len(X)), round(100 * OSA[j][q])] for q, v in collections.Counter(t[j] for t in X).most_common(4)]
        T = sorted({(int(x // 1000) - X0 // 1000, int(y // 1000) - Y0 // 1000) for m, x, y, a in L if m == n and (a[2] is None or a[2] <= 1000) and any((int(x // 1000) - X0 // 1000 + i, int(y // 1000) - Y0 // 1000 + j) in OV for i in (-1, 0, 1) for j in (-1, 0, 1))})   # merre märgitud leiud jäävad välja
        S.append(dict(k=n, n=len(X), hea=round(100 * hea / len(X)), puu=jaotus(1), muld=jaotus(0), W=W, q=[q50, q75], v=sorted(([a, round(100 * h / M[a])] for a, h in V.items() if M[a] >= 5000), key=lambda q: -q[1])[:6], P=[c for p in T for c in p]))
        print(n, 'metsas', len(X), 'kohti', len(T), 'heas metsas', S[-1]['hea'], S[-1]['puu'][:2], S[-1]['v'][:3])
    (SIHT / 'seenekaart').mkdir(exist_ok=True)
    Image.fromarray(PILT, 'L').save(SIHT / 'seenekaart' / 'metsad.webp', lossless=True, quality=100, method=6)
    json.dump(dict(seis=time.strftime('%Y-%m-%d'), x0=X0, y0=Y0, w=LAI, h=KORGE, S=S), open(SIHT / 'seenekaart' / 'seenekaart.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


main()
