"""Eesti loomade eestikeelsed nimed ja vabalt kasutatavad pildid lehele „Loomad": eestiavaandmed/loomad/liigid.json

Kasutus: python3 tooriistad/avaandmed/loomad.py [vahemälu.json]   (umbes 15 minutit, sest iNaturalist lubab ühe päringu sekundis; katkestatud töö jätkub vahemälust)
Vaatlused ise tulevad lehele otse GBIF-ist. Siin seotakse GBIF-i liigi number iNaturalisti nime ja pildiga.
Rida: GBIF-i number: [eestikeelne nimi, ladinakeelne nimi, rühm, pildi number ja laiend, autor, litsents]
"""
import json, os, re, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

SIIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/loomad/liigid.json')
MALU = sys.argv[1] if len(sys.argv) > 1 else '/tmp/loomad-malu.json'
VABA = {'cc0': 'CC0', 'pd': 'vaba', 'cc-by': 'CC BY', 'cc-by-sa': 'CC BY-SA'}
RYHM = {'Aves': 'l', 'Mammalia': 'i', 'Insecta': 'p', 'Arachnida': 'a', 'Actinopterygii': 'k', 'Amphibia': 'r', 'Reptilia': 'r'}  # muud: m
# Meie valitud pildid: iNaturalisti enda pildil on must rebane, jälg, toit või kujuke. Iga pildi liik on vaatlusest üle kontrollitud
OMA = {
    'Vulpes vulpes': ['536899905.jpg', 'Hanna U.', 'CC BY'],
    'Alces alces': ['161083760.jpg', 'Viktor N. Chekan', 'CC BY'],
    'Talpa europaea': ['767170618.jpg', 'J. A. S.', 'CC BY'],
    'Nyctereutes procyonoides': ['57389222.jpg', 'Алина Урусова', 'CC BY'],
    'Martes martes': ['60067274.jpeg', 'Christoph Moning', 'CC BY'],
    'Canis lupus': ['163256576.jpg', 'Andrew Simon', 'CC BY'],
    'Pteromys volans': ['292232580.jpg', 'Andrew Bazdyrev', 'CC BY'],
    'Rattus norvegicus': ['191133092.jpeg', 'Phil James', 'CC BY'],
    'Capreolus capreolus': ['262581011.jpg', 'Paul Lewis', 'CC BY'],
    'Castor fiber': ['120665558.jpg', '', 'CC0'],
    'Larus argentatus': ['176166764.jpeg', '', 'CC0'],
    'Passer domesticus': ['457100849.jpg', '', 'CC0'],
    'Cygnus olor': ['627088740.jpg', 'rowan_m', 'CC BY'],
    'Cyanistes caeruleus': ['737495887.jpg', 'Codrin Bucur', 'CC BY'],
    'Fringilla coelebs': ['651381661.jpg', 'Вячеслав Шуплецов', 'CC BY'],
    'Phalacrocorax carbo': ['166845640.jpeg', 'Phil James', 'CC BY'],
    'Grus grus': ['741699720.jpg', 'Kai Löhr', 'CC BY'],
    'Haliaeetus albicilla': ['504690709.jpg', 'Jan Ebr & Ivana Ebrová', 'CC BY'],
    'Curruca communis': ['566161017.jpg', 'SteveM4560', 'CC BY'],
    'Mareca penelope': ['252827295.jpg', 'Dave', 'CC BY'],
    'Tringa glareola': ['368957905.jpeg', 'Duarte Frade', 'CC BY'],
    'Tringa totanus': ['185018116.jpeg', 'Phil James', 'CC BY'],
    'Coccothraustes coccothraustes': ['80979833.jpg', 'Виктор', 'CC BY'],
    'Pernis apivorus': ['727320398.jpg', 'Denis Forzy', 'CC BY'],
    'Sturnus vulgaris': ['256616785.jpg', 'SteveM4560', 'CC BY'],
    'Pluvialis apricaria': ['344884330.jpeg', 'Katerina Kalogerini', 'CC BY'],
    'Phylloscopus trochilus': ['74782464.jpeg', 'joba102', 'CC BY'],
}
INAT = 'https://api.inaturalist.org/v1/'
M = json.load(open(MALU, encoding='utf8')) if os.path.exists(MALU) else {'liigid': [], 'gbif': {}, 'pilt': {}}


def hangi(u, **q):
    for i in range(4):
        try:
            with urllib.request.urlopen(u + '?' + urllib.parse.urlencode(q), timeout=30) as r:
                return json.load(r)
        except Exception as e:
            viga = e
            time.sleep(4 * (i + 1))
    raise viga


def salvesta():
    with open(MALU + '.uus', 'w', encoding='utf8') as f:
        json.dump(M, f, ensure_ascii=False)
    os.replace(MALU + '.uus', MALU)


def pilt(f):
    m = re.search(r'/photos/(\d+)/\w+\.(\w+)', (f or {}).get('square_url') or (f or {}).get('url') or '')
    if not m or f.get('license_code') not in VABA:
        return None
    autor = re.sub(r'^\(c\) |, (some|no) rights reserved.*$|, uploaded by.*$', '', f.get('attribution') or '').strip()
    return [m[1] + '.' + m[2], '' if autor in ('no rights reserved', '') else autor, VABA[f['license_code']]]


if not M['liigid']:
    for p in range(1, 60):
        j = hangi(INAT + 'observations/species_counts', place_id=8265, taxon_id=1, locale='et', per_page=200, verifiable='true', page=p)
        for r in j['results']:
            t = r['taxon']
            e = t.get('preferred_common_name')
            M['liigid'].append([t['id'], t['name'], e if e and e != t.get('english_common_name') else '', RYHM.get(t.get('iconic_taxon_name'), 'm'), pilt(t.get('default_photo'))])
        if len(M['liigid']) >= j['total_results']:
            break
        time.sleep(1)
    salvesta()
print(len(M['liigid']), 'liiki, eestikeelse nimega', sum(1 for l in M['liigid'] if l[2]), flush=True)


def gbif(l):
    if l[1] not in M['gbif']:
        j = hangi('https://api.gbif.org/v1/species/match', name=l[1], kingdom='Animalia')
        M['gbif'][l[1]] = j.get('speciesKey') if j.get('matchType') in ('EXACT', 'FUZZY') else None


with ThreadPoolExecutor(8) as t:
    list(t.map(gbif, M['liigid']))
salvesta()
print('GBIF-i number olemas', sum(1 for v in M['gbif'].values() if v), flush=True)
# Kui liigi esikülje pilt ei ole vaba, siis otsime sama liigi parima vaba pildi
for i, l in enumerate([l for l in M['liigid'] if l[2] and not l[4]][:700]):
    if str(l[0]) in M['pilt']:
        continue
    j = hangi(INAT + 'observations', taxon_id=l[0], photo_license='cc0,cc-by,cc-by-sa', quality_grade='research', order_by='votes', per_page=1)
    M['pilt'][str(l[0])] = next((x for r in j['results'] for x in map(pilt, r['photos']) if x), None)
    if i % 25 == 0:
        salvesta()
    time.sleep(1)
salvesta()
R = {}
for n, l in enumerate(M['liigid']):
    k = M['gbif'].get(l[1])
    if not k or l[1] == 'Homo sapiens' or str(k) in R:
        continue
    f = OMA.get(l[1]) or l[4] or M['pilt'].get(str(l[0]))
    R[str(k)] = [l[2], l[1], l[3], *(f or [])]
os.makedirs(os.path.dirname(SIIA), exist_ok=True)
with open(SIIA, 'w', encoding='utf8') as f:
    f.write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in R.items()) + '}\n')
print(len(R), 'liiki, pildiga', sum(1 for v in R.values() if len(v) > 3), os.path.getsize(SIIA) // 1024, 'KB')
