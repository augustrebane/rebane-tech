#!/usr/bin/env python3
"""EMO lehe alad: teeb faili emoalad.cjs ruutudest pindalad ja kirjutab eestiavaandmed/emo/alad.json (haigla nimi -> [tooni number, hulknurgad], iga hulknurk on väline ring ja augud; ühik 100 m, nihe eelmisest punktist).
Käivitamine: vaata faili emoalad.cjs algust. Vajab: pip install numpy shapely scipy pyproj osmium"""
import json, os, sys
import numpy as np
from scipy.ndimage import gaussian_filter, zoom
from shapely import coverage_simplify, make_valid
from shapely.geometry import box
from shapely.ops import unary_union
from teed import AVA, maismaa

R = json.load(open(sys.argv[1])); s = R['samm'] / 5; X = []
for v in R['v']:          # sõiduaeg ühte haiglasse: silutud ja 300 m sammuga, siis ei ole piir sakiline
    a = np.array([np.nan if q is None else q for q in v], float).reshape(R['k'], R['w']); on = ~np.isnan(a); X.append(zoom(gaussian_filter(np.where(on, a, 0), 1.1) / np.maximum(gaussian_filter(on.astype(float), 1.1), 1e-6), 5, order=1, grid_mode=True, mode='nearest'))
V = np.argmin(X, axis=0); V[zoom(on.astype(np.uint8), 5, order=0, grid_mode=True, mode='nearest') == 0] = -1; x0, y0 = R['x'] - R['samm'] / 2, R['y'] - R['samm'] / 2; A = []
for h in range(len(R['nimed'])):
    K = []
    for j in range(V.shape[0]):          # iga rea järjestikused ruudud ühe ristkülikuna
        d = np.flatnonzero(np.diff(np.r_[0, V[j] == h, 0])); K += [box(x0 + a * s, y0 + j * s, x0 + b * s, y0 + j * s + s) for a, b in zip(d[::2], d[1::2])]
    A.append(unary_union(K))
maa = maismaa(); F = {}; A = [make_valid(g) for g in coverage_simplify(A, 500)]; N = [{j for j, b in enumerate(A) if j != i and a.distance(b) < 400} for i, a in enumerate(A)]
def varvi(T):          # neli tooni nii, et kõrvuti alad ei ole ühte värvi
    if len(T) == len(A): return T
    return next((r for v in range(4) if all(T[j] != v for j in N[len(T)] if j < len(T)) and (r := varvi(T + [v]))), None)
T = varvi([])
for n, g, toon in zip(R['nimed'], A, T):
    g = g.intersection(maa); L = []
    for p in sorted(getattr(g, 'geoms', [g]), key=lambda p: -p.area):
        if p.geom_type != 'Polygon' or p.area < 1e6: continue
        ringid = []
        for r in (p.exterior, *p.interiors):
            K = []; x = y = 0
            for a, b in r.simplify(60).coords[:-1]: a, b = round((a - 360000) / 100), round((b - 6370000) / 100); K += [a - x, b - y]; x, y = a, b
            if len(K) >= 6: ringid.append(K)
        L.append(ringid)
    F[n] = [toon, L]; print(n, 'toon', toon, round(sum(p.area for p in getattr(g, 'geoms', [g])) / 1e6), 'km²', len(L), 'tükki')
f = os.path.join(AVA, 'emo/alad.json'); open(f, 'w', encoding='utf-8').write(json.dumps(F, ensure_ascii=False, separators=(',', ':')) + '\n'); print(os.path.getsize(f), 'baiti')
