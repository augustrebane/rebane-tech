"""Teema „Valimised 2027“: hääletuskohad, kandidaadid, kohtade jagamine, hääletamine aastate kaupa ja välismaal, erakondade raha ja osalus valimiste ajal.

Allikad: Valimiste infosüsteemi avaandmed (opendata.valimised.ee), Riigi valimisteenistuse valimiste statistika 1992–2023 ja Vabariigi Valimiskomisjoni otsus kohtade jagamise kohta (valimised.ee), Maa- ja Ruumiamet (aadressid), Erakondade Rahastamise Järelevalve Komisjon (erjk.ee).

2027. aasta failid võetakse kasutusele siis, kui need on täis: enne seda jääb leht eelmiste valimiste andmete juurde. Kandidaatide nimesid ega sünniaegu failidesse ei pane, ainult vanus ja sugu."""
import csv, datetime, functools, hashlib, html, io, json, os, re, time, urllib.error, urllib.parse, urllib.request

from tervishoid import TANA, kirjuta

VIS, UUS = 'https://opendata.valimised.ee/api/', 'RK_2027'
VALIMISPAEV = {'RK_2023': datetime.date(2023, 3, 5), 'RK_2027': datetime.date(2027, 3, 7), 'KOV_2025': datetime.date(2025, 10, 19)}
# Kohti igas ringkonnas: 2023 ja 2027 (Vabariigi Valimiskomisjon, 3.12.2026)
KOHTI = {'RK_2023': [10, 13, 8, 16, 6, 5, 6, 7, 7, 8, 8, 7], 'RK_2027': [10, 13, 8, 16, 6, 5, 6, 6, 8, 8, 8, 7]}


def lae(url, paus=.5):
    """Tekst või None, kui sellist faili veel ei ole."""
    for k in range(3):
        try:
            time.sleep(paus)
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60) as v:
                return v.read().decode('utf-8-sig')
        except urllib.error.HTTPError as e:
            if e.code == 404: return None
            if k == 2: raise
        except (OSError, TimeoutError):
            if k == 2: raise
        time.sleep(4)


@functools.lru_cache(None)
def xml(valimine, fail):
    """Üks valimiste XML-fail (iga faili küsime ühe ringi jooksul ühe korra) või '', kui seda veel ei ole. Poolik, tühi või vale vastus on viga: siis jäävad lehele eelmised arvud."""
    s = lae(f'{VIS}{valimine}/{fail}.xml')
    if s is None: return ''
    if not s.lstrip().startswith('<?xml') or not s.rstrip().endswith('</OutputReport>'): raise RuntimeError(f'{valimine}/{fail}: vastus on poolik')
    return s


def vana(kaust, nimi):
    try: return json.load(open(os.path.join(kaust, nimi + '.json'), encoding='utf-8'))
    except (OSError, ValueError): return None


def tabel(valimine, fail):
    s = lae(f'{VIS}{valimine}/{fail}_et.csv'); return list(csv.DictReader(io.StringIO(s), delimiter=';')) if s else []


# ---- Kus hääletada ----
def geokoodi(aadress):
    """(x, y) Maa- ja Ruumiameti aadressiotsingust, kuni 2 päringut sekundis."""
    d = json.loads(lae('https://inaadress.maaamet.ee/inaadress/gazetteer?' + urllib.parse.urlencode({'address': aadress.replace(' maakond', '').strip(), 'results': 1})) or '{}'); q = (d.get('addresses') or [None])[0]
    if not q: return None
    x, y = int(float(q['viitepunkt_x'])), int(float(q['viitepunkt_y'])); return (x, y) if 36e4 < x < 75e4 and 637e4 < y < 664e4 else None


def paevad(L):
    """Päevade hulk vahemikena: '1013-1018' või '1017-1017,…'."""
    P, O = sorted(L), []
    for d in P:
        if O and (d - O[-1][1]).days == 1: O[-1][1] = d
        else: O.append([d, d])
    return ','.join(f'{a:%m%d}-{b:%m%d}' for a, b in O)


def haaletuskohad(kaust, valimised=(UUS, 'KOV_2025')):
    """Read: [x, y, hoone nimi, aadress, linn või vald, Tallinnas linnaosa, ringkond, avatud valimispäeval, eelhääletamise päevad, kas pääseb ratastooliga]. Üks rida on üks hoone."""
    enne = vana(kaust, 'haaletuskoht') or {'read': []}; teada = {q[3]: (q[0], q[1]) for q in enne['read']}
    for v in valimised:
        R = tabel(v, 'POLLING_STATION_LOCATIONS')
        if len({q['Aadress'] for q in R if q['Valimispäev või eelhääletamine'] == 'V'}) >= 250: break
    else: raise RuntimeError('hääletuskohti ei ole')
    if enne.get('valimine') == v and v != UUS: return      # need kohad enam ei muutu
    J = {}
    for q in R:
        a = q['Aadress'].strip(); w = J.setdefault(a, dict(n=set(), V=0, E=set(), L=1, k=q['KOV või linnaosa'].strip(), r=int(re.search(r'nr (\d+)', q['Valimisringkond'])[1]))); w['n'].add(re.sub(r'\s+', ' ', q['Asukoha nimetus']).strip())
        if q['Valimispäev või eelhääletamine'] == 'V': w['V'] = 1
        else:
            m, n = (datetime.date.fromisoformat(s) for s in re.findall(r'\d{4}-\d\d-\d\d', q['Valimispäev või eelhääletamise päev']))
            w['E'] |= {m + datetime.timedelta(i) for i in range((n - m).days + 1)}
        if q['Ligipääsetavus on olemas'] != 'true': w['L'] = 0
    L, puudu = [], []
    for a, w in J.items():
        t = re.sub(r', [^,]* maakond$', '', a); xy = teada.get(t) or geokoodi(a)
        if not xy: puudu.append(t); continue
        tln = w['k'].endswith('linnaosa'); L.append([*xy, sorted(w['n'])[0], t, 'Tallinn' if tln else w['k'], w['k'] if tln else '', w['r'], w['V'], paevad(w['E']), w['L']])
    if len(puudu) > len(J) * .03 or len({q[4] for q in L}) < 78: raise RuntimeError(f'asukohata {len(puudu)}, omavalitsusi {len({q[4] for q in L})}')
    kirjuta(kaust, 'haaletuskoht', dict(kuni=VALIMISPAEV[v].isoformat(), valimine=v, read=L), 300)


# ---- Kandidaadid ----
VAIKE = {'von', 'van', 'der', 'den', 'af', 'zu'}
suurtaht = lambda n, pere=True: re.sub(r"[^\s'’-]+", lambda m: m[0].lower() if pere and m[0].lower() in VAIKE else m[0][0].upper() + m[0][1:].lower().replace('i\u0307', 'i'), ' '.join(n.split()))      # „von“ ja teised on väikese tähega ainult perekonnanimes


def kandidaadinimed(kaust, s, valimine):
    """2027. aasta kandidaatide ametlik nimekiri. Read: [nimi, number, erakonna järjekord loendis `erakonnad`, ringkond], numbri järgi; erakonnad on tähestiku järjekorras ja üksikkandidaadid (tühi nimi) lõpus. Muud (vanus, haridus, töökoht) siia faili ei pane."""
    import erakonnad as E
    LYHI = {t: n for n, t, _ in E.TEADA.values() if t}; nr = p = None; L = []
    for m in re.finditer(r'<districtNumber>(\d+)</districtNumber>|<party>\s*<partyCode>([^<]*)</partyCode>\s*<partyName>([^<]*)</partyName>|<candidate>([\s\S]*?)</candidate>', s):
        if m[1]: nr = int(m[1]); continue
        if m[4] is None: p = LYHI.get(m[2]) or ('' if 'SIK' in m[2] and 'ksik' in m[3] else E.ilus(html.unescape(m[3]))); continue
        ees, pere = (re.search(f'<{k}>([^<]*)', m[4])[1] for k in ('forename', 'surname')); L.append([f'{suurtaht(html.unescape(ees), False)} {suurtaht(html.unescape(pere))}', int(re.search(r'<candidateRegNumber>(\d+)', m[4])[1]), p, nr])
    N = sorted({q[2] for q in L}, key=lambda n: (not n, E.tahestik(n)))
    if len({q[1] for q in L}) != len(L) or len({q[3] for q in L}) != 12 or not all(q[2] is not None and len(q[0]) > 4 for q in L): raise RuntimeError(f'kandidaatide nimekiri: {len(L)} nime, {len(N)} erakonda')
    kirjuta(kaust, 'kandidaadinimed', dict(kuni=min(TANA, VALIMISPAEV[valimine]).isoformat(), aasta=VALIMISPAEV[valimine].year, erakonnad=N, read=sorted(([n, k, N.index(e), r] for n, k, e, r in L), key=lambda q: q[1])), 400)


def kandidaadid(kaust, valimised=(UUS, 'RK_2023')):
    """Read: [vanus valimispäeval, naine, ringkond, kas osutus valituks], nooremad ees. Uued kandidaadid võtame siis, kui registreerimise tähtaeg (40. päev enne valimisi) on möödas."""
    for v in valimised:
        P = VALIMISPAEV[v]
        if TANA < P - datetime.timedelta(39): continue
        s = xml(v, 'ELECTION_CANDIDATES'); K, nr = [], None
        for m in re.finditer(r'<districtNumber>(\d+)</districtNumber>|<candidate>([\s\S]*?)</candidate>', s):
            if m[1]: nr = int(m[1]); continue
            d, k, y = map(int, re.search(r'<birthday>(\d+)\.(\d+)\.(\d+)', m[2]).groups()); K.append([P.year - y - ((P.month, P.day) < (k, d)), int(re.search(r'<sex>(\w)', m[2])[1] == 'F'), nr, int(re.search(r'<candidateRegNumber>(\d+)', m[2])[1])])
        if len(K) >= 600: break      # vähem on osaline nimekiri: kõige vähem on kandidaate olnud 628 (1992)
        if v == UUS and (vana(kaust, 'kandidaadid') or {}).get('aasta') == VALIMISPAEV[v].year: raise RuntimeError(f'kandidaate {len(K)}, varem oli rohkem')
    else: raise RuntimeError('kandidaate ei ole')
    t = xml(v, 'RESULTS'); V = {int(re.search(r'<registrationNumber>(\d+)', q)[1]) for q in re.findall(r'<candidate>[\s\S]*?</candidate>', t) if '<elected>true' in q}
    if len(V) not in (0, 101) or len({q[2] for q in K}) != 12 or min(q[0] for q in K) < 21: raise RuntimeError(f'valituid {len(V)}, ringkondi {len({q[2] for q in K})}')
    kirjuta(kaust, 'kandidaadid', dict(kuni=min(TANA, VALIMISPAEV[v]).isoformat(), aasta=VALIMISPAEV[v].year, kohti=KOHTI[v], read=sorted(q[:3] + [int(q[3] in V)] for q in K)), 400)
    if v == UUS: kandidaadinimed(kaust, s, v)


# ---- Valimiste statistika 1992–2023 (valimised.ee, vaadatud 31.12.2026); 2027. aasta lisandub ise ----
# aasta: (valijaid nimekirjas, hääletajaid, kandidaate, kehtetuid sedeleid %)
RIIGIKOGU = {1992: (689319, 467628, 628, 2.0), 1995: (791957, 545801, 1256, .9), 1999: (857270, 492356, 1885, 1.6), 2003: (859714, 500686, 963, 1.2), 2007: (897243, 555463, 975, .9), 2011: (913346, 580264, 789, .9), 2015: (899793, 577910, 872, .7), 2019: (887420, 565045, 1099, .7), 2023: (966129, 613801, 968, .6)}
# aasta: (internetis, eelhääletamisel oma ringkonnas, eelhääletamisel mujal)
EEL = {1999: (0, 63150, 8305), 2003: (0, 105688, 19701), 2007: (30275, 103144, 38099), 2011: (140846, 83099, 26098), 2015: (176328, 71352, 48334), 2019: (247232, 59089, 40088), 2023: (312181, 128769, 12913)}
# välismaal elavad hääletajad: (paberil, internetis)
VALIS = {1992: (9349, 0), 1995: (6678, 0), 1999: (3294, 0), 2003: (1915, 0), 2007: (2146, 119), 2011: (1568, 1195), 2015: (1251, 2747), 2019: (2107, 4347), 2023: (1826, 7264)}


# 2023. aasta tulemus, mis enam ei muutu: kehtivaid hääli ringkondades, isiku-, ringkonna- ja kompensatsioonimandaate, hääletajaid kuuel eelhääletamise päeval ja valimispäeval (funktsioonidest tulemus ja paevade_kaupa, 31.12.2026)
A2023 = dict(haali=[61610, 74813, 51084, 105586, 35856, 28277, 29542, 39297, 46891, 49068, 44403, 43872], mandaadid=[9, 66, 26], paevad=[78563, 64787, 61429, 69178, 86040, 96860, 156944])


def osavott(valimine):
    """Osavõtt maakondade kaupa: ({maakond, Tallinn, Tartu linn, FOREIGN, TOTAL: [[hääletanuid, % valijatest], …]}, millal koostatud). Kuus esimest seisu on eelhääletamise päevade õhtud, siis valimispäev kell 12, 16 ja 20."""
    s = xml(valimine, 'PARTICIPATION_INFO'); O = {re.search(r'<description>([^<]*)', d)[1]: [[int(a), float(b)] for a, b in re.findall(r'<votedCount>(\d+)</votedCount>\s*<percentage>([^<]*)', d)] for d in re.findall(r'<participationInfo>[\s\S]*?</participationInfo>', s)}
    return O, (re.search(r'<generated>([^<]+)', s) or ['', ''])[1]


def tulemus(valimine):
    """Lõplik tulemus, kui kõigi jaoskondade ja e-hääled on loetud ning 101 kohta jagatud, muidu None: valijaid, hääletanuid, kehtetuid sedeleid, internetis, enne valimispäeva jaoskonnas, välismaal paberil, kehtivaid hääli ringkondades, isiku-, ringkonna- ja kompensatsioonimandaate."""
    s = xml(valimine, 'RESULTS'); arv = lambda t: int((re.search(rf'<{t}>(\d+)', s) or [0, 0])[1])
    if not arv('totalPollingStationsCount') or arv('confirmedPollingStationsCount') < arv('totalPollingStationsCount') or '<eVotesCounted>true' not in s: return None
    i = s.find('<districts>'); D = [int(q) for q in re.findall(r'<statistics>\s*<votes>(\d+)', s[i:])]; M = [sum(1 for q in re.findall(r'<candidate>[\s\S]*?</candidate>', s[:i]) if f'<mandateType>{t}' in q) for t in ('PERSONAL', 'DISTRICT', 'COMPENSATION')]
    if len(D) != 12 or sum(M) != 101: return None
    q = dict(re.findall(r'<name>([^<]*)</name>\s*<value>(\d+)', xml(valimine, 'VOTING_RESULT_IN_COUNTIES')[:4000])); L = [int(q.get(n, 0)) for n in ('Valijaid', 'Hääletanuid', 'Kehtetuid sedeleid', 'Elektrooniliselt hääletanuid', 'Eelhääletanuid', 'Välisriikides hääletanuid')]
    if not all(L) or sum(D) + L[2] != L[1]: return None
    return dict(zip(('valijaid', 'haaletajaid', 'kehtetuid', 'internetis', 'enne', 'valis'), L), haali=D, mandaadid=M)


def paevade_kaupa(valimine, kokku):
    """Hääletajaid kuuel eelhääletamise päeval ja valimispäeval."""
    T = [q[0] for q in osavott(valimine)[0]['TOTAL']]; P = [b - a for a, b in zip([0] + T[:5], T[:6])] + [T[8] - T[5]]
    if len(T) != 9 or sum(P) != kokku: raise RuntimeError(f'päevad {P}')
    return P


def valmis(kaust, nimi, uus, enne):
    """Kas failis on kõik, mida praegu teada saab: hääletamine ei ole veel alanud (`enne` päeva enne valimispäeva) või on kinnitatud tulemus juba kirjas."""
    d, P = vana(kaust, nimi), VALIMISPAEV[uus]; return bool(d) and (TANA < P - datetime.timedelta(enne) or TANA > P + datetime.timedelta(35) and d['kuni'] >= P.isoformat() and 'esialgne' not in d)


def tulemused(kaust, uus=UUS):
    """Neli faili, mille arvud tulevad valimiste lõpptulemusest: `kohahind`, `haaletusaeg`, `valimisosalus` ja välismaal hääletanud failis `valismaal`. 2027. aasta rida tekib siis, kui kõik hääled on loetud; kuni valimiste tulemus on kinnitamata, on failides `esialgne`."""
    if valmis(kaust, 'kohahind', uus, 0) and valmis(kaust, 'haaletusaeg', uus, 0) and valmis(kaust, 'valimisosalus', uus, 0): return
    A = A2023; U = tulemus(uus) if TANA >= VALIMISPAEV[uus] else None; y = VALIMISPAEV[uus].year
    if not U and (vana(kaust, 'kohahind') or {}).get('kuni', '') >= VALIMISPAEV[uus].isoformat(): return      # ülelugemise ajal jääb lehele eelmine tulemus
    lisa = dict(esialgne=1) if U and TANA < VALIMISPAEV[uus] + datetime.timedelta(45) else {}; kuni = VALIMISPAEV[uus].isoformat() if U else '2023-03-05'
    kirjuta(kaust, 'kohahind', dict(kuni=kuni if U else '2026-12-03', **lisa, read=[[2023, KOHTI['RK_2023'], A['haali'], A['mandaadid']], [2027, KOHTI['RK_2027'], *([U['haali'], U['mandaadid']] if U else [None, None])]]), 2)
    E = [[v, RIIGIKOGU[v][1], e, a + b, RIIGIKOGU[v][1] - e - a - b] for v, (e, a, b) in EEL.items()]
    if U: E.append([y, U['haaletajaid'], U['internetis'], U['enne'], U['haaletajaid'] - U['internetis'] - U['enne']])
    kirjuta(kaust, 'haaletusaeg', dict(kuni=kuni, **lisa, paevad=paevade_kaupa(uus, U['haaletajaid']) if U else A['paevad'], read=E), 7)
    O = [[v, *q] for v, q in RIIGIKOGU.items()]
    if U: O.append([y, U['valijaid'], U['haaletajaid'], len(re.findall('<candidate>', xml(uus, 'ELECTION_CANDIDATES'))), round(U['kehtetuid'] / U['haaletajaid'] * 100, 1)])
    kirjuta(kaust, 'valimisosalus', dict(kuni=kuni, **lisa, read=O), 9)
    return U


def valimisohtu(kaust, uus=UUS):
    """Read: [aasta, {maakond, Tallinn, Tartu linn, FOREIGN, TOTAL: seisud}], uuemad ees; 2027. aasta rida tekib esimese hääletamispäeva õhtul. `aeg`: millal viimane seis on koostatud; `praegu`: [kellaaeg, hääletajaid, neist internetis, % valijatest] vahepealne koguarv; `loetud`: [loetud jaoskondi, jaoskondi kokku, kas e-hääled on loetud] valimisõhtul."""
    if valmis(kaust, 'valimisohtu', uus, 6): return
    O, aeg = osavott(uus); n = len(O.get('TOTAL', [])); L, lisa = [], {}; y = VALIMISPAEV[uus].year; V = vana(kaust, 'valimisohtu') or {}
    if n < max([len(q[1]['TOTAL']) for q in V.get('read', []) if q[0] == y] or [0]): raise RuntimeError(f'seise {n}, varem oli rohkem')
    if n:
        if n > 9 or len(O) != 19: raise RuntimeError(f'seise {n}, ridu {len(O)}')
        L.append([y, {k: v[:n] for k, v in O.items()}])
    q = json.loads(lae(f'{VIS}{uus}/total-voters.json') or '{}').get('TOTAL') or {}
    if q.get('total-voters') and q.get('eligible-voters'): lisa['praegu'] = [q['time'], q['total-voters'], q['online-voters'], round(q['total-voters'] / q['eligible-voters'] * 100, 1)]; aeg = max(aeg, q['time'])
    elif 'praegu' in V: lisa['praegu'] = V['praegu']; aeg = max(aeg, V['praegu'][0])
    s = xml(uus, 'RESULTS') if TANA >= VALIMISPAEV[uus] else ''
    if s and (m := re.search(r'<confirmedPollingStationsCount>(\d+)</confirmedPollingStationsCount>\s*<totalPollingStationsCount>(\d+)', s)): lisa['loetud'] = [int(m[1]), int(m[2]), int('<eVotesCounted>true' in s)]
    elif 'loetud' in V: raise RuntimeError('loetud jaoskondade arv puudub')
    enne = next((q[1] for q in V.get('read', []) if q[0] == 2023), None); A = enne if enne and len(enne) == 19 else osavott('RK_2023')[0]      # 2023. aasta arvud enam ei muutu
    if len(A) != 19 or any(len(q) != 9 for q in A.values()): raise RuntimeError('2023. aasta osavõtt')
    on = n or lisa; kirjuta(kaust, 'valimisohtu', dict(kuni=aeg[:10] if on else '2023-03-05', aeg=aeg if on else '', **lisa, read=[*L, [2023, A]]), 1)


def ringkondade_haaled(s):
    """Tulemuste failist iga ringkond: [loetud jaoskondi, kokku, kas e-hääled on loetud, {erakond: hääli}]; üksikkandidaadid on koos tühja nime all."""
    import erakonnad as E
    LYHI = {t: n for n, t, _ in E.TEADA.values() if t}; O = {}
    for d in re.findall(r'<district>[\s\S]*?</district>', s[s.find('<districts>'):] if '<districts>' in s else ''):
        V = {}; arv = lambda t: int((re.search(rf'<{t}>(\d+)', d) or [0, 0])[1])
        for n, k, h in re.findall(r'<party>\s*<name>([^<]*)</name>\s*<code>([^<]*)</code>\s*<votes>(\d+)', d): V[LYHI.get(k) or E.ilus(html.unescape(n))] = int(h)
        y = sum(int(h) for q in re.findall(r'<independentCandidate>[\s\S]*?</independentCandidate>', d) for h in re.findall(r'<votes>(\d+)', q))
        if y: V[''] = y
        kokku = int((re.search(r'<statistics>\s*<votes>(\d+)', d) or [0, 0])[1])
        if sum(V.values()) != kokku: raise RuntimeError(f'ringkond {arv("number")}: häältest {kokku} on erakondade kaupa {sum(V.values())}')
        O[arv('number')] = [arv('confirmedPollingStationsCount'), arv('totalPollingStationsCount'), int('<eVotesCounted>true' in d), V]
    if O and sorted(O) != list(range(1, 13)): raise RuntimeError(f'ringkondi {len(O)}')
    return [O[i] for i in sorted(O)]


def ringkonnatulemus(kaust, uus=UUS):
    """Leht „Minu valimised“. Read: 12 ringkonda järjekorras, [2023. aasta hääled {erakond: hääli}, 2027. aasta seis nagu funktsioonis ringkondade_haaled või None]. Valimisõhtul lisanduvad `loetud`: [jaoskondi, kokku, kas e-hääled on loetud], `kand`: {kandidaadi number: hääli} ja `valitud`: numbrid, kui kohad on jagatud. Nimesid siin ei ole, need on failis kandidaadinimed."""
    P = VALIMISPAEV[uus]; V = vana(kaust, 'ringkonnatulemus') or {}
    if V and (TANA < P or TANA > P + datetime.timedelta(35)): return
    A = [q[0] for q in V['read']] if V else [q[3] for q in ringkondade_haaled(xml('RK_2023', 'RESULTS'))]; s = xml(uus, 'RESULTS') if TANA >= P else ''; B, lisa = ringkondade_haaled(s), {}
    if B and sum(sum(q[3].values()) for q in B):
        m = re.search(r'<confirmedPollingStationsCount>(\d+)</confirmedPollingStationsCount>\s*<totalPollingStationsCount>(\d+)', s); K, on = {}, []
        for q in re.findall(r'<candidate>[\s\S]*?</candidate>', s[:s.find('<districts>')]):
            nr = int(re.search(r'<registrationNumber>(\d+)', q)[1]); K[nr] = int(re.search(r'<votes>(\d+)', q)[1])
            if '<elected>true' in q: on.append(nr)
        lisa = dict(loetud=[int(m[1]), int(m[2]), int('<eVotesCounted>true' in s)], kand=dict(sorted(K.items())), **({'valitud': sorted(on)} if len(on) == 101 else {}))
    elif 'loetud' in V: raise RuntimeError('ringkondade hääled puuduvad, varem olid')
    else: B = []
    kirjuta(kaust, 'ringkonnatulemus', dict(kuni=P.isoformat() if B else '2023-03-05', **lisa, read=[[a, B[i] if B else None] for i, a in enumerate(A)]), 12)


# ---- Hääletamine välismaal ----
# välisesinduse nime lõpp: (linn, riik, laiuskraad, pikkuskraad)
LINNAD = {'New Yorgis': ('New York', 'US', 40.75, -73.97), 'San Franciscos': ('San Francisco', 'US', 37.79, -122.4), 'Washingtonis': ('Washington', 'US', 38.91, -77.05), 'Abu Dhabis': ('Abu Dhabi', 'AE', 24.45, 54.38), 'Canberras': ('Canberra', 'AU', -35.31, 149.1), 'Viinis': ('Viin', 'AT', 48.2, 16.37), 'Brüsselis': ('Brüssel', 'BE', 50.84, 4.37), 'Kairos': ('Kairo', 'EG', 30.06, 31.22), 'Thbilisis': ('Thbilisi', 'GE', 41.72, 44.78), 'Pekingis': ('Peking', 'CN', 39.95, 116.45), 'Madridis': ('Madrid', 'ES', 40.43, -3.68), 'Haagis': ('Haag', 'NL', 52.09, 4.3), 'Dublinis': ('Dublin', 'IE', 53.33, -6.26), 'Tel Avivis': ('Tel Aviv', 'IL', 32.07, 34.79), 'New Delhis': ('New Delhi', 'IN', 28.6, 77.19), 'Roomas': ('Rooma', 'IT', 41.92, 12.5), 'Tokyos': ('Tokyo', 'JP', 35.67, 139.71), 'Torontos': ('Toronto', 'CA', 43.67, -79.39), 'Ottawas': ('Ottawa', 'CA', 45.42, -75.7), 'Astanas': ('Astana', 'KZ', 51.13, 71.43), 'Soulis': ('Soul', 'KR', 37.56, 126.98), 'Ateenas': ('Ateena', 'GR', 37.99, 23.76), 'Vilniuses': ('Vilnius', 'LT', 54.69, 25.25), 'Riias': ('Riia', 'LV', 56.95, 24.11), 'Oslos': ('Oslo', 'NO', 59.92, 10.73), 'Varssavis': ('Varssavi', 'PL', 52.19, 21.02), 'Lissabonis': ('Lissabon', 'PT', 38.73, -9.15), 'Pariisis': ('Pariis', 'FR', 48.87, 2.31), 'Stockholmis': ('Stockholm', 'SE', 59.34, 18.07), 'Bukarestis': ('Bukarest', 'RO', 44.46, 26.08), 'Berliinis': ('Berliin', 'DE', 52.51, 13.36), 'Singapuris': ('Singapur', 'SG', 1.3, 103.84), 'Helsingis': ('Helsingi', 'FI', 60.16, 24.96), 'Londonis': ('London', 'GB', 51.5, -.18), 'Kopenhaagenis': ('Kopenhaagen', 'DK', 55.69, 12.59), 'Prahas': ('Praha', 'CZ', 50.09, 14.4), 'Ankaras': ('Ankara', 'TR', 39.88, 32.86), 'Kiievis': ('Kiiev', 'UA', 50.45, 30.5), 'Budapestis': ('Budapest', 'HU', 47.52, 19.03), 'Minskis': ('Minsk', 'BY', 53.92, 27.6), 'Moskvas': ('Moskva', 'RU', 55.76, 37.6)}


def valismaal(kaust, valimised=(UUS, 'RK_2023'), uus=UUS):
    """Read: [linn, riigi kood, laiuskraad, pikkuskraad, [[kuu ja päev, algus, lõpp], …]]; `haaletajad`: välismaal elavad hääletajad [aasta, paberil, internetis]."""
    for v in valimised:
        R = tabel(v, 'FOREIGN_STATIONS')
        if len(R) >= 25: break
    else: raise RuntimeError('välisesindusi ei ole')
    L = []
    for q in R:
        n = q['Välisesinduse nimi'].strip(); k = next((k for k in LINNAD if n.endswith(k)), None)
        if not k: raise RuntimeError(f'tundmatu linn: {n}')
        A = [[f'{m[2]}{m[1]}', m[4].lstrip('0').replace(':', '.'), m[5].lstrip('0').replace(':', '.')] for m in re.finditer(r'(\d\d)\.(\d\d)\.(\d{4}) (\d\d:\d\d)-(\d\d:\d\d)', q['Hääletamise kuupäev ja kellaaeg'])]
        a = q['Välisesinduse aadress']; muu = {f'{q[1]}{q[0]}' for q in re.findall(r'(\d\d)\.(\d\d)\.\d{4}', a.split('Toronto')[1])} if k == 'Ottawas' and 'Toronto' in a else set()      # Ottawa saatkond võtab hääli vastu ka Torontos, päevad on aadressi sees
        for linn, P in ((k, [p for p in A if p[0] not in muu]), ('Torontos', [p for p in A if p[0] in muu])):
            if P: L.append([*LINNAD[linn], P])
    H = [[y, *q] for y, q in VALIS.items()]; U = tulemus(uus) if TANA >= VALIMISPAEV[uus] else None      # internetis hääletanud = kõik välismaal elavad hääletajad miinus paberil hääletanud
    if U: H.append([VALIMISPAEV[uus].year, U['valis'], osavott(uus)[0]['FOREIGN'][-1][0] - U['valis']])
    kirjuta(kaust, 'valismaal', dict(kuni=VALIMISPAEV[v].isoformat(), aasta=VALIMISPAEV[v].year, haaletajad=H, read=sorted(L, key=lambda q: q[0])), 25)


# ---- Erakondade raha ----
ERJK = 'https://www.erjk.ee/et/api/erjk/{}?period={}&period_to={}&party=all&person=&group=all&quarter=&quarter_to='
TULUD = ['Riigitoetus', 'Rahaline annetus', 'Liikmemaks', 'Tulu erakonna varalt', 'Pangalaen', 'Mitterahaline annetus']
KULUD = [['Tööjõukulud'], ['Majandamiskulud'], ['Telereklaam', 'Raadioreklaam', 'Internetireklaam', 'Välireklaam', 'Ajakirjandusreklaam', 'Reklaamtrükised'], ['Avalike ürituste kulud'], ['Suhtekorralduskulud', 'Publikatsioonide kulud', 'Muud poliitilise tegevuse kulud']]
arv = lambda z: round(float(re.sub(r'\s', '', str(z)).replace(',', '.') or 0))
erakond = lambda n: re.sub(r'^EKRE - ', '', n).replace('ISAMAA Erakond', 'Isamaa Erakond').replace(' - ', ' – ')


def aruanne(liik, aasta):
    """Ühe aasta aruanded: ({erakond: {rida: eurot}}, ametlik kogusumma)."""
    g = json.loads(lae(ERJK.format(liik, aasta, aasta), 1))[0]['groups']; N = [h['value'] for h in g[0]['headings'] if h]; O = {}
    if 'aruandvad' in N[0]:      # erakonnad on ridades
        for r in g[0]['data']: O[r[0]] = {N[i]: arv(r[i]) for i in range(1, len(r))}
    else:                        # erakonnad on veergudes
        for n in N:
            if n != 'Kokku': O[n] = {}
        for r in g[0]['data']:
            for i, n in enumerate(N):
                if n != 'Kokku': O[n][r[0]] = arv(r[i + len(r) - len(N)])
    return O, arv(g[1]['titleBar'][-1]['value'])


def erakonnaraha(kaust):
    """Read: [aasta, {erakonna number loendis `erakonnad`: [tulud järjekorras TULUD, kulud järjekorras KULUD]}]. Aasta läheb faili siis, kui ka viimase kvartali aruanded on esitatud; vanemaid aastaid kui kaks viimast uuesti ei küsi."""
    enne = {q[0]: q[1] for q in (vana(kaust, 'erakonnaraha') or {'read': []})['read']}; E0 = (vana(kaust, 'erakonnaraha') or {}).get('erakonnad', []); viimane = TANA.year - (1 if (TANA.month, TANA.day) >= (3, 1) else 2); A = {}
    for y in range(2014, viimane + 1):
        if y < viimane - 1 and y in enne: A[y] = {E0[int(i)]: q for i, q in enne[y].items()}; continue
        (t, t1), (k, k1) = aruanne('revenue_queries', y), aruanne('expenditure_reports', y); Z = {}
        for n in {*t, *k}:
            a, b = [t.get(n, {}).get(l, 0) for l in TULUD], [sum(k.get(n, {}).get(l, 0) for l in g) for g in KULUD]
            if sum(a) + sum(b): Z[erakond(n)] = [a, b]
        s1, s2 = sum(sum(q[0]) for q in Z.values()), sum(sum(q[1]) for q in Z.values())
        if abs(s1 - t1) > 30 or abs(s2 - k1) > 30 or not s1: raise RuntimeError(f'{y}: tulud {s1}, aruandes {t1}; kulud {s2}, aruandes {k1}')
        A[y] = Z
    E = sorted({n for q in A.values() for n in q}); kirjuta(kaust, 'erakonnaraha', dict(kuni=f'{viimane}-12-31', erakonnad=E, read=[[y, {str(E.index(n)): q for n, q in sorted(Z.items())}] for y, Z in sorted(A.items())]), 12)


# ---- Millal leht uued arvud sai (yhis/otse.js: tühi või täis ring; punane „Otse“ on ainult valimispäeval loetava arvu kõrval) ----
UUENES = {'haaletuskoht': lambda d: d['valimine'] == UUS, 'kandidaadid': lambda d: d['aasta'] == 2027, 'valismaal': lambda d: d['aasta'] == 2027, 'erakonnaraha': lambda d: d['kuni'] > '2026', 'valimisohtu': lambda d: bool(d['aeg']), 'erakonnad': lambda d: True,
          **{n: lambda d: any(q[0] == 2027 and q[2] for q in d['read']) for n in ('kohahind', 'haaletusaeg', 'valimisosalus')}}


def otse(kaust, korras):
    """Read: [leht, millal selle 2027. aasta arvud viimati muutusid, arvude tunnus]. `kontrollitud`: millal kõik allikad viimati vastasid; `osalus`: [kellaaeg, hääletanuid, % valijatest], `loetud` nagu failis valimisohtu."""
    nyyd = datetime.datetime.now(datetime.timezone.utc).replace(microsecond=0); enne = vana(kaust, 'valimisotse') or {'read': [], 'kontrollitud': ''}; E = {q[0]: q for q in enne['read']}; L = []
    for n, uus in UUENES.items():
        d = vana(kaust, n)
        if not d or not uus(d): continue
        t = hashlib.md5(json.dumps({k: v for k, v in d.items() if k != 'seis'}, sort_keys=True).encode()).hexdigest()[:8]
        L.append(E[n] if n in E and E[n][2] == t else [n, d['aeg'] if n == 'valimisohtu' else nyyd.isoformat(), t])
    v = vana(kaust, 'valimisohtu') or {}; o = v.get('praegu'); A = [q[1] for q in v.get('read', []) if q[0] == 2027]; k = A[0]['TOTAL'][-1] if A and A[0]['TOTAL'] else None
    osalus = [o[0], o[1], o[3]] if o and (not k or o[1] >= k[0]) else [v['aeg'], *k] if k else None; lisa = {**({'osalus': osalus} if osalus else {}), **({'loetud': v['loetud']} if 'loetud' in v else {})}
    vahe = nyyd - datetime.datetime.fromisoformat(enne['kontrollitud']) if enne['kontrollitud'] else None      # muutusteta ringil kirjutame uue kellaaja kõige rohkem iga kümne minuti järel
    if L == enne['read'] and (not korras or vahe is not None and vahe < datetime.timedelta(minutes=10)): return
    kirjuta(kaust, 'valimisotse', dict(kontrollitud=nyyd.isoformat() if korras else enne['kontrollitud'], **lisa, read=L))


def erakonnad(kaust):
    import erakonnad as E
    E.erakonnad(kaust, lae, xml, vana, UUS, TANA >= VALIMISPAEV[UUS] - datetime.timedelta(39)); erakondade_haaled(kaust)


def erakondade_haaled(kaust):
    import erakonnad as E
    E.erakondade_haaled(kaust, xml, vana, UUS, VALIMISPAEV[UUS])


KOIK = haaletuskohad, kandidaadid, valismaal, erakonnaraha, tulemused, valimisohtu, ringkonnatulemus, erakonnad
KIIRED = valimisohtu, tulemused, ringkonnatulemus, erakondade_haaled      # valimisnädalal iga kolme minuti järel (valimisohtu.sh)


def koik(kaust, osad=KOIK):
    """Lehed, mis ise uuenevad; ühe viga ei peata teisi."""
    vead = []
    for f in osad:
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    otse(kaust, not vead)
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
