#!/usr/bin/env python3
"""Lehtede linnuteed, rohelus, merepohi, merejaa ja samallaiusel andmed. Käivitatakse käsitsi, umbes kord aastas:
    python3 -B tooriistad/avaandmed/kaugpildid.py <kaust toorandmetega> [leht …]      (vajab: numpy, pillow, rasterio, shapely)

Toorandmed ja allikad:
  linnud/r_<number>.json   lindude GPS-punktid: Kotkaklubi ja 5D Vision, „BirdMap" GBIF-is (doi.org/10.15468/vnwmrx, CC BY-NC 4.0)
  dl/ndvi.npz              taimede rohelus 16 päeva kaupa 2001–2026: NASA GIBS, MODIS Terra L3 NDVI
  dl/emod.npy              merepõhja kõrgus 1/240° ruutudes: EMODnet Bathymetry 2024
  dl/jaa_<n>.npz           merejää iga viie päeva tagant 2005–2026: NOAA ja NSIDC, IMS 4 km
  dl/wp/g01.npy            rahvaarv 0,1° ruutudes 2026: WorldPop (CC BY 4.0)
  dl/geo/                  linnad: GeoNames (CC BY 4.0); riikide kujud: Natural Earth
Kõik „päevi", „osa" ja „kaugus" arvud on meie arvutus nendest andmetest.
"""
import collections, datetime as D, glob, json, math, os, re, sys
import numpy as np
from PIL import Image
from kaugpildid_abi import lest

AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed')
K = sys.argv[1].rstrip('/') + '/'
my = lambda a: np.log(np.tan(np.pi / 4 + np.radians(a) / 2)) * 180 / np.pi
tagasi = lambda y: np.degrees(2 * np.arctan(np.exp(np.asarray(y) * np.pi / 180)) - np.pi / 2)


def salvesta(leht, nimi, d):
    os.makedirs(os.path.join(AVA, leht), exist_ok=True); f = os.path.join(AVA, leht, nimi)
    with open(f, 'w', encoding='utf-8') as v: json.dump(d, v, ensure_ascii=False, separators=(',', ':'))
    print(leht, nimi, os.path.getsize(f))


def pilt(leht, nimi, a, **q):
    os.makedirs(os.path.join(AVA, leht), exist_ok=True); f = os.path.join(AVA, leht, nimi); Image.fromarray(a).save(f, **q); print(leht, nimi, a.shape, os.path.getsize(f))


KOOD = {r[2]: r[0] for r in (l.split('\t') for l in open(K + 'dl/geo/countryInfo.txt', encoding='utf-8') if l[0] != '#')}      # ISO number → kahetäheline kood
# Linnad, mille eestikeelne nimi GeoNamesis puudub või on vigane
NIMI = dict(l.split('=') for l in '''Bodø=Bodø;Novyy Urengoy=Novõi Urengoi;Rovaniemi=Rovaniemi;Tornio=Tornio;Arkhangel’sk=Arhangelsk;Oulu=Oulu;Raahe=Raahe;Kokkola=Kokkola;Kuopio=Kuopio;Noyabrsk=Nojabrsk;Joensuu=Joensuu;Jyväskylä=Jyväskylä;Gothenburg=Göteborg;Yaroslavl=Jaroslavl;Perm=Perm;Nizhniy Novgorod=Nižni Novgorod;Mirny=Mirnõi;Viciebsk=Vitebsk;Rostov-on-Don=Doni-äärne Rostov;Chisinau=Chişinău;Almaty=Almatõ;Tbilisi=Thbilisi;Tashkent=Taškent;Pyongyang=Pyongyang;Tabriz=Tabriz;Incheon=Incheon;Algiers=Alžiir;Tokyo=Tokyo;Qingdao=Qingdao;Zhengzhou=Zhengzhou;Peshawar=Peshawar;Amman=Amman;Riyadh=Ar-Riyāḑ;Abu Dhabi=Abu Dhabi;Havana=Havanna;Mexico City=México;Sanaa=Şan‘ā’;Khartoum=Hartum;Jeddah=Jiddah;Taipei=Taipei;Kuala Lumpur=Kuala Lumpur;Singapore=Singapur;Mogadishu=Muqdisho;Hong Kong=Hongkong;Cape Town=Kaplinn;Damascus=Damaskus;Copenhagen=Kopenhaagen;Dubai=Dubai;Alexandria=Aleksandria;Kathmandu=Katmandu;İzmir=Izmir;Xi’an=Xi’an;Vorkuta=Vorkuta;Milan=Milano;Belgrade=Belgrad;Chattogram=Chittagong;Bodø=Bodø'''.split(';'))


def riigikujud():
    """[(ISO kahetäheline kood või nimi, kuju)] failist countries-50m (TopoJSON)."""
    import shapely, shapely.affinity
    from shapely.geometry import Polygon, MultiPolygon, box
    t = json.load(open(K + 'dl/geo/w50.json')); s, n = t['transform']['scale'], t['transform']['translate']; A = []
    for a in t['arcs']:
        x = y = 0; L = []
        for p, q in a: x += p; y += q; L.append((x * s[0] + n[0], y * s[1] + n[1]))
        A.append(L)
    ring = lambda r: [p for k, i in enumerate(r) for p in (A[i] if i >= 0 else A[~i][::-1])[1 if k else 0:]]
    def lahti(r):                 # kuju, mis läheb üle 180. pikkuskraadi, tehakse tervikuks ja lõigatakse siis kaheks
        o = [list(r[0])]
        for x, y in r[1:]: o.append([x + round((o[-1][0] - x) / 360) * 360, y])
        if abs(o[-1][0] - o[0][0]) > 300: o += [[o[-1][0], -90], [o[0][0], -90]]       # Antarktika ulatub ümber pooluse
        return o
    def terve(P):
        q = P.buffer(0); T = [shapely.affinity.translate(q.intersection(box(-180 + k, -90, 180 + k, 90)), -k) for k in (-360, 0, 360)]; return [h for v in T for h in getattr(v, 'geoms', [v]) if h.geom_type == 'Polygon' and h.area]
    for g in t['objects']['countries']['geometries']:
        M = [g['arcs']] if g['type'] == 'Polygon' else g.get('arcs', []); P = [h for p in M if len(ring(p[0])) > 3 for h in terve(Polygon(lahti(ring(p[0])), [lahti(ring(h)) for h in p[1:]]))]
        yield KOOD.get(str(g.get('id', '')).zfill(3), g['properties']['name']), MultiPolygon(P).buffer(0)


LINNUD = [  # number, nimi, liik, talv
    ('98', 'Markus', 'kala', 2016), ('70', 'Ahja', 'kurg', 2014), ('12', 'Pirsu', 'must', 2011), ('22', 'Valdur', 'must', 2009), ('97', 'Eedi', 'must', 2021),
    ('109', 'Ivar', 'kurg', 2017), ('110', 'Mati', 'kurg', 2016), ('119', 'Paslepa', 'kurg', 2018), ('27', 'Tõnn', 'konn', 2011)]


def eestimaa():
    """Eesti maismaa (omavalitsuste piirid ilma üle 2 km² järvedeta), meetrites."""
    import shapely
    from shapely.geometry import shape
    O = shapely.union_all([shape(f['geometry']).buffer(0).simplify(60) for f in json.load(open(K + 'toor/ov.json'))['features']], grid_size=1); J = json.load(open(K + 'toor/jarv_koik.json')); J = [shape(f['geometry']).buffer(0) for f in (J['features'] if isinstance(J, dict) else J)]
    return O.difference(shapely.union_all([g for g in J if g.area > 2e6]))


def linnuteed():
    import shapely
    R = list(riigikujud()); T = shapely.STRtree([g for _, g in R]); O = []
    for nr, nimi, liik, y in LINNUD:
        d = {}
        for t, la, lo in json.load(open(f'{K}linnud/r_{nr}.json')):
            p = D.date.fromisoformat(t[:10])
            if D.date(y, 7, 1) <= p < D.date(y + 1, 7, 1): d.setdefault((p - D.date(y, 7, 1)).days, []).append((la, lo))
        # üks punkt päevas (päeva keskmine mõõtmine), ümardatud umbes kümne kilomeetrini: pesa täpset kohta ei näita
        P = [[k, round(v[len(v) // 2][0] * 10), round(v[len(v) // 2][1] * 10)] for k, v in sorted(d.items())]; W = []
        for _, la, lo in P:
            i = T.query_nearest(shapely.Point(lo / 10, la / 10), max_distance=3); W.append(R[i[0]][0] if len(i) else '')
        km = lambda a, b: 2 * 6371 * math.asin(math.sqrt(math.sin(math.radians(b[1] - a[1]) / 20) ** 2 + math.cos(math.radians(a[1] / 10)) * math.cos(math.radians(b[1] / 10)) * math.sin(math.radians(b[2] - a[2]) / 20) ** 2))
        riigid = [n for i, n in enumerate(W) if not i or n != W[i - 1]]; O.append(dict(n=nimi, l=liik, y=y, P=[v for p in P for v in p], R=[[P[i][0], n] for i, n in enumerate(W) if not i or n != W[i - 1]], km=round(sum(km(a, b) for a, b in zip(P, P[1:])), -2)))
        lo = min(P, key=lambda p: p[1]); print(nimi, liik, y, len(P), 'km', O[-1]['km'], 'lõunas', lo, W[P.index(lo)], len(set(riigid)), 'algus', P[0], 'lõpp', P[-1])
    salvesta('linnuteed', 'linnud.json', O)
    # Maismaa kuju Euroopa ja Aafrika kaardi jaoks: kraadi sajandikud, vahedega
    from shapely.geometry import box
    b = box(-82, -42, 128, 83); M = shapely.union_all([g for _, g in R]).intersection(b).simplify(.09); L = []
    for g in M.geoms:
        if g.area < (.12 if -25 < g.centroid.x < 60 and g.centroid.y > -12 else 2): continue
        if not (-25 < g.centroid.x < 60): g = g.simplify(.3)
        for r in [g.exterior, *[h for h in g.interiors if shapely.Polygon(h).area > .2]]:
            x = y0 = 0; q = []
            for a, c in r.coords: a, c = round(a * 20), round(c * 20); q += [a - x, c - y0]; x, y0 = a, c
            L.append(q)
    G = []
    for n, g in R:       # riigipiirid õrnalt
        h = g.intersection(box(-25, -42, 75, 75))
        if h.is_empty or h.area < .2: continue
        for r in [q.exterior for q in getattr(h, 'geoms', [h]) if q.geom_type == 'Polygon' and q.area > .3]:
            x = y0 = 0; q = []
            for a, c in r.simplify(.14).coords: a, c = round(a * 20), round(c * 20); q += [a - x, c - y0]; x, y0 = a, c
            G.append(q)
    salvesta('linnuteed', 'maa.json', dict(maa=L, riigid=G))


def rohelus():
    S = np.load(K + 'dl/ndvi.npz'); N = sorted(S); W, H = 840, 580
    F = collections.defaultdict(list); [F[D.date.fromisoformat(n).timetuple().tm_yday].append(S[n]) for n in N]; A = sorted(F)
    KM = np.array([np.nanmean(np.stack(F[d]), 0) for d in A]); hea = np.nanmax(KM, 0) > .35
    import shapely; from scipy.ndimage import distance_transform_edt
    E = eestimaa(); X, Y = lest(*np.meshgrid(21.3 + (np.arange(W) + .5) * 7.4 / W, 59.94 - (np.arange(H) + .5) * 2.64 / H)); shapely.prepare(E); maa = hea & shapely.contains_xy(E, X, Y); print(A, maa.sum(), (shapely.contains_xy(E, X, Y) & ~hea).sum())
    u, v = distance_transform_edt(~maa, return_distances=False, return_indices=True); KM = np.nan_to_num(KM)[:, u, v]       # väljaspool Eestit korratakse lähimat maaruutu, et joonisel ei jääks serva auke
    L = []                                             # Eesti piirjoon: 1/500 kraadi, vahedega (pikkus, laius)
    lo0, la0 = np.meshgrid(np.linspace(21, 29, 161), np.linspace(57, 60.2, 129)); xx, yy = lest(lo0, la0); q = np.stack([(xx - 5.5e5) / 2e5, (yy - 6.5e6) / 2e5]); T = lambda x, y: np.stack([x ** i * y ** j for i in range(6) for j in range(6 - i)], -1); C = np.linalg.lstsq(T(*q).reshape(-1, 21), np.stack([lo0, la0], -1).reshape(-1, 2), rcond=None)[0]
    print('tagasiarvutuse viga kraadides', np.abs(T(*q) @ C - np.stack([lo0, la0], -1)).max())
    for g in E.simplify(110).geoms:
        if g.area < 4e5: continue
        for r in [g.exterior, *[h for h in g.interiors if shapely.Polygon(h).area > 1e6]]:
            z = np.array(r.coords); z = np.round(T((z[:, 0] - 5.5e5) / 2e5, (z[:, 1] - 6.5e6) / 2e5) @ C * 500).astype(int); z = z[np.r_[True, np.any(np.diff(z, axis=0), 1)]]; L.append([int(v) for v in np.diff(z, axis=0, prepend=[[0, 0]]).ravel()])
    salvesta('yhis', 'eestimaa.json', L)
    # samale kohale kui yhis/reljeef-oo.webp: PIND.nurk = lääs 21.3, lõuna 57.32, ida 28.62, põhi 59.93
    w = 440; h = round(w * (my(59.93) - my(57.32)) / (28.62 - 21.3)); lo = 21.3 + (np.arange(w) + .5) * 7.32 / w; la = tagasi(my(59.93) - (np.arange(h) + .5) * (my(59.93) - my(57.32)) / h)
    J = np.clip(((lo - 21.3) / 7.4 * W).astype(int), 0, W - 1); I = np.clip(((59.94 - la) / 2.64 * H).astype(int), 0, H - 1)
    V = 4; o = np.zeros((h * math.ceil((len(A) + 1) / V), w * V), np.uint8)
    for k in range(len(A)): o[k // V * h:(k // V + 1) * h, k % V * w:(k % V + 1) * w] = np.clip(KM[k][np.ix_(I, J)] * 250, 0, 250).astype(np.uint8)
    k = len(A); o[k // V * h:(k // V + 1) * h, k % V * w:(k % V + 1) * w] = maa[np.ix_(I, J)] * 255; pilt('rohelus', 'rohelus.webp', o, quality=82, method=6)
    # Iga aasta: mis päeval tõuseb kogu maa keskmine kevadel üle 0,5 ja langeb sügisel alla selle; 16 päeva kaupa, vahepeal sirgjoonega
    P = {}
    for n in N:
        v = S[n][maa]; q = D.date.fromisoformat(n)
        if np.isfinite(v).mean() > .5: P.setdefault(q.year, []).append((q.timetuple().tm_yday + 8, float(np.nanmean(v))))
    R = []; piir = .55
    for y, L in sorted(P.items()):
        kevad = next((a[0] + (piir - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) for a, b in zip(L, L[1:]) if a[1] < piir <= b[1] and 60 < a[0] < 180), None); sygis = next((a[0] + (a[1] - piir) / (a[1] - b[1]) * (b[0] - a[0]) for a, b in zip(L, L[1:]) if a[1] >= piir > b[1] and a[0] > 200), None); R.append([y, kevad and round(kevad), sygis and round(sygis)])
    print(R); print([round(float(KM[k][maa].mean()), 3) for k in range(len(A))]); salvesta('rohelus', 'aastad.json', dict(paevad=[a + 8 for a in A], w=w, h=h, v=V, aastad=R, kesk=[round(float(KM[k][maa].mean()), 3) for k in range(len(A))]))


def merepohi():
    M = np.load(K + 'dl/emod.npy')                       # read põhjast lõunasse alates 66.5, veerud alates 9°, samm 1/240°
    def tykk(nimi, lo0, la0, lo1, la1, w):
        h = round(w * (my(la1) - my(la0)) / (lo1 - lo0)); lo = lo0 + (np.arange(w) + .5) * (lo1 - lo0) / w; la = tagasi(my(la1) - (np.arange(h) + .5) * (my(la1) - my(la0)) / h)
        x, y = (lo - 9) * 240 - .5, (66.5 - la) * 240 - .5; j, i = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - j, (y - i)[:, None]; i, j = np.clip(i, 0, M.shape[0] - 2), np.clip(j, 0, M.shape[1] - 2)
        a = (M[np.ix_(i, j)] * (1 - fx) + M[np.ix_(i, j + 1)] * fx) * (1 - fy) + (M[np.ix_(i + 1, j)] * (1 - fx) + M[np.ix_(i + 1, j + 1)] * fx) * fy
        # bait: 0 maismaa; mere sügavus d → 1 + 11.8·√d, nii on madal meri täpsem
        v = np.where(a >= 0, 0, np.clip(np.round(1 + 11.8 * np.sqrt(np.maximum(-a, 0))), 1, 255)).astype(np.uint8); pilt('merepohi', nimi, v, lossless=True, quality=100, method=6)
        # põhja valgus ja vari: valgus loodest, kõrgused kümme korda suuremad
        m = (lo1 - lo0) / w * 111300 * np.cos(np.radians(la))[:, None]; s = np.minimum(a, 0); gy, gx = np.gradient(s); gx, gy = gx / m * 22, gy / m * 22; n = np.sqrt(gx * gx + gy * gy + 1); z = (-gx * -.5 - gy * -.5 + .7071) / n / .7071; pilt('merepohi', nimi.replace('.', '-vari.'), np.clip(128 + (z - 1) * 128, 0, 255).astype(np.uint8), quality=78, method=6)
        d = np.where(a < 0, -a, 0); r = np.cos(np.radians(la))[:, None] ** 2; osa = lambda s: float(((d > s) * r).sum() / ((d > 0) * r).sum()); print(nimi, h, 'sügavaim', d.max(), 'keskmine', float((d * r).sum() / ((d > 0) * r).sum()), [(s, round(osa(s) * 100)) for s in (5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200)]); return h
    tykk('meri.webp', 15.5, 53.6, 30.5, 66, 900); tykk('eesti.webp', 21.3, 57.0, 28.6, 60.2, 1400)


def merejaa():
    P = {}
    for f in glob.glob(K + 'dl/jaa_*.npz'):
        z = np.load(f)
        for n in z.files: P[D.date.fromisoformat(n)] = z[n]
    T = collections.defaultdict(list); [T[p.year + (p.month == 12)].append((p, a)) for p, a in sorted(P.items())]; A = sorted(T); h, w = next(iter(P.values())).shape
    maa = np.mean([np.isin(a, (2, 4)) for a in list(P.values())[::9]], 0) > .6; lo = 9 + (np.arange(w) + .5) * 22 / w; la = tagasi(my(66) - (np.arange(h) + .5) * (my(66) - my(53.6)) / h); LO, LA = np.meshgrid(lo, la)
    # Läänemeri: välja jäävad Norra meri, Skagerrak, Kattegat ja suured järved (Laadoga, Oneega, Vänern, Vättern, Peipsi)
    from scipy import ndimage
    vesi = ~maa; vesi &= ~((LO < 12.9) & (LA > 55.9)) & ~(LO < 10.9) & ~((LO < 14.5) & (LA > 62)); L, n = ndimage.label(vesi); meri = L == np.argmax(np.bincount(L[L > 0])); print('meri', meri.sum())
    r = np.cos(np.radians(LA)) ** 2; osa = lambda m: float((m * r)[meri].sum() / r[meri].sum()); V = 8; o = np.zeros((h * math.ceil((len(A) + 1) / V), w * V), np.uint8); R = []
    for k, y in enumerate(A):
        L = T[y]; J = np.array([(a == 3) & meri for _, a in L]); s = [osa(j) for j in J]; i = int(np.argmax(s)); paevi = J.sum(0) * 5 * (33 / len(L)) if len(L) > 20 else J.sum(0) * 5
        o[k // V * h:(k // V + 1) * h, k % V * w:(k % V + 1) * w] = np.clip(paevi, 0, 250).astype(np.uint8); km = 394000
        R.append([y, round(s[i] * 100), f'{L[i][0]:%Y-%m-%d}', len(L), [round(q * 100) for q in s], [(p - D.date(y - 1, 12, 1)).days for p, _ in L]]); print(y, len(L), R[-1][1], R[-1][2])
    k = len(A); o[k // V * h:(k // V + 1) * h, k % V * w:(k % V + 1) * w] = np.where(meri, 255, np.where(maa, 0, 120)); pilt('merejaa', 'jaa.webp', o, lossless=True, quality=100, method=6)
    import shapely                                      # täpne rannajoon jää peale
    from shapely.geometry import box
    M = shapely.union_all([g for _, g in riigikujud()]).intersection(box(-25, 22, 75, 78)).simplify(.012); L = []
    for g in M.geoms:
        if g.area < (.004 if 9 < g.centroid.x < 31 else .05): continue
        g = shapely.union(g.intersection(box(9, 53.5, 31, 66.1)), g.simplify(.12).difference(box(9, 53.5, 31, 66.1)), grid_size=.01) if g.bounds[0] < 9 or g.bounds[2] > 31 else g
        for g in getattr(g, 'geoms', [g]):
            if g.geom_type != 'Polygon' or g.area < .004: continue
            x = y = 0; q = []
            for p, b in g.exterior.coords: p, b = round(p * 100), round(b * 100); q += [p - x, b - y]; x, y = p, b
            L.append(q)
    salvesta('merejaa', 'maa.json', L)
    # jääpäevad Eesti vetes: lähim mereruut
    KOHT = {'Pärnu laht': (58.27, 24.4), 'Väinameri': (58.75, 23.25), 'Narva laht': (59.55, 27.8), 'Tallinna laht': (59.6, 24.7), 'Ruhnu ümbrus': (57.85, 23.4)}; ij = np.argwhere(meri)
    for n, (a, b) in KOHT.items():
        i, j = ij[np.argmin(((LA[meri] - a) * 2) ** 2 + (LO[meri] - b) ** 2)]; KOHT[n] = [int(o[k // V * h + i, k % V * w + j]) for k in range(len(A))]; print(n, KOHT[n], round(float(LA[i, j]), 2), round(float(LO[i, j]), 2))
    salvesta('merejaa', 'kohad.json', KOHT)
    salvesta('merejaa', 'talved.json', dict(w=w, h=h, v=V, nurk=[9, 53.6, 31, 66], talved=R))


def samallaiusel():
    import shapely, rasterio.features, rasterio.transform
    from shapely.geometry import mapping
    G = np.load(K + 'dl/wp/g01.npy')[:1440, :3600]; R = list(riigikujud()); Q = rasterio.features.rasterize([(mapping(g.buffer(.04)), i + 1) for i, (_, g) in enumerate(R) if not g.is_empty], (1440, 3600), transform=rasterio.transform.from_origin(-180, 84, .1, .1), all_touched=True, dtype='uint16')
    kokku = G.sum(); N = [n for n, _ in R]; B = {}
    for la in range(80, -57, -1):                          # laiuskraad la: riba la − 0,5 … la + 0,5
        i = round((84 - la - .5) * 10); r, q = G[i:i + 10], Q[i:i + 10]; s = collections.Counter(); [s.update({N[k - 1]: float(r[q == k].sum())}) for k in np.unique(q) if k]
        t = float(r.sum()); B[la] = [round(t / 1000), [[n, round(v / 1000)] for n, v in s.most_common(9) if v > 500]]
    print('kokku', kokku / 1e9, 'põhja pool 58.6°', G[:254].sum() / kokku, [B[x] for x in (59, 58, 45, 23, 0, -34)])
    # rahvas 1° ruutudes: [lai, pikkus, tuhat inimest]
    P = G.reshape(144, 10, 360, 10).sum((1, 3)); L = [[83 - i, j - 180, round(P[i, j] / 1000)] for i, j in zip(*np.nonzero(P > 15000))]; print(len(L))
    osa = np.cumsum(G.sum(1)) / kokku; C = []
    for la, S in json.load(open(K + 'dl/geo/valik.json')):       # suuremad linnad iga laiuskraadi kohta: [eesti nimi, ingliskeelne nimi, riik, lai, pikkus, tuhat inimest]
        C += [[NIMI.get(en) or et or en, en, r, round(a, 1), round(o, 1), n // 1000] for n, en, et, r, a, o in S]
    salvesta('samallaiusel', 'read.json', dict(kokku=round(float(kokku) / 1e6), ribad=[[la, *B[la], round(float(osa[round((84 - la) * 10) - 1]) * 1000, 1)] for la in B], P=[int(v) for p in L for v in p], linnad=C))
    from shapely.geometry import box
    G = box(-5.9, 35.75, -5.3, 36.05); M = shapely.union_all([g for _, g in R]).difference(G).simplify(.3); L = []       # Gibraltari väin jääb lahti
    for g in M.geoms:
        if g.area < 1.1: continue
        for r in [g.exterior, *[h for h in g.interiors if shapely.Polygon(h).area > 4]]:
            x = y = 0; q = []
            for a, b in r.coords: a, b = round(a * 5), round(b * 5); q += [a - x, b - y]; x, y = a, b
            L.append(q)
    salvesta('samallaiusel', 'maa.json', L)


if __name__ == '__main__':
    for n in sys.argv[2:] or ['linnuteed', 'rohelus', 'merepohi', 'merejaa', 'samallaiusel']: globals()[n]()
