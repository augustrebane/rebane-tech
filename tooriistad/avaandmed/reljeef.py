#!/usr/bin/env python3
"""Teeb varjutatud reljeefiga Eesti pildid kaardi alla (yhis/reljeef.js): öine, paber, lumi ja muru. Käivita käsitsi, kui pilt või värvid muutuvad.

  python3 -B tooriistad/avaandmed/reljeef.py [allalaaditud failide kaust]      vajab teeke numpy ja pillow

Allikad: Mapterhorni kõrgusruudud (suum 9), Maa- ja Ruumiameti asustusüksuste piirid (rannajoon), Keskkonnaagentuuri järved.
Pilt on samas projektsioonis mis kaart (Web Mercator); väljaspool Eestit muutub see sujuvalt läbipaistvaks, seal paistab tavaline kaart."""
import concurrent.futures as cf, json, math, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SIIN = os.path.dirname(os.path.abspath(__file__)); JUUR = os.path.join(SIIN, '../../eestiavaandmed/')
sys.path.insert(0, SIIN)
from joed import lae  # noqa: E402
NURGAD = (21.3, 57.32, 28.62, 59.93)      # lääs, lõuna, ida, põhi: samad arvud on failis yhis/reljeef.js
Z = 9


def ll(x, y):
    """L-EST97 -> pikkus ja laius (numpy massiivid)."""
    e = math.sqrt(2 / 298.257222101 - 1 / 298.257222101 ** 2); r = math.radians; L0, B0, p1, p2 = r(24), r(57.51755393055556), r(59 + 1 / 3), r(58)
    m = lambda p: math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2); t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    n = (math.log(m(p1)) - math.log(m(p2))) / (math.log(t(p1)) - math.log(t(p2))); F = m(p1) / (n * t(p1) ** n); R0 = 6378137 * F * t(B0) ** n
    dx, dy = np.asarray(x) - 5e5, R0 - (np.asarray(y) - 6375000); T = (np.hypot(dx, dy) / (6378137 * F)) ** (1 / n); p = np.pi / 2 - 2 * np.arctan(T)
    for _ in range(5): s = e * np.sin(p); p = np.pi / 2 - 2 * np.arctan(T * ((1 - s) / (1 + s)) ** (e / 2))
    return np.degrees(np.arctan2(dx, dy) / n + L0), np.degrees(p)


def px(lo, la): return (lo + 180) / 360 * 2 ** Z * 256, (1 - np.log(np.tan(np.radians(la)) + 1 / np.cos(np.radians(la))) / np.pi) / 2 * 2 ** Z * 256


def main(kaust):
    x0, y1 = (int(round(float(v))) for v in px(NURGAD[0], NURGAD[1])); x1, y0 = (int(round(float(v))) for v in px(NURGAD[2], NURGAD[3])); W, H = x1 - x0, y1 - y0
    # Kõrgused
    os.makedirs(os.path.join(kaust, 'dem'), exist_ok=True); R = [(a, b) for a in range(x0 // 256, x1 // 256 + 1) for b in range(y0 // 256, y1 // 256 + 1)]

    def ruut(q):
        tee = os.path.join(kaust, 'dem', f'{q[0]}_{q[1]}.png')
        if not os.path.exists(tee):
            r = urllib.request.Request(f'https://tiles.mapterhorn.com/{Z}/{q[0]}/{q[1]}.webp', headers={'User-Agent': 'Mozilla/5.0'})
            try: open(tee, 'wb').write(urllib.request.urlopen(r, timeout=30).read())
            except urllib.error.HTTPError as v:
                if v.code != 404: raise
                Image.new('RGB', (256, 256), (128, 0, 0)).save(tee)
        return q, np.asarray(Image.open(tee).convert('RGB').resize((256, 256), Image.BOX) if Image.open(tee).size[0] != 256 else Image.open(tee).convert('RGB')).astype(np.float32)
    k0, r0 = x0 // 256, y0 // 256; D = np.zeros(((y1 // 256 - r0 + 1) * 256, (x1 // 256 - k0 + 1) * 256), np.float32)
    with cf.ThreadPoolExecutor(8) as ex:
        for (a, b), q in ex.map(ruut, R): D[(b - r0) * 256:(b - r0 + 1) * 256, (a - k0) * 256:(a - k0 + 1) * 256] = q[..., 0] * 256 + q[..., 1] + q[..., 2] / 256 - 32768
    D = np.maximum(D, 0); S = 156543 * math.cos(math.radians(58.7)) / 2 ** Z; gy, gx = np.gradient(D, S); T = 14; nx, ny = -gx * T, gy * T; v = (-.55 * nx + .55 * ny + .63) / np.sqrt(nx ** 2 + ny ** 2 + 1) - .63
    lo = (slice(y0 - r0 * 256, y0 - r0 * 256 + H), slice(x0 - k0 * 256, x0 - k0 * 256 + W)); D, v = D[lo], np.clip(v[lo], -.5, .5)
    # Eesti maismaa ja suured järved
    m = Image.new('L', (W * 2, H * 2), 0); d = ImageDraw.Draw(m); jarv = Image.new('L', (W * 2, H * 2), 0); dj = ImageDraw.Draw(jarv)

    def rada(c): a = np.array([q[:2] for q in c]); u, w = px(*ll(a[:, 0], a[:, 1])); return [tuple(q) for q in np.stack([(u - x0) * 2, (w - y0) * 2], 1)]
    osad = lambda g: g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for f in lae('asulad', kaust):
        for P in osad(f['geometry']): q = rada(P[0]); d.polygon(q, fill=255, outline=255)
    for f in lae('kr_jarv', kaust):
        if float(f['properties']['pindala'] or 0) < 60: continue
        for P in osad(f['geometry']):
            q = rada(P[0]); d.polygon(q, fill=0); dj.polygon(q, fill=255, outline=255, width=5)
            for a in P[1:]: d.polygon(rada(a), fill=255)
    M = np.asarray(m.resize((W, H), Image.BOX)).astype(np.float32) / 255; m1 = Image.fromarray((M * 255).astype(np.uint8)); serv = lambda r: np.asarray(m1.filter(ImageFilter.GaussianBlur(r))).astype(np.float32) / 255
    # Naabrite maismaa ranna lähedal: madal ja tasane vesi välja
    Y, X = np.mgrid[0:H, 0:W]; V = (D > 1.5) & ~((abs(D - 30) < 1.2) & (X > W * .77)); V[(Y < H * .19) & (X < W * .86)] = False; V[np.asarray(jarv.resize((W, H), Image.BOX)) > 60] = False
    V = np.asarray(Image.fromarray((V * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255; V *= 1 - np.asarray(jarv.resize((W, H), Image.BOX).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32) / 255
    lahi, kaugel = np.clip(serv(9) * 1.9, 0, 1), np.clip(serv(34) * 2.1, 0, 1); A = np.clip(M + (1 - M) * kaugel * (.35 + .65 * lahi), 0, 1); A[A < .02] = 0
    aar = np.minimum.reduce([X, Y, W - 1 - X, H - 1 - Y]) / 60; A *= np.clip(aar, 0, 1); q = np.sqrt(np.clip(D / 260, 0, 1))[..., None]; r3 = lambda c: np.array(c, np.float32)

    def tee(fail, mad, kor, meri, naaber, tug):
        L = r3(mad) * (1 - q) + r3(kor) * q + v[..., None] * tug * r3([1, 1, 1.08]); O = r3(meri) * (1 - V[..., None]) + (r3(naaber) + v[..., None] * tug * .4) * V[..., None]
        P = O * (1 - M[..., None]) + L * M[..., None]; os.makedirs(os.path.dirname(JUUR + fail), exist_ok=True)
        Image.fromarray(np.dstack([np.clip(P, 0, 255), A * 255]).astype(np.uint8), 'RGBA').save(JUUR + fail, quality=80, alpha_quality=70, method=6); print(fail, W, H, os.path.getsize(JUUR + fail) // 1024, 'KB')
    tee('yhis/reljeef-oo.webp', (30, 37, 92), (74, 76, 146), (17, 24, 64), (20, 26, 60), 150)
    tee('kohanimed/paber.webp', (246, 239, 222), (222, 203, 166), (196, 220, 238), (237, 238, 236), 120)
    tee('joulud/muru.webp', (162, 176, 118), (128, 138, 86), (190, 216, 238), (237, 238, 236), 120)
    tee('joulud/lumi.webp', (238, 243, 251), (255, 255, 255), (190, 216, 238), (237, 238, 236), 120)


if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else '.')
