"""Lisab faili raudteed/jooned.json tänased liinid avamise aastaga (T: [{n, a, km, p}]), et ajariba saaks neid aastate kaupa näidata.
Jooksuta pärast ajalugu.py osa „raudteed": python3 tooriistad/avaandmed/raudteeaastad.py
Liini joon on lühim tee jaamast jaama mööda tänaseid rööpaid (osa t). Aastad: Vikipeedia liinide artiklid, loetud 2. jaanuaril 2027."""
import heapq, json, math, os

FAIL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/raudteed/jooned.json')
# Jaamad L-EST97 koordinaatides
J = {'Paldiski': (503046, 6578822), 'Keila': (523504, 6574130), 'Tallinn': (541818, 6589360), 'Tapa': (612012, 6570718), 'Rakvere': (633848, 6582121), 'Narva': (738711, 6588698),
     'Tartu': (658500, 6473300), 'Valga': (622900, 6405700), 'Koidula': (713200, 6416200), 'Türi': (582304, 6519208), 'Lelle': (557519, 6526421), 'Viljandi': (592173, 6469785), 'Turba': (513750, 6548599),
     'Klooga': (514300, 6575900), 'Kloogaranna': (514024, 6578517), 'Kunda': (642808, 6597328)}
# Liin, avamise aasta, pikkus Vikipeedias (0: arvutame joonelt), jaamad
LIINID = [('Paldiski–Tallinn–Narva', 1870, 257, ['Paldiski', 'Keila', 'Tallinn', 'Narva']), ('Tapa–Tartu', 1876, 112, ['Tapa', 'Tartu']), ('Tartu–Valga', 1887, 83, ['Tartu', 'Valga']),
          ('Valga–Koidula', 1889, 0, ['Valga', 'Koidula']), ('Rakvere–Kunda', 1896, 0, ['Rakvere', 'Kunda']), ('Tallinn–Viljandi', 1901, 0, ['Tallinn', 'Lelle', 'Türi', 'Viljandi']), ('Keila–Turba', 1905, 0, ['Keila', 'Turba']),
          ('Tartu–Koidula', 1931, 0, ['Tartu', 'Koidula']), ('Klooga–Kloogaranna', 1960, 0, ['Klooga', 'Kloogaranna'])]
vahe = math.dist


def lahti(a):
    r = [(a[0], a[1])]
    for i in range(2, len(a), 2):
        r.append((r[-1][0] + a[i], r[-1][1] + a[i + 1]))
    return r


def lihtsaks(P, e):
    """Douglas–Peucker."""
    if len(P) < 3:
        return P
    (ax, ay), (bx, by) = P[0], P[-1]
    n = math.hypot(bx - ax, by - ay)
    D = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / n if n else vahe((x, y), P[0]) for x, y in P]
    i = max(range(len(P)), key=D.__getitem__)
    return lihtsaks(P[:i + 1], e)[:-1] + lihtsaks(P[i:], e) if D[i] > e else [P[0], P[-1]]


def tipud(T, r=250):
    """Kui ühe joone ots ulatub teise joone keskele, tuleb sinna tipp: nii saab tee sealt edasi minna."""
    O, R = [q for p in T for q in (p[0], p[-1])], []
    for p in T:
        L = []
        for a, b in zip(p, p[1:]):
            dx, dy, H = b[0] - a[0], b[1] - a[1], []
            for q in O:
                u = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)
                c = (a[0] + u * dx, a[1] + u * dy)
                if 0 < u < 1 and vahe(c, q) < r and min(vahe(c, a), vahe(c, b)) > 5:
                    H.append((u, c))
            L += [a] + [c for _, c in sorted(H)]
        R.append(L + [p[-1]])
    return R


d = json.load(open(FAIL, encoding='utf-8'))
V, E, oma, otsad = [], [], [], set()
for n, p in enumerate(tipud([lahti(a) for a in d['t']])):
    k = len(V)
    otsad |= {k, k + len(p) - 1}
    for i, q in enumerate(p):
        V.append(q), E.append([]), oma.append(n)
        if i:
            w = vahe(q, p[i - 1])
            E[k + i].append((k + i - 1, w)), E[k + i - 1].append((k + i, w))
for i in otsad:   # jätk teisele joonele; kaks otsa võivad olla ka kaugemal (jaam, kus rööpaid kaardil ei ole), aga see tee on kallim
    for j, q in enumerate(V):
        w = vahe(q, V[i])
        if oma[j] != oma[i] and w < (3000 if j in otsad else 250):
            E[i].append((j, w * 3 + 1)), E[j].append((i, w * 3 + 1))


def tee(a, b):
    a, b = (min(range(len(V)), key=lambda i: vahe(V[i], J[x])) for x in (a, b))
    D, P, H = {a: 0}, {}, [(0, a)]
    while H:
        x, i = heapq.heappop(H)
        if i == b:
            break
        for j, w in E[i] if x <= D[i] else []:
            if x + w < D.get(j, 1e18):
                D[j], P[j] = x + w, i
                heapq.heappush(H, (x + w, j))
    r = [b]
    while r[-1] != a:
        r.append(P[r[-1]])
    return [V[i] for i in r[::-1]]


d['T'] = []
for n, a, km, S in LIINID:
    R = []
    for x, y in zip(S, S[1:]):
        R += tee(x, y)[1 if R else 0:]
    pikk = sum(map(vahe, R, R[1:])) / 1000
    R = [(round(x), round(y)) for x, y in lihtsaks(R, 25)]
    d['T'].append({'n': n, 'a': a, 'km': km or round(pikk), 'p': [*R[0], *(v for p, q in zip(R, R[1:]) for v in (q[0] - p[0], q[1] - p[1]))]})
    print(n, a, round(pikk, 1), 'km, kirjas', d['T'][-1]['km'], 'tippe', len(R))
json.dump(d, open(FAIL, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
