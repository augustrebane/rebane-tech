"""Kooli ja kultuuri lehtede andmed: trenn, keeled koolis, Eurovisioon. uuenda.py kutsub kord nädalas funktsiooni `koik`.

Allikad: Statistikaamet, Eesti spordiregistri andmed (CC BY-SA 4.0); Eurostat (CC BY 4.0); ingliskeelne Vikipeedia, kuhu on koondatud Euroopa Ringhäälingute Liidu tulemused (CC BY-SA 4.0).
Kui allikas ei vasta või tulemus on kahtlane, tuleb viga ja vana fail jääb alles.

Masinaga ei uuene:
  andmed/murded.json      Eesti Keele Instituut: väike murdesõnastik ja Eesti murrete sõnaraamat (tähendused kontrollitud). Kihelkondade alad on meie arvutatud lähima kihelkonnakeskuse järgi, piirid on umbkaudsed.
  andmed/riigieksam.json  Haridussilm, riigieksamite avalik aruanne: mitu tegijat sai vähemalt 0, 1 … 100 punkti. Aruanne avaneb ainult brauseris, uue aasta arvud tuleb sealt käsitsi võtta. 2026. aasta keskmised: Haridus- ja Noorteamet.
  eurovisioon/kaart.json  Eurostat, riikide piirid © EuroGeographics, lõuendile sobivas projektsioonis.
"""
import collections, json, re, urllib.parse

from raha import tabel, vana
from tervishoid import TANA, kirjuta, kysi

# Rühm lehel: (sugu, vanuserühm)
RYHM = {'k': ('Mehed ja naised', 'Kõik vanused'), 'n': ('Mehed ja naised', '19-aastased ja nooremad'), 't': ('Mehed ja naised', '20-aastased ja vanemad'), 'N': ('Naised', 'Kõik vanused'), 'M': ('Mehed', 'Kõik vanused')}
SPORT_ALGUS = 2023      # siis lisandusid arvudesse spordikoolid, varasemad aastad ei ole võrreldavad


def trenn(kaust):
    """Spordiklubide ja -koolide treenijad (KU163 kokku, KU164 ja KU165 alade kaupa). Rida: [ala, {rühm: [treenijaid aastate kaupa]}]. Alles on alad, mis on mõnes rühmas ja aastas 12 suurema seas."""
    valik = dict(Maakond=['Kogu Eesti'], Aasta=lambda t: int(t) >= SPORT_ALGUS)
    K, V = {}, collections.defaultdict(dict); ryhm = {v: k for k, v in RYHM.items()}
    for q, v in tabel('KU163', **valik):
        if g := ryhm.get((q['Sugu'], q['Vanuserühm'])):
            K[g, int(q['Aasta'])] = v
    for t in ('KU164', 'KU165'):
        T = collections.defaultdict(dict)
        for q, v in tabel(t, **valik):
            if (g := ryhm.get((q['Sugu'], q['Vanuserühm']))) and v:
                T[q['Spordiala']][g, int(q['Aasta'])] = int(v)
        if set(T) & set(V):
            raise RuntimeError('trenn: sama ala on kahes tabelis: ' + ', '.join(set(T) & set(V)))
        V.update(T)
    A = sorted({y for (g, y), v in K.items() if v}); suured = set()
    if A != list(range(SPORT_ALGUS, A[-1] + 1)) or any(not K.get((g, y)) for g in RYHM for y in A):
        raise RuntimeError('trenn: mõni aasta või rühm on puudu')
    for g in RYHM:
        for y in A:
            suured |= set(sorted((a for a in V if a != 'Muud spordialad'), key=lambda a: -V[a].get((g, y), 0))[:12])
    for a in suured:
        for y in A:
            o = lambda g: V[a].get((g, y), 0)
            if abs(o('k') - o('n') - o('t')) > 2 or abs(o('k') - o('N') - o('M')) > 2:
                raise RuntimeError(f'trenn: {a} {y} ei klapi')
    kirjuta(kaust, 'trenn', dict(kuni=str(A[-1]), algus=A[0], kokku={g: [int(K[g, y]) for y in A] for g in RYHM}, read=[[a, {g: [V[a].get((g, y), 0) for y in A] for g in RYHM}] for a in sorted(suured)]), 12)


KEELED = ('ENG', 'RUS', 'GER', 'FRE', 'SPA', 'FIN', 'SWE')
MAAD = ('EE', 'LV', 'LT', 'FI', 'SE', 'EU27_2020')


def keeled(kaust):
    """Põhikooli vanema astme õpilased õpitava võõrkeele järgi, protsenti (Eurostat educ_uoe_lang01). Aasta 2025 on õppeaasta 2024/25. Rida: [riik, {keel: [% aastate kaupa]}, [aastad, mil õpilasi loeti teistmoodi]]."""
    d = json.loads(kysi('https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/educ_uoe_lang01?format=JSON&unit=PC&isced11=ED2&' + '&'.join([f'geo={g}' for g in MAAD] + [f'language={k}' for k in KEELED])))
    K = {k: list(v['category']['index']) for k, v in d['dimension'].items()}; seis = d.get('status') or {}

    def nr(**q):
        i = 0
        for m, n in zip(d['id'], d['size']):
            i = i * n + (K[m].index(q[m]) if m in q else 0)
        return str(i)
    arv = lambda g, k, y: d['value'].get(nr(geo=g, language=k, time=y)); A = [y for y in K['time'] if arv('EE', 'ENG', y) is not None]
    if [int(y) for y in A] != list(range(int(A[0]), int(A[-1]) + 1)) or any(sum(arv(g, 'ENG', y) is not None for y in A) < len(A) - 2 for g in MAAD):
        raise RuntimeError('keeled: aastaid on puudu')
    R = [[g, {k: [arv(g, k, y) for y in A] for k in KEELED}, [int(y) for y in A if 'd' in (seis.get(nr(geo=g, language='ENG', time=y)) or '')]] for g in MAAD]
    kirjuta(kaust, 'keeled', dict(kuni=A[-1], algus=int(A[0]), read=R), len(MAAD))


RIIK = dict(zip('Albania|Armenia|Australia|Austria|Azerbaijan|Belarus|Belgium|Bosnia and Herzegovina|Bulgaria|Croatia|Cyprus|Czech Republic|Czechia|Denmark|Finland|France|Georgia|Germany|Greece|Hungary|Iceland|Ireland|Israel|Italy|Latvia|Lithuania|Luxembourg|Macedonia|Malta|Moldova|Montenegro|Netherlands|North Macedonia|Norway|Poland|Portugal|ROTW|Romania|Russia|San Marino|Serbia|Serbia and Montenegro|Slovakia|Slovenia|Spain|Sweden|Switzerland|Turkey|Ukraine|United Kingdom'.split('|'),
                'AL AM AU AT AZ BY BE BA BG HR CY CZ CZ DK FI FR GE DE EL HU IS IE IL IT LV LT LU MK MT MD ME NL MK NO PL PT XX RO RU SM RS RS SK SI ES SE CH TR UA UK'.split()))


def eurovisioon(kaust):
    """Finaali punktid: kes andis Eestile ja kellele andis Eesti. Rida: [aasta, {riik: punktid Eestile} või null, {riik: punktid Eestilt} või null]. Nädalatöös loeme uuesti kahe viimase aasta lehed, varasemad tulevad vanast failist."""
    R = {r[0]: r[1:] for r in vana(kaust, 'eurovisioon').get('read', [])}
    # Finaal on mais. Ülejäänud aja midagi uut ei tule ja Vikipeediat me asjata ei koorma
    if len(R) > 25 and TANA.month not in (5, 6) and max(R) >= TANA.year - (TANA.month < 5):
        print('eurovisioon: uut finaali ei ole olnud, fail jääb samaks'); return
    aastad = range(max(R) - 1 if len(R) > 25 else 1994, TANA.year + 1); pealkiri = 'Estonia in the Eurovision Song Contest '
    d = json.loads(kysi('https://en.wikipedia.org/w/api.php?' + urllib.parse.urlencode(dict(action='query', prop='revisions', rvprop='content', rvslots='main', format='json', formatversion=2, maxlag=5, titles='|'.join(f'{pealkiri}{y}' for y in aastad))), katseid=5))
    for P in sorted(d['query']['pages'], key=lambda P: P['title']):
        y, O = int(P['title'][len(pealkiri):]), []
        if 'revisions' not in P:
            continue
        T = re.findall(r'\{\|\s*class="wikitable.*?\n\|\}', P['revisions'][0]['slots']['main']['content'], re.S)
        for suund in ('to', 'by'):
            C = collections.Counter()
            for t in T:
                p = re.search(r'\|\+\s*Points awarded (to|by) Estonia([^<\n]*)', t)
                if not p or p[1] != suund or re.search('(?i)semi|qualif|presel', p[2]):
                    continue
                for rida in re.split(r'\n\|-[^\n]*', t):
                    if m := re.search(r'\|\s*(\d+) points?\s*\n(.*)', rida, re.S):
                        for x in re.findall(r'\{\{\s*[Ee]sc\s*\|\s*([^|}]+)', m[2]) + ['ROTW'] * m[2].count('EscRotW'):
                            C[RIIK[x.strip()]] += int(m[1])
            O.append(dict(C.most_common()) or None)
        if O[1] and sum(O[1].values()) not in (58, 116):      # Eesti jagab 58 punkti, alates 2016. aastast kaks korda 58
            raise RuntimeError(f'eurovisioon {y}: Eesti jagatud punkte on {sum(O[1].values())}')
        if O[1]:
            R[y] = O
    kirjuta(kaust, 'eurovisioon', dict(kuni=str(max(R)), read=[[y, *R[y]] for y in sorted(R)]), 31)


def koik(kaust):
    vead = []
    for f in (trenn, keeled, eurovisioon):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
