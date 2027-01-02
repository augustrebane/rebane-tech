"""Ajatelje leht: eestiavaandmed/ajatelg/lood.json (sündmused) ja aastad.json (iga aasta arvud).

Käsitsi kirjutatud sündmused on failis ajatelg.txt, ülejäänud tulevad teiste lehtede andmetest: sõjad, lahingud, laulev revolutsioon,
laulupeod, maavärinad, tuletornid, raudteed, ajalehed, filmid, Riigikogu koosseisud ja rahvaloendused. Rahvaarv, sünnid, surmad ja abielud on Statistikaametist.
Käivita kord aastas, kui uued aastaarvud on väljas: python3 -B tooriistad/avaandmed/ajatelg.py
"""
import json, os, re, datetime, urllib.request
SIIN = os.path.dirname(os.path.abspath(__file__)); AVA = os.path.join(SIIN, '..', '..', 'eestiavaandmed'); STAT = 'https://andmed.stat.ee/api/v1/et/stat/'
loe = lambda f: json.load(open(os.path.join(AVA, f), encoding='utf-8'))
nf = lambda v: f'{v:,}'.replace(',', ' ') if v >= 10000 else str(v)
nfe = lambda v: f'{v:,}'
KUUD = 'jaanuar veebruar märts aprill mai juuni juuli august september oktoober november detsember'.split()
AEG = {'talv': .08, 'kevad': .3, 'suvi': .55, 'sügis': .8}


def stat(tabel, **valik):
    keha = {'query': [{'code': k, 'selection': {'filter': 'all' if v == '*' else 'item', 'values': ['*'] if v == '*' else v}} for k, v in valik.items()], 'response': {'format': 'json-stat2'}}
    r = urllib.request.Request(STAT + tabel, json.dumps(keha).encode(), {'Content-Type': 'application/json', 'User-Agent': 'avaandmed/1.0'})
    d = json.load(urllib.request.urlopen(r, timeout=60)); return list(d['dimension']['Aasta']['category']['label'].values()), d['value']


def koodid(tabel):
    m = json.load(urllib.request.urlopen(urllib.request.Request(STAT + tabel, headers={'User-Agent': 'avaandmed/1.0'}), timeout=60)); return {v['code']: dict(zip(v['valueTexts'], v['values'])) for v in m['variables']}


def aastast(t):
    """Kuupäev tekstina → aasta murdarvuna."""
    a = int(re.findall(r'\b(1[0-9]{3}|20[0-9]{2})\b', t)[0]); v = t.lower()
    for _, i in sorted((v.find(k), i) for i, k in enumerate(KUUD) if k in v):   # kuu, mis on tekstis esimene
        if True:
            p = re.search(r'(\d{1,2})\.(?: |–)', v); return round(a + (i + (int(p[1]) / 31 if p else .5)) / 12, 3)
    return next((a + x for k, x in AEG.items() if k in v), a)


def sundmused():
    S = []
    for l in open(os.path.join(SIIN, 'ajatelg.txt'), encoding='utf-8'):
        if l.strip() and l[0] != '#':
            a, k, r, leht, *t = l.rstrip('\n').split('|'); assert len(t) == 6, l; assert not leht or os.path.isdir(os.path.join(AVA, leht)), leht
            a = float(a); a += .5 if a == int(a) and a > 1200 and not re.search('|'.join(KUUD) + '|Täna', t[0]) else 0; S.append([int(a) if a == int(a) else a, int(k), r, leht, [t[0], t[1]] if t[0] else 0, t[2:4], t[4:6]])
    kasin = list(S); lahedal = lambda a, L, v=.03: any(abs(q[0] - a) < v for q in L)
    sojad = []
    for n in ('vabadusvoitlus', 'jyrioo', 'liivisoda', 'pohjasoda', 'rinne1918', 'rinne1941', 'rinne1944', 'kelleall'):
        for s in loe(f'andmed/soda_{n}.json')['s']:
            a = round(1 + s['t'] / 365.2425, 3)
            if s['t'] and not lahedal(a, [q for q in kasin if q[2] in 'VR' and q[0] > 1000]) and not (n == 'kelleall' and (lahedal(a, kasin + sojad, .25) or a < 1230 or 1917 < a)): sojad.append([a, 3, 'V', n, s['k'], s['p'], s['x']])
    laul = [[s['a'], 3, 'V', 'laulevrevolutsioon', s['k'], s['p'], s['j']] for s in loe('laulevrevolutsioon/sundmused.json')['s'] if not lahedal(s['a'], kasin, .05)]
    TAVA = re.compile(r'^(lahin|piira|vallu|langeb|alist|linnu|rünna|suur|esime|teine|võit|algab|rootsi|poola|taanl|väed|vägi|kõik|jälle|kätte|mandri|kaotat|tagas|lähed|väega|sakslas|eestlas|saarlas)', re.I); tyved = lambda t: {w[:5].lower() for w in re.findall(r'[A-ZÕÄÖÜa-zõäöüšž]{5,}', t) if not TAVA.match(w)}
    def sama(a, n): return any(abs(s[0] - a) < (.06 if a > 1900 else .3) and tyved(n) & (tyved(s[5][0]) | (tyved(s[6][0]) if abs(s[0] - a) < .06 else set())) for s in sojad + kasin if s[0] > 1000)
    lahingud = []
    for x, y, r, n, kus, d in loe('lahingud/kohad.json')['k']:
        a = aastast(d['a'][0])
        if not n[0].startswith(('Sõda algab', 'Krivasoo')) and not sama(a, n[0]) and not lahedal(a, [s for s in sojad + kasin if s[2] == 'V' and s[0] > 1000], .012): lahingud.append([a, 4, 'V', 'lahingud', d['a'], n, d['s']])
    S += sojad + laul + lahingud
    for i, (a, tartu, kooride, n, *_) in enumerate(loe('andmed/laulupeod.json')['read']):
        if i: S.append([a + .5, 4, 'K', 'laulupeod', [str(a)] * 2, [f'{i + 1}. üldlaulupidu', f"The {i + 1}{'th' if 10 < i + 1 < 14 else {1: 'st', 2: 'nd', 3: 'rd'}.get((i + 1) % 10, 'th')} Song Festival"], [f"{'Tartus' if tartu else 'Tallinnas'} esineb {nf(n)} inimest.", f"{nfe(n)} people perform in {'Tartu' if tartu else 'Tallinn'}."]])
    V = sorted((-d['M'], aastast(aeg), aeg, kus) for x, y, r, aeg, kus, d in loe('varinad/kohad.json')['k'] if r == 0 and d.get('a') and d.get('M')); varin = []
    for m, a, aeg, kus in V:   # järeltõugetest jääb ainult kõige tugevam
        if not lahedal(a, varin, .2): kus, _, km = kus.partition('|'); kus = re.sub(r' linn$', '', kus); ken = re.sub(r' küla$', ' village', re.sub(r' saar$', ' island', kus)); km = round(float(km or 0)); varin.append([a, 4, 'L', 'varinad', [aeg, inglise(aeg)], [f'Maavärin: {kus}', f'Earthquake: {ken}'], [f"Tugevus oli {str(-m).replace('.', ',')}.{f' Keskus oli sellest kohast umbes {km} kilomeetri kaugusel.' if km > 4 else ''}", f"The magnitude was {-m}.{f' The centre was about {km} kilometres away.' if km > 4 else ''}"]])
    S += varin
    for x, y, r, n, kus, d in loe('tuletornid/kohad.json')['k']:
        if d.get('a') and (d['a'] < 1900 or d.get('h', 0) >= 20): S.append([d['a'], 4, 'T', 'tuletornid', [f"{'Umbes ' if d.get('q') else ''}{d['a']}", f"{'About ' if d.get('q') else ''}{d['a']}"], [n, re.sub(r' (vana|ülemine|alumine) tuletorn$', lambda m: {'vana': ' old', 'ülemine': ' upper', 'alumine': ' lower'}[m[1]] + ' lighthouse', re.sub('^Tallinna ', 'Tallinn ', n)).replace(' tuletorn', ' lighthouse')], [f"Valmib praegune torn{kohas(d)}.", f"The present tower is completed{kohas(d, 1)}."]])
    for n, a, b in re.findall(r"^  '([^']+)': \{ a: '[^']*', km: \d+, w: '[^']*', o: \[\[(\d+), (\d+)", open(os.path.join(AVA, 'raudteed', 'leht.js'), encoding='utf-8').read(), re.M):
        S.append([int(a) + .5, 4, 'T', 'raudteed', [a, a], [f'Rong hakkab käima: {n}', f'Trains start running: {n}'], [f'Seda raudteed enam ei ole. See suleti {b}. aastal.', f'This railway is gone. It was closed in {b}.']])
        S.append([int(b) + .5, 4, 'T', 'raudteed', [b, b], [f'Raudtee suletakse: {n}', f'Railway closes: {n}'], [f'Rong käis siin {int(b) - int(a)} aastat.', f'Trains ran here for {int(b) - int(a)} years.']])
    for n, linn, a, b, *muu in loe('ajaleht/lehed.json'):
        if not muu and n not in ('Perno Postimees', 'Edasi') and b - a >= 15: S.append([a + .5, 4, 'K', 'ajaleht', [str(a)] * 2, [f'Ilmuma hakkab {n}', f'{n} begins to appear'], [f'Ajaleht ilmus {linna(linn)} kuni {b}. aastani.', f'The newspaper appeared in {linn} until {b}.']])
    for f in loe('andmed/kino.json')['read'][:20]: S.append([f[1] + .5, 4, 'K', 'kino', [str(f[1])] * 2, [f'Kinos: „{f[0]}“', f'In cinemas: “{f[0]}”'], [f'Seda Eesti filmi on kinos vaadatud {nf(f[2])} korda.', f'This Estonian film has been seen {nfe(f[2])} times in cinemas.']])
    for y, (L, *_) in loe('aastahitid/hitid.json').items(): e, n, v = L[0]; S.append([int(y) + .96, 4, 'K', 'aastahitid', [y] * 2, [f'Aastahitt: „{n}“', f'Hit of the year: “{n}”'], [f'Raadio 2 kuulajate lemmik Eesti laul. Esitaja: {e}.', f'The favourite Estonian song of Raadio 2 listeners. Performed by {e.replace(" ja ", " and ")}.']])
    for y, L in loe('eestilaul/laulud.json').items():
        if y != '2001': S.append([int(y) + .13, 4, 'K', 'eestilaul', [y] * 2, [f"{'Eurolaulu' if int(y) < 2009 else 'Eesti Laulu'} võidab „{L[0][1]}“", f"“{L[0][1]}” wins {'Eurolaul' if int(y) < 2009 else 'Eesti Laul'}"], [f'Esitaja: {L[0][0]}. Sellel võistlusel valitakse Eesti laul Eurovisioonile.', f'Performed by {L[0][0].replace(" ja ", " and ")}. This contest picks Estonia’s song for Eurovision.']])
    AVAB = {7: '1992-10-05', 8: '1995-03-21', 9: '1999-03-18', 10: '2003-03-31', 11: '2007-04-02', 12: '2011-04-04', 13: '2015-03-30', 14: '2019-04-04', 15: '2023-04-10'}   # esimene istung stenogrammide järgi
    for n, p, *_ in loe('andmed/koosseisud.json')['read']: p = AVAB.get(n, p); a = aastast(f'{int(p[8:])}. {KUUD[int(p[5:7]) - 1]} {p[:4]}'); S.append([a, 3 if n == 7 else 4, 'V', 'koosseisud', [f'{int(p[8:])}. {KUUD[int(p[5:7]) - 1]} {p[:4]}', inglise(f'{int(p[8:])}. {KUUD[int(p[5:7]) - 1]} {p[:4]}')], [f'{n}. Riigikogu alustab', f'The {n}th Riigikogu begins'], ['Esimene Riigikogu pärast iseseisvuse taastamist.' if n == 7 else 'Pärast valimisi tuleb uus Riigikogu esimest korda kokku.', 'The first Riigikogu since independence was restored.' if n == 7 else 'The newly elected members meet for the first time.']])
    L = loe('andmed/linnarahvas.json'); T = loe('andmed/triibud.json')['read'][0]; M = [(v, T[1] + i) for i, v in enumerate(T[2]) if v is not None]
    for v, a in (min(M), max(M)): soe = v == max(M)[0]; S.append([a + .5, 3, 'L', 'triibud', [str(a)] * 2, ['Tallinna kõige soojem aasta' if soe else 'Tallinna kõige külmem aasta', 'Tallinn’s warmest year' if soe else 'Tallinn’s coldest year'], [f"Aasta keskmine temperatuur on {str(v / 10).replace('.', ',')} °C. Ilma on siin mõõdetud alates {T[1]}. aastast.".replace('-', '−'), f'The average temperature of the year is {v / 10} °C. Weather has been measured here since {T[1]}.'.replace('-', '−')]])
    S.sort(key=lambda s: (s[0], s[1])); return S


linna = lambda n: {'Tallinn': 'Tallinnas', 'Tartu': 'Tartus', 'Viljandi': 'Viljandis', 'Rakvere': 'Rakveres', 'Paide': 'Paides', 'Kuressaare': 'Kuressaares', 'Pärnu': 'Pärnus', 'Narva': 'Narvas', 'Võru': 'Võrus', 'Valga': 'Valgas', 'Haapsalu': 'Haapsalus'}[n]
kohas = lambda d, en=0: (f", see on {f"{d['h']:g}".replace('.', ',')} meetrit kõrge" if not en else f", {d['h']:g} metres tall") if d.get('h') else ''


def inglise(t):
    for a, b in zip(KUUD, 'January February March April May June July August September October November December'.split()): t = t.replace(a, b)
    return re.sub(r'(\d{1,2})\. ', r'\1 ', t)


def aastad():
    A = []
    def rida(leht, nimi, kuju, algus, v, **muu): A.append({'l': leht, 'n': nimi, 'f': kuju, 'a': algus, 'v': v, **muu})
    def reast(R, i=1): o = {r[0]: r[i] for r in R}; a = min(o); return a, [o.get(y) for y in range(a, max(o) + 1)]
    V = koodid('RV021'); Y, v = stat('RV021', Sugu=[V['Sugu']['Mehed ja naised']], Aasta='*', **{'Vanuserühm': [V['Vanuserühm']['Vanuserühmad kokku']]}); P = {int(a): x for a, x in zip(Y, v)}
    assert P[1934] is None or P[1934] > 1e6
    L = loe('andmed/linnarahvas.json'); loendus = dict(zip(L['aastad'], [881455, 958351, 1107059, 1126413, 1196791, 1356079, 1464476, 1565662, 1370052, 1294455, 1331824]))
    rahvas = {1881: loendus[1881], 1897: loendus[1897], 1922: loendus[1922], **{a: x for a, x in P.items() if x}}; a0 = 1881
    rida('rahvastik', ['Rahvaarv', 'Population'], ['{} inimest', '{} people'], a0, [rahvas.get(y) for y in range(a0, max(rahvas) + 1)], umbes=[[1208, 165000], [1620, 100000], [1695, 350000], [1712, 150000]])
    rida('linnarahvas', ['Tallinna rahvaarv', 'Population of Tallinn'], ['{} inimest', '{} people'], 1881, [dict(zip(L['aastad'], L['read'][0][3])).get(y) for y in range(1881, 2022)])
    V = koodid('RV030')['Näitaja']; Y, v = stat('RV030', Aasta='*', **{'Näitaja': [V['Elussünnid'], V['Surmad']]}); Y = [int(y) for y in Y]; assert Y == list(range(Y[0], Y[-1] + 1))
    rida('synnikuu', ['Sündis lapsi', 'Children born'], ['{}', '{}'], Y[0], v[::2]); rida('eluiga', ['Suri inimesi', 'People died'], ['{}', '{}'], Y[0], v[1::2])
    V = koodid('RV047')['Näitaja']; Y, v = stat('RV047', Aasta='*', **{'Näitaja': [V['Abielusid kokku'], V['Lahutusi kokku']]}); Y = [int(y) for y in Y]
    rida('pulmad', ['Abielluti', 'Marriages'], ['{} korda', '{}'], Y[0], v[::2]); rida('pulmad', ['Lahutati', 'Divorces'], ['{} korda', '{}'], Y[0], v[1::2])
    a, v = reast(loe('andmed/imikud.json')['read']); rida('imikud', ['Suri esimesel eluaastal', 'Died in the first year of life'], ['{} last 1000-st', '{} per 1,000 births'], a, v, k=1)
    E = loe('andmed/eluiga.json'); rida('eluiga', ['Oodatav eluiga sünnil', 'Life expectancy at birth'], ['{} aastat', '{} years'], E['aastad'][0], E['synnil']['k'], k=1)
    T = loe('andmed/triibud.json')['read'][0]; rida('triibud', ['Tallinna aasta keskmine temperatuur', 'Average temperature in Tallinn'], ['{} °C', '{} °C'], T[1], [None if x is None else x / 10 for x in T[2]], k=1)
    K = loe('andmed/koolid.json'); o = {**{a: n for a, n in K['ennem']}, **{r[0]: r[1] for r in K['read']}}; rida('koolid', ['Üldhariduskoole', 'General education schools'], ['{}', '{}'], min(o), [o.get(y) for y in range(min(o), max(o) + 1)])
    L = loe('andmed/laulupeod.json')['read']; o = {r[0]: r[3] for r in L}; rida('laulupeod', ['Laulupeol esinejaid', 'Song Festival performers'], ['{}', '{}'], min(o), [o.get(y) for y in range(min(o), max(o) + 1)])
    P = loe('andmed/pikkus.json')['read'][0]; rida('pikkus', ['Sel aastal sündinud naised kasvasid', 'Women born that year grew to'], ['{} cm pikkuseks', '{} cm'], 1896, P[1], k=1); rida('pikkus', ['Sel aastal sündinud mehed kasvasid', 'Men born that year grew to'], ['{} cm pikkuseks', '{} cm'], 1896, P[2], k=1)
    T = loe('andmed/toiduhinnad.json'); H = dict((r[0], r[1]) for r in T['read']); rida('toiduhinnad', ['Keskmine brutopalk kuus', 'Average gross monthly wage'], ['{} €', '€{}'], T['algus'], T['palk']); rida('toiduhinnad', ['Leivakilo hind', 'Price of a kilo of bread'], ['{} €', '€{}'], T['algus'], H['leib'], k=2)
    a, v = reast(loe('andmed/vool.json')['read']); rida('vool', ['Eestis tehti elektrit', 'Electricity made in Estonia'], ['{} TWh', '{} TWh'], a, [x / 1000 for x in v], k=1)
    a, v = reast(loe('andmed/polevkivi.json')['read']); rida('polevkivi', ['Kaevandati põlevkivi', 'Oil shale mined'], ['{} mln tonni', '{} million tonnes'], a, [x / 1000 for x in v], k=1)
    a, v = reast(loe('andmed/piim.json')['read']); rida('piim', ['Lehm andis aastas piima', 'Milk from one cow'], ['{} kg', '{} kg'], a, [None if x is None else round(x) for x in v])
    a, v = reast(loe('andmed/veekulu.json')['read']); rida('veekulu', ['Inimene kulutas päevas vett', 'Water used per person a day'], ['{} liitrit', '{} litres'], a, v)
    M = loe('andmed/mangud.json')['aastaread']
    for leht, k, nimi, kuju in (('raamatukogud', 'raamatukogud', ['Rahvaraamatukogusid', 'Public libraries'], ['{}', '{}']), ('kari', 'veised', ['Veiseid', 'Cattle'], ['{} tuhat', '{} thousand']), ('muuseumid', 'muuseum', ['Muuseumides käidi', 'Museum visits'], ['{} korda', '{}']), ('turistid', 'turistid', ['Välismaalasi ööbis majutuskohtades', 'Foreign guests in accommodation'], ['{}', '{}'])): rida(leht, nimi, kuju, M[k][0], M[k][1])
    a, v = reast(loe('andmed/suits.json')['read'][0][1]); rida('suits', ['Suitsetas iga päev', 'Smoked every day'], ['{}% 16–64-aastastest', '{}% of people aged 16–64'], a, v, k=1)
    P = loe('heliplaadid/plaadid.json'); rida('heliplaadid', ['Ilmus Eesti muusika plaate', 'Estonian records released'], ['{}', '{}'], P['a'], [sum(n) or None for n in P['n']])
    E = loe('andmed/eurovisioon.json')['read']; o = {r[0]: sum(r[1].values()) for r in E if r[1]}; rida('eurovisioon', ['Eurovisiooni finaalis sai Eesti', 'Estonia’s Eurovision final score'], ['{} punkti', '{} points'], min(o), [o.get(y) for y in range(min(o), max(o) + 1)])
    for r in A: assert os.path.isdir(os.path.join(AVA, r['l'])), r['l']
    return A


def nimed():
    """Kõige levinum tüdruku- ja poisinimi sünniaja järgi: [algus, lõpp, tüdruk, poiss]."""
    return [[2021 - 5 * i, 2025 - 5 * i, N[0][0], M[0][0]] for i, (N, M) in enumerate(loe('nimed/edetabel.json')['ajad'][:17])][::-1]


def valitsejad():
    """Kes valitses Tallinnat, Tartut ja Kuressaaret (vastavad kihelkonnad)."""
    D = loe('andmed/soda_kelleall.json'); K = [k[0] for k in loe('andmed/murded.json')['kihelkonnad']]
    return {'v': {k: [q[0], q[1], q[2], q[3]] for k, q in D['pooled'].items()}, 'r': [[n, e, [[round(1 + t / 365.2425, 2), p] for t, p in D['k'][K.index(k)]]] for n, e, k in (('Tallinn', 'Tallinn', 'Jüri'), ('Tartu', 'Tartu', 'Tartu-Maarja'), ('Kuressaare', 'Kuressaare', 'Kaarma'))]}


if __name__ == '__main__':
    kaust = os.path.join(AVA, 'ajatelg'); os.makedirs(kaust, exist_ok=True); S, A = sundmused(), aastad(); pakk = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    seis = datetime.date.today().isoformat(); n = ',\n'
    open(os.path.join(kaust, 'lood.json'), 'w', encoding='utf-8').write(f'{{"seis":"{seis}","voim":{pakk(valitsejad())},"s":[\n{n.join(map(pakk, S))}\n]}}\n')
    open(os.path.join(kaust, 'aastad.json'), 'w', encoding='utf-8').write(f'{{"seis":"{seis}","nimed":{pakk(nimed())},"read":[\n{n.join(map(pakk, A))}\n]}}\n')
    print(len(S), 'sündmust,', len(A), 'aastarida;', {k: sum(s[1] == k for s in S) for k in (1, 2, 3, 4)})
