"""Turvalisuse lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Päästeameti statistika (opendata.smit.ee/paa, CC BY-NC-ND 4.0), Politsei- ja Piirivalveameti avaandmed (opendata.smit.ee/ppa, CC BY-SA 3.0), Keskkonnaagentuuri päevaandmed (keskkonnaandmed.envir.ee) ja Statistikaameti rahvaarv.
Pettuste kahju on uuringust käsitsi kirja pandud ega uuene ise.
Failidesse lähevad ainult koondarvud: ühegi juhtumi kohta, aega ega osalisi siin ei ole. Varjumiskohad on eraldi failis varju.json (uuenda.py funktsioon varju).
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import collections, csv, datetime, email.utils, io, json, os, re, sys, time, urllib.error, urllib.request, zipfile

from loodusandmed import ka
from raha import tabel
from tervishoid import TANA, kirjuta, kysi, lest

SMIT = 'https://opendata.smit.ee/'
VALLAD = sorted(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/rahvastik/piirid.json'), encoding='utf-8'))['k'])
# Varasemad linnad ja vallad, mille nimi on andmetes alles, ja praegune omavalitsus. Toila vald on lehe kaardil Jõhvi vallaga koos
NYYD = {v: uus for uus, L in {'Valga vald': 'Valga linn', 'Jõhvi vald': 'Jõhvi linn|Toila vald', 'Saaremaa vald': 'Kuressaare linn|Lümanda vald', 'Rapla vald': 'Rapla linn', 'Lüganuse vald': 'Kiviõli linn|Püssi linn', 'Tapa vald': 'Tapa linn|Tamsalu linn', 'Põlva vald': 'Põlva linn', 'Jõgeva vald': 'Jõgeva linn', 'Türi vald': 'Türi linn', 'Elva vald': 'Elva linn', 'Lääne-Harju vald': 'Paldiski linn', 'Saue vald': 'Saue linn', 'Tori vald': 'Sindi linn', 'Viru-Nigula vald': 'Kunda linn|Aseri vald', 'Anija vald': 'Kehra linn', 'Tõrva vald': 'Tõrva linn',
        'Põltsamaa vald': 'Põltsamaa linn', 'Otepää vald': 'Otepää linn', 'Räpina vald': 'Räpina linn', 'Mulgi vald': 'Karksi-Nuia linn|Abja-Paluoja linn|Mõisaküla linn', 'Mustvee vald': 'Mustvee linn', 'Hiiumaa vald': 'Kärdla linn', 'Saarde vald': 'Kilingi-Nõmme linn', 'Lääneranna vald': 'Lihula linn', 'Antsla vald': 'Antsla linn', 'Põhja-Sakala vald': 'Võhma linn|Suure-Jaani linn', 'Peipsiääre vald': 'Kallaste linn'}.items() for v in L.split('|')}
vald = lambda n: NYYD.get(n, n)


def read(tekst, eraldaja='\t'):
    return csv.DictReader(io.StringIO(tekst), delimiter=eraldaja)


def paaste(nimi, vahemalt):
    """Päästeameti statistika fail: (read, viimane täis päev). Faili teeb amet igal hommikul."""
    d = json.loads(kysi(f'{SMIT}paa/{nimi}.json', aeg=150)); a = re.fullmatch(r'(\d\d)\.(\d\d)\.(\d{4})', d['meta']['laadimise_kpv'])
    if len(d['statistics']) < vahemalt:
        raise RuntimeError(f'{nimi}: ridu ainult {len(d["statistics"])}')
    return d['statistics'], (datetime.date(int(a[3]), int(a[2]), int(a[1])) - datetime.timedelta(1)).isoformat()


def fail(tee, katseid=3):
    """Faili sisu ja päev, millal amet selle viimati uuendas."""
    for k in range(katseid):
        try:
            with urllib.request.urlopen(urllib.request.Request(SMIT + tee, headers={'User-Agent': 'avaandmete-uuendaja'}), timeout=150) as v:
                return v.read(), email.utils.parsedate_to_datetime(v.headers['Last-Modified']).date()
        except Exception as e:
            if k == katseid - 1 or getattr(e, 'code', 0) == 404: raise
            time.sleep(4 * 2 ** k)


def aastad(A, algus, nimi):
    if not A or sorted(A) != list(range(algus, max(A) + 1)):
        raise RuntimeError(f'{nimi}: mõni aasta on puudu')
    return sorted(A)


def pohjus(t):
    """Tulekahju põhjuse rühm: 0 elekter, 1 suitsetamine, 2 ahi, pliit ja korsten, 3 muu lahtine tuli, 4 süütamine, 5 toidu tegemine, 6 lapsed ja tuli, 7 muu või teadmata. Ameti nimekiri muutus 2021. aastal, sõnad katavad mõlemat."""
    t = t.lower()
    return 0 if 'elektri' in t and 'mootors' not in t else 1 if 'suitset' in t else 2 if 'kütte' in t or 'tahma' in t else 3 if 'lahtise' in t else 4 if 'kuritaht' in t or 'süütami' in t else 5 if 'toidu' in t else 6 if 'laste' in t else 7


def kodutuli(kaust, algus=2014):
    """Eluhoonete tulekahjud ja neis hukkunud põhjuse rühma järgi. read: iga aasta kohta kaheksa arvu, hukkunud: sama hukkunute kohta."""
    T, H = collections.defaultdict(lambda: [0] * 8), collections.defaultdict(lambda: [0] * 8); L, kuni = paaste('hoonetulekahjud', 10000); S, _ = paaste('hukkunud', 500)
    for q in L:
        if q['hoone_liik'] == 'Eluhooned' and q['aasta'] >= algus: T[q['aasta']][pohjus(q['tekkepohjus'])] += q['hoonetulekahjud']
    for q in S:
        if q['hoone_liik'] == 'eluhoone' and q['aasta'] >= algus: H[q['aasta']][pohjus(q['tekkepohjus'])] += q['hukkunuid']
    A = aastad(T, algus, 'kodutuli')
    if any(sum(T[y]) < 300 for y in A[:-1]) or any(not sum(T[y][i] for y in A[-5:]) for i in range(8)):
        raise RuntimeError('kodutuli: põhjuste nimekiri on muutunud')
    kirjuta(kaust, 'kodutuli', dict(kuni=kuni, algus=algus, read=[T[y] for y in A], hukkunud=[H[y] for y in A]), 13)


def kulutuli(kaust, algus=2014):
    """Metsa- ja maastikutulekahjud kuude kaupa. read: [omavalitsus, pindala km², 12 kuud], ruudud: [x, y, 12 kuud] 20 km ruudu kohta (L-EST97, vasak alumine nurk 20 km ühikutes), aastad: 12 kuud iga aasta kohta, tipp: kõige rohkem tulekahjusid ühel päeval."""
    F = None
    for y in (TANA.year - 1, TANA.year - 2):
        try:
            F = [fail(f'paa/csv/metsa_ja_maastikutulekahjud_{t}.csv') for t in (f'{algus}_kuni_{y}', 'jooksev_aasta')]; break
        except urllib.error.HTTPError as e:
            if e.code != 404: raise
    if not F: raise RuntimeError('kulutuli: aastate faili ei leidnud')
    R, V, A, P, nahtud = collections.defaultdict(lambda: [0] * 12), {n: [0] * 12 for n in VALLAD}, collections.defaultdict(lambda: [0] * 12), collections.Counter(), set()
    for b, _ in F:
        for q in read(b.decode('utf-8-sig')):
            if q['sundmuse_number'] in nahtud or q['maakond'] == 'Läti Vabariik': continue
            nahtud.add(q['sundmuse_number']); d = q['sundmuse_kuupaev_dt'][:10]; k = int(d[5:7]) - 1; A[int(d[:4])][k] += 1; P[d] += 1
            x, y = lest(float(q['wgs_longitude']), float(q['wgs_latitude'])); n = vald(q['kov'])
            if 360000 < x < 750000 and 6370000 < y < 6640000: R[x // 20000, y // 20000][k] += 1
            if n in V: V[n][k] += 1
    if max(A) < TANA.year - 1: raise RuntimeError('kulutuli: eelmise aasta fail puudub')      # jaanuaris võib amet uue koondfaili hiljem välja panna
    A = [A[y] for y in aastad(A, algus, 'kulutuli')]; N = sum(map(sum, A))
    if min(sum(a) for a in A[:-1]) < 300 or sum(map(sum, V.values())) < N * .97 or sum(map(sum, R.values())) < N * .97:
        raise RuntimeError('kulutuli: juhtumeid on liiga vähe või on omavalitsuste nimed muutunud')
    kirjuta(kaust, 'kulutuli', dict(kuni=(F[1][1] - datetime.timedelta(1)).isoformat(), algus=algus, aastad=A, tipp=list(P.most_common(1)[0]), read=[[n, PINDALA[n], *V[n]] for n in VALLAD], ruudud=[[*k, *v] for k, v in sorted(R.items())]), 78)


def pindala(L):
    """Omavalitsuse pindala ruutkilomeetrites kaardi piiride järgi (vahed on 100 m ühikutes)."""
    S = 0
    for q in L:
        x = y = s = 0; P = [(x := x + q[i], y := y + q[i + 1]) for i in range(0, len(q), 2)]
        for (a, b), (d, e) in zip(P, P[1:] + P[:1]): s += a * e - d * b
        S += abs(s) / 200
    return round(S)


PINDALA = {n: pindala(L) for n, L in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/rahvastik/piirid.json'), encoding='utf-8'))['k'].items()}
KUTSED = ['Avalik kord', 'Isikuvastased ja isiku põhivabaduste vastased süüteod', 'Liiklusnõuete ja sõiduki käitusnõuete rikkumine', 'Abi osutamine', 'Vargus']      # viimane rühm lehel on kõik ülejäänud liigid


def valjakutsed(kaust):
    """Politsei väljakutsed. read: kuus liiki × seitse nädalapäeva, keskmiselt ühel päeval alates `alates`; paevad: kõik väljakutsed viimase täisaasta igal päeval; aastad: [aasta, väljakutseid]; vargusi: varguse väljakutseid täisaastal."""
    N = collections.Counter(); D = {}
    for q in read(kysi(SMIT + 'ppa/csv/valjakutsed.csv', aeg=240)):
        t = q['valjakutse_kpv']; d = D.get(t) or D.setdefault(t, datetime.date(int(t[6:]), int(t[3:5]), int(t[:2]))); N[d, KUTSED.index(q['teabeliik']) if q['teabeliik'] in KUTSED else 5] += 1
    P = sorted(D.values()); P = [d for d in P if d < P[-1]]      # viimane päev on failis pooleli
    if len(P) < 700 or (P[-1] - P[0]).days + 1 != len(P) or any(not sum(N[d, i] for d in P[-60:]) for i in range(6)):
        raise RuntimeError('valjakutsed: päevi on puudu või on liigid muutunud')
    kokku = {d: sum(N[d, i] for i in range(6)) for d in P}; y = P[-1].year - (P[-1] != datetime.date(P[-1].year, 12, 31)); NP = [[d for d in P if d.weekday() == k] for k in range(7)]
    kirjuta(kaust, 'valjakutsed', dict(kuni=P[-1].isoformat(), alates=P[0].isoformat(), read=[[round(sum(N[d, i] for d in L) / len(L), 2) for L in NP] for i in range(6)], aasta=y, paevad=[kokku[d] for d in P if d.year == y],
            aastad=[[a, sum(v for d, v in kokku.items() if d.year == a)] for a in sorted({d.year for d in P})], vargusi=sum(N[d, 4] for d in P if d.year == y)), 6)


def koht(q):
    """Varguse koha rühm: 0 pood või tankla, 1 jalgratas või mopeed, 2 kodu, kelder ja hoov, 3 tänav, parkla ja sõiduk, 4 muu."""
    k = q['KohtLiik'] or ''
    return 1 if 'JALGRATTA' in (q['SyndmusLiik'] or '') + (q['SyndmusTaiendavStatLiik'] or '') else 0 if re.search('KAUPLUS|KAUBAMAJA|HULGILADU|TANKLA|APTEEK', k) else 2 if re.search('KORTER|ERAMU|KELDER|TREPI|SUVILA|KORVALHOONE|GARAAZ|TALUMAJA|KINNINE_HOOV|OUEALA', k) else 3 if re.search('TANAV|PARKLA|PARKIMISMAJA|SOIDUK|RONG|TUNNEL|JAAM|PARK', k) else 4


def vargus(kaust):
    """Registreeritud vargused. read: [omavalitsus, elanikke, kokku, pood, ratas, kodu, tänav] viimasel täisaastal; arv 1–4 on failis -1. aastad: viis rühma iga aasta kohta alates `algus`."""
    V, A, nahtud, viimane = {n: [0] * 5 for n in VALLAD}, collections.defaultdict(lambda: [0] * 5), set(), ''; L = []
    for f in ('vara_3', 'vara_2', 'vara_1'):
        z = zipfile.ZipFile(io.BytesIO(fail(f'ppa/files/{f}.zip')[0]))
        for q in csv.DictReader(io.TextIOWrapper(z.open(next(n for n in z.namelist() if n.endswith('.csv'))), encoding='utf-8-sig', errors='replace'), delimiter='\t'):
            if q['JuhtumId'] in nahtud or not q['ToimKpv']: continue
            nahtud.add(q['JuhtumId'])
            if q['ToimKpv'] <= TANA.isoformat(): viimane = max(viimane, q['ToimKpv'])
            if 'VARGUS' in (q['SyndmusLiik'] or '') + (q['SyndmusTaiendavStatLiik'] or ''): L.append((int(q['ToimKpv'][:4]), koht(q), vald(q['ValdLinnNimetus'] or '')))
    y = int(viimane[:4]) - 1
    for a, k, n in L:
        if a <= y: A[a][k] += 1
        if a == y and n in V: V[n][k] += 1
    B = aastad(A, max(min(A), y - 9), 'vargus'); N = sum(A[y]); peida = lambda v: -1 if 0 < v < 5 else v
    if N < 8000 or sum(map(sum, V.values())) < N * .97 or min(A[y][:4]) < 300:
        raise RuntimeError('vargus: juhtumeid on liiga vähe või on nimed muutunud')
    # Uuema aasta rahvaarv tuleb viimasena ja jääb kehtima; aasta alguses on olemas ainult vanem
    RV = {q['Elukoht'].strip('.'): round(v) for q, v in tabel('RV0291U', Elukoht=lambda t: t.strip('.') in V or vald(t.strip('.')) in V, Aasta=lambda t: t in (str(y), str(y + 1)), Näitaja=['Rahvaarv']) if v}; E = collections.Counter()
    for n, v in RV.items(): E[vald(n)] += v
    kirjuta(kaust, 'vargus', dict(kuni=str(y), algus=B[0], aastad=[A[a] for a in B], read=[[n, E[n], peida(sum(V[n])), *map(peida, V[n][:4])] for n in VALLAD if E[n]]), 78)


def uppumine(kaust, algus=2010):
    """Veeõnnetustes hukkunud. read: kolm veekogu liiki (järv, jõgi ja tiik; meri ja piiriveekogud; muu) × 12 kuud, kõik aastad kokku; aastad: hukkunuid igal aastal alates `algus`."""
    L, kuni = paaste('uppunud', 500); K, A = [[0] * 12 for _ in range(3)], collections.Counter()
    for q in L:
        if q['aasta'] >= algus: K[{'siseveekogu': 0, 'piir/meri': 1}.get(q['veekogu'], 2)][q['kuu'] - 1] += q['uppunuid']; A[q['aasta']] += q['uppunuid']
    if sum(K[2]) > sum(A.values()) * .2: raise RuntimeError('uppumine: veekogude nimed on muutunud')
    kirjuta(kaust, 'uppumine', dict(kuni=kuni, algus=algus, aastad=[A[y] for y in aastad(A, algus, 'uppumine')], read=K), 3)


ABI = [lambda t: 'ppus' not in t, lambda t: t == 'Tulekahju hoones', lambda t: t == 'Tulekahju metsas/maastikul', lambda t: t == 'Liiklusõnnetus', lambda t: t == 'Ohu likvideerimine']      # kõik peale õppuste ja neli liiki eraldi


def vabatahtlikud(kaust):
    """Päästesündmused, kus osales vabatahtlik komando. Paar [sündmusi, neist vabatahtlikega]; read: [omavalitsus, viis paari järjest], eesti: viis paari, aastad: kõigi sündmuste paar iga aasta kohta alates `algus`."""
    L, kuni = paaste('paastevorgustik', 40000); V, E, A = {n: [0] * 10 for n in VALLAD}, [[0, 0] for _ in ABI], collections.defaultdict(lambda: [0, 0]); LIIGID = {None: 0, 'Vabatahtlik komando': 1, 'Riiklik komando': 2}
    for q in L:
        j = LIIGID[q['komando_liik']]; n, k = q['sundmused'] or 0, vald(q['kov'])      # ilma komandota rida on kõik sündmused kokku
        if j == 2: continue
        for i, f in enumerate(ABI):
            if not f(q['valjakutse_liik']): continue
            E[i][j] += n
            if k in V: V[k][2 * i + j] += n
            if not i: A[q['aasta']][j] += n
    y = aastad(A, min(A), 'vabatahtlikud'); N = sum(v[0] for v in V.values())
    if len(y) < 3 or N < E[0][0] * .93 or any(not 0 < b < a or a < 1500 for a, b in E): raise RuntimeError('vabatahtlikud: juhtumeid on liiga vähe või on nimed muutunud')
    kirjuta(kaust, 'vabatahtlikud', dict(kuni=kuni, algus=y[0], aastad=[A[a] for a in y], eesti=E, read=[[n, *V[n]] for n in VALLAD]), 78)


JAAMAD = ['Vilsandi', 'Sõrve', 'Pakri', 'Kihnu', 'Pärnu', 'Tallinn-Harku', 'Tartu-Tõravere', 'Väike-Maarja', 'Jõhvi', 'Võru', 'Viljandi', 'Ristna']
REKORD = 48      # Ruhnu, 2.11.1969: Keskkonnaagentuuri rekordite nimekiri


def torm(kaust, algus=1991):
    """Tuulepuhangu ööpäeva suurim kiirus (element DWSX). read: [jaam, tugevaim puhang m/s, päev, päevi aastas vähemalt 15 m/s ja vähemalt 20 m/s]; paevi: mitmel päeval aastas oli kuskil Eestis puhang vähemalt 0, 1 … 40 m/s;
    kuud: päevi kuude kaupa, kui kuskil Eestis oli puhang vähemalt 25 m/s, alates `algus`. Päevi loeme viimasel kümnel täisaastal, `aastad` on nende otsad."""
    y1 = TANA.year - 1; y0 = y1 - 9; P, J = {}, collections.defaultdict(dict); q = 'f_kliima_paev?element_kood=eq.DWSX&select=jaam_nimi,aasta,kuu,paev,vaartus&'
    for t in [f'aasta=gte.{a}&aasta=lt.{min(a + 5, y0)}&vaartus=gte.20' for a in range(algus, y0, 5)] + [f'aasta=eq.{a}&vaartus=not.is.null' for a in range(y0, TANA.year + 1)]:
        for r in ka(q + t):
            d, v = (r['aasta'], r['kuu'], r['paev']), float(r['vaartus']); J[r['jaam_nimi']][d] = v; P[d] = max(P.get(d, 0), v)
        time.sleep(.5)
    V = [v for d, v in P.items() if y0 <= d[0] <= y1]; L = []
    if len(V) < 3600 or max(P.values()) > REKORD: raise RuntimeError('torm: päevi on puudu või on uus rekord, siis tuleb lehe pealkiri üle vaadata')
    for n in JAAMAD:
        Z = [v for d, v in J[n].items() if y0 <= d[0] <= y1]; m = min(J[n], key=lambda d: (-J[n][d], d))
        if len(Z) < 3000: raise RuntimeError(f'torm: jaamas {n} on mõõtmisi liiga vähe')
        L.append([n, J[n][m], '%d-%02d-%02d' % m, *(round(sum(v >= k for v in Z) / len(Z) * 365.25, 1) for k in (15, 20))])
    kirjuta(kaust, 'torm', dict(kuni='%d-%02d-%02d' % max(P), algus=algus, aastad=[y0, y1], jaamu=len({n for n in J if any(y0 <= d[0] <= y1 for d in J[n])}), paevi=[round(sum(v >= k for v in V) / 10, 1) for k in range(41)], kuud=[sum(v >= 25 and d[1] == k for d, v in P.items()) for k in range(1, 13)], read=L), 12)


# Siseministeeriumi tellitud uuring „Teaduspõhine lähenemine kelmuste ennetamiseks Eestis“ (detsember 2026), tabel 1: politseis registreeritud juhtumid ja hinnatud kahju eurodes.
# Järjekord: kõnekelmus, investeerimiskelmus, andmete väljapetmine, ärikirjakelmus, armukelmus. Aasta 2026 on jaanuarist oktoobrini.
KELMUSED = {2025: ([1218, 301, 1224, 36, 16], [17485173, 7529443, 6659609, 2904617, 142983], 365), 2026: ([753, 212, 671, 20, 28], [11391346, 5201043, 2561791, 2104584, 485139], 304)}


def pettus(kaust):
    """Pettuste kahju. read: [aasta, päevi, viis juhtumite arvu, viis kahjusummat]."""
    kirjuta(kaust, 'pettus', dict(kuni='2026-10-31', read=[[a, p, *n, *e] for a, (n, e, p) in KELMUSED.items()]), 2)


def koik(kaust):
    """Kõik lehed, mis ise uuenevad; ühe allika viga ei peata teisi."""
    vead = []
    for f in (kodutuli, kulutuli, valjakutsed, vargus, uppumine, vabatahtlikud, torm):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    # python3 turva.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])
