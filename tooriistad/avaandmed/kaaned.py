"""Avaandmete esilehe kastide pildid (eestiavaandmed/<leht>/pilt.svg): üks sari, iga leht oma värvis.

Kasutus: python3 tooriistad/avaandmed/kaaned.py [leht …]     (tekst kontuurideks: pip install fonttools brotli)
Pärast seda: node tooriistad/versioonid.mjs

Pilt on 1000 × 545, aga näha on ainult ülemine osa: alla umbes y = 235 tuleb teksti kast. Väikeses kastis paistab keskmine riba x = 290–710.
Reegel: taust ja maastik lehe värvi toonides, peategelane kreemikas, valgus oranž või kollane. Pildid on joonistused, mitte andmed; ainult „Eesti arvudes“ kaart tuleb päris arvudest.
"""
import json, math, os, random, re, sys

AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
KREEM, VALGE, ORANZ, TULI, KOLLANE, OO = '#fff1dc', '#ffffff', '#ff9a5c', '#e0621c', '#ffd65c', '#0b0f2d'
css = open(os.path.join(AVA, 'yhis/stiil.css'), encoding='utf-8').read()


def sega(a, b, p):
    """Värv a, millest p osa on b."""
    x, y = ([int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in (a, b))
    return '#' + ''.join(f'{round(m + (n - m) * p):02x}' for m, n in zip(x, y))


n = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.') if isinstance(v, float) else str(v)
g = lambda *a, **k: '<g' + ''.join(f' {x.replace("_", "-")}="{y}"' for x, y in k.items()) + '>' + ''.join(a) + '</g>'
tee = lambda d, f, **k: f'<path d="{d}" fill="{f}"' + ''.join(f' {x.replace("_", "-")}="{y}"' for x, y in k.items()) + '/>'
joon = lambda d, v, w=4, **k: tee(d, 'none', **{'stroke': v, 'stroke_width': w, 'stroke_linecap': 'round', 'stroke_linejoin': 'round', **k})
ring = lambda x, y, r, f, **k: f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{f}"' + ''.join(f' {a.replace("_", "-")}="{b}"' for a, b in k.items()) + '/>'
kast = lambda x, y, w, h, f, r=0, **k: f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}"' + (f' rx="{n(r)}"' if r else '') + f' fill="{f}"' + ''.join(f' {a.replace("_", "-")}="{b}"' for a, b in k.items()) + '/>'
ovaal = lambda x, y, a, b, f, **k: f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{n(b)}" fill="{f}"' + ''.join(f' {p.replace("_", "-")}="{q}"' for p, q in k.items()) + '/>'


class Leht:
    """Lehe värvi toonid ja sagedased maastikuosad."""

    def __init__(self, k):
        self.k, self.v = k, re.search(r'\.' + k + r' \{ --v: (#\w+)', css)[1]
        tume = '#4a2c00' if k == 'koolitee' else OO
        self.t = lambda p: sega(self.v, tume, p)  # tumedam
        self.h = lambda p: sega(self.v, '#ffffff', p)  # heledam
        self.s = lambda p: sega(self.v, KREEM, p)  # soojem
        self.r = random.Random(k)
        self.defs = ''

    def taevas(self, ylal, all_, kuni=250):
        self.defs += f'<linearGradient id="t" x1="0" y1="0" x2="0" y2="{kuni}" gradientUnits="userSpaceOnUse"><stop stop-color="{ylal}"/><stop offset="1" stop-color="{all_}"/></linearGradient>'
        return kast(0, 0, 1000, 545, 'url(#t)')

    def kuma(self, x, y, r, f, p=.55, nimi='k'):
        """Valguse kuma ümber päikese, akna või lõkke."""
        nimi += str(len(self.defs))
        self.defs += f'<radialGradient id="{nimi}"><stop stop-color="{f}" stop-opacity="{p}"/><stop offset="1" stop-color="{f}" stop-opacity="0"/></radialGradient>'
        return ring(x, y, r, f'url(#{nimi})')

    def paike(self, x, y, r, f=KOLLANE):
        return self.kuma(x, y, r * 3.2, f, .5) + ring(x, y, r, f)

    def tahed(self, m, y1=235, f=VALGE):
        return g(*[ring(self.r.uniform(0, 1000), self.r.uniform(0, y1), self.r.choice([1.2, 1.6, 2.2, 3]), f, opacity=n(self.r.uniform(.35, 1))) for _ in range(m)])

    def kynkad(self, y, a, f, samm=140, nihe=0):
        """Pehmed künkad kõrgusel y, laine a."""
        d, x = f'M-20 545V{n(y + a * math.sin(nihe))}', -20
        while x < 1020:
            y0, y1 = y + a * math.sin(nihe + x / samm), y + a * math.sin(nihe + (x + samm) / samm)
            d += f'C{n(x + samm / 2)} {n(y0)} {n(x + samm / 2)} {n(y1)} {n(x + samm)} {n(y1)}'
            x += samm
        return tee(d + 'V545z', f)

    def kuusk(self, x, y, h, f, hele=None):
        """Kuusk jalaga punktis x, y; hele = valgustatud parem pool."""
        L = [(.0, .42, .19), (.2, .68, .27), (.42, .93, .35)]
        t = kast(x - h * .03, y - h * .1, h * .06, h * .1, f)
        t += tee(''.join(f'M{n(x)} {n(y - h + h * a)}L{n(x + h * w)} {n(y - h + h * b)}H{n(x - h * w)}z' for a, b, w in L), f, stroke=f, stroke_width=n(h * .03), stroke_linejoin='round')
        return t + (tee(''.join(f'M{n(x)} {n(y - h + h * a)}L{n(x + h * w)} {n(y - h + h * b)}H{n(x)}z' for a, b, w in L), hele) if hele else '')

    def mets(self, y, f, x0=-10, x1=1010, h=(46, 80), samm=26):
        x, t = x0, ''
        while x < x1:
            k = self.r.uniform(*h)
            t += f'M{n(x)} {n(y - k)}L{n(x + k * .3)} {n(y + 4)}H{n(x - k * .3)}z'
            x += self.r.uniform(samm * .6, samm * 1.4)
        return tee(t, f, stroke=f, stroke_width=3, stroke_linejoin='round')

    def puu(self, x, y, r, f, hele=None):
        return kast(x - r * .1, y - r * .9, r * .2, r * .9, self.t(.6), 1) + ring(x, y - r * 1.6, r, f) + (ring(x + r * .28, y - r * 1.85, r * .5, hele) if hele else '')

    def pilv(self, x, y, s, f, **k):
        return tee(f'M{n(x - 52 * s)} {n(y)}a{n(22 * s)} {n(22 * s)} 0 0 1 {n(6 * s)} {n(-43 * s)}a{n(34 * s)} {n(34 * s)} 0 0 1 {n(64 * s)} {n(-9 * s)}a{n(26 * s)} {n(26 * s)} 0 0 1 {n(38 * s)} {n(25 * s)}a{n(14 * s)} {n(14 * s)} 0 0 1 {n(-4 * s)} {n(27 * s)}z', f, **k)

    def maja(self, x, y, w, h, f=KREEM, katus=None, aken=KOLLANE, uks=True, vari=True, read=1):
        """Viilkatusega maja, vasak alumine nurk x, y."""
        katus, k = katus or self.t(.55), h * .55
        t = tee(f'M{n(x)} {n(y)}V{n(y - h)}L{n(x + w / 2)} {n(y - h - k)}L{n(x + w)} {n(y - h)}V{n(y)}z', f)
        if vari: t += tee(f'M{n(x + w / 2)} {n(y)}V{n(y - h - k)}L{n(x + w)} {n(y - h)}V{n(y)}z', OO, opacity='.13')
        t += joon(f'M{n(x - w * .08)} {n(y - h + k * .16)}L{n(x + w / 2)} {n(y - h - k)}L{n(x + w * 1.08)} {n(y - h + k * .16)}', katus, n(max(5, w * .07)))
        a = w * .19
        for r in range(read):
            ya = y - h * (.88 - r * .5)
            t += kast(x + w * .17, ya, a, a * 1.15, aken, 2) + kast(x + w * .64, ya, a, a * 1.15, aken, 2)
        if uks: t += kast(x + w * .41, y - h * .46, w * .18, h * .46, katus, 2)
        return t

    def vesi(self, y, f, laik, m=26, y1=300):
        t = kast(0, y, 1000, 545 - y, f)
        for _ in range(m):
            yy = self.r.uniform(y + 8, y1); w = self.r.uniform(18, 70) * (.6 + (yy - y) / 120)
            t += joon(f'M{n(self.r.uniform(0, 1000))} {n(yy)}h{n(w)}', laik, 3, opacity=n(self.r.uniform(.25, .7)))
        return t

    def linnud(self, x, y, m, f, s=1):
        return joon(''.join(f'M{n(x + dx * s - 9 * s)} {n(y + dy * s - 5 * s)}q{n(5 * s)} {n(-3 * s)} {n(9 * s)} {n(5 * s)}q{n(4 * s)} {n(-8 * s)} {n(9 * s)} {n(-5 * s)}' for dx, dy in m), f, n(2.6 * s))

    def noel(self, x, y, s, f=TULI, sees=KREEM):
        """Kaardinõel teravikuga punktis x, y."""
        return tee(f'M{n(x)} {n(y)}C{n(x - 8 * s)} {n(y - 16 * s)} {n(x - 21 * s)} {n(y - 24 * s)} {n(x - 21 * s)} {n(y - 40 * s)}a{n(21 * s)} {n(21 * s)} 0 0 1 {n(42 * s)} 0c0 {n(16 * s)} {n(-13 * s)} {n(24 * s)} {n(-21 * s)} {n(40 * s)}z', f, stroke=KREEM, stroke_width=n(3.5 * s)) + ring(x, y - 40 * s, 8 * s, sees)


_font = {}


def tekst(s, x, y, suurus, f, kaal=800, kesk=True, tihe=-.03, **k):
    """Tekst kontuurina, sest pildifail lehe kirja ei näe."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    if kaal not in _font:
        F = TTFont(os.path.join(AVA, '../font/bricolage.woff2')); T = {a.axisTag: a.defaultValue for a in F['fvar'].axes}; T['wght'] = kaal
        _font[kaal] = instantiateVariableFont(F, T)
    F = _font[kaal]; G, C, m = F.getGlyphSet(), F.getBestCmap(), suurus / F['head'].unitsPerEm
    nimed = [C[ord(c)] for c in s]; lai = sum(G[a].width * m + tihe * suurus for a in nimed) - tihe * suurus
    x -= lai / 2 if kesk else 0; d = ''
    for a in nimed:
        p = SVGPathPen(G, lambda v: n(round(v, 1))); G[a].draw(TransformPen(p, (m, 0, 0, -m, x, y))); d += p.getCommands(); x += G[a].width * m + tihe * suurus
    return tee(d, f, **k)


PILDID = {}


def pilt(f):
    PILDID[f.__name__] = f
    return f


def kirjuta(k, kaust=None):
    L = Leht(k); sisu = PILDID[k](L)
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 545" width="1000" height="545"><defs>{L.defs}</defs>{sisu}</svg>'
    s = re.sub(r'(?<=[\d ])-?0\.0(?=\D)', '0', s)
    open(os.path.join(kaust or os.path.join(AVA, k), 'pilt.svg' if not kaust else k + '.svg'), 'w', encoding='utf-8').write(s)
    return len(s)


# ---- Sinu kodukoht ----


@pilt
def kodu(L):
    t = L.taevas(L.t(.66), sega(L.v, ORANZ, .55), 225) + L.tahed(34, 90) + L.kuma(500, 205, 420, KOLLANE, .5)
    for x, w, h in ((-10, 90, 92), (88, 60, 130), (156, 84, 74), (742, 70, 96), (820, 66, 140), (894, 120, 84)):
        t += kast(x, 206 - h, w, 300, L.t(.34), 4) + g(*[kast(x + 12 + i * 20, 220 - h + j * 24, 9, 12, KOLLANE, 1.5, opacity=n(L.r.choice([.12, .3, .85]))) for i in range(int(w / 20) - 0) for j in range(int(h / 26))])
    t += L.mets(212, L.t(.5), h=(26, 48)) + L.kynkad(208, 3, L.t(.62))
    # pood
    t += kast(196, 128, 150, 80, KREEM, 4) + kast(210, 156, 78, 36, KOLLANE, 3) + kast(300, 156, 30, 52, L.t(.5), 3) + kast(196, 112, 150, 20, L.t(.5), 4)
    t += ''.join(tee(f'M{190 + i * 27} 130h27v14a13.5 9 0 0 1-27 0z', TULI if i % 2 == 0 else '#fff8ec') for i in range(6))
    # maja, puu, buss
    t += L.puu(396, 208, 26, L.t(.36), L.t(.18)) + kast(548, 74, 18, 40, L.t(.55), 2) + L.maja(424, 208, 160, 84)
    t += L.puu(610, 208, 21, L.t(.36), L.t(.18)) + kast(646, 150, 170, 46, KOLLANE, 11) + ''.join(kast(658 + i * 30, 158, 24, 17, L.t(.6), 3) for i in range(5)) + ring(684, 197, 11, OO) + ring(684, 197, 4, KREEM) + ring(780, 197, 11, OO) + ring(780, 197, 4, KREEM)
    return t + L.noel(504, 76, 1.12)


@pilt
def vanad(L):
    b, m = '#efd9ad', '#8a6234'
    t = kast(0, 0, 1000, 545, L.t(.42)) + ''.join(kast(0, y, 1000, 3, L.t(.6), opacity='.7') for y in (58, 126, 194, 262)) + L.kuma(500, 90, 520, ORANZ, .4)
    s = kast(196, 30, 612, 400, OO, 4, opacity='.35') + kast(190, 18, 612, 400, b, 4)
    s += tee('M190 150C260 128 300 168 370 160S470 96 540 104 640 164 802 140v26C640 190 600 132 540 130S440 192 370 188 260 158 190 178z', '#b9c6ae')
    s += joon('M250 18C262 90 320 120 330 172S300 230 310 300M330 172C420 200 560 176 802 214M470 18C480 70 560 80 620 60S740 60 802 40', m, 3, opacity='.75')
    for x, y in ((262, 84), (276, 98), (290, 80), (244, 100), (650, 104), (666, 92), (680, 108), (696, 94), (590, 210), (604, 200)): s += ring(x, y, 7, 'none', stroke=m, stroke_width=2) + joon(f'M{x} {y + 7}v5', m, 2)
    for x, y in ((390, 122), (412, 116), (396, 142), (420, 138), (572, 168), (592, 162)): s += kast(x, y, 14, 10, m, 1)
    s += tee('M428 104v-26l9-18 9 18v26z', m) + joon('M437 60v-14M431 52h12', m, 2.6)
    s += joon('M352 196C390 150 450 178 488 146S560 60 606 92', TULI, 6, stroke_dasharray='.1 14') + joon('M596 82l22 22M618 82l-22 22', TULI, 7)
    s += g(ring(730, 92, 34, 'none', stroke=m, stroke_width=2), tee('M730 50l9 42-9 42-9-42z', m), tee('M688 92l42-9 42 9-42 9z', m, opacity='.55'), ring(730, 92, 5, b))
    for x in (176, 774): s += kast(x, 4, 40, 430, sega(b, m, .28), 20) + kast(x + 8, 4, 12, 430, '#fbecc9', 6) + kast(x + 6, -8, 28, 18, L.t(.3), 5)
    return t + g(s, transform='rotate(-2 500 120)')


@pilt
def tulevik(L):
    t = L.taevas(L.t(.5), sega(ORANZ, KOLLANE, .35), 225) + L.kuma(610, 190, 330, KOLLANE, .7) + ring(610, 176, 52, '#ffe7a3')
    t += g(*[kast(x, 212 - h, w, 300, L.t(.12)) for x, w, h in ((0, 70, 70), (74, 46, 104), (124, 80, 56), (208, 50, 88), (262, 60, 50), (700, 56, 66), (760, 44, 110), (808, 70, 60), (882, 52, 92), (938, 80, 64))], opacity='.55')
    b, tume = KREEM, L.t(.62)
    # pooleli maja: kolm korrust valmis, kaks alles joonisel
    t += kast(410, 116, 180, 100, b) + ''.join(kast(424 + i * 40, 126 + j * 31, 26, 18, KOLLANE if (i, j) in ((1, 1), (3, 0), (0, 2)) else L.t(.35), 2) for i in range(4) for j in range(3))
    t += kast(404, 110, 192, 8, tume, 2) + ''.join(kast(x, 76, 8, 36, tume) for x in (412, 468, 524, 580)) + kast(404, 70, 192, 8, tume, 2)
    t += joon('M412 66V30M588 66V30M412 30H588M470 30v36M528 30v36', '#fff', 3, stroke_dasharray='8 8')

    def kraana(x, y, h, s, f):
        k = joon(f'M{x} {y}V{y - h}M{x + 12} {y}V{y - h}' + ''.join(f'M{x} {y - i * 14}l12-14' for i in range(int(h / 14))), f, 3.4)
        return k + joon(f'M{x - 52 * s + 6} {y - h}H{x + 150 * s + 6}M{x + 6} {y - h - 26}L{x + 150 * s + 6} {y - h}M{x + 6} {y - h - 26}L{x - 52 * s + 6} {y - h}M{x + 6} {y - h - 26}V{y - h}', f, 4) + kast(x + 6 - 52 * s - 12, y - h, 24, 18, f, 2) + joon(f'M{x + 112 * s + 6} {y - h}v34', f, 2.4)
    t += kraana(342, 214, 178, 1, tume) + kast(448, 68, 24, 14, TULI, 2) + kraana(676, 214, 134, 1, tume) + kast(780, 114, 28, 18, KREEM, 2)
    # raudteesild ja rong
    t += kast(690, 184, 330, 9, tume) + ''.join(kast(x, 190, 12, 60, tume) for x in (730, 800, 870, 940))
    t += tee('M716 184c4-18 18-26 38-26h270v26z', KREEM) + ''.join(kast(772 + i * 44, 164, 32, 9, L.t(.45), 3) for i in range(6)) + kast(716, 178, 310, 4, TULI)
    return t + kast(0, 212, 1000, 340, tume) + L.mets(216, tume, x1=330, h=(16, 34))


@pilt
def majad(L):
    t = L.taevas(L.t(.72), sega(L.v, ORANZ, .35), 230) + L.tahed(24, 90) + L.kuma(500, 210, 380, ORANZ, .5) + L.kynkad(196, 8, L.t(.4))
    a = lambda x, y, w=9, h=12, p=.75: kast(x, y, w, h, KOLLANE if L.r.random() < p else L.t(.5), 1.5)
    # rookatusega talu, puumaja, kivimaja, paneelmaja, klaasmaja
    t += tee('M262 208v-28h84v28z', '#c98f5e') + tee('M250 184l26-38h56l26 38z', '#7a4a2c') + a(276, 188, 11, 11, 1) + kast(298, 186, 13, 22, L.t(.6)) + a(322, 188, 11, 11, 1)
    t += tee('M364 208v-66l35-28 35 28v66z', '#f0b27e') + joon('M358 146l41-33 41 33', L.t(.6), 6) + ''.join(a(x, y) for y in (150, 178) for x in (375, 394, 414))
    t += kast(446, 96, 82, 112, '#e2705a', 2) + kast(441, 90, 92, 9, L.t(.6), 2) + ''.join(tee(f'M{x} {y + 18}v-12a6.500 6.500 0 0 1 13 0v12z', KOLLANE if L.r.random() < .7 else L.t(.5)) for y in (106, 138) for x in (456, 480, 504)) + tee('M478 208v-24a9 9 0 0 1 18 0v24z', L.t(.6))
    t += kast(540, 62, 84, 146, '#f3d9d0', 2) + ''.join(kast(540, y, 84, 2, L.v, opacity='.35') for y in (90, 118, 146, 174)) + ''.join(a(x, y, 11, 13, .6) for y in (70, 98, 126, 154, 182) for x in (549, 567, 586, 604))
    t += tee('M636 208V48l66-20v180z', L.h(.55)) + joon(''.join(f'M636 {48 + i * 23}l66-{max(0, 20 - i * 2.8):.1f}' for i in range(1, 7)) + 'M658 42v166M680 35v173', L.v, 3) + ''.join(tee(f'M{x} {y}h19v16h-19z', KOLLANE, opacity='.85') for x, y in ((638, 88), (660, 128), (682, 60), (638, 158), (682, 168)))
    t += ''.join(L.puu(x, 210, r, L.t(.3), L.t(.12)) for x, r in ((232, 17), (200, 23), (736, 20), (768, 26)))
    return t + kast(0, 207, 1000, 340, L.t(.6))


@pilt
def paike(L):
    t = L.taevas(L.s(.42), '#ffe9c2', 220) + L.kuma(640, 58, 230, '#fff3c4', .95) + ring(640, 58, 32, KOLLANE)
    t += joon('M270 190C330 40 520 -10 730 176', '#fff', 4, stroke_dasharray='.1 13') + ''.join(ring(x, y, 9, KOLLANE, opacity='.55') for x, y in ((322, 105), (444, 41)))
    t += L.mets(176, L.s(.28), h=(22, 44)) + L.kynkad(172, 4, L.s(.12)) + kast(0, 186, 1000, 360, L.v)
    # vari langeb päikesest eemale
    t += tee('M418 200L318 226l-118 30 40 40 250-40 70-56z', L.t(.42), opacity='.75') + tee('M632 196l-60 18a40 9 0 0 0-46 18 60 10 0 0 0 80 0z', L.t(.42), opacity='.75')
    t += kast(520, 74, 17, 40, L.t(.5), 2) + L.maja(408, 200, 150, 78, katus=L.t(.5)) + L.puu(640, 200, 34, L.t(.22), sega(L.v, KOLLANE, .45))
    t += ''.join(ring(x, y, 4.5, TULI) for x, y in ((626, 142), (648, 158), (660, 136), (632, 120)))
    return t + ''.join(kast(x, 178, 7, 28, KREEM, 3) for x in range(684, 1000, 17)) + kast(680, 186, 330, 5, KREEM) + kast(680, 197, 330, 5, KREEM)


@pilt
def fotod(L):
    c = [L.h(.12), L.h(.26), L.t(.14), L.s(.42), L.t(.28), L.h(.4), L.s(.25)]
    X, Y = [-40, 130, 262, 392, 520, 660, 790, 920, 1060], [-30, 62, 150, 236, 330, 440, 580]
    P = [[(x + L.r.uniform(-24, 24), y + L.r.uniform(-16, 16)) for x in X] for y in Y]
    t = kast(0, 0, 1000, 545, L.v)
    for j in range(len(Y) - 1):
        for i in range(len(X) - 1):
            q = (P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]); f = L.r.choice(c)
            t += tee('M' + 'L'.join(f'{n(a)} {n(b)}' for a, b in q) + 'z', f, stroke=L.t(.3), stroke_width=2)
            if L.r.random() < .45:
                (a, b), (c1, d), (e, k), (m, o) = q; t += joon(''.join(f'M{n(a + (c1 - a) * u)} {n(b + (d - b) * u)}L{n(m + (e - m) * u)} {n(o + (k - o) * u)}' for u in (.17, .34, .5, .67, .84)), L.t(.3), 1.6, opacity='.5')
    t += joon('M-20 40C140 60 180 170 330 150S480 20 640 60 800 220 1020 190', L.t(.55), 30) + joon('M-20 40C140 60 180 170 330 150S480 20 640 60 800 220 1020 190', sega(L.v, '#7fb4e6', .6), 22)
    t += joon('M560 -10C570 90 470 160 500 300', KREEM, 7) + ''.join(kast(x, y, 17, 12, KREEM, 1, transform=f'rotate({r} {x} {y})') + kast(x, y, 17, 6, TULI, 1, transform=f'rotate({r} {x} {y})') for x, y, r in ((590, 120, 20), (616, 142, 20), (582, 150, -30), (404, 60, 10), (380, 84, 40), (622, 186, 5)))
    lennuk = 'M0-62c7 0 10 12 10 26v16l62 34v13L10 12v28l20 15v10L0 57l-30 8V55l20-15V12l-62 15V14L-10-20v-16c0-14 3-26 10-26z'
    t += tee(lennuk, OO, transform='translate(478 152) rotate(38) scale(.94)', opacity='.32') + tee(lennuk, KREEM, transform='translate(508 112) rotate(38) scale(1.12)') + tee('M0-62c7 0 10 12 10 26v93L0 57z', L.v, transform='translate(508 112) rotate(38) scale(1.12)', opacity='.22')
    return t + joon('M306 54V22h34M660 22h34v32M306 176v32h34M660 208h34v-32', '#fff', 7)


@pilt
def maasees(L):
    t = L.taevas(sega(L.v, KREEM, .55), '#ffe8c8', 70) + L.mets(66, L.t(.3), h=(16, 30), samm=20)
    t += kast(0, 62, 1000, 500, L.t(.62)) + kast(0, 60, 1000, 8, '#7c9a4a')
    for y, a, f in ((86, 4, '#c98247'), (116, 5, '#e8b878'), (146, 4, '#f3e2c0'), (180, 5, '#8fa9b8'), (212, 4, L.t(.5)), (262, 4, L.t(.66))): t += L.kynkad(y, a, f, 150, y)
    t += joon(''.join(f'M{x} {158 + (x // 46 % 2) * 9}h30' for x in range(0, 1000, 46)), '#c9a878', 2.5)
    for _ in range(46): t += ovaal(L.r.uniform(0, 1000), L.r.uniform(94, 108), 6, 4, L.t(.35), opacity='.55')
    t += ''.join(ovaal(x, y, a, b, '#c78e50') for x, y, a, b in ((300, 132, 12, 7), (420, 128, 9, 6), (690, 134, 13, 8), (780, 128, 9, 5), (190, 130, 10, 6)))
    # maja, puurauk ja kivistis
    t += L.maja(430, 62, 62, 28) + kast(560, 40, 16, 184, '#fff8ec', 3) + kast(564, 40, 8, 184, L.t(.45)) + kast(564, 184, 8, 36, '#7fd0ff') + kast(552, 28, 32, 14, TULI, 4) + joon('M584 34h16v12', TULI, 6)
    t += tee('M600 52c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13z', '#7fd0ff')
    s, d = 0, ''
    while s < 15.5: d += f"{'L' if d else 'M'}{360 + (3 + s * 1.55) * math.cos(s):.1f} {166 + (3 + s * 1.55) * math.sin(s) * .92:.1f}"; s += .3
    t += ring(360, 166, 30, '#d9a860') + joon(d, L.t(.35), 5)
    return t + joon('M650 200q14-12 28 0M664 194v18M640 214h48', '#e8f1f5', 3.5, opacity='.7')


@pilt
def maapind(L):
    y = lambda x: 176 - 74 * math.exp(-((x - 560) / 95) ** 2) + 44 * math.exp(-((x - 560) / 34) ** 2) - 26 * math.exp(-((x - 330) / 120) ** 2) + 8 * math.sin(x / 60)
    joont = lambda a, b, dy=0: ''.join(f"{'M' if i == 0 else 'L'}{a + (b - a) * i / 60:.1f} {y(a + (b - a) * i / 60) + dy:.1f}" for i in range(61))
    t = L.taevas(L.t(.35), sega(L.v, KREEM, .55), 200) + L.kuma(330, 110, 280, KREEM, .4) + ring(306, 62, 26, KREEM, opacity='.8') + L.kynkad(150, 14, L.h(.14), 170)
    t += tee(joont(-10, 500) + 'V545H-10z', '#2d4a3a')
    for dy, f, he in ((4, '#35594a', None), (34, '#3f6d54', '#558a68')):
        x = -6
        while x < 494:
            h = L.r.uniform(48, 74); t += L.kuusk(x, y(x) + dy, h, f, he) if x + h * .3 < 499 else ''; x += L.r.uniform(17, 30)
    t += tee(joont(500, 1010) + 'V545H500z', sega(L.v, '#e8a45c', .72)) + ''.join(joon(joont(500, 1010, dy), '#fff1dc', 2.6, opacity=n(max(.25, .95 - dy / 110))) for dy in range(0, 90, 13))
    t += tee(joont(526, 594) + 'z', L.t(.5), opacity='.42')
    return t + kast(497, 0, 6, 400, '#fff') + ring(500, 108, 23, '#fff') + joon('M492 99l-9 9 9 9M508 99l9 9-9 9', L.t(.4), 5)


@pilt
def vaade(L):
    t = L.taevas(sega(L.v, OO, .3), '#ffe2a8', 190) + L.kuma(690, 120, 260, KOLLANE, .8) + ring(690, 112, 34, '#fff0bd')
    for y, a, f, s, k in ((126, 12, sega(L.v, '#ffe2a8', .55), 120, 0), (150, 12, sega(L.v, '#ffe2a8', .36), 100, 2), (176, 11, L.h(.08), 130, 4)): t += L.kynkad(y, a, f, s, k)
    t += tee('M470 62L1010 60v170z', '#fff6d8', opacity='.3') + L.mets(196, L.t(.3), h=(24, 44)) + L.kynkad(196, 9, L.t(.5), 160, 1)
    p, x = KREEM, 440
    t += joon(f'M{x - 34} 214L{x - 18} 84M{x + 34} 214L{x + 18} 84M{x - 32} 200L{x + 26} 150M{x + 32} 200L{x - 26} 150M{x - 26} 150L{x + 21} 104M{x + 26} 150L{x - 21} 104M{x - 27} 150h54M{x - 21} 104h42', p, 6)
    t += kast(x - 40, 78, 80, 9, p, 3) + joon(f'M{x - 37} 80V54M{x + 37} 80V54M{x - 37} 56h74M{x - 12} 80V56M{x + 13} 80V56', p, 4.5) + tee(f'M{x - 48} 30L{x} 8l48 22z', TULI, stroke=TULI, stroke_width=4, stroke_linejoin='round') + joon(f'M{x - 37} 54V32M{x + 37} 54V32', p, 4.5)
    t += ring(x + 8, 43, 6.5, L.t(.62)) + tee(f'M{x} 78V60a8 8 0 0 1 16 0v18z', L.t(.62)) + joon(f'M{x + 12} 58l10-13h6', L.t(.62), 4.5)
    return t + L.linnud(610, 60, ((0, 0), (30, -14), (54, 4)), L.t(.45), 1.1)


@pilt
def koolitee(L):
    p = '#5b3a00'
    t = L.taevas('#ffe08a', '#fff6da', 200) + L.kuma(330, 46, 190, '#fff', .9) + ring(330, 46, 24, '#fff') + L.pilv(210, 86, .8, '#fff') + L.pilv(760, 64, 1, '#fff')
    t += L.kynkad(170, 10, '#f6bd1b', 150) + kast(0, 190, 1000, 360, '#e3a50c')
    # kool
    t += kast(520, 112, 190, 82, '#fffaf0', 3) + tee('M584 112V74l31-24 31 24v38z', '#fffaf0') + kast(514, 104, 72, 10, TULI, 3) + kast(645, 104, 72, 10, TULI, 3) + tee('M576 78l39-32 39 32-6 7-33-27-33 27z', TULI) + ring(615, 86, 13, p) + joon('M615 79v7h5', '#fff', 3)
    t += ''.join(kast(x, 126, 18, 24, sega(L.v, '#6fb1e0', .75), 2) for x in (530, 556, 658, 684)) + kast(600, 146, 30, 48, p, 3) + joon('M615 46V18', p, 4) + tee('M617 18h26l-7 8 7 8h-26z', TULI)
    # tee ja sebra
    t += tee('M604 194h24c14 30-60 60-60 110v240H280C260 380 560 260 604 194z', sega(p, '#ffffff', .22)) + ''.join(tee(f'M{448 - i * 27} {210 + i * 10}l78-1-14 9-80 1z', '#fff') for i in range(5))
    # laps koolikotiga
    x = 408
    t += joon(f'M{x - 9} 168l-9 34M{x + 7} 168l12 32', p, 11) + tee(f'M{x - 19} 172v-36a18 18 0 0 1 36 0v36z', '#2f6fb5') + kast(x - 40, 118, 28, 46, TULI, 10) + kast(x - 40, 140, 28, 7, sega(TULI, '#ffffff', .4)) + joon(f'M{x + 6} 130l20 16', '#2f6fb5', 10)
    t += ring(x + 2, 96, 20, '#ffd9b3') + tee(f'M{x - 20} 96a22 22 0 0 1 43-7c-12 4-26 4-32 0-1 8-5 11-11 13z', p)
    return t + L.puu(760, 194, 26, '#b9860a', '#d9a21a') + L.puu(270, 192, 24, '#b9860a', '#d9a21a')


@pilt
def loomad(L):
    t = L.taevas(L.t(.6), sega(L.v, KOLLANE, .5), 220) + L.kuma(505, 118, 330, KOLLANE, .6) + ring(505, 112, 88, '#ffdf9a')
    t += L.mets(196, L.t(.12), h=(50, 92), x1=390) + L.mets(196, L.t(.12), h=(50, 92), x0=640) + L.kynkad(196, 5, L.t(.36)) + L.mets(214, L.t(.5), h=(56, 104), x1=330) + L.mets(214, L.t(.5), h=(56, 104), x0=690)
    f = L.t(.76)
    keha = 'M412 120C416 104 440 99 466 100C492 101 512 84 538 86C556 87 566 80 574 70L588 60L604 64L636 92C642 98 640 108 632 109L616 108L598 102C594 112 588 118 582 124L578 138L570 128C566 146 558 156 548 162L545 207H533L530 168L524 164L519 207H507L506 160C484 160 466 158 452 154L446 170L450 207H438L432 172L430 158L424 172L420 207H408L412 168C408 152 408 134 412 120Z'
    t += tee('M572 66C552 60 532 46 526 22L540 36L543 14L555 38L564 12L571 40L582 20L584 48L590 62z', f, opacity='.7') + tee(keha, f, stroke=f, stroke_width=5, stroke_linejoin='round') + tee('M590 62C602 52 606 40 620 34L612 18L630 28L640 8L646 28L664 18L655 38C644 56 618 64 594 68z', f, stroke=f, stroke_width=3, stroke_linejoin='round') + ring(601, 79, 3, '#ffdf9a')
    return t + L.kynkad(208, 4, L.t(.7), 120, 1) + joon(''.join(f'M{x} 212l{d}-{h}' for x, d, h in ((470, 4, 16), (478, -4, 20), (560, 5, 18), (568, -3, 14), (386, 4, 18), (650, -4, 20))), L.t(.7), 4)


@pilt
def vesi(L):
    t = L.taevas(L.v, L.h(.2), 230) + joon(''.join(f'M{x} 0v300' for x in range(20, 1000, 80)) + ''.join(f'M0 {y}h1000' for y in range(36, 300, 80)), '#fff', 3, opacity='.1') + L.kuma(480, 150, 300, '#bff2ff', .5)
    m, tm = KREEM, sega(KREEM, L.v, .4)
    t += kast(548, 22, 470, 34, m, 8) + kast(548, 44, 470, 12, tm, 6) + tee('M470 78V60c0-26 18-38 44-38h60v34h-56c-8 0-12 3-12 10v12z', m) + kast(462, 72, 52, 13, tm, 4) + kast(632, -14, 26, 40, tm, 4) + kast(594, -8, 102, 15, TULI, 7) + kast(740, 14, 24, 50, tm, 5)
    # klaas ja juga
    t += tee('M404 104h168l-16 170H420z', '#fff', opacity='.16') + tee('M412 146c20-9 38 7 76 0s56-7 80 2l-13 128H421z', '#8fe3fb') + tee('M412 146c20-9 38 7 76 0s56-7 80 2l-1 12c-24-8-46-6-80 0s-54 7-74 2z', '#d8f7ff')
    t += tee('M478 85h20l3 74h-26z', '#d8f7ff') + ''.join(ring(x, y, r, 'none', stroke='#fff', stroke_width=2.5) for x, y, r in ((452, 186, 6), (520, 196, 8), (504, 176, 4), (470, 210, 5), (538, 174, 5))) + joon('M404 104h168l-16 170H420zM424 122l9 92', '#fff', 5, opacity='.85')
    return t + ''.join(tee(f'M{x} {y}c{9 * s} {13 * s} {13 * s} {18 * s} {13 * s} {25 * s}a{13 * s} {13 * s} 0 0 1-{26 * s} 0c0-{7 * s} {4 * s}-{12 * s} {13 * s}-{25 * s}z', '#8fe3fb') for x, y, s in ((342, 128, 1.1), (636, 118, 1.3), (300, 74, .7), (690, 172, .8)))


@pilt
def kula(L):
    t = L.taevas(sega(L.v, OO, .25), '#ffdf9f', 200) + L.kuma(610, 150, 240, KOLLANE, .75) + ring(610, 146, 34, '#fff0bd') + L.kynkad(160, 11, L.h(.2), 140)
    # kirik kaugel
    t += kast(676, 126, 52, 34, L.t(.1)) + tee('M668 128l34-18 34 18z', L.t(.3)) + tee('M658 160V104l10-34 10 34v56z', L.t(.1)) + joon('M668 70V56M662 62h12', L.t(.3), 3)
    t += L.mets(178, L.t(.2), h=(20, 40)) + L.kynkad(184, 8, L.t(.38), 170, 1)
    # rehielamu
    t += kast(280, 160, 150, 48, '#a9744a', 2) + joon('M282 172h146M282 184h146M282 196h146', '#8a5a36', 2) + tee('M262 166l34-68c2-4 6-6 10-6h100c4 0 8 2 10 6l34 68z', '#e6c27a') + joon('M290 120h130M276 146h158', '#c79d55', 3) + kast(300, 172, 20, 18, KOLLANE, 2) + kast(340, 168, 26, 40, L.t(.65), 2) + kast(388, 172, 20, 18, KOLLANE, 2)
    # kooguga kaev
    t += joon('M610 212V92M602 88l8 12 8-12', KREEM, 8) + joon('M512 44L690 134', KREEM, 7) + joon('M514 46v118', KREEM, 3.5) + tee('M504 160h20l-3 20h-14z', TULI) + kast(484, 186, 62, 28, '#c98f5e', 3) + joon('M484 200h62', '#8a5a36', 3) + kast(676, 126, 26, 18, L.t(.55), 4)
    return t + kast(0, 212, 1000, 340, L.t(.52)) + joon('M352 214c40 14 100 12 160 6', sega(L.v, KREEM, .35), 7)


# ---- Vana aeg ----


@pilt
def vanapilt(L):
    def linn(uus):
        """Sama linn vanasti (seepia) ja nüüd."""
        a, b, c = (sega(L.v, OO, .3), sega(L.v, KREEM, .25), sega(L.v, KREEM, .5)) if not uus else ('#2f4f7a', '#4d78a8', '#7ea6cc')
        s = kast(0, 0, 1000, 545, '#e9cfa0' if not uus else '#bfe0f2') + (ring(752, 62, 30, KOLLANE) + L.pilv(850, 66, .8, '#fff') + L.pilv(190, 78, .9, '#fff') if uus else L.pilv(420, 62, .8, '#f4e2c0') + ring(620, 50, 20, '#f8ecd2'))
        if uus: s += ''.join(kast(x, y, w, 300, c, 3) + ''.join(kast(x + 9 + i * 15, y + 10 + j * 17, 8, 10, '#e4f3fb', 1) for i in range(int((w - 8) / 15)) for j in range(6)) for x, y, w in ((60, 84, 58), (128, 58, 50), (760, 96, 66), (842, 66, 54), (906, 110, 70)))
        s += tee('M300 214V104h26V60l16-52 16 52v44h20v110zM560 214v-70h20V96l22-30 22 30v48h26v70z', b) + tee('M250 214v-64l28-22 28 22v64zM384 214v-54l34-28 34 28v54zM450 214v-72h52v72zM500 214v-50l32-24 32 24v50zM650 214v-46l36-28 36 28v46z', a)
        s += ''.join(kast(x, y, 9, 13, KOLLANE if uus else '#f1dcb2', 1) for x, y in ((266, 162), (284, 162), (402, 172), (424, 172), (462, 156), (480, 156), (462, 180), (480, 180), (518, 174), (538, 174), (672, 178), (692, 178)))
        return s + kast(0, 206, 1000, 340, '#3f4f63' if uus else sega(L.v, OO, .12))
    L.defs += '<clipPath id="foto"><rect x="338" y="26" width="318" height="260"/></clipPath>'
    t = linn(True) + g(tee('M700 200v-14c0-5 3-8 8-9l16-20c3-4 6-5 11-5h34c5 0 8 1 11 5l13 19 18 4c6 1 9 5 9 11v9z', TULI), tee('M734 176l10-15c1-2 3-3 5-3h7v18zM762 158h10c3 0 4 1 6 3l10 15h-26z', '#d9efff'), ring(728, 202, 12, OO), ring(728, 202, 5, KREEM), ring(796, 202, 12, OO), ring(796, 202, 5, KREEM))
    t += kast(326, 16, 350, 300, OO, 4, opacity='.35') + kast(322, 10, 350, 300, '#fff8ea', 4) + g(linn(False), clip_path='url(#foto)')
    # hobuvanker vanal fotol
    m = L.t(.55)
    t += tee('M470 172c14-8 34-8 48-2l12-16 14 4-2 9-8 2-6 18-6 3 2 18h-6l-5-17-26-1-6 18h-6l3-20-8-6z', m, stroke=m, stroke_width=3, stroke_linejoin='round') + joon('M474 180l-34 4M378 170h62v16h-62z', m, 5) + ring(392, 196, 13, 'none', stroke=m, stroke_width=4) + ring(430, 196, 13, 'none', stroke=m, stroke_width=4) + ring(404, 152, 7, m) + tee('M394 172v-6a9 9 0 0 1 19 0v6z', m)
    return t + g(kast(-36, -10, 72, 20, KOLLANE, 2), transform='translate(326 20) rotate(-38)', opacity='.85') + g(kast(-36, -10, 72, 20, KOLLANE, 2), transform='translate(668 20) rotate(38)', opacity='.85')


@pilt
def muistne(L):
    t = L.taevas(L.t(.72), sega(L.v, ORANZ, .5), 225) + L.tahed(34, 100) + ring(716, 54, 26, '#ffeec4') + ring(727, 47, 23, L.t(.6)) + L.kuma(486, 170, 330, ORANZ, .5)
    t += L.mets(206, L.t(.42), h=(34, 66)) + kast(0, 200, 1000, 345, L.t(.42)) + tee('M150 230C260 214 296 164 340 156H652C700 164 740 214 860 230V545H150z', L.t(.3)) + joon('M214 218C290 200 304 172 344 166M786 218C712 200 690 172 650 166', L.s(.12), 4, opacity='.5')
    p, q = '#c98f5e', '#8a5a36'
    t += ''.join(tee(f'M{x} 166v-38l6-9 6 9v38z', p if (x // 12) % 2 else '#b67c4c') for x in range(352, 640, 12)) + kast(350, 138, 292, 5, q) + kast(350, 154, 292, 5, q)
    for x in (338, 602): t += kast(x, 84, 52, 84, p, 2) + joon(f'M{x + 2} 98h48M{x + 2} 112h48M{x + 2} 126h48M{x + 2} 140h48M{x + 2} 154h48', q, 2.6) + kast(x - 5, 78, 62, 9, q, 2) + tee(f'M{x - 10} 80L{x + 26} 42l36 38z', q) + kast(x + 20, 100, 12, 18, KOLLANE, 2)
    t += kast(456, 104, 78, 64, '#b67c4c', 2) + tee('M476 168v-32a19 19 0 0 1 38 0v32z', L.t(.62)) + kast(450, 98, 90, 9, q, 2) + joon('M495 98V62', q, 4) + tee('M497 62h32l-8 9 8 9h-32z', TULI)
    # lõke ja kivikalme
    t += L.kynkad(214, 5, L.t(.56), 160, 1) + L.kuma(256, 190, 90, ORANZ, .8) + tee('M256 160c16 16 20 26 20 34a20 20 0 0 1-40 0c0-12 10-14 20-34z', ORANZ) + tee('M256 180c8 8 10 12 10 17a10 10 0 0 1-20 0c0-6 6-8 10-17z', KOLLANE) + joon('M232 216l48-10M232 206l48 10', q, 7)
    return t + ''.join(ovaal(x, y, a, b, f) for x, y, a, b, f in ((742, 208, 26, 15, L.h(.45)), (786, 210, 22, 12, L.h(.3)), (764, 192, 24, 13, L.h(.55)), (712, 212, 15, 9, L.h(.35)), (824, 213, 16, 9, L.h(.42))))


@pilt
def moisad(L):
    t = L.taevas(sega(L.v, OO, .4), '#ffd3b0', 205) + L.kuma(500, 170, 360, '#ffe3b8', .6) + L.pilv(330, 62, .7, '#fff', opacity='.4') + L.pilv(700, 48, .6, '#fff', opacity='.35')
    t += ''.join(L.puu(x, 200, r, L.t(.28), L.t(.12)) for x, r in ((236, 34), (296, 28), (704, 28), (764, 34), (170, 40), (830, 40)))
    s, k = KREEM, L.t(.35)
    t += kast(330, 122, 340, 78, s) + kast(322, 116, 356, 8, k, 2) + tee('M338 116l22-22h280l22 22z', k) + ''.join(kast(x, 84, 14, 18, L.t(.2), 1) for x in (378, 608))
    t += ''.join(kast(x, y, 16, h, KOLLANE if (x // 28 + y) % 3 else L.t(.4), 1.5) for x in (344, 372, 400, 584, 612, 640) for y, h in ((132, 20), (166, 22)))
    t += tee('M428 110L500 66l72 44z', s) + tee('M428 110L500 66l72 44v6H428z', k) + tee('M444 108L500 75l56 33z', s) + ring(500, 96, 8, k) + kast(436, 116, 128, 84, sega(s, L.v, .16)) + ''.join(kast(x, 118, 11, 78, '#fff', 2) + kast(x - 3, 116, 17, 6, '#fff', 1) + kast(x - 3, 194, 17, 6, '#fff', 1) for x in (440, 474, 515, 549)) + tee('M489 198v-38a11 11 0 0 1 22 0v38z', k)
    # tiik ja peegeldus
    t += kast(0, 200, 1000, 340, L.t(.4)) + tee('M430 200h140l40 14H390z', sega(L.v, KREEM, .55)) + ovaal(500, 232, 250, 17, sega(L.v, '#ffd3b0', .5))
    return t + ''.join(ring(x, 205, r, L.t(.15)) for x, r in ((350, 9), (370, 8), (630, 8), (650, 9), (330, 7), (670, 7)))


def ajaleheleht(x, y, r, pea, aasta, L, pilt_):
    p, m, h = '#f6eedb', '#3b3a4a', '#b9b2a2'
    s = kast(8, 8, 270, 400, OO, 2, opacity='.35') + kast(0, 0, 270, 400, p, 2) + tekst(pea, 135, 46, 40, m) + joon('M16 60h238M16 80h238', m, 2.4) + tekst(aasta, 135, 75, 12, m, 600, tihe=.12)
    s += pilt_ + joon(''.join(f'M{a} {b}h{c}' for a, c in ((18, 70), (184, 70)) for b in range(96, 300, 11)), h, 3.6) + joon(''.join(f'M100 {b}h70' for b in range(182, 300, 11)), h, 3.6)
    return g(s, transform=f'translate({x} {y}) rotate({r} 135 60)')


@pilt
def ajaleht(L):
    t = kast(0, 0, 1000, 545, L.t(.35)) + L.kuma(520, 90, 460, ORANZ, .5) + ''.join(kast(0, y, 1000, 3, L.t(.55), opacity='.6') for y in (70, 150, 230))
    laev = kast(98, 92, 74, 78, '#d8cdb4', 1) + tee('M106 142h58l-9 16h-41z', '#3b3a4a') + tee('M133 102v36h-20zM137 108v30h17z', '#3b3a4a') + joon('M102 163q8-5 16 0t16 0 16 0 16 0', '#3b3a4a', 2)
    maja = kast(98, 92, 74, 78, '#d8cdb4', 1) + tee('M108 164v-34l27-22 27 22v34z', '#3b3a4a') + kast(128, 142, 14, 22, '#d8cdb4')
    t += ajaleheleht(226, 42, -11, 'Sakala', '1905', L, maja) + ajaleheleht(520, 44, 9, 'Olewik', '1893', L, maja) + ajaleheleht(364, 14, -1, 'Postimees', '1926', L, laev)
    # prillid
    return t + g(ring(0, 0, 25, '#ffffff', opacity='.22'), ring(66, 0, 25, '#ffffff', opacity='.22'), joon('M25-4q8-7 16 0M-25-2l-22-14M91-2l20-16', TULI, 5), ring(0, 0, 25, 'none', stroke=TULI, stroke_width=6), ring(66, 0, 25, 'none', stroke=TULI, stroke_width=6), transform='translate(594 164) rotate(-9)')


@pilt
def nimed(L):
    t = L.taevas(L.t(.3), L.h(.12), 230) + L.kuma(500, 90, 420, '#d7fff2', .35)
    t += ''.join(tekst(a, x, y, s, '#fff', opacity=o) for a, x, y, s, o in (('Tamm', 130, 92, 74, '.14'), ('Saar', 884, 80, 70, '.14'), ('Kask', 60, 190, 60, '.1'), ('Sepp', 930, 186, 66, '.1')))

    def inimene(x, y, m, sark, nahk, juuks, kuju, silt):
        s = tee('M-62 170V74c0-30 22-46 62-46s62 16 62 46v96z', sark) + kast(-13, 4, 26, 34, sega(nahk, '#8a4a24', .18), 10) + kuju + ovaal(0, -16, 30, 34, nahk) + tee('M-31-18c-4-32 14-48 34-48s36 14 29 48c-6-6-9-16-10-24-14 8-34 8-44 4-2 8-4 14-9 20z', juuks)
        s += ring(-11, -14, 3.4, '#2a1a22') + ring(11, -14, 3.4, '#2a1a22') + joon('M-9 0q9 8 18 0', '#2a1a22', 3)
        return g(s + kast(-42, 44, 84, 44, '#fff', 7) + kast(-42, 44, 84, 13, TULI, 7) + kast(-42, 51, 84, 6, TULI) + tekst(silt, 0, 81, 26, '#123c39'), transform=f'translate({x} {y}) scale({m})')
    pikk = lambda c: tee('M-36-18c0-34 16-50 36-50s36 16 36 50v44c0 10-14 12-20 4h-32c-6 8-20 6-20-4z', c)
    t += inimene(356, 98, .9, '#f2b98a', '#ffdcbc', '#7a3d18', pikk('#7a3d18'), 'Mari') + inimene(644, 98, .9, '#ffd65c', '#f3c9a2', '#e6e2da', ring(0, -62, 17, '#e6e2da'), 'Mari') + inimene(500, 90, 1.02, KREEM, '#ffe3c8', '#f0b54a', tee('M-34-26c-14 8-22 34-16 58l14 2c-2-18 2-40 8-52zM34-26c14 8 22 34 16 58l-14 2c2-18-2-40-8-52z', '#f0b54a'), 'Mari')
    return t


@pilt
def raudteed(L):
    t = L.taevas(sega(L.v, OO, .5), '#f2c98c', 215) + L.kuma(330, 150, 300, KOLLANE, .55) + ring(318, 138, 30, '#ffeab8') + L.kynkad(168, 10, sega(L.v, '#f2c98c', .35), 150) + L.mets(192, L.t(.12), h=(26, 52))
    au = '#fff3dc'
    t += ''.join(ring(x, y, r, au, opacity=o) for x, y, r, o in ((608, 58, 15, '.95'), (584, 44, 20, '.9'), (552, 36, 24, '.8'), (514, 34, 26, '.65'), (470, 28, 28, '.5'), (424, 30, 26, '.35'), (380, 24, 24, '.25')))
    t += kast(0, 200, 1000, 340, L.t(.5)) + ''.join(kast(x, 204, 16, 12, '#8a5a36', 2) for x in range(4, 1000, 34)) + kast(0, 200, 1000, 5, L.h(.55))
    m, p = '#23222e', TULI
    # vagun ja vedur
    t += kast(262, 118, 150, 66, '#8a3b2a', 5) + kast(254, 110, 166, 12, m, 5) + ''.join(kast(274 + i * 34, 132, 22, 24, KOLLANE, 3) for i in range(4)) + kast(262, 166, 150, 5, KREEM) + kast(262, 180, 150, 8, m) + kast(410, 176, 24, 7, m)
    t += kast(432, 92, 66, 90, m, 4) + kast(422, 82, 88, 12, p, 5) + kast(444, 106, 34, 30, KOLLANE, 3) + tee('M494 112h120a26 26 0 0 1 26 26v18a14 14 0 0 1-14 14H494z', m) + ''.join(kast(x, 112, 6, 58, L.h(.45)) for x in (528, 566)) + tee('M596 112l-5-38h36l-5 38z', m) + kast(586, 66, 46, 11, p, 4) + tee('M540 112v-10a11 11 0 0 1 22 0v10z', p) + ring(640, 142, 11, '#ffe9a8') + L.kuma(676, 146, 60, KOLLANE, .8) + tee('M618 172h34l20 28h-54z', p)
    for x, r in ((458, 21), (512, 21), (566, 21), (612, 14)): t += ring(x, 200 - r, r, p) + ring(x, 200 - r, r - 6, m) + ring(x, 200 - r, 4, KREEM)
    t += joon('M458 181h108', KREEM, 5) + ''.join(ring(x, 190, 11, m) + ring(x, 190, 4, KREEM) for x in (286, 314, 362, 390))
    return t + joon(''.join(f'M{x} 220l{d}-{h}' for x in range(10, 1000, 37) for d, h in ((-5, 14), (2, 19), (7, 12))), L.t(.2), 3.4)


@pilt
def vabadussoda(L):
    lumi, vari = '#eef4fb', '#c3d4ea'
    L.defs += f'<linearGradient id="lumi" x1="0" y1="188" x2="0" y2="300" gradientUnits="userSpaceOnUse"><stop stop-color="{lumi}"/><stop offset=".3" stop-color="{vari}"/><stop offset="1" stop-color="{L.v}"/></linearGradient>'
    t = L.taevas(L.t(.45), '#f2c7a6', 205) + L.kuma(640, 170, 260, '#ffd9a8', .7) + L.kynkad(168, 9, L.h(.42), 170) + L.mets(180, L.t(.15), h=(28, 56), samm=22) + L.kynkad(186, 9, vari, 190, 1)
    t += ''.join(L.kuusk(x, y, h, '#24405f', '#3c6189') + tee(f'M{x} {y - h}l{h * .1:.1f} {h * .2:.1f}h-{h * .2:.1f}z', lumi) for x, y, h in ((262, 206, 104), (312, 210, 78), (702, 208, 92), (750, 212, 112), (208, 214, 120), (806, 214, 90)))
    t += tee('M-10 230C200 222 320 190 500 188S800 222 1010 230V545H-10z', 'url(#lumi)')
    # sammas tahvli ja küünaldega
    k, kt = '#8d99a8', '#6d7a8b'
    t += tee('M418 192V98l26-16 26 16v94z', k) + tee('M444 82l26 16v94h-26z', kt) + kast(404, 184, 80, 16, kt, 3) + tee('M400 186q44-16 88 0v4h-88z', lumi) + tee('M414 100l30-20 30 20-6 2-24-14-24 14z', lumi) + kast(428, 112, 32, 40, '#e9dcc0', 2) + joon('M434 122h20M434 131h20M434 140h13', '#5b5346', 2.6)
    t += L.kuma(388, 190, 44, ORANZ, .9) + kast(382, 188, 12, 17, '#fff', 3) + tee('M388 172c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', ORANZ) + L.kuma(500, 194, 44, ORANZ, .9) + kast(494, 192, 12, 17, '#fff', 3) + tee('M500 176c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', ORANZ)
    # lipp
    laine = lambda y: f'M562 {y}c22-12 38 10 60 0s34-8 50-2v24c-16-6-28-8-50 2s-38-12-60 0z'
    t += kast(556, 14, 6, 184, '#e8ecf2', 3) + ring(559, 13, 6, KOLLANE) + tee(laine(24), '#3d8fe0') + tee(laine(48), '#14161f') + tee(laine(72), '#ffffff')
    return t + g(*[ring(L.r.uniform(0, 1000), L.r.uniform(0, 200), L.r.choice([2, 2.6, 3.4]), '#fff', opacity=n(L.r.uniform(.4, .95))) for _ in range(60)])


@pilt
def vrakid(L):
    t = L.taevas(sega(L.v, '#4fb6cf', .6), L.t(.42), 240) + ''.join(tee(f'M{x} -10h{w}l-{s} 280h-{w * 2.2:.0f}z', '#dff8ff', opacity='.1') for x, w, s in ((330, 40, 90), (450, 60, 120), (620, 34, 150), (760, 50, 170)))
    t += joon('M0 14q25-12 50 0' + 't50 0' * 19, '#e6fbff', 5, opacity='.75') + L.kynkad(196, 9, L.t(.35), 130)
    k, m = '#e0763a', '#f0dcc0'
    laev = tee('M-170-22H-128V-36H150c14 0 24 8 28 16l-34 60H-118C-146 40-164 10-170-22z', '#7f3a22') + tee('M-164 4C-154 28-138 40-118 40H144l10-18H-140z', '#54251a') + kast(-60, -78, 104, 42, m, 4) + kast(-40, -104, 58, 28, m, 4) + ''.join(kast(x, -66, 14, 13, L.t(.5), 3) for x in (-48, -24, 0, 24)) + kast(-28, -96, 34, 10, L.t(.5), 3) + tee('M54-36v-40h26v40z', k) + kast(54, -70, 26, 9, KREEM) + joon('M118-36v-78M118-104l46 66M118-104L84-38M-110-36v-50M-110-78l-40 54', m, 4.5) + ''.join(ring(x, -8, 7, L.t(.55)) + ring(x, -8, 7, 'none', stroke=m, stroke_width=2.6) for x in (-120, -86, 96, 128)) + tee('M-34 2l26-8 22 12-10 18-32 4z', L.t(.62))
    t += g(laev, transform='translate(500 158) rotate(13)') + L.kynkad(214, 6, L.t(.55), 110, 2)
    for x, h in ((276, 46), (296, 62), (314, 40), (694, 54), (712, 38), (216, 50), (804, 58)): t += joon(f'M{x} 220q-10-{h * .25:.0f} 0-{h * .5:.0f}t0-{h * .5:.0f}', '#2fa38c', 6)
    kala = lambda x, y, s, f: g(tee('M-20 0C-8-13 12-12 22 0 12 12-8 13-20 0zM-17 0l-15-11v22z', f), ring(12, -3, 2.4, OO), transform=f'translate({x} {y}) scale({s})')
    t += kala(324, 66, 1, KOLLANE) + kala(284, 88, .8, KOLLANE) + kala(356, 92, .7, KOLLANE) + kala(690, 128, -.9, ORANZ)
    return t + ''.join(ring(x, y, r, 'none', stroke='#e6fbff', stroke_width=2.4, opacity='.8') for x, y, r in ((462, 46, 7), (474, 26, 5), (454, 66, 4), (640, 60, 6), (650, 40, 4)))


@pilt
def tuletornid(L):
    t = L.taevas(sega('#1b1b4d', L.v, .22), sega(L.v, ORANZ, .4), 215) + L.tahed(40, 120) + tee('M508 60L-20 4v124z', '#fff0b8', opacity='.42') + tee('M508 60L1020 4v124z', '#fff0b8', opacity='.42') + L.kuma(508, 60, 130, KOLLANE, .95)
    t += L.vesi(186, sega('#1b1b4d', L.v, .3), sega(L.v, KOLLANE, .5), 40, 260) + L.kuma(508, 190, 200, KOLLANE, .3)
    t += tee('M340 232c10-30 60-26 78-44 22-14 150-16 176 2 20 16 70 14 82 42z', '#2a2148') + tee('M418 190c40-12 120-12 160-2l-30 12h-90z', '#4a3a68')
    a, b, y0, y1 = 13, 25, 84, 190
    r = lambda y: a + (b - a) * (y - y0) / (y1 - y0)
    v = lambda p, q, f: tee(f'M{508 - r(p):.1f} {p}H{508 + r(p):.1f}L{508 + r(q):.1f} {q}H{508 - r(q):.1f}z', f)
    t += v(84, 190, KREEM) + v(84, 105, '#e2382c') + v(126, 147, '#e2382c') + v(168, 190, '#e2382c') + tee(f'M508 84h{a}L{508 + b} 190h-{b}z', OO, opacity='.16') + kast(502, 110, 11, 13, L.t(.7), 2) + kast(502, 151, 11, 13, L.t(.7), 2)
    t += kast(486, 76, 44, 9, '#241a3a', 2) + kast(496, 46, 24, 30, '#ffe58a', 3) + joon('M508 46v30M496 46v30M520 46v30', '#241a3a', 3) + tee('M490 47l18-20 18 20z', '#e2382c') + joon('M508 27V16', '#241a3a', 4) + joon('M488 76V64M528 76V64M487 65h8M521 65h8', '#241a3a', 3)
    return t + kast(560, 160, 46, 30, KREEM) + tee('M552 162l31-22 31 22z', '#241a3a') + kast(568, 168, 10, 11, KOLLANE, 1) + kast(588, 168, 10, 11, KOLLANE, 1) + joon('M344 226q20-14 40 0M620 230q22-14 44 0M280 214q16-9 32 0', '#fff', 5, opacity='.75')


@pilt
def varinad(L):
    t = L.taevas(L.t(.66), sega(L.v, KOLLANE, .3), 180) + L.kynkad(140, 10, L.t(.34), 150)
    L.defs += '<clipPath id="all"><rect y="150" width="1000" height="395"/></clipPath>'
    t += kast(0, 146, 1000, 400, L.t(.5)) + g(*[ring(500, 176, r, 'none', stroke=ORANZ, stroke_width=7, opacity=o) for r, o in ((66, '.8'), (108, '.6'), (152, '.42'), (198, '.28'), (246, '.18'))], clip_path='url(#all)') + kast(0, 146, 1000, 8, L.t(.12))
    # maja väriseb
    t += joon('M392 66q-12 14 0 28t0 28M372 80q-9 10 0 20t0 20M608 66q12 14 0 28t0 28M628 80q9 10 0 20t0 20', KREEM, 6) + g(kast(530, 40, 17, 38, L.t(.6), 2), L.maja(426, 150, 148, 74), transform='rotate(-4 500 150)')
    t += joon('M432 154l18 16-9 16 21 14-6 22M566 154l-12 18 14 12-16 20 8 18', L.t(.78), 6)
    # seismograafi joon
    y, d = 184, 'M-10 184H180'
    for i, a in enumerate((6, -9, 14, -20, 34, -44, 40, -30, 22, -14, 9, -5)): d += f'L{194 + i * 14} {y + a}'
    return t + joon(d + 'H400', KOLLANE, 5) + joon('M1010 184H820' + ''.join(f'L{806 - i * 14} {y + a}' for i, a in enumerate((6, -9, 14, -20, 34, -44, 40, -30, 22, -14, 9, -5))) + 'H600', KOLLANE, 5)


# ---- Taevas ja ilm ----


def hore(r):
    c = [tuple(map(int, u.split(','))) for u in re.findall(r'-?\d+,-?\d+', r)]
    return [u for i, u in enumerate(c) if i == 0 or abs(u[0] - c[i - 1][0]) + abs(u[1] - c[i - 1][1]) > 2]


@pilt
def virmalised(L):
    t = L.taevas('#0a1238', sega(L.v, OO, .45), 220) + L.tahed(70, 170)
    L.defs += '<linearGradient id="r1" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#7df0c3" stop-opacity="0"/><stop offset=".75" stop-color="#5fe3b0" stop-opacity=".6"/><stop offset="1" stop-color="#d6ffe9" stop-opacity=".95"/></linearGradient><linearGradient id="r2" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#b98cf5" stop-opacity="0"/><stop offset=".7" stop-color="#4fd6c0" stop-opacity=".4"/><stop offset="1" stop-color="#7df0c3" stop-opacity=".65"/></linearGradient>'

    def loor(f, vaer, kõrg, x0, x1, samm=9):
        s, x = '', x0
        while x < x1:
            y, h = f(x), kõrg * (.72 + .28 * math.sin(x / 23) + L.r.uniform(-.12, .12)); y2 = f(x + samm)
            s += tee(f'M{n(x)} {n(y - h)}h{samm + .6}V{n(y2)}L{n(x)} {n(y)}z', f'url(#{vaer})'); x += samm
        return s
    t += loor(lambda x: 104 + 26 * math.sin(x / 120 + 2), 'r2', 130, -20, 1010, 11) + loor(lambda x: 150 - 34 * math.sin(x / 150 - .5) + 10 * math.sin(x / 41), 'r1', 150, -20, 1010)
    t += L.kynkad(188, 6, '#0d2a3a', 160) + L.mets(200, '#0a2230', h=(26, 62), x1=400) + L.mets(200, '#0a2230', h=(26, 62), x0=590)
    t += tee('M-10 214C240 208 380 196 480 196S780 208 1010 214V545H-10z', '#071a29') + kast(0, 236, 1000, 300, '#071a29')
    # rebane, kelle saba teeb virmalisi
    k = 'M470 198c-3-16 4-30 14-38l2-18-10-12 1-16 10 7 9-1 9-8 3 16-3 12c10 14 14 30 12 44 10 2 22-4 26-18 6-20-6-34 2-52 10 16 26 30 22 50-4 22-26 34-52 34z'
    return t + tee(k, '#e0621c') + tee('M540 114c10 16 26 30 22 50l-9 2c-6-8-12-2-16-12-2-12 0-26 3-40z', '#fff3e2') + tee('M484 130l3 4 7 1 6-5 2 6-8 10-8-3z', '#fff3e2') + ring(488, 129, 2, OO) + ring(498, 128, 2, OO)


@pilt
def kosmos(L):
    t = kast(0, 0, 1000, 545, '#0a1238') + L.kuma(500, 420, 640, L.h(.1), .8) + L.tahed(80, 180)
    t += ring(500, 742, 634, L.h(.35), opacity='.35') + ring(500, 742, 622, '#cfeaff', opacity='.6') + ring(500, 742, 612, sega(L.v, OO, .06))
    L.defs += '<clipPath id="maa"><circle cx="500" cy="742" r="612"/></clipPath>'
    # Eesti kuju tuleb halduse kaardi failist, naabrid on ligikaudsed
    e = re.search(r"EESTI = '([^']+)'", open(os.path.join(AVA, '../haldus/eesti.js'), encoding='utf-8').read())[1]
    e = ''.join('M' + 'L'.join(f'{x} {y}' for x, y in c) + 'z' for c in (hore(r) for r in e.split('Z')) if len(c) > 5)
    maa = tee('M600 146C700 124 860 150 1010 220V545H420C430 280 470 262 520 258L600 200z', '#2f7a63') + tee(e, '#5cb87a', transform='translate(363 141) scale(0.275 0.163)', stroke='#bfe8b8', stroke_width=3, stroke_linejoin='round') + ovaal(642, 190, 11, 18, sega(L.v, OO, .06), transform='rotate(-14 642 190)')
    t += g(maa, ''.join(L.pilv(x, y, s, '#fff', opacity=o) for x, y, s, o in ((250, 214, .8, '.8'), (762, 186, .7, '.8'), (840, 236, 1, '.75'), (150, 262, 1, '.7'))), clip_path='url(#maa)')
    t += tee('M528 78L372 150l250 0z', '#bfe3ff', opacity='.22') + joon('M356 158v-20h22M626 138h22v20', KOLLANE, 6)
    s = kast(-34, -24, 68, 48, KREEM, 7) + kast(-34, -24, 20, 48, sega(KREEM, L.v, .25), 7) + ''.join(kast(x, -20, 74, 40, L.h(.08), 3, stroke=KREEM, stroke_width=4) + joon(f'M{x + 25}-20v40M{x + 50}-20v40M{x} 0h74', KREEM, 2.6) for x in (-122, 48)) + kast(-48, -4, 96, 8, KREEM) + ring(8, 0, 11, L.t(.5)) + ring(8, 0, 5, '#7fd0ff') + tee('M-14 24h28l8 16h-44z', TULI)
    return t + g(s, transform='translate(536 54) rotate(20) scale(.92)')


@pilt
def oo(L):
    t = L.taevas('#070b24', L.v, 235) + L.kuma(300, 220, 200, ORANZ, .22)
    # Linnutee
    t += g(g(L.kuma(0, 0, 460, '#a394ff', .5), transform='scale(1 .2)'), g(L.kuma(-20, 20, 330, '#ffe3d3', .6), transform='scale(1 .1)'), *[ring(L.r.gauss(0, 170), L.r.gauss(0, 24), L.r.choice([1.3, 1.8, 2.4, 3.2]), '#fff', opacity=n(L.r.uniform(.4, 1))) for _ in range(150)], transform='translate(520 92) rotate(-32)') + L.tahed(80, 220)
    t += ''.join(tee(f'M{x} {y - 11 * s}l{2.4 * s:.1f} {8.6 * s:.1f} {8.6 * s:.1f} {2.4 * s:.1f}-{8.6 * s:.1f} {2.4 * s:.1f}-{2.4 * s:.1f} {8.6 * s:.1f}-{2.4 * s:.1f}-{8.6 * s:.1f}-{8.6 * s:.1f}-{2.4 * s:.1f} {8.6 * s:.1f}-{2.4 * s:.1f}z', '#fff') for x, y, s in ((372, 52, 1.2), (640, 130, 1), (430, 128, .8))) + joon('M700 24l-54 30', '#fff', 3.5, opacity='.8')
    t += L.kynkad(188, 10, '#141a4a', 170) + L.mets(202, '#0e1338', h=(30, 64)) + L.kynkad(206, 6, '#080c26', 190, 1)
    # telk ja vaataja teleskoobiga
    t += L.kuma(400, 188, 100, ORANZ, .65) + tee('M346 208l54-62 54 62z', TULI) + tee('M400 146l54 62h-32z', sega(TULI, OO, .3)) + tee('M400 160l17 48h-34z', KOLLANE)
    m = '#e9e6ff'
    return t + joon('M572 206l18-44 18 44M590 162v36', m, 5) + g(kast(-34, -9, 68, 18, m, 4), kast(28, -12, 16, 24, ORANZ, 3), transform='translate(592 152) rotate(-32)') + ring(540, 152, 10, m) + tee('M528 208v-32a12 12 0 0 1 24 0v32z', m)


@pilt
def aike(L):
    t = L.taevas('#120e36', L.h(.06), 225) + L.kuma(470, 150, 330, '#d9c8ff', .5)
    v1, v2 = 'M476 84l-52 70h34l-24 58 74-84h-36l32-44z', 'M640 86l-26 40h20l-14 34 44-50h-22l20-24z'
    t += joon(''.join(f'M{x} {y}l-9 26' for x, y in ((330, 110), (360, 138), (306, 150), (392, 116), (560, 118), (586, 150), (546, 160), (700, 116), (728, 146), (680, 156), (250, 124), (776, 122))), '#b9a8ff', 4.5, opacity='.75')
    t += L.kynkad(196, 9, '#1c1650', 170) + L.mets(208, '#150f40', h=(18, 36)) + kast(0, 206, 1000, 340, '#150f40') + tee(v2, '#ffeaa0') + L.kuma(440, 200, 120, KOLLANE, .7) + tee(v1, '#ffffff', stroke='#ffffff', stroke_width=16, stroke_linejoin='round', opacity='.22') + tee(v1, KOLLANE, stroke=KOLLANE, stroke_width=3, stroke_linejoin='round')
    t += L.pilv(690, 78, 2, '#5b4a9e') + L.pilv(286, 72, 1.9, '#4a3b8c') + L.pilv(486, 104, 2.5, '#8f7ed6') + L.pilv(478, 90, 1.6, '#b3a4ec', opacity='.7')
    return t + L.maja(592, 208, 48, 24, f=L.h(.45), vari=False) + L.puu(560, 208, 14, '#2a2068')


@pilt
def synnipaev(L):
    t = L.taevas(L.t(.42), L.h(.14), 230) + L.kuma(500, 110, 340, ORANZ, .55)
    t += ''.join(kast(x, y, 12, 6, f, 2, transform=f'rotate({r} {x} {y})') for x, y, f, r in ((L.r.uniform(0, 1000), L.r.uniform(0, 190), L.r.choice([KOLLANE, KREEM, ORANZ, L.h(.5)]), L.r.uniform(0, 180)) for _ in range(46)))
    # ilm tordi ümber: päike, vihm, lumi, äike
    t += ''.join(joon(f'M{250 + 38 * math.cos(a):.1f} {82 + 38 * math.sin(a):.1f}L{250 + 50 * math.cos(a):.1f} {82 + 50 * math.sin(a):.1f}', KOLLANE, 6) for a in (i * math.pi / 4 for i in range(8))) + ring(250, 82, 27, KOLLANE)
    t += L.pilv(716, 86, 1, '#fff') + joon('M690 100l-6 16M716 100l-6 16M742 100l-6 16', '#9fd8ff', 6) + L.pilv(884, 100, .85, L.h(.62)) + joon('M862 122v0M884 134v0M906 122v0M873 146v0M896 148v0', '#fff', 9)
    t += g(joon(''.join(f'M0 0L{30 * math.cos(a):.1f} {30 * math.sin(a):.1f}M{18 * math.cos(a):.1f} {18 * math.sin(a):.1f}l{9 * math.cos(a + .8):.1f} {9 * math.sin(a + .8):.1f}M{18 * math.cos(a):.1f} {18 * math.sin(a):.1f}l{9 * math.cos(a - .8):.1f} {9 * math.sin(a - .8):.1f}' for a in (i * math.pi / 3 for i in range(6))), '#fff', 5), transform='translate(116 112) rotate(12)')
    # tort
    r, v, p = '#ffe9d6', '#fff8ef', '#e88fb8'
    t += kast(0, 204, 1000, 345, L.t(.45)) + kast(0, 204, 1000, 5, L.h(.25)) + ovaal(500, 212, 172, 12, '#fff', opacity='.95') + ovaal(500, 210, 150, 8, sega(L.v, '#ffffff', .72)) + kast(382, 142, 236, 68, r, 14) + kast(382, 184, 236, 10, p) + tee('M376 150c0-14 10-22 24-22h200c14 0 24 8 24 22v14c0 14-20 16-22 2-2 22-28 22-30 4-2 14-24 14-26 0-2 26-32 26-34 2-2 16-24 16-26 0-2 20-30 20-32-2-2 14-24 14-26 0-2 16-26 18-28 2-2 12-24 10-24-6z', v) + ''.join(ring(x, 124, 9, TULI) for x in (412, 456, 544, 588))
    for x, y, f in ((434, 74, p), (500, 58, KOLLANE), (566, 74, p)): t += kast(x - 7, y, 14, 128 - y, f, 4) + joon(f'M{x - 6} {y + 18}l12-10M{x - 6} {y + 36}l12-10', '#fff', 3.6) + L.kuma(x, y - 16, 46, KOLLANE, .8) + tee(f'M{x} {y - 34}c9 12 11 17 11 22a11 11 0 0 1-22 0c0-6 5-10 11-22z', ORANZ) + tee(f'M{x} {y - 20}c4 5 5 8 5 11a5 5 0 0 1-10 0c0-3 3-6 5-11z', '#fff3b8')
    return t


# ---- Loodus ja meri ----


@pilt
def meri(L):
    t = L.taevas(L.t(.42), '#ffcf9a', 180) + L.kuma(676, 130, 280, KOLLANE, .7) + ring(676, 120, 36, '#fff0bd') + L.kynkad(140, 8, L.h(.25), 160)
    t += L.linnud(300, 48, ((0, 0), (30, -10), (52, 6)), KREEM, 1.2)
    for x, y, w, h, f, r in ((228, 176, 84, 50, '#f0b27e', 1), (330, 190, 96, 76, KREEM, 1), (560, 186, 88, 62, '#e2705a', 1), (716, 178, 84, 48, KREEM, 1), (842, 184, 72, 42, '#f0b27e', 1), (120, 184, 76, 44, '#e2705a', 1)): t += L.maja(x, y, w, h, f, katus=L.t(.55), uks=False)
    t += kast(456, 92, 58, 110, '#fff8ec') + kast(485, 92, 29, 110, OO, opacity='.12') + tee('M448 94l37-74 37 74z', L.t(.55)) + joon('M485 20V6M478 11h14', L.t(.55), 3.6) + ring(485, 116, 12, L.t(.5)) + joon('M485 109v7h6', '#fff', 2.8) + L.puu(678, 176, 26, '#3f7f5c', '#5a9c74')
    laine = lambda y, a, f, k, **o: tee(f'M-20 {y}' + ''.join(f'q25 {-a} 50 0t50 0' for _ in range(11)) + 'V545H-20z', f, transform=f'translate({k} 0)', **o)
    t += laine(160, 12, L.h(.3), 0, opacity='.75') + laine(176, 13, L.h(.1), -26, opacity='.92') + laine(200, 12, L.t(.12), 8) + laine(226, 12, L.t(.3), -16)
    # veetaseme mõõdupuu ja paat
    t += kast(612, 60, 18, 160, '#fff', 3) + ''.join(kast(612, y, 11 if i % 2 else 18, 5, TULI) for i, y in enumerate(range(70, 200, 14))) + tee('M394 196h70l-14 22h-44z', TULI) + joon('M428 196v-30', KREEM, 4) + tee('M431 166v26h22z', KREEM)
    return t + laine(214, 10, L.t(.2), 20, opacity='.9')


@pilt
def matk(L):
    t = L.taevas(sega(L.v, OO, .25), '#ffe3a0', 160) + L.kuma(500, 128, 280, '#fff0bd', .9) + ring(500, 118, 32, '#fff6d6') + L.mets(142, L.s(.3), h=(16, 34)) + L.mets(152, L.t(.1), h=(18, 40))
    t += kast(0, 148, 1000, 400, sega(L.v, '#c9a24a', .35)) + ''.join(ovaal(x, y, a, b, '#bfe0e0') + ovaal(x, y + 3, a * .8, b * .5, '#fff', opacity='.35') for x, y, a, b in ((330, 176, 66, 9), (650, 170, 54, 7), (250, 212, 84, 14), (740, 206, 88, 13), (420, 160, 34, 4), (580, 158, 26, 3)))
    # laudtee kaugusse
    P = [(499, 152, 8), (498, 159, 11), (495, 167, 15), (490, 176, 20), (484, 186, 26), (479, 198, 33), (477, 212, 41), (478, 229, 51), (480, 250, 62)]
    t += tee('M' + 'L'.join(f'{x - w - 3} {y}' for x, y, w in P) + 'L' + 'L'.join(f'{x + w + 3} {y}' for x, y, w in reversed(P)) + 'z', L.t(.5)) + ''.join(tee(f'M{x - w} {y}H{x + w}L{x + w * 1.1:.1f} {y + 3 + i * 1.3:.1f}H{x - w * 1.1:.1f}z', '#f3dcae' if i % 2 else '#e6c78c') for i, (x, y, w) in enumerate(P))
    m = lambda x, y, h: joon(f'M{x} {y}q{h * .06:.1f}-{h * .5:.1f} 0-{h * .8:.1f}', '#5a3a22', h * .06) + ''.join(ovaal(x + dx * h, y - dy * h, a * h, b * h, L.t(.3)) for dx, dy, a, b in ((0, .92, .2, .11), (-.12, .74, .2, .09), (.14, .66, .19, .09), (-.05, .52, .15, .06)))
    t += m(330, 190, 104) + m(658, 188, 90) + m(276, 220, 128) + m(722, 218, 118) + m(400, 168, 48) + m(592, 166, 42)
    # matkaja
    t += joon('M473 202l-5 24M485 202l7 24', L.t(.75), 7) + tee('M465 206v-26a13 13 0 0 1 27 0v26z', TULI) + kast(468, 172, 21, 26, KREEM, 6) + ring(479, 158, 9, '#ffd9b3') + tee('M468 157a11 11 0 0 1 22 0z', L.t(.6)) + joon('M494 184l9 8v34', L.t(.75), 3.6)
    return t


@pilt
def laevad(L):
    t = L.taevas(sega(L.v, OO, .42), '#ffd49a', 180) + L.kuma(360, 150, 260, KOLLANE, .7) + ring(352, 142, 36, '#fff0bd') + L.pilv(690, 50, .7, '#fff', opacity='.45') + L.linnud(630, 40, ((0, 0), (28, -10)), KREEM, 1.1)
    t += L.vesi(172, L.t(.08), sega(L.v, '#ffd49a', .6), 44, 260)
    # väike purjekas kaugel
    t += tee('M718 170h44l-8 10h-28z', L.t(.55)) + tee('M738 112v54h-26zM743 122v44h20z', KREEM)
    # kaubalaev
    t += tee('M298 158H672c14 0 22-14 28-20l12 2-30 66c-3 6-7 8-13 8H334c-22 0-34-28-36-56z', '#c8402c') + tee('M302 178h388l-9 22c-3 8-7 14-14 14H334c-18 0-28-18-32-36z', L.t(.65)) + kast(300, 156, 380, 6, KREEM)
    v = [TULI, KOLLANE, '#5fb0c4', KREEM, '#e2857a', '#3f86a0']
    t += ''.join(kast(410 + i * 42, 132 - j * 25, 39, 23, v[(i * 2 + j * 3) % 6], 2) + joon(f'M{421 + i * 42} {136 - j * 25}v15M{430 + i * 42} {136 - j * 25}v15M{439 + i * 42} {136 - j * 25}v15', OO, 2, opacity='.25') for i, k in enumerate((3, 2, 3, 2, 1, 1)) for j in range(k))
    t += kast(316, 82, 74, 76, '#fff8ec', 3) + kast(308, 66, 92, 20, '#fff8ec', 3) + ''.join(kast(x, 71, 13, 9, L.t(.6), 1.5) for x in (314, 332, 350, 368, 384)) + ''.join(ring(x, y, 5, L.t(.5)) for x in (332, 354, 376) for y in (104, 126)) + kast(334, 32, 30, 34, TULI, 2) + kast(334, 40, 30, 7, '#fff8ec') + joon('M386 66V36', L.t(.6), 4)
    return t + joon('M250 216q20-13 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0', '#eafaff', 6) + tee('M250 218q20-13 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V545H250z', L.t(.08))


@pilt
def linnud(L):
    t = L.taevas(sega(L.v, KREEM, .45), '#ffe9b0', 200) + L.kuma(610, 110, 270, '#fff6d6', .95) + ring(610, 104, 46, '#fff3c4') + L.pilv(320, 70, .8, '#fff', opacity='.75') + L.pilv(740, 62, .7, '#fff', opacity='.6')
    t += L.kynkad(186, 9, L.s(.3), 160) + L.mets(200, L.h(.06), h=(20, 40)) + L.kynkad(202, 5, L.t(.32), 180, 1)
    p, m = '#6a4a26', '#1f1b2e'
    t += kast(455, 150, 13, 90, p, 2) + tee('M392 132h138l-16 26c-6 8-20 10-52 10s-48-2-54-10z', '#8a6234') + joon('M388 136l40-9M400 148l58-10M470 130l62 7M440 156l70-14M398 130l30 14M500 128l-24 18', '#c79d55', 4)
    # kurg pesal
    t += joon('M462 134v-24M478 134v-24', '#e2382c', 5) + tee('M400 92c14-22 48-30 78-20 16-2 22-14 20-30-2-16 8-26 20-26 12 0 19 8 18 18-1 8-8 12-14 12 4 34-10 62-36 68-34 8-66 2-86-22z', '#fff') + tee('M396 88c10-2 34-2 58 4s24 18 10 22c-24 4-52-4-68-26z', m) + tee('M532 28l46 13-45 5z', '#e2382c') + ring(521, 32, 3.6, m)
    t += ''.join(ovaal(x, 132, 6, 8, '#fff') + tee(f'M{x + 4} 126l12-3-10 8z', '#e2382c') + ring(x + 1, 129, 1.8, m) for x in (424, 440)) + tee('M392 134h138l-4 8H398z', '#8a6234')
    # parv
    return t + L.linnud(664, 60, ((0, 0), (26, -14), (52, -26), (28, 12), (56, 22), (80, -36), (84, 34)), L.t(.45), 1.05) + L.linnud(232, 48, ((0, 0), (24, -12), (24, 12)), L.t(.45), .9)


@pilt
def suplus(L):
    t = L.taevas(L.h(.3), '#fff1c4', 120) + L.kuma(390, 62, 220, '#fff6d6', .95) + ring(390, 60, 30, KOLLANE) + L.pilv(640, 56, .8, '#fff') + L.pilv(220, 50, .6, '#fff')
    t += L.mets(112, '#3f8f63', h=(18, 40), samm=20) + L.mets(116, '#2f7552', h=(14, 26), samm=16) + L.vesi(112, L.h(.12), '#e6f7ff', 50, 235)
    # paadisild
    p, q = '#e9c48c', '#a9774a'
    t += ''.join(kast(x, y, 9, h, q, 2) for x, y, h in ((556, 122, 34), (612, 122, 34), (538, 152, 60), (640, 152, 60))) + tee('M560 120h54l74 120H508z', p) + joon(''.join(f'M{560 - i * 6.2:.0f} {120 + i * 14}h{54 + i * 14.3:.0f}' for i in range(1, 8)), q, 3)
    t += kast(566, 96, 6, 34, q, 2) + ring(569, 104, 15, '#fff', stroke=TULI, stroke_width=0) + ring(569, 104, 12, 'none', stroke='#fff', stroke_width=9) + joon('M569 92a12 12 0 0 1 12 12M569 116a12 12 0 0 1-12-12', TULI, 9, stroke_linecap='butt') + ring(569, 104, 6, L.h(.2))
    # ujuja
    t += ovaal(420, 178, 88, 13, '#fff', opacity='.3') + ovaal(420, 178, 60, 8, '#fff', opacity='.35') + joon('M424 174C400 150 372 144 352 164', '#ffd9b3', 14) + tee('M404 180c0-14 10-22 26-22 22 0 58 8 74 22z', '#ffd9b3') + ring(410, 152, 19, '#ffd9b3') + tee('M391 151a19 19 0 0 1 38-3c-10 4-26 5-38 3z', TULI) + joon('M396 155h12', L.t(.6), 5)
    t += ''.join(ring(x, y, r, '#fff') for x, y, r in ((338, 152, 5), (328, 166, 4), (346, 138, 3.4), (520, 168, 5), (532, 158, 3.6))) + joon('M330 186q22-13 44 0t44 0 44 0 44 0', '#fff', 6)
    return t + tee('M326 188q22-13 48 0t44 0 44 0 48 0v18H326z', L.h(.12))


@pilt
def saared(L):
    t = L.taevas(L.h(.35), '#fff3cd', 130) + L.kuma(690, 62, 210, '#fff', .8) + ring(690, 58, 26, KOLLANE) + L.pilv(320, 56, .8, '#fff') + L.linnud(560, 46, ((0, 0), (26, -10), (48, 5)), L.t(.45), 1.1) + L.vesi(118, '#4fb0b8', '#e6fbfa', 60, 240)
    liiv, muru, tume = '#f3dfae', '#7fbf6a', L.t(.12)

    def saar(x, y, w, s=1):
        h = w * .16
        return ovaal(x, y + h * .55, w * 1.12, h * 1.05, '#bdeae4', opacity='.75') + ovaal(x, y + h * .3, w, h, liiv) + ovaal(x, y, w * .88, h * .85, muru)
    t += saar(300, 128, 60) + ''.join(L.kuusk(x, 126, h, tume, L.h(.12)) for x, h in ((280, 34), (300, 44), (322, 30)))
    t += saar(664, 136, 74) + kast(650, 74, 18, 60, '#fff') + kast(650, 92, 18, 14, '#e2382c') + kast(650, 118, 18, 14, '#e2382c') + kast(646, 68, 26, 7, L.t(.5), 2) + kast(652, 56, 14, 13, KOLLANE, 2) + tee('M648 57l11-13 11 13z', '#e2382c') + L.puu(694, 134, 13, L.v)
    t += saar(470, 186, 142) + ''.join(L.kuusk(x, y, h, tume, L.h(.12)) for x, y, h in ((372, 184, 62), (400, 180, 88), (430, 186, 70), (556, 184, 74), (586, 188, 54))) + L.maja(462, 190, 66, 32, '#e2705a', katus=L.t(.55))
    return t + tee('M668 196h72l-14 20h-46z', '#e2705a') + joon('M702 196v-46', KREEM, 4) + tee('M706 150v42h30zM698 158v34h-22z', '#fff') + joon('M650 220q14-8 28 0t28 0 28 0 28 0', '#fff', 4.5, opacity='.8')


@pilt
def parand(L):
    t = L.taevas(L.t(.66), sega(L.v, ORANZ, .5), 215) + L.tahed(40, 110) + ring(628, 74, 46, '#ffe9c4') + L.kuma(628, 74, 190, '#ffe9c4', .45) + L.kynkad(180, 10, L.t(.2), 150) + L.mets(196, L.t(.4), h=(18, 34)) + L.kynkad(198, 10, L.t(.52), 200, 1.4)
    # pukktuulik
    p, q = '#d9a56c', '#8a5a36'
    t += tee('M448 206l14-34h52l14 34z', L.h(.35)) + tee('M452 174l6-92h60l6 92z', p) + tee('M488 82h30l6 92h-36z', OO, opacity='.16') + joon('M456 104h64M455 126h67M453 150h70', q, 2.6) + tee('M448 86c6-24 22-40 40-40s34 16 40 40z', q) + kast(479, 116, 18, 22, KOLLANE, 2)
    for a in (22, 112, 202, 292): t += g(kast(-3, -104, 6, 104, KREEM), kast(3, -100, 20, 70, KREEM, opacity='.85'), joon('M3-86h20M3-72h20M3-58h20M3-44h20M13-100v70', L.t(.3), 2.4), transform=f'translate(488 82) rotate({a})')
    t += ring(488, 82, 8, TULI)
    # ohvrikivi, tamm ja virvatuled
    t += tee('M596 210c2-22 20-32 42-30s40 12 42 30z', L.h(.42)) + tee('M640 180c20 1 38 12 40 30h-40z', OO, opacity='.18') + ring(628, 178, 5, KOLLANE) + ring(642, 176, 5, TULI)
    t += kast(316, 146, 20, 64, L.t(.7), 3) + ''.join(ring(x, y, r, L.t(.62)) for x, y, r in ((326, 116, 36), (296, 134, 26), (356, 132, 27), (326, 146, 26)))
    return t + ''.join(L.kuma(x, y, 26, KOLLANE, .9) + ring(x, y, 4, '#fff6c8') for x, y in ((398, 176), (574, 160), (706, 150), (262, 184)))


# ---- Igapäev ----


@pilt
def rahvastik(L):
    J = lambda f: json.load(open(os.path.join(AVA, f), encoding='utf-8'))
    V, P = J('andmed/rahvastik.json')['t']['haridus']['v'], J('rahvastik/piirid.json')
    t = L.taevas(L.t(.66), L.v, 240) + L.kuma(500, 110, 420, L.h(.4), .45)

    def joont(q, m=.0815, ruut=1.2):
        """Piirid ühisele täisarvude võrgule ümardatult: naabrite servad jäävad kokku ja fail väikeseks."""
        d = ''
        for r in q:
            x = y = 0; c = []
            for i in range(0, len(r), 2):
                x += r[i]; y += r[i + 1]; u = (round(x * m / ruut), round((2700 - y) * m / ruut))
                if not c or u != c[-1]: c.append(u)
            c = [u for i, u in enumerate(c) if i in (0, len(c) - 1) or (u[0] - c[i - 1][0]) * (c[i + 1][1] - u[1]) != (u[1] - c[i - 1][1]) * (c[i + 1][0] - u[0])]
            if len(c) > 3: d += f'M{c[0][0]} {c[0][1]}l' + ' '.join(f'{b[0] - a[0]} {b[1] - a[1]}' for a, b in zip(c, c[1:])).replace(' -', '-') + 'z'
        return d
    paigas = lambda s, dy=0: g(s, transform=f'translate(341 {dy + 2}) scale(1.2)')
    ov = J('andmed/rahvastik.json')['ov']; jrk = sorted(V); toon = [L.t(.42), L.t(.1), L.h(.2), L.h(.42), L.h(.64), L.h(.86)]
    kuju = [joont(P['k'][o]) for o in ov]
    t += joon('M268 70L420 96M252 164L410 150M732 70L590 84M748 164L600 140', '#fff', 4, stroke_dasharray='.1 11', opacity='.75')
    t += paigas(tee(''.join(kuju), OO, opacity='.55'), 7) + paigas(''.join(tee(d, toon[min(5, jrk.index(v) * 6 // len(jrk))]) for d, v in zip(kuju, V)) + tee(''.join(kuju), 'none', stroke=L.t(.5), stroke_width='.7', stroke_linejoin='round') + joon(joont(P['harju']), ORANZ, 2.6))

    def mark(x, y, f, s): return ring(x + 2, y + 5, 36, OO, opacity='.3') + ring(x, y, 36, f) + ring(x, y, 36, 'none', stroke='#fff', stroke_width=4) + g(s, transform=f'translate({x} {y})')
    # palk, haridus, töö, kodu
    t += mark(250, 68, KOLLANE, tekst('€', 0, 17, 50, L.t(.5))) + mark(232, 164, KREEM, tee('M0-19l27 12L0 5l-27-12z', L.t(.4)) + tee('M-15 1v10c0 5 7 8 15 8s15-3 15-8V1L0 8z', L.t(.2)) + joon('M23-6v16', L.t(.4), 3.6))
    t += mark(750, 68, ORANZ, kast(-20, -9, 40, 25, '#fff', 5) + joon('M-8-10v-5a3 3 0 0 1 3-3H5a3 3 0 0 1 3 3v5', '#fff', 4) + kast(-20, 0, 40, 3.6, ORANZ) + kast(-4, -3, 8, 9, TULI, 2)) + mark(768, 164, '#7df0c3', tee('M-20 0L0-18 20 0V16a3 3 0 0 1-3 3H6V6H-6V19H-17a3 3 0 0 1-3-3z', L.t(.4), stroke=L.t(.4), stroke_width=3, stroke_linejoin='round'))
    return t


@pilt
def laadimine(L):
    t = L.taevas(L.t(.45), '#f7e39a', 205) + L.kuma(330, 150, 300, '#fff3b8', .8) + ring(318, 142, 36, '#fff6d0') + L.kynkad(166, 11, L.h(.22), 160)
    for x, y, s in ((690, 190, 1), (770, 184, .8), (846, 188, .92)): t += joon(f'M{x} {y}V{y - 120 * s:.0f}', KREEM, 5 * s) + ''.join(tee(f'M0 0c5-14 4-40 0-{58 * s:.0f}-7 18-7 44 0 {58 * s:.0f}z', KREEM, transform=f'translate({x} {y - 120 * s:.0f}) rotate({a})') for a in (18, 138, 258)) + ring(x, y - 120 * s, 5 * s, TULI)
    t += L.mets(196, L.t(.18), h=(18, 38)) + kast(0, 194, 1000, 350, L.t(.55)) + kast(0, 194, 1000, 5, L.h(.3))
    # auto
    t += ovaal(446, 204, 190, 9, OO, opacity='.35') + tee('M268 190v-26c0-12 6-18 18-21l42-9 44-36c8-7 16-9 26-9h92c12 0 20 3 28 11l40 38 44 8c14 3 20 10 20 24v20c0 5-3 8-8 8H276c-5 0-8-3-8-8z', '#fff8ec') + tee('M348 136l34-29c6-5 10-6 18-6h32v35zM446 101h44c8 0 13 2 18 7l28 28h-90z', L.t(.6)) + tee('M268 172h354v18c0 5-3 8-8 8H276c-5 0-8-3-8-8z', OO, opacity='.12') + kast(600, 156, 22, 11, KOLLANE, 4) + kast(268, 158, 15, 13, TULI, 4) + joon('M470 150h20', L.t(.4), 5)
    t += ''.join(ring(x, 194, 27, '#fff8ec') + ring(x, 196, 22, '#23222e') + ring(x, 196, 10, L.h(.5)) for x in (340, 552))
    # laadija ja juhe
    t += tee('M394 158l-12 18h9l-5 14 18-20h-10l7-12z', L.v) + kast(664, 72, 72, 130, L.v, 12) + kast(664, 72, 72, 130, 'none', 12, stroke=KREEM, stroke_width=6) + kast(678, 88, 44, 30, KREEM, 5) + tee('M704 126l-20 28h14l-8 24 30-34h-16l12-18z', KOLLANE) + kast(654, 198, 92, 10, KREEM, 4) + joon('M664 150c-30 6-34 40-52 34-20-6 6-26-22-22', '#23222e', 8) + ring(590, 162, 9, '#23222e') + joon('M664 150h-8', '#23222e', 8)
    return t


@pilt
def elekter(L):
    P = (.34, .24, .17, .12, .14, .26, .46, .72, .9, .84, .66, .46, .24, .07, .03, .08, .28, .56, .82, .97, .9, .74, .56, .42)
    t = L.taevas('#4a41b4', L.v, 240) + L.kuma(600, 170, 320, '#7df0c3', .32) + joon('M0 44h1000M0 104h1000M0 164h1000', '#fff', 2, opacity='.12')
    # mastid taustal
    t += joon('M150 214L168 74L186 214M128 98h80M138 122h60M158 150l22 24M178 150l-22 24M838 214L856 74L874 214M816 98h80M826 122h60M846 150l22 24M866 150l-22 24M-20 84Q60 116 128 98M208 98Q500 172 816 98M896 98Q960 116 1020 84M-20 112Q60 142 138 122M198 122Q500 196 826 122M886 122Q960 142 1020 112', '#fff', 3.5, opacity='.3')
    for i, p in enumerate(P):
        y, o = 222 - p * 172, p < .1
        t += kast(5 + i * 41.5, y, 29, 600, '#7df0c3' if o else '#a9a2f0', 9) + ('' if o else kast(5 + i * 41.5, y, 29, 14, '#cbc6ff', 7))
    return t + tee('M600.500 186l17-24a50 50 0 1 0-34 0z', '#7df0c3') + tee('M609 78l-34 42h22l-6 30 36-44h-24z', '#1b1a52', stroke='#1b1a52', stroke_width=4, stroke_linejoin='round')


@pilt
def eksam(L):
    t = L.taevas(L.h(.25), '#ffe9b8', 130) + L.kuma(360, 90, 230, '#fff6d6', .85) + L.pilv(290, 60, .8, '#fff') + L.pilv(700, 50, .9, '#fff') + L.mets(130, sega(L.v, '#3f8f63', .55), h=(16, 36), samm=20) + kast(0, 126, 1000, 420, L.t(.1))
    # tee kitseneb kaugusse
    t += tee('M560 128h28C600 170 660 220 900 545H120C400 230 520 176 560 128z', '#2b3350') + joon('M566 132C532 184 400 250 180 545M582 132C606 178 680 240 850 545', '#fff', 4, opacity='.8') + ''.join(tee(f'M{x} {y}h{w}l-{w * .5:.1f} {h}h-{w}z', '#fff') for x, y, w, h in ((573, 136, 4, 7), (566, 150, 6, 10), (556, 168, 8, 13)))
    # õppesõiduauto
    t += ovaal(456, 206, 118, 10, OO, opacity='.35') + kast(352, 186, 34, 26, '#1c1f33', 7) + kast(526, 186, 34, 26, '#1c1f33', 7) + tee('M372 128l22-42c5-9 12-13 22-13h80c10 0 17 4 22 13l22 42z', KOLLANE) + tee('M388 126l17-33c3-6 7-8 13-8h76c6 0 10 2 13 8l17 33z', L.t(.62)) + tee('M388 126l17-33c3-6 7-8 13-8h14l-20 41z', '#fff', opacity='.25') + kast(344, 124, 224, 72, KOLLANE, 18) + kast(344, 166, 224, 30, OO, 12, opacity='.13') + ring(376, 148, 13, '#fff8dc') + ring(536, 148, 13, '#fff8dc') + kast(414, 160, 84, 20, '#fff', 4) + joon('M420 140h72M420 149h72', L.t(.5), 4) + kast(332, 108, 24, 13, KOLLANE, 6) + kast(556, 108, 24, 13, KOLLANE, 6)
    t += kast(410, 38, 92, 36, '#fff', 8) + kast(410, 66, 92, 8, TULI, 3) + ring(456, 52, 12, 'none', stroke=L.t(.3), stroke_width=5) + joon('M445 51h22M456 53v9', L.t(.3), 4.5)
    k = lambda x, y, s: g(tee('M-22 0L-6-52h12L22 0z', TULI), tee('M-12.500-31h25l4 13h-33z', '#fff'), kast(-28, -4, 56, 9, TULI, 3), transform=f'translate({x} {y}) scale({s})')
    return t + k(286, 210, 1.05) + k(640, 206, 1.05) + k(694, 190, .8) + k(332, 176, .62) + k(612, 160, .5)


@pilt
def hanked(L):
    t = L.taevas(L.t(.3), L.h(.12), 230) + L.kuma(480, 110, 400, ORANZ, .4)
    p, j = '#fff8ec', sega(L.v, KREEM, .55)
    leht = lambda x, y, r, s: g(kast(7, 7, 190, 300, OO, 8, opacity='.3'), kast(0, 0, 190, 300, p, 8), s, transform=f'translate({x} {y}) rotate({r} 95 90)')
    read = lambda y0, m: joon(''.join(f'M24 {y0 + i * 18}h{w}' for i, w in zip(range(m), (130, 142, 110, 138, 96, 130, 142, 120))), j, 7)
    maja = tee('M24 92V54l24-18 24 18v38z', L.v) + joon('M84 48h80M84 66h62M84 84h74', j, 7)
    t += leht(226, 44, -10, read(40, 8)) + leht(566, 52, 9, read(40, 8)) + leht(396, 20, -1, kast(24, 20, 96, 11, TULI, 5) + g(maja, transform='translate(0 8)') + read(122, 6))
    t += ring(362, 74, 26, '#3fae7c') + joon('M350 75l9 9 16-18', '#fff', 7)
    # luup
    return t + joon('M614 168l52 52', OO, 24, opacity='.3') + joon('M612 164l54 54', TULI, 20) + ring(570, 122, 54, '#dff1ff', opacity='.5') + ring(570, 122, 54, 'none', stroke=KREEM, stroke_width=13) + ring(570, 122, 47, 'none', stroke=L.t(.4), stroke_width=3) + joon('M538 112a34 34 0 0 1 22-22', '#fff', 7) + tekst('€', 572, 146, 66, L.t(.3))


if __name__ == '__main__':
    for k in sys.argv[1:] or PILDID:
        print(k, kirjuta(k))
