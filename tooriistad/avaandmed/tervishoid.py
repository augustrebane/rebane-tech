"""Tervise lehtede andmed. uuenda.py kutsub: veri ja ohk iga tund, gripp ja tolm iga päev, statistika kord nädalas.

Statistika tabelid annab välja Tervise Arengu Instituut (sinna on koondatud ka Statistikaameti, Tervisekassa, Terviseameti ja Ravimiameti arvud).
Kõik on koondarvud, ühegi inimese andmeid siin ei ole.
"""
import collections, datetime, html, json, math, os, re, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

TANA = datetime.date.today()
PX = 'https://statistika.tai.ee/api/v1/et/Andmebaas/'
TABEL = {'emo': '04THressursid/11HAHaiglad/HH05.px', 'synnid': '01Rahvastik/02Synnid/SR03.px', 'kaal': '01Rahvastik/02Synnid/SR30.px', 'iga': '01Rahvastik/05Eluiga/OE045.px', 'vigastused': '02Haigestumus/09Vigastused/VIG12.px',
         'puuk': '02Haigestumus/02Nakkushaigused/NH01.px', 'rind': '02Haigestumus/07Soeluuringud/VSR03.px', 'kael': '02Haigestumus/07Soeluuringud/VSR13.px', 'sool': '02Haigestumus/07Soeluuringud/VSR23.px',
         'suits': '05Uuringud/02TKU/05Suitsetamine/TKU50.px', 'helkur': '05Uuringud/02TKU/08Liiklusohutus/TKU80.px', 'uni': '05Uuringud/03HBSC/01Tervis/KU1140.px', 'opid': '03Tervishoiuteenused/05Kirurgia/KP11.px', 'arstid': '04THressursid/05Tootajad/THT002.px', 'arstiiga': '04THressursid/05Tootajad/THT004.px', 'emad': '01Rahvastik/02Synnid/SR54.px'}
MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru']      # sama järjekord mis rahvastik/piirid.json-is

# Haiglate asukohad (L-EST97) aadressi järgi. Uus haigla tabelis annab vea ja vana fail jääb, kuni koht on siia lisatud. Kinni pandud sünnitusosakondadest on Keila, Kohtla-Järve ja Fertilitas asula täpsusega.
KOHT = {'Põhja-Eesti Regionaalhaigla': (539857, 6584709), 'Tartu Ülikooli Kliinikum': (657974, 6473051), 'Tallinna Lastehaigla': (539958, 6584634), 'Ida-Tallinna Keskhaigla': (542904, 6587983), 'Lääne-Tallinna Keskhaigla': (539242, 6588309),
        'Ida-Viru Keskhaigla': (693958, 6581621), 'Pärnu Haigla': (532034, 6472039), 'Järvamaa Haigla': (589856, 6528663), 'Kuressaare Haigla': (410308, 6457810), 'Läänemaa Haigla': (473643, 6534138), 'Rakvere Haigla': (635261, 6579968), 'Lõuna-Eesti Haigla': (677936, 6411872),
        'Narva Haigla': (738356, 6587928), 'Viljandi Haigla': (593308, 6470742), 'Valga Haigla': (622189, 6406112), 'Hiiumaa Haigla': (428518, 6540591), 'Põlva Haigla': (679883, 6438974), 'Raplamaa Haigla': (545572, 6541170), 'Jõgeva Haigla': (637917, 6514381),
        'Keila Haigla': (524103, 6574626), 'Kohtla-Järve Haigla': (687065, 6589668), 'Elite Kliinik': (657046, 6473115), 'Fertilitas': (546872, 6597145)}
NAISTEKLIINIK = {'Lääne-Tallinna Keskhaigla': (540171, 6588928)}      # Pelgulinna sünnitusmaja, Sõle 23
# Ravimirühmad, mille liidame ise kokku ATC-koodi alguse järgi
RAVIMID = [('Vererõhk', ('C02', 'C03', 'C07', 'C08', 'C09')), ('Kolesterool', ('C10',)), ('Maohape', ('A02',)), ('Diabeet', ('A10',)), ('Valu ja põletik', ('M01', 'N02A', 'N02B')), ('Vere vedeldamine', ('B01',)),
           ('Nohu ja allergia', ('R01', 'R06')), ('Astma', ('R03',)), ('Depressioon', ('N06A',)), ('Uni ja rahustid', ('N05B', 'N05C')), ('Kilpnääre', ('H03',)), ('Antibiootikumid', ('J01',))]


def kysi(url, keha=None, aeg=60, katseid=3):
    for k in range(katseid):
        try:
            r = urllib.request.Request(url, json.dumps(keha).encode() if keha else None, {'User-Agent': 'avaandmete-uuendaja', **({'Content-Type': 'application/json'} if keha else {})})
            with urllib.request.urlopen(r, timeout=aeg) as v:
                return v.read().decode('utf-8-sig')
        except Exception:
            if k == katseid - 1:
                raise
            time.sleep(4 * 2 ** k)


def tabel(nimi, **valik):
    """Tabeli read: [([muutujate tekstid], väärtus)]. valik: muutuja nimi (tühiku asemel alakriips) -> loend tekste või kontroll; „viimane“ = kõige uuem aasta."""
    u = PX + urllib.parse.quote(TABEL.get(nimi, nimi))
    q, tekst = [], {}
    for v in json.loads(kysi(u))['variables']:
        w = valik.pop(re.sub(r'\W', '_', v['code']), None)
        L = list(zip(v['valueTexts'], v['values']))
        if w == 'viimane':
            w = [max(v['valueTexts'])]
        L = [(t, x) for t, x in L if w is None or (w(t) if callable(w) else t in w)]
        if not L:
            raise RuntimeError(f"{nimi}: muutujal {v['code']} ei ole enam otsitud väärtust")
        q.append({'code': v['code'], 'selection': {'filter': 'item', 'values': [x for _, x in L]}})
        tekst[v['code']] = {x: t for t, x in L}
    if valik:
        raise RuntimeError(f'{nimi}: muutujat {", ".join(valik)} ei ole')
    r = json.loads(kysi(u, {'query': q, 'response': {'format': 'json'}}, 90))
    K = [c['code'] for c in r['columns'] if c['type'] != 'c']
    return [([tekst[c][x] for c, x in zip(K, d['key'])], None if d['values'][0] in ('..', '-', '.') else float(d['values'][0])) for d in r['data']]


def kirjuta(kaust, nimi, d, vahemalt=0):
    """Kirjutab faili, kui ridu on piisavalt; muidu jääb vana alles."""
    if len(d['read']) < vahemalt:
        raise RuntimeError(f'{nimi}: ridu ainult {len(d["read"])}')
    s = re.sub(r'<(?=[A-Za-z/!?])', '‹', json.dumps(dict(seis=TANA.isoformat(), **d), ensure_ascii=False, separators=(',', ':')))      # allika tekstis ei tohi olla lehe koodi
    open(os.path.join(kaust, nimi + '.json'), 'w', encoding='utf-8').write(s + '\n')
    print(f'{nimi}: {len(d["read"])} rida, {len(s.encode()) // 1024} KB, andmed kuni {d.get("kuni")}')


def haigla(nimi):
    """Haigla nimi ilma omandivormi ja osakonnata: „SA Tartu Ülikooli Kliinikumi Naistekliinik“ -> „Tartu Ülikooli Kliinikum“."""
    n = re.sub(r'\s*\(.*?\)', '', nimi).strip(' *')
    n = re.sub(r'^(SA|AS)\s+|,?\s+(SA|AS)$', '', re.sub(r'\s+Naistekliinik$', '', n))
    return {'Tartu Ülikooli Kliinikumi': 'Tartu Ülikooli Kliinikum'}.get(n, n)


def emo(kaust):
    """Rida: [haigla, x, y, 1 = EMO või 0 = muu erakorraline vastuvõtt, erakorralisi patsiente aastas, neist haiglasse jäänuid]."""
    E, aasta = collections.defaultdict(dict), ''
    for (y, h, n), v in tabel('emo', Aasta='viimane'):
        E[haigla(h)][n] = v; aasta = y
    L = []
    for h, e in E.items():
        on, muu = (next((v for n, v in e.items() if n.startswith(a)), 0) for a in ('Erakorralise meditsiini osakonna', 'Muu erakorralise'))
        if on or muu:
            L.append([h, *KOHT[h], int(on == 1), round(e['Erakorralisi patsiente kokku'] or 0), round(e['..hospitaliseeriti'] or 0)])
    kirjuta(kaust, 'emo', dict(kuni=aasta, read=sorted(L, key=lambda r: -r[4])), 15)


def synnitus(kaust):
    """Rida: [haigla, x, y, [sünde aastas]]. kokku: kõik registreeritud sünnid aastate kaupa, kodus: planeeritud kodusünnitused."""
    S = collections.defaultdict(dict)
    for (h, _, y, _), v in tabel('synnid', Näitaja=['Arv'], Elukoht=['Kõik elukohad']):
        S[h][int(y)] = round(v or 0)
    kokku = S.pop('Kõik sünnid'); a, b = min(kokku), max(kokku); rida = lambda s: [s.get(y, 0) for y in range(a, b + 1)]
    S.pop('Leidlapsed', None); kodus = next(S.pop(h) for h in list(S) if h.startswith('Kodusünnitus'))
    L = [[haigla(h), *NAISTEKLIINIK.get(haigla(h), KOHT[haigla(h)]), rida(s)] for h, s in S.items() if max(s.values()) >= 10]
    kirjuta(kaust, 'synnitus', dict(kuni=str(b), aastad=[a, b], kokku=rida(kokku), kodus=rida(kodus), read=L), 15)


def eluiga(kaust):
    """Keskmiselt ees olevad aastad. Rida: [sugu, aasta, [vanus 0–100]]; aastad on 1994 (väikseim eluiga sünnil) ja kõige uuem. synnil: eluiga sünnil iga aasta kohta."""
    I, SUGU = collections.defaultdict(dict), {'Mehed ja naised': 'k', 'Mehed': 'm', 'Naised': 'n'}
    for (s, v, a), x in tabel('iga'):
        if s in SUGU and v.isdigit():
            I[SUGU[s], int(a)][int(v)] = x
    A = sorted({a for _, a in I}); b = A[-1]
    L = [[s, a, [I[s, a].get(v) for v in range(101)]] for s in 'knm' for a in (1994, b)]
    if any(r[2][v] is None for r in L for v in range(91)):
        raise RuntimeError('eluiga: mõni vanus on puudu')
    kirjuta(kaust, 'eluiga', dict(kuni=str(b), aastad=A, synnil={s: [I[s, a].get(0) for a in A] for s in 'knm'}, read=L), 6)


def synnikaal(kaust):
    """Rida: [aasta, [sünde kaalurühma järgi: alla 2,5 kg, siis iga pool kilo, viimane 5 kg ja rohkem], poiste keskmine, tüdrukute keskmine, sünde kokku]."""
    K = collections.defaultdict(dict)
    for (y, _, _, n), v in tabel('kaal', Ajalisus_elulisus=['Sünnid kokku'], Elukoht=['Kõik elukohad']):
        K[int(y)][n] = v or 0
    R = [['<500 g', '500-999 g', '1000-1499 g', '1500-1999 g', '2000-2499 g'], ['2500-2999 g'], ['3000-3499 g'], ['3500-3999 g'], ['4000-4499 g'], ['4500-4999 g'], ['5000-5499 g', '5500+ g']]
    L = [[y, [round(sum(k[n] for n in g)) for g in R], round(k['Poiste keskmine sünnikaal, grammi']), round(k['Tüdrukute keskmine sünnikaal, grammi']), round(k['Sündide arv'])] for y, k in sorted(K.items())]
    kirjuta(kaust, 'synnikaal', dict(kuni=str(L[-1][0]), read=L), 30)


POHJUSED = {'Kukkumine', 'Eluta mehhaanilise jõu toime', 'Elusolendi mehhaanilise jõu toime', 'Kokkupuude kuumuse ja tuliste esemetega', 'Juhuslik mürgistus', 'Kokkupuude mürgiste loomade ja taimedega', 'Suitsu, tule ja leekide toime', 'Elektrivoolu, kiirguse, temperatuuri ja rõhu toime'}


def vigastused(kaust):
    """Kodus saadud vigastused. Rida: [vanuserühm, kõik kokku, {põhjus: juhte}]. koik: vigastusi igal pool kokku."""
    H, aasta, koik = collections.defaultdict(dict), '', 0
    for (y, _, k, p, a), v in tabel('vigastused', Aasta='viimane', Elukoht=['Kõik elukohad'], Vigastuse_toimumise_koht=['Kõik kohad', 'Kodu']):
        p = re.sub(r'^\.\.| \([A-Z]\d.*', '', p); aasta = y
        if k == 'Kodu': H[a][p] = round(v or 0)
        elif a == 'Vanuserühmad kokku' and p.startswith('Vigastuste välispõhjused'): koik = round(v)
    L = [[a.replace('Vanuserühmad kokku', 'Kõik'), next(n for p, n in d.items() if p.startswith('Vigastuste välispõhjused')), {p: n for p, n in d.items() if p in POHJUSED}] for a, d in H.items() if a != 'Vanus teadmata']
    kirjuta(kaust, 'vigastused', dict(kuni=aasta, koik=koik, read=L), 10)


def soeluuring(kaust):
    """Sünniaastad, keda uuringule kutsutakse (terviseportaal), ja kui suur osa kutsututest käis. Rida: [uuring, aasta, [sünniaastad], [[maakond või Eesti, hõlmatus %]], hõlmatuse aasta, [riigi hõlmatus aastate kaupa]]."""
    L = []
    for k, leht in (('rind', 'rinnavahk'), ('kael', 'emakakaelavahk'), ('sool', 'soolevahk')):
        t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style).*?</\1>', ' ', kysi('https://www.terviseportaal.ee/haiguste-ennetus/soeluuringud/' + leht), flags=re.S)))
        m = re.search(r'(20\d\d)\. aastal[^.]{0,120}?sünniaasta\w*\s*((?:(?:19|20)\d\d(?:\s*,\s*|\s+ja\s+)?)+)', t)
        S = [int(x) for x in re.findall(r'\d{4}', m[2])] if m else []
        if len(S) < 5:
            raise RuntimeError(f'soeluuring: {leht} lehelt ei leidnud sünniaastaid')
        H, R = collections.defaultdict(dict), {}
        for q, v in tabel(k, **({'Sugu': lambda s: True} if k == 'sool' else {})):
            y, kus, n, s = (q + ['k'])[:4]
            if 'hõlmatus' in n and v is not None:
                H[{'Mehed ja naised': 'k', 'Mehed': 'm', 'Naised': 'n'}.get(s, s), kus][int(y)] = v
        b = max(H['k', 'Eesti']); A = sorted(H['k', 'Eesti'])
        L.append([k, int(m[1]), S, {s: [[kus, d[b]] for (g, kus), d in H.items() if g == s and b in d and 'teadmata' not in kus] for s in ('knm' if k == 'sool' else 'k')}, b, [A[0], [H['k', 'Eesti'].get(y) for y in range(A[0], b + 1)]]])
    if len({r[1] for r in L}) > 1:      # aasta alguses uuenevad kolm lehte eri päevadel: seni jääb alles eelmine terviklik nimekiri
        raise RuntimeError('soeluuring: kolme uuringu nimekirjad on eri aastatest')
    kirjuta(kaust, 'soeluuring', dict(kuni=str(L[0][1]), read=L), 3)


def ravimid(kaust):
    """Rida: [rühm, päevaannuseid 1000 inimese kohta päevas, [[toimeaine, annuseid]]]."""
    T, aasta = {}, ''
    with ThreadPoolExecutor(3) as P:
        for R in P.map(lambda k: tabel(f'06Ravimistatistika/01Ravimistatistika/ATC-{k}.px', Aasta='viimane'), 'ABCHJMNR'):
            for (n, y), v in R:
                k, nimi = n.split(': ', 1); T[k.strip()] = (nimi, v or 0); aasta = max(aasta, y)
    L = []
    for nimi, P in RAVIMID:
        A = sorted(((v, n) for k, (n, v) in T.items() if len(k) == 7 and k.startswith(P)), reverse=True)[:3]
        L.append([nimi, round(sum(T[p][1] for p in P), 1), [[n, v] for v, n in A]])
    kirjuta(kaust, 'ravimid', dict(kuni=aasta, read=sorted(L, key=lambda r: -r[1])), 12)


def puugid(kaust):
    """Puukborrelioosi ja puukentsefaliidi juhud. Rida: [haigus, [juhte Eestis aastate kaupa], [juhte 100 000 inimese kohta maakonniti, viimase kümne täis aasta keskmine]]."""
    U, V = collections.defaultdict(dict), {}
    for q, v in tabel('puuk', Sugu=['Mehed ja naised'], Näitaja=['Absoluutarv', 'Kordaja 100 000 elaniku kohta'], Maakond=[m + ' maakond' for m in MK] + ['Eesti kokku'], Nakkushaigus__RHK_10_=lambda t: 'orrelioo' in t or 'uukents' in t):
        y, h, _, n, m = q; U['b' if 'orrelioo' in h else 'e', n[0], m][int(y)] = v
    a = 2000; b = max(y for y, v in U['b', 'A', 'Eesti kokku'].items() if v is not None)
    # maakondade arvud lõpevad varem kui riigi omad
    c = max(y for y in range(a, b + 1) if all(U[h, 'K', m + ' maakond'].get(y) is not None for h in 'be' for m in MK))
    L = [[h, [round(U[h, 'A', 'Eesti kokku'].get(y) or 0) for y in range(a, b + 1)], [round(sum(U[h, 'K', m + ' maakond'][y] for y in range(c - 9, c + 1)) / 10, 1) for m in MK]] for h in 'be']
    kirjuta(kaust, 'puugid', dict(kuni=str(b), algus=a, maakonnad=MK, keskmine=[c - 9, c], read=L), 2)


def lest(lon, lat):
    """WGS84 -> L-EST97 (sama valem mis uuenda.py-s ja lehel kaart.js)."""
    a, f = 6378137, 1 / 298.257222101
    e, R = math.sqrt(2 * f - f * f), math.pi / 180
    m = lambda p: math.cos(p) / math.sqrt(1 - (e * math.sin(p)) ** 2)
    t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p))) ** (e / 2)
    p1, p2, p0 = 58 * R, (59 + 1 / 3) * R, 57.51755393055556 * R
    n = math.log(m(p1) / m(p2)) / math.log(t(p1) / t(p2)); F = m(p1) / (n * t(p1) ** n)
    r0, r, o = a * F * t(p0) ** n, a * F * t(lat * R) ** n, n * (lon - 24) * R
    return round(500000 + r * math.sin(o)), round(6375000 + r0 - r * math.cos(o))


def apteegid(kaust):
    """Üldapteegid Ravimiameti registrist (uueneb iga kuu alguses); haigla- ja loomaapteeke siin ei ole. Rida: [nimi, x, y, asula, 1 = haruapteek]."""
    d = json.loads(kysi('https://apteegid.ravimiamet.ee/data/apteegid.json')); p, k, a = d['properties']['datasetversion'].split('.'); L = []
    for f in d['features']:
        q = f['properties']
        if q['Tegevusala täpsustus'] != 'Üldapteek' or not f['geometry']:
            continue
        # „Harju maakond, Kiili vald, Kiili alev, Vaela tee 4“ -> „Kiili alev“; Tallinna järel on aadressis linnaosa
        A = [x.strip() for x in q['Aadress'].split(',')]
        koht = 'Tallinn' if 'Tallinn' in A else next((x for x in A[2:] if re.search(r' (linn|alev|alevik|küla)$', x)), A[1])
        nimi = re.sub(r'(\s+24h)?\s+HA\s*\d+$', '', q['Apteegi nimetus'].strip())
        L.append([nimi, *lest(*f['geometry']['coordinates']), koht, int(q['Põhiapteek/haruapteek'] == 'Haruapteek')])
    kirjuta(kaust, 'apteegid', dict(kuni=f'{a}-{k}-{p}', read=sorted(L)), 400)


def kysitlus(nimi, vastused):
    """Täiskasvanute tervisekäitumise uuring (16–64-aastased, iga kahe aasta järel, kaalutud osakaalud): {rühm: [[aasta, % iga vastuse kohta]]}. Rühm on sugu või vanus."""
    H = collections.defaultdict(lambda: collections.defaultdict(dict))
    for (_, a, s, sugu, v), x in tabel(nimi, Andmete_liik=['Kaalutud']):
        if v.startswith('Vanuserühmad kokku') or sugu == 'Mehed ja naised':
            H[sugu if v.startswith('Vanuserühmad kokku') else v][int(a)][s] = x
    L = [[k, [[a, *[d.get(s) for s in vastused]] for a, d in sorted(v.items())]] for k, v in H.items()]
    if any(x is None for _, v in L for r in v for x in r):
        raise RuntimeError(f'{nimi}: mõni vastus on puudu')
    return L


def helkur(kaust):
    """Rida: [rühm, [[aasta, % peaaegu alati, % mõnikord, % mitte kunagi, % ei liigu pimedal ajal väljas]]]."""
    L = kysitlus('helkur', ('Üldiselt alati', 'Vahetevahel', 'Mitte kunagi', 'Ei liigu pimedal ajal väljas'))
    kirjuta(kaust, 'helkur', dict(kuni=str(L[0][1][-1][0]), read=L), 8)


def suits(kaust):
    """Rida: [rühm, [[aasta, % iga päev, % mõnikord, % lõpetanud, % ei suitseta]]]."""
    L = [r for r in kysitlus('suits', ('Igapäevasuitsetaja', 'Juhusuitsetaja', 'Endine suitsetaja', 'Mittesuitsetaja')) if not r[0][0].isdigit()]
    kirjuta(kaust, 'suits', dict(kuni=str(L[0][1][-1][0]), read=L), 3)


def uni(kaust):
    """Kooliõpilaste uni koolipäeval. Rida: [õppeaasta, k (kõik), m (poisid) või n (tüdrukud), vanus, % alla soovitatava, % soovitatav, % üle soovitatava]."""
    U, SUGU = collections.defaultdict(dict), {'Poisid ja tüdrukud': 'k', 'Poisid': 'm', 'Tüdrukud': 'n'}
    for (a, p, s, v), x in tabel('uni'):
        if v.isdigit(): U[a, SUGU[s], int(v)][p] = x
    L = [[*k, *[d[p] for p in ('Alla soovitatava', 'Soovitatav', 'Üle soovitatava')]] for k, d in sorted(U.items())]
    kirjuta(kaust, 'uni', dict(kuni=L[-1][0], read=L), 27)


# Operatsioonide rühmad tabeli nimega ja iga rühma üks tuntud operatsioon; lehel on nimed lihtsamad
OPID = [('Silmaoperatsioonid', 'Katarakt'), ('Seedetrakti ja põrna operatsioonid', 'Herniotoomia'), ('Luu- ja lihaskoe operatsioonid', 'Endoproteesimine'), ('Naha ja nahaaluskoe operatsioonid', None), ('Naissuguorganite operatsioonid', 'Emakas'), ('Sünnitusabi operatsioonid', 'Keisrilõige'),
        ('Hammaste, lõualuude, suu ja neelu operatsioonid', 'Adeno-, tonsillektoomia'), ('Südame ja suurte torakaalveresoonte operatsioonid', 'Koronaararterid'), ('Urotrakti, meessuguorganite ja retroperitoneaalruumi operatsioonid', None), ('Kõrva-nina-kõrioperatsioonid', 'Nina'),
        ('Närvisüsteemi operatsioonid', 'Pea- ja seljaaju'), ('Perifeersete veresoonte ja lümfisüsteemi operatsioonid', 'Varikektoomia ja teised veenide operatsioonid')]


def opid(kaust):
    """Operatsioonil käimisi (haigusjuhte; varasem võrdlusaasta 2005, sest enne seda ei olnud päevaravi väljaspool haiglat arvus). Rida: [rühm, viimasel aastal, 2005. aastal, tuntud operatsioon või null, viimasel aastal, 2005. aastal]. kokku: kõik opereeritud [viimasel aastal, 2005. aastal]."""
    U, b = collections.defaultdict(dict), ''
    for valik in ('viimane', ['2005']):
        for q, v in tabel('opid', Aasta=valik, Vanuserühm=['Vanuserühmad kokku'], Sugu=['Mehed ja naised'], Teenuse_osutamise_viis=['Teenuse osutamise viis kokku']):
            if 'Opereeritud' in q:
                a, n = q[0], q[-1]; U[n][a] = round(v or 0); b = max(a, b)
    L = [[n, U[n][b], U[n]['2005'], o, *([U['..' + o][b], U['..' + o]['2005']] if o else [None, None])] for n, o in OPID]
    kokku = U['Operatsioonid kokku']
    kirjuta(kaust, 'opid', dict(kuni=b, kokku=[kokku[b], kokku['2005']], abort=[U['....Abordioperatsioon'][x] for x in (b, '2005')], read=sorted(L, key=lambda r: -r[1])), 12)


def arstid(kaust):
    """Tervishoiutöötajate vanus. Rida: [amet, töötajaid kokku, keskmine vanus, [töötajaid vanuserühmades]]; vanused: rühmade nimed."""
    M, K, b = collections.defaultdict(dict), {}, ''; AMET = ('Arstid', '..Perearst', 'Hambaarstid', 'Õed', 'Ämmaemandad', 'Hooldajad')
    for (a, _, n, v), x in tabel('arstid', Aasta='viimane', Sugu=['Mehed ja naised'], Amet=lambda t: t in AMET):
        M[n][v] = round(x or 0); b = a
    for q, x in tabel('arstiiga', Aasta=[b], Sugu=['Mehed ja naised']):
        K.update({n: x for n in q if n in AMET})
    V = [v for v in M['Arstid'] if v != 'Vanuserühmad kokku']
    L = [[n.strip('.'), M[n]['Vanuserühmad kokku'], K[n], [M[n][v] for v in V]] for n in AMET]
    if any(sum(r[3]) != r[1] for r in L):
        raise RuntimeError('arstid: vanuserühmad ei anna kokku koguarvu')
    kirjuta(kaust, 'arstid', dict(kuni=b, vanused=V, read=L), 6)


NAKKUS = [('Punetised', 'Punetised ('), ('Mumps', 'Mumps ('), ('Läkaköha', 'Läkaköha ('), ('B-viirushepatiit', '..äge B-viirushepatiit ('), ('Sarlakid', 'Sarlakid ('), ('Tuulerõuged', 'Tuulerõuged (')]


def nakkus(kaust):
    """Registreeritud juhte aastas. Rida: [haigus, [juhte aastate kaupa]]; algus: esimene aasta."""
    N = collections.defaultdict(dict)
    for q, v in tabel('puuk', Sugu=['Mehed ja naised'], Näitaja=['Absoluutarv'], Maakond=['Eesti kokku'], Nakkushaigus__RHK_10_=lambda t: t.startswith(tuple(p for _, p in NAKKUS))):
        N[next(n for n, p in NAKKUS if q[1].startswith(p))][int(q[0])] = v
    a, b = 2000, max(y for y, v in N['Tuulerõuged'].items() if v is not None)
    kirjuta(kaust, 'nakkus', dict(kuni=str(b), algus=a, read=[[n, [round(N[n].get(y) or 0) for y in range(a, b + 1)]] for n, _ in NAKKUS]), 6)


def emad(kaust):
    """Rida: [aasta, [sünnitajaid vanuserühmades 10–14 … 45–49], keskmine vanus, esimese lapse saajate keskmine, järgmise lapse saajate keskmine, sünnitajaid kokku]."""
    E = collections.defaultdict(dict); V = ['10-14', '15-17', '18-19', '20-24', '25-29', '30-34', '35-39', '40-44', '45-49']
    for (a, _, v), x in tabel('emad', Elukoht=['Kõik elukohad']):
        E[int(a)][v] = x
    for d in E.values():      # 50-aastaseid ja vanemaid on aastas kuni viis, loeme nad viimasesse rühma
        d['45-49'] = (d['45-49'] or 0) + (d.get('50+') or 0)
    L = [[a, [round(d[v] or 0) for v in V], d['Keskmine vanus'], d['Esmassünnitajate keskmine vanus'], d['Korduvsünnitajate keskmine vanus'], round(d['Sünnitajad kokku'])] for a, d in sorted(E.items())]
    kirjuta(kaust, 'emad', dict(kuni=str(L[-1][0]), read=L), 34)


def statistika(kaust):
    vead = []
    for f in (emo, synnitus, eluiga, synnikaal, vigastused, soeluuring, ravimid, puugid, apteegid, helkur, suits, uni, opid, arstid, nakkus, emad):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


JAAMAD = [(7, 'Tallinn, Õismäe'), (5, 'Tallinn, Liivalaia'), (8, 'Tartu'), (4, 'Narva'), (1, 'Kohtla-Järve'), (3, 'Lahemaa'), (9, 'Vilsandi'), (10, 'Saarejärve')]      # Pärnu jaam eriti peeneid osakesi ei mõõda


def ohk(kaust):
    """Eriti peened osakesed (PM2,5) õhus, tunni keskmine, µg/m³: Keskkonnaagentuuri õhuseire jaamad. Rida: [jaam, [viimased 24 tundi; null = mõõtmist ei ole]]; kuni: viimase tunni aeg Eesti aja järgi."""
    p = lambda d: d.strftime('%d.%m.%Y')
    def yks(j):
        try:
            return {r['measured'][:16]: max(0, round(float(r['value']), 1)) for r in json.loads(kysi(f'https://www.ohuseire.ee/api/monitoring/et?stations={j}&type=INDICATOR&indicators=23&range={p(TANA - datetime.timedelta(days=2))},{p(TANA + datetime.timedelta(days=1))}', katseid=2)) if r['indicator'] == 23 and r['value'] not in (None, '')}
        except Exception as e:
            print('ohk:', j, type(e).__name__); return {}
    with ThreadPoolExecutor(4) as P:
        V = list(P.map(yks, [j for j, _ in JAAMAD]))
    if sum(map(bool, V)) < 4:
        raise RuntimeError(f'ohk: andmeid sai ainult {sum(map(bool, V))} jaamast')
    # jaamad ei jõua kohale korraga: aluseks on kõige uuem tund, mille kohta on arv vähemalt pooltel
    b = max(t for v in V for t in v if sum(t in w for w in V) * 2 >= sum(map(bool, V))); T0 = datetime.datetime.fromisoformat(b); T = [(T0 - datetime.timedelta(hours=23 - i)).isoformat(' ', 'minutes') for i in range(24)]
    kirjuta(kaust, 'ohk', dict(kuni=b.replace(' ', 'T'), read=[[n, [v.get(t) for t in T]] for (_, n), v in zip(JAAMAD, V) if sum(t in v for t in T) >= 6]), 4)


LINNAD = [('Tallinn', 59.43, 24.75), ('Tartu', 58.38, 26.72), ('Pärnu', 58.39, 24.5), ('Kuressaare', 58.25, 22.49), ('Jõhvi', 59.36, 27.41)]


def tolm(kaust):
    """Õietolmu ööpäeva keskmine, tera kuupmeetris: Euroopa õhumudeli (Copernicus) arvutus Open-Meteo vahendusel. Rida: [koht, [lepp], [kask], [kõrrelised], [puju]]; algus: esimene päev. Kuni jaanuari lõpuni on failis eelmine hooaeg."""
    a = TANA.year - (TANA.month < 2); algus, lopp = datetime.date(a, 1, 15), min(datetime.date(a, 10, 31), TANA + datetime.timedelta(days=2))
    d = json.loads(kysi('https://air-quality-api.open-meteo.com/v1/air-quality?' + urllib.parse.urlencode(dict(latitude=','.join(str(l[1]) for l in LINNAD), longitude=','.join(str(l[2]) for l in LINNAD), hourly='alder_pollen,birch_pollen,grass_pollen,mugwort_pollen', timezone='Europe/Tallinn', start_date=algus, end_date=lopp)), aeg=90)); L = []
    for (n, _, _), x in zip(LINNAD, d):
        h = x['hourly']; L.append([n, *[[round(sum(v or 0 for v in h[k][i:i + 24]) / 24, 1) for i in range(0, len(h[k]), 24)] for k in ('alder_pollen', 'birch_pollen', 'grass_pollen', 'mugwort_pollen')]])
    if len(d) != len(LINNAD) or len(L[0][1]) != (lopp - algus).days + 1:
        raise RuntimeError('tolm: päevi on vähem kui küsitud')
    kirjuta(kaust, 'tolm', dict(kuni=min(lopp, TANA).isoformat(), algus=algus.isoformat(), read=L), 5)


def veri(kaust):
    """Põhja-Eesti Regionaalhaigla Verekeskuse varu nende avalehelt. Rida: [veregrupp, tase 0 (tilk täis) kuni 11 (tühi), 1 = nemad ise märkisid, et varu on väike].
    ajalugu: {päev: [tasemed]} viimase 60 päeva kohta. soidud: avalikud vereloovutused [päev, kell, koht]."""
    s = kysi('https://verekeskus.ee/', aeg=30)
    L = {}
    for klass, g in re.findall(r'blood-resource-list__item ([^"]*)"><span>([^<]*)', s):
        t = re.search(r'status-(\d+)', klass)
        if t: L.setdefault(html.unescape(g).strip(), [int(t[1]), int('status-alert' in klass)])
    m = re.search(r'seisuga\s+(\d\d?)\.(\d\d?)\.(\d{4})\s+(\d\d?):(\d\d)', s)
    G = ['0-', '0+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
    if sorted(L) != sorted(G) or not m or any(t > 11 for t, _ in L.values()):
        raise RuntimeError('Verekeskuse lehel ei ole kõiki veregruppe või aega')
    p, k, a, h, mi = map(int, m.groups()); kuni = datetime.datetime(a, k, p, h, mi)
    tee = os.path.join(kaust, 'veri.json')
    try: vana = json.load(open(tee, encoding='utf-8'))
    except (OSError, ValueError): vana = {}
    ajalugu = {**vana.get('ajalugu', {}), kuni.date().isoformat(): [L[g][0] for g in G]}
    piir = (kuni.date() - datetime.timedelta(days=60)).isoformat()
    soidud = vana.get('soidud', [])
    try:
        t, S = kysi('https://verekeskus.ee/doonorile/valjasoitude-graafik/', aeg=30), []
        for r in re.findall(r'<tr[^>]*>(.*?)</tr>', t, re.S):
            c = [re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]*>', ' ', x))).strip() for x in re.findall(r'<td[^>]*>(.*?)</td>', r, re.S)]
            d = len(c) > 2 and re.fullmatch(r'(\d\d?)\.(\d\d?)\.(\d{4})', c[0])
            if d and re.search(r'\d', c[1]) and 'asutusesis' not in ' '.join(c[3:]).lower():
                S.append([f'{d[3]}-{int(d[2]):02}-{int(d[1]):02}', re.sub(r'\s*[-–]\s*', '–', c[1]), c[2].replace('  ', ' ').replace('Paide-Muusika-ja ', 'Paide Muusika- ja ')])
        if S: soidud = S
    except Exception as e:
        print('veri: väljasõite ei saanud', type(e).__name__)
    soidud = [r for r in soidud if r[0] >= TANA.isoformat()][:12]
    kirjuta(kaust, 'veri', dict(kuni=kuni.isoformat(timespec='minutes'), ajalugu={d: v for d, v in sorted(ajalugu.items()) if d > piir}, soidud=soidud, read=[[g, *L[g]] for g in G]), 8)


GRIPP = 'https://odata-avaandmed.tehik.ee/odata/flu/opendata_flu_vaccination_location_agegroup?'
RYHM = {'Kuni 9': (0, 9), '10–19': (10, 19), '20–39': (20, 39), '40–64': (40, 64), '65+': (65, 200)}


def gripp(kaust):
    """Gripi vastu vaktsineeritud vanuse ja elukoha järgi (Tervise ja Heaolu Infosüsteemide Keskus). Rida: [maakond või Eesti, {vanus: [vaktsineerituid, elanikke]}]. mullu: Eesti samal päeval aasta varem."""
    kys = lambda **k: json.loads(kysi(GRIPP + urllib.parse.urlencode({'$' + a: b for a, b in k.items()}, quote_via=urllib.parse.quote), aeg=75, katseid=2))['value']
    tase = lambda t: f"LocationLevel eq '{t}' and AgeGroupFilter eq 'AgeGroup1'"
    piir = (TANA - datetime.timedelta(days=330)).isoformat()
    uus = kys(filter=f"{tase('Country')} and StatisticsDate gt {piir}", orderby='StatisticsDate desc', top=1)[0]
    p, hooaeg = uus['StatisticsDate'][:10], uus['VaccinationSeason']
    def viimased(R, v):      # arve parandatakse tagantjärele: iga vanuse ja koha kohta loeb kõige hilisem rida
        D = {}
        for r in R:
            k = (r[v] if v else 'Eesti', r['AgeGroup'].strip())
            if k not in D or r['ModifiedAt'] > D[k]['ModifiedAt']: D[k] = r
        return D
    def kokku(D):
        K = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0]))
        for (kus, a), r in D.items():
            if not kus: continue
            n = int(re.match(r'-?\d+', a)[0])
            for g in ['Kõik'] + [g for g, (x, y) in RYHM.items() if x <= n <= y]:
                K[kus][g][0] += r['TotalCount']; K[kus][g][1] += r['LocationPopulation']
        return K
    aasta_enne = (datetime.date.fromisoformat(p) - datetime.timedelta(days=364)).isoformat()
    with ThreadPoolExecutor(3) as P:
        riik, mk, enne = P.map(lambda q: kys(**q), [dict(filter=f"{tase('Country')} and StatisticsDate eq {p}", top=1000), dict(filter=f"{tase('County')} and StatisticsDate eq {p}", top=3000), dict(filter=f"{tase('Country')} and StatisticsDate eq {aasta_enne}", top=3000)])
    K = {**kokku(viimased(riik, None)), **kokku(viimased(mk, 'PatientCounty'))}
    if len(K) != 16 or any(len(v) != 6 or not all(b > 0 for _, b in v.values()) for v in K.values()):
        raise RuntimeError(f'gripp: kohti {len(K)}, mõni vanus või elanike arv on puudu')
    M = kokku(viimased(enne, None)).get('Eesti') if enne else None
    kirjuta(kaust, 'gripp', dict(kuni=p, hooaeg=hooaeg, mullu=M and [aasta_enne, M], read=[[k.replace(' maakond', ''), v] for k, v in K.items()]), 16)


def maakonnad():
    """Maakondade piirid omavalitsuste piiridest (yhis/maakonnad.json); käsitsi, vajab shapely teeki. Samad nihked ja ühik (100 m) mis rahvastik/piirid.json-is. kesk: kuhu läheb maakonna arv."""
    from shapely.geometry import Polygon
    from shapely.ops import unary_union
    AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
    P = json.load(open(os.path.join(AVA, 'rahvastik/piirid.json'), encoding='utf-8')); O = [[] for _ in MK]
    def lahti(q):
        x = y = 0; R = []
        for i in range(0, len(q), 2): x += q[i]; y += q[i + 1]; R.append((x, y))
        return R
    for n, K in P['k'].items(): O[P['mk'][n]] += [Polygon(lahti(q)).buffer(0) for q in K]
    k, kesk = [], []
    for L in O:
        g = unary_union([p.buffer(1.5, join_style=2) for p in L]).buffer(-1.5, join_style=2).simplify(1.2); osad = sorted(getattr(g, 'geoms', [g]), key=lambda p: -p.area); R = []
        for p in osad:
            if p.area < 60: continue
            v = [(round(x), round(y)) for x, y in p.exterior.coords][:-1]; R.append([c for i, (x, y) in enumerate(v) for c in ((x, y) if not i else (x - v[i - 1][0], y - v[i - 1][1]))])
        c = osad[0].representative_point() if not osad[0].contains(osad[0].centroid) else osad[0].centroid
        k.append(R); kesk.append([round(c.x), round(c.y)])
    kesk[0] = [2000, 2010]      # Harju: Tallinna nimi jääb arvu alt vabaks
    s = json.dumps(dict(mk=MK, kesk=kesk, k=k), ensure_ascii=False, separators=(',', ':')); open(os.path.join(AVA, 'yhis/maakonnad.json'), 'w', encoding='utf-8').write(s + '\n'); print('maakonnad', len(s) // 1024, 'KB', kesk)


def asulad():
    """Kõigi asulate asukohad ilma nimedeta (emo/asulad.json): kust joon läheb lähima EMO-ni. Ühik 100 m, iga punkt on nihe eelmisest."""
    AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
    P = sorted({(round(r[4] / 100), round(r[5] / 100) - 63700) for r in json.load(open(os.path.join(AVA, 'kula/kylad.json'), encoding='utf-8'))['read']}); R, x0, y0 = [], 0, 0
    for x, y in P: R += [x - x0, y - y0]; x0, y0 = x, y
    open(os.path.join(AVA, 'emo/asulad.json'), 'w', encoding='utf-8').write(json.dumps(R, separators=(',', ':')) + '\n'); print('asulad', len(P))


if __name__ == '__main__':
    import sys
    kaust, *osad = sys.argv[1:]
    for o in osad or ['statistika', 'veri', 'gripp', 'ohk', 'tolm']:
        t = time.time(); globals()[o](kaust); print(f'  {o} {time.time() - t:.0f} s')
