"""Toidu ja talude lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Statistikaamet (toidu bilansid, loomad, põllumajandusloendused), Euroopa Komisjon (kanakohad pidamisviisi järgi), PRIA (mesilad).
Mesilate registris on ka inimeste nimed, telefonid ja aadressid. Küsime sealt AINULT asukohti ega kirjuta neid kuhugi:
mälus loeme kokku, mitu mesilat on igas 3 km laiuses kärjes, ja faili läheb ainult see arv. Kui kärjes on üks või kaks mesilat, on failis lihtsalt „alla 3“.
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import collections, json, math, re, urllib.parse

from raha import tabel
from tervishoid import MK, TANA, kirjuta, kysi

# Kanakohad (suurim lubatud arv) kokku ja protsentides: puur, õrrekanad, vabapidamine, mahe. Euroopa Komisjoni munaturu ülevaates on see tabel ainult PDF-is,
# seepärast lisame uue aasta siia käsitsi (agriculture.ec.europa.eu, „Eggs – market situation – dashboard“, rida EE).
KANAKOHAD = {2025: (899232, 77.1, 9.8, 8.4, 4.6)}
PUURIS_2020 = (524508, 648722)      # 2020. aasta põllumajandusloendus: puurikanu ja kanu kokku


def aasta(p):
    """„juuli 2004 - juuni 2005“ on saagiaasta 2004/05, „jaanuar - detsember 2024“ on 2024."""
    y = re.findall(r'\d{4}', p); return int(y[0]) if len(y) == 1 or 'jaanuar' in p else f'{y[0]}/{y[1][2:]}'


puhas = lambda t: t.replace('*', '').strip()      # tärnid nimede lõpus viitavad märkustele ja muutuvad
on = lambda *a: lambda t: puhas(t) in a
ajal = lambda q: q.get('Vaatlusperiood') or q.get('Periood') or q['Aasta']


def bilanss(nimi, saak, vaja, sook, kordaja=1, **valik):
    """{aasta: [toodang, tarbimine, inimese kohta]}; tonnides. Rida on olemas, kui toodang ja tarbimine on mõlemad teada."""
    R = collections.defaultdict(dict)
    for q, v in tabel(nimi, Näitaja=on(saak, vaja, sook), **valik):
        R[aasta(ajal(q))][(saak, vaja, sook).index(puhas(q['Näitaja']))] = v
    return {y: [round(r[0] * kordaja), round(r[1] * kordaja), r.get(2)] for y, r in R.items() if r.get(0) and r.get(1)}


MUNAD = ('Toodang, tuhat tonni', 'Tarbimine kokku, tuhat tonni', '....tarbimine inimese kohta, tükki', 1000)


def omatoit(kaust):
    """Rida: [toidu tunnus, [[aasta või saagiaasta, toodang tonnides, tarbimine tonnides, tarbimine inimese kohta], …]]."""
    TONNI, TUHAT = ('Saak, tonni', 'Tarbimine kokku, tonni', '....tarbimine inimese kohta, kilogrammi'), ('Toodang, tuhat tonni', 'Tarbimine kokku, tuhat tonni', '....tarbimine inimese kohta, kilogrammi', 1000)
    T = {'vili': bilanss('PM20', *TONNI, Teravilja_liik=on('Nisu')), 'kartul': bilanss('PM31', *TONNI), 'koogivili': bilanss('PM33', *TONNI), 'puuvili': bilanss('PM34', *TONNI),
         **{k: bilanss('PM42', *TUHAT, Liha_liik=on(n)) for k, n in (('siga', 'Sealiha'), ('lind', 'Linnuliha'), ('veis', 'Veiseliha'))}, 'muna': bilanss('PM45', *MUNAD),
         **{k: bilanss('PM47', *TUHAT, Piimatoode=lambda t, n=n: t.startswith(n)) for k, n in (('piim', 'Värske piima tooted'), ('juust', 'Juust, k.a kohupiim'), ('voi', 'Või'))}, 'mesi': bilanss('PM29', 'Meetoodang, tonni', 'Inimtarbimine, tonni', '..tarbimine inimese kohta, kilogrammi')}
    lopp = lambda y: int(str(y)[:4]) + (len(str(y)) > 4)
    for k, r in T.items():
        if len(r) < 18 or max(map(lopp, r)) < TANA.year - 3:
            raise RuntimeError(f'omatoit: {k} on puudulik ({len(r)} aastat)')
    kuni = max(lopp(y) for r in T.values() for y in r); kirjuta(kaust, 'omatoit', dict(kuni=str(kuni), read=[[k, [[y, *r[y]] for y in sorted(r, key=lopp) if lopp(y) >= 2004]] for k, r in T.items()]), 12)


def muna(kaust):
    """munes: mune kana kohta aastas {aasta: arv}, alates 2007 (varem ainult suured farmid); soob: [aasta, mune inimese kohta]. Rida: [kood, protsent kanakohtadest]."""
    M = {int(ajal(q)): v for q, v in tabel('PM120', Näitaja=lambda t: 'munatoodang' in t, Maakond=['Eesti']) if v and int(ajal(q)) >= 2007}
    S = [(y, r[2]) for y, r in bilanss('PM45', *MUNAD).items() if r[2]]; y = max(KANAKOHAD); n, *P = KANAKOHAD[y]
    if max(M) < TANA.year - 3 or not 150 < M[max(M)] < 400 or not S:
        raise RuntimeError('muna: tabel on puudulik')
    kirjuta(kaust, 'muna', dict(kuni=str(y), kohti=n, puuris2020=round(PUURIS_2020[0] / PUURIS_2020[1] * 100), munes=sorted(M.items()), soob=max(S), read=[[3 - i, p] for i, p in enumerate(P)]), 4)


# Kärjed: alguspunkt riigi koordinaatides (L-EST97) ja kärje laius meetrites. Kärg (q, r) on kohas x = X0 + LAI * (q + r / 2), y = Y0 - LAI * sqrt(3) / 2 * r
X0, Y0, LAI = 365200, 6634100, 3000


def karg(x, y):
    r = (Y0 - y) / (LAI * math.sqrt(3) / 2); q = (x - X0) / LAI - r / 2; a, b, s = round(q), round(r), round(-q - r); d, e, f = abs(a - q), abs(b - r), abs(s + q + r)
    return (-b - s, b) if d > e and d > f else (a, -a - s) if e > f else (a, b)


def mesilased(kaust):
    """Rida: [q, r, mesilate arv]; arv 1 tähendab „alla 3“ ja `alla3` on selliste kärgede keskmine. mesi: [aasta, peresid tuhandetes, kg perelt, toodang t, kg inimese kohta]."""
    K = collections.Counter()
    for f in json.loads(kysi('https://kls.pria.ee/geoserver/wfs?' + urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', outputFormat='application/json', typeNames='pria_avalik:pria_mesilad', propertyName='geometry')), aeg=100))['features']:
        if f['geometry']:
            K[karg(*f['geometry']['coordinates'][:2])] += 1
    n, V = sum(K.values()), [v for v in K.values() if v < 3]
    if n < 3000 or not V:
        raise RuntimeError(f'mesilased: mesilaid ainult {n}')
    B = collections.defaultdict(dict); N = ['Mesilasperede arv aastavahetusel', 'Mett keskmiselt ühelt', 'Meetoodang', '..tarbimine inimese kohta']
    for q, v in tabel('PM29'):
        i = next((i for i, a in enumerate(N) if q['Näitaja'].startswith(a)), None)
        if i is not None and v is not None:
            B[aasta(ajal(q))][i] = v
    M = [[y, *[r.get(i) for i in range(4)]] for y, r in sorted(B.items(), key=lambda t: str(t[0])) if r.get(1)]
    if len(M) < 20 or None in M[-1]:
        raise RuntimeError('mesilased: meetabel on puudulik')
    kirjuta(kaust, 'mesilased', dict(kuni=TANA.isoformat(), alus=[X0, Y0, LAI], kokku=n, alla3=round(sum(V) / len(V), 2), mesi=M, read=[[*k, v if v > 2 else 1] for k, v in sorted(K.items())]), 1200)


SUURUS = [('5 ', '5-'), ('10 ', '10-'), ('20 ', '20-', '30 ', '30-'), ('50 ', '50-'), ('100 ', '300 ', '500 ', 'Vähemalt 1000', '>=100')]


def talud(kaust):
    """Tootjad kasutatava põllumajandusmaa suuruse järgi. Rida: [aasta, [[tootjaid, hektareid] viie suuruse kaupa], [tootjaid kokku, hektareid kokku]]."""
    def rida(L):      # L: [(on hektarid, suurus, väärtus)]
        R = [[round(sum(v or 0 for h, s, v in L if h == i and s.startswith(k))) for i in (0, 1)] for k in SUURUS]; K = [round(next(v for h, s, v in L if h == i and s == 'Kokku')) for i in (0, 1)]
        if min(map(min, R)) < 200 or sum(r[1] for r in R) > K[1] or sum(r[1] for r in R) < K[1] * .85:
            raise RuntimeError('talud: suuruste tabel on muutunud')
        return [R, K]
    Y = collections.defaultdict(list); maa = lambda t: t in ('Majapidamiste arv', 'Kasutatav põllumajandusmaa, ha', 'Põllumajandusmaa, ha'); suurus = lambda q: next(v for k, v in q.items() if 'suurusklass' in k)
    for q, v in tabel('PLY25', Näitaja=maa, Maakond=['Kogu Eesti']):
        Y[2001].append((int('maa,' in q['Näitaja']), suurus(q), v))
    for q, v in tabel('PMS143', Näitaja=maa):
        Y[int(ajal(q))].append((int('maa,' in q['Näitaja']), suurus(q), v))
    kirjuta(kaust, 'talud', dict(kuni=str(max(Y)), read=[[y, *rida(L)] for y, L in sorted(Y.items())]), 4)


def kari(kaust):
    """Loomi aasta lõpus, tuhandetes. Rida: [liik, algusaasta, [Eesti aastate kaupa], maakondade algusaasta, [[15 maakonda] aastate kaupa]]. rahvas: [aasta, inimesi maakondades selle aasta 1. jaanuaril]; see on sama hetk mis loomade arv eelmise aasta lõpus."""
    L = []; MKN = [m + ' maakond' for m in MK]
    for k, n in (('veis', 'Veised'), ('piim', 'Piimalehmad')):
        D = collections.defaultdict(dict)
        for q, v in tabel('PM09', Liik=[n], Vaatlusperiood=lambda t: t.endswith('IV kvartal')):
            D[int(q['Vaatlusperiood'][:4])][q['Maakond']] = v
        Y = sorted(y for y, d in D.items() if d.get('Eesti')); Z = [y for y in Y if all(D[y].get(m) is not None for m in MKN)]
        if Y != list(range(Y[0], Y[-1] + 1)) or Z != list(range(Z[0], Y[-1] + 1)) or len(Z) < 20:
            raise RuntimeError(f'kari: {n}, mõni aasta on puudu')
        L.append([k, Y[0], [D[y]['Eesti'] for y in Y], Z[0], [[D[y][m] for m in MKN] for y in Z]])
    b = L[0][1] + len(L[0][2]) - 1; R = collections.defaultdict(dict)
    for q, v in tabel('RV0291U', Näitaja=['Rahvaarv'], Elukoht=lambda t: t.upper().endswith(' MAAKOND')):
        R[int(q['Aasta'])][q['Elukoht'].upper()] = v
    y = max(y for y in R if y <= b + 1)      # rahvaarv avaldatakse loomade arvust hiljem: siis jääb leht seni eelmise aasta juurde
    kirjuta(kaust, 'kari', dict(kuni=str(b), rahvas=[y, [round(R[y][m.upper()]) for m in MKN]], read=L), 2)


def koik(kaust):
    vead = []
    for f in (omatoit, muna, mesilased, talud, kari):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {str(e)[:160]}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
