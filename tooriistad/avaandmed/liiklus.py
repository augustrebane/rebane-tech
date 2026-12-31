"""Liikumise lehtede andmed: õnnetused, uued autod, maanteede loendurid (ka kiirus) ja lennud. uuenda.py kutsub kord nädalas: liiklus(kaust).

Allikad: Transpordiameti avaandmed (õnnetused CC BY 3.0, sõidukid CC BY 4.0, liiklusloendus CC BY-SA 3.0) ja Statistikaameti tabelid TS204 ja TS205.
Lehele lähevad ainult koondarvud. Üksiku õnnetuse kohta, aega ega osalejaid failis ei ole: koht on ümardatud ruutkilomeetriks ja aastad on kokku liidetud.
Failide nimed ja aastad loeme allika enda loendist, seega uus aasta tuleb ise juurde.
"""
import array, base64, collections, csv, datetime, email.utils, io, json, os, re, statistics, urllib.parse, urllib.request, xml.etree.ElementTree as ET, zipfile

from tervishoid import TANA, kirjuta, kysi

PILV = 'https://pilv.transpordiamet.ee/'
JAGAMINE = 'Iiee4OAYFq4lT1v'      # Transpordiameti avalik avaandmete kaust
ANDMESTIK = 'https://andmed.eesti.ee/api/datasets/'
SOIDUKID, JAAMAD = '9bfa509b-1539-4a06-a6a3-cda6e2e378f1', 'ab381d40-cf29-4d65-8a32-f429a4aa1ea4'
STAT = 'https://andmed.stat.ee/api/v1/et/stat/'
KUUD = 'jaanuar veebruar märts aprill mai juuni juuli august september oktoober november detsember'.split()
arv = lambda v: int(float(v or 0))


def ava(url, aeg=300, **muu):
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'avaandmete-uuendaja', **muu.pop('pais', {})}, **muu), timeout=aeg)


def pilv():
    """Transpordiameti avaandmete kausta sisu: {fail: (muutmise kuupäev, suurus)}."""
    pais = {'Depth': '1', 'X-Requested-With': 'XMLHttpRequest', 'Authorization': 'Basic ' + base64.b64encode(f'{JAGAMINE}:'.encode()).decode()}
    F, D = {}, '{DAV:}'
    with ava(PILV + 'public.php/webdav/', 60, method='PROPFIND', pais=pais) as v:
        for r in ET.fromstring(v.read()).iter(D + 'response'):
            nimi, aeg, suurus = urllib.parse.unquote(r.findtext(D + 'href')).split('/')[-1], r.find(f'.//{D}getlastmodified'), r.findtext(f'.//{D}getcontentlength')
            if nimi and suurus:
                F[nimi] = (email.utils.parsedate_to_datetime(aeg.text).date(), int(suurus))
    if not F:
        raise RuntimeError('Transpordiameti kaust on tühi')
    return F


failist = lambda nimi: ava(f'{PILV}s/{JAGAMINE}/download?path=%2F&files=' + urllib.parse.quote(nimi))
viimane = lambda F, muster: max(((int(m[1]), f) for f in F if (m := re.fullmatch(muster, f))), default=(0, ''))


def failid(andmestik):
    """Andmestiku failid avaandmete portaalist: {pealkiri: aadress}."""
    d = json.loads(kysi(ANDMESTIK + andmestik)); d = d.get('data', d)
    return {x['titleEt'].strip(): x['accessUrls'][0] for x in d['distributions'] if x['accessUrls']}


# ---------- Liiklusõnnetused ----------
RYHM = [('k', ''), ('j', 'Jalakäija osalusel'), ('r', 'Jalgratturi osalusel'), ('m', 'Mootorratturi osalusel'), ('t', 'Kergliikurijuhi osalusel')]
ALATES = 2013      # sellest aastast on amet õnnetuste kohad üle kontrollinud


def onnetused(kaust):
    """Rida: [ruudu kesk x, y kilomeetrites (L-EST97), õnnetusi kokku, neist jalakäija, jalgratturi, mootorratturi ja kergliikuriga].
    ryhm: iga rühma kohta n = kokku, h = õnnetusi igal kellatunnil, y = igal aastal, o = kus kõige rohkem, viga ja hukk = viimase täisaasta vigastatud ja hukkunud."""
    fail = viimane(pilv(), r'lo_\d+_(\d{4})\.csv')[1]
    with failist(fail) as v:
        R = list(csv.DictReader(io.StringIO(v.read().decode('utf-8-sig')), delimiter=';'))
    kuni = max(r['Toimumisaeg'][:10] for r in R)
    aasta = int(kuni[:4]) - (kuni[5:] < '12-30')      # ainult lõppenud aastad
    R = [r for r in R if ALATES <= int(r['Toimumisaeg'][:4]) <= aasta]
    ruudud, N, kohata, sama = collections.defaultdict(lambda: [0] * 5), {}, 0, collections.defaultdict(set)
    for r in R:
        sama[r['X koordinaat'], r['Y koordinaat']].add(r['Omavalitsus'])
    for r in R:
        try:
            y, x = float(r['X koordinaat']), float(r['Y koordinaat'])
        except ValueError:
            x = y = 0
        # Teadmata koha asemel on failis vahel üks ja sama punkt merel: seda jagavad mitme omavalitsuse õnnetused
        if not (365e3 < x < 741e3 and 6374e3 < y < 6635e3) or len(sama[r['X koordinaat'], r['Y koordinaat']]) > 2:
            kohata += 1; continue
        q = ruudud[int(x // 1000), int(y // 1000)]
        for i, (_, veerg) in enumerate(RYHM):
            q[i] += not veerg or r[veerg] == '1'
    for k, veerg in RYHM:
        L = [r for r in R if not veerg or r[veerg] == '1']; h = [0] * 24
        for r in L:
            if r['Toimumisaeg'][11:] != '00:00:00':      # kellaaeg on teadmata
                h[int(r['Toimumisaeg'][11:13])] += 1
        y = collections.Counter(int(r['Toimumisaeg'][:4]) for r in L); algus = min(y)
        o = collections.Counter(r['Omavalitsus'] for r in L); V = [r for r in L if int(r['Toimumisaeg'][:4]) == aasta]
        N[k] = dict(n=len(L), h=h, algus=algus, y=[y[a] for a in range(algus, aasta + 1)], o=o.most_common(5), viga=sum(arv(r['Vigastatuid']) for r in V), hukk=sum(arv(r['Hukkunuid']) for r in V))
    if kohata > len(R) * .05:
        raise RuntimeError(f'onnetused: {kohata} õnnetusel ei ole kohta')
    kirjuta(kaust, 'onnetused', dict(kuni=str(aasta), alates=ALATES, kohata=kohata, ryhm=N, read=[[*k, *q] for k, q in sorted(ruudud.items())]), 4000)


# ---------- Esimest korda Eestis arvele võetud sõiduautod ----------
MARK = {'VOLKSWAGEN': 'Volkswagen', 'SKODA': 'Škoda', 'MERCEDES-BENZ': 'Mercedes-Benz', 'MERCEDES-AMG': 'Mercedes-Benz', 'CITROEN': 'Citroën', 'TESLA MOTORS': 'Tesla', 'BMW I': 'BMW', 'KIA': 'Kia', 'RENAULT/CARPOL': 'Renault'}


def mudel(s):
    s = ' '.join(w if re.search(r'\d', w) or len(w) < 3 else w.title() for w in re.sub(r'\s+', ' ', s.strip()).split(' '))
    return s


def autod(kaust):
    """Rida: [aasta, mis päevani andmed on (tühi = terve aasta), autosid kokku, [mark, uusi, kuni 5, 6–10 ja üle 10 aasta vanuseid] × 14, teised margid [uusi, kuni 5, 6–10, üle 10], [mark, mudel, autosid] × 5]."""
    F, L = pilv(), {}
    for t, u in failid(SOIDUKID).items():
        if re.fullmatch(r'\d{4}', t):
            L[int(t)] = lambda u=u: ava(u)
    for f in F:
        if m := re.fullmatch(r'reg_(\d{4})\.csv', f):
            L[int(m[1])] = lambda f=f: failist(f)
    read = []
    for y in sorted(L):
        with L[y]() as v:
            R = [r for r in csv.DictReader(io.StringIO(v.read().decode('utf-8-sig')), delimiter=';') if r['KAT'] in ('M1', 'M1G')]
        margid, mudelid = collections.defaultdict(lambda: [0] * 4), collections.Counter()
        for r in R:
            n, uusi, s = arv(r['ARV']), arv(r['SH_UUED']), r['MARK'].split(',')[0].strip()
            s = MARK.get(s, s if len(s) <= 3 else s.title()); vanus = y - arv(r['ESMAREG'])
            margid[s][0] += uusi; margid[s][1 if vanus <= 5 else 2 if vanus <= 10 else 3] += n - uusi; mudelid[s, mudel(r['MUDEL'])] += n
        J = sorted(margid.items(), key=lambda a: -sum(a[1])); n = sum(sum(q) for _, q in J)
        if n < 1000:      # aasta algus: osakaaludeks on autosid veel vähe
            continue
        f = F.get(f'reg_{y}.csv'); kuni = f[0].isoformat() if f and f[0].year == y else ''
        read.append([y, kuni, n, [[k, *q] for k, q in J[:14]], [sum(q[i] for _, q in J[14:]) for i in range(4)], [[a, b, k] for (a, b), k in mudelid.most_common(5)]])
    kirjuta(kaust, 'autod', dict(kuni=read[-1][1] or str(read[-1][0]), read=read), 3)


# ---------- Maanteede loendurid: sõidukeid tunnis ja kiirused ----------
def pyhad(y):
    """Riigipühad, mis võivad olla tööpäeval: siis on liiklus teistsugune."""
    a, b, c = y % 19, y // 100, y % 100
    h = (19 * a + b - b // 4 - (b - (b + 8) // 25 + 1) // 3 + 15) % 30; l = (32 + 2 * (b % 4) + 2 * (c // 4) - h - c % 4) % 7; m = (a + 11 * h + 22 * l) // 451
    k, p = divmod(h + l - 7 * m + 114, 31); suur = datetime.date(y, k, p + 1) - datetime.timedelta(2)
    return {suur, *(datetime.date(y, *q) for q in ((1, 1), (2, 24), (5, 1), (6, 23), (6, 24), (8, 20), (12, 24), (12, 25), (12, 26)))}


def jaamad():
    """Loendurid: {tunnus: {veeru nimi: väärtus}} ameti tabelist (ODS)."""
    with ava(next(iter(failid(JAAMAD).values())), 90) as v:
        x = ET.fromstring(zipfile.ZipFile(io.BytesIO(v.read())).read('content.xml'))
    T, R = '{urn:oasis:names:tc:opendocument:xmlns:table:1.0}', []
    for r in x.iter(T + 'table-row'):
        rida = []
        for c in r.findall(T + 'table-cell'):
            rida += [''.join(c.itertext()).strip()] * min(20, int(c.get(T + 'number-columns-repeated', 1)))
        R.append(rida)
    return {r[0]: dict(zip(R[0], r)) for r in R[1:] if r and r[0]}


def teenimi(s):
    """„TALLINN - PARNU - IKLA“ -> „Tallinn–Pärnu–Ikla“; kohanime enda sidekriips jääb alles."""
    s = re.sub(r'\s*[-–]\s+|\s+[-–]\s*', '–', s.strip()).replace('PARNU', 'PÄRNU').title()
    return re.sub(r' (Ringtee|Tee)$', lambda m: m[0].lower(), s)


KIIRUS = ['Kose-Risti', 'Aruvalla', 'Viitna', 'Kanama', 'Pikknurme', 'Kärevere', 'Are']      # loendurid Tallinna–Tartu, Tallinna–Narva ja Tallinna–Pärnu maanteel, mida kiiruse leht näitab


def loendus(kaust):
    """Üks suur fail (umbes 150 MB), kaks lehte. Laeme seda ainult siis, kui see on allikas muutunud või meie andmed on üle kuu vanad.
    maanteed, rida: [loendur, tee nr, tee nimi, pikkuskraad, laiuskraad, [sõidukeid tunnis esmaspäevast reedeni × 24], [laupäeval], [pühapäeval], mitu päeva arvestasime].
    kiirus, rida: [loendur, tee nr, tee km, mitu päeva, 24 × [sõidukeid kiirusega alla 40, 40–49, …, 120–129, vähemalt 130 km/h]]."""
    F = pilv()
    # Fail lõpeb muutmise kuu algusega. Uue aasta võtame siis, kui selles on vähemalt pool aastat
    y, fail = viimane({f: 0 for f, (aeg, _) in F.items() if (m := re.fullmatch(r'll_(\d{4})\.csv', f)) and (aeg.year > int(m[1]) or aeg.month > 6)}, r'll_(\d{4})\.csv')
    if not fail:
        raise RuntimeError('loendus: sobivat faili ei ole')
    muudetud = F[fail][0].isoformat()
    try:
        V = [json.load(open(os.path.join(kaust, n + '.json'), encoding='utf-8')) for n in ('maanteed', 'kiirus')]
        if all(v['fail'] == [fail, muudetud] and (TANA - datetime.date.fromisoformat(v['seis'])).days <= 31 for v in V):
            print('loendus: fail on sama,', fail, muudetud); return
    except (OSError, ValueError, KeyError):
        pass
    J, P = jaamad(), {}      # P: (loendur, rada, päev) -> sõidukeid igal tunnil ja 24 × 11 kiiruse järgi
    with failist(fail) as v:
        for i, rida in enumerate(io.TextIOWrapper(v, 'utf-8-sig')):
            a = rida.rstrip('\r\n').split(',')
            if not i:
                if len(a) != 24 or a[13] != '<40Kph' or a[23] != '=>130':
                    raise RuntimeError('loendus: faili veerud on muutunud')
                continue
            if len(a) != 24:      # poolik viimane rida
                continue
            k = a[0], a[1], a[2][:10]; h = int(a[2][11:13]); q = P.get(k) or P.setdefault(k, (array.array('i', [0] * 24), array.array('i', [0] * 264)))
            q[0][h] += sum(int(x) for x in a[3:13] if x)
            for j in range(11):
                if a[13 + j]:
                    q[1][h * 11 + j] += int(a[13 + j])
    kuni = max(k[2] for k in P)
    rajad, paevad, kuude = collections.defaultdict(lambda: collections.defaultdict(list)), collections.defaultdict(dict), collections.defaultdict(lambda: collections.defaultdict(list))
    for (i, k, p), q in P.items():
        s = sum(q[0]); rajad[i][k].append(s); kuude[i, k][p[:7]].append(s); paevad[i, p][k] = (s, q)
    MED = {i: {k: statistics.median(v) for k, v in r.items()} for i, r in rajad.items()}
    katki = {i for (i, k), m in kuude.items() if max(statistics.median(v) for v in m.values()) > max(1000, 3 * MED[i][k])}      # mõnel kuul näitas rada mitu korda rohkem kui tavaliselt
    T = collections.defaultdict(lambda: [[0, [0] * 24] for _ in range(3)]); S = collections.defaultdict(lambda: [0] * 264); PY = pyhad(y); SU = collections.defaultdict(collections.Counter)
    for (i, p), r in paevad.items():
        d = datetime.date.fromisoformat(p); m = MED[i]
        # Päev loeb ainult siis, kui kõik rajad töötasid ja ükski ei andnud võimatut arvu
        if i not in J or d in PY or len(r) < len(m) or any(s > 3 * max(200, m[k]) or s < .12 * m[k] for k, (s, _) in r.items()):
            continue
        t = T[i][max(0, d.weekday() - 4)]; t[0] += 1
        for k, (s, q) in r.items():
            suund = re.search(rf'(?:^|\|)\s*{k}:\s*(\w+)', J[i].get('Kanalid ehk sõidurajad', '')); SU[i][suund[1].lower().replace('talinn', 'tallinn') if suund else k] += s
            for h in range(24):
                t[1][h] += q[0][h]
            for h in range(264):
                S[i][h] += q[1][h]
    M, K, valja = [], [], []
    for i, t in T.items():
        j, m, s = J[i], sorted(MED[i].values()), sorted(SU[i].values())
        # Loendur jääb välja, kui häid päevi on vähe, mõni rada peaaegu ei loe või on osa aastast loenud valesti või üks suund näitab teisest palju rohkem
        if i in katki or t[0][0] < 40 or min(t[1][0], t[2][0]) < 8 or m[0] < .03 * m[-1] or len(s) > 1 and s[-1] > 1.45 * s[0]:
            valja.append(j['Nimi']); continue
        nimi, n = re.sub(r' (I|1)$', '', j['Nimi']), sum(q[0] for q in t)
        M.append([nimi, int(j['Tee nr']), teenimi(j['Tee nimi']), round(float(j['Lon']), 4), round(float(j['Lat']), 4), *[[round(x / q[0]) for x in q[1]] for q in t], n])
        if nimi in KIIRUS and n >= 200:      # osa aastast töötanud loendurit ei saa teistega võrrelda, suvel sõidetakse kiiremini
            K.append([nimi, int(j['Tee nr']), round(float(j['Tee km'])), n, [S[i][h * 11:h * 11 + 11] for h in range(24)]])
    print('loendus:', fail, 'ridu', len(P), 'loendureid', len(M), 'välja jäi', ', '.join(sorted(valja)))
    muu = dict(kuni=kuni, aasta=y, fail=[fail, muudetud])
    kirjuta(kaust, 'kiirus', dict(**muu, read=sorted(K, key=lambda r: KIIRUS.index(r[0]))), 4)
    kirjuta(kaust, 'maanteed', dict(**muu, read=sorted(M, key=lambda r: -sum(r[5]))), 70)


# ---------- Lennureisijad ----------
def lennud(kaust):
    """Reisijaid Tallinna lennujaamas, saabujad ja lahkujad kokku. Rida: [lennu järgmine riik, [reisijaid iga kuu; null = andmeid ei ole]]; kuud algavad kuust `algus`; kokku: kõik riigid; aastas: [esimene aasta, [reisijaid aastas]]."""
    def tabel(nimi, kogu):
        q, tekst = [], {}
        for v in json.loads(kysi(STAT + nimi))['variables']:
            L = [(x, t) for x, t in zip(v['values'], v['valueTexts']) if v['code'] in ('Partnerriik', 'Vaatlusperiood') and not (kogu and v['code'] == 'Partnerriik') or t in ('Sõitjate arv pardal', 'Kokku')]
            q.append(dict(code=v['code'], selection=dict(filter='item', values=[x for x, _ in L]))); tekst[v['code']] = dict(L)
        r = json.loads(kysi(STAT + nimi, dict(query=q, response=dict(format='json')), 90)); V = [c['code'] for c in r['columns'] if c['type'] != 'c']; a, b = V.index('Partnerriik'), V.index('Vaatlusperiood')
        return {(tekst['Partnerriik'][d['key'][a]], d['key'][b]): None if d['values'][0] in ('.', '..', '-', '...') else round(float(d['values'][0])) for d in r['data']}
    D, A = tabel('TS205', False), tabel('TS204', True)
    kuud = sorted({k for _, k in D}); aastad = sorted({int(k) for _, k in A})
    kokku = [D['Kokku', k] for k in kuud]
    while kokku and not kokku[-1]:      # viimane kuu võib olla veel täitmata
        kokku.pop(); kuud.pop()
    riigid = list(dict.fromkeys(r for r, _ in D if r != 'Kokku'))
    algus, kuni = kuud[0].replace('M', '-'), kuud[-1].replace('M', '-')
    if len(kuud) != (int(kuni[:4]) - int(algus[:4])) * 12 + int(kuni[5:]) - int(algus[5:]) + 1:
        raise RuntimeError('lennud: mõni kuu on puudu')
    kirjuta(kaust, 'lennud', dict(kuni=kuni, algus=algus, kokku=kokku, aastas=[aastad[0], [A['Kokku', str(y)] for y in aastad]], read=[[r, [D.get((r, k)) for k in kuud]] for r in riigid]), 15)


def liiklus(kaust):
    """Kõik osad korraga; kui üks allikas ei vasta, uuenevad teised ikka ja selle vana fail jääb alles."""
    vead = []
    for f in (onnetused, autod, loendus, lennud):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
