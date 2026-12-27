#!/usr/bin/env python3
"""Teevõrk koolitee lehele: ETAKi tee teljed (WFS, CSV) 5 km ruutudena, ainult 6,5 km ulatuses koolidest.

  python3 teed.py <CSV-de kaust> <kool.json> <väljundkaust>

Rida: [maantee?, x, y, dx, dy, dx, dy …], L-EST97 meetrites. Iga lõik on ruudus, kus ta algab.
"""
import collections, csv, glob, json, math, os, re, sys
csv.field_size_limit(10**9)
SISSE, KOOL, VALJA = sys.argv[1:4]
R, MAX = 5000, 1500
koolid = [k[3:5] for k in json.load(open(KOOL, encoding='utf-8'))['read']]
ruudud = set()
for x, y in koolid:
    for i in range((x - 6500) // R, (x + 6500) // R + 1):
        for j in range((y - 6500) // R, (y + 6500) // R + 1):
            if math.hypot(max(i * R - x, 0, x - (i + 1) * R), max(j * R - y, 0, y - (j + 1) * R)) < 6500:
                ruudud.add((i, j))


def lihtsusta(p, e):
    if len(p) < 3:
        return p
    (x0, y0), (x1, y1) = p[0], p[-1]
    d, b, k = math.hypot(x1 - x0, y1 - y0), 0, 0
    for i in range(1, len(p) - 1):
        q = abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / d if d else math.hypot(p[i][0] - x0, p[i][1] - y0)
        if q > b:
            b, k = q, i
    return [p[0], p[-1]] if b < e else lihtsusta(p[:k + 1], e)[:-1] + lihtsusta(p[k:], e)


pikkus = lambda p: sum(math.hypot(a[0] - b[0], a[1] - b[1]) for a, b in zip(p, p[1:]))
E, n, nahtud, liigid = {}, 0, set(), collections.Counter()
for f in glob.glob(SISSE + '/*.csv'):
    for r in csv.DictReader(open(f, encoding='utf-8')):
        if r['FID'] in nahtud:
            continue
        nahtud.add(r['FID'])
        p = [(round(float(b)), round(float(a))) for a, b in re.findall(r'([\d.]+) ([\d.]+)', r['shape'] or '')]
        if len(p) > 1 and any((x // R, y // R) in ruudud for x, y in (p[0], p[-1])):
            liigid[r['tyyp']] += 1
            E[n] = int(r['tyyp'] in ('10', '20', '30', '40', '45')), p
            n += 1
S = collections.defaultdict(set)
for i, (_, p) in E.items():
    S[p[0]].add(i); S[p[-1]].add(i)


def eemalda(i):
    p = E.pop(i)[1]; S[p[0]].discard(i); S[p[-1]].discard(i)


for _ in range(3):
    for i in list(E):      # tupikud ja silmused, mis kuhugi ei vii
        p = E[i][1]
        if (len(S[p[0]]) == 1 or len(S[p[-1]]) == 1) and pikkus(p) < 60 or p[0] == p[-1]:
            eemalda(i)
    for k in list(S):
        if len(S[k]) != 2:
            continue
        i, j = S[k]; (a, p), (b, q) = E[i], E[j]
        if a != b:
            continue
        p = p[::-1] if p[0] == k else p
        q = q[::-1] if q[-1] == k else q
        m = p + q[1:]
        if m[0] == m[-1] or pikkus(m) > MAX:
            continue
        eemalda(i); eemalda(j); E[n] = a, m; S[m[0]].add(n); S[m[-1]].add(n); n += 1
# eraldi saarekesed (alla 40 lõigu) jäävad välja
ylem = {}


def juur(x):
    while ylem.setdefault(x, x) != x:
        ylem[x] = ylem[ylem[x]]; x = ylem[x]
    return x


for _, p in E.values():
    ylem[juur(p[0])] = juur(p[-1])
osa = collections.Counter(juur(p[0]) for _, p in E.values())
T = collections.defaultdict(list)
for a, p in E.values():
    if osa[juur(p[0])] < 40:
        continue
    q = lihtsusta(p, 5); o = [a, *q[0]]
    for u, v in zip(q, q[1:]):
        o += [v[0] - u[0], v[1] - u[1]]
    T[(q[0][0] // R, q[0][1] // R)].append(o)
os.makedirs(VALJA, exist_ok=True); kokku = 0
for f in glob.glob(VALJA + '/*.json'):
    os.remove(f)
for (i, j), L in T.items():
    s = '[\n' + ',\n'.join(json.dumps(o, separators=(',', ':')) for o in L) + '\n]\n'
    open(f'{VALJA}/{i}-{j}.json', 'w').write(s); kokku += len(s)
json.dump(sorted(f'{i}-{j}' for i, j in T), open(VALJA + '/loend.json', 'w'), separators=(',', ':'))
print(len(nahtud), 'telge;', dict(liigid), 'lõike', sum(map(len, T.values())), 'ruute', len(T), 'MB', round(kokku / 1e6, 1), 'suurim', max((sum(len(str(o)) for o in L), k) for k, L in T.items()))
