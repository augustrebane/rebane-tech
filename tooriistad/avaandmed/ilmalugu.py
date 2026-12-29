"""Esilehe kudumi temperatuurid: iga ilmajaama aasta keskmine õhutemperatuur aastast 1940 -> eestiavaandmed/ilmalugu.js
Alates 1991: Keskkonnaagentuuri kuukeskmised (keskkonnaandmed.envir.ee, element DTA08), aasta peab olema täis.
Enne 1991 ja lünkades: CRU TS (University of East Anglia, 0,5° võrk) jaama kohas, nihutatud jaama ja CRU ühiste aastate keskmise vahe võrra. Need arvud on lehel märgitud sõnaga „umbes".
Kasutus kord aastas jaanuaris: python3 -B tooriistad/avaandmed/ilmalugu.py [cru.json]   Ilma failita jäävad varasemad arvud samaks. cru.json: {"aasta.kuu.rida": [väärtus × 10, …]}, read ja veerud on allpool."""
import collections, json, math, os, sys, urllib.request
SIIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/ilmalugu.js'); API = 'https://keskkonnaandmed.envir.ee/'; ALGUS, AMET = 1940, 1991
def lae(q):
    with urllib.request.urlopen(urllib.request.Request(API + q, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as r: return json.load(r)
def lest(lon, lat):  # EPSG:3301
    a, e = 6378137.0, math.sqrt(2 / 298.257222101 - 1 / 298.257222101 ** 2); r = math.radians
    m = lambda t: math.cos(t) / math.sqrt(1 - (e * math.sin(t)) ** 2); T = lambda t: math.tan(math.pi / 4 - t / 2) / ((1 - e * math.sin(t)) / (1 + e * math.sin(t))) ** (e / 2)
    f1, f2, f0 = r(59 + 1 / 3), r(58), r(57.51755393055556); n = math.log(m(f1) / m(f2)) / math.log(T(f1) / T(f2)); F = m(f1) / (n * T(f1) ** n); p, p0 = a * F * T(r(lat)) ** n, a * F * T(f0) ** n; th = n * r(lon - 24)
    return round(500000 + p * math.sin(th)), round(6375000 + p0 - p * math.cos(th))
J = {a['jaam_kood']: (a['jaam_nimi'], a['pikkuskraad'], a['laiuskraad']) for a in lae('f_kliima_jaam_vaatlus?element_kood=eq.DTA08&select=jaam_kood,jaam_nimi,pikkuskraad,laiuskraad&limit=1000')}
K, o = collections.defaultdict(dict), 0
while True:
    L = lae(f'f_kliima_kuu?select=jaam_kood,aasta,kuu,vaartus&element_kood=eq.DTA08&order=jaam_kood,aasta,kuu&limit=10000&offset={o}'); o += len(L)
    for a in L:
        if a['vaartus'] is not None: K[a['jaam_kood'], a['aasta']][a['kuu']] = a['vaartus']
    if len(L) < 10000: break
Y = {k: sum(v.values()) / 12 for k, v in K.items() if len(v) == 12}
LOPP = max(a for a in {k[1] for k in Y} if sum(k[1] == a for k in Y) > len(J) / 2); cru = None
if len(sys.argv) > 1:
    D = json.load(open(sys.argv[1])); read = sorted({int(k.split('.')[2]) for k in D}); laius = {r: -89.75 + r / 2 for r in read}; veerg = [21.25 + .5 * i for i in range(len(next(iter(D.values()))))]
    G = {(a, r): [None if v <= -999 else sum(D[f'{a}.{k}.{r}'][i] for k in range(12)) / 120 for i, v in enumerate(D[f'{a}.0.{r}'])] for a in sorted({int(k.split('.')[0]) for k in D}) for r in read}
    def cru(x, y, a):
        s = w = 0
        for r in read:
            for i, l in enumerate(veerg):
                v = G[a, r][i]
                if v is not None: k = 1 / (((l - x) * .52) ** 2 + (laius[r] - y) ** 2 + .01) ** 2; s += k * v; w += k
        return s / w
else: vana = {j['n']: j for j in json.loads(open(SIIN).read().split('ILMALUGU = ')[1].rstrip(';\n'))['jaamad']}
V = []
for j, (n, x, y) in sorted(J.items(), key=lambda q: q[1][0]):
    A = [a for a in range(AMET, LOPP + 1) if (j, a) in Y]; nihe = sum(Y[j, a] - cru(x, y, a) for a in A) / len(A) if cru else 0; t, u = [], []
    for a in range(ALGUS, LOPP + 1):
        if (j, a) in Y: t.append(round(Y[j, a] * 10)); continue
        if not cru and a - ALGUS >= len(vana[n]['t']): t.append(None); u.append(a); continue  # uus aasta, mille kohta jaamal täit rida ei ole
        t.append(round((cru(x, y, a) + nihe) * 10) if cru else vana[n]['t'][a - ALGUS])
        if a >= AMET: u.append(a)
    X, Q = lest(x, y); V.append({'n': n, 'x': X, 'y': Q, 't': t, 'u': u}); print(n, len(A), 'nihe', round(nihe, 2), 'lüngad', u)
    if None in t: t[:] = [q if q is not None else round(sum(w['t'][i] for w in V if w['t'][i] is not None) / max(1, sum(w['t'][i] is not None for w in V))) for i, q in enumerate(t)]
eesti = [round(sum(j['t'][i] for j in V) / len(V)) for i in range(LOPP - ALGUS + 1)]
with open(SIIN, 'w') as f: f.write('/* Ilmajaamade aasta keskmised temperatuurid × 10. Teeb tooriistad/avaandmed/ilmalugu.py; u: aastad, mille arv on meie arvutus (lisaks kõik enne amet). */\nconst ILMALUGU = ' + json.dumps({'algus': ALGUS, 'amet': AMET, 'eesti': eesti, 'jaamad': V}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('Eesti', eesti[:3], eesti[-3:], 'kuni', LOPP, os.path.getsize(SIIN) // 1024, 'KB')
