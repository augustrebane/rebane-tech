"""Joonistatud pildid lehtedele, millel ei ole kaarti (eestiavaandmed/<leht>/pilt.svg). Kaardiga lehtede pildid teeb jagamispildid.cjs --kastid.

Kasutus: python3 tooriistad/avaandmed/kaaned.py [leht …]     (tekst kontuurideks: pip install fonttools brotli)
Pärast seda: node tooriistad/avaandmed/jagamispildid.cjs --kastid, node tooriistad/versioonid.mjs

Pilt on 1000 × 545, aga näha on ainult ülemine osa: alla umbes y = 235 tuleb teksti kast. Väikeses kastis paistab keskmine riba x = 290–710.
Reegel: taust ja maastik lehe värvi toonides, peategelane kreemikas, valgus oranž või kollane. Pildid on joonistused, mitte andmed.
"""
import json, math, os, random, re, subprocess, sys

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

    def mets(self, y, f, x0=-10, x1=1010, h=(46, 80), samm=26):
        x, t = x0, ''
        while x < x1:
            k = self.r.uniform(*h)
            t += f'M{n(x)} {n(y - k)}L{n(x + k * .3)} {n(y + 4)}H{n(x - k * .3)}z'
            x += self.r.uniform(samm * .6, samm * 1.4)
        return tee(t, f, stroke=f, stroke_width=3, stroke_linejoin='round')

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


# ---- Taevas ja ilm ----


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
    return t  # rebase paneb juurde jagamispildid.cjs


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


# ---- Igapäev ----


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


@pilt
def palgakodu(L):
    # kaks põhiplaani samas mõõtkavas, joonistab lehe enda kood
    kood = open(os.path.join(AVA, 'palgakodu/leht.js'), encoding='utf-8').read()
    kood = kood[kood.index('const kast = '):kood.index('/** Joonistab mõlemad korterid')]
    s, maa, plaanid = 66, 392, json.loads(subprocess.run(['node', '-e', kood + "process.stdout.write(JSON.stringify([7.4, 29].map(A => { const p = plaan(A); return [p.W, p.H, p.T.map(([a, b, w, h, l, m]) => `<g transform=\"translate(${a} ${b})\"><rect x=\".05\" y=\".05\" width=\"${w - .1}\" height=\"${h - .1}\" fill=\"${PORAND[l]}\"/>${m}</g>`).join('')]; })))"], capture_output=True, text=True, check=True).stdout)
    t = L.taevas('#141a4a', '#4a3a78', 420) + L.tahed(60, 340) + L.kuma(690, 230, 430, ORANZ, .5) + L.mets(maa + 2, '#241f55', h=(70, 130), samm=34) + kast(0, maa, 1000, 160, L.t(.35))
    for (w, h, sisu), x, v in zip(plaanid, (182, 476), ('#7cc4ff', ORANZ)):
        t += ovaal(x + w * s / 2, maa + 4, w * s * .56, 13, OO, opacity='.4') + g(kast(-.16, -.16, round(w + .32, 3), round(h + .32, 3), v, .14), sisu, transform=f'translate({x} {n(maa - h * s)}) scale({s})')
    return re.sub(r'\d+\.\d{3,}', lambda m: n(round(float(m[0]), 2)) if float(m[0]) > 9.9 else f'{float(m[0]):.3f}'.rstrip('0').rstrip('.'), t)


if __name__ == '__main__':
    for k in sys.argv[1:] or PILDID:
        print(k, kirjuta(k))
