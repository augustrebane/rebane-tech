"""Kodu ümbrus: ühistranspordi peatused tööpäeva väljumistega (riiklik sõiduplaan, GTFS) ning kinnitatud poed ja teenused (kohad.py).

Kuju: {seis, paev, peatused: [x, y, nimi, liigid, väljumisi, "liinid"], seisud: {liik: kuupäev}, kohad: {liik: [x, y, nimi]}}; x ja y on L-EST97 meetrites, x on vahena eelmisest reast.
"""
import collections, csv, datetime, io, json, math, os, re, sys, urllib.request, zipfile

GTFS = 'https://eu-gtfs.remix.com/estonia_unified_gtfs.zip'


def lest(lon, lat):
    a, f = 6378137, 1 / 298.257222101; e = math.sqrt(2 * f - f * f); R = math.pi / 180
    m = lambda p: math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2); t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    p1, p2, p0 = 58 * R, (59 + 1 / 3) * R, 57.51755393055556 * R; n = math.log(m(p1) / m(p2)) / math.log(t(p1) / t(p2)); F = m(p1) / (n * t(p1) ** n)
    r, r0, o = a * F * t(lat * R) ** n, a * F * t(p0) ** n, n * (lon - 24) * R
    return round(500000 + r * math.sin(o)), round(6375000 + r0 - r * math.cos(o))


def nimi(s):
    """„Balti jaam 3 (train station)" on inimesele „Balti jaam"."""
    return re.sub(r' \d{1,2}$', '', re.sub(r' \((?:train station|bus station|airport|port|\d+|tellimisel|tellim-l|väljumiseks|ajutine|kommertsliin)\)', '', s)).strip()


def lae(u, fail='', aeg=120):
    if fail and os.path.exists(fail): return open(fail, 'rb').read()
    b = urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'avaandmed'}), timeout=aeg).read()
    if fail: open(fail, 'wb').write(b)
    return b


def toopaev(z):
    """Tavaline kolmapäev koolivaheajata: järgmise nelja nädala kolmapäevadest see, kus on kõige rohkem reise, ja selle päeva teenused."""
    read = lambda n: csv.DictReader(io.TextIOWrapper(z.open(n), 'utf-8-sig')); tana = datetime.date.today(); K = [tana + datetime.timedelta(days=(2 - tana.weekday()) % 7 + 7 * i) for i in range(5)]
    paevad = {d.strftime('%Y%m%d'): set() for d in K}
    for r in read('calendar.txt'):
        if r['wednesday'] == '1':
            for d in paevad:
                if r['start_date'] <= d <= r['end_date']: paevad[d].add(r['service_id'])
    if 'calendar_dates.txt' in z.namelist():
        for r in read('calendar_dates.txt'):
            if r['date'] in paevad: (paevad[r['date']].add if r['exception_type'] == '1' else paevad[r['date']].discard)(r['service_id'])
    reis = collections.Counter(r['service_id'] for r in read('trips.txt')); paev = max(paevad, key=lambda d: sum(reis[s] for s in paevad[d])); return paev, paevad[paev]


def peatused(malu=''):
    z = zipfile.ZipFile(io.BytesIO(lae(GTFS, malu and os.path.join(malu, 'gtfs.zip')))); read = lambda n: csv.DictReader(io.TextIOWrapper(z.open(n), 'utf-8-sig'))
    paev, teenused = toopaev(z)
    liin = {r['route_id']: (r['route_short_name'].strip(), {'0': 't', '2': 'r', '4': 'l', '11': 'b', '800': 'b', '900': 't', '109': 'r', '1000': 'l'}.get(r['route_type'], 'b')) for r in read('routes.txt')}
    T = {r['trip_id']: liin[r['route_id']] for r in read('trips.txt') if r['service_id'] in teenused and r['route_id'] in liin}
    N = collections.Counter(); LI = collections.defaultdict(set); TY = collections.defaultdict(set); lopp, read_ = {}, []
    rd = csv.reader(io.TextIOWrapper(z.open('stop_times.txt'), 'utf-8-sig')); pea = next(rd); a, b, q = (pea.index(k) for k in ('trip_id', 'stop_id', 'stop_sequence')); c = pea.index('pickup_type') if 'pickup_type' in pea else -1
    for r in rd:
        if r[a] in T: j = int(r[q]); lopp[r[a]] = max(j, lopp.get(r[a], j)); read_.append((r[a], r[b], j, c < 0 or r[c] != '1'))
    for t, s, j, peale in read_:      # liini viimases peatuses saab ainult maha, seal väljumist ei ole
        if peale and j < lopp[t]: N[s] += 1; LI[s].add(T[t][0]); TY[s].add(T[t][1])
    jarg = lambda s: (int(''.join(filter(str.isdigit, s)) or 9999), s); G = {}
    for r in read('stops.txt'):
        n = N.get(r['stop_id'])
        if not n: continue
        la, lo = float(r['stop_lat']), float(r['stop_lon'])
        if not (57.4 < la < 59.9 and 21.4 < lo < 28.4): continue
        g = G.setdefault((lest(lo, la), nimi(r['stop_name'])), [set(), 0, set()]); g[0] |= TY[r['stop_id']]; g[1] += n; g[2] |= LI[r['stop_id']]      # samal kohal võib olla kaks peatusekirjet
    P = {k: (''.join(sorted(t)), n, ' '.join(sorted((x for x in l if x), key=jarg)[:30])) for k, (t, n, l) in G.items()}
    return paev, [[x, y, n, *v] for ((x, y), n), v in sorted(P.items())]


def vahed(L):
    v, x = [], 0
    for r in L: v += [r[0] - x, *r[1:]]; x = r[0]
    return v


def lahti(v, n):
    R, x = [], 0
    for i in range(0, len(v), n): x += v[i]; R.append([x, *v[i + 1:i + n]])
    return R


def kodu(vana, malu=''):
    """vana: eelmise korra fail; sealt jääb alles see, mida allikas seekord ei andnud. Tagastab uue faili ja vigade loendi."""
    from kohad import SEIS, kohad
    vead, paev, P = [], vana.get('paev'), vana.get('peatused')
    try:
        p, L = peatused(malu)
        if len(L) < 9000: raise RuntimeError('peatusi on liiga vähe')
        paev, P = f'{p[:4]}-{p[4:6]}-{p[6:]}', vahed(L)
    except Exception as e:
        vead.append(f'peatused ({type(e).__name__}: {e})')
        if not P: raise
    K, v = kohad({k: lahti(q, 3) for k, q in vana.get('kohad', {}).items()}, malu); return {'seis': datetime.date.today().isoformat(), 'paev': paev, 'peatused': P, 'seisud': {**vana.get('seisud', {}), **SEIS}, 'kohad': {k: vahed(q) for k, q in K.items()}}, vead + v


if __name__ == '__main__':
    d, vead = kodu({}, sys.argv[2] if len(sys.argv) > 2 else ''); json.dump(d, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(d['paev'], len(d['peatused']) // 6, {k: len(v) // 3 for k, v in d['kohad'].items()}, vead)
