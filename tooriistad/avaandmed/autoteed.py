#!/usr/bin/env python3
"""Eesti teedevõrk ühe failina: eestiavaandmed/yhis/teed.bin. Selle järgi arvutab külastaja brauser ise teekonna (yhis/teed.js).

Käivitatakse käsitsi, umbes kord aastas (vajab: pip install osmium shapely pyproj numpy scipy):
    python3 -B tooriistad/avaandmed/autoteed.py <kaust OpenStreetMapi .osm.pbf failidega>
Allikas on OpenStreetMap (ruudud N57–N59, E021–E028: osm.download.movisda.io/grid/N58E025-latest.osm.pbf).

Fail on veergude kaupa, arvud on muutuva pikkusega (7 bitti baidis), nihked siksakis, ühik 10 m:
  sõlmi, servi | sõlmede x nihked | y nihked | serva algus (nihe eelmisest) | serva lõpp (nihe algusest) |
  tüüp (0 mõlemas suunas, 1 ainult edasi, 2 praam) | keskmine kiirus km/h, praamil minutid |
  tegeliku pikkuse vahe joone pikkusest | vahepunktide arv | vahepunktide x nihked | y nihked
"""
import collections, glob, json, math, os, re, sys
import numpy as np, osmium, pyproj
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from shapely import contains_xy, prepare
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
KLASS = dict(motorway=0, trunk=1, primary=2, secondary=3, tertiary=4, unclassified=5, residential=6, living_street=7, track=8)
KUNI, KUJU, TUPIK = 7, 12, 400          # metsateed jäävad välja; joone kuju täpsus meetrites; lühemad tupikud jäävad välja, sinna lisab teed.js otse mineku
VAIKE = {0: 110, 1: 90, 2: 90, 3: 90, 4: 80, 5: 70, 6: 40, 7: 20, 8: 20}          # kui piirkiirust ei ole kirjas
SILLUTAMATA = {'gravel', 'unpaved', 'compacted', 'fine_gravel', 'dirt', 'ground', 'sand', 'earth', 'pebblestone', 'grass'}
# Autopraamid: sadamad ja sõidu aeg minutites sõiduplaani järgi. Ootamist ei ole sees.
PRAAMID = [('Virtsu', 23.5131, 58.5735, 'Kuivastu', 23.3945, 58.5747, 27), ('Rohuküla', 23.4247, 58.9053, 'Heltermaa', 23.0465, 58.8662, 75), ('Triigi', 22.7176, 58.5915, 'Sõru', 22.5240, 58.6936, 65),
           ('Rohuküla', 23.4248, 58.9048, 'Sviby', 23.3127, 58.9705, 45), ('Munalaid', 24.1177, 58.2291, 'Kihnu', 24.0199, 58.1411, 60), ('Munalaid', 24.1177, 58.2291, 'Manija', 24.1250, 58.2224, 15), ('Laaksaare', 27.4171, 58.3382, 'Piirissaar', 27.5113, 58.3762, 45)]


def kiirus(klass, haru, piir, kate):
    """Keskmine kiirus km/h. See on lubatust väiksem, sest teel on kurvid, ristmikud ja teised autod."""
    m = re.match(r'\d+', piir or ''); v = int(m[0]) if m else {'EE:urban': 50, 'EE:rural': 90}.get(piir, VAIKE[klass])
    if kate in SILLUTAMATA: v = min(v, {4: 70}.get(klass, 60))
    if haru: v = min(v, 60)
    return max(5, v * (.88 if v >= 80 else .83 if v >= 60 else .68 if v >= 50 else .6))


class Lugeja(osmium.SimpleHandler):
    def __init__(s): super().__init__(); s.teed = {}

    def way(s, w):
        t, h = w.tags, w.tags.get('highway', ''); k = KLASS.get(h.replace('_link', ''))
        if k is None or t.get('area') == 'yes' or t.get('ice_road') == 'yes' or t.get('winter_road') == 'yes' or t.get('motor_vehicle') in ('no', 'private'): return
        if t.get('access') in ('no', 'private') and t.get('motor_vehicle') not in ('yes', 'permissive', 'designated'): return
        try: P = [(n.ref, n.lon, n.lat) for n in w.nodes]
        except osmium.InvalidLocationError: return
        yhes = t.get('oneway'); yhes = 1 if yhes in ('yes', '1', 'true') or t.get('junction') == 'roundabout' or h == 'motorway' else -1 if yhes == '-1' else 0
        # Ruutude piiril on üks tee kahes failis kahe tükina
        o = s.teed.setdefault(w.id, []); ref = [p[0] for p in P]
        if not any([p[0] for p in e[2]] == ref for e in o): o.append((k, yhes, P, kiirus(k, h.endswith('_link'), t.get('maxspeed'), t.get('surface'))))


def maismaa():
    R = []
    for K in json.load(open(os.path.join(AVA, 'yhis/maakonnad.json')))['k']:
        for q in K:
            x = y = 0; r = []
            for i in range(0, len(q), 2): x += q[i]; y += q[i + 1]; r.append((360000 + x * 100, 6370000 + y * 100))
            if len(r) > 3: R.append(Polygon(r).buffer(0))
    return unary_union(R + [Point(507641, 6452466).buffer(1400)])          # Manija on maakondade kaardi jaoks liiga väike


def lihtsam(P, viga):
    if len(P) < 3: return P
    a = np.array(P); d = a[-1] - a[0]; n = np.hypot(*d); q = a[1:-1] - a[0]
    h = np.abs(q[:, 0] * d[1] - q[:, 1] * d[0]) / n if n > 0 else np.hypot(q[:, 0], q[:, 1]); i = int(h.argmax())
    return [P[0], P[-1]] if h[i] <= viga else lihtsam(P[:i + 2], viga)[:-1] + lihtsam(P[i + 1:], viga)


def vark(teed):
    """Kõik teelõigud -> sõlmed ja nendevahelised servad: (a, b, meetrid, aeg edasi, aeg tagasi, praam, joon)."""
    T = pyproj.Transformer.from_crs(4326, 3301, always_xy=True); koht = {}
    for V in teed.values():
        for w in V:
            for r, x, y in w[2]: koht.setdefault(r, (x, y))
    K = list(koht); X, Y = T.transform([koht[k][0] for k in K], [koht[k][1] for k in K]); koht = dict(zip(K, zip(X, Y)))
    maa = maismaa(); ala = maa.buffer(400); prepare(ala); sees = dict(zip(K, contains_xy(ala, X, Y))); G = collections.defaultdict(dict)
    def lisa(a, b, l, t, p=0):
        if b not in G[a] or t < G[a][b][1]: G[a][b] = (l, t, p)
    saared = [q.buffer(100) for q in maa.geoms if q.area > 2e5]; [prepare(q) for q in saared]
    vaike = set()          # väikesaartel on alles ka tänavad ja metsateed, muidu läheks teekond sealt otse üle vee mandrile
    for q in saared:
        if q.area < 2.5e7: vaike |= {k for k, s in zip(K, contains_xy(q, X, Y)) if s}
    for V in teed.values():
        for k, yhes, P, v in V:
            for (a, *_), (b, *_) in zip(P, P[1:]):
                if a == b or not (sees[a] and sees[b]) or k > KUNI and a not in vaike: continue
                l = math.dist(koht[a], koht[b])
                if yhes >= 0: lisa(a, b, l, l / v * 3.6)
                if yhes <= 0: lisa(b, a, l, l / v * 3.6)
    def juppideks():
        """Omavahel ühendatud osad, suurim ees."""
        N = collections.defaultdict(set); nahtud, osad = set(), []
        for a in G:
            for b in G[a]: N[a].add(b); N[b].add(a)
        for s in list(N):
            if s in nahtud: continue
            o, c = [s], []; nahtud.add(s)
            while o:
                u = o.pop(); c.append(u)
                for v in N[u]:
                    if v not in nahtud: nahtud.add(v); o.append(v)
            osad.append(c)
        return N, sorted(osad, key=len, reverse=True)
    saarel = [q for q in saared if q.area < 1.2e8]
    Kk = [u for c in juppideks()[1] if len(c) > 1000 or len(c) > 60 and any(contains_xy(q, *koht[c[0]]) for q in saarel) for u in c]; puu = cKDTree([koht[k] for k in Kk])          # sadam peab olema päris teel, mitte lahtisel jupil
    for a, x1, y1, b, x2, y2, minutid in PRAAMID:
        (d1, i), (d2, j) = puu.query(T.transform(x1, y1)), puu.query(T.transform(x2, y2)); u, v = Kk[i], Kk[j]; l = math.dist(koht[u], koht[v])
        print(f'praam {a}–{b}: sadamast teeni {d1:.0f} ja {d2:.0f} m, {l / 1000:.1f} km')
        if u == v: raise SystemExit('praamil on mõlemad sadamad samas kohas')
        lisa(u, v, l, minutid * 60, 1); lisa(v, u, l, minutid * 60, 1)
    N, osad = juppideks()
    # Ühesuunalised tupikud, kust ei saa tagasi või kuhu ei saa sisse (nende jätk on väljajäetud tänav), lähevad välja
    ix = {u: i for i, u in enumerate(osad[0])}; r = [(ix[a], ix[b]) for a in G if a in ix for b in G[a]]; _, m = connected_components(csr_matrix((np.ones(len(r)), tuple(zip(*r))), shape=(len(ix), len(ix))), connection='strong'); suurim = np.bincount(m).argmax()
    kadus = {u for u, i in ix.items() if m[i] != suurim}
    for a in list(G): G[a] = {b: w for b, w in G[a].items() if b not in kadus and a not in kadus}
    print('ühesuunalisi tupikuid', len(kadus)); N, osad = juppideks(); lyhikesi = 0
    for _ in range(3):          # lühikesed tupiktänavad: otsast esimese ristmikuni
        for u in [u for u in N if len(N[u]) == 1 and u not in vaike]:
            c = [u]; l = 0
            while len(N[c[-1]]) == (1 if len(c) == 1 else 2) and l < TUPIK:
                w = next((w for w in N[c[-1]] if len(c) < 2 or w != c[-2]), None)
                if w is None: break
                l += math.dist(koht[c[-1]], koht[w]); c.append(w)
            if l < TUPIK and len(N[c[-1]]) > 2:
                lyhikesi += 1
                for a, b in zip(c, c[1:]): G[a].pop(b, 0); G[b].pop(a, 0); N[a].discard(b); N[b].discard(a)
    print('lühikesi tupikuid', lyhikesi); G = collections.defaultdict(dict, {a: b for a, b in G.items() if b}); N, osad = juppideks()
    suur = set(osad[0])
    # Eraldi saare teed jäävad alles: siis on selge, et sealt autoga edasi ei saa. Mandri katkised jupid lähevad välja.
    P0 = np.array([koht[u] for u in osad[0]]); lahti = [q for q in saared if not contains_xy(q, P0[:, 0], P0[:, 1]).any()]
    alles = set(suur); eraldi = 0
    for c in osad[1:]:
        if len(c) > 4 and any(contains_xy(q, *koht[c[0]]) for q in lahti): alles |= set(c); eraldi += 1
    print('eraldi saared', [(round(q.centroid.x), round(q.centroid.y), round(q.area / 1e6, 1)) for q in lahti])
    print('ühes tükis', len(suur), 'punkti, eraldi saarte juppe', eraldi, 'välja jäi', len(N) - len(alles))
    def vahepunkt(u):
        if len(N[u]) != 2: return False
        a, b = N[u]; f = lambda p, q: q in G[p]
        return f(a, u) == f(u, b) and f(b, u) == f(u, a) and not any(G[p][q][2] for p, q in ((a, u), (u, a), (b, u), (u, b)) if q in G[p])
    S = [u for u in alles if not vahepunkt(u)]; SS = set(S); E = []
    for u in S:
        for v in N[u]:
            c = [u, v]
            while c[-1] not in SS: c.append(next(w for w in N[c[-1]] if w != c[-2]))
            if c[0] == c[-1] or (c[0], c[1]) > (c[-1], c[-2]): continue
            A = list(zip(c, c[1:])); B = [(q, p) for p, q in A]; f, b = all(q in G[p] for p, q in A), all(q in G[p] for p, q in B)
            if not (f or b): continue
            if not f: c, A, f, b = c[::-1], B[::-1], True, False
            E.append((c[0], c[-1], sum(G[p][q][0] for p, q in A), sum(G[p][q][1] for p, q in A), not b, any(G[p][q][2] for p, q in A), lihtsam([koht[q] for q in c], KUJU)))
    return koht, S, E


def pakk(koht, S, E, fail):
    x0, y0 = 360000, 6370000; q = lambda p: (round((p[0] - x0) / 10), round((p[1] - y0) / 10))
    def voti(p):          # lähedased sõlmed kõrvuti (Mortoni järjekord), siis on nihked väikesed
        x, y = q(p); r = 0
        for i in range(16): r |= (x >> i & 1) << 2 * i | (y >> i & 1) << 2 * i + 1
        return r
    S = sorted(S, key=lambda u: voti(koht[u])); nr = {u: i for i, u in enumerate(S)}; V = [q(koht[u]) for u in S]
    def arv(n, o):
        while n > 127: o.append(n & 127 | 128); n >>= 7
        o.append(n)
    sik = lambda n: 2 * n if n >= 0 else -2 * n - 1; O = [bytearray() for _ in range(11)]; arv(len(S), O[0]); arv(len(E), O[0]); px = py = pa = 0
    for x, y in V: arv(sik(x - px), O[1]); arv(sik(y - py), O[2]); px, py = x, y
    K = []
    for a, b, l, t, yhes, praam, P in E:
        a, b = nr[a], nr[b]; P = [q(p) for p in P[1:-1]]
        if a > b and not yhes: a, b, P = b, a, P[::-1]
        K.append((a, b, l, t, yhes, praam, P))
    for a, b, l, t, yhes, praam, P in sorted(K, key=lambda e: (e[0], e[1], e[2])):
        P = [p for i, p in enumerate(P) if p != ([V[a]] + P)[i]]; Q = [V[a], *P, V[b]]; arv(a - pa, O[3]); pa = a; arv(sik(b - a), O[4]); O[5].append(2 if praam else 1 if yhes else 0)
        O[6].append(max(1, min(255, round(t / 60) if praam else round(l / t * 3.6)))); arv(sik(round(l / 10) - round(sum(math.dist(r, s) for r, s in zip(Q, Q[1:])))), O[7]); arv(len(P), O[8]); (px, py) = V[a]
        for x, y in P: arv(sik(x - px), O[9]); arv(sik(y - py), O[10]); px, py = x, y
    open(fail, 'wb').write(b''.join(O)); print(len(S), 'sõlme', len(E), 'serva', sum(len(e[6]) - 2 for e in E), 'vahepunkti', os.path.getsize(fail), 'baiti')


if __name__ == '__main__':
    L = Lugeja()
    for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.pbf'))): L.apply_file(f, locations=True)
    print(len(L.teed), 'teed'); sys.setrecursionlimit(9999); pakk(*vark(L.teed), os.path.join(AVA, 'yhis/teed.bin'))
