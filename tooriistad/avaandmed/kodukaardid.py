#!/usr/bin/env python3
"""Lehtede linnakasv, tanavad, rahvamaed ja veeaares andmed. Käivitatakse käsitsi, umbes kord aastas:
    python3 -B tooriistad/avaandmed/kodukaardid.py <kaust toorandmetega> [leht …]      (vajab: numpy, shapely)

Toorandmed ja allikad:
  dl/majad/<linn>_*.json   hooned: kese, pind, esmase kasutuse aasta, liik, seisund. Maa- ja Ruumiamet, ETAK hooned ja Ehitisregister
  toor/linnad.json         linnade piirid: Maa- ja Ruumiamet
  dl/teed/<linn>_*.json    teed ja tänavad: ETAK
  rahvas.pkl               2021. aasta rahvaloendus 1 km ruutudes (Eurostat, GISCO) koos kaugusega mereni, järveni (vähemalt 10 ha) ja jõeni (EELIS)
Vaikimisi aastad: registris on paljudel majadel üks ja sama väljamõeldud aasta (näiteks Tartus 1977). Need loeme teadmata aastaks: loend majad/taide.json ja aastad,
kus maju on naaberaastatega võrreldes üle viie korra rohkem.
"""
import collections, glob, json, os, pickle, re, sys
import numpy as np

AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed'); K = sys.argv[1].rstrip('/') + '/'
LINNAD = ['Tallinn', 'Tartu', 'Narva', 'Pärnu', 'Kohtla-Järve', 'Viljandi', 'Rakvere', 'Maardu', 'Kuressaare', 'Sillamäe', 'Valga', 'Võru', 'Jõhvi', 'Haapsalu', 'Keila', 'Paide', 'Elva', 'Põlva', 'Jõgeva', 'Türi', 'Tapa', 'Rapla', 'Põltsamaa', 'Kärdla', 'Otepää']


def salvesta(leht, nimi, d):
    os.makedirs(os.path.join(AVA, leht), exist_ok=True); f = os.path.join(AVA, leht, nimi)
    if isinstance(d, bytes): open(f, 'wb').write(d)
    else:
        with open(f, 'w', encoding='utf-8') as v: json.dump(d, v, ensure_ascii=False, separators=(',', ':'))
    print(leht, nimi, os.path.getsize(f))


def linnakasv():
    import shapely; from shapely.geometry import shape
    F = json.load(open(K + 'toor/linnad.json')); F = F['features'] if isinstance(F, dict) else F; P = {f['properties']['nimi']: shape(f['geometry']).buffer(0) for f in F}; T = json.load(open(os.path.join(AVA, 'majad/taide.json'))); O = []
    for n in LINNAD:
        g = P.get(n + ' linn') or P[n]; om = next(f['properties']['omavalitsus'] for f in F if f['properties']['nimi'] in (n + ' linn', n)); R = {}
        for f in glob.glob(f'{K}dl/majad/{n}_*.json'):
            for r in json.load(open(f)): R[r[6]] = r
        R = list(R.values()); X = np.array([r[:2] for r in R]); shapely.prepare(g); R = [r for r, k in zip(R, shapely.contains_xy(g, X[:, 0], X[:, 1])) if k and r[5] in (None, 'Olemas', 'Püstitamisel') and r[2] > 15]
        a = np.array([int(r[3]) if str(r[3] or '').isdigit() and 1200 < int(r[3]) <= 2026 else 0 for r in R]); C = collections.Counter(a[a > 0].tolist()); v = {y for k, L in T.items() if k.split('|')[0] == om and (n == 'Tallinn' or '|' not in k or k.split('|')[1].replace(' linn', '') == n or 'linnaosa' in k) for y in L}
        v |= {y for y, k in C.items() if k > 24 and k > 5 * max(4, np.median([C.get(y + d, 0) for d in range(-6, 7) if d])) and k > .012 * sum(C.values())}; a[np.isin(a, list(v))] = 0
        # teadmata aastaga kuurid jäävad välja; majad, mille liik on teada, aga aasta mitte, on joonisel hallid
        i = [k for k, r in enumerate(R) if a[k] or r[4] or r[2] > 60]; i.sort(key=lambda k: a[k] or 9999); x0, y0, x1, y1 = [round(t) for t in g.bounds]; b = np.zeros((len(i), 6), np.uint8)
        for k, j in enumerate(i):
            x, y = round(R[j][0]) - x0, round(R[j][1]) - y0; b[k] = [x >> 8, x & 255, y >> 8, y & 255, max(0, min(226, a[j] - 1800)) if a[j] else 255, max(3, min(255, round(R[j][2] ** .5)))]
        J = []
        for q in getattr(g.simplify(12), 'geoms', [g.simplify(12)]):
            x = y = 0; L = []
            for p in q.exterior.coords: u, w = round((p[0] - x0) / 10), round((p[1] - y0) / 10); L += [u - x, w - y]; x, y = u, w
            J.append(L)
        t = tahis(n); salvesta('linnakasv', t + '.bin', b.tobytes()); teada = int((a[i] > 0).sum()); w = np.array([R[j][2] for j in i]); s = a[i] > 0
        # keskkoht: suurem osa majadest, mitte linna piirid
        xy = np.array([R[j][:2] for j in i]); q = [np.percentile(xy[:, 0], 3), np.percentile(xy[:, 1], 3), np.percentile(xy[:, 0], 97), np.percentile(xy[:, 1], 97)]
        O.append(dict(id=t, n=n, x=x0, y=y0, raam=[round(z) for z in q], piir=J, maju=len(i), teada=teada, vaike=sorted(int(z) for z in v if C.get(z)))); print(n, len(R), len(i), 'aasta teada', teada, 'vaikimisi', {z: C[z] for z in sorted(v) if C.get(z)})
    salvesta('linnakasv', 'linnad.json', O)


def tahis(n): return ''.join({'ä': 'a', 'ö': 'o', 'ü': 'u', 'õ': 'o', '-': ''}.get(s, s) for s in n.lower())


def taisnimi(n):              # kaardinimi „Võidu“ → „Võidu tänav“, „Pärnu mnt“ → „Pärnu maantee“
    n = n.replace(' mnt', ' maantee').replace(' pst', ' puiestee'); return n if n.endswith(('tee', 'tänav')) else n + ' tänav'


def tanavad():
    # dl/teed/<linn>_*.json: ETAK teed [id, tüüp, nimi, joon]; tüübid: 10 põhi-, 20 tugi-, 30 kõrvalmaantee, 40 ramp, 50 tänav. Hooviteed, rajad ja kergliiklusteed jäävad välja.
    import shapely; from shapely.geometry import shape, MultiLineString; from shapely.ops import linemerge
    F = json.load(open(K + 'toor/linnad.json')); F = F['features'] if isinstance(F, dict) else F; O = []
    for f in F:
        n = f['properties']['nimi'].replace(' linn', ''); g = shape(f['geometry']).buffer(0); R = {}
        for q in glob.glob(f'{K}dl/teed/{n}_*.json'):
            for r in json.load(open(q)): R[r[0]] = r
        R = [(r[1], r[2], shape(r[3]).intersection(g)) for r in R.values() if r[1] in (10, 20, 30, 40, 50)]; R = [r for r in R if r[2].length > 0]
        if not R: print('EI OLE', n); continue
        N = collections.Counter(); loik = lambda G: [q for q in getattr(G, 'geoms', [G]) if q.geom_type == 'LineString']
        for v, nimi, G in R:
            if nimi: N[nimi] += G.length
        x0, y0, x1, y1 = [round(v) for v in g.bounds]; L = []; P = np.array([p for r in R for l in loik(r[2]) for p in l.coords]); kx, ky = np.median(P, axis=0)
        for suur in (1, 0):
            G = linemerge([l for v, _, h in R if (v < 45) == bool(suur) for l in loik(h)])
            for l in loik(G.simplify(7)) if not G.is_empty else []: L.append((min(np.hypot(a - kx, b - ky) for a, b in l.coords), suur, l))
        L.sort(key=lambda q: q[0]); J = []
        for _, suur, l in L:
            C = list(l.coords); C = C[::-1] if np.hypot(C[0][0] - kx, C[0][1] - ky) > np.hypot(C[-1][0] - kx, C[-1][1] - ky) else C; x = y = 0; U = [suur]      # joon algab linna keskelt
            for a, b in C: a, b = round((a - x0) / 5), round((b - y0) / 5); U += [a - x, b - y]; x, y = a, b
            J.append(U)
        B = []
        for q in getattr(g.simplify(12), 'geoms', [g.simplify(12)]):
            x = y = 0; U = []
            for p in q.exterior.coords: a, b = round((p[0] - x0) / 5), round((p[1] - y0) / 5); U += [a - x, b - y]; x, y = a, b
            B.append(U)
        km = sum(r[2].length for r in R) / 1000; salvesta('tanavad', tahis(n) + '.json', dict(x=x0, y=y0, piir=B, L=J)); pikim = N.most_common(1)[0]
        raam = [round(float(v)) for v in (np.percentile(P[:, 0], .5), np.percentile(P[:, 1], .5), np.percentile(P[:, 0], 99.5), np.percentile(P[:, 1], 99.5))]
        O.append(dict(id=tahis(n), n=n, mk=f['properties']['maakond'], x=round(float(kx)), y=round(float(ky)), raam=raam, km=round(km), nimesid=len(N), pikim=[taisnimi(pikim[0]), round(pikim[1] / 1000, 1)])); print(n, O[-1]['km'], 'km', O[-1]['nimesid'], O[-1]['pikim'], len(J))
    O.sort(key=lambda o: -o['km']); salvesta('tanavad', 'linnad.json', O)


def rahvas():
    R, dm, dj, jn, dv, vn, _ = pickle.load(open(K + 'rahvas.pkl', 'rb')); X = np.array([r[:5] for r in R], float); ki, kj = X[:, 3].astype(int), X[:, 4].astype(int); ki -= ki.min(); kj -= kj.min(); w, h = int(ki.max()) + 1, int(kj.max()) + 1
    i = kj * w + ki; o = np.argsort(i); i = i[o]; A = np.linalg.lstsq(np.c_[ki, kj, np.ones(len(ki))], X[:, :2], rcond=None)[0]; viga = np.hypot(*(np.c_[ki, kj, np.ones(len(ki))] @ A - X[:, :2]).T)      # ruudustik on Euroopa projektsioonis: veerg ja rida → riigi koordinaadid
    print(w, h, 'ruute', len(i), 'inimesi', int(X[:, 2].sum()), 'duplikaate', len(i) - len(set(i.tolist())), 'asukoha viga kuni', round(float(viga.max())), 'm', A.round(1).tolist()); d = np.diff(i, prepend=0)
    salvesta('rahvamaed', 'ruudud.json', dict(w=w, h=h, A=[round(float(v), 2) for v in A.ravel()], P=[int(v) for p in zip(d, X[o, 2]) for v in p]))
    def puhas(n):                 # „Ülemiste järv (Tallinna järv)“ → „Ülemiste järv“, „(Koska tiigid)“ → „Koska tiigid“, „Suurlaht / Kellamäe laht“ → „Suurlaht“
        n = (n or '').split(' / ')[0].strip(); return n[1:-1] if n.startswith('(') and n.endswith(')') else re.sub(r'\s*\(.*?\)', '', n).strip()
    jn, vn = [puhas(n) for n in jn], [puhas(n) for n in vn]; J, V = sorted(set(jn)), sorted(set(vn)); ji, vi = {n: k for k, n in enumerate(J)}, {n: k for k, n in enumerate(V)}; m = lambda a: [int(min(999, round(float(v) / 100))) for v in np.asarray(a)[o]]
    salvesta('veeaares', 'kaugus.json', dict(meri=m(dm), jarv=m(dj), jogi=m(dv), jn=J, vn=V, j=[ji[jn[k]] for k in o], v=[vi[vn[k]] for k in o]))
    # Veekogude kujud kaardile: jõed ja vähemalt 10 ha järved, kümnetes meetrites vahedega alates (360000, 6370000)
    from shapely.geometry import shape
    loe = lambda f: (lambda d: d['features'] if isinstance(d, dict) else d)(json.load(open(K + 'toor/' + f)))
    def kood(r):
        x = y = 0; L = []
        for p in r: a, b = round((p[0] - 36e4) / 10), round((p[1] - 637e4) / 10); L += [a - x, b - y]; x, y = a, b
        return L
    JO = [kood(q.coords) for f in loe('jogi_koik.json') if re.search(r'jõgi$', f['properties']['nimetus'] or '') for g in [shape(f['geometry']).simplify(120)] for q in getattr(g, 'geoms', [g]) if q.length > 1500]
    JA = [kood(q.exterior.coords) for f in loe('jarv_koik.json') for g in [shape(f['geometry']).buffer(0)] if g.area > 1e5 for q in getattr(g.simplify(60), 'geoms', [g.simplify(60)])]
    print('jõgesid', len(JO), 'järvi', len(JA)); salvesta('veeaares', 'vesi.json', dict(joed=JO, jarved=JA))


if __name__ == '__main__':
    for n in sys.argv[2:] or ['linnakasv', 'tanavad', 'rahvas']: globals()[n]()
