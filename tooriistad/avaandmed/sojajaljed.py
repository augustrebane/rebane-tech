#!/usr/bin/env python3
"""Lehtede „Sõja jäljed" ja „Metsavennad" kohad: RMK pärandkultuuri kohad (eestiavaandmed/parand/, nende lugusid siia ei kopeeri, leht loeb need sealt)
ja kultuurimälestiste register. Metsavendade lahingud on failis metsavennad.txt.
Kasutus: python3 -B tooriistad/avaandmed/sojajaljed.py <mal.json>
mal.json on kihi muinsuskaitse:kpo_malestised väljavõte, sama mis ajalugu.py-s."""
import collections
import json
import pathlib
import re
import sys

from lahingud import loe

SIIN = pathlib.Path(__file__).resolve().parent
AVA = SIIN.parents[1] / 'eestiavaandmed'
K = json.load(open(AVA / 'parand/kaart.json'))
PARAND = []
for ruut, p in K['p'].items():
    cx, cy = (int(v) * K['ruut'] for v in ruut.split('-'))
    lood = None
    for j in range(0, len(p), 4):
        liik, ryhm = K['liigid'][p[j + 2]]
        if ryhm == 0:
            lood = lood or json.load(open(AVA / f'parand/lood/{ruut}.json'))
            d = lood[j // 4]
            PARAND.append((liik, cx + p[j], cy + p[j + 1], f'{ruut}.{d[0]}', *d[1:6]))


def kirjuta(leht, read, **lisa):
    f = AVA / leht / 'kohad.json'
    f.parent.mkdir(exist_ok=True)
    f.write_text(json.dumps({'seis': K['seis'], **lisa}, ensure_ascii=False, separators=(',', ':'))[:-1] + ',"k":[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in read) + '\n]}\n')
    print(leht, len(read), 'kohta', f.stat().st_size // 1024, 'KB', sorted(collections.Counter(r[2] for r in read).items()))


# ---- metsavennad: lahingud ees, punkrite nimesid (sageli inimese nimi) loendisse ei pane
M = [[x, y, 0, *k[3:6]] for k in loe('metsavennad.txt') for x, y in [k[:2]]]
for liik, x, y, q, nimi, kus, seis, lugu, markus in PARAND:
    if liik != 'Metsavendade punkrid':
        continue
    lahing = next((r for r in M if r[2] == 0 and abs(r[0] - x) + abs(r[1] - y) < 30), None)
    if lahing:
        lahing[5]['q'] = q
        continue
    M.append([x, y, 1, ['Metsavendade punker', 'Forest brothers’ bunker'], [kus] * 2, {'q': q, **({'o': seis} if seis else {}), **({'j': 1} if len(lugu) > 20 else {})}])
kirjuta('metsavennad', M)

# ---- sõja jäljed
EN = {'kaevikud': 'Trenches', 'kaevik': 'Trench', 'i maailmasõja kaevikud': 'First World War trenches', 'ii maailmasõja kaevikud': 'Second World War trenches', 'punker': 'Bunker', 'betoonpunker': 'Concrete bunker', 'raketibaas': 'Missile base', 'lennuväli': 'Airfield', 'kasarmu': 'Barracks', 'kasarmud': 'Barracks',
      'tankitõrjekraav': 'Anti-tank ditch', 'tankitõrjekraavid': 'Anti-tank ditches', 'pommiaugud': 'Bomb craters', 'pommiauk': 'Bomb crater', 'pommilehter': 'Bomb crater', 'vangilaager': 'Prison camp', 'piirivalvekordon': 'Border guard post', 'pelgupaik': 'Place of refuge', 'jooksukraavid': 'Trenches', 'jooksukraav': 'Trench', 'sõjatee': 'War road',
      'vaatlustorn': 'Watchtower', 'piirivalve vaatlustorn': 'Border guard watchtower', 'radarijaam': 'Radar station', 'tankikaevikud': 'Tank trenches', 'polügon': 'Firing range', 'kindlus': 'Fortress', 'linnus': 'Castle', 'kaitsekraav': 'Defence ditch', 'kaitsekraavid': 'Defence ditches', 'suurtükipositsioon': 'Gun position', 'varjend': 'Shelter', 'varjendid': 'Shelters', 'lahingupaik': 'Battlefield', 'lahinguväli': 'Battlefield'}
YKS = re.compile(r'esime\w* maailma|\bi (ms|maailma|ilmas)|1\. maailma|1914|1915|1916|1917|peeter suure|merekindlus|humala|tsaari(aeg|arm)', re.I)
KAKS = re.compile(r'teise maailma|\bii ?(ms|maailma|ilmas)|2\. maailma|194[1-5]|saksa|sakslas|tankitõrje|suvesõ|viimase sõja|wehrmacht|sinimä|tannenberg|ida-?vall|okupatsioon', re.I)
VABADUS = re.compile(r'vabadussõ|1918|1919', re.I)
SOJA = re.compile(r'rake[dt]|sõja|sõdur|armee|piirivalve|kordon|patarei|kahur|suurtük|tank|radar|lokaator|lennu|lennuk|helikopter|aerodroom|polügoo?n|punker|punkri|kaevik|kaeved|kraav|varjend|pommi|kasarmu|militaar|laskemoon|väeosa|komando|vaatlus|vaatetorn|dessan|sõdu|linnak|laskepesa|dzott|angaar|vangila|mereväe|õppus|seniit|torpeedo|allvee|staap|luure|lasketiir|harjutus|miin|tuumo|soomus|baas|garnison|õhukaitse|õhutõrje|kindlus|kuulipild|d[zž]ott|kaitse|lahing|laske|pettep|tuuma', re.I)
VANA = re.compile(r'põhjasõ|liivi sõ|rootsi|muinas|ordu|karl xii|peeter i\b|vene-liivi|poola|kesk[- ]?aeg|1[2-8]\d\d[. ]', re.I)
J, valja = [], []
for liik, x, y, q, nimi, kus, seis, lugu, markus in PARAND:
    t = f'{nimi} {lugu} {markus}'
    if re.fullmatch(r'(vundamen\w+|hoone|kelder|tee|kaev|saun|elamu|ladu|garaažid?|varemed)', nimi.strip(), re.I) and len(lugu) < 40:
        continue
    if liik.startswith('Okupatsiooniaja'):
        if not SOJA.search(t):
            valja.append(nimi)
            continue
        g = 2 if re.search('maailmasõ|saksa', nimi, re.I) else 3
    elif liik.startswith('Pao-'):
        g = 4
    elif liik.startswith('Sõjalised'):
        if re.search(r'mälest|sammas|haud|kalmistu', nimi, re.I):
            continue
        sada = 'keskajast' in liik
        if re.search(r'nõukogu|vene sõjavä|raketi|kolhoos', nimi, re.I):
            g = 3
        elif YKS.search(nimi) or KAKS.search(nimi) or VANA.search(nimi) or VABADUS.search(nimi):
            g = 1 if YKS.search(nimi) else 2 if KAKS.search(nimi) else 0 if VANA.search(nimi) else 5
        elif re.search('kordon|piirivalve', nimi, re.I):
            g = 5
        else:
            g = 1 if YKS.search(t) else 2 if KAKS.search(t) and not sada else 0 if VANA.search(t) or sada and not re.search('kordon|kaevik|kahur|patarei|punk|lask', nimi, re.I) else 5
    else:
        continue
    nimi = re.sub(r'\s+', ' ', nimi).strip(' .,')
    nimi = nimi[0].upper() + nimi[1:]
    nimi = re.sub(r'^.*[A-ZÕÄÖÜ]\w+ [A-ZÕÄÖÜ]\w+ (peidupaik|pelgupaik|varjupaik|punker)$', lambda m: m[1].capitalize(), nimi)   # eraisiku nime ei näita
    e = EN.get(nimi.lower())
    kus = ', '.join(s.strip() for s in kus.split(','))
    J.append([x, y, g, nimi, kus, {'q': q, **({'o': seis} if seis else {}), **({'j': 1} if len(lugu) > 40 else {}), **({'e': e} if e else {})}])


def kesk(g):
    P = []

    def korja(c):
        if isinstance(c[0], (int, float)):
            P.append(c)
        else:
            for a in c:
                korja(a)
    korja(g['coordinates'])
    return round(sum(p[0] for p in P) / len(P)), round(sum(p[1] for p in P) / len(P))


for f in json.load(open(sys.argv[1]))['features']:
    p = f['properties']
    n = re.sub(r'\s+', ' ', p['nimi'] or '').replace('drenaazi', 'drenaaži').replace('pro?ektori', 'prožektori').strip(' ,')
    if re.search(r'vabadussõ|mälestus|monument|ühishau|matmis|kirik|mõisa|kirikuaed|kalmistu|kantselei|tööliskasarm|jaamahoone|kooli|helgiheitja', n, re.I) and not re.search(r'merekindlus|maailmasõja patarei', n, re.I):
        continue
    if re.search(r'peeter suure|merekindluste|esimese maailmasõja', n, re.I):
        g = 1
    elif re.search(r'teise maailmasõja|ii maailmasõja', n, re.I):
        g = 2
    elif re.search(r'linnuse|kindlustused|ordulinnus|piiskopilinnus|tähtkants|bastion|linnamüür|kaitsetorn|kaitsekasarm|dünaburgi', n, re.I):
        g = 0
    elif re.search(r'rannapatarei|rannakaitsepatarei|aegna', n, re.I):
        g = 1
    else:
        continue
    n = re.sub(r' ,', ',', n).replace('Vääna- Posti', 'Vääna-Posti').replace('Türisalu- Naage', 'Türisalu-Naage').replace('(EV)', '')
    n = re.sub(r', 15/.*', '', n)
    n = re.sub(r'(,? ?\b(\d{2}\.? ?(-.*)?(saj.*)?|1\d{3}.*))$', '', n)
    n = re.sub(r' nr\.?$', '', n.strip(' ,.'))
    x, y = kesk(f['geometry'])
    J.append([x, y, g, n[0].upper() + n[1:], '', {'m': int(p['vid'])}])

print('välja jäid', len(valja), '; '.join(valja[:70]))
# ühe patarei kümme osa kõrvuti on üks koht
VALJA, kokku = [], collections.defaultdict(list)
for r in J:
    if 'm' in r[5]:
        sama = next((v for v in kokku[r[2]] if abs(v[0] - r[0]) < 450 and abs(v[1] - r[1]) < 450 and r[2] in (1, 2)), None)
        if sama:
            sama[5]['n'] = sama[5].get('n', 1) + 1
            sama[3] = 'Teise maailmasõja patarei' if r[2] == 2 else 'Esimese maailmasõja patarei' if 'maailmas' in sama[3].lower() else 'Peeter Suure merekindluse ehitised' if 'merekindl' in sama[3].lower() else 'Rannakaitse patareid'
            sama[5]['e'] = {'T': 'Second World War battery', 'E': 'First World War battery', 'P': 'Peter the Great’s Naval Fortress', 'R': 'Coastal batteries'}[sama[3][0]]
            continue
        kokku[r[2]].append(r)
    VALJA.append(r)
kirjuta('sojajaljed', VALJA)
for g in range(6):
    print(g, ' ; '.join(r[3] + (f' ×{r[5]["n"]}' if 'n' in r[5] else '') for r in [r for r in VALJA if r[2] == g][::max(1, sum(r[2] == g for r in VALJA) // 28)]))
