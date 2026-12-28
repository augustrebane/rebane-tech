"""Planeeringute viited, mis enam ei avane: eestiavaandmed/tulevik/katki.json.

Riigi planeeringute kihis on viited valdade lehtedele ja osa valdu on oma lehe ümber teinud. Siin küsime iga viite korra läbi
ja paneme kirja need, mis vastavad 404 või 410. Muid vigu (aeglane, keelatud) katkiseks ei loe. Tallinna viited teeb leht ise ümber.
Kui kõik ühe lehe viited on katki, läheb kirja ainult lehe nimi. Käivita käsitsi umbes kord kvartalis: python3 tooriistad/avaandmed/viited.py"""
import collections, concurrent.futures as cf, json, pathlib, re, time, urllib.error, urllib.parse, urllib.request
VALJA = pathlib.Path(__file__).parents[2] / 'eestiavaandmed/tulevik/katki.json'
WFS = 'https://gsavalik.envir.ee/geoserver/ows?'
ISE = {'tpr.tallinn.ee', 'service.eomap.ee', 'evald.ee', 'info.raad.tartu.ee', 'drive.google.com'}  # vastavad alati 200, ka siis, kui lehte ei ole
PIIR = 45  # sekundit ühe lehe kohta

def viide(s):
    m = re.search(r'https?://[^\s"\'<>]+', s or ''); return m and m.group()

def kysi(alates):
    q = urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', outputFormat='application/json', typeNames='planeeringud:detail_plan_ala', count=5000, startIndex=alates, sortBy='sys_id', propertyName='sys_id,planviide,plank_url'))
    return [f['properties'] for f in json.load(urllib.request.urlopen(WFS + q, timeout=60))['features']]

def leht(ja):
    nimi, L = ja; algus, katki, korras = time.time(), [], 0
    for u in L:
        if time.time() - algus > PIIR: break
        try: urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u.split('#')[0], safe=":/?&=%+,;@()!$*~'"), headers={'User-Agent': 'Mozilla/5.0'}), timeout=8).close(); korras += 1
        except urllib.error.HTTPError as e:
            if e.code in (404, 410): katki.append(u)
            else: korras += 1
        except Exception: korras += 1
    return nimi, len(L), katki, korras

A, i = [], 0
while (osa := kysi(i)): A += osa; i += 5000
H = collections.defaultdict(set)
for p in A:
    u = viide(p.get('plank_url')) or viide(p.get('planviide'))
    if u and (h := urllib.parse.urlparse(u).netloc) not in ISE: H[h].add(u)
lehed, viited = [], []
with cf.ThreadPoolExecutor(24) as x:
    for nimi, n, katki, korras in x.map(leht, sorted((h, sorted(L)) for h, L in H.items())):
        print(f'{nimi}: {n} viidet, katki {len(katki)}, korras {korras}')
        if katki and not korras: lehed.append(nimi)
        else: viited += katki
VALJA.write_text(json.dumps({'lehed': sorted(lehed), 'viited': sorted(viited)}, ensure_ascii=False, separators=(',', ':')) + '\n')
print(len(lehed), 'lehte ja', len(viited), 'viidet katki')
