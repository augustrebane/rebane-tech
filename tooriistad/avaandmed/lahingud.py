#!/usr/bin/env python3
"""Lahingute kaart: lahingud.txt → eestiavaandmed/lahingud/kohad.json (yhis/kohad.js kuju, tekstid [eesti, inglise]).
Kasutus: python3 -B tooriistad/avaandmed/lahingud.py"""
import json
import math
import pathlib
import re

SIIN = pathlib.Path(__file__).resolve().parent
VALJA = SIIN.parents[1] / 'eestiavaandmed/lahingud/kohad.json'
KOHT_EN = [(r'^(\S+) lähedal, ', r'Near \1, '), (r' mets(,|$)', r' forest\1'), (r' kandis$', ' area'), (r' ordulinnus$', ' Castle'), (r' (maalinn|linnamägi)(,|$)', r' hillfort\2'), (r' linnus$', ' Castle'), (r' klooster$', ' Abbey'), (r' rand$', ' beach'), (r' jõgi', ' river'), (r', Läti$', ', Latvia'), (r' küla', ' village'), (r' vald$', ' municipality'),
           (r'Tallinna laht$', 'Tallinn Bay'), (r' laht$', ' Bay'), (r' poolsaar$', ' Peninsula'), (r'Väinameri Muhu ja Virtsu vahel', 'The strait between Muhu and Virtsu'), (r'^(.*), (.*) lähedal$', r'\1, near \2'), (r'^Emajõgi', 'Emajõgi river'), (r'Soome laht, Juminda neem', 'Gulf of Finland, Cape Juminda'),
           (r' mõis$', ' manor'), (r' sild$', ' bridge'), (r' metsad$', ' forests'), (r' tänav$', ' Street'), (r' talu,', ' farm,'), (r'Jüriöö park', 'Jüriöö Park'), (r' ja ', ' and ')]


def koht_en(s):
    for a, b in KOHT_EN:
        s = re.sub(a, b, s)
    return s


def kaks(s, p):
    et, en = (x.strip() for x in s.split(' | ')); en = re.sub(r'(?<=\d) (?=\d{3}\b)', ',', en)   # inglise tekstis 10,000
    assert et and en and '|' not in et + en, s
    assert len(et) <= p and len(en) <= p * 1.2, (len(et), len(en), s)
    return [et, en]


def loe(fail):
    """Failist lahingud.txt või metsavennad.txt: [x, y, rühm, nimi, koht, lisa, kuupäev]."""
    K = []
    for osa in (SIIN / fail).read_text().split('\n\n'):
        R = [r for r in osa.strip().split('\n') if not r.startswith('#')]
        assert len(R) == 6, R
        m = re.fullmatch(r'(\d) (\d{4}-\d\d-\d\d) (\d+),(\d+) (.+?)( \?)?( @(.+))?', R[0])
        g, aeg, x, y, koht, ebatapne, _, w = m.groups()
        lisa = {'a': kaks(R[2], 45), 'p': kaks(R[3], 130), 't': kaks(R[4], 45), 's': kaks(R[5], 330)}
        if w:
            lisa['w'] = w
        if ebatapne:
            lisa['u'] = 1
        K.append([int(x), int(y), int(g), kaks(R[1], 60), [koht, koht_en(koht)], lisa, aeg])
    return sorted(K, key=lambda k: k[6])


def laiali(K, samas=300, raadius=230):
    """Samas linnas peetud lahingud ringi, et iga märk oleks linna vaates eraldi näha ja vajutatav. Linnuse täpset kohta kaart niikuinii ei väida."""
    tehtud = set()
    for k in K:
        r = [q for q in K if id(q) not in tehtud and abs(q[0] - k[0]) < samas and abs(q[1] - k[1]) < samas]
        if id(k) in tehtud or len(r) < 2:
            continue
        x, y = k[0], k[1]
        for i, q in enumerate(r):
            n = 2 * math.pi * i / len(r)
            q[0], q[1] = round(x + raadius * math.sin(n)), round(y + raadius * math.cos(n))
            tehtud.add(id(q))


if __name__ == '__main__':
    K = loe('lahingud.txt')
    K = [k[:6] for k in K]
    laiali(K)
    VALJA.parent.mkdir(exist_ok=True)
    VALJA.write_text('{"seis":"2027-01-01","k":[\n' + ',\n'.join(json.dumps(k, ensure_ascii=False, separators=(',', ':')) for k in K) + '\n]}\n')
    print(len(K), 'lahingut', VALJA.stat().st_size // 1024, 'KB', [sum(k[2] == g for k in K) for g in range(7)])
    for k in K:
        if k[4][0] == k[4][1] and re.search('[a-z]{3,} [a-z]{3,}', k[4][0]):
            print('kontrolli nime', k[4])
