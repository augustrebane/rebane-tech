"""Sünnipäeva lehe „Sinuga samal päeval": eestlased ja Eesti kodanikud, kellel on artikkel eestikeelses Vikipeedias.

Kasutus: python3 tooriistad/avaandmed/synnipaev.py <vahemälu kaust>
Väljund eestiavaandmed/synnipaev/inimesed/<kuu>.json: {päev: {t: [[artikkel, aasta, kes ta on, sama inglise keeles, pilt, pildi räsi]], k: [[artikkel, aasta]]}};
t on kuni kaheksa tuntumat (kellest kirjutatakse kõige rohkemates keeltes), k ülejäänud. Allikas on Wikidata (CC0), ainult päeva täpsusega sünnikuupäevad Gregoriuse kalendris.
"""
import collections, hashlib, json, os, re, sys, time, urllib.parse, urllib.request
from kirjeldus import eesti

MALU, SIIA = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/synnipaev/inimesed')
KES = '{ ?p wdt:P27 wd:Q191 } UNION { ?p wdt:P172 wd:Q173 } ?a schema:about ?p ; schema:isPartOf <https://et.wikipedia.org/> .'
PAEV = '?p p:P569 [ a wikibase:BestRank ; psv:P569 [ wikibase:timeValue ?s ; wikibase:timePrecision 11 ; wikibase:timeCalendarModel wd:Q1985727 ] ] .'
KURI = r'kurjategija|mõrva|tapja|murder|criminal|killer|\bSS\b|SS-|natsi|nazi|holokaus|holocaust|vägista|rapist|terror'


def lae(nimi, paring):
    """Küsib korra ja jätab vastuse vahemällu."""
    f = os.path.join(MALU, nimi)
    for _ in range(5):
        if os.path.exists(f):
            break
        try:
            r = urllib.request.Request('https://query.wikidata.org/sparql', data=urllib.parse.urlencode({'format': 'json', 'query': paring}).encode(), headers={'User-Agent': 'andmeproov/1.0'})
            t = urllib.request.urlopen(r, timeout=120).read()
            json.loads(t)
            open(f, 'wb').write(t)
        except Exception as e:
            print(nimi, e)
            time.sleep(20)
    return json.load(open(f, encoding='utf-8'))['results']['bindings']


VALJA = {r['p']['value'] for r in lae('synnipaev_valja.json', f'SELECT DISTINCT ?p WHERE {{ {KES} {{ ?p wdt:P241|wdt:P463|wdt:P108 ?x . VALUES ?x {{ wd:Q153626 wd:Q44687 }} }} UNION {{ ?p wdt:P102 wd:Q7320 }} UNION {{ ?p wdt:P1399 [] }} }}')}
# põhiandmed on nimede lehe vahemälus samade nimedega: nimed.py küsib sama inimeste hulka
P = collections.defaultdict(dict)
for r in lae('synnipaev_paevad.json', f'SELECT DISTINCT ?p ?s WHERE {{ {KES} {PAEV} }}'):
    P[r['p']['value']].setdefault('s', r['s']['value'][:10])
for k in ('w', 'pilt', 'kirj', 'kirjen'):
    for r in lae(f'nimed_{k}.json', ''):
        i = r['p']['value']
        if i in P and 'v' in r:
            P[i].setdefault(k, r['v']['value'])
            if k == 'w':
                P[i]['n'] = int(r['n']['value'])

G = collections.defaultdict(list)
for i, p in P.items():
    if i in VALJA:      # natsi-Saksa üksuste liikmed ja kohtus süüdi mõistetud ei sobi pidupäeva lehele
        continue
    kirj, kirjen = p.get('kirj') or '', p.get('kirjen') or ''
    if 'w' not in p or not re.match(r'\d{4}-', p['s']) or re.search(KURI, kirj + ' ' + kirjen, re.I):
        continue
    a, k, d = map(int, p['s'].split('-'))
    pilt = urllib.parse.unquote(p['pilt'].rsplit('/', 1)[1]).replace('_', ' ') if p.get('pilt') else ''
    if re.search(r'\.(svg|gif|pdf|webm|ogv)$|^Bundesarchiv|hakenkreuz|swastika|wehrmacht|Rosenberg näitus|\bSS\b', pilt, re.I):
        pilt = ''
    r = [p['w'], a, (re.sub(r'^[Ee]esti (?!ja )(?=[a-zõäöü])', '', kirj) or eesti(kirjen) or '')[:90], re.sub(r'\s*\((?:born|b\.|died)?[^)]*\d{4}[^)]*\)', '', kirjen)[:90]] + ([pilt, hashlib.md5(pilt.replace(' ', '_').encode()).hexdigest()[:2]] if pilt else [])
    G[k, d].append((p['n'] + (6 if pilt else 0) + (3 if kirj else 0), r))

os.makedirs(SIIA, exist_ok=True)
kokku = 0
for k in range(1, 13):
    O = {}
    for d in range(1, 32):
        L = sorted(G.get((k, d), []), key=lambda x: (-x[0], x[1][0]))
        kokku += len(L)
        if L:
            O[d] = {'t': [r for _, r in L[:8]], 'k': sorted(([r[0], r[1]] for _, r in L[8:]), key=lambda r: (r[1], r[0]))}
    open(f'{SIIA}/{k}.json', 'w', encoding='utf-8').write(json.dumps(O, ensure_ascii=False, separators=(',', ':')))
print(kokku, 'inimest,', min(len(v) for v in G.values()), 'kuni', max(len(v) for v in G.values()), 'päevas')
