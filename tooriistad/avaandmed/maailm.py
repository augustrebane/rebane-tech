"""Teema „Eesti ja maailm" andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Eurostat (taaskasutus lubatud, allikas nimetada), Statistikaamet (CC BY-SA 4.0), Maailmapank (CC BY 4.0), Natural Earth (avalik omand), NCD-RisC (keskmised pikkused).
Riigid on failides ISO 3166 koodiga, Eurostati EL ja UK on siin GR ja GB; nimed on failis eestiavaandmed/yhis/riigid.js.
Kui allikas ei vasta või tulemus on imelik, tuleb viga ja vana fail jääb alles.
"""
import csv, io, json, math, os, re, subprocess, sys, time, urllib.parse, zipfile

from raha import lae, leht_xlsx, tabel
from tervishoid import TANA, kirjuta, kysi

SIIN = os.path.dirname(os.path.abspath(__file__)); AVA = os.path.join(SIIN, '../../eestiavaandmed')
ES = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'; COMEXT = 'https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data/'
KOOD = {'EL': 'GR', 'UK': 'GB'}
EL27 = 'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK'.split()


def eurostat(nimi, alus=ES, marge=False, **q):
    """Eurostati tabel: [({mõõde: kood}, väärtus)], ainult olemasolevad arvud; `marge` lisab kolmandaks Eurostati märke (p esialgne, u vähem kindel). Riigikoodid on juba ISO järgi."""
    time.sleep(.5); d = json.loads(kysi(alus + nimi + '?' + urllib.parse.urlencode({'format': 'JSON', 'lang': 'EN', **q}, doseq=True), aeg=90))
    K = [(i, n, {v: k for k, v in d['dimension'][i]['category']['index'].items()}) for i, n in zip(d['id'], d['size'])]; o = []; S = d.get('status') or {}
    for j, v in d['value'].items():
        m = S.get(j, ''); j = int(j); r = {}
        for i, n, k in reversed(K):
            r[i] = k[j % n]; j //= n
        for i in ('geo', 'partner'):
            if i in r: r[i] = KOOD.get(r[i], r[i])
        if v is not None: o.append((r, v, m) if marge else (r, v))
    if not o:
        raise RuntimeError(f'{nimi}: ühtegi arvu ei tulnud')
    return o


def nimed():
    """{nimi: kood} meie enda riikide nimekirjast."""
    s = open(os.path.join(AVA, 'yhis/riigid.js'), encoding='utf-8').read(); return {n: k for k, n in re.findall(r"\b([A-Z]{2}): '([^']+)'", s[:s.index('};')])}


# --- Eesti suurus ---
VORDLUS = 'LU CY SI BE CH NL DK SK LV LT IE CZ AT HU IS GR GB IT PL DE FI SE TR EE'.split(); PANK = {'JPN': 'JP', 'UKR': 'UA', 'EGY': 'EG', 'MEX': 'MX', 'AUS': 'AU', 'BRA': 'BR', 'USA': 'US', 'RUS': 'RU'}


def eestisuurus(kaust):
    """Pindala koos siseveega, km²: Eurostat `reg_area3` 2026 (Suurbritannia 2023), Maailmapank `AG.SRF.TOTL.K2` 2024. Venemaa arv on 2019. aastast, sest hiljem on Krimm Maailmapangal nii Venemaa kui ka Ukraina arvu sees.
    Kujud failis eestisuurus/kujud.json on Natural Earthi kaardist 1:10 mln pindalavõrdses projektsioonis: kood: [km ühe ühiku kohta, laius km, kõrgus km, kujud]. Ei uuene ise."""
    A = {}
    for q, v in eurostat('reg_area3', landuse='TOTAL', geo=[{'GR': 'EL', 'GB': 'UK'}.get(k, k) for k in VORDLUS]):
        if q['time'] == ('2023' if q['geo'] == 'GB' else '2026'): A[q['geo']] = round(v)
    for r in json.loads(kysi(f'https://api.worldbank.org/v2/country/{";".join(PANK)}/indicator/AG.SRF.TOTL.K2?format=json&per_page=400&date=2019:2024'))[1]:
        if r['value'] and r['date'] == ('2019' if r['countryiso3code'] == 'RUS' else '2024'): A[PANK[r['countryiso3code']]] = round(r['value'])
    K = json.load(open(os.path.join(AVA, 'eestisuurus/kujud.json'), encoding='utf-8'))
    if set(A) != set(K) or not 45000 < A['EE'] < 45700:
        raise RuntimeError(f'eestisuurus: riigid ei klapi kujudega: {set(A) ^ set(K)}')
    kirjuta(kaust, 'eestisuurus', dict(kuni='2026', read=sorted(([k, v] for k, v in A.items()), key=lambda r: r[1])), 31)


# --- Otse edasi ---
NE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'; RAADIUS = 6371.0072
ALGUS = {'Tallinn': (24.745, 59.437), 'Tartu': (26.722, 58.380), 'Narva': (28.17, 59.377), 'Pärnu': (24.497, 58.385), 'Kuressaare': (22.485, 58.253), 'Võru': (26.995, 57.846)}
KUULUB = {'SOL': 'SO', 'CYN': 'CY', 'CNM': 'CY', 'ESB': 'CY', 'WSB': 'CY', 'KOS': 'XK'}      # vaidlusalused alad ja baasid selle riigi juures, kelle osaks neid üldiselt peetakse


def otse(kaust):
    """Mis riigid jäävad teele, kui minna Eestist mööda laiuskraadi itta või läände või mööda pikkuskraadi põhja või lõunasse ümber maakera. Meie arvutus Natural Earthi kaardist 1:10 mln (Venemaa ja Ukraina sama kaardi Ukraina vaatest), kera raadius 6371 km.
    Lõik on [riik, algus km, lõpp km]; sama riigi lõigud, mille vahe on alla 120 km ja vahel teist riiki ei ole, on üks. Maakera kujud on failis otse/maailm.json (kümnendikkraadid). Narva alguspunkt on 1,4 km kesklinnast lääne pool, sest lihtsustatud piir jätab kesklinna Venemaale. Ei uuene ise."""
    G = {}
    for fail, oma in (('ne_10m_admin_0_countries', False), ('ne_10m_admin_0_countries_ukr', True)):
        for f in json.loads(lae(NE + fail + '.geojson'))['features']:
            p = f['properties']; a = p['ADM0_A3']; k = {'RUS': 'RU', 'UKR': 'UA'}.get(a)
            if bool(k) != oma: continue
            k = k or KUULUB.get(a) or p['ISO_A2_EH']
            if k == '-99' or a in ('KAS', 'IOA', 'ATC'): continue
            g = f['geometry']; G.setdefault(k, []).extend([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'])
    def lookab(t, telg):
        """Lõigud, kus joon (telg 1: laiuskraad t, telg 0: pikkuskraad t) on riigi maal: {riik: [(algus, lõpp)]} kraadides."""
        o = {}; m = 1 - telg
        for k, P in G.items():
            L = []
            for poly in P:
                X = sorted(a[m] + (t - a[telg]) * (b[m] - a[m]) / (b[telg] - a[telg]) for r in poly for a, b in zip(r, r[1:]) if (a[telg] > t) != (b[telg] > t)); L += zip(X[::2], X[1::2])
            for a, b in sorted(L):
                if o.get(k) and a <= o[k][-1][1] + 1e-7: o[k][-1][1] = max(b, o[k][-1][1])
                else: o.setdefault(k, []).append([a, b])
        return o
    def koosta(o):
        o.sort(key=lambda q: (q[1], q[2])); v = []
        for k, a, b in o:
            if v and v[-1][0] == k and a - v[-1][2] < 120 and not any(x[0] != k and x[1] >= v[-1][2] - 1 and x[2] <= a + 1 for x in o): v[-1][2] = max(v[-1][2], b)
            else: v.append([k, a, b])
        return [[k, round(a), round(b)] for k, a, b in v]
    m = 2 * math.pi * RAADIUS; O = {}
    for n, (x, y) in ALGUS.items():
        r = m * math.cos(math.radians(y)); D = []
        for k, L in lookab(y, 1).items():
            for a, b in L:      # algkohast itta: enne algkohta olevad lõigud tulevad pärast ringi
                for p, q, d in ((max(a, x), b, -x), (a, min(b, x), 360 - x)):
                    if q > p: D.append([k, (p + d) / 360 * r, (q + d) / 360 * r])
        U = []; vastas = x - 180
        for t, tee in ((x, 0), (vastas, 1)):
            for k, L in lookab(t, 0).items():
                for a, b in L:
                    if tee: U.append([k, (180 - y - b) / 360 * m, (180 - y - a) / 360 * m])      # üle põhjapooluse teiselt poolt alla
                    else:
                        if b > y: U.append([k, (max(a, y) - y) / 360 * m, (b - y) / 360 * m])
                        if a < y: U.append([k, (360 + a - y) / 360 * m, (360 + min(b, y) - y) / 360 * m])
        I, P = koosta(D), koosta(U); O[n] = dict(x=x, y=y, r=round(r), I=I, L=koosta([[k, r - b, r - a] for k, a, b in D]), P=P, S=koosta([[k, m - b, m - a] for k, a, b in U]))
        for d in 'ILPS':
            L, p = O[n][d], m if d in 'PS' else r
            if L[0][0] != 'EE' or L[0][1] or L[-1][0] != 'EE' or abs(L[-1][2] - p) > 1:
                raise RuntimeError(f'otse: {n} {d} ei alga või ei lõpe Eestis')
    kirjuta(kaust, 'otse', dict(kuni=str(TANA.year), poolustega=round(m), read=[[n, d] for n, d in O.items()]), 6)


# --- Kodanikud mujal ---
KODANIKUD = 'https://globalestonian.com/sites/default/files/EestiKodanikud_V%C3%A4lisriikides_2017_2022-1.xlsx'
TEISITI = {'Kongo DV': 'CD', 'Timor-Leste (Ida-Timor)': 'TL', 'Antarktis': 'AQ', 'Briti Neitsisaared (Gbr)': 'VG', 'Brunei Darussalam': 'BN', 'Colombia (Kolumbia)': 'CO', 'Kaimanisaared (Gbr)': 'KY', 'Kenya': 'KE', 'Makedoonia': 'MK', 'Mani saar (Gbr)': 'IM', 'Palestiina': 'PS', 'Püha Tool (Vatikan)': 'VA', 'Réunion (Fra)': 'RE', 'Svaasimaa': 'SZ', 'Svalbard ja Jan Mayen (Nor)': 'SJ', 'Turks ja Caicos (Gbr)': 'TC', 'Usa Neitsisaared (Usa)': 'VI', 'Uus-Kaledoonia (Fra)': 'NC', 'Wallis ja Futuna (Fra)': 'WF', 'Ühendriikide Hajasaared (Usa)': 'UM', 'Jersey (Gbr)': 'JE', 'Bermuda (Gbr)': 'BM', 'Gibraltar (Gbr)': 'GI', 'Hongkong (Chn)': 'HK', 'Macau (Aomen) (Chn)': 'MO', 'Taiwan (Chn)': 'TW', 'Korea Vabariik': 'KR', 'Myanmar': 'MM', 'Määramata': '?', 'Cooki saared': 'CK', 'Falklandi (Malviini) saared (Gbr)': 'FK', 'Guernsey (Gbr)': 'GG'}


def kodanikud(kaust):
    """Eesti kodanikud, kelle elukoht on rahvastikuregistri järgi välisriigis, iga aasta 1. jaanuaril 2017–2022: Statistikaameti tabel Integratsiooni Sihtasutuse lehel. Rida: [aasta, kokku, {riik: inimesi}]; alla viie inimese on failis 1, lehel „alla 5". Ei uuene ise."""
    z = zipfile.ZipFile(io.BytesIO(lae(KODANIKUD))); K = nimed(); read = []
    for leht in re.findall(r'<sheet name="([^"]+)"', z.read('xl/workbook.xml').decode()):
        E = {}; kokku = 0
        for r in leht_xlsx(z, leht):
            n, v = str(r.get('A', '')).strip(), r.get('B')
            if not n or n == 'Riik' or v is None: continue
            if n == 'KOKKU': kokku = int(float(v)); continue
            k = TEISITI.get(n) or K.get(n)
            if not k: raise RuntimeError(f'kodanikud: tundmatu riik {n}')
            E[k] = E.get(k, 0) + int(float(v))
        if sum(E.values()) != kokku or kokku < 90000: raise RuntimeError(f'kodanikud: {leht} summa ei klapi')
        read.append([int(leht[-4:]), kokku, {k: v if v > 4 else 1 for k, v in sorted(E.items(), key=lambda q: -q[1]) if k != '?'}])
    kirjuta(kaust, 'kodanikud', dict(kuni='2022-01-01', read=sorted(read, key=lambda r: r[0])), 6)


# --- Turistid ---
TULIJAD = {'Soome': 'FI', 'Läti': 'LV', 'Saksamaa': 'DE', 'Leedu': 'LT', 'Suurbritannia': 'GB', 'Ameerika Ühendriigid': 'US', 'Rootsi': 'SE', 'Poola': 'PL', 'Venemaa': 'RU'}; KUUD = 'jaanuar veebruar märts aprill mai juuni juuli august september oktoober november detsember'.split()


def turistid(kaust):
    """Majutuskohtades ööbinud välismaalased kuude ja elukohariigi järgi, tabel TU131. Rida: [aasta, {riik: 12 kuud}]; `*` on kõik välismaalased, tulemata kuu on null."""
    D = {}
    for q, v in tabel('TU131', Näitaja=['Majutatute arv'], Maakond=['Eesti'], Elukohariik=['Välisriigid', *TULIJAD]):
        y, k = q['Vaatlusperiood'].split(); D.setdefault(int(y), {}).setdefault(TULIJAD.get(q['Elukohariik'], '*'), [None] * 12)[KUUD.index(k)] = None if v is None else int(v)
    A = sorted(D); viim = [k for k, v in enumerate(D[A[-1]]['*']) if v]
    if A[0] != 2005 or A != list(range(2005, A[-1] + 1)) or not viim or viim != list(range(len(viim))) or any(v is None for y in A[:-1] for v in D[y]['*']):
        raise RuntimeError('turistid: kuid on puudu')
    for y in A:
        for k, f in enumerate(D[y]['*']):      # kuud, mida veel ei ole, on kõigil tühjad; olemas kuul puuduv riik on null inimest
            s = [D[y][g][k] for g in TULIJAD.values()]
            if f is None:
                if any(s): raise RuntimeError(f'turistid: {y} {KUUD[k]} koguarv puudub')
                continue
            if not sum(v or 0 for v in s) <= f: raise RuntimeError(f'turistid: {y} {KUUD[k]} riikide summa on suurem kui koguarv')
            for g in TULIJAD.values(): D[y][g][k] = D[y][g][k] or 0
    kirjuta(kaust, 'turistid', dict(kuni=f'{A[-1]}-{len(viim):02}', read=[[y, D[y]] for y in A]), 21)


# --- Kaubad ---
RYHM = {f'{p:02}': r for r, P in {'elek': [85], 'masin': [84], 'auto': [86, 87, 88, 89], 'puit': range(44, 50), 'moob': [94], 'kytus': [27], 'toit': range(1, 25), 'metall': range(72, 84), 'keemia': range(28, 41)}.items() for p in P}      # kaubanduse nomenklatuuri peatükid


def kaubad(kaust):
    """Eksport viimasel täisaastal, Eurostati väliskaubanduse tabel DS-059341 peatükkide kaupa. Rida: [riik, miljonit eurot kokku, {rühm: miljonit eurot}]; esimene rida `*` on kogu eksport, edasi kaheksa suuremat ostjat. Rühmad on meie tehtud, peatükid nende sees on loetelus RYHM."""
    alus = dict(alus=COMEXT, freq='A', reporter='EE', flow=2, indicators='VALUE_EUR'); y = str(TANA.year - 1)
    try: K = eurostat('DS-059341', product='TOTAL', time=y, **alus)
    except RuntimeError: y = str(TANA.year - 2); K = eurostat('DS-059341', product='TOTAL', time=y, **alus)
    P = {q['partner']: v / 1e6 for q, v in K}; ostjad = sorted((k for k in P if len(k) == 2 and k in set(nimed().values())), key=lambda k: -P[k])[:8]; D = {}
    for q, v in eurostat('DS-059341', product=[f'{p:02}' for p in range(1, 100)], partner=['WORLD', *({'GR': 'EL'}.get(k, k) for k in ostjad)], time=y, **alus):
        d = D.setdefault(q['partner'], {}); r = RYHM.get(q['product'], 'muu'); d[r] = d.get(r, 0) + v / 1e6
    for k in ('WORLD', *ostjad):
        if abs(sum(D[k].values()) - P[k]) > max(1, P[k] * .005): raise RuntimeError(f'kaubad: {k} peatükkide summa {sum(D[k].values()):.0f} ei klapi kogusummaga {P[k]:.0f}')
    if not 10000 < P['WORLD'] < 60000 or len(ostjad) < 8: raise RuntimeError(f'kaubad: eksport kokku {P["WORLD"]:.0f} mln')
    kirjuta(kaust, 'kaubad', dict(kuni=y, read=[['*' if k == 'WORLD' else k, round(P[k]), {r: round(v, 1) for r, v in D[k].items()}] for k in ('WORLD', *ostjad)]), 9)


# --- Hinnad Euroopas ---
KAUP = {'A010201': 'alko', 'A01010108': 'maius', 'A010102': 'jook', 'A01010104': 'piim', 'A01010106': 'puuvili', 'A010301': 'riided', 'A01010107': 'koogivili', 'A01010101': 'teravili', 'A010503': 'masin', 'A01010102': 'liha', 'A010701': 'auto', 'A0111': 'kohvik', 'A010702': 'kytus', 'A010703': 'soit', 'A010405': 'elekter'}


def euroopahinnad(kaust):
    """Hinnatase viimasel aastal, Euroopa Liidu keskmine on 100: Eurostati tabel prc_ppp_ind_1. Rida: [kaup, {riik: hinnatase}], EU on Euroopa Liidu keskmine."""
    D = {}
    for q, v in eurostat('prc_ppp_ind_1', indic_ppp='PLI_EU27_2020', ppp_cat18=list(KAUP), geo=['EE', 'FI', 'LV', 'LT', 'SE', 'DE', 'PL', 'EU27_2020'], sinceTimePeriod=TANA.year - 3):
        D.setdefault(q['time'], {}).setdefault(KAUP[q['ppp_cat18']], {})[q['geo'][:2]] = v
    y = max((y for y, d in D.items() if len(d) == len(KAUP) and all(len(r) == 8 for r in d.values())), default=None)
    if not y or any(not 20 < v < 400 for r in D[y].values() for v in r.values()) or any(r['EU'] != 100 for r in D[y].values()):
        raise RuntimeError('euroopahinnad: hinnatasemed on puudu või imelikud')
    kirjuta(kaust, 'euroopahinnad', dict(kuni=y, read=[[k, D[y][k]] for k in KAUP.values()]), 15)


# --- Palk Euroopas ---
def euroopapalk(kaust):
    """Keskmise palga teenija (üksik, lasteta) palk pärast makse, eurot aastas, 2015. aastast: Eurostati tabel earn_nt_net eurodes (EUR) ja ostujõu järgi (PPS). Rida: [riik, [EUR], [PPS]], puuduv arv on null.
    Ostujõu arvu kontrollime riigi hinnatasemega (prc_ppp_ind_1, majapidamiste tarbimine): kui need lähevad üle 20% lahku, on riik loetelus `valja` ja tema ostujõudu lehel ei ole. `bruto`: Eesti keskmine palk kuus enne makse Eurostati ja Statistikaameti (PA103) järgi."""
    alus = dict(ecase='P1_NCH_AW100', sinceTimePeriod=2015); K = set(nimed().values()) - {'TR', 'GB', 'US', 'JP'}; Z = {'EUR': {}, 'PPS': {}}
    for q, v in eurostat('earn_nt_net', estruct='NET', currency=['EUR', 'PPS'], **alus):
        if q['geo'] in K: Z[q['currency']].setdefault(q['geo'], {})[int(q['time'])] = v
    A = list(range(2015, max(Z['EUR']['EE']) + 1)); y = A[-1]; T = {(q['geo'], int(q['time'])): v for q, v in eurostat('prc_ppp_ind_1', indic_ppp='PLI_EU27_2020', ppp_cat18='E011', sinceTimePeriod=2015)}
    valja = sorted({g for g, d in Z['PPS'].items() for a, v in d.items() if (g, a) in T and abs(100 * Z['EUR'][g][a] / v / T[g, a] - 1) > .2})
    if not set(valja) <= {'BG'} or len(Z['EUR']) < 28 or sum(y in d for d in Z['EUR'].values()) < 24 or any(a not in Z[c]['EE'] for a in A for c in Z):
        raise RuntimeError(f'euroopapalk: riike {len(Z["EUR"])}, ostujõud ei klapi hinnatasemega: {valja}')
    for g in valja: del Z['PPS'][g]
    eu = [v for q, v in eurostat('earn_nt_net', estruct='GRS', currency='EUR', geo='EE', **alus) if q['time'] == str(y)][0] / 12
    st = [v for q, v in tabel('PA103', Näitaja=['Keskmine brutokuupalk, eurot'], Tegevusala=['Kokku – kõik tegevusalad'], Vaatlusperiood=[str(y)])][0]
    rida = lambda d: [round(d[a]) if a in d else None for a in A]
    kirjuta(kaust, 'euroopapalk', dict(kuni=str(y), aastad=A, valja=valja, bruto=[round(eu), round(st)], read=[[g, rida(d), rida(Z['PPS'].get(g, {}))] for g, d in sorted(Z['EUR'].items())]), 28)


# --- Rahulolu ---
def rahulolu(kaust):
    """Kui rahul on vähemalt 16-aastased oma eluga, keskmine hinne 0–10: Eurostati tabel ilc_pw01. Rida: [riik, hinne]; `ee` on Eesti hinne aastate kaupa; `u` ja `p` on riigid, kelle arv on Eurostati märke järgi vähem kindel või esialgne."""
    D, M = {}, {}; q = dict(statinfo='AVG', unit='RTG', isced11='TOTAL', life_sat='LIFE', sex='T', age='Y_GE16'); K = set(nimed().values()) - {'XK', 'GB', 'IS', 'TR'}
    for r, v, m in eurostat('ilc_pw01', marge=True, **q):
        if r['geo'] in K: D.setdefault(r['time'], {})[r['geo']] = v; M.setdefault(r['time'], {})[r['geo']] = m
    y = max((y for y, d in D.items() if len(d) >= 27 and 'EE' in d), default=None); d = D.get(y, {})
    if not d or any(not 3 < v < 9.5 for v in d.values()): raise RuntimeError('rahulolu: hinded on puudu või imelikud')
    kirjuta(kaust, 'rahulolu', dict(kuni=y, ee={a: r['EE'] for a, r in sorted(D.items()) if 'EE' in r}, **{m: sorted(k for k, x in M[y].items() if m in x) for m in 'up'}, read=sorted(([k, v] for k, v in d.items()), key=lambda r: -r[1])), 27)


# --- Esimene ja viimane ---
NAITAJAD = [('volg', 'sdg_17_40', dict(unit='PC_GDP'), -1), ('kool', 'sdg_04_40', dict(field='EF461', sex='T'), -1), ('energia', 'sdg_07_50', dict(siec='TOTAL'), -1), ('naised', 'lfsa_ergan', dict(sex='F', age='Y55-64', citizen='TOTAL'), 1), ('too', 'lfsa_ergan', dict(sex='T', age='Y65-69', citizen='TOTAL'), 1),
            ('gaas', 'sdg_13_10', dict(unit='I90', src_crf='TOTX4_MEMO'), -1), ('palk', 'sdg_05_20', {}, 1), ('rand', 'sdg_14_40', dict(unit='PC', aquaenv='CST_EXC'), -1)]


def esimene(kaust):
    """Kaheksa näitajat kõigis Euroopa Liidu riikides, viimane aasta, mille kohta on arvud kõigil 27 riigil (mererandadel riikidel, millel on meri): Eurostat. Rida: [näitaja, aasta, [[riik, arv]] alates sellest otsast, mida leht vaatab, lisaarvud]. Koha arvutab leht.
    Lisaarvud: matemaatika juures Eesti koht loodusteadustes ja lugemises, palgavahe juures Statistikaameti PA5335, mererandade juures randade arv ja väga hea veega randade arv."""
    geo = ['EL' if k == 'GR' else k for k in EL27]; read = []; uus = TANA.year - 5
    def aastad(nimi, **q):
        D = {}
        for r, v in eurostat(nimi, geo=geo, sinceTimePeriod=uus, **q): D.setdefault(r['time'], {})[r['geo']] = v
        return D
    for n, nimi, q, suund in NAITAJAD:
        D = aastad(nimi, **q); vaja = 20 if n == 'rand' else 27; y = max((y for y, d in D.items() if len(d) >= vaja and 'EE' in d), default=None)
        if not y: raise RuntimeError(f'esimene: {n} ei ole ühelgi aastal kõigi riikide kohta')
        lis = []
        if n == 'kool':
            for f in ('SCI', 'READ'): d = aastad(nimi, field=f, sex='T')[y]; lis.append(1 + sum(v < d['EE'] for v in d.values()))
        if n == 'palk': lis = [v for _, v in tabel('PA5335', Näitaja=['Palgalõhe, %'], Tegevusala=['Kokku – kõik tegevusalad'], Vaatlusperiood=[y])][-1:]
        if n == 'rand': lis = [round(aastad(nimi, unit='NR', aquaenv=a)[y]['EE']) for a in ('CST', 'CST_EXC')]
        read.append([n, y, sorted(([k, round(v, 1)] for k, v in D[y].items()), key=lambda r: -suund * r[1]), lis])
    kirjuta(kaust, 'esimene', dict(kuni=max(r[1] for r in read), read=read), 8)


# --- Riigid kõrvuti ---
RIIKE = [*EL27, 'NO', 'IS', 'CH']; RIIGIARVUD = [('rahvas', 'demo_pjan', dict(sex='T', age='TOTAL', unit='NR'), 0), ('pind', 'reg_area3', dict(landuse='TOTAL'), 0), ('eluiga', 'demo_mlexpec', dict(sex='T', age='Y_LT1'), 1), ('vanus', 'demo_pjanind', dict(indic_de='MEDAGEPOP'), 1),
    ('lapsi', 'demo_find', dict(indic_de='TOTFERRT'), 2), ('palk', 'earn_nt_net', dict(estruct='NET', currency='EUR', ecase='P1_NCH_AW100'), 0), ('hinnad', 'prc_ppp_ind_1', dict(indic_ppp='PLI_EU27_2020', ppp_cat18='E011'), 0), ('tootus', 'une_rt_a', dict(sex='T', age='Y15-74', unit='PC_ACT'), 1),
    ('haridus', 'edat_lfse_03', dict(sex='T', age='Y25-64', isced11='ED5-8'), 1), ('kodu', 'ilc_lvho02', dict(rskpovth='TOTAL', hhcomp='TOTAL', tenure='OWN'), 1), ('autod', 'road_eqs_carhab', {}, 0), ('taastuv', 'nrg_ind_ren', dict(nrg_bal='REN'), 1)]


def riigid(kaust):
    """Võrdluse lehe riigid: Euroopa Liit, Norra, Island ja Šveits. Iga näitaja kohta on viimane aasta, mille arv on olemas vähemalt 28 riigil; `mis`: [näitaja, aasta], rida: [riik, [arvud samas järjekorras]], puuduv arv on null. `margid`: {näitaja: {riik: p esialgne, e hinnanguline, d teistsugune arvestus}}.
    palk: üksiku lasteta inimese keskmine palk pärast makse, eurot kuus (Eurostatis aastas), viimane aasta, mis on olemas Euroopa Liidu riikidel; palkvana: viimane aasta, kus on ka Norra, Island ja Šveits; hinnad: majapidamiste ostude hinnatase, Euroopa Liidu keskmine on 100."""
    mis, A, margid = [], {k: [] for k in RIIKE}, {}
    for n, nimi, q, koma in RIIGIARVUD:
        D, M = {}, {}
        for r, v, m in eurostat(nimi, sinceTimePeriod=TANA.year - 5, marge=True, **q):
            if r['geo'] not in A: continue
            D.setdefault(r['time'], {})[r['geo']] = v / 12 if n == 'palk' else v
            if m := next((b for a, b in (('p', 'p'), ('e', 'e'), ('i', 'e'), ('d', 'd')) if a in m), ''): M.setdefault(r['time'], {})[r['geo']] = m
        for t, vaja in ((n, 28),) if n != 'palk' else ((n, 26), ('palkvana', 30)):
            y = max((y for y, d in D.items() if len(d) >= vaja and 'EE' in d), default=None)
            if not y or any(v <= 0 for v in D[y].values()): raise RuntimeError(f'riigid: {t} on puudulik')
            mis.append([t, int(y)])
            if y in M: margid[t] = dict(sorted(M[y].items()))
            for k in RIIKE: A[k].append(round(D[y][k], koma) if k in D[y] else None)
    e = dict(zip([m[0] for m in mis], A['EE']))
    if not (1.2e6 < e['rahvas'] < 1.5e6 and 45000 < e['pind'] < 45700 and 1000 < e['palk'] < 4000 and 74 < e['eluiga'] < 85): raise RuntimeError(f'riigid: Eesti arvud on imelikud: {e}')
    kirjuta(kaust, 'riigid', dict(kuni=str(max(y for n, y in mis if n not in ('pind',))), mis=mis, margid=margid, read=[[k, V] for k, V in sorted(A.items())]), 30)


# --- Inimeste pikkus ---
NCD = 'https://ncdrisc.org/downloads/'; PIKAD = {'EST': 'EE', 'LVA': 'LV', 'FIN': 'FI', 'SWE': 'SE', 'USA': 'US', 'JPN': 'JP', 'KOR': 'KR', 'IND': 'IN'}


def pikkus(kaust):
    """Keskmine pikkus 18-aastaselt sünniaasta 1896–1996 järgi, 200 riiki: NCD-RisC 2016. Rida: [riik, [naised], [mehed]] sentimeetrites. `koht`: Eesti koht 200 riigi seas sünniaastal 1996 vahemikuna (mitme riigi keskmine on üle Eesti 95% vahemiku ülemise ja alumise piiri, meie arvutus) ja pool vahemikku 1996. ning 1896. aastal; `uus`: Eesti 19-aastased 2019. aastal, NCD-RisC 2020. Esimesed on naised, siis mehed. Ei uuene ise. Laeme programmiga curl, sest Pythoni päringule vastab see server poolikult."""
    R, A = {}, {}; fail = lambda u: subprocess.run(['curl', '-sfL', '-m', '60', '-A', 'avaandmete-uuendaja', NCD + u], capture_output=True, check=True).stdout
    for r in csv.DictReader(io.StringIO(fail('height/NCD_RisC_eLife_2016_height_age18_countries.csv').decode('latin-1'))):
        s, y = int(r['Sex'] == 'Men'), int(r['Year of birth']); h, a, b = (float(r[f'Mean height{x} (cm)']) for x in ('', ' lower 95% uncertainty interval', ' upper 95% uncertainty interval'))
        A.setdefault((s, y), []).append(h)
        if r['ISO'] in PIKAD: R[PIKAD[r['ISO']], s, y] = h, a, b
    if len(R) != len(PIKAD) * 2 * 101 or any(len(L) != 200 for L in A.values()): raise RuntimeError('pikkus: ridu on puudu')
    koht = [[1 + sum(h > R['EE', s, 1996][2] for h in A[s, 1996]), 1 + sum(h > R['EE', s, 1996][1] for h in A[s, 1996]), *(round((R['EE', s, y][2] - R['EE', s, y][1]) / 2, 1) for y in (1996, 1896))] for s in (0, 1)]
    z = zipfile.ZipFile(io.BytesIO(fail('bmi-height-2020/height/all_countries/NCD_RisC_Lancet_2020_height_child_adolescent_country.zip'))); uus = [0, 0]
    for r in csv.DictReader(io.TextIOWrapper(z.open(z.namelist()[0]), encoding='latin-1')):
        if (r['Country'], r['Year'], r['Age group']) == ('Estonia', '2019', '19'): uus[r['Sex'] == 'Boys'] = round(float(r['Mean height']), 1)
    if not all(160 < v < 190 for v in uus): raise RuntimeError('pikkus: 19-aastaste arv puudub')
    kirjuta(kaust, 'pikkus', dict(kuni='1996', koht=koht, uus=uus, read=[[k, *([round(R[k, s, y][0], 1) for y in range(1896, 1997)] for s in (0, 1))] for k in PIKAD.values()]), 8)


def koik(kaust):
    """Kõik lehed, mis ise uuenevad; ühe allika viga ei peata teisi."""
    vead = []
    for f in (turistid, kaubad, euroopahinnad, euroopapalk, rahulolu, esimene, riigid):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    # python3 maailm.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])
