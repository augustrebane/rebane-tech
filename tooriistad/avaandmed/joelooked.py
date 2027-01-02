#!/usr/bin/env python3
"""Lehe joelooked pildid ja andmed: kui palju kõrgemal jõe veepinnast on maa. Käivitatakse käsitsi, kui lisandub jõgi või uuenevad kõrgused:
    python3 -B tooriistad/avaandmed/joelooked.py <kaust toorandmetega> [jõe tunnus …]      (vajab: numpy, pillow, scipy)

Allikad: Maa- ja Ruumiameti laserkõrgused (1 m ruudud, 2021–2024) Mapterhorni kaarditükkidena; jõgede teljed: EELIS (toor/jogi_koik.json).
Veetase loetakse jõe telje pealt iga 15 m tagant ja arvutatakse orus edasi lähimate punktide järgi (kaugem punkt loeb vähem). See on meie arvutus.
Pildi bait = (kõrgus veepinnast + 0,5 m) · 20, seega kuni 12 meetrit; üks punkt on umbes 3,2 meetrit.
"""
import concurrent.futures as cf, json, math, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, median_filter, minimum_filter
from scipy.spatial import cKDTree
from kaugpildid_abi import lest

K = sys.argv[1].rstrip('/') + '/'; AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed', 'joelooked')
KOHAD = [  # tunnus, nimi, jõed, keskkoht L-EST, kus
    ('koiva', 'Koiva', ['Koiva jõgi', 'Mustjõgi'], 637300, 6385900, 'Koiva ja Mustjõgi saavad kokku Eesti ja Läti piiril'),
    ('mustjogi', 'Mustjõgi', ['Mustjõgi'], 644600, 6387400, 'Mustjõgi Mõniste ja Taheva metsade vahel'),
    ('pedja', 'Pedja', ['Pedja jõgi'], 629300, 6491000, 'Pedja jõgi Puurmani kandis'),
    ('raudna', 'Raudna', ['Raudna jõgi'], 574200, 6474300, 'Raudna jõgi Soomaal'),
    ('piusa', 'Piusa', ['Piusa jõgi'], 701300, 6415600, 'Piusa ürgorg Setomaal'),
    ('ahja', 'Ahja', ['Ahja jõgi'], 681000, 6445600, 'Ahja jõgi Taevaskoja kandis'),
    ('peetri', 'Peetri', ['Peetri jõgi'], 652700, 6381900, 'Peetri jõgi Läti piiri lähedal'),
    ('pirita', 'Pirita', ['Pirita jõgi'], 549900, 6591700, 'Pirita jõgi Tallinna ja Viimsi piiril')]
Z, LAI, KORG, MPP = 14, 7.0, 4.9, 3.2


def kraadid(x, y):
    lo, la = 25., 58.5
    for _ in range(6):
        a, b = lest(lo, la); p, q = lest(lo + .001, la), lest(lo, la + .001); d = np.linalg.solve(np.array([[p[0] - a, q[0] - a], [p[1] - b, q[1] - b]]) / .001, [x - a, y - b]); lo += d[0]; la += d[1]
    return float(lo), float(la)


def tykk(x, y):
    f = f'{K}dl/mt/{Z}_{x}_{y}.webp'; os.makedirs(K + 'dl/mt', exist_ok=True)
    if not os.path.exists(f) or os.path.getsize(f) < 100: subprocess.run(['curl', '-sf', '-m', '40', '--retry', '3', '-A', 'andmeproov/1.0', '-o', f, f'https://tiles.mapterhorn.com/{Z}/{x}/{y}.webp'], check=True)
    a = np.asarray(Image.open(f).convert('RGB')).astype(np.float32); return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768


def koht(tunnus, nimi, joed, ex, ey, kus):
    lo, la = kraadid(ex, ey); N = 2 ** Z * 512; X = (lo + 180) / 360 * N; Y = (1 - math.asinh(math.tan(math.radians(la))) / math.pi) / 2 * N; mpp = 40075016.7 * math.cos(math.radians(la)) / N
    w, h = int(LAI * 1000 / mpp / 2) * 2, int(KORG * 1000 / mpp / 2) * 2; x0, y0 = int(X - w / 2), int(Y - h / 2); H = np.zeros((h, w), np.float32); T = [(a, b) for a in range(x0 // 512, (x0 + w - 1) // 512 + 1) for b in range(y0 // 512, (y0 + h - 1) // 512 + 1)]
    with cf.ThreadPoolExecutor(4) as E:
        for (tx, ty), t in zip(T, E.map(lambda q: tykk(*q), T)):
            a, b, c, d = max(x0, tx * 512), max(y0, ty * 512), min(x0 + w, tx * 512 + 512), min(y0 + h, ty * 512 + 512); H[b - y0:d - y0, a - x0:c - x0] = t[b - ty * 512:d - ty * 512, a - tx * 512:c - tx * 512]
    lon = lambda p: (x0 + p) / N * 360 - 180; lat = lambda p: np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * (y0 + p) / N))))
    gx, gy = np.meshgrid(np.linspace(-w * .3, w * 1.3, 12), np.linspace(-h * .3, h * 1.3, 12)); mx, my = lest(lon(gx), lat(gy)); cx, cy = mx.mean(), my.mean(); B = lambda a, b: np.stack([np.ones_like(a), a, b, a * b, a * a, b * b], -1); A = np.linalg.lstsq(B((mx - cx).ravel() / 1e4, (my - cy).ravel() / 1e4), np.stack([gx, gy], -1).reshape(-1, 2), rcond=None)[0]
    P, pikim = [], (0, 0, 0); m = minimum_filter(H, int(max(3, 24 / mpp)) | 1)
    for f in JOED:
        if f['properties']['nimetus'] not in joed: continue
        g = f['geometry']
        for L in (g['coordinates'] if g['type'].startswith('Multi') else [g['coordinates']]):
            e = np.array([p[:2] for p in L]); d = np.r_[0, np.cumsum(np.hypot(*np.diff(e, axis=0).T))]; s = np.arange(0, d[-1], 15.); e = np.stack([np.interp(s, d, e[:, 0]), np.interp(s, d, e[:, 1])], -1); q = B((e[:, 0] - cx) / 1e4, (e[:, 1] - cy) / 1e4) @ A
            i = (q[:, 0] >= 0) & (q[:, 0] < w) & (q[:, 1] >= 0) & (q[:, 1] < h)
            if i.sum() < 8: continue
            if f['properties']['nimetus'] == joed[0]:      # pikim ühtne lõik: kui pikk on jõgi ja kui kaugel on otsad teineteisest
                r = np.flatnonzero(np.diff(np.r_[0, i.astype(int), 0])); a, b = max(zip(r[::2], r[1::2]), key=lambda t: t[1] - t[0]); pikim = max(pikim, ((b - a) * .015, float(np.hypot(*(e[b - 1] - e[a]))) / 1000, 0))
            q = q[i]; v = median_filter(m[q[:, 1].astype(int), q[:, 0].astype(int)], min(i.sum() // 2 * 2 - 1, 41), mode='nearest'); P.append(np.c_[q, v])
    P = np.concatenate(P); k = 4; gx, gy = np.meshgrid(np.arange(k / 2, w, k), np.arange(k / 2, h, k)); d, i = cKDTree(P[:, :2]).query(np.stack([gx, gy], -1).reshape(-1, 2), k=min(60, len(P))); W = 1 / (d + 60 / mpp) ** 2
    V = gaussian_filter(((W * P[i, 2]).sum(1) / W.sum(1)).reshape(gx.shape), 60 / mpp / k); V = np.asarray(Image.fromarray(V.astype(np.float32)).resize((w, h), Image.BILINEAR)); R = gaussian_filter(H, .6) - V
    L = np.asarray(Image.fromarray((cKDTree(P[:, :2]).query(np.stack([gx, gy], -1).reshape(-1, 2))[0].reshape(gx.shape) * mpp).astype(np.float32)).resize((w, h), Image.BILINEAR)); R = np.where(L > 60, np.maximum(R, .3), R)       # jõest kaugemal olev madal maa ei ole jõgi: see täitub alles siis, kui vesi tõuseb
    u, v = round(w * mpp / MPP), round(h * mpp / MPP); R = np.asarray(Image.fromarray(R).resize((u, v), Image.LANCZOS)); b = np.clip((R + .5) * 20, 0, 255).astype(np.uint8); os.makedirs(AVA, exist_ok=True); f = os.path.join(AVA, tunnus + '.webp'); Image.fromarray(b).save(f, quality=90, method=6)
    print(tunnus, (u, v), os.path.getsize(f) // 1024, 'KB; jõgi', [round(t, 1) for t in pikim[:2]], 'vesi', P[:, 2].min(), P[:, 2].max(), 'kuni 1 m', round(float((R < 1).mean()) * 100), '%')
    return dict(id=tunnus, n=nimi, kus=kus, nurk=[round(t, 5) for t in (lon(0), float(lat(h)), lon(w), float(lat(0)))], km=round(pikim[0], 1), otse=round(pikim[1], 1))


if __name__ == '__main__':
    JOED = json.load(open(K + 'toor/jogi_koik.json')); JOED = JOED['features'] if isinstance(JOED, dict) else JOED; O = [koht(*k) for k in KOHAD if not sys.argv[2:] or k[0] in sys.argv[2:]]; f = os.path.join(AVA, 'kohad.json')
    V = {k['id']: k for k in (json.load(open(f)) if os.path.exists(f) else [])} | {k['id']: k for k in O}
    with open(f, 'w', encoding='utf-8') as v: json.dump([V[k[0]] for k in KOHAD if k[0] in V], v, ensure_ascii=False, separators=(',', ':'))
