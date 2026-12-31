#!/usr/bin/env python3
"""Lehe „Kelle maa“ andmed Maa- ja Ruumiameti katastrist (WFS kiht kataster:ky_kehtiv).

  python3 -B tooriistad/avaandmed/maaomand.py <ajutine kaust>

Kirjutab kausta eestiavaandmed/kellemaa: maa.json (iga valla ja linna maa omaniku liigi järgi, hektarites) ja riigimaa.webp (riigi ning valdade ja linnade maatükid kaardil).
Omanike nimesid andmetes ei ole. Vajab teeke numpy ja Pillow. Piisab kord aastas: valitud koha maatükid küsib leht ise allikast.
"""
import collections, concurrent.futures as cf, csv, datetime, glob, gzip, json, math, os, sys, time, urllib.parse, urllib.request
import numpy as np
from PIL import Image, ImageDraw

AJUTINE, VALJA = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/kellemaa')
WFS = 'https://gsavalik.envir.ee/geoserver/kataster/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=kataster:ky_kehtiv&sortBy=tunnus&'
LIIK = {'Riigiomand': 0, 'Munitsipaalomand': 1, 'Eraomand': 2, 'Kinnistamata eraomand': 2}      # muu: avalik-õiguslik, segaomand, selgitamisel või puudu
KAST, W, SS = (21.70, 57.50, 28.25, 59.75), 2400, 2      # samad nurgad on kellemaa/leht.js-is


def lae(nimi, **p):
    f = os.path.join(AJUTINE, nimi)
    for i in range(4):
        if os.path.exists(f):
            d = gzip.open(f).read()
            if not d.startswith(b'<') and len(d) > 30: return d
        try:
            q = urllib.request.Request(WFS + urllib.parse.urlencode(p), headers={'User-Agent': 'Mozilla/5.0', 'Accept-Encoding': 'gzip'})
            with urllib.request.urlopen(q, timeout=120) as r: d = r.read()
            open(f, 'wb').write(d if d[:2] == b'\x1f\x8b' else gzip.compress(d))
        except OSError: time.sleep(3 * (i + 1))
    raise RuntimeError(f'{nimi}: allikas ei vasta')


def kokku():
    osa = lambda i: lae(f'omand{i}.csv.gz', propertyName='ov_nimi,omvorm,pindala', count=20000, startIndex=i * 20000, outputFormat='csv').decode()
    O, n = collections.defaultdict(lambda: [0.0] * 4), 0
    with cf.ThreadPoolExecutor(4) as x:
        for t in x.map(osa, range(39)):
            for r in csv.DictReader(t.splitlines()): O[r['ov_nimi']][LIIK.get(r['omvorm'], 3)] += float(r['pindala'] or 0) / 1e4; n += 1
    ha = sum(map(sum, O.values()))
    if len(O) != 78 or not 700000 < n < 780001 or not 4.2e6 < ha < 4.5e6: raise RuntimeError(f'imelik: {len(O)} valda, {n} maatükki, {ha:.0f} ha')
    json.dump({'seis': datetime.date.today().isoformat(), 'tykke': n, 'ov': {k: [round(v) for v in O[k]] for k in sorted(O)}}, open(f'{VALJA}/maa.json', 'w'), ensure_ascii=False, separators=(',', ':')); print(n, round(ha))


def pildiks():
    osa = lambda i: lae(f'tykid{i}.json.gz', propertyName='geom,omvorm', count=5000, startIndex=i * 5000, outputFormat='application/json', CQL_FILTER="omvorm IN ('Riigiomand','Munitsipaalomand')")
    a, f = 6378137.0, 1 / 298.257222101; e = math.sqrt(2 * f - f * f); p1, p2, p0, l0 = map(math.radians, (58, 59 + 1 / 3, 57 + 31 / 60 + 3.19415 / 3600, 24))
    m = lambda p: math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2); t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2))); F = m(p1) / (n * t(p1) ** n); r0 = a * F * t(p0) ** n

    def ll(x, y):
        dx, dy = x - 500000.0, r0 - (y - 6375000.0); T = (np.hypot(dx, dy) / (a * F)) ** (1 / n); p = math.pi / 2 - 2 * np.arctan(T)
        for _ in range(6): p = math.pi / 2 - 2 * np.arctan(T * ((1 - e * np.sin(p)) / (1 + e * np.sin(p))) ** (e / 2))
        return np.arctan2(dx, dy) / n + l0, p
    merc = lambda p: np.log(np.tan(np.pi / 4 + p / 2)); L0, L1 = math.radians(KAST[0]), math.radians(KAST[2]); M0, M1 = merc(math.radians(KAST[1])), merc(math.radians(KAST[3])); s = W * SS / (L1 - L0); H = round((M1 - M0) * s / SS)
    P = [Image.new('L', (W * SS, H * SS), 0) for _ in 'rv']; D = [ImageDraw.Draw(q) for q in P]; L, i = [], 0
    while True:
        R = json.loads(osa(i))['features']; i += 1
        for q in R:
            g = q['geometry']
            for K in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
                K = [np.array(r, float) for r in K]; r = K[0] - K[0][0]; L.append((abs(np.dot(r[:-1, 0], r[1:, 1]) - np.dot(r[1:, 0], r[:-1, 1])), LIIK[q['properties']['omvorm']], K))
        if len(R) < 5000: break
    L.sort(key=lambda q: -q[0])      # suurem tükk enne: selle augus olev väiksem tükk jääb alles
    for _, k, K in L:
        for j, r in enumerate(K):
            lo, la = ll(r[:, 0], r[:, 1]); D[k].polygon(list(zip(((lo - L0) * s).tolist(), ((M1 - merc(la)) * s).tolist())), fill=0 if j else 255)
    r, v = [np.asarray(q.resize((W, H), Image.BOX), float) for q in P]; q = (v / np.maximum(r + v, 1))[..., None]
    o = np.dstack([np.array((125, 178, 255.)) * (1 - q) + np.array((255, 206, 99.)) * q, np.clip(r + v, 0, 255)]).astype('u1')
    Image.fromarray(o, 'RGBA').quantize(16, method=Image.Quantize.FASTOCTREE).convert('RGBA').save(f'{VALJA}/riigimaa.webp', lossless=True, method=6); print(len(L), 'tükki', W, H, os.path.getsize(f'{VALJA}/riigimaa.webp'))


kokku(); pildiks()
