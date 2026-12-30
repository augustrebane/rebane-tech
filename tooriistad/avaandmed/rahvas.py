"""Teema „Inimesed ja pered" andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikas: Statistikaamet (CC BY-SA 4.0). Rahvaloenduste lehed (kylarahvas, emakeel, usk, linnarahvas) ja ajakasutuse leht (paevakava) uuenevad alles uue loenduse või uuringuga,
neid `koik` ei kutsu. Üksikute inimeste andmeid siin ei ole ja arv 1–4 läheb faili märgiga -1. Kui tabel on ootamatult muutunud, tuleb viga ja vana fail jääb alles.
"""
import json, os, re, sys

from raha import KUUD, tabel
from tervishoid import MK, kirjuta

SIIN = os.path.dirname(os.path.abspath(__file__))
KYLAD = os.path.join(SIIN, '../../eestiavaandmed/kula/kylad.json')
MEHED, NAISED, KOKKU = 'Mehed', 'Naised', 'Mehed ja naised'
LIIDETUD = {'Toila vald': 'Jõhvi vald'}      # vallad, mis on pärast loendust ühinenud


def kontroll(tingimus, tekst):
    if not tingimus:
        raise RuntimeError(tekst)


def sinuvanused(kaust):
    """Rida: [vanus, mehi, naisi] aasta alguses, viimane rida on 100 ja vanemad; synnid: [aasta, Eestis sündinuid]."""
    vanus = lambda t: re.fullmatch(r'\d+|100 ja vanemad', t); R = tabel('RV0212', Vanus=vanus, Näitaja=['Rahvaarv, 1. jaanuar'], Sugu=[MEHED, NAISED]); y = max(q['Aasta'] for q, v in R if v)
    V = {(int(q['Vanus'].split()[0]), q['Sugu']): v for q, v in R if q['Aasta'] == y}; read = [[a, round(V[a, MEHED]), round(V[a, NAISED])] for a in range(101)]
    kontroll(min(m + n for _, m, n in read) > 50 and 1e6 < sum(m + n for _, m, n in read) < 2e6, 'sinuvanused: elanike arv on imelik')
    S = sorted((int(q['Aasta']), round(v)) for q, v in tabel('RV10', Sünnikuu=['Kuud kokku']) if v); kontroll(len(S) > 90 and min(v for _, v in S) > 5000, 'sinuvanused: sündide arv on imelik')
    kirjuta(kaust, 'sinuvanused', dict(kuni=y, read=read, synnid=S), 101)


def pulmad(kaust):
    """Rida alates 1970. aastast: [aasta, abiellus paare, lahutas paare, pruudi ja peigmehe keskmine vanus esimest korda abielludes, [abielud 12 kuu kaupa]]."""
    v = {(q['Aasta'], q['Sugu']): x for q, x in tabel('RV048', Näitaja=['Keskmine vanus esmasabiellumisel']) if x}; k = {(q['Aasta'], q['Abiellumiskuu']): x for q, x in tabel('RV262', Abielu_tüüp=['Abielusid kokku'])}
    n = {(q['Aasta'], q['Näitaja']): x for q, x in tabel('RV047', Näitaja=['Abielusid kokku', 'Lahutusi kokku'])}; read = []
    for y in sorted({a for a, _ in v if a >= '1970'}):
        r = [n.get((y, 'Abielusid kokku')), n.get((y, 'Lahutusi kokku'))]; K = [k.get((y, m)) for m in KUUD]
        if None in r or None in K or (y, NAISED) not in v or (y, MEHED) not in v: continue      # aasta on tabelites alles poolik
        kontroll(sum(K) == k[y, 'Kuud kokku'] and 15 < v[y, NAISED] < v[y, MEHED] < 45, f'pulmad: {y}. aasta arvud ei klapi'); read.append([int(y), *map(round, r), v[y, NAISED], v[y, MEHED], [round(x) for x in K]])
    kontroll(read and read[0][0] == 1970 and read[-1][0] - 1970 == len(read) - 1, 'pulmad: mõni aasta on vahelt puudu'); kirjuta(kaust, 'pulmad', dict(kuni=str(read[-1][0]), read=read), 56)


def yksi(kaust):
    """Rida: [aasta, [leibkondi sajast: 1, 2, 3, 4, 5 või rohkem inimest], ühe inimese leibkondi, leibkondi kokku (tuhat)]; rahvas: elanikke viimase aasta alguses."""
    S = ['1 liige', '2 liiget', '3 liiget', '4 liiget', 'Vähemalt 5 liiget']; R = {}
    for q, v in tabel('LEM04'): R.setdefault(q['Vaatlusperiood'], {})[q['Näitaja'][:16], q['Leibkonna suurus']] = v
    read = [[int(y), [r['Leibkondade osat', s] for s in S], r['Leibkondade arv,', S[0]], r['Leibkondade arv,', 'Kokku']] for y, r in sorted(R.items()) if None not in r.values()]
    kontroll(all(99 < sum(r[1]) < 101 and abs(r[2] / r[3] * 100 - r[1][0]) < .3 for r in read) and read[-1][0] - read[0][0] == len(read) - 1, 'yksi: osad ei anna kokku sadat')
    y = str(read[-1][0]); rahvas = [v for _, v in tabel('RV0212', Vanus=['Kokku'], Näitaja=['Rahvaarv, 1. jaanuar'], Sugu=[KOKKU], Aasta=[y])][0]; kirjuta(kaust, 'yksi', dict(kuni=y, rahvas=rahvas and round(rahvas), read=read), 27)


def kolimine(kaust):
    """Rida: ühest maakonnast teistesse kolimisi viimasel aastal, järjekord mõlemas suunas nagu MK."""
    K = tabel('RVR07', Sugu=[KOKKU], Lähtemaakond=lambda t: 'maakonnast' in t, Sihtmaakond=lambda t: 'maakonda' in t); y = max(q['Aasta'] for q, v in K if v)
    V = {(q['Lähtemaakond'].split(' ')[0], q['Sihtmaakond'].split(' ')[0]): round(v or 0) for q, v in K if q['Aasta'] == y}; read = [[0 if a == b else V[a, b] for b in MK] for a in MK]
    kontroll(len(V) in (210, 225) and min(sum(r) for r in read) > 50 and min(map(sum, zip(*read))) > 50, 'kolimine: tabel on muutunud'); kirjuta(kaust, 'kolimine', dict(kuni=y, read=read), 15)


def peidus(v):
    """Väike arv ei lähe faili täpselt: -1 on 1–4 inimest, -2 on avaldamata arv."""
    return -2 if v is None else -1 if 0 < v < 5 else round(v)


def asulad():
    """Rahvaloenduste elanike arvud [2000, 2011, 2021]: kohanumbri järgi, (valla ja nime) järgi ning valdade ja linnade kaupa."""
    A = ['2000', '2011', '2021']; T, vald, KOOD, NIMI, LINN = {}, None, {}, {}, {}
    for q, v in tabel('RLV003', Sugu=[KOKKU], Vanuserühm=['Vanuserühmad kokku'], Aasta=A): T.setdefault(q['Elukoht'], {})[q['Aasta']] = v
    for t, r in T.items():
        r = [r[a] for a in A]
        if re.match(r'\.\.[^.]', t): vald = LIIDETUD.get(t[2:], t[2:]); LINN[vald] = r
        elif m := re.match(r'\.{4}(\d{4}) (.+)', t): n = m[2].split('/')[0].strip(); KOOD[m[1]] = r; NIMI[vald, n] = NIMI[vald, re.sub(r' (küla|alevik|alev|linn)$', '', n)] = r
    kontroll(len(KOOD) > 4600, 'RLV003: külasid on vähe'); return KOOD, NIMI, LINN


def kylarahvas(kaust):
    """Rida: [koha tunnus failis kula/kylad.json, elanikke 2000, 2011, 2021]; linnad: samad arvud kahe linna kohta, mida selles failis ei ole. Tabelis on 2017. aasta külad."""
    KOOD, NIMI, LINN = asulad(); D = json.load(open(KYLAD, encoding='utf-8')); read, puudu = [], []
    for kood, nimi, liik, ov, *_ in D['read']:
        kov = D['ov'][ov][0]; r = KOOD.get('9202' if (nimi, kov) == ('Koplimetsa', 'Rae vald') else kood) or NIMI.get((kov, f'{nimi} {liik}')) or NIMI.get((kov, nimi)) or (LINN.get(kov) if liik == 'linn' and kov == nimi + ' linn' else None)      # Koplimetsa oli loenduse ajal Veneküla
        read.append([kood, *map(peidus, r)]) if r else puudu.append(f'{nimi} ({kov})')
    kontroll(len(puudu) < 12, 'kylarahvas: vasteta ' + ', '.join(puudu)); print('tabelis ei ole:', ', '.join(puudu))
    kirjuta(kaust, 'kylarahvas', dict(kuni='2021', linnad=[[n, *map(peidus, LINN[k])] for n, k in (('Tallinn', 'Tallinn'), ('Kohtla-Järve', 'Kohtla-Järve linn'))], read=read), 4650)


# Linnade elanikud 1881, 1897, 1922, 1934, 1959, 1970, 1979 ja 1989 (0: arvu ei ole). Allikas: Statistikaamet, lehed „Rahvastik maakondades ja linnades" ning „Rahvastik rajoonides
# ja linnades" (stat.ee/et/rahvastik-maakondades-ja-linnades-<aasta>), võetud 30.12.2026. Suurema linna reas olnud Kiviõli, Sindi ja Maardu arv on maha arvatud; Kingissepa on Kuressaare.
LINNAD = """
Tallinn 542200 6589800 50488 64572 122419 137792 281714 369583 441800 483369
Paldiski 505400 6580700 933 900 1053 851 3387 6907 7311 7690
Paide 589000 6528900 2000 2507 2980 3285 5834 7911 9641 10849
Haapsalu 473300 6533700 2884 3212 4251 4649 8567 11483 13035 14617
Pärnu 530600 6472500 12966 12898 18499 20334 37946 46316 49623 52389
Kuressaare 411200 6458400 3454 4603 3364 4478 9720 12140 14207 16166
Tartu 659400 6474100 29974 42308 50342 58876 74263 90459 104381 113420
Viljandi 592900 6470800 5325 7736 9400 11788 17916 20814 22368 23080
Rakvere 634200 6581800 3509 5890 7660 10027 14296 17891 19011 19822
Võru 678200 6415600 2697 4152 5077 5332 10700 15398 16767 17496
Valga 623000 6406900 0 0 9455 10842 13354 16795 18474 17722
Narva 733700 6586900 0 0 26912 23512 30381 61346 75909 84975
Tapa 610900 6570800 0 0 0 3751 8001 10037 10851 10439
Türi 581800 6520600 0 0 0 2903 5625 6275 6626 6862
Tõrva 613700 6431400 0 0 0 2599 2579 2755 3157 3546
Põltsamaa 614500 6504100 0 0 0 2609 3667 4523 4893 5207
Kohtla-Järve 682500 6589500 0 0 0 0 30020 71405 76422 81254
Kiviõli 668400 6584200 0 0 0 0 10444 11153 11050 10390
Sindi 538000 6474400 0 0 0 0 3083 3908 4428 4548
Sillamäe 712300 6591400 0 0 0 0 8210 13505 16157 20561
Kilingi-Nõmme 556600 6446800 0 0 0 0 2141 2319 2507 2504
Mõisaküla 569500 6440600 0 0 0 0 2163 1887 1618 1349
Elva 641900 6457500 0 0 0 0 4800 6365 6358 6325
Otepää 646700 6438700 0 0 0 0 2158 2424 2289 2424
Kärdla 427600 6541300 0 0 0 0 2688 2969 3426 4139
Jõgeva 638400 6515000 0 0 0 0 2496 3644 5389 7035
Mustvee 669200 6527800 0 0 0 0 2325 2227 2087 1994
Jõhvi 694300 6585900 0 0 0 0 10502 0 0 0
Keila 522200 6575800 0 0 0 0 3032 5574 7194 10072
Kunda 643200 6600100 0 0 0 0 3776 5226 4828 5037
Kallaste 682800 6507700 0 0 0 0 1668 1604 1431 1361
Suure-Jaani 585300 6490000 0 0 0 0 1713 1610 1653 1503
Antsla 650100 6413300 0 0 0 0 2453 2211 1952 1688
Maardu 555000 6593200 0 0 0 0 0 0 0 16052
Kehra 575500 6579200 0 0 0 0 0 0 0 0
Saue 531500 6576800 0 0 0 0 0 0 0 0
Püssi 672900 6585000 0 0 0 0 0 0 0 0
Narva-Jõesuu 728100 6597100 0 0 0 0 0 0 0 0
Tamsalu 620800 6560700 0 0 0 0 0 0 0 0
Põlva 681000 6440500 0 0 0 0 0 0 0 0
Räpina 703600 6446000 0 0 0 0 0 0 0 0
Lihula 490000 6506000 0 0 0 0 0 0 0 0
Rapla 546200 6541100 0 0 0 0 0 0 0 0
Abja-Paluoja 579500 6444900 0 0 0 0 0 0 0 0
Karksi-Nuia 591300 6442100 0 0 0 0 0 0 0 0
Võhma 590100 6500900 0 0 0 0 0 0 0 0
Loksa 596800 6606700 0 0 0 0 0 0 0 0
"""


def linnarahvas(kaust):
    """Rida: [linn, x, y, [elanikke igal loendusel]]; aastad 1881–1989 on nimekirjast, 2000–2021 tabelist RLV003."""
    _, NIMI, LINN = asulad(); L = {n: r for (_, n), r in NIMI.items() if n.endswith(' linn')}; read = []
    for q in LINNAD.split('\n')[1:-1]:
        n, x, y, *v = q.split(' '); r = L.get(n + ' linn') or LINN.get(n) or LINN.get(n + ' linn'); kontroll(r and None not in r and len(v) == 8, f'linnarahvas: {n}'); read.append([n, int(x), int(y), [*map(int, v), *map(round, r)]])
    kontroll(len({n for n, *_ in read}) == len(read), 'linnarahvas: topelt linn'); kirjuta(kaust, 'linnarahvas', dict(kuni='2021', aastad=[1881, 1897, 1922, 1934, 1959, 1970, 1979, 1989, 2000, 2011, 2021], read=read), 47)


KEELED = ['Eesti', 'Vene', 'Ukraina', 'Soome', 'Inglise', 'Läti', 'Saksa', 'Valgevene', 'Prantsuse', 'Hispaania', 'Aserbaidžaani', 'Leedu', 'Armeenia', 'Tatari']      # samas järjekorras lehel


def emakeel(kaust):
    """Rida: [vald või linn, 14 keele rääkijaid, elanikke kokku], 31.12.2021. eesti: samad arvud terve riigi kohta, teadmata: elanikke, kelle emakeel on teadmata, keeli: mitu eri emakeelt."""
    K = [k + ' keel' for k in KEELED]; V = {}
    for q, v in tabel('RL21434', Vanuserühm=['Vanuserühmad kokku'], Sugu=[KOKKU], Elukoht=lambda t: t == 'Kogu Eesti' or re.fullmatch(r'\.\.(Tallinn|.+ (vald|linn))', t)):
        n = q['Elukoht'].strip('.'); r = V.setdefault(LIIDETUD.get(n, n), {}); r[q['Emakeel']] = r.get(q['Emakeel'], 0) + (v or 0)
    rida = lambda r: [*(r[k] for k in K), r['Emakeel kokku']]; E = V.pop('Kogu Eesti'); kontroll(len(V) == 78 and abs(sum(r['Emakeel kokku'] for r in V.values()) - E['Emakeel kokku']) < 100, f'emakeel: valdu on {len(V)}')
    keeli = sum(1 for q, v in tabel('RLV431', Sugu=[KOKKU], Aasta=['2021']) if v and not re.match('Emakeel (kokku|teadmata)', q['Emakeel']))
    kirjuta(kaust, 'emakeel', dict(kuni='2021', keeli=keeli, eesti=[round(x) for x in rida(E)], teadmata=round(E['Emakeel teadmata']), read=[[n, *map(peidus, rida(r))] for n, r in sorted(V.items())]), 78)


def usk(kaust):
    """Rida: vähemalt 15-aastased [kokku, luterlasi, õigeusklikke, mõnda usku peab omaks, ei pea omaks ühtegi usku, ei soovinud vastata, teadmata]; esimene rida kõik, siis neli vanuserühma. aastad: [aasta, kokku, mõnda usku peab omaks]."""
    U = ['Usk kokku', '..Luterlane', '..Õigeusklik', 'Peab omaks mõnd usku', 'Ei pea omaks ühtegi usku', 'Ei soovinud vastata', 'Suhe religiooni teadmata']; G = ['Vanuserühmad kokku', '15-29', '30-49', '50-64', '65 ja vanemad']
    V = {(q['Vanuserühm'], q['Usk']): v for q, v in tabel('RL21454', Elukoht=['Kogu Eesti'], Sugu=[KOKKU], Rahvus=['Rahvused kokku'], Usk=U)}; read = [[round(V[g, u]) for u in U] for g in G]
    kontroll(all(abs(r[0] - sum(r[3:])) < 60 and r[1] + r[2] < r[3] for r in read), 'usk: osad ei anna kokku tervikut'); A = {(q['Aasta'], q['Usk']): v for q, v in tabel('RLV452', Elukoht=['Kogu Eesti'], Usk=['Usk kokku', 'Peab omaks mõnd usku'])}
    kirjuta(kaust, 'usk', dict(kuni='2021', aastad=[[int(y), round(A[y, 'Usk kokku']), round(A[y, 'Peab omaks mõnd usku'])] for y in sorted({y for y, _ in A})], read=read), 5)


def synnikuu(kaust):
    """Rida: [aasta, [lapsi 12 kuu kaupa]]; mõne sõja-aasta kohta kuude arve ei ole (tühi)."""
    V = {(q['Aasta'], q['Sünnikuu']): v for q, v in tabel('RV10')}; read = []
    for y in sorted({y for y, _ in V}):
        K = [V[y, m] for m in KUUD]
        if None in K: read.append([int(y), None]); continue
        kontroll(sum(K) <= V[y, 'Kuud kokku'] <= sum(K) + 20 and min(K) > 300, f'synnikuu: {y}. aasta kuud ei anna kokku aastat'); read.append([int(y), [round(x) for x in K]])
    while read[-1][1] is None: read.pop()      # viimane aasta on alles poolik
    kontroll(read[0][0] == 1927 and read[-1][0] - 1927 == len(read) - 1 and sum(1 for r in read if not r[1]) < 7, 'synnikuu: mõni aasta on puudu'); kirjuta(kaust, 'synnikuu', dict(kuni=str(read[-1][0]), read=read), 99)


def paevakava(kaust):
    """Rida: [rühm, minuteid päevas 18 tegevuse kaupa], iga rida annab kokku 24 tundi. tegevused: nende järjekord. Rühm „1999" on kõik inimesed uuringus 1999–2000."""
    liik = lambda v, *a: sum(next(x or 0 for t, x in v.items() if t.startswith(k)) for k in a); teel = lambda v: sum(x or 0 for t, x in v.items() if t.startswith('..') and t.endswith('seotud liikumine')); T = dict(uni=['..uni'], soomine=['..söömine'], pesemine=['..muu isiklik'], too=['Tasuline töö'], oppimine=['Õppimine'], kokkamine=['..söögitegemine'], koristamine=['..majapidamise korrashoid', '..riiete'],
        aed=['..aiatöö', '..ehitamine'], lapsed=['..lapsehoidmine', '..täiskasvanu hooldamine'], pood=['..ostmine'], teler=['..televisioon'], suhtlemine=['..suhtlemine'], liikumine=['..füüsilised', '..spordiga seotud tegevus'], lugemine=['..lugemine'], arvuti=['..arvutiga', '..mängud'], puhkus=['..passiivne puhkus', '..raadio'])
    V = {}
    for q, v in tabel('AK011', Periood=['1999-2000', '2019-2021']):
        if q['Periood'] == '2019-2021' or q['Sugu'] == KOKKU: V.setdefault('1999' if q['Periood'] < '2' else {KOKKU: 'koik', MEHED: 'mehed', NAISED: 'naised'}[q['Sugu']], {})[q['Põhitegevus']] = v
    for q, v in tabel('AK022', Periood=['2019-2021'], Sugu=[KOKKU]): V.setdefault(q['Vanuserühm'], {})[q['Põhitegevus']] = v
    read = []
    for g, v in V.items():
        r = {k: liik(v, *a) for k, a in T.items()}; r['too'] -= liik(v, '..tasulise tööga seotud liikumine'); r['oppimine'] -= liik(v, '..õppimisega seotud liikumine'); r['soit'] = teel(v); r['muu'] = 1440 - sum(r.values())
        kontroll(min(r.values()) >= 0 and 20 < r['muu'] < 90 and abs(1440 - sum(x or 0 for t, x in v.items() if t[0] != '.')) < 15, f'paevakava: {g} ei anna kokku 24 tundi'); read.append([g, *(round(x) for x in r.values())])
    kirjuta(kaust, 'paevakava', dict(kuni='2019–2021', tegevused=[*T, 'soit', 'muu'], read=read), 9)


def koik(kaust):
    """Kõik lehed, mis ise uuenevad; ühe tabeli viga ei peata teisi."""
    vead = []
    for f in (sinuvanused, pulmad, yksi, kolimine, synnikuu):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    # python3 rahvas.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])
