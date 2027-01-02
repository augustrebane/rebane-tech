#!/usr/bin/env python3
"""1949. aasta märtsiküüditamise 19 rongi → eestiavaandmed/martsirongid/rongid.json.
Arvud: Eesti NSV Siseministeeriumi teatis väljasaadetud ešelonidest (H. Sabbo „Võimatu vaikida II“, L. Õispuu „Küüditamine Eestist Venemaale“), Vikipeedia artikli „Märtsiküüditamine Eestis“ järgi.
Kasutus: python3 -B tooriistad/avaandmed/martsirongid.py"""
import json
import math
import pathlib
import re

JAAM = {'Rakvere': (634379, 6581437), 'Jõhvi': (694202, 6584673), 'Tapa': (611951, 6571223), 'Kehra': (575844, 6578495), 'Ülemiste': (545085, 6587537), 'Keila': (524191, 6574513), 'Risti': (502752, 6539831), 'Haapsalu': (473070, 6533329), 'Paldiski': (503320, 6578498), 'Jõgeva': (639121, 6514349), 'Veriora': (698241, 6434355), 'Tartu': (658334, 6473559), 'Elva': (642172, 6456204), 'Keeni': (632547, 6425014), 'Puka': (632195, 6436938), 'Võru': (679541, 6413537)}
# jaam, inimesi, vaguneid, väljus, kuhu (et | en), jõudis kohale
RONGID = """Rakvere 931 49 27.3 23:25 Abakan 12.4
Jõhvi 1277 68 26.3 13:15 Abakan 8.4
Tapa 992 56 26.3 12:32 Barabinsk 7.4
Kehra 922 49 27.3 16:47 Abakan, Son 10.4
Ülemiste 1327 68 28.3 19:15 Šira, Son, Užur|Shira, Son, Uzhur 13.4
Ülemiste 1137 54 26.3 18:47 Atšinsk, Adadõm, Užur|Achinsk, Adadym, Uzhur 8.4
Keila 1369 65 29.3 3:50 Tšerepanovo|Cherepanovo 13.4
Risti 965 51 27.3 15:41 Tšerepanovo|Cherepanovo 7.4
Haapsalu 1174 62 26.3 13:35 Tšulõmskaja|Chulymskaya 9.4
Paldiski 1729 70 29.3 14:35 Barabinsk 12.4
Jõgeva 926 50 27.3 14:24 Ubinskaja, Kargat|Ubinskaya, Kargat 7.4
Jõgeva 935 48 27.3 14:34 Tatarskaja, Karassuk|Tatarskaya, Karasuk 8.4
Veriora 938 47 27.3 15:40 Barabinsk, Tšanõ|Barabinsk, Chany 6.4
Tartu 955 47 27.3 16:57 Omsk 10.4
Elva 714 42 27.3 14:58 Ljubinskaja, Kalatšinskaja|Lyubinskaya, Kalachinskaya 9.4
Keeni 1045 59 26.3 19:32 Novosibirsk 10.4
Puka 960 51 26.3 16:15 Novosibirsk 7.4
Võru 1064 34 29.3 21:10 Mihhailovo|Mikhailovo 22.4
Võru 1175 57 27.3 0:15 Kitoi, Tulun|Kitoy, Tulun 16.4"""
KUU = {'3': ('märts', 'March'), '4': ('aprill', 'April')}
# sihtjaam → pikkus- ja laiuskraad, et öelda kaugust linnulennult (esimene sihtjaam)
SIHT = {'Abakan': (91.44, 53.72), 'Barabinsk': (78.35, 55.35), 'Šira': (89.95, 54.49), 'Atšinsk': (90.49, 56.27), 'Tšerepanovo': (83.38, 54.22), 'Tšulõmskaja': (80.96, 55.09), 'Ubinskaja': (79.69, 55.30), 'Tatarskaja': (75.97, 55.22), 'Omsk': (73.37, 54.99), 'Ljubinskaja': (72.69, 55.15), 'Novosibirsk': (82.92, 55.03), 'Kitoi': (103.90, 52.60)}


def paev(s):
    p, k = s.split('.')
    return [f'{p}. {KUU[k][0]}', f'{p} {KUU[k][1]}']


def kaugus(siht, jaam):
    if siht not in SIHT:
        return 0
    lo, la = SIHT[siht]
    x, y = JAAM[jaam]
    lo0, la0 = 24 + (x - 500000) / 57400, 57.5175 + (y - 6375000) / 111400
    a, b, d = (math.radians(v) for v in (la0, la, lo - lo0))
    return round(6371 * math.acos(math.sin(a) * math.sin(b) + math.cos(a) * math.cos(b) * math.cos(d)), -2)


V = []
for r in RONGID.split('\n'):
    jaam, n, w, p, kell, kuhu, koht = re.fullmatch(r'(\S+) (\d+) (\d+) (\S+) (\S+) (.+) (\S+)', r).groups()
    kuhu = (kuhu.split('|') * 2)[:2]
    h, m = map(int, kell.split(':'))
    V.append({'j': jaam, 'x': JAAM[jaam][0], 'y': JAAM[jaam][1], 't': round((int(p.split('.')[0]) - 26) * 24 + h + m / 60, 2), 'n': int(n), 'w': int(w), 'v': [f'{x}, {k}' for x, k in zip(paev(p), (kell.replace(':', '.'), kell))], 'k': kuhu, 's': paev(koht), 'km': int(kaugus(kuhu[0].split(',')[0], jaam))})
V.sort(key=lambda v: v['t'])
assert sum(v['n'] for v in V) == 20535 and len(V) == 19
f = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed/martsirongid/rongid.json'
f.parent.mkdir(exist_ok=True)
f.write_text('[\n' + ',\n'.join(json.dumps(v, ensure_ascii=False, separators=(',', ':')) for v in V) + '\n]\n')
print(len(V), 'rongi', f.stat().st_size, 'B', [(v['j'], v['km']) for v in V])
