"""Teema „Toit ja maaelu“ lehed Põllud, Seened, Marjamets, Kala ja Piim. uuenda.py kutsub kord nädalas funktsiooni `koik` (kala ja piim).
Põllud, seened ja marjamets ei käi nädalatöös, sest allalaadimine on suur või andmed muutuvad harva. Käsitsi: python3 pold.py <kaust> pollud|seened|marjad

Allikad: PRIA põldude avaandmed (ainult pindala, kultuur ja kuju; taotleja andmeid ei küsi), GBIF (ainult koondarvud), Keskkonnaagentuuri metsaregister, Statistikaamet.
Kui allikas ei vasta või tulemus on kahtlaselt väike, tuleb viga ja vana fail jääb alles.
"""
import collections, concurrent.futures, csv, io, json, os, re, sys, urllib.parse

from raha import tabel
from tervishoid import TANA, kirjuta, kysi

PRIA = 'https://kls.pria.ee/geoserver/wfs?'
METS = 'https://gsavalik.envir.ee/geoserver/metsaregister/wfs?'
GBIF = 'https://api.gbif.org/v1/'
PIIRID = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed', 'rahvastik', 'piirid.json')
E0, N0 = 365200, 6634100      # põldude ruudustiku vasak ülemine nurk, L-EST97

# Põllukultuuri rühm: 0 nisu, 1 oder, 2 kaer/rukis/tritikale, 3 raps, 4 hernes ja uba, 5 hein ja rohumaa, 6 kartul/köögivili/marjad, 7 mais ja muu
NIMED = {
    2: '''segavili/segatis; segavili/segatis N siduvate kaunviljadega (N siduvaid kaunvilju segus üle 50%); muu teravili allakülvita; muu teravili liblikõieliste allakülviga; muu teravili allakülviga, v.a liblikõieliste allakülviga''',
    4: '''aedhernes; aeduba; sojauba; suvivikk; põld-hiirehernes (talivikk); N siduvate kaunviljade segu (N siduvaid kaunvilju segus üle 50%)''',
    5: '''rohttaimed; liblikõieliste ja kõrreliste segu (30-80% liblikõielisi); kõrreliste rohumaa (vähemalt 80% kõrrelisi); muu heintaimede segu; muud kõrrelised (100% kõrrelisi); üheaastane raihein jm üheaastased heintaimed; orashein; aas-rebasesaba "Haljas"; punane aruhein "Jõgeva 70"; N siduv heint. ja kõrreliste segu (N siduvaid heintaimi üle 50%, kõrrelisi heintaimi alla 50%); N siduv heint. segu (N siduvaid heintaimi üle 50%, teisi liblikõielisi heintaimi alla 50%); muud liblikõielised (vähemalt 80% liblikõielisi, kuni 20% heintaimi); muud liblikõielised (100% liblikõielisi); Karjatamine väljaspool põllumaj. maad; harilik ussikeel (100% ussikeelt); valge ristik "Jõgeva 4" segus aasnurmikaga (mõlemat 50%); valge ristik "Jõgeva 4" (100% ristikut)''',
    6: '''porgand; punapeet (söögipeet); õunapuu; pirnipuu; ploomipuu; haraline ploomipuu (alõtša); murelipuu; hapu kirsipuu; ebaküdoonia; muud viljapuud; viljapuu- ja marjaaiad väikestel pindadel; astelpaju; aedmaasikad avamaal või madala katte all; must sõstar; punane sõstar; valge sõstar; karusmari; vaarikas; mustikas; jõhvikas; aroonia; söödav kuslapuu; toompihlakas; must leeder; harilik sarapuu; muud marjapõõsad; veiniviinamarjad (viinapuu); lauaviinamarjad (viinapuu); kõrvits; kabatšokk; arbuus; muu valge peakapsas; punane peakapsas; lehtkapsas; muu kapsas; köögivili väikestel pindadel; muu köögivili; kurk; tomat; füüsal; paprika; tšillipipar; muu kaalikas; kaalikas "Kohalik sinine"; maapirn; muu harilik sibul (söögisibul); harilik sibul "Jõgeva 3"; talisibul; küüslauk; porrulauk; aedtill; aedpetersell; juurseller; pastinaak; redis; rabarber; spargel; artišok; mädarõigas, aed-; salat; lehtsalat; tihashein, harilik''',
    7: '''mais; tatar allakülvita; tatar liblikõieliste allakülviga; tatar allakülviga, v.a liblikõieliste allakülviga; sööti jäetud maa; mustkesa; keerispea allakülvita; keerispea liblikõieliste allakülviga; keerispea allakülviga v.a liblikõieliste allakülviga; päevalill; valge sinep allakülvita; valge sinep liblikõieliste allakülviga; valge sinep allakülviga, v.a liblikõieliste allakülviga; kapsasrohi, sarepta; kapsasrohi, must; köömen; maarjaohakas, harilik; uniohakas, aed-; aedkoriander; naeris; õlilina; õlirõigas; mustrõigas; tuder; moon (magun); muu õli- ja kiukultuur; muu tehniline kultuur; muu rühvelkultuur; söödakapsas; muu söödapeet; söödapeet "Jõgeva Eckendorf"; poolsuhkrupeet; suhkrupeet; sorgo; võilill, harilik; liblikõieliste ja muude põllumajanduskultuuride segu (30-80% liblikõielisi); N siduv heint. ja muu põllumaj. kult. segu (N siduvaid heint. üle 50%, muid kultuure alla 50%); valge ristik "Jõgeva 4" segus muude põllumaj. kultuuridega (ristik üle 50%, muid kultuure alla 50%); N siduv heint. ja N siduv põllumaj. kult. segu (N siduvaid kult. üle 50%, segus valdavalt heint.); ravim- ja maitsetaimede segu muude põllumajanduskultuuridega; ravim- ja maitsetaimed väikestel pindadel; muu ravim- ja maitsetaim; puukool (ümberistutamiseks vahetult mullas kasvatatavad taimed); mitmeliigiline väike põld; lilled ja ehistaimed (dekoratiivtaimed) avamaal või madala katte all; lillede segu; saialill, harilik; peiulill; rukkilill; raudrohi, harilik; teekummel; piparmünt; münt, rohe-; tondipea, moldaavia; lavendel, tähk-; kurgirohi, harilik; valkjas mesiohakas (100% mesiohakat); pune, harilik; humal; vaak, aed-; nõges, kõrve-; sidrunmeliss; paju; kurdlehine kibuvits; harilik pihlakas''',
}
MUSTRID = [
    (0, r'^(tali|suvi)nisu |^(tali|suvi) (spelta|kõva)nisu'),
    (1, r'^(tali|suvi)oder '),
    (2, r'^kaer |^rukis, |^Sangaste rukis |^(tali|suvi)tritikale |^teraviljade segu '),
    (3, r'^(tali|suvi)(raps|rüps) '),
    (4, r'^(muu )?põldhernes |^(muu )?põlduba'),
    (5, r'^(punane |valge |roosa )?ristik \(|^harilik (lutsern|esparsett|nõiahammas) \(|^humallutsern \(|^(valge|kollane) mesikas \(|^ida-kitsehernes \('),
    (6, r'^(muu |varajane )?kartul'),
    (7, r'^kanep, ')]
RYHM = {n.strip(): r for r, t in NIMED.items() for n in t.split(';')}


def ryhm(nimi):
    """Rühm täpse nime järgi. Tundmatu uus nimi annab vea, et põldu ei pandaks huupi valesse rühma."""
    if nimi in RYHM:
        return RYHM[nimi]
    for r, v in MUSTRID:
        if re.search(v, nimi):
            return r
    raise RuntimeError(f'põllud: tundmatu kultuur „{nimi}“, lisa see rühma')


def wfs(url, kiht, aeg=120, **q):
    return kysi(url + urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', typeNames=kiht, **q)), aeg=aeg)


def keskkoht(g):
    """Kujundi suurima tüki raskuskese."""
    P = g['coordinates'][0] if g['type'] == 'Polygon' else max((a[0] for a in g['coordinates']), key=len); (x0, y0), a, cx, cy = P[0][:2], 0, 0, 0
    for p, q in zip(P, P[1:]):
        d = (p[0] - x0) * (q[1] - y0) - (q[0] - x0) * (p[1] - y0); a += d; cx += (p[0] + q[0] - 2 * x0) * d; cy += (p[1] + q[1] - 2 * y0) * d
    return (x0 + cx / a / 3, y0 + cy / a / 3) if a else (x0, y0)


def pria_pollud(samm=4000):
    """Kõik põllud: [E, N, hektarid, kultuur]. Umbes 160 000 rida, võtab mitu minutit."""
    n = int(re.search(r'numberMatched="(\d+)"', wfs(PRIA, 'pria_avalik:pria_pollud', resultType='hits')).group(1))
    def osa(i):
        L = json.loads(wfs(PRIA, 'pria_avalik:pria_pollud', outputFormat='application/json', propertyName='pindala_ha,taotletud_kultuur,geom', count=samm, startIndex=i, sortBy='pollu_id'))['features']
        return [[*(round(v) for v in keskkoht(f['geometry'])), float(f['properties']['pindala_ha'] or 0), f['properties']['taotletud_kultuur']] for f in L if f['geometry']]
    with concurrent.futures.ThreadPoolExecutor(2) as t:
        P = [p for L in t.map(osa, range(0, n, samm)) for p in L]
    if len(P) < n * .99:
        raise RuntimeError(f'põllud: {n} põllust tuli ainult {len(P)}')
    return P


def pollud(kaust, P=None, seis=None):
    """Põllud 1 km ruutudena. Rida: [mitmes km põhjast, tekst]; tekstis on iga ruudu kohta samm lääne poolt, rühmade mask kahe märgiga ja iga rühma hektarid, märgi number on selle koht reas `mark`."""
    P = P or pria_pollud(); mark = ''.join(chr(i) for i in range(35, 127) if chr(i) not in '\\<&\'"`$') + ''.join(chr(i) for i in range(0xC0, 0x2B0)); G = collections.defaultdict(lambda: [0] * 8); T = [0] * 8
    for E, N, ha, k, *_ in P:
        r = ryhm(k); G[(N0 - N) // 1000, (E - E0) // 1000][r] += ha; T[r] += ha
    read = collections.defaultdict(list)
    for (y, x), g in sorted(G.items()):
        read[y].append((x, g))
    L = []
    for y, ruudud in read.items():
        s, eel, jaak = '', -1, [0] * 8
        for x, g in ruudud:
            v = []
            for i in range(8):      # ümardamise jääk läheb sama rea järgmisele ruudule, et väikesed põllud ei kaoks
                jaak[i] += g[i]; a = max(0, round(jaak[i])); jaak[i] -= a; v.append(a)
            if any(v):
                m = sum(1 << i for i in range(8) if v[i]); s += mark[x - eel] + mark[m >> 4] + mark[m & 15] + ''.join(mark[a] for a in v if a); eel = x
        L.append([y, s])
    if sum(T) < 7e5:
        raise RuntimeError(f'põllud: hektareid ainult {round(sum(T))}')
    seis = seis or TANA.isoformat(); aasta = int(seis[:4]) - (seis[5:] < '07-01')      # toetust küsitakse mais ja juunis, enne seda on andmetes eelmine aasta
    kirjuta(kaust, 'pollud', dict(kuni=seis, aasta=aasta, polde=len(P), ha=round(sum(T)), kokku=[round(v) for v in T], x0=E0, y0=N0, mark=mark[:max(mark.index(c) for _, s in L for c in s) + 1], read=L), 200)


SEENED = {'kukeseen': 'Cantharellus cibarius', 'kivipuravik': 'Boletus edulis', 'kasepuravik': 'Leccinum scabrum', 'haavapuravik': 'Leccinum aurantiacum', 'voitatik': 'Suillus luteus', 'kuuseriisikas': 'Lactarius deterrimus', 'kitsemampel': 'Cortinarius caperatus',
          'lehter': 'Craterellus tubaeformis', 'valge': 'Amanita virosa', 'roheline': 'Amanita phalloides', 'karbseseen': 'Amanita muscaria', 'kogrits': 'Gyromitra esculenta'}


def seened(kaust):
    """Rida: [seen, [mitmel eri päeval on seda Eestis leitud, kuude kaupa]]. Üks päev loeb ühe korra. Mullaproovid on väljas: need näitavad niidistikku mullas, mitte seent; 1. jaanuar on tavaliselt puuduv kuupäev."""
    L = []; P = lambda a, q: json.loads(kysi(GBIF + a + '?' + urllib.parse.urlencode(q, doseq=True)))
    for n, liik in SEENED.items():
        r = P('occurrence/search', {'country': 'EE', 'taxonKey': P('species/match', {'name': liik})['usageKey'], 'limit': 0, 'basisOfRecord': ['HUMAN_OBSERVATION', 'PRESERVED_SPECIMEN', 'OBSERVATION', 'MACHINE_OBSERVATION'], 'facet': 'eventDate', 'facetLimit': 3000}); K = [0] * 12
        for q in r['facets'][0]['counts']:
            if re.fullmatch(r'\d{4}-\d\d-\d\d', q['name']) and not q['name'].endswith('-01-01'):
                K[int(q['name'][5:7]) - 1] += 1
        if sum(K) < 10:
            raise RuntimeError(f'seened: {n} ainult {sum(K)} päeva')
        L.append([n, K])
    kirjuta(kaust, 'seened', dict(kuni=TANA.isoformat(), read=L), len(SEENED))


VALLAD = dict(reversed(x.split(' ', 1)) for x in """141 Anija vald, 198 Harku vald, 245 Jõelähtme vald, 296 Keila linn, 305 Kiili vald, 338 Kose vald, 353 Kuusalu vald, 424 Loksa linn, 431 Lääne-Harju vald, 446 Maardu linn, 651 Raasiku vald, 653 Rae vald, 719 Saku vald, 725 Saue vald, 784 Tallinn, 890 Viimsi vald, 205 Hiiumaa vald, 130 Alutaguse vald, 251 Jõhvi vald, 321 Kohtla-Järve linn, 442 Lüganuse vald, 511 Narva linn, 515 Narva-Jõesuu linn, 735 Sillamäe linn, 803 Toila vald, 247 Jõgeva vald, 486 Mustvee vald, 618 Põltsamaa vald, 255 Järva vald, 567 Paide linn, 834 Türi vald, 184 Haapsalu linn, 441 Lääne-Nigula vald, 907 Vormsi vald, 191 Haljala vald, 272 Kadrina vald, 661 Rakvere linn, 663 Rakvere vald, 792 Tapa vald, 901 Vinni vald, 903 Viru-Nigula vald, 928 Väike-Maarja vald, 284 Kanepi vald, 622 Põlva vald, 708 Räpina vald, 214 Häädemeeste vald, 303 Kihnu vald, 430 Lääneranna vald, 638 Põhja-Pärnumaa vald, 624 Pärnu linn, 712 Saarde vald, 809 Tori vald, 293 Kehtna vald, 317 Kohila vald, 502 Märjamaa vald, 668 Rapla vald, 478 Muhu vald, 689 Ruhnu vald, 714 Saaremaa vald, 171 Elva vald, 283 Kambja vald, 291 Kastre vald, 432 Luunja vald, 528 Nõo vald, 586 Peipsiääre vald, 793 Tartu linn, 796 Tartu vald, 557 Otepää vald, 824 Tõrva vald, 857 Valga vald, 480 Mulgi vald, 615 Põhja-Sakala vald, 897 Viljandi linn, 899 Viljandi vald, 145 Antsla vald, 698 Rõuge vald, 732 Setomaa vald, 917 Võru linn, 919 Võru vald""".split(', '))
MARI = [('MS', 'KM', 'JM', 'MO'), ('PH', 'JP'), ('RB', 'SS')]      # mustikas; pohl; jõhvikas: metsa kasvukohatüübid


def metsaregister():
    """{omavalitsus: {kasvukohatüüp: hektarid}}. Üks päring valla kohta; eraldised, millel on vana või puuduv kood, lähevad valda asukoha järgi."""
    def vald(n):
        C = collections.Counter()
        for r in csv.DictReader(io.StringIO(wfs(METS, 'metsaregister:eraldis', outputFormat='csv', propertyName='pindala,kasvukoht_kood', cql_filter=f"vkood='{VALLAD[n]}'"))):
            C[r['kasvukoht_kood']] += float(r['pindala'] or 0)
        return n, C
    with concurrent.futures.ThreadPoolExecutor(2) as t:
        M = dict(t.map(vald, VALLAD))
    M['Jõhvi vald'].update(M.pop('Toila vald', {})); K = {}
    for n, L in json.load(open(PIIRID, encoding='utf-8'))['k'].items():
        K[n] = []
        for q in L:
            x, y, o = 360000, 6370000, []
            for i in range(0, len(q), 2):
                x += q[i] * 100; y += q[i + 1] * 100; o.append((x, y))
            K[n].append(o)
    sees = lambda P, x, y: sum((b > y) != (d > y) and x < (c - a) * (y - b) / (d - b) + a for (a, b), (c, d) in zip(P, P[1:] + P[:1])) % 2
    for f in json.loads(wfs(METS, 'metsaregister:eraldis', outputFormat='application/json', propertyName='pindala,kasvukoht_kood,shape', srsName='EPSG:3301', cql_filter='vkood NOT IN (' + ','.join(f"'{k}'" for k in VALLAD.values()) + ')'))['features']:
        x, y = keskkoht(f['geometry']); x, y = (y, x) if x > 5e6 else (x, y); n = next((n for n, L in K.items() if any(sees(P, x, y) for P in L)), None)
        if n:
            M.setdefault(n, collections.Counter())[f['properties']['kasvukoht_kood']] += float(f['properties']['pindala'] or 0)
    if set(M) != set(K):
        raise RuntimeError(f'marjad: omavalitsused ei klapi: {set(M) ^ set(K)}')
    return M


def marjad(kaust, M=None, seis=None):
    """Rida: [omavalitsus, mets, mustikamets, pohlamets, rabamets], ruutkilomeetrites."""
    M = M or metsaregister(); L = [[n, *(round(v / 100, 1) for v in (sum(C.values()), *(sum(C.get(k, 0) for k in K) for K in MARI)))] for n, C in sorted(M.items())]
    if sum(r[1] for r in L) < 15000:
        raise RuntimeError('marjad: metsa on liiga vähe')
    kirjuta(kaust, 'marjad', dict(kuni=seis or TANA.isoformat(), read=L), 78)


def kala(kaust):
    """Kutseliste kalurite saak tonnides (KA20 Läänemeri, KA30 Peipsi ja Võrtsjärv, KA10 ookean). Rida: [veekogu, aasta, kokku, {liik: tonni}]. Leht näitab aastaid, mis on olemas kõigi nelja kohta."""
    H = collections.defaultdict(dict)
    for q, v in tabel('KA20', Näitaja=['Kalapüük Läänemerel kokku']):
        H['meri', int(q['Aasta'])][q['Kalaliik']] = v
    for q, v in tabel('KA30', Veekogu=['Peipsi järv', 'Võrtsjärv']):
        H['peipsi' if q['Veekogu'] == 'Peipsi järv' else 'vorts', int(q['Aasta'])][q['Kalaliik']] = v
    for q, v in tabel('KA10'):
        H['ookean', int(q['Aasta'])][q['Kalaliik']] = v
    A = sorted(set.intersection(*({a for (w, a), d in H.items() if w == k and d.get('Kala kokku')} for k in ('meri', 'peipsi', 'vorts', 'ookean'))))
    if len(A) < 30 or A != list(range(A[0], A[-1] + 1)):
        raise RuntimeError('kala: mõni aasta on puudu')
    kirjuta(kaust, 'kala', dict(kuni=str(A[-1]), algus=A[0], read=[[w, a, round(d['Kala kokku'], 1), {k: round(v, 1) for k, v in d.items() if v and k != 'Kala kokku'}] for (w, a), d in sorted(H.items()) if a in A]), 120)


def piim(kaust):
    """Piima lehma kohta aastas, kg (PM120), ja lüpsilehmade arv aasta lõpus, tuhandetes (PM09). Rida: [aasta, kg, lehmi]; maakonnad: [maakond, kg] kõige uuema aasta kohta, mil need on olemas."""
    P = collections.defaultdict(dict)
    for q, v in tabel('PM120', Näitaja=lambda t: 'piimatoodang' in t):
        if v:
            P[int(q['Vaatlusperiood'])][q['Maakond']] = v
    K = {int(q['Vaatlusperiood'][:4]): v for q, v in tabel('PM09', Liik=lambda t: t.strip('. ') == 'Piimalehmad', Maakond=['Eesti'], Vaatlusperiood=lambda t: t.endswith(' IV kvartal'))}
    A = sorted(a for a, d in P.items() if d.get('Eesti')); mk = max(a for a, d in P.items() if len(d) > 12)
    if A != list(range(A[0], A[-1] + 1)):
        raise RuntimeError('piim: mõni aasta on puudu')
    kirjuta(kaust, 'piim', dict(kuni=str(A[-1]), algus=A[0], maakondade_aasta=mk, maakonnad=[[m, v] for m, v in P[mk].items() if m != 'Eesti'], read=[[a, P[a]['Eesti'], K.get(a)] for a in A]), 40)


def koik(kaust):
    """Kord nädalas: kala ja piim. Ühe viga ei peata teist."""
    vead = []
    for f in (kala, piim):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {e}')
    if vead:
        raise RuntimeError('; '.join(vead))


if __name__ == '__main__':
    globals()[sys.argv[2] if len(sys.argv) > 2 else 'koik'](sys.argv[1])
