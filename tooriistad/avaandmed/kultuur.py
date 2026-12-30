"""Koolide, laulupidude, kino, muuseumide ja raamatukogude lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Statistikaamet (CC BY-SA 4.0), Eesti Filmi Instituudi edetabelid (filmi.ee) ja Eesti Laulu- ja Tantsupeo Sihtasutuse laulupidude tabel. Koolide asukohad on eraldi failis kool.json (uuenda.py funktsioon kool).
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import html, json, os, re, sys

from raha import tabel
from tervishoid import MK, kirjuta, kysi

VALLAD = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/rahvastik/piirid.json')
LIIDETUD = {'Toila vald': 'Jõhvi vald'}      # vald, mis on statistikas veel eraldi, aga kaardil juba teise vallaga koos
FILMID = 'https://filmi.ee/tegijale/statistika/'
KOKKU = 'Mehed ja naised'


def jarjest(A, nimi):
    if not A or A != list(range(A[0], A[-1] + 1)):
        raise RuntimeError(f'{nimi}: mõni aasta on puudu')
    return A


def koolid(kaust, alates=1980, haldusreform=2018):
    """Üldhariduskoolide arv. read: [aasta, koole] alates 1980; ennem: üksikud varasemad aastad; mk: koole maakonnas alates 2018 (2017. aasta reform muutis piire); vaikesed: kolm kõige väiksema õpilaste arvuga valda."""
    N = {int(q['Vaatlusperiood']): round(v) for q, v in tabel('HT14', Õppeasutuse_tüüp=['Üldhariduskoolid kokku']) if v}
    A = jarjest(sorted(a for a in N if a >= alates), 'koolid')
    M = {(q['Maakond'].strip('.').removesuffix(' maakond'), int(q['Vaatlusperiood'])): round(v) for q, v in tabel('HT122', Maakond=lambda t: re.fullmatch(r'\.\.\S+ maakond', t), Õppeasutuse_tüüp=['Üldhariduskoolid kokku']) if v}
    B = range(haldusreform, A[-1] + 1); O = tabel('HT51U', Klass=['Klassid kokku'], Näitaja=['Õpilased'], Haldusüksus=lambda t: t.startswith('..')); y = max(q['Aasta'] for q, v in O if v)
    V = sorted((round(v), q['Haldusüksus'].strip('.')) for q, v in O if v and q['Aasta'] == y)
    if len(V) < 70:
        raise RuntimeError('koolid: valdade õpilased puudu')
    kirjuta(kaust, 'koolid', dict(kuni=str(A[-1]), read=[[a, N[a]] for a in A], ennem=[[a, N[a]] for a in (1940, 1970)], mkalgus=haldusreform, mk=[[M[m, a] for a in B] for m in MK], opilased=int(y), vaikesed=[[n, v] for v, n in V[:3]]), 40)


# Eesti Laulu- ja Tantsupeo Sihtasutuse tabel „Üldlaulupeod“: aasta, linn, koore ja orkestreid, esinejaid. Uue peo rea lisame käsitsi.
# Kahtlased: tabelis tärniga aastad, mille arv võib sihtasutuse sõnul olla propaganda pärast liiga suur. 2025: korraldaja teade kohe pärast pidu; sihtasutuse ajalooleht annab 31 817.
PEOD = '''1869 Tartu 51 845|1879 Tartu 64 1227|1880 Tallinn 48 782|1891 Tartu 179 2700|1894 Tartu 263 3951|1896 Tallinn 410 5681|1910 Tallinn 527 10000|1923 Tallinn 386 10562|1928 Tallinn 436 15049|1933 Tallinn 500 16500
1938 Tallinn 569 17501|1947 Tallinn 703 25760|1950 Tallinn 1106 31907|1955 Tallinn 893 30321|1960 Tallinn 875 29273|1965 Tallinn 690 25806|1969 Tallinn 771 30230|1975 Tallinn 641 28537|1980 Tallinn 627 28969
1985 Tallinn 677 26437|1990 Tallinn 690 28922|1994 Tallinn 817 25802|1999 Tallinn 856 24875|2004 Tallinn 850 22759|2009 Tallinn 913 28166|2014 Tallinn 1046 30164|2019 Tallinn 1020 33183|2025 Tallinn 990 32022'''


def laulupeod(kaust):
    """Ühekordne fail: rida on [aasta, 1 kui Tartus, koore ja orkestreid, esinejaid]. Ei uuene ise."""
    R = [r.split() for r in re.split(r'[|\n]', PEOD)]
    kirjuta(kaust, 'laulupeod', dict(kuni=R[-1][0], kahtlased=[1947, 1950, 1955], read=[[int(a), int(k == 'Tartu'), int(n), int(e)] for a, k, n, e in R]), 28)


KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember']
NIMED = {'Klassikokkutulek 1': 'Klassikokkutulek'}
AASTA = {'Seltsimees laps': 2018}      # instituudi tabelis on hilisem kuupäev, film jõudis kinno 2018. aasta märtsis


def edetabel(leht, mitu):
    """Instituudi tabel: ([nimi, kinno jõudmise aasta, vaatajaid], lehe tekst)."""
    s = kysi(FILMID + leht + '/'); puhas = lambda t: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t))).strip()
    R = [[puhas(c) for c in re.findall(r'<td[^>]*>(.*?)</td>', r, re.S)] for r in re.findall(r'<tr.*?</tr>', s, re.S)]; L = []
    for r in R:
        if len(r) >= 4 and r[0].isdigit() and (d := re.fullmatch(r'\d\d\.\d\d\.(\d{4})', r[2])):
            n = re.sub(r' ehk .*', '', NIMED.get(r[1], r[1])); L.append([n, AASTA.get(n, int(d[1])), int(re.sub(r'\D', '', r[3]))])
    if len(L) < mitu or any(a[2] < b[2] for a, b in zip(L[:mitu], L[1:mitu])) or min(q[2] for q in L[:mitu]) < 30000:
        raise RuntimeError(f'kino: tabel {leht} ei ole enam endise kujuga')
    return L[:mitu], puhas(re.sub(r'<(script|style).*?</\1>', '', s, flags=re.S))


def kino(kaust):
    """Vaadatuimad filmid alates 1990. aastatest. read: Eesti filmid [nimi, aasta, vaatajaid]; koik: kõik filmid, lõpus 1, kui film on Eesti oma; aasta, kylastusi (tuhat), sajale (100 elaniku kohta), pilet (eurot), eesti: kinoskäik kõige uuemal aastal."""
    E, t = edetabel('eesti-film-top-20', 20); K, u = edetabel('ule-100-000-vaataja', 10); a = re.search(r'(\d\d)\.(\d\d)\.(\d{4}) seisuga', t); b = re.search(r'Tabel uuendatud (\d{4}) (' + '|'.join(KUUD) + ')', u)
    if not a or not b:
        raise RuntimeError('kino: tabeli kuupäeva ei leidnud')
    V = {}
    for q, v in tabel('KU07', Näitaja=['Eesti filmid', 'Kinokülastused, tuhat', 'Kinokülastusi 100 elaniku kohta', 'Keskmine piletihind, eurot']):
        if v is not None: V.setdefault(int(q['Aasta']), {})[q['Näitaja']] = v
    y = max(y for y, d in V.items() if len(d) == 4); d = V[y]; oma = {q[0] for q in E}
    kirjuta(kaust, 'kino', dict(kuni=f'{a[3]}-{a[2]}-{a[1]}', koikseis=f'{b[1]}-{KUUD.index(b[2]) + 1:02d}', read=E, koik=[[*q, 1] if q[0] in oma else q for q in K],
            aasta=y, kylastusi=d['Kinokülastused, tuhat'], sajale=d['Kinokülastusi 100 elaniku kohta'], pilet=d['Keskmine piletihind, eurot'], eesti=round(d['Eesti filmid'])), 20)


def muuseumid(kaust):
    """Muuseumid maakonniti. Rida on aasta: 16 kohta (Eesti ja 15 maakonda), igaühel [muuseume, esemeid (tuhat), külastusi (tuhat), külastusi 1000 elaniku kohta]. Viimane on meie arvutus aasta keskmise rahvaarvu järgi."""
    puhas = lambda t: re.sub(r' maakond$', '', t.strip('.*'), flags=re.I); koht = {'Kogu Eesti': 0, **{m: i + 1 for i, m in enumerate(MK)}, **{m.upper(): i + 1 for i, m in enumerate(MK)}}; N = ['Muuseumid', 'Museaalide arv, tuhat säilikut', 'Külastused, tuhat']
    oma = lambda t: puhas(t) in koht and not t.startswith('..')
    rahvas = {(koht[puhas(q['Elukoht'])], int(q['Aasta'])): v for q, v in tabel('RV028U', Elukoht=oma, Sugu=[KOKKU]) if v}; algul = {(koht[puhas(q['Maakond'])], int(q['Aasta'])): v for q, v in tabel('RV022', Maakond=oma, Sugu=[KOKKU], Vanuserühm=['Vanuserühmad kokku']) if v}
    inimesi = lambda k, y: rahvas.get((k, y)) or (algul[k, y] + algul[k, y + 1]) / 2; T = {(int(q['Aasta']), koht[puhas(q['Maakond'])], N.index(q['Näitaja'])): v for q, v in tabel('KU054', Maakond=oma, Näitaja=N)}
    A = jarjest(sorted({y for (y, k, n), v in T.items() if n == 2 and k == 0 and v}), 'muuseumid'); arv = lambda v: v if v is None or v % 1 else int(v)
    R = [[[arv(T.get((y, k, n))) for n in range(3)] + [round(T[y, k, 2] * 1e6 / inimesi(k, y)) if T.get((y, k, 2)) is not None else None] for k in range(16)] for y in A]
    if sum(q[3] is None for q in R[-1]):
        raise RuntimeError('muuseumid: viimase aasta külastused on puudu')
    kirjuta(kaust, 'muuseumid', dict(kuni=str(A[-1]), algus=A[0], read=R), 31)


def raamatukogud(kaust):
    """Rahvaraamatukogud omavalitsuste kaupa. Rida: [nimi, raamatukogusid, teavikuid, lugejaid, laenutusi, elanikke (aasta alguse ja lõpu keskmine)]; eesti: sama kogu Eesti kohta ilma nimeta; aastad: raamatukogude arv alates 1990."""
    N = ['Raamatukogud', 'Fondi suurus, arvestusüksust', 'Lugejad', 'Laenutused, arvestusüksust']; P = 'Piirkond/Haldusüksus'; vald = lambda t: t == 'Kogu Eesti' or re.search(r'^\.\.(Tallinn|[^.].* (vald|linn))$', t); nimed = list(json.load(open(VALLAD, encoding='utf-8'))['k'])
    K = tabel('KU017', Näitaja=N, **{'Piirkond_Haldusüksus': vald}); y = max(q['Aasta'] for q, v in K if v); S = {}
    for q, v in K:
        if q['Aasta'] != y or v is None: continue
        n = q[P].strip('.'); n = LIIDETUD.get(n, n); S.setdefault(n, [0] * 5)[N.index(q['Näitaja'])] += round(v)
    R = {(q['Elukoht'].strip('.'), q['Aasta']): v or 0 for q, v in tabel('RV0291U', Elukoht=vald, Aasta=[y, str(int(y) + 1)], Näitaja=['Rahvaarv'])}
    for (n, a), v in R.items():
        if LIIDETUD.get(n, n) in S: S[LIIDETUD.get(n, n)][4] += v / 2
    E = S.pop('Kogu Eesti')
    if set(S) != set(nimed) or any(min(q[0], q[2], q[4]) <= 0 for q in S.values()):
        raise RuntimeError('raamatukogud: omavalitsused on muutunud: ' + ', '.join(set(S) ^ set(nimed)))
    A = sorted((int(q['Aasta']), round(v)) for q, v in tabel('KU01', Näitaja=['Raamatukogud']) if v); rida = lambda q: [*q[:4], round(q[4])]
    kirjuta(kaust, 'raamatukogud', dict(kuni=y, eesti=rida(E), aastad=A, read=[[n, *rida(S[n])] for n in nimed]), 78)


def koik(kaust):
    """Kõik lehed, mis ise uuenevad; ühe allika viga ei peata teisi."""
    vead = []
    for f in (koolid, kino, muuseumid, raamatukogud):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    # python3 kultuur.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])
