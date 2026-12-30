"""Energia ja keskkonna lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Eurostat ja Statistikaamet (elekter, prügi, vesi, õhusaaste, kodude energia), Keskkonnaagentuuri looduse infosüsteem EELIS (kaitstavad alad), Elering (elekter üle piiri),
Maa- ja Ruumiamet (tuulikute asukohad), Eesti Tuuleenergia Assotsiatsioon (tuuleparkide võimsus), NASA POWER ja Keskkonnaagentuur (päikesekiirgus).
Põlevkivikaevanduste kujundid on eraldi failis eestiavaandmed/polevkivi/alad.json: Maa- ja Ruumiameti kiht maavarad_plvkkaevandtgjrg_altkaevand_tty, 2015. aasta seis, lihtsustatud. See ei muutu.
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import collections, datetime, json, math, multiprocessing, os, time, urllib.parse
from zoneinfo import ZoneInfo

from raha import tabel, vana
from tervishoid import MK, TANA, kirjuta, kysi

EUROSTAT = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
WFS = 'https://gsavalik.envir.ee/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&outputFormat=application/json&srsName=EPSG:3301&typeNames='
AVA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
MAAD = [m + ' maakond' for m in MK]


def eurostat(nimi, muutuja, **valik):
    """Eurostati tabel Eesti kohta: (f(muutuja väärtus, aasta, **muu) -> arv või None, muutuja väärtused, aastad)."""
    d = json.loads(kysi(EUROSTAT + nimi + '?' + urllib.parse.urlencode(dict(geo='EE', lang='en', **valik), doseq=True), aeg=120)); I = {k: d['dimension'][k]['category']['index'] for k in d['id']}

    def arv(vaartus, aasta, **muu):
        n = 0
        for k, s in zip(d['id'], d['size']):
            v = vaartus if k == muutuja else str(aasta) if k == 'time' else muu.get(k) or (valik[k] if isinstance(valik.get(k), str) else next(iter(I[k])))
            if v not in I[k]:
                return None
            n = n * s + I[k][v]
        return d['value'].get(str(n))
    return arv, list(I[muutuja]), sorted(map(int, I['time']))


def aastad_jarjest(A, nimi, vahemalt):
    if len(A) < vahemalt or A != list(range(A[0], A[-1] + 1)) or A[-1] < TANA.year - 3:
        raise RuntimeError(f'{nimi}: mõni aasta on puudu')
    return A


KYTUS = ('S2000', 'C0350-0370', 'R5110-5150_W6000RI', 'RA420', 'RA300', 'RA100')      # põlevkivi, põlevkivigaas, puit ja muu tahke taimne kütus, päike, tuul, vesi


def vool(kaust, alates=1999):
    """Elektri toodang, GWh, bruto. Rida: [aasta, kokku, põlevkivi, põlevkivigaas, puit, päike, tuul, vesi, muu, import miinus eksport]."""
    f, _, Y = eurostat('nrg_bal_peh', 'siec', nrg_bal='GEP', unit='GWH'); L = []
    E = {(int(q['Aasta']), q['Näitaja']): (v or 0) / 3.6 for q, v in tabel('KE0240', Näitaja=['Import', 'Eksport', 'Elektri ja soojuse toodang'], Kütuse_energia_liik=lambda t: t.startswith('Elektrienergia'))}
    for y in Y:
        t = f('TOTAL', y)
        if y < alates or not t or (y, 'Import') not in E:
            continue
        r = [f(k, y) or 0 for k in KYTUS]; k = E[y, 'Elektri ja soojuse toodang']
        if abs(t - k) > t * .02 or sum(r) > t:
            raise RuntimeError(f'vool: {y}. aasta kogus on Eurostatis {t:.0f}, Statistikaametis {k:.0f}')
        L.append([y, round(t), *map(round, r), round(t - sum(r)), round(E[y, 'Import'] - E[y, 'Eksport'])])
    aastad_jarjest([r[0] for r in L], 'vool', 25); kirjuta(kaust, 'vool', dict(kuni=str(L[-1][0]), read=L), 25)


# Päikesepaneel: koht, laius- ja pikkuskraad ning tegur, millega NASA kiirgus läheb Keskkonnaagentuuri lähima mõõtejaama aastasummade tasemele (samad aastad, Võrus Tõravere järgi)
PAIKE = [('Tartu', 58.38, 26.72, 1.0133), ('Tallinn', 59.40, 24.70, 1.0061), ('Kuressaare', 58.25, 22.49, 1.0306), ('Pärnu', 58.38, 24.52, 1.0686), ('Narva', 59.37, 28.18, 1.0263), ('Võru', 57.84, 27.00, 1.0133)]
KALDED, SUUNAD, PALJU = range(0, 91, 5), range(0, 360, 45), 10      # kalle kraadides, suund (0 on põhi, 90 ida), aastaid keskmises
POWER = 'https://power.larc.nasa.gov/api/temporal/hourly/point?parameters=ALLSKY_SFC_SW_DWN,ALLSKY_SFC_SW_DIFF,T2M&community=RE&format=JSON&time-standard=UTC&'


def paneelid(a):
    """Ühe koha kuude keskmine toodang, kWh 1 kW paneelide kohta: [kalle][suund][kuu]. Hajuskiirgus Hay-Daviese mudeli järgi, kadudeks 14%, soojas annab paneel vähem."""
    (nimi, la, lo, tegur), algus = a; P, R = collections.defaultdict(dict), math.pi / 180; f = la * R
    for y in range(algus, algus + PALJU, 5):
        for k, v in json.loads(kysi(f'{POWER}latitude={la}&longitude={lo}&start={y}0101&end={y + 4}1231', aeg=240))['properties']['parameter'].items():
            P[k].update(v)
    N = [(s, t, math.sin(s * R) * math.sin(t * R), math.sin(s * R) * math.cos(t * R), math.cos(s * R)) for s in KALDED for t in SUUNAD]; S = {(s, t): [0] * 12 for s in KALDED for t in SUUNAD}
    if len(P['T2M']) < 87600:
        raise RuntimeError(f'paikesepaneel: {nimi}, tunde on puudu')
    for k, G in P['ALLSKY_SFC_SW_DWN'].items():
        F, A = P['ALLSKY_SFC_SW_DIFF'][k], P['T2M'][k]
        if G <= 0 or F < 0 or A < -900:
            continue
        T = datetime.datetime.strptime(k, '%Y%m%d%H'); n = T.timetuple().tm_yday; h = T.hour + .5; B = 2 * math.pi * (n - 1 + (h - 12) / 24) / 365; c, s = math.cos, math.sin
        ajavorrand = 229.18 * (.000075 + .001868 * c(B) - .032077 * s(B) - .014615 * c(2 * B) - .040849 * s(2 * B)); d = .006918 - .399912 * c(B) + .070257 * s(B) - .006758 * c(2 * B) + .000907 * s(2 * B) - .002697 * c(3 * B) + .00148 * s(3 * B)
        w = ((h * 60 + ajavorrand + 4 * lo) / 4 - 180) * R; E, O, U = -c(d) * s(w), c(f) * s(d) - s(f) * c(d) * c(w), s(f) * s(d) + c(f) * c(d) * c(w); I = 1367 * (1 + .033 * c(2 * math.pi * n / 365))
        b = min(max(G - F, 0) / U, I * .85) if U > .05 else 0; ai = min(b / I, 1)
        for ka, su, e, o, u in N:
            z = min(max(E * e + O * o + U * u, 0), 1); laik = b * z * min(max(1 - .05 * (1 / max(z, .05) - 1), 0), 1)
            p = laik + F * ((ai * min(z / max(U, .09), 5) if U > .05 else 0) + (1 - ai) * (1 + u) / 2) * .96 + G * .2 * (1 - u) / 2 * .96
            S[ka, su][T.month - 1] += p * (1 - .004 * (A + p / 32 - 25)) * .86 / 1000
    return nimi, [[[S[ka, su][m] / PALJU for m in range(12)] for su in SUUNAD] for ka in KALDED], tegur


def paikesepaneel(kaust, algus=2016):
    """Ei uuene ise: kümne aasta keskmine, arvutus võtab mitu minutit. Rida: [koht, [aasta kokku kalde ja suuna järgi], [kuud kalde ja suuna järgi]], kWh 1 kW paneelide kohta."""
    with multiprocessing.Pool(3) as p:
        L = p.map(paneelid, [(q, algus) for q in PAIKE], 1)
    kirjuta(kaust, 'paikesepaneel', dict(kuni=str(algus + PALJU - 1), algus=algus, read=[[n, [[round(round(sum(round(v, 1) for v in s)) * z) for s in k] for k in K], [[[round(round(v) * z) for v in s] for s in k] for k in K]] for n, K, z in L]), 6)


# Tuulepargid: tunnus, umbkaudne koht (L-EST97, 100 m) ja võimsus MW: Eesti Tuuleenergia Assotsiatsiooni tabel „Tuuleenergia Eestis", vaadatud 30.12.2026, lähestikku pargid kokku liidetud.
# Sääre võimsust ei näita: tabelis on seal üks tuulik, kaardil kolm.
PARGID = [('sopi', 5430, 64969, 255), ('virtsu', 4727, 64967, 59.45), ('paldiski', 5041, 65817, 63.4), ('aulepa', 4771, 65506, 57), ('narva', 7309, 65851, 39), ('viru', 6586, 65933, 49.7), ('aidu', 6767, 65793, 75),
         ('purtse', 6672, 65879, 31), ('saarde', 5682, 64503, 39), ('salme', 3953, 64486, 6), ('tamba', 4836, 64802, 18), ('nasva', 4049, 64542, 7.5), ('ojakyla', 6419, 65970, 6.9), ('sikassaare', 4130, 64610, 1.5), ('saare', 3865, 64228, None), ('aburi', 6304, 65638, 1.8)]
TUULI_MW = 711      # assotsiatsiooni tabeli kõik tuulikud kokku


def tuulikud(kaust, korgus=50):
    """Ei uuene ise: uue pargi võimsuse ja nime lisame käsitsi. Rida: [park, keskkoht x, y (L-EST97, 10 m), võimsus MW, kõrgeim, madalaim, [tuulikute kaugused keskkohast x, y, …, 10 m], [lähedal olevad külad ja linnad: nimi, x, y, 10 m]]. Ainult tuulikud, mille tiivaots käib vähemalt 50 m kõrgusel."""
    K = collections.defaultdict(list)
    for f in json.loads(kysi(WFS + 'etak:e_602_tehnopaigaldis_p&CQL_FILTER=' + urllib.parse.quote("tyyp_tekst='Elektrituulik'"), aeg=120))['features']:
        if (h := f['properties']['korgus'] or 0) >= korgus:
            x, y = (v / 10 for v in f['geometry']['coordinates'][:2]); p = min(PARGID, key=lambda q: math.hypot(q[1] * 10 - x, q[2] * 10 - y))
            if math.hypot(p[1] * 10 - x, p[2] * 10 - y) > 1300:
                raise RuntimeError(f'tuulikud: uus park kohas {x * 10:.0f}, {y * 10:.0f}')
            K[p[0]].append((x, y, h))
    if len(K) != len(PARGID):
        raise RuntimeError('tuulikud: mõni park on puudu')
    L, KYLAD = [], [(r[1], r[4] / 10, r[5] / 10) for r in json.load(open(os.path.join(AVA, 'kula/kylad.json'), encoding='utf-8'))['read']]
    for n, _, _, mw in PARGID:
        g = K[n]; x, y = round(sum(q[0] for q in g) / len(g)), round(sum(q[1] for q in g) / len(g)); L.append([n, x, y, mw, max(q[2] for q in g), min(q[2] for q in g), [round(v) for q in g for v in (q[0] - x, q[1] - y)], [[t, round(a), round(b)] for t, a, b in KYLAD if abs(a - x) < 700 and abs(b - y) < 420]])
    kirjuta(kaust, 'tuulikud', dict(kuni=TANA.isoformat(), mw=TUULI_MW, read=sorted(L, key=lambda r: -len(r[6]))), 16)


def polevkivi(kaust):
    """Rida: [aasta, kaevandatud põlevkivi tuhandetes tonnides]."""
    L = sorted((int(q['Aasta']), round(v)) for q, v in tabel('KK80', Näitaja=lambda t: t.startswith('4.7 Põlevkivi kaevandamine')) if v)
    aastad_jarjest([y for y, _ in L], 'polevkivi', 25); kirjuta(kaust, 'polevkivi', dict(kuni=str(L[-1][0]), read=L), 25)


def prygi(kaust):
    """Olmeprügi elaniku kohta, kg. Rida: [aasta, kokku, ringlusse, põletati energiaks, prügimäele]; viimased kolm on null, kui neid ei teata."""
    T = {int(q['Aasta']): round(v) for q, v in tabel('KK80', Näitaja=lambda t: t.startswith('2.9 Olmejäätmete tekkimine elaniku kohta')) if v}
    f, _, Y = eurostat('env_wasmun', 'wst_oper', unit='KG_HAB'); L = []
    for y in sorted(T):
        r = [f(k, y) if 2011 <= y <= Y[-1] else None for k in ('RCY', 'RCV_E', 'DSP_L_OTH')]; r = [None] * 3 if None in r else [round(v) for v in r]
        if r[0] is not None and sum(r) > T[y] * 1.03:
            raise RuntimeError(f'prygi: {y}. aasta osad on kokku liiga suured')
        L.append([y, T[y], *r])
    aastad_jarjest([r[0] for r in L], 'prygi', 25)
    if sum(r[2] is not None for r in L) < 14:
        raise RuntimeError('prygi: Eurostati tabel on puudulik')
    kirjuta(kaust, 'prygi', dict(kuni=str(L[-1][0]), read=L), 25)


def veekulu(kaust):
    """Olmevesi (kodud, koolid, haiglad, poed) elaniku kohta, liitrit päevas. Rida: [aasta, liitrit]; mk: [aasta, 15 maakonda]. Elanike arv on aasta alguse ja lõpu keskmine."""
    V = {(q['Maakond'], int(q['Aasta'])): v for q, v in tabel('KK47', Veekasutusala=['Olme']) if v}; E = {int(q['Aasta']): v for q, v in tabel('RV021', Sugu=['Mehed ja naised'], Vanuserühm=['Vanuserühmad kokku']) if v}
    R = {(q['Elukoht'].upper(), int(q['Aasta'])): v for q, v in tabel('RV0291U', Näitaja=['Rahvaarv'], Elukoht=lambda t: t.upper().endswith(' MAAKOND')) if v}
    liitrit = lambda m3, a, b: round(m3 * 1e6 / 365.25 / ((a + b) / 2), 1); L = [[y, liitrit(V['Kogu Eesti', y], E[y], E[y + 1])] for y in sorted(E) if ('Kogu Eesti', y) in V and y + 1 in E]
    aastad_jarjest([r[0] for r in L], 'veekulu', 34); b = L[-1][0]
    kirjuta(kaust, 'veekulu', dict(kuni=str(b), mk=[b, [liitrit(V[m, b], R[m.upper(), b], R[m.upper(), b + 1]) for m in MAAD]], read=L), 34)


def heide(k):
    """Saasteallika rühm: 0 energia, 1 liiklus, 2 kodude küte, 3 põld ja laut, 4 tööstus ja ehitus, 5 prügi ja reovesi, 6 muu; None, kui rida kogusummas ei ole (rahvusvahelised lennud, loodus)."""
    if k in ('1A3A1_2', '1A3D1_1') or k.startswith(('_TOT', '11')):
        return None
    return next((i for i, a in enumerate((('1A1', '1B'), ('1A3',), ('1A4B',), ('3', '1A4C'), ('1A2', '2'), ('5',))) if k.startswith(a)), 6)


def ohusaaste(kaust, alates=2005):
    """Õhku paisatud ained, tonnides, süsihappegaas tuhandetes tonnides. Rida: [aine, [[aasta, kokku, 7 rühma (vaata `heide`)], …]]."""
    v, N, Y = eurostat('env_air_emis', 'src_nfr', airpol=['PM2_5', 'NOX', 'NH3'], unit='T'); g, _, Z = eurostat('env_air_gge', 'src_crf', airpol=['CO2', 'CH4'], unit='THS_T')
    A = aastad_jarjest([y for y in Y if y >= alates and y in Z and v('NFR_TOT_NAT', y, airpol='PM2_5') and g('TOTX4_MEMO', y, airpol='CO2')], 'ohusaaste', 20); L = []
    for p, n in (('PM2_5', 'pm'), ('CO2', 'co2'), ('NH3', 'nh3'), ('NOX', 'nox'), ('CH4', 'ch4')):
        R = []
        for y in A:
            if n in ('co2', 'ch4'):
                w = lambda *K: sum(g('CRF' + k, y, airpol=p) or 0 for k in K) * (1000 if n == 'ch4' else 1); t = g('TOTX4_MEMO', y, airpol=p) * (1000 if n == 'ch4' else 1)
                r = [w('1A1', '1B'), w('1A3'), w('1A4B'), w('1A4C', '3'), w('1A2', '2'), w('5'), w('1A4A', '1A5')]
            else:
                t, r = v('NFR_TOT_NAT', y, airpol=p), [0] * 7
                for k in N:
                    if k.startswith('NFR') and k != 'NFR_TOT_NAT' and (i := heide(k[3:])) is not None:
                        r[i] += v(k, y, airpol=p) or 0
            if not .93 * t < sum(r) < 1.03 * t:
                raise RuntimeError(f'ohusaaste: {n} {y}, rühmad kokku {sum(r):.0f}, kogusumma {t:.0f}')
            R.append([y, round(t), *map(round, r)])
        L.append([n, R])
    kirjuta(kaust, 'ohusaaste', dict(kuni=str(A[-1]), read=L), 5)


def toasoe(kaust):
    """Kodude energia, TJ. Rida: [milleks, kokku, puit, kaugküte, soojuspumba õhu- ja maasoojus, elekter, gaas, muu]; kokku: kõik koos."""
    f, _, Y = eurostat('nrg_d_hhq', 'siec', unit='TJ'); B = {'toasoe': 'SH', 'vesi': 'WH', 'sook': 'CK', 'seadmed': 'LE'}
    y = max(y for y in Y if all(f('TOTAL', y, nrg_bal='FC_OTH_HH_E_' + b) for b in B.values())); L = []
    for n, b in B.items():
        t = f('TOTAL', y, nrg_bal='FC_OTH_HH_E_' + b); r = [f(k, y, nrg_bal='FC_OTH_HH_E_' + b) or 0 for k in ('R5110-5150_W6000RI', 'H8000', 'RA600', 'E7000', 'G3000')]; L.append([n, round(t), *map(round, r), round(t - sum(r))])
    kokku = round(f('TOTAL', y, nrg_bal='FC_OTH_HH_E'))
    if y < TANA.year - 3 or abs(sum(r[1] for r in L) - kokku) > kokku * .02:
        raise RuntimeError('toasoe: tabel on puudulik')
    kirjuta(kaust, 'toasoe', dict(kuni=str(y), kokku=kokku, read=L), 4)


# Kaitstavad alad
ALUS, YHIK = (360000, 6370000), 50      # kujundi alguspunkt ja samm meetrites
LIIK = {'KRP': 0, 'KLKA': 1, 'KMKA': 2, 'H': 3}      # rahvuspark, looduskaitseala, maastikukaitseala, hoiuala; 4 on park, puistu või muu väike ala


def pind(r):
    return sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(r, r[1:] + r[:1])) / 2


def lihtsamaks(P, e):
    """Douglase-Peuckeri lihtsustus: ükski punkt ei nihku rohkem kui `e` meetrit."""
    jaab, V = {0, len(P) - 1}, [(0, len(P) - 1)]
    while V:
        a, b = V.pop(); (x0, y0), (x1, y1) = P[a], P[b]; dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy); mx, k = e, 0
        for i in range(a + 1, b):
            x, y = P[i]; d = abs(dx * (y - y0) - dy * (x - x0)) / l if l else math.hypot(x - x0, y - y0)
            if d > mx:
                mx, k = d, i
        if k:
            jaab.add(k); V += [(a, k), (k, b)]
    return [P[i] for i in sorted(jaab)]


def read100(ringid, R, samm=100):
    """Lisab kujundi sisemuse 100 m vahega ridadena: R[rida] on loend lõikudest [algus, lõpp]."""
    X = collections.defaultdict(list)
    for r in ringid:
        for (x0, y0), (x1, y1) in zip(r, r[1:] + r[:1]):
            if y0 != y1:
                a, b = sorted((y0, y1))
                for i in range(math.ceil(a / samm - .5), math.ceil(b / samm - .5)):
                    X[i].append(x0 + (x1 - x0) * ((i + .5) * samm - y0) / (y1 - y0))
    for i, L in X.items():
        L.sort(); R[i] += zip(L[::2], L[1::2])


def yhte(L):
    O = []
    for a, b in sorted(L):
        if O and a <= O[-1][1]:
            O[-1][1] = max(O[-1][1], b)
        else:
            O.append([a, b])
    return O


def kaitseala(kaust):
    """Kaitsealad ja hoiualad. Rida: [nimi, liik, pindala km², [kujundi ringid: esimene punkt ja edasi vahed, 50 m]]. maal: mitu protsenti maismaast nende all on, liigiti: iga liigi km² ilma mereta; kattuv osa üks kord (100 m vahega read)."""
    L, S = [], [collections.defaultdict(list) for _ in range(5)]
    for kiht in ('eelis:kr_kaitseala', 'eelis:kr_hoiuala'):
        for f in json.loads(kysi(WFS + kiht, aeg=240))['features']:
            g = f['geometry']; H = [[[tuple(q[:2]) for q in r] for r in p] for p in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates'])]; km = sum(abs(pind(p[0])) - sum(abs(pind(r)) for r in p[1:]) for p in H) / 1e6; K = []
            if km <= 0:
                continue
            liik = LIIK.get(f['properties']['tyyp'], 4); read100([r for p in H for r in p], S[liik]); e = 190 if km > 40 else 130 if km > 3 else 60
            for p in H:
                if abs(pind(p[0])) < 9e4 and km > .5:
                    continue
                for j, r in enumerate(p):
                    if j and abs(pind(r)) < 6e5:
                        continue
                    Q = []
                    for x, y in lihtsamaks(r, e):
                        q = round((x - ALUS[0]) / YHIK), round((y - ALUS[1]) / YHIK)
                        if not Q or q != Q[-1]:
                            Q.append(q)
                    if len(Q) > 2 and Q[0] == Q[-1]:
                        Q.pop()
                    if len(Q) > 2:
                        K.append([v for a, b in zip([(0, 0)] + Q, Q) for v in (b[0] - a[0], b[1] - a[1])])
            if not K:      # üksik puu või puude rühm on kujundiks liiga väike: väike täpp selle koha peal
                x, y = H[0][0][0]; q = round((x - ALUS[0]) / YHIK), round((y - ALUS[1]) / YHIK); K.append([q[0] - 1, q[1], 1, -1, 1, 1, -1, 1])
            L.append([f['properties']['nimi'].strip(), liik, round(km, 2), K])
    M = collections.defaultdict(list)
    for A in json.load(open(os.path.join(AVA, 'rahvastik/piirid.json'), encoding='utf-8'))['k'].values():
        for q in A:
            x, y, r = ALUS[0], ALUS[1], []
            for i in range(0, len(q), 2):
                x += q[i] * 100; y += q[i + 1] * 100; r.append((x, y))
            read100([r], M)
    maa, A = 0, [0] * 6      # viis liiki ja kõik kokku
    for i, m in M.items():
        m = yhte(m); maa += sum(b - a for a, b in m)
        for k, s in enumerate([s.get(i, []) for s in S] + [[q for s in S for q in s.get(i, [])]]):
            A[k] += sum(max(0, min(b, d) - max(a, c)) for a, b in m for c, d in yhte(s))
    osa, n = round(A[5] / maa * 100, 1), collections.Counter(r[1] for r in L)
    if n[0] < 6 or n[1] < 200 or n[3] < 250 or not 15 < osa < 30:
        raise RuntimeError(f'kaitseala: {dict(n)}, {osa}% maismaast')
    kirjuta(kaust, 'kaitseala', dict(kuni=TANA.isoformat(), maal=osa, liigiti=[round(v / 1e4) for v in A[:5]], read=sorted(L, key=lambda r: -r[2])), 1000)


ELERING = 'https://dashboard.elering.ee/api/transmission/cross-border?start={}T00:00:00.000Z&end={}T23:59:59.000Z'
TALLINN = ZoneInfo('Europe/Tallinn')


def ulepiiri(kaust, algus=(2025, 3), kontroll=2):
    """Elekter üle piiri, GWh kuus, Eesti aja järgi. Rida: [kuu, Soomest, Soome, Lätist, Lätti, EstLink 1 sisse, välja, EstLink 2 sisse, välja, mitu tundi on allikas puudu]. Kaks viimast kuud küsime alati uuesti. Algus on esimene täis kuu pärast lahtiühendamist Venemaast (8. veebruar 2025)."""
    V = {r[0]: r for r in vana(kaust, 'ulepiiri').get('read', [])}; y, m = algus; K = []
    while (y, m) < (TANA.year, TANA.month):
        K.append((y, m)); y, m = y + m // 12, m % 12 + 1
    for y, m in K:
        k = f'{y}-{m:02d}'
        if k in V and (y, m) not in K[-kontroll:]:
            continue
        a = datetime.datetime(y, m, 1, tzinfo=TALLINN); b = datetime.datetime(y + m // 12, m % 12 + 1, 1, tzinfo=TALLINN); T = collections.defaultdict(lambda: [[0, 0] for _ in range(4)])
        for q in json.loads(kysi(ELERING.format((a - datetime.timedelta(days=1)).date(), b.date()), aeg=120))['data']:
            if a.timestamp() <= q['timestamp'] < b.timestamp():
                for s, n in zip(T[q['timestamp'] // 3600], ('finland', 'latvia', 'estlink_1', 'estlink_2')):
                    if q.get(n) is not None:
                        s[0] += q[n]; s[1] += 1
        r = [0] * 8; puudu = round((b.timestamp() - a.timestamp()) / 3600) - sum(all(n for _, n in t) for t in T.values())
        for t in T.values():
            for i, (s, n) in enumerate(t):      # miinus on Eestisse, pluss Eestist välja
                r[2 * i + (s > 0)] += abs(s / n) / 1000 if n else 0
        if puudu > 24 or r[0] + r[1] + r[2] + r[3] < 20:
            raise RuntimeError(f'ulepiiri: {k} on puudulik ({puudu} tundi puudu)')
        V[k] = [k, *map(round, r), puudu]; time.sleep(.6)
    L = [V[f'{y}-{m:02d}'] for y, m in K]; kirjuta(kaust, 'ulepiiri', dict(kuni=L[-1][0], read=L), 20)


def koik(kaust):
    vead = []
    for f in (vool, polevkivi, prygi, veekulu, ohusaaste, toasoe, kaitseala, ulepiiri):      # paikesepaneel ja tuulikud ei uuene ise
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {str(e)[:160]}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
