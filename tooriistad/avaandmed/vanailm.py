"""Sünnipäeva lehe vanad temperatuurid (enne 1991. aastat): eestiavaandmed/synnipaev/vanad/<jaam>-<kuu>.json

Allikas: NOAA GHCN-Daily (CC0), päeva kõrgeim ja madalaim temperatuur. Alates 1991. aastast küsib leht ise Keskkonnaagentuurilt.
Võtame ainult ametlikest kogudest pärit ja NOAA kontrolli läbinud väärtused (allikad r, G, E). Sademeid ja lund ei võta: päeva piir on seal teine ja päevad on nihkes.
Kasutus: python3 -I -B tooriistad/avaandmed/vanailm.py [kaust .dly failidega]   Vanad aastad ei muutu, seega piisab ühest korrast.
Fail: {"a": esimene aasta, "x": [[kõrgeim × 10, …] iga kuupäeva kohta], "n": [[madalaim × 10, …]]}"""
import json, os, sys, urllib.request
SIIN = os.path.dirname(os.path.abspath(__file__)); KUHU = os.path.join(SIIN, '../../eestiavaandmed/synnipaev/vanad'); ALGUS, LOPP = 1930, 1991   # leht pakub sünniaastaid alates 1930
JAAMAD = {'AJHARK01': 'EN000026038', 'AJTART01': 'EN000026242', 'AJPARN01': 'EN000026231', 'AJVORU01': 'EN000026249', 'AJVILS01': 'ENE00100914', 'AJKUND01': 'EN000026045'}


def read(fail):
    if len(sys.argv) > 1:
        return open(os.path.join(sys.argv[1], fail + '.dly')).read().splitlines()
    return urllib.request.urlopen(f'https://www.ncei.noaa.gov/pub/data/ghcn/daily/all/{fail}.dly', timeout=120).read().decode().splitlines()


os.makedirs(KUHU, exist_ok=True)
for jaam, fail in JAAMAD.items():
    D = {}
    for r in read(fail):
        a, k, e = int(r[11:15]), int(r[15:17]), r[17:21]
        if not ALGUS <= a < LOPP or e not in ('TMAX', 'TMIN'):
            continue
        for p in range(31):
            v = r[21 + 8 * p:29 + 8 * p]
            if len(v) == 8 and v[:5] != '-9999' and v[6] == ' ' and v[7] in 'rGE':
                D[a, k, p, e] = int(v[:5])
    for v in {q[:3] for q in D}:   # mõlemad väärtused peavad olema ja omavahel klappima
        x, n = D.get((*v, 'TMAX')), D.get((*v, 'TMIN'))
        if x is None or n is None or x < n or not -450 < n or not x < 370:
            D.pop((*v, 'TMAX'), 0), D.pop((*v, 'TMIN'), 0)
    a0 = min(q[0] for q in D)
    for k in range(1, 13):
        json.dump({'a': a0, **{t: [[D.get((a, k, p, e)) for a in range(a0, LOPP)] for p in range(31)] for t, e in (('x', 'TMAX'), ('n', 'TMIN'))}}, open(os.path.join(KUHU, f'{jaam}-{k}.json'), 'w'), separators=(',', ':'))
    x, n = max((v, q[:3]) for q, v in D.items() if q[3] == 'TMAX'), min((v, q[:3]) for q, v in D.items() if q[3] == 'TMIN')
    print(jaam, a0, len(D) // 2, 'päeva; soojim', x, 'külmim', n)
