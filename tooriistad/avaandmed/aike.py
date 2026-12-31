"""Viimased äikesepäevad: mitu korda lõi välk Eestis maasse. Sama arvutus, mida teeb leht eestiavaandmed/aike.

Allikas: Soome Ilmateenistuse avatud välguandmed (CC BY 4.0). Iga öö loetakse üle viimased neli päeva, vanemad jäävad failist alles.
"""
import datetime as dt, json, os, re, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo

VOOND, KOIGE_VAHEM, MITU = ZoneInfo('Europe/Tallinn'), 50, 12      # alla 50 löögiga päeva nimekirja ei pane


def piir():
    tee = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed', 'aike', 'eesti.json')
    S = {}
    for r in json.load(open(tee, encoding='utf-8')):
        P, x, y = [], 0, 0
        for i in range(0, len(r), 2):
            x += r[i]; y += r[i + 1]; P.append((x / 1000, y / 1000))
        for a, b in zip(P, P[1:] + P[:1]):
            for k in range(int(min(a[1], b[1]) * 100), int(max(a[1], b[1]) * 100) + 1):
                S.setdefault(k, []).append((*a, *b))
    def sees(lon, lat):
        s = False
        for ax, ay, bx, by in S.get(int(lat * 100), ()):
            if (ay > lat) != (by > lat) and lon < (bx - ax) * (lat - ay) / (by - ay) + ax:
                s = not s
        return s
    return sees


def loe(paev, sees, lae):
    """Välkude arv Eestis. Allikas annab vahel ka äikesepäeva kohta tühja vastuse: küsime siis uuesti, iga kord sekundi võrra lühema ajaga. None: jäi tühjaks."""
    a = dt.datetime.combine(paev, dt.time(), VOOND); b = dt.datetime.combine(paev + dt.timedelta(1), dt.time(), VOOND) - dt.timedelta(seconds=1)
    iso = lambda t: t.astimezone(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    for i in range(5):
        x = lae('https://opendata.fmi.fi/wfs?' + urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='getFeature', storedquery_id='fmi::observations::lightning::multipointcoverage', bbox='20.5,57,29,60.3', starttime=iso(a), endtime=iso(b - dt.timedelta(seconds=i)))), f'aike-{paev}-{i}.xml', 60).decode()
        if 'numberMatched="0"' not in x:
            break
    else:
        return None
    if 'FeatureCollection' not in x[:400]:
        raise RuntimeError('välguandmed')
    osa = lambda n: [float(q) for q in (re.search(n + r'[^>]*>([^<]*)<', x) or ['', ''])[1].split()]
    P, V = osa('<gmlcov:positions'), osa('<gml:doubleOrNilReasonTupleList')
    if len(P) // 3 * 4 != len(V):
        raise RuntimeError('välguandmete kuju')
    return sum(V[4 * i] >= 1 and V[4 * i + 2] != 1 and sees(P[3 * i + 1], P[3 * i]) for i in range(len(P) // 3))


def aike(valja, lae, alates=None):
    tee, tana = os.path.join(valja, 'aike.json'), dt.datetime.now(VOOND).date()
    try:
        D = {p: n for p, n in json.load(open(tee, encoding='utf-8'))['paevad']}
    except (OSError, ValueError, KeyError):
        D = {}
    L = [tana - dt.timedelta(i) for i in range(1, ((tana - alates).days if alates else 4) + 1)]
    sees = piir()
    with ThreadPoolExecutor(6) as p:
        for q, n in zip(L, p.map(lambda q: loe(q, sees, lae), L)):
            if n is None:       # tühi vastus ei tõenda, et äikest ei olnud: vana arv jääb alles
                continue
            D.pop(q.isoformat(), None)
            if n >= KOIGE_VAHEM:
                D[q.isoformat()] = n
    if not D:
        raise RuntimeError('äikesepäevi ei ole')
    R = sorted(D.items(), reverse=True)[:MITU]
    json.dump(dict(seis=tana.isoformat(), paevad=R), open(tee, 'w', encoding='utf-8'), separators=(',', ':'))
    return R
