"""Kodu ümbrus: ühistranspordi peatused tööpäeva väljumistega (riiklik sõiduplaan, GTFS) ning poed ja teenused (OpenStreetMap).

Kuju: {seis, paev, liigid: [...], peatused: [x, y, nimi, liigid, väljumisi, "liinid"], kohad: {liik: [x, y, nimi]}}; x ja y on L-EST97 meetrites, x on vahena eelmisest reast.
"""
import collections, csv, datetime, io, json, math, os, re, sys, time, urllib.parse, urllib.request, zipfile

GTFS = 'https://eu-gtfs.remix.com/estonia_unified_gtfs.zip'
KOHAD = {'pood': '"shop"~"^(supermarket|convenience)$"', 'apteek': '"amenity"="pharmacy"', 'arst': '"amenity"~"^(doctors|clinic|hospital)$"', 'lasteaed': '"amenity"="kindergarten"', 'raamat': '"amenity"="library"', 'pakk': '"amenity"~"^(parcel_locker|post_office)$"',
         'mang': '"leisure"="playground"', 'sport': '"leisure"~"^(fitness_centre|sports_centre|sports_hall)$"', 'sook': '"amenity"~"^(cafe|restaurant|fast_food)$"', 'ooelu': '"amenity"~"^(bar|pub|nightclub)$"', 'kultuur': '"amenity"~"^(cinema|theatre|arts_centre|community_centre)$"', 'tankla': '"amenity"="fuel"', 'raha': '"amenity"~"^(atm|bank)$"'}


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
    N = collections.Counter(); LI = collections.defaultdict(set); TY = collections.defaultdict(set)
    rd = csv.reader(io.TextIOWrapper(z.open('stop_times.txt'), 'utf-8-sig')); pea = next(rd); a, b, c = pea.index('trip_id'), pea.index('stop_id'), pea.index('pickup_type') if 'pickup_type' in pea else -1
    for r in rd:
        l = T.get(r[a])
        if l and (c < 0 or r[c] != '1'): N[r[b]] += 1; LI[r[b]].add(l[0]); TY[r[b]].add(l[1])
    jarg = lambda s: (int(''.join(filter(str.isdigit, s)) or 9999), s); P = {}
    for r in read('stops.txt'):
        n = N.get(r['stop_id'])
        if not n: continue
        la, lo = float(r['stop_lat']), float(r['stop_lon'])
        if not (57.4 < la < 59.9 and 21.4 < lo < 28.4): continue
        P[(lest(lo, la), nimi(r['stop_name']))] = (''.join(sorted(TY[r['stop_id']])), n, ' '.join(sorted((x for x in LI[r['stop_id']] if x), key=jarg)[:30]))
    return paev, [[x, y, n, *v] for ((x, y), n), v in sorted(P.items())]


def kohad(malu=''):
    E, L = [], list(KOHAD.values())
    for i in range(0, len(L), 3):      # väikesed päringud: tasuta server jõuab vastata
        q = '[out:json][timeout:120];area["ISO3166-1"="EE"][admin_level=2]->.e;(' + ''.join(f'nwr[{t}](area.e);' for t in L[i:i + 3]) + ');out center tags;'
        for k in range(6):
            s = ('https://overpass-api.de', 'https://overpass.private.coffee')[k % 2] + '/api/interpreter?'
            try: E += json.loads(lae(s + urllib.parse.urlencode({'data': q}), malu and os.path.join(malu, f'kohad{i}.json'), 150))['elements']; break
            except Exception as e: print('kohad:', i, s, e); time.sleep(5 + 10 * k)
        else: raise RuntimeError('OpenStreetMap ei vastanud')
    V = {'supermarket': 'pood', 'convenience': 'pood', 'pharmacy': 'apteek', 'doctors': 'arst', 'clinic': 'arst', 'hospital': 'arst', 'kindergarten': 'lasteaed', 'library': 'raamat', 'parcel_locker': 'pakk', 'post_office': 'pakk', 'playground': 'mang', 'fitness_centre': 'sport', 'sports_centre': 'sport', 'sports_hall': 'sport', 'cafe': 'sook', 'restaurant': 'sook', 'fast_food': 'sook', 'bar': 'ooelu', 'pub': 'ooelu', 'nightclub': 'ooelu', 'cinema': 'kultuur', 'theatre': 'kultuur', 'arts_centre': 'kultuur', 'community_centre': 'kultuur', 'fuel': 'tankla', 'atm': 'raha', 'bank': 'raha'}
    R = {k: set() for k in KOHAD}
    for o in E:
        t = o.get('tags', {}); p = o.get('center') or o
        if t.get('access') in ('private', 'no') or 'lat' not in p: continue
        for v in (t.get('shop'), t.get('amenity'), t.get('leisure')):
            if v in V: k = V[v]; R[k].add((*lest(p['lon'], p['lat']), '' if k == 'mang' else (t.get('name') or t.get('brand') or t.get('operator') or '')[:44]))
    if len(R['pood']) < 700 or len(R['apteek']) < 250: raise RuntimeError('kohad: ridu on liiga vähe')
    return {k: sorted(v) for k, v in R.items()}


def vahed(L):
    v, x = [], 0
    for r in L: v += [r[0] - x, *r[1:]]; x = r[0]
    return v


def kant(malu=''):
    paev, P = peatused(malu)
    if len(P) < 9000: raise RuntimeError('peatusi on liiga vähe')
    K = kohad(malu); return {'seis': datetime.date.today().isoformat(), 'paev': f'{paev[:4]}-{paev[4:6]}-{paev[6:]}', 'peatused': vahed(P), 'kohad': {k: vahed(v) for k, v in K.items()}}


if __name__ == '__main__':
    d = kant(sys.argv[2] if len(sys.argv) > 2 else ''); json.dump(d, open(sys.argv[1], 'w'), ensure_ascii=False, separators=(',', ':')); print(d['paev'], len(d['peatused']) // 6, {k: len(v) // 3 for k, v in d['kohad'].items()}); print(d['peatused'][:18])
