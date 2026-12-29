#!/usr/bin/env python3
"""Teeb lehe „Kuhu voolab vihmapiisk" andmefaili eestiavaandmed/vihmapiisk/joed.json. Jõed muutuvad harva: käivita käsitsi, umbes kord aastas.

  python3 -B tooriistad/avaandmed/joed.py [allalaaditud failide kaust]      vajab teeki shapely

Allikad: Keskkonnaagentuuri vooluveekogude teljed kõrgustega ja järved (EELIS), Maa- ja Ruumiameti asustusüksuste piirid (rannajoon).
Kuidas tee leitakse: iga joon lõpeb teisel joonel, järves või meres. Järvest edasi viib selle väljavool. Kui andmetes on vahe, valime lähima joone, mis on samal kõrgusel või madalamal ja jõuab ise mereni.
Väljund: { jarved: [nimi, ...], L: [[nimi, meri, järgmine joon, mitmes punkt seal, järv vahel, ülesvoolu km, pikkus km, [x, y, ...]], ...], maa: read }
  meri: 0 Soome laht, 1 Väinameri, 2 Liivi laht, 3 Läänemere avaosa, 4 Läti kaudu Liivi laht, 5 Ülemiste järv (joogivesi), 6 kaob maa alla või jääb järve. Punktid on 10 m ühikutes vahena eelmisest, algus x 365000, y 6635000.
  maa: 500 m ruudud ridade kaupa, [väärtus, mitu ruutu, ...]: 0 meri, 1 Peipsi, 2 Võrtsjärv, 3 ja rohkem maismaa osad (3 on mandri osa).
  osa: kui suure osa Eesti pinnast vesi voolab igasse merre (koodid 0–6), protsentides."""
import collections, json, math, os, sys, urllib.request
from statistics import median
from shapely.geometry import LineString, Point, Polygon, shape
from shapely.ops import unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

SIIN = os.path.dirname(os.path.abspath(__file__)); VALJA = os.path.join(SIIN, '../../eestiavaandmed/vihmapiisk/joed.json')
WFS = 'https://gsavalik.envir.ee/geoserver/wfs?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&srsName=EPSG:3301&typeNames='
KIHID = {'joed': 'etak_tuletis:eelis_tervikvooluveed_pohiteljed', 'kr_jarv': 'eelis:kr_jarv', 'asulad': 'ehak:asustusyksuste_piirid'}
X0, Y1 = 365000, 6635000


def lae(nimi, kaust):
    tee = os.path.join(kaust, nimi + '.json')
    if not os.path.exists(tee): urllib.request.urlretrieve(WFS + KIHID[nimi], tee)
    return json.load(open(tee, encoding='utf-8'))['features']


def laht(x, y):
    """Milline meri on selle rannapunkti ees (L-EST97). Sama jaotus on failis vihmapiisk/leht.js."""
    if x > 477500 and y > 6555000: return 0                                              # Põõsaspeast itta
    if x < 388500 and y < 6500000 or x < 404000 and 6472000 < y < 6500000: return 3 if x < 392500 - max(0, 6455000 - y) * .35 or y > 6472000 else 2    # Saaremaa lääne- ja looderannik
    if x < 418000 and y >= 6480000 and y < 6500000 or x < 412000 and y >= 6500000 or y > 6538000 and x < 434000 or y > 6556000: return 3    # Hiiumaa lääne- ja põhjarannik, Osmussaar
    if y > 6494000 or x > 440000 and y > 6486000 or x > 462000 and y > 6476000 and x < 480000: return 1    # Hiiumaa, Saaremaa ja mandri vahel
    return 2


def main(kaust):
    # ---------- jooned allavoolu ----------
    L = []
    for f in lae('joed', kaust):
        g = f['geometry']; P = []
        for l in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']): P += [tuple(p[:3]) for p in l]
        Z = [q[2] for q in P if q[2]]      # mõnel punktil puudub kõrgus (0)
        if len(P) < 2 or not Z: continue
        n = max(4, len(Z) // 5)
        if median(Z[:n]) < median(Z[-n:]) - .5: P, Z = P[::-1], Z[::-1]
        z0, z1 = median(Z[:8]), median(Z[-4:])
        p = f['properties']; L.append(dict(n=(p['nimetus'] or 'nimeta ' + p['kkr_tyyp_tekst'].lower()).split(' / ')[0], z0=z0, z1=z1, P=[q for q in P if q[2]], g=LineString([q[:2] for q in P]).simplify(6), a=None, j=None))
    nr = lambda nimi, pikim=True: max((l['g'].length, i) for i, l in enumerate(L) if l['n'] == nimi)[1]
    T = STRtree([l['g'] for l in L]); NARVA, EMA = nr('Narva jõgi'), nr('Emajõgi')
    lopp = lambda l: Point(l['g'].coords[-1])
    for i, l in enumerate(L):
        e = lopp(l); b = None; R = 80 if l['z1'] < 2.2 or l['z1'] < 34.6 and l['g'].length > 2e4 else 350
        for j in T.query(e.buffer(R)):
            if j == i or L[j]['z1'] >= l['z1'] + .7: continue
            d = L[j]['g'].distance(e)
            if d >= R: continue
            s = L[j]['g'].project(e)
            if L[j]['g'].length - s < 30 and L[j]['g'].length < l['g'].length and lopp(L[j]).distance(e) < R: continue
            if b is None or (d, -L[j]['g'].length) < (b[1], -L[b[0]]['g'].length): b = (int(j), d, s)
        l['a'] = b and (b[0], b[2])
    # ---------- järved ----------
    J = [(f['properties']['nimi'], shape(f['geometry']).simplify(25).buffer(0)) for f in lae('kr_jarv', kaust)]; TJ = STRtree([j[1] for j in J]); valja = {}
    for i, l in enumerate(L):
        if l['a']: continue
        e = lopp(l); q = [j for j in TJ.query(e.buffer(700)) if J[j][1].distance(e) < (700 if J[j][1].area > 2e8 else 120)]
        if not q: continue
        j = max(q, key=lambda j: J[j][1].area); nimi, P = J[j]; P = P.simplify(60) if P.area > 1e6 else P
        if j not in valja:
            c = [((Point(L[k]['g'].coords[0]).distance(P) < 400, L[k]['g'].length, int(k))) for k in T.query(P.buffer(150)) if L[k]['g'].distance(P) <= 150 and lopp(L[k]).distance(P) > 200]
            valja[j] = NARVA if nimi in ('Narva veehoidla', 'Peipsi järv') else max(c)[2] if c else None
        k = valja[j]; l['j'] = nimi.split(' / ')[0].split(' (')[0]
        if k is None or k == i: continue
        g = L[k]['g']; s = 0
        for q in range(int(g.length // 200) + 2):
            v = min(g.length, q * 200)
            if P.distance(g.interpolate(v)) < 150: s = v
        l['a'] = (k, s)
    for i, l in enumerate(L):      # Peipsi ja Võrtsjärve kaldal lõpevad jooned mõnikord enne järve
        x, y = l['g'].coords[-1]
        if not l['a'] and i != NARVA and 28.5 < l['z1'] < 32.5 and x > 668000 and y > 6420000: l['a'], l['j'] = (NARVA, 0), 'Peipsi järv'
        if not l['a'] and 32.5 < l['z1'] < 35 and 605000 < x < 626000 and 6438000 < y < 6480000: l['a'], l['j'] = (EMA, 0), 'Võrtsjärv'
    # Põhjarannikul kukub oja klindilt otse merre: lõpp on kõrgel, aga rand on kohe kõrval
    osad = unary_union([shape(f['geometry']).simplify(60).buffer(5) for f in lae('asulad', kaust)]); rand = unary_union([p.exterior for p in getattr(osad, 'geoms', [osad])])
    for l in L:
        e = lopp(l); l['rand'] = not l['a'] and not l['j'] and 478000 < e.x < 735000 and e.y > 6555000 and rand.distance(e) < 700
    # ---------- kuhu jõuab ----------
    LATI = {'Koiva jõgi', 'Pedetsi jõgi', 'Ruhja jõgi'}

    def tee(i):
        R, seen = [], set()
        while i is not None and i not in seen:
            seen.add(i); R.append(i); i = L[i]['a'][0] if L[i]['a'] else None
        return R, i is None

    def ots(i):
        R, ok = tee(i); l = L[R[-1]]
        if not ok: return None
        if l['j'] == 'Ülemiste järv': return 5
        if l['z1'] < 2.2 or l['rand']: return laht(*l['g'].coords[-1])
        return 4 if l['n'] in LATI else None
    parandatud = 0
    for kord in range(6):
        K = [ots(i) for i in range(len(L))]; halvad = {}
        for i, k in enumerate(K):
            if k is None:
                R, ok = tee(i); r = R[-1] if ok else min(R, key=lambda q: L[q]['z1']); halvad[r] = 1
        if not halvad: break
        for i in sorted(halvad, key=lambda i: L[i]['z1']):
            l = L[i]; e = lopp(l); b = None
            for j in T.query(e.buffer(7000)):
                if K[j] is None or L[j]['g'].distance(e) > 7000 or i in tee(int(j))[0]: continue
                g = L[j]['g']; s = g.project(e); d = g.distance(e); z = min(L[j]['P'], key=lambda q: (q[0] - e.x) ** 2 + (q[1] - e.y) ** 2)[2]
                if z > l['z1'] + (1.5 if kord < 3 else 6): continue
                if b is None or d < b[1]: b = (int(j), d, s)
            if b: l['a'] = (b[0], b[2]); parandatud += 1
    K = [ots(i) for i in range(len(L))]; print('jooni', len(L), 'parandatud vahesid', parandatud, 'lõpud', collections.Counter(K), 'jäid', [(L[i]['n'], round(L[i]['z1'], 1)) for i, k in enumerate(K) if k is None][:20])
    # ---------- ülesvoolu pikkus ----------
    up = [l['g'].length / 1000 for l in L]; tuleb = collections.Counter(l['a'][0] for l in L if l['a']); q = [i for i in range(len(L)) if not tuleb[i]]
    while q:
        i = q.pop()
        if L[i]['a']:
            k = L[i]['a'][0]; up[k] += up[i]; tuleb[k] -= 1
            if not tuleb[k]: q.append(k)
    # ---------- maismaa 500 m ruudustik: kus on meri ja milline osa maismaast see on ----------
    suured = [unary_union([g for n, g in J if n == nimi]).buffer(150) for nimi in ('Peipsi järv', 'Võrtsjärv')]
    osad = sorted([Polygon(p.exterior) for p in getattr(osad, 'geoms', [osad]) if p.area > 2e5], key=lambda p: -p.area); W, H = 752, 520; G = [[0] * W for _ in range(H)]
    if len(osad) > 200: osad = osad[:200]
    for n, p in enumerate(osad):
        pp = prep(p); x0, y0, x1, y1 = p.bounds
        for r in range(max(0, int((Y1 - y1) // 500)), min(H, int((Y1 - y0) // 500) + 1)):
            for c in range(max(0, int((x0 - X0) // 500)), min(W, int((x1 - X0) // 500) + 1)):
                if pp.contains(Point(X0 + c * 500 + 250, Y1 - r * 500 - 250)): G[r][c] = n + 3
    for n, p in enumerate(suured):
        pp = prep(p); x0, y0, x1, y1 = p.bounds
        for r in range(int((Y1 - y1) // 500), int((Y1 - y0) // 500) + 1):
            for c in range(int((x0 - X0) // 500), min(W, int((x1 - X0) // 500) + 1)):
                if pp.contains(Point(X0 + c * 500 + 250, Y1 - r * 500 - 250)): G[r][c] = n + 1
    read = []
    for r in G:
        o = []
        for v in r:
            if o and o[-2] == v: o[-1] += 1
            else: o += [v, 1]
        read.append(o)
    lahim = collections.Counter()
    for r in range(0, H, 2):
        for c in range(0, W, 2):
            if G[r][c] >= 3: k = K[int(T.nearest(Point(X0 + c * 500 + 250, Y1 - r * 500 - 250)))]; lahim[6 if k is None else k] += 1
    osa = [round(100 * lahim[k] / sum(lahim.values()), 1) for k in range(7)]; print('pindala järgi', osa)
    # ---------- fail ----------
    jarved, out = [], []
    P = [[(round((x - X0) / 10), round((Y1 - y) / 10)) for x, y in l['g'].simplify(35).coords] for l in L]
    for i, l in enumerate(L):
        d, px, py = [], 0, 0
        for x, y in P[i]: d += [x - px, y - py]; px, py = x, y
        k = v = jn = -1
        if l['a']:
            k, s = l['a']; p = L[k]['g'].interpolate(s); x, y = (p.x - X0) / 10, (Y1 - p.y) / 10; v = min(range(len(P[k])), key=lambda n: (P[k][n][0] - x) ** 2 + (P[k][n][1] - y) ** 2)
        if l['j']:
            if l['j'] not in jarved: jarved.append(l['j'])
            jn = jarved.index(l['j'])
        out.append([l['n'], 6 if K[i] is None else K[i], k, v, jn, round(up[i]), round(l['g'].length / 1000, 2), d])
    os.makedirs(os.path.dirname(VALJA), exist_ok=True); json.dump({'osa': osa, 'jarved': jarved, 'L': out, 'maa': read}, open(VALJA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print(os.path.getsize(VALJA) // 1024, 'KB, maismaa osi', len(osad), 'järvi', len(jarved))


if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '.')
