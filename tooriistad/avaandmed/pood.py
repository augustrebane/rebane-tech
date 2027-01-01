"""Teema „Poes ja kodus" andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Eurostat (väliskaubandus, tarbimine, netiostud; taaskasutus lubatud, allikas nimetada) ja Statistikaamet (tööstustoodang, rahvaloendus; CC BY-SA 4.0).
Väliskaubanduse kogused on Eurostati tabelis DS-045409. Tükid, paarid ja liitrid on seal ainult kaheksakohalise koodi juures, seepärast liidame need koodid ise kokku.
„Inimese kohta" on meie arvutus: Eestisse toodud kogus miinus välja viidud kogus, jagatud rahvaarvuga.
Kui allikas ei vasta või tulemus on imelik, tuleb viga ja vana fail jääb alles.
"""
import json, re, sys, urllib.parse

from maailm import COMEXT, eurostat
from raha import tabel
from tervishoid import TANA, kirjuta, kysi

ALGUS = 2004; VK = dict(alus=COMEXT, freq='A', reporter='EE')
TUKK, KILO, EURO = 'SUPPLEMENTARY_QUANTITY', 'QUANTITY_IN_100KG', 'VALUE_IN_EUROS'
_koodid, _rahvas = [], {}


def koodid(*algused):
    """Kõik kaheksakohalised kaubakoodid, mis algavad nende numbritega (koodid muutuvad aastate jooksul, seepärast võtame nimekirja allikast)."""
    if not _koodid:
        d = json.loads(kysi(COMEXT + 'DS-045409?' + urllib.parse.urlencode(dict(format='JSON', lang='EN', reporter='EE', freq='A', partner='WORLD', flow=1, indicators=TUKK, time=TANA.year - 2)), aeg=180))
        _koodid.extend(k for k in d['dimension']['product']['category']['index'] if len(k) == 8 and k.isdigit())
    return [k for k in _koodid if k.startswith(algused)]


def kaubad(tooted, naitaja, aastad, suund=(1, 2), partner='WORLD', **q):
    """Väliskaubanduse read jupi kaupa (pikk nimekiri ei mahu ühte päringusse)."""
    o = []
    for i in range(0, len(tooted), 60):
        try: o += eurostat('DS-045409', product=tooted[i:i + 60], indicators=naitaja, time=aastad, flow=list(suund), **({'partner': partner} if partner else {}), **{**VK, **q})
        except RuntimeError: pass          # neil koodidel selliseid arve ei olnud
    if not o: raise RuntimeError(f'väliskaubandus: {tooted[:3]} … ühtegi arvu ei tulnud')
    return o


def rahvas():
    """{aasta: keskmine rahvaarv}; värskeima aasta kohta 1. jaanuari arv, kui keskmist veel ei ole."""
    if not _rahvas:
        for q, v in sorted(eurostat('demo_gind', geo='EE', indic_de=['JAN', 'AVG'], sinceTimePeriod=ALGUS), key=lambda r: r[0]['indic_de'], reverse=True): _rahvas[int(q['time'])] = v
    return _rahvas


def viimane():
    """Viimane aasta, mille kõik 12 kuud on väliskaubanduse tabelis olemas."""
    for y in (TANA.year - 1, TANA.year - 2):
        try: n = len({q['time'] for q, v in eurostat('DS-045409', product='0901', indicators=KILO, flow=1, partner='WORLD', time=[f'{y}-{k:02}' for k in range(1, 13)], **{**VK, 'freq': 'M'})})
        except RuntimeError: n = 0
        if n == 12: return y
    raise RuntimeError('väliskaubandus: viimast täisaastat ei leidnud')


def neto(ryhmad, naitaja, A, koef=1):
    """{rühm: [toodud miinus välja viidud, aastate kaupa]}"""
    kus = {}; [kus.setdefault(k, r) for r, L in ryhmad.items() for k in L]; o = {r: {y: 0 for y in A} for r in ryhmad}
    for q, v in kaubad(list(kus), naitaja, A): o[kus[q['product']]][int(q['time'])] += v * koef * (1 if str(q['flow']) == '1' else -1)
    return {r: [d[y] for y in A] for r, d in o.items()}


def inimesele(kaust, nimi, ryhmad, naitaja, koef, koht, kontroll, algus=ALGUS):
    """Fail, kus iga kauba juures on kogus inimese kohta aastate kaupa."""
    A = list(range(algus, viimane() + 1)); N = neto(ryhmad, naitaja, A, koef); P = rahvas(); k, a, b = kontroll; v = N[k][-1] / P[A[-1]]
    if not a < v < b: raise RuntimeError(f'{nimi}: {k} {v:.2f} inimese kohta')
    kirjuta(kaust, nimi, dict(kuni=str(A[-1]), algus=algus, read=[[r, [round(max(0, x) / P[y], koht) for x, y in zip(L, A)], round(L[-1])] for r, L in N.items()]), len(ryhmad))


# --- Vahuvein ---
def vahuvein(kaust):
    y = viimane(); A = list(range(ALGUS, y + 1)); K = koodid('220410'); L, E, T = {}, {}, {}
    for q, v in kaubad(K, TUKK, A, (1,), None):
        if len(q['partner']) == 2 and q['partner'].isalpha(): d = L.setdefault(q['partner'], {}); d[int(q['time'])] = d.get(int(q['time']), 0) + v
        elif q['partner'] == 'WORLD': d = T.setdefault(q['product'], {}); d[int(q['time'])] = d.get(int(q['time']), 0) + v
    for q, v in kaubad(['220410'], EURO, A, (1,), None): E.setdefault(q['partner'], {})[int(q['time'])] = v
    kokku = [sum(d.get(a, 0) for d in T.values()) for a in A]; riigid = sorted(L, key=lambda k: -L[k].get(y, 0)); suured = [k for k in riigid if max(L[k].get(a, 0) / s for a, s in zip(A, kokku)) >= .02]
    if not 2e6 < kokku[-1] < 2e7 or abs(sum(d.get(y, 0) for d in L.values()) / kokku[-1] - 1) > .02: raise RuntimeError(f'vahuvein: {kokku[-1]:.0f} l, riigid kokku {sum(d.get(y, 0) for d in L.values()):.0f} l')
    M = {}
    for q, v in kaubad(['220410'], KILO, [f'{a}-{k:02}' for a in range(y - 2, y + 1) for k in range(1, 13)], (1,), freq='M'): M[int(q['time'][-2:])] = M.get(int(q['time'][-2:]), 0) + v
    liik = {'sampanja': ('22041011',), 'prosecco': ('22041015',), 'cava': ('22041013',), 'asti': ('22041091',)}; S = {n: round(sum(T.get(k, {}).get(y, 0) for k in P)) for n, P in liik.items()}
    kirjuta(kaust, 'vahuvein', dict(kuni=str(y), algus=ALGUS, kokku=[round(v) for v in kokku], eur=[round(E['WORLD'].get(a, 0)) for a in A], liigid=S, kuud=[round(M[k] / sum(M.values()) * 100, 1) for k in range(1, 13)], read=[[k, [round(L[k].get(a, 0)) for a in A], round(E.get(k, {}).get(y, 0))] for k in suured]), 5)


# --- Puuviljad, riided, kodumasinad: kui palju inimese kohta ---
def puuviljad(kaust):
    inimesele(kaust, 'puuviljad', dict(banaan=['0803'], arbuus=['080711'], oun=['080810'], mandariin=['080520', '080521', '080522', '080529'], viinamari=['0806'], apelsin=['080510'], sidrun=['080550'], avokaado=['080440'], pirn=['080820', '080830'], ananass=['080430'], maasikas=['081010'], mango=['080450']), KILO, 100, 2, ('banaan', 8, 20))


def riided(kaust):
    R = dict(sokid=('6115',), tsark=('6109',), pyksid=('610341', '610342', '610343', '610349', '610461', '610462', '610463', '610469', '620341', '620342', '620343', '620349', '620461', '620462', '620463', '620469'), jalats=('6401', '6402', '6403', '6404', '6405'), aluspyks=('61071', '61082'), kampsun=('6110',), kindad=('6116',), jope=('6101', '6102', '6201', '6202'), kleit=('61044', '62044'), vihmavari=('6601',))
    inimesele(kaust, 'riided', {k: koodid(*v) for k, v in R.items()}, TUKK, 1, 2, ('jalats', 1.5, 7), 2012)          # varem viidi Eestis õmmeldud riideid rohkem välja, kui sisse toodi


def kodumasinad(kaust):
    R = dict(kohvimasin=('851671',), tolm=('850811',), roster=('851672',), kylmik=('841810', '841821', '841829'), pesumasin=('8450',), triikraud=('851640',), foon=('851631',), mikro=('851650',), noud=('842211',))
    y = viimane(); A = list(range(2007, y + 1)); N = neto({k: koodid(*v) for k, v in R.items()}, TUKK, A)          # tolmuimejatel ei olnud varem oma koodi
    if not 2e4 < N['pesumasin'][-1] < 2e5: raise RuntimeError(f'kodumasinad: {N["pesumasin"][-1]:.0f} pesumasinat')
    kirjuta(kaust, 'kodumasinad', dict(kuni=str(y), algus=2007, read=[[k, [round(max(0, v)) for v in L]] for k, L in N.items()]), 8)


# --- Kohv ja tee ---
def kohv(kaust):
    y = viimane(); A = list(range(ALGUS, y + 1)); P = rahvas(); N = neto(dict(rostitud=['090121', '090122'], roheline=['090111', '090112'], lahustuv=['210111'], tee=['0902']), KILO, A, 100); H = {q['time']: v for q, v in kaubad(['090121'], EURO, A, (1,))}; Q = {q['time']: v * 100 for q, v in kaubad(['090121'], KILO, A, (1,))}; R = {}
    for q, v in kaubad(['0901'], KILO, [y], (1,), None):
        if len(q['partner']) == 2 and q['partner'].isalpha(): R[q['partner']] = v * 100
    if not 2 < N['rostitud'][-1] / P[y] < 8: raise RuntimeError(f'kohv: {N["rostitud"][-1] / P[y]:.1f} kg inimese kohta')
    kirjuta(kaust, 'kohv', dict(kuni=str(y), algus=ALGUS, hind=[round(H[str(a)] / Q[str(a)], 2) for a in A], rahvas=round(P[y]), riigid=[[k, round(v)] for k, v in sorted(R.items(), key=lambda r: -r[1])[:8]], read=[[k, [round(max(0, v) / P[a], 3) for v, a in zip(L, A)]] for k, L in N.items()]), 4)


# --- Hooajakaup: mis kuul mida Eestisse tuuakse ---
def hooajakaup(kaust):
    R = dict(lilled=['0603'], prillid=['900410'], niiduk=['843311'], ventilaator=['841451'], grill=['4402'], jaatis=['2105'], arbuus=['080711'], vihik=['482020'], rehv=['401110'], ilutulestik=['360410'], ehted=['950510'], mandariin=['080521', '080522', '080529']); kus = {k: r for r, L in R.items() for k in L}
    y = viimane(); M = {r: [0] * 12 for r in R}
    for q, v in kaubad(list(kus), KILO, [f'{a}-{k:02}' for a in range(y - 2, y + 1) for k in range(1, 13)], (1,), freq='M'): M[kus[q['product']]][int(q['time'][-2:]) - 1] += v / 10 / 3
    if max(range(12), key=M['mandariin'].__getitem__) != 11: raise RuntimeError('hooajakaup: mandariine toodi kõige rohkem muul ajal kui detsembris')
    kirjuta(kaust, 'hooajakaup', dict(kuni=str(y), read=[[r, [round(v, 1) for v in L]] for r, L in M.items()]), 12)


# --- Rahakott: kuhu läheb 100 eurot ---
KULUD = dict(toit=['CP011', 'CP012'], auto=['CP071', 'CP072'], energia=['CP045'], vabaaeg=['CP09'], kohvik=['CP11'], korter=['CP041', 'CP043', 'CP044'], riided=['CP03'], kodu=['CP05'], alkohol=['CP021'], tervis=['CP06'], side=['CP08'], pank=['CP12'], soit=['CP073', 'CP074'], tubakas=['CP023'], muu=['CP024', 'CP10', 'CP13'])


def rahakott(kaust):
    K = eurostat('nama_10_cp18', geo='EE', unit='CP_MEUR', sinceTimePeriod=1995); D = {}
    for q, v in K: D.setdefault(int(q['time']), {})[q.get('coicop18') or q.get('coicop')] = v
    A = sorted(a for a, d in D.items() if all(k in d for L in KULUD.values() for k in L) and 'CP042' in d); P = {int(q['time']): v for q, v in eurostat('demo_gind', geo='EE', indic_de='JAN', sinceTimePeriod=1995)}
    if A != list(range(A[0], A[-1] + 1)) or A[0] > 1996: raise RuntimeError(f'rahakott: aastad {A}')
    R = [[k, [round(sum(D[a][c] for c in L) / (D[a]['TOTAL'] - D[a]['CP042']) * 100, 2) for a in A]] for k, L in KULUD.items()]
    for i, a in enumerate(A):
        if abs(sum(r[1][i] for r in R) - 100) > .6: raise RuntimeError(f'rahakott: {a} osad kokku {sum(r[1][i] for r in R):.1f}%')
    for i in range(len(A)): R[-1][1][i] = round(100 - sum(r[1][i] for r in R[:-1]), 2)          # ümardamise vahe läheb reale „muu“, nii on tšeki summa täpselt 100
    kirjuta(kaust, 'rahakott', dict(kuni=str(A[-1]), algus=A[0], eur=[round((D[a]['TOTAL'] - D[a]['CP042']) * 1e6 / P[a]) for a in A], read=R), 15)


# --- Netiostud ---
def netiost(kaust):
    R = dict(riided='I_BCLOT1', piletid=('I_BTICK2', 'I_BCTICK'), toidutellimus='I_BFDR', ilu='I_BCBW', ravim='I_BMED1', toit='I_BFDS', kodu='I_BFURN1', arvuti='I_BHARD1', masin='I_BEEQU1', puhastus='I_BCPH', manguasi='I_BCG', raamat='I_BBOOKNLG', sport='I_BSPG', auto='I_BBMC'); D = {}
    for q, v in eurostat('isoc_ec_ibgs', geo='EE', ind_type='IND_TOTAL', unit='PC_IND'): D.setdefault(q['indic_is'], {})[int(q['time'])] = v
    O = {int(q['time']): v for q, v in eurostat('isoc_ec_ib20', geo='EE', ind_type='IND_TOTAL', unit='PC_IND', indic_is='I_BUY3')}; y = max(D['I_BCLOT1']); A = list(range(2020, y + 1))
    def vota(k, a): return next((D[c][a] for c in ([k] if isinstance(k, str) else k) if a in D.get(c, {})), None)
    if not 20 < D['I_BCLOT1'][y] < 80: raise RuntimeError('netiost: riideid ostis ' + str(D['I_BCLOT1'][y]))
    kirjuta(kaust, 'netiost', dict(kuni=str(y), algus=2020, ostjaid=[round(O[a], 1) for a in A], read=[[n, [None if vota(k, a) is None else round(vota(k, a), 1) for a in A]] for n, k in R.items() if vota(k, y) is not None]), 10)


# --- Tehased ---
TOODE = dict(olu='11051100000', rostsai='10711100052', hapukoor='10515242045', leib='10711100002', kyynal='32995400090', viiner='10131461039', kassitoit='10921030048', verivorst='10131461045', rinnahoidja='14221310000', sokid='14101190001', aken='16251010000', graanul='16261000002')


def tehased(kaust):
    """Tabelis TO65 on iga toote juures oma ühik (kg, l, tk, paari), väärtus on tootmise kogus viimasel aastal."""
    u = 'https://andmed.stat.ee/api/v1/et/stat/TO65'; V = {v['code']: v for v in json.loads(kysi(u))['variables']}; T = next(v for k, v in V.items() if k.startswith('Toode')); kes = {c: k for c in T['values'] for k, t in TOODE.items() if c.endswith(t)}
    muu = [v for v in V.values() if v is not T]; aeg = next(v for v in muu if re.fullmatch(r'20\d\d', v['valueTexts'][-1])); y = max(aeg['valueTexts']); N = next(v for v in muu if v is not aeg)
    d = json.loads(kysi(u, dict(query=[dict(code=T['code'], selection=dict(filter='item', values=list(kes))), dict(code=N['code'], selection=dict(filter='item', values=N['values'][:1])), dict(code=aeg['code'], selection=dict(filter='item', values=[aeg['values'][aeg['valueTexts'].index(y)]]))], response=dict(format='json'))))
    O = {next(kes[x] for x in r['key'] if x in kes): float(r['values'][0]) for r in d['data'] if re.fullmatch(r'[\d.]+\d', r['values'][0])}
    if not 5e7 < O['olu'] < 3e8 or not 3e6 < O['leib'] < 3e7: raise RuntimeError(f'tehased: õlut {O["olu"]}, leiba {O["leib"]}')
    kirjuta(kaust, 'tehased', dict(kuni=y, rahvas=round(rahvas()[int(y)]), read=[[k, round(O[k])] for k in TOODE if k in O]), 9)


# --- Kodu suurus ---
def kodusuurus(kaust):
    S, T, K = {}, {}, {}
    for nimi, alg, O in (('RLV2052', 'Keskmine pind', S), ('RLV2053', 'Keskmine tubade', T)):
        for q, v in tabel(nimi):
            if q['Näitaja'].startswith(alg): O.setdefault(q['Asukoht'].strip('. '), {})[q['Aasta']] = v
    for q, v in tabel('RL21207', Eluruumi_pind=['Eluruumi pinnad kokku']):
        h = {'Kõik hoonetüübid': 'K', '1-korteriline elamu (eramu)': '1'}.get(q['Hoone tüüp'])
        if h: K.setdefault(q['Asukoht'].strip('. '), {})[q['Tubade arv'], h] = v
    R = []
    for koht, d in S.items():
        if not (koht in ('Kogu Eesti', 'Tallinn') or koht.endswith((' vald', ' linn'))) or koht not in K: continue
        k = K[koht]; kokku = k['Tubade arv kokku', 'K']; R.append([koht.replace('Kogu Eesti', 'Eesti'), [d.get(a) for a in ('2000', '2011', '2021')], T[koht].get('2021'), [round(k.get((t, 'K'), 0) / kokku * 100, 1) for t in ('1 tuba', '2 tuba', '3 tuba', '4 tuba', 'Vähemalt 5 tuba')], round(k['Tubade arv kokku', '1'] / kokku * 100)])
    if not 25 < R[0][1][2] < 45 or len(R) < 80: raise RuntimeError(f'kodusuurus: {R[0]}, ridu {len(R)}')
    kirjuta(kaust, 'kodusuurus', dict(kuni='2021', read=R), 80)


def koik(kaust):
    """Kõik teema lehed; ühe allika viga ei peata teisi."""
    vead = []
    for f in (vahuvein, puuviljad, riided, kodumasinad, kohv, hooajakaup, rahakott, netiost, tehased, kodusuurus):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    # python3 pood.py <kaust> [funktsioon]
    (globals()[sys.argv[2]] if len(sys.argv) > 2 else koik)(sys.argv[1])
