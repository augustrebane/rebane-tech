"""Täiendused kolmele lehele: tuletornide rütm (tuletornid/tuled.json), öised tuled läbi aastate (oo/aastad.webp) ja jõgede valgalad (vihmapiisk/valgalad.json).

python3 -B taiendused.py <kaust allalaaditud failidega> [tuled] [oo] [valgalad]
- tuled: toor/torn/<nr>.html, Transpordiameti navigatsioonimärkide andmekogu lehed
- oo: dl/ntl/<aasta>.npy, ühtlustatud öised tuled 1992–2024 (Li jt 2020, jätkatud), 1/120 kraadi
- valgalad: vihmapiisk/joed.json (joed.py)
"""
import glob, html, json, math, os, re, sys

LEHED = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed')
VARV = {'valge': 0, 'punane': 1, 'roheline': 2, 'kollane': 3, 'sinine': 4}


def kirjuta(tee, d):
    with open(os.path.join(LEHED, tee), 'w', encoding='utf8') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    print(tee, os.path.getsize(os.path.join(LEHED, tee)))


def rytm(s):
    """'(0.5+0.5)*3+0.5+11.5=15' → [põleb, pime, põleb, pime …] sekundites; püsituli → []."""
    s = s.split('=')[0].replace(' ', '')
    while True:
        m = re.search(r'\(([^()]*)\)\*(\d+)', s)
        if not m:
            break
        s = s[:m.start()] + '+'.join([m[1]] * int(m[2])) + s[m.end():]
    return [] if not re.search(r'\d', s) else [float(x) for x in s.split('+')]


def tuled(kaust):
    T = []
    for f in sorted(glob.glob(os.path.join(kaust, 'toor', 'torn', '*.html'))):
        t = open(f, encoding='utf8', errors='replace').read()
        t = re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S)
        t = re.sub(r'[|\s]*\|[|\s]*', '|', html.unescape(re.sub(r'<[^>]+>', '|', t)))
        vota = lambda k: (re.search(r'\|' + re.escape(k) + r'\|([^|]*)\|', t) or [0, ''])[1]
        xy = re.search(r'\|([\d.]+)\|([\d.]+)\|L-EST97', t)
        if not xy or vota('Kasutusolek') != 'Korras':
            continue
        S = [[VARV[c], float(a), float(b), float(m)] for c, a, b, _, m in re.findall(r'\|([a-zäöõü]+)\|([\d.]+)\|([\d.]+)\|([\d.]+)\|([\d.]+)(?=\|)', t[t.find('Tulesektorid'):]) if c in VARV]
        if S:
            T.append([round(float(xy[2])), round(float(xy[1])), rytm(vota('Plingiperioodi kirjeldus')), S, 'uletorn' in vota('Liik')])
    K, R = json.load(open(os.path.join(LEHED, 'tuletornid', 'kohad.json')))['k'], {}
    for k in K:
        b = min(T, key=lambda o: (math.hypot(o[0] - k[0], o[1] - k[1])))
        if math.hypot(b[0] - k[0], b[1] - k[1]) < 250:
            R[f'{k[0]}.{k[1]}'] = b[2:4]
            b.append(1)
    kirjuta('tuletornid/tuled.json', {'k': R, 'muu': [o[:4] for o in T if len(o) == 5]})
    print(len(R), 'torni', sum(len(o) == 5 for o in T), 'muud tuld')


OOAJAD = [(1992, 1996), (1997, 2001), (2003, 2007), (2009, 2013), (2014, 2018), (2020, 2024)]


def oo(kaust):
    import numpy as np
    from PIL import Image
    from scipy.ndimage import gaussian_filter
    w0, n0, r = 20.9958, 60.2042, 120
    x0, x1, y0, y1 = (round((21.6 - w0) * r), round((28.3 - w0) * r), round((n0 - 59.95) * r), round((n0 - 57.45) * r))
    P = []
    for a, b in OOAJAD:
        m = np.median([np.load(os.path.join(kaust, 'dl', 'ntl', f'{y}.npy')).astype(float) for y in range(a, b + 1)], axis=0)[y0:y1, x0:x1]
        m = gaussian_filter(m, (.7, 1.35))   # laiuskraadi ja pikkuskraadi ruut ei ole ühepikkused: silumine teeb täpid ümaraks
        P.append((np.clip(m / 62, 0, 1) ** .62 * 255).astype('uint8'))
    i = Image.fromarray(np.vstack(P))
    tee = os.path.join(LEHED, 'oo', 'aastad.webp')
    i.save(tee, quality=82, method=6)
    print('oo/aastad.webp', i.size, os.path.getsize(tee))


def valgalad():
    import numpy as np
    from scipy.ndimage import median_filter
    from scipy.spatial import cKDTree
    J = json.load(open(os.path.join(LEHED, 'vihmapiisk', 'joed.json')))
    X0, Y1, S = 365000, 6635000, 500
    L, peipsi = J['L'], J['jarved'].index('Peipsi järv')
    def lopp(i):
        kaidud = set()
        while i not in kaidud:
            kaidud.add(i)
            if L[i][4] == peipsi or L[i][2] < 0:
                return L[i][0], L[i][1] if L[i][4] != peipsi else 7
            i = L[i][2]
        return None, 6
    P, N = [], []
    for i, l in enumerate(L):
        x, y, D = X0, Y1, l[7]
        eel, siht = None, lopp(i)
        for j in range(0, len(D), 2):
            x += D[j] * 10
            y -= D[j + 1] * 10
            if eel:
                k = max(1, math.ceil(math.hypot(x - eel[0], y - eel[1]) / 150))
                for t in range(k + 1):
                    P.append((eel[0] + (x - eel[0]) * t / k, eel[1] + (y - eel[1]) * t / k))
                    N.append(siht)
            eel = (x, y)
    nimed = sorted({n for n in N if n[0]})
    nr = {n: i + 1 for i, n in enumerate(nimed)}
    V = np.array([nr.get(n, 0) for n in N])
    maa = np.array([[v for a in range(0, len(r), 2) for v in [r[a]] * r[a + 1]] for r in J['maa']])
    h, w = maa.shape
    yy, xx = np.nonzero(maa >= 3)
    puu = cKDTree(P)
    _, q = puu.query(np.c_[X0 + (xx + .5) * S, Y1 - (yy + .5) * S])
    G = np.zeros((h, w), int)
    G[yy, xx] = V[q]
    pind = {n: int((G == i).sum()) * .25 for n, i in nr.items()}
    suured = sorted((n for n in nimed if n[1] != 6), key=lambda n: -pind[n])[:16]
    print([(n[0], n[1], round(pind[n])) for n in suured])
    # Kujud: naabrite ühine piir jääb lihtsustamisel ühiseks
    import shapely
    from rasterio import features
    from shapely.geometry import shape
    M = np.zeros((h, w), 'int32')
    for i, n in enumerate(suured):
        M[G == nr[n]] = i + 1
    silutud = np.stack([median_filter((M == i).astype('float32'), 5) for i in range(len(suured) + 1)]).argmax(0)
    silutud[maa < 3] = 0
    kujud, kelle = [], []
    for g, v in features.shapes(silutud.astype('int32')):
        kujud.append(shape(g))
        kelle.append(int(v))
    kujud = shapely.coverage_simplify(kujud, 1.6)
    osad = {}
    for g, v in zip(kujud, kelle):
        if v and g.area * .25 > 8:
            for r, auk in [(g.exterior, 0)] + [(r, 1) for r in g.interiors if shapely.Polygon(r).area * .25 > 8]:
                c = [(round(x * 5), round(y * 5)) for x, y in r.coords[:-1]]
                d = [c[0][0], c[0][1]]
                for a, b in zip(c, c[1:]):
                    d += [b[0] - a[0], b[1] - a[1]]
                osad.setdefault(v, []).append([auk, d])
    R = [[n[0], n[1], round(pind[n]), osad[i + 1]] for i, n in enumerate(suured)]
    kirjuta('vihmapiisk/valgalad.json', {'V': R, 'kokku': round((maa >= 3).sum() * .25)})


if __name__ == '__main__':
    kaust, osad = sys.argv[1], sys.argv[2:] or ['tuled', 'oo', 'valgalad']
    for o in osad:
        {'tuled': lambda: tuled(kaust), 'oo': lambda: oo(kaust), 'valgalad': valgalad}[o]()
