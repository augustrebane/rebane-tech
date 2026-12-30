"""Taeva, mere ja looduse lehtede andmed: tähed, triibud, öökülm, tuul, meretase, järved ja mets. Iga leht on üks funktsioon, mis kirjutab ühe JSON-i.

Kasutus: python3 -B tooriistad/avaandmed/loodusandmed.py <funktsioon> [kaust]     uuenda.py kutsub samu funktsioone.
Kui allikas ei vasta või ridu on liiga vähe, tuleb viga ja vana fail jääb alles.
Suured allalaadimised teeme ainult siis, kui on midagi uut: triibud ja tuul pärast aastavahetust, öökülm pärast 1. juulit. Muul ajal need funktsioonid ainult vaatavad oma faili ja lõpetavad.
Ilm, meri, järved ja mets: Keskkonnaagentuuri avaandmed (keskkonnaandmed.envir.ee). Alates 1828: NOAA GHCN-Monthly v4 (avalik omand).
"""
import collections, datetime, gzip, io, json, math, os, statistics, sys, tarfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
from tervishoid import kirjuta, kysi

KA, TANA, RIDU = 'https://keskkonnaandmed.envir.ee/', datetime.date.today(), 20000
LYHIKE = {'Tartu-Tõravere': 'Tõravere', 'Tallinn-Harku': 'Harku'}


def ka(paring):
    """Üks päring Keskkonnaagentuurilt. Üle 20 000 rea korraga ei tule, siis on osa andmeid puudu."""
    d = json.loads(kysi(KA + paring, aeg=100))
    if not isinstance(d, list) or len(d) >= RIDU:
        raise RuntimeError(f'{paring[:60]}: vastus ei ole loend või on liiga pikk')
    return d


def korraga(f, L, n=4):
    with ThreadPoolExecutor(n) as p:
        return list(p.map(f, L))


def vana(kaust, nimi):
    try:
        return json.load(open(os.path.join(kaust, nimi + '.json'), encoding='utf-8'))
    except (OSError, ValueError):
        return {}


def ilmajaamad(element):
    """{jaama kood: (nimi, pikkus, laius)}: nimi ja praegune asukoht."""
    J = {}
    for r in sorted(ka(f'f_kliima_jaam_vaatlus?element_kood=eq.{element}&select=jaam_kood,jaam_nimi,pikkuskraad,laiuskraad,vaatlus_periood_lopp'), key=lambda r: r['vaatlus_periood_lopp'] or ''):
        J[r['jaam_kood']] = (LYHIKE.get(r['jaam_nimi'], r['jaam_nimi']), round(r['pikkuskraad'], 4), round(r['laiuskraad'], 4))
    return J


# ---------- Tähistaevas: ei uuene, piisab ühest korrast ----------
TAHTKUJU = {'UMa': 'Suur Karu', 'UMi': 'Väike Karu', 'Cas': 'Kassiopeia', 'Ori': 'Orion', 'Tau': 'Sõnn', 'Gem': 'Kaksikud', 'Leo': 'Lõvi', 'Cyg': 'Luik', 'Lyr': 'Lüüra', 'Aql': 'Kotkas', 'Peg': 'Pegasus', 'And': 'Andromeeda', 'Per': 'Perseus',
            'Aur': 'Veomees', 'Boo': 'Karjane', 'CrB': 'Põhjakroon', 'Her': 'Herkules', 'Dra': 'Lohe', 'Cep': 'Kefeus', 'CMa': 'Suur Peni', 'CMi': 'Väike Peni', 'Vir': 'Neitsi', 'Sco': 'Skorpion', 'Sgr': 'Ambur', 'Psc': 'Kalad', 'Ari': 'Jäär',
            'Cnc': 'Vähk', 'Aqr': 'Veevalaja', 'Cap': 'Kaljukits', 'Cet': 'Vaal', 'Tri': 'Kolmnurk', 'Del': 'Delfiin', 'Lep': 'Jänes', 'Crv': 'Ronk', 'Lib': 'Kaalud', 'Oph': 'Maokandja', 'Hya': 'Hüdra', 'Eri': 'Eridanus'}
TAHENIMI = {2491: 'Siirius', 7001: 'Veega', 1708: 'Kapella', 5340: 'Arktuurus', 1713: 'Riigel', 2943: 'Prooküon', 2061: 'Betelgeuse', 1457: 'Aldebaran', 7557: 'Altair', 5056: 'Spiika', 6134: 'Antaares', 2990: 'Polluks', 7924: 'Deeneb',
            3982: 'Reegulus', 2891: 'Kastor', 424: 'Põhjanael', 15: 'Alferats', 617: 'Hamal', 1017: 'Mirfak', 936: 'Algol', 8728: 'Fomalhaut'}
# Ingliskeelse lehe nimed: tähtkujudel ladina keeles, nagu inglise keeles tavaks
KUJU_EN = dict(zip(TAHTKUJU, ('Ursa Major', 'Ursa Minor', 'Cassiopeia', 'Orion', 'Taurus', 'Gemini', 'Leo', 'Cygnus', 'Lyra', 'Aquila', 'Pegasus', 'Andromeda', 'Perseus', 'Auriga', 'Boötes', 'Corona Borealis', 'Hercules', 'Draco', 'Cepheus', 'Canis Major', 'Canis Minor', 'Virgo', 'Scorpius',
                                'Sagittarius', 'Pisces', 'Aries', 'Cancer', 'Aquarius', 'Capricornus', 'Cetus', 'Triangulum', 'Delphinus', 'Lepus', 'Corvus', 'Libra', 'Ophiuchus', 'Hydra', 'Eridanus')))
TAHT_EN = dict(zip(TAHENIMI, ('Sirius', 'Vega', 'Capella', 'Arcturus', 'Rigel', 'Procyon', 'Betelgeuse', 'Aldebaran', 'Altair', 'Spica', 'Antares', 'Pollux', 'Deneb', 'Regulus', 'Castor', 'North Star', 'Alpheratz', 'Hamal', 'Mirfak', 'Algol', 'Fomalhaut')))


def tahed(kaust):
    """Tähed, mida linnast väljas palja silmaga hästi näeb (heledus kuni 5,2) ja mis Eestis üle silmapiiri tõusevad. Rida: [otsetõus kraadides, kääne, heledus × 10, värv 0–3 sinakast oranžini]. nimed: [nimi, nimi inglise keeles, rea number]; kujud: [tähtkuju, inglise keeles, [[otsetõus, kääne] …] jooned].
    Allikad: Yale Bright Star Catalogue, 5. väljaanne (Hoffleit ja Warren 1991); tähtkujude jooned d3-celestial, © 2015 Olaf Frohn, BSD-3-Clause."""
    with urllib.request.urlopen(urllib.request.Request('http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz', headers={'User-Agent': 'avaandmete-uuendaja'}), timeout=90) as v:
        T = gzip.decompress(v.read()).decode('latin1').splitlines()
    S = []
    for r in T:
        try:
            ra = (int(r[75:77]) + int(r[77:79]) / 60 + float(r[79:83]) / 3600) * 15
            de = (int(r[84:86]) + int(r[86:88]) / 60 + int(r[88:90]) / 3600) * (-1 if r[83] == '-' else 1); m = float(r[102:107])
        except ValueError:
            continue      # mõni kataloogi rida ei ole täht
        if m > 5.2 or de < -34:
            continue
        try:
            bv = float(r[109:114])
        except ValueError:
            bv = .3
        S.append([int(r[:4]), round(ra, 2), round(de, 2), round(m * 10), 0 if bv < 0 else 1 if bv < .45 else 2 if bv < 1 else 3])
    S.sort(key=lambda s: s[3])
    J = json.loads(kysi('https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data/constellations.lines.json'))
    K = [[TAHTKUJU[f['id']], KUJU_EN[f['id']], [[[round(x % 360, 1), round(y, 1)] for x, y in L] for L in f['geometry']['coordinates']]] for f in J['features'] if f['id'] in TAHTKUJU]
    N = [[n, TAHT_EN[h], next(i for i, s in enumerate(S) if s[0] == h)] for h, n in TAHENIMI.items()]
    if len(K) != len(TAHTKUJU):
        raise RuntimeError('tahed: mõni tähtkuju on puudu')
    kirjuta(kaust, 'tahed', dict(allikad='Yale Bright Star Catalogue, 5th Revised Ed. (Hoffleit, Warren 1991). Constellation lines: d3-celestial, (c) 2015 Olaf Frohn, BSD-3-Clause.', nimed=N, kujud=K, read=[s[1:] for s in S]), 1400)


# ---------- Soojad triibud ----------
PAEVI = [31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def triibud(kaust):
    """Aasta, talve (detsember–veebruar) ja suve keskmine temperatuur × 10. Rida: [linn, esimene aasta, [aasta], [talv], [suvi]]; null = mõni kuu on puudu.
    Kuni 1990 NOAA kuukeskmised, mille NOAA on eri aegade võrdlemiseks ühtlustanud; alates 1991 Keskkonnaagentuuri omad. Vanad aastad ei muutu, need võtame oma failist."""
    lopp, V = TANA.year - 1, vana(kaust, 'triibud')
    if V.get('kuni') == str(lopp):
        return print('triibud: uut täisaastat ei ole')
    KOHT = (('Tallinn', 'EN000026038', 'AJHARK01', 1828), ('Tartu', 'EN000026242', 'AJTART01', 1901)); ennem = {r[0]: r for r in V.get('read', [])}; K = collections.defaultdict(dict); G = collections.defaultdict(dict)
    for r in ka(f'f_kliima_kuu?element_kood=eq.DTA08&select=jaam_kood,aasta,kuu,vaartus&jaam_kood=in.({",".join(k[2] for k in KOHT)})'):
        K[r['jaam_kood']].setdefault(r['aasta'], [None] * 12)[r['kuu'] - 1] = r['vaartus']
    if len(ennem) < len(KOHT):
        pakk = tarfile.open(fileobj=io.BytesIO(urllib.request.urlopen('https://www.ncei.noaa.gov/pub/data/ghcn/v4/ghcnm.tavg.latest.qcf.tar.gz', timeout=300).read()))
        for r in io.TextIOWrapper(pakk.extractfile(next(n for n in pakk.getnames() if n.endswith('.dat'))), 'ascii'):
            if r[:11] in {k[1] for k in KOHT}:
                G[r[:11]][int(r[11:15])] = [None if int(r[19 + 8 * m:24 + 8 * m]) == -9999 else int(r[19 + 8 * m:24 + 8 * m]) / 100 for m in range(12)]
    def kesk(L):
        return None if any(v is None for v, _ in L) else round(sum(v * p for v, p in L) / sum(p for _, p in L) * 10)
    R = []
    for linn, g, k, a in KOHT:
        kuud = lambda y: (K[k].get(y) if y >= 1991 else G[g].get(y)) or [None] * 12
        A, T, S = ([], [], []) if linn not in ennem else (ennem[linn][i][:1992 - a] for i in (2, 3, 4))      # 1991. aasta talv algab 1990. aasta detsembris
        for y in range(a + len(A), lopp + 1):
            m = kuud(y); A.append(kesk(list(zip(m, PAEVI)))); T.append(kesk([(kuud(y - 1)[11], 31), (m[0], 31), (m[1], 28.25)])); S.append(kesk([(m[i], PAEVI[i]) for i in (5, 6, 7)]))
        if A[-1] is None:
            raise RuntimeError(f'triibud: {linn} {lopp} ei ole veel täis')
        R.append([linn, a, A, T, S])
    kirjuta(kaust, 'triibud', dict(kuni=str(lopp), read=R), 2)


# ---------- Viimane öökülm ----------
def ookylm(kaust):
    """Kevade viimane päev, mil õhu madalaim temperatuur kahe meetri kõrgusel oli alla nulli. Rida: [jaam, pikkus, laius, [aasta kaupa: päevi 1. aprillist, −1 = aprillist juunini öökülma ei olnud, null = üle viie päeva on puudu]]. Jaam peab olema mõõtnud vähemalt 25 kevadel."""
    lopp = TANA.year - (TANA < datetime.date(TANA.year, 7, 3))
    if vana(kaust, 'ookylm').get('kuni') == str(lopp):
        return print('ookylm: uut kevadet ei ole')
    J, D = ilmajaamad('DTAN'), collections.defaultdict(lambda: collections.defaultdict(dict))
    for osa in korraga(lambda a: ka(f'f_kliima_paev?element_kood=eq.DTAN&aasta=gte.{a}&aasta=lte.{min(a + 5, lopp)}&kuu=in.(4,5,6)&select=jaam_kood,aasta,kuu,paev,vaartus&order=aasta,kuu,paev,jaam_kood'), range(1991, lopp + 1, 6)):
        for r in osa:
            if r['vaartus'] is not None:
                D[r['jaam_kood']][r['aasta']][{4: -1, 5: 29, 6: 60}[r['kuu']] + r['paev']] = r['vaartus']
    R = []
    for j, Y in D.items():
        L = [max([i for i, v in Y[a].items() if v < 0], default=-1) if len(Y[a]) >= 86 else None for a in range(1991, lopp + 1)]
        if sum(v is not None for v in L) >= 25:
            R.append([*J[j], L])
    if sum(r[3][-1] is not None for r in R) < 15:
        raise RuntimeError(f'ookylm: {lopp}. aasta andmed ei ole veel kohal')
    kirjuta(kaust, 'ookylm', dict(kuni=str(lopp), algus=1991, read=sorted(R)), 20)


# ---------- Tuul ----------
def tuul(kaust):
    """Kust tuul puhub: viimase kümne täisaasta tunnid jaama, kuu ja 16 ilmakaare kaupa. Rida: [jaam, pikkus, laius, [12 kuud × [16 ilmakaart põhjast päripäeva, tuulevaikus, samad tunnid 8 ilmakaarena]], keskmine m/s, tunde kokku]. Tuulevaikus on alla 1 m/s."""
    lopp = TANA.year - 1
    if vana(kaust, 'tuul').get('kuni') == str(lopp):
        return print('tuul: uut täisaastat ei ole')
    def kuu(a):
        y, m = a; V, C = collections.defaultdict(dict), collections.defaultdict(lambda: [0, 0.])
        for e in ('WD10M', 'WS10M'):
            for r in ka(f'f_kliima_tund?element_kood=eq.{e}&aasta=eq.{y}&kuu=eq.{m}&select=jaam_kood,paev,tund,vaartus&order=jaam_kood,paev,tund'):
                V[r['jaam_kood'], r['paev'], r['tund']][e] = r['vaartus']
        for (j, _, _), v in V.items():
            s, w = v.get('WD10M'), v.get('WS10M')
            if w is not None and (w < 1 or s is not None):
                q = C[j, 16 if w < 1 else round(s / 22.5) % 16]; q[0] += 1; q[1] += w
                if w >= 1: C[j, 17 + int((s + 22.5) % 360 // 45)][0] += 1
        return m, dict(C)
    J, W, S = ilmajaamad('WD10M'), collections.defaultdict(lambda: [[0] * 25 for _ in range(12)]), collections.Counter()
    for m, C in korraga(kuu, [(y, m) for y in range(lopp - 9, lopp + 1) for m in range(1, 13)], 5):
        for (j, s), (n, v) in C.items():
            W[j][m - 1][s] += n; S[j] += v
    n = {j: sum(sum(k[:17]) for k in K) for j, K in W.items()}
    kirjuta(kaust, 'tuul', dict(kuni=str(lopp), algus=lopp - 9, read=sorted([*J[j], K, round(S[j] / n[j], 2), n[j]] for j, K in W.items() if n[j] >= 60000 and j in J)), 20)


# ---------- Meretase ----------
MERI = [(41801, 'Narva-Jõesuu'), (26045, 'Kunda'), (86087, 'Loksa'), (86094, 'Pirita'), (86100, 'Paldiski'), (86101, 'Dirhami'), (86110, 'Haapsalu'), (26120, 'Heltermaa'), (26115, 'Ristna'), (26128, 'Virtsu'), (26215, 'Roomassaare'), (86120, 'Mõntu'), (26227, 'Ruhnu'), (41803, 'Pärnu'), (86031, 'Häädemeeste')]
LOOD = {'korge': ('2015-12-02', 7), 'veebr22': ('2022-02-23', 5), 'madal': ('2026-02-01', 14)}      # tormid ja madalvesi, mis lehel on: algus ja mitu päeva


def meri(jaamad, a, b):
    """{jaam: {tund: cm}} ajavahemikus a kuni b (UTC). Jaama null on 500 cm, nii saab kõrguse Eesti kõrgussüsteemi EH2000 nullist."""
    D = collections.defaultdict(dict)
    for r in ka(f'f_hydroseire?jaam_kood=in.({",".join(str(k) for k, _ in jaamad)})&aegrida_nimi=eq.WL%20avg&timeline_ts_utc=gte.{a:%Y-%m-%dT%H:00:00}&timeline_ts_utc=lt.{b:%Y-%m-%dT%H:00:00}&select=jaam_kood,timeline_ts_utc,vaartus&order=timeline_ts_utc'):
        if r['vaartus'] is not None:
            D[dict(MERI)[r['jaam_kood']]][datetime.datetime.fromisoformat(r['timeline_ts_utc'])] = r['vaartus'] - 500
    return D


def merevead(D, kesk):
    """Algandmetes on mõõtevigu (näiteks 9. detsembril 2026 näitas Dirhami üle nelja meetri). Välja jääb tund, mille näit
    1) ei mahu vahemikku −150 … 320 cm või
    2) erineb üle 60 cm sama jaama seitsme lähima tunni mediaanist ja samal ajal üle 60 cm sellest, mida näitavad neli lähimat jaama rannikul (kui need neli on omavahel 30 cm piires, piisab 40 sentimeetrist), või
    3) erineb neljast lähimast jaamast üle 130 cm;
    koos sellega kaks tundi enne ja pärast. Tormi ajal tõuseb vesi mitu tundi järjest ja mitmes jaamas korraga, seepärast tormid alles jäävad. Annab välja jäetud (jaam, tund) paarid."""
    N, X, tund = [n for _, n in MERI], set(), datetime.timedelta(hours=1)
    for n, V in D.items():
        X |= {(n, t) for t, v in V.items() if not -150 <= v <= 320}
    halb = set(X)
    for i, n in enumerate(N):
        for t, v in D.get(n, {}).items():
            naabrid = [D[N[j]][t] - kesk[N[j]] for j in sorted(range(len(N)), key=lambda j: abs(j - i)) if j != i and t in D.get(N[j], {}) and (N[j], t) not in halb][:4]
            lahedal = [D[n][q] for q in (t + k * tund for k in range(-3, 4)) if q in D[n]]
            r = abs(v - kesk[n] - statistics.median(naabrid)) if naabrid else 0; lavi = 40 if len(naabrid) == 4 and max(naabrid) - min(naabrid) <= 30 else 60
            if r > 130 or r > lavi and abs(v - statistics.median(lahedal)) > lavi:
                X.add((n, t))
    return {(n, t + k * tund) for n, t in X for k in range(-2, 3) if t + k * tund in D[n]}


def merelugu(a, b, kesk):
    """Tundide read kõigi jaamade kohta: [algustund, tunde, [[cm] või null], mitu näitu välja jäi]. Kuni kaheksatunnise lünga täidab sirgjoon."""
    D = meri(MERI, a, b); X = merevead(D, kesk); viimane = max(t for V in D.values() for t in V); n = int((min(b - datetime.timedelta(hours=1), viimane) - a).total_seconds() // 3600) + 1; O = []
    for _, j in MERI:
        L = [None if (j, t) in X else D[j].get(t) for t in (a + datetime.timedelta(hours=h) for h in range(n))]; on = [i for i, v in enumerate(L) if v is not None]
        for p, q in zip(on, on[1:]):
            if 1 < q - p <= 9:
                L[p + 1:q] = [L[p] + (L[q] - L[p]) * k / (q - p) for k in range(1, q - p)]
        if on and n - 1 - on[-1] <= 6:
            L[on[-1] + 1:] = [L[on[-1]]] * (n - 1 - on[-1])      # jaam hilineb mõne tunni: jääb viimane näit
        O.append([None if v is None else round(v) for v in L] if len(on) > n * .55 else None)
    return [int(a.replace(tzinfo=datetime.timezone.utc).timestamp() // 3600), n, O, len(X)]


def meretase(kaust):
    """Rida: [jaam, pikkus, laius, eelmise täisaasta keskmine cm]. lood: {nyyd: viimased kaheksa päeva, korge, veebr22, madal}, vt merelugu(). Lood ja aasta keskmised jäävad vanast failist, kui need on olemas."""
    V, y, D0 = vana(kaust, 'meretase'), TANA.year - 1, datetime.datetime; lood = {k: v for k, v in V.get('lood', {}).items() if k in LOOD}; L = V.get('read', [])
    if V.get('keskaasta') != y:
        A = {n: v for D in korraga(lambda j: meri([j], D0(y, 1, 1), D0(y + 1, 1, 1)), MERI) for n, v in D.items()}; kesk = {n: statistics.median(v.values()) for n, v in A.items()}; X = merevead(A, kesk)
        koht = {r['jaam_kood']: (round(r['jaam_pikkuskraad'], 4), round(r['jaam_laiuskraad'], 4)) for r in ka(f'f_hydroseire?jaam_kood=in.({",".join(str(k) for k, _ in MERI)})&aegrida_nimi=eq.WL%20avg&timeline_ts_utc=eq.{TANA - datetime.timedelta(days=3)}T00:00:00&select=jaam_kood,jaam_pikkuskraad,jaam_laiuskraad')}
        vanad = {r[0]: r for r in L}; L = []
        for k, n in MERI:
            H = [v for t, v in A[n].items() if (n, t) not in X]
            if len(H) < 7000:
                raise RuntimeError(f'meretase: {n} on {y}. aastal liiga palju lünki')
            L.append([n, *(koht.get(k) or vanad[n][1:3]), round(sum(H) / len(H))])
        print(f'meretase: {y}. aasta keskmisest jäi välja {len(X)} näitu', collections.Counter(n for n, _ in X)); lood = {}
    kesk = {r[0]: r[3] for r in L}
    for k, (a, p) in LOOD.items():
        if k not in lood:
            a = D0.fromisoformat(a); lood[k] = merelugu(a, a + datetime.timedelta(days=p), kesk)
    lopp = D0.now(datetime.timezone.utc).replace(tzinfo=None, minute=0, second=0, microsecond=0); a = D0.combine(lopp.date() - datetime.timedelta(days=7), datetime.time())
    lood['nyyd'] = merelugu(a, lopp + datetime.timedelta(hours=1), kesk); viimane = D0.fromtimestamp((lood['nyyd'][0] + lood['nyyd'][1] - 1) * 3600, datetime.timezone.utc)
    if lopp - viimane.replace(tzinfo=None) > datetime.timedelta(days=2) or sum(o is not None for o in lood['nyyd'][2]) < 9:
        raise RuntimeError(f'meretase: viimane mõõtmine {viimane:%Y-%m-%dT%H}, jaamu {sum(o is not None for o in lood["nyyd"][2])}')
    kirjuta(kaust, 'meretase', dict(kuni=f'{viimane:%Y-%m-%dT%H}', keskaasta=y, lood=lood, read=L), 15)


# ---------- Järvede sügavus ----------
TUNTUD = {'Saadjärv': 'Saadjärv', 'Peipsi järv': 'Peipsi', 'Rummu järv': 'Rummu karjäär', 'Viljandi järv': 'Viljandi järv', 'Pühajärv': 'Pühajärv', 'Võrtsjärv': 'Võrtsjärv', 'Ülemiste järv': 'Ülemiste järv'}
JARVENIMI = {'Suurjärv (Rõuge Suurjärv)': 'Rõuge Suurjärv', 'Väiku-Palkna järv': 'Väiku-Palkna', 'Mustjärv (Tsolgo Mustjärv)': 'Tsolgo Mustjärv', 'Valgjärv (Koorküla Valgjärv)': 'Koorküla Valgjärv'}


def jarved(kaust):
    """Järved, tiigid ja karjäärid, mille suurim sügavus on keskkonnaregistris. Rida: [nimi, s = seitse kõige sügavamat või t = tuntud, suurim sügavus m, keskmine sügavus m või null, pindala ha, pikkus m]. sygavused: kõigi veekogude suurimad sügavused alates suurimast."""
    A = [r for r in ka('f_veekogud?select=nimi,tyyp,vee_pindala,kesk_sygavus,max_sygavus,jv_pikkus&max_sygavus=gt.0&tyyp=in.(21,22,23)&keht_staatus=eq.Kehtiv&order=max_sygavus.desc,vee_pindala.desc')]
    J = [r for r in A if r['tyyp'] in ('22', '23')]; V = [(JARVENIMI.get(r['nimi'], r['nimi'].split(' (')[-1].rstrip(')')), 's', r) for r in J[:7]] + [(l, 't', next(r for r in J if r['nimi'] == n)) for n, l in TUNTUD.items()]
    kirjuta(kaust, 'jarved', dict(kuni=TANA.isoformat(), sygavused=[r['max_sygavus'] for r in A], read=[[n, g, r['max_sygavus'], r['kesk_sygavus'], r['vee_pindala'], r['jv_pikkus']] for n, g, r in V]), 14)


# ---------- Metsa vanus ----------
VANUS = ['...10 a'] + [f'{a}1...{a + 1}0 a' for a in range(1, 14)] + ['141...  a']; PUU = ['Mänd', 'Kask', 'Kuusk', 'Hall lepp', 'Haab', 'Sanglepp', 'Teised puuliigid']


def mets(kaust):
    """Metsaga metsamaa pindala tuhandetes hektarites enamuspuuliigi ja puistu vanuse järgi (riiklik metsainventuur). Rida: [aasta, [liik: [15 vanuseklassi: kuni 10, 11–20 … üle 140 aasta]]]. puud: liikide järjekord."""
    V = {(r['aasta'], r['enamuspuuliik'], r['filter2']): r['arvvaartus'] or 0 for r in ka('f_smi_tulemused?tabeli_number=eq.13&maakategooria=eq.Metsaga%20metsamaa&omand=is.null&majandkategooria=is.null&maakond=is.null&select=aasta,enamuspuuliik,filter2,arvvaartus')}; R = []
    for y in sorted({k[0] for k in V}):
        M = [[round(V.get((y, l, k), 0), 1) for k in VANUS] for l in PUU]; s, kokku = sum(map(sum, M)), V.get((y, None, None), 0)
        if abs(s - kokku) > kokku * .01:
            raise RuntimeError(f'mets: {y}. aasta vanuseklassid kokku {s:.0f}, tabelis {kokku:.0f}')
        R.append([y, M])
    kirjuta(kaust, 'mets', dict(kuni=str(R[-1][0]), puud=PUU, read=R), 27)


if __name__ == '__main__':
    globals()[sys.argv[1]](sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/andmed'))
