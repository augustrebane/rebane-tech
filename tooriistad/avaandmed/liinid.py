"""Ühistranspordi liinid: kust kuhu iga liin tavalisel tööpäeval sõidab, millal ta väljub ja kuidas ta kaardil kulgeb (riiklik sõiduplaan, GTFS).

liinid.json: {paev, nimed: [...], peatused: [x, y, nime nr, ...], liinid: [[number, liik, siht, väljumised, peatused, minutid, joon, teised ajad], ...]}
  Üks kirje on üks teekond (sama number, siht ja peatuste rida). Väljumised on esimese peatuse ajad minutites, minutid on kõige tavalisem sõiduaeg esimesest peatusest; mõlemad vahena eelmisest.
  teised ajad on ainult siis, kui mõni sõit kestab teisiti: [[minutid, ...], [iga väljumise kohta 0 = tavaline aeg, muidu mitmes loendist]].
  peatused: numbrid loendis `peatused`, samuti vahena eelmisest. joon on [faili number, koht failis].
liinijoon-<n>.json: {paev, jooned: [[x, y, x, y, ...], ...]}, L-EST97 meetrites, esimene punkt täis, teised vahena eelmisest. Lähestikused liinid on samas failis.
"""
import collections, csv, datetime, io, json, os, re, sys, zipfile
from kant import GTFS, lae, lest, nimi, toopaev

LIIK = {'0': 't', '900': 't', '2': 'r', '109': 'r', '4': 'l', '1000': 'l', '11': 'k', '800': 'k'}      # muu on buss
LIHTSUS = 9      # nii mitme meetri võrra tohib joon tegelikust teest kõrvale minna


def lihtsam(P, e=LIHTSUS):
    """Douglase ja Peuckeri viis: jätab alles punktid, ilma milleta joon märgatavalt muutuks."""
    hoia, L = {0, len(P) - 1}, [(0, len(P) - 1)]
    while L:
        a, b = L.pop()
        (x1, y1), (x2, y2) = P[a], P[b]; dx, dy = x2 - x1, y2 - y1; q = dx * dx + dy * dy or 1; m, k = 0, 0
        for i in range(a + 1, b):
            f = max(0, min(1, ((P[i][0] - x1) * dx + (P[i][1] - y1) * dy) / q)); d = (P[i][0] - x1 - f * dx) ** 2 + (P[i][1] - y1 - f * dy) ** 2
            if d > m: m, k = d, i
        if m > e * e: hoia.add(k); L += [(a, k), (k, b)]
    return [P[i] for i in sorted(hoia)]


def vahed(L):
    return [b - a for a, b in zip([0, *L], L)]


def minut(s):
    h, m, sek = s.split(':'); return int(h) * 60 + int(m) + (int(sek) >= 30)


def praamid(z, paev, S, reisid, R):
    """Praamide plaan avaldatakse nädala kaupa ja võib valitud päeva kohta veel puududa. Siis võtame liini teenused lähimast kolmapäevast, mil see sõidab."""
    PR = {r['route_id'] for r in csv.DictReader(io.TextIOWrapper(z.open('routes.txt'), 'utf-8-sig')) if LIIK.get(r['route_type']) == 'l'} & set(R); TE = collections.defaultdict(set)
    for r in reisid:
        if r['route_id'] in PR: TE[r['route_id']].add(r['service_id'])
    puudu = {k: v for k, v in TE.items() if not v & S}; d0 = datetime.datetime.strptime(paev, '%Y%m%d'); lisa = set()
    K = {r['service_id']: r for r in csv.DictReader(io.TextIOWrapper(z.open('calendar.txt'), 'utf-8-sig')) if r['wednesday'] == '1'}
    for v in puudu.values():
        for n in (-1, 1, -2, 2, -3, 3, -4, 4):
            d = (d0 + datetime.timedelta(days=7 * n)).strftime('%Y%m%d'); on = {s for s in v if s in K and K[s]['start_date'] <= d <= K[s]['end_date']}
            if on: lisa |= on; break
    return lisa


def liinid(malu='', failis=130000):
    z = zipfile.ZipFile(io.BytesIO(lae(GTFS, malu and os.path.join(malu, 'gtfs.zip')))); read = lambda n: csv.DictReader(io.TextIOWrapper(z.open(n), 'utf-8-sig'))
    paev, S = toopaev(z); R = {r['route_id']: (r['route_short_name'].strip(), LIIK.get(r['route_type'], 'b'), r['route_long_name'].strip()) for r in read('routes.txt')}; reisid = [r for r in read('trips.txt') if r['route_id'] in R]; S |= praamid(z, paev, S, reisid, R); T = {r['trip_id']: r for r in reisid if r['service_id'] in S}
    P = {r['stop_id']: (lest(float(r['stop_lon']), float(r['stop_lat'])), nimi(r['stop_name'])) for r in read('stops.txt') if 57.4 < float(r['stop_lat'] or 0) < 59.9 and 21.4 < float(r['stop_lon'] or 0) < 28.4}
    rd = csv.reader(io.TextIOWrapper(z.open('stop_times.txt'), 'utf-8-sig')); pea = next(rd); a, b, c, d = (pea.index(k) for k in ('trip_id', 'stop_id', 'stop_sequence', 'departure_time')); A = collections.defaultdict(list)
    for r in rd:
        if r[a] in T and r[b] in P: A[r[a]].append((int(r[c]), r[b], minut(r[d])))
    M = collections.defaultdict(list)
    for t, v in A.items():
        if len(v) < 2: continue
        v.sort(); x = T[t]; nr, liik, pikk = R[x['route_id']]; siht = nimi(x['trip_headsign']) or P[v[-1][1]][1]; M[(nr or pikk, liik, siht, tuple(s for _, s, _ in v))].append((v[0][2], [m - v[0][2] for *_, m in v], x['shape_id']))
    kujud = {v[0][2] for v in M.values()} - {''}; K = collections.defaultdict(list); rd = csv.reader(io.TextIOWrapper(z.open('shapes.txt'), 'utf-8-sig')); pea = next(rd); a, b, c, d = (pea.index(k) for k in ('shape_id', 'shape_pt_lat', 'shape_pt_lon', 'shape_pt_sequence'))
    for r in rd:
        if r[a] in kujud: K[r[a]].append((int(r[d]), float(r[b]), float(r[c])))
    N, PN, nimed, peatused = {}, {}, [], []
    for s in sorted({s for k in M for s in k[3]}, key=lambda s: P[s][0]):
        (x, y), n = P[s]
        if n not in N: N[n] = len(nimed); nimed.append(n)
        PN[s] = len(peatused) // 3; peatused += [x, y, N[n]]
    # Järjestame alguspeatuse järgi 40 km ruutudesse: ühe linna liinid satuvad samasse faili
    jark = sorted(M, key=lambda k: (P[k[3][0]][0][1] // 40000, P[k[3][0]][0][0] // 40000, k[0], k[2])); L, F, maht = [], [[]], 0
    for k in jark:
        nr, liik, siht, rida = k; v = sorted(M[k]); joon = [lest(lo, la) for _, la, lo in sorted(K.get(v[0][2], []))] or [P[s][0] for s in rida]; joon = lihtsam([p for i, p in enumerate(joon) if not i or p != joon[i - 1]]) if len(joon) > 2 else joon
        J = [w for i, (x, y) in enumerate(joon) for w in ((x, y) if not i else (x - joon[i - 1][0], y - joon[i - 1][1]))]; n = len(json.dumps(J, separators=(',', ':')))
        if maht + n > failis: F.append([]); maht = 0
        F[-1].append(J); maht += n; aeg = [[max(q[1][:i + 1]) for i in range(len(rida))] for q in v]; ajad = [list(a) for a, _ in collections.Counter(map(tuple, aeg)).most_common()]
        L.append([nr, liik, siht, vahed([q[0] for q in v]), vahed([PN[s] for s in rida]), vahed(ajad[0]), [len(F) - 1, len(F[-1]) - 1], *([[[vahed(a) for a in ajad[1:]], [ajad.index(a) for a in aeg]]] if len(ajad) > 1 else [])])
    if len(L) < 2000 or len(peatused) < 25000: raise RuntimeError(f'liine on liiga vähe: {len(L)}')
    return {'paev': f'{paev[:4]}-{paev[4:6]}-{paev[6:]}', 'nimed': nimed, 'peatused': peatused, 'liinid': L}, F


def salvesta(kaust, malu=''):
    d, F = liinid(malu); j = lambda n, v: json.dump(v, open(os.path.join(kaust, n), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for f in os.listdir(kaust):
        if re.fullmatch(r'liinijoon-\d+\.json', f): os.remove(os.path.join(kaust, f))
    for i, v in enumerate(F): j(f'liinijoon-{i}.json', {'paev': d['paev'], 'jooned': v})
    j('liinid.json', d); return d, F


if __name__ == '__main__':
    d, F = salvesta(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''); print(d['paev'], len(d['liinid']), 'liini', len(d['peatused']) // 3, 'peatust', len(F), 'joonefaili')
