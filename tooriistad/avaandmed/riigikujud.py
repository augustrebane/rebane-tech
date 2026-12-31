"""Riikide kujud võrdluse lehele: eestiavaandmed/vordle/kujud.json = {riik: [ring, …]}. Ring on samal kujul nagu failis rahvastik/piirid.json: esimene punkt ja edasi vahed, ühik 100 m, y kasvab põhja poole.

Kasutus: python3 tooriistad/avaandmed/riigikujud.py   (ühekordne töö; piirid muutuvad harva)
Allikas: Eurostat GISCO, riikide piirid 2024, mõõtkava 1 : 10 miljonit, © EuroGeographics. Iga riik on õiges pindalas ja püsti: projektsiooni keskpunkt on riigi enda keskel (Lamberti pindtruu projektsioon).
Välja jäävad ülemeremaad ja kauged saared (Kanaarid, Assoorid, Madeira, Svalbard, Jan Mayen) ning tillukesed laiud.
"""
import json, math, os, urllib.request

URL = 'https://gisco-services.ec.europa.eu/distribution/v2/countries/geojson/CNTR_RG_10M_2024_4326.geojson'
RIIGID = 'AT BE BG CH CY CZ DE DK EE EL ES FI FR HR HU IE IS IT LT LU LV MT NL NO PL PT RO SE SI SK'.split()
KUHU = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/vordle/kujud.json')
R = 63710.07  # Maa raadius sadades meetrites


def projekt(lon0, lat0):
    a, b = math.radians(lon0), math.radians(lat0)

    def f(p):
        x, y = math.radians(p[0]) - a, math.radians(p[1])
        k = R * math.sqrt(2 / (1 + math.sin(b) * math.sin(y) + math.cos(b) * math.cos(y) * math.cos(x)))
        return k * math.cos(y) * math.sin(x), k * (math.cos(b) * math.sin(y) - math.sin(b) * math.cos(y) * math.cos(x))
    return f


pind = lambda P: abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(P, P[1:] + P[:1]))) / 2


def lihtsaks(P, t):
    """Douglase ja Peuckeri võte ilma rekursioonita."""
    hoia, pinu = {0, len(P) - 1}, [(0, len(P) - 1)]
    while pinu:
        a, b = pinu.pop(); (x, y), (u, v) = P[a], P[b]; d = math.hypot(u - x, v - y); m, k = 0, None
        for i in range(a + 1, b):
            p, q = P[i]; h = abs((u - x) * (y - q) - (x - p) * (v - y)) / d if d else math.hypot(p - x, q - y)
            if h > m: m, k = h, i
        if m > t: hoia.add(k); pinu += [(a, k), (k, b)]
    return [P[i] for i in sorted(hoia)]


def kuju(g):
    """Ringid suuruse järgi, suurim ees."""
    osad = [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]
    osad = [r for r in osad if all(34 < y < 71.3 and -25 < x < 35 for x, y in r)]
    suurim = max(osad, key=pind); x0 = min(p[0] for p in suurim)
    osad = [r for r in osad if min(p[0] for p in r) > x0 - 8]  # Assoorid ja Jan Mayen
    X, Y = [p[0] for r in osad for p in r], [p[1] for r in osad for p in r]; f = projekt((min(X) + max(X)) / 2, (min(Y) + max(Y)) / 2)
    A = sorted(([f(p) for p in r] for r in osad), key=pind, reverse=True); kokku = sum(map(pind, A)); t = math.sqrt(kokku) / 260
    out = []
    for r in A:
        if pind(r) < kokku * .0004: break
        L = lihtsaks(r[:-1] if r[0] == r[-1] else r, t)
        if len(L) < 3: continue
        P = [(round(x), round(y)) for x, y in L]; out.append([v for i, p in enumerate(P) for v in ((p[0], p[1]) if i == 0 else (p[0] - P[i - 1][0], p[1] - P[i - 1][1]))])
    return out, kokku / 100


if __name__ == '__main__':
    with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'avaandmete-uuendaja'}), timeout=60) as v: K = json.load(v)
    V, pindalad = {}, {}
    for q in K['features']:
        k = q['properties']['CNTR_ID']
        if k in RIIGID: k = {'EL': 'GR'}.get(k, k); V[k], pindalad[k] = kuju(q['geometry'])
    assert len(V) == len(RIIGID), set(RIIGID) - set(V)
    open(KUHU, 'w', encoding='utf-8').write('{\n' + ',\n'.join(f'"{k}":{json.dumps(V[k], separators=(",", ":"))}' for k in sorted(V)) + '\n}\n')
    print(os.path.getsize(KUHU) // 1024, 'KB', {k: (round(p), len(V[k]), sum(len(r) // 2 for r in V[k])) for k, p in sorted(pindalad.items())})
