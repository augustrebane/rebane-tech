#!/usr/bin/env python3
"""Balti keti teekond → eestiavaandmed/baltikett/kett.json. Ühekordne töö.
tee.json: teekond linnast linna tänapäeva maanteid mööda (OSRM, OpenStreetMap), linnade järjekord ja lõikude pikkused on Vikipeedia artiklist „Balti kett“.
countries-10m.json: Natural Earth (vaba kasutus), pakett world-atlas.
Kasutus: python3 -I -B tooriistad/avaandmed/baltikett.py <tee.json> <countries-10m.json>"""
import json
import math
import pathlib
import sys

T = json.load(open(sys.argv[1]))
A = json.load(open(sys.argv[2]))
RAAM = (4, 50, 46, 66)


def km(a, b):
    k = math.cos(math.radians((a[1] + b[1]) / 2))
    return math.hypot((a[0] - b[0]) * 111.32 * k, (a[1] - b[1]) * 111.2)


def lihtsusta(P, e):
    """Douglas–Peucker kraadides, pikkuskraad on poole lühem."""
    if len(P) < 3:
        return P
    alles, J = {0, len(P) - 1}, [(0, len(P) - 1)]
    while J:
        a, b = J.pop()
        (x1, y1), (x2, y2) = P[a], P[b]
        dx, dy = (x2 - x1) * .53, y2 - y1
        d = math.hypot(dx, dy)
        parim, k = 0, 0
        for i in range(a + 1, b):
            x, y = (P[i][0] - x1) * .53, P[i][1] - y1
            h = abs(x * dy - y * dx) / d if d else math.hypot(x, y)
            if h > parim:
                parim, k = h, i
        if parim > e:
            alles.add(k)
            J += [(a, k), (k, b)]
    return [P[i] for i in sorted(alles)]


# ---- teekond: pikkus riigiti klapitatud artikli arvudega
def sirgeks(G):
    """Linnadesse sisse ja sama teed tagasi käimine välja, et kilomeetrid kasvaksid järjest."""
    L, P, i = [0], [], 0
    for a, b in zip(G, G[1:]):
        L.append(L[-1] + km(a, b))
    while i < len(G):
        P.append(G[i])
        j = max((j for j in range(i + 1, len(G)) if L[j] - L[i] < 12 and km(G[i], G[j]) < .04), default=i + 1)
        i = max(i + 1, j)
    return P


G, L = sirgeks(T['g']), [0]
for a, b in zip(G, G[1:]):
    L.append(L[-1] + km(a, b))
kus = lambda la, lo: min(range(len(G)), key=lambda i: km(G[i], (lo, la)))
piir1, piir2 = kus(57.9655, 25.5000), min((i for i in range(len(G)) if G[i][1] < 56.35), default=0)
LOIGUD = [(0, piir1, 0, 211.5), (piir1, piir2, 211.5, 473.5), (piir2, len(G) - 1, 473.5, 675.5)]


def kett(i):
    for a, b, x, y in LOIGUD:
        if i <= b:
            return x + (L[i] - L[a]) / (L[b] - L[a]) * (y - x)


alles = lihtsusta(G, .0016)
idx = {tuple(p): i for i, p in reversed(list(enumerate(G)))}
tee = [[round(p[0], 4), round(p[1], 4), round(kett(idx[tuple(p)]), 1)] for p in alles]
NIMI = {'Rīga': ['Riia', 'Riga'], 'Ķoņi': ['Ķoņi'] * 2, 'Vilnius': ['Vilnius'] * 2}
kohad = [[NIMI.get(n, [n, n]), round(G[kus(la, lo)][0], 4), round(G[kus(la, lo)][1], 4), round(kett(kus(la, lo)), 1)] for n, la, lo in T['w']]

# ---- maa: kolm riiki ja naabrid
sc, tr = A['transform']['scale'], A['transform']['translate']
KAAR = []
for k in A['arcs']:
    x = y = 0
    R = []
    for dx, dy in k:
        x, y = x + dx, y + dy
        R.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
    KAAR.append(R)


def ring(r):
    P = []
    for i in r:
        k = KAAR[i] if i >= 0 else KAAR[~i][::-1]
        P += k[1:] if P else k
    return P


def loika(P):
    """Sutherland–Hodgman raami järgi."""
    for t, v, suurem in ((0, RAAM[0], 1), (0, RAAM[2], 0), (1, RAAM[1], 1), (1, RAAM[3], 0)):
        sees = lambda p: p[t] >= v if suurem else p[t] <= v
        V = []
        for i, b in enumerate(P):
            a = P[i - 1]
            if sees(a) != sees(b):
                f = (v - a[t]) / (b[t] - a[t])
                V.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
            if sees(b):
                V.append(b)
        P = V
        if not P:
            return []
    return P


RIIGID = {'233': 'E', '428': 'L', '440': 'D'}
maad = {'E': [], 'L': [], 'D': [], 'x': []}
for g in A['objects']['countries']['geometries']:
    for osa in g.get('arcs', []) if g['type'] == 'MultiPolygon' else [g.get('arcs', [])] if g['type'] == 'Polygon' else []:
        P = loika(ring(osa[0]))
        t = RIIGID.get(str(g.get('id')), 'x')
        if len(P) < 4 or (max(p[0] for p in P) - min(p[0] for p in P)) * (max(p[1] for p in P) - min(p[1] for p in P)) < (.003 if t != 'x' else .05):
            continue
        P = lihtsusta(P, .005 if t != 'x' else .02)
        maad[t].append([round(v, 3) for p in P for v in p])
f = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed/baltikett/kett.json'
f.parent.mkdir(exist_ok=True)
f.write_text(json.dumps({'tee': tee, 'kohad': kohad, 'maad': maad}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(tee), 'punkti', [(k[0][0], k[3]) for k in kohad], f.stat().st_size // 1024, 'KB', {k: len(v) for k, v in maad.items()})
