"""Nimede lehe lisad: tuntud nimekaimud, edetabelid ja maakondade kaart kaustas eestiavaandmed/nimed/.

Kasutus: python3 tooriistad/avaandmed/nimed.py <vahemälu kaust>
Nimede arvud (andmed/<täht>.json) teeb ajalugu.py, see skript loeb neid.
tuntud/<kaks esimest tähte>.json: {e: {eesnimi: [mitu, inimesed]}, p: {...}}; inimene on [artikkel, aastad, kes ta on, sama inglise keeles, pilt, pildi räsi].
  Kolmas osa on ülejäänud artiklite nimed. Allikas on Wikidata (CC0): eestlased ja Eesti kodanikud, kellest on artikkel eestikeelses Vikipeedias. Ees on need, kellest kirjutatakse kõige rohkemates keeltes.
edetabel.json: {rahvas: [mehi, naisi], ryhmad: {ryhm: [[nimi, mitu]]}, ajad: [[tüdrukud, poisid] vanuserühma kaupa], tagasi: [[nimi, mitu, vanused]], fotod: {perekonnanimi: [fail, autor ja litsents, pildi leht, ryhm, liigi number loomade lehel]}}
pildid/<number>.webp: loomade, lindude, kalade ja puude pildid iNaturalistist; valik koos autorite ja litsentsidega on failis nimepildid.json.
maakonnad.json: {w, h, k: [[nimi, joon, silt x, silt y]]}, samas järjekorras nagu andmetes.
"""
import collections, glob, hashlib, json, os, re, sys, time, urllib.parse, urllib.request
from shapely import coverage_simplify
from shapely.geometry import shape

MALU, SIIA = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/nimed')
pakk = lambda d: json.dumps(d, ensure_ascii=False, separators=(',', ':'))
MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru']


def lae(nimi, url, data=None):
    """Küsib korra ja jätab vastuse vahemällu."""
    f = os.path.join(MALU, nimi)
    for k in range(5):
        if os.path.exists(f):
            break
        try:
            r = urllib.request.Request(url, data=data, headers={'User-Agent': 'andmeproov/1.0', 'Accept': 'application/json' if data is None else 'application/sparql-results+json'})
            t = urllib.request.urlopen(r, timeout=120).read()
            json.loads(t)
            open(f, 'wb').write(t)
        except Exception as e:
            print(nimi, e)
            time.sleep(20)
    return json.load(open(f, encoding='utf-8'))


KES = '{ ?p wdt:P27 wd:Q191 } UNION { ?p wdt:P172 wd:Q173 } ?a schema:about ?p ; schema:isPartOf <https://et.wikipedia.org/> .'
KUSI = {
    'w': '?a schema:name ?v . ?p wikibase:sitelinks ?n .', 'pilt': '?p wdt:P18 ?v .', 'synd': '?p wdt:P569 ?s . BIND(YEAR(?s) AS ?v)', 'surm': '?p wdt:P570 ?s . BIND(YEAR(?s) AS ?v)',
    'amet': '?p wdt:P106 ?x . ?x rdfs:label ?v . FILTER(LANG(?v)="et")', 'kirj': '?p schema:description ?v . FILTER(LANG(?v)="et")', 'kirjen': '?p schema:description ?v . FILTER(LANG(?v)="en")',
}


def tuntud(N):
    P = {}
    for k, q in KUSI.items():
        d = lae(f'nimed_{k}.json', 'https://query.wikidata.org/sparql', urllib.parse.urlencode({'format': 'json', 'query': f'SELECT DISTINCT ?p ?v {"?n" if k == "w" else ""} WHERE {{ {KES} {q} }}'}).encode())['results']['bindings']
        print(k, len(d))
        for r in d:
            i = r['p']['value']
            if k == 'w':
                P[i] = {'w': r['v']['value'], 'n': int(r['n']['value']), 'amet': []}
            elif i in P and 'v' in r:
                if k == 'amet':
                    P[i][k].append(r['v']['value'])
                else:
                    P[i].setdefault(k, r['v']['value'])
    G = collections.defaultdict(list)
    for p in P.values():
        t = re.sub(r'\s*\(.*?\)', '', p['w']).split()
        jutt = re.sub(r'^[Ee]esti (?=[a-zõäöü])', '', p.get('kirj') or ', '.join(a[0].lower() + a[1:] for a in p['amet'][:2]))
        if len(t) < 2 or re.search(r'kurjategija|mõrva|tapja|murder|criminal|killer', jutt + (p.get('kirjen') or ''), re.I):
            continue
        a, b = p.get('synd'), p.get('surm')
        pilt = urllib.parse.unquote(p['pilt'].rsplit('/', 1)[1]).replace('_', ' ') if p.get('pilt') else ''
        if re.search(r'\.(svg|gif|pdf|webm|ogv)$|^Bundesarchiv|hakenkreuz|swastika|wehrmacht|Rosenberg näitus|\bSS\b', pilt, re.I):
            pilt = ''
        r = [p['w'], f'{a or "?"}–{b}' if b else a or '', jutt[:90], re.sub(r'\s*\((?:born|b\.|died)?[^)]*\d{4}[^)]*\)', '', p.get('kirjen') or '')[:90]] + ([pilt, hashlib.md5(pilt.replace(' ', '_').encode()).hexdigest()[:2]] if pilt else [])
        tahtsus = p['n'] + (6 if pilt else 0) + (3 if jutt else 0)
        G['p', t[-1]].append((tahtsus, r))
        G['e', t[0]].append((tahtsus, r))
    F = collections.defaultdict(lambda: {'e': {}, 'p': {}})
    for o in 'ep':
        for n in N[o]:
            L = sorted(G.get((o, n), []), key=lambda x: (-x[0], x[1][0]))
            if L:
                F[n[:2].upper()][o][n] = [len(L), [r for _, r in L[:8]]] + ([[r[0] for _, r in L[8:]]] if len(L) > 8 else [])
    kaust = os.path.join(SIIA, 'tuntud')
    os.makedirs(kaust, exist_ok=True)
    for f in os.listdir(kaust):
        os.remove(os.path.join(kaust, f))
    for t, d in F.items():
        open(os.path.join(kaust, '-'.join(f'{ord(c):x}' for c in t) + '.json'), 'w', encoding='utf-8').write(pakk(d))
    print('tuntud', len(P), 'inimest', len(F), 'faili', sum(len(d['e']) + len(d['p']) for d in F.values()), 'nime')


# Perekonnanimed, mis on samal kujul ka tavaline sõna. „Saar“ on ainult maastiku all, kuigi see võib olla ka puu.
RYHMAD = {
    'loomad': 'Ilves Rebane Karu Orav Hunt Susi Jänes Nugis Põder Kass Hirv Udras Siil Hiir Mäger Naarits Nirk Kits Kärp Kährik Mutt Lammas Oinas Lõvi Tiiger Kobras Saarmas Tõhk Rott Hobune Täkk Vasikas Põrsas Koer',
    'linnud': 'Kukk Luik Teder Kull Kotkas Vares Kurg Kägu Varblane Tihane Lõoke Pääsuke Rästas Ööbik Kajakas Haigur Ronk Harakas Rähn Metsis Kana Kiur Leevike Öökull Kakk Tuvi Kuldnokk Lagle Kaur Part Hani Sookurg Toonekurg Vint Kiivit',
    'kalad': 'Kala Ahven Haug Särg Säga Koger Luts Kiisk Karp Siig Angerjas Lest Räim Latikas Säinas Viidikas Vimb Rääbis Tursk Kilu Lõhe Forell',
    'puud': 'Tamm Kask Pärn Kuusk Vaher Lepp Mänd Paju Pihlakas Toomingas Haab Jalakas Sarapuu Õunapuu Kadakas Remmelgas Künnapuu Uibo Kirsipuu Ploompuu Visnapuu Saarepuu Pärnapuu Lodjapuu Pirnipuu Pajupuu Künnapas Sirel',
    'ametid': 'Sepp Raudsepp Kütt Kangur Mölder Puusepp Rätsep Kokk Müürsepp Kärner Kingsepp Karjus Kübarsepp Kaupmees Kalamees Parksepp Aednik Meister Köster Treial Tisler Pottsepp Kuldsepp Ratassepp Voolmeister Kõrtsmik Kellassepp Katlasepp Plekksepp Kutser Kupper Rüütel Kuningas Sepman',
    'maastik': 'Saar Mägi Oja Jõgi Mets Järv Nõmm Kivi Laht Soo Org Rand Põld Liiv Allikas Meri Raba Laid Nurm Väli Aas Lage Kallas Arumets Kalju Padu Küngas Kink Luht Laan',
    'ilm': 'Tuul Lumi Pilv Tuisk Välk Kõu Udu Jää Torm Äike Päike Täht Talv Suvi Kevad Sügis Hommik Koit Eha Vihm Rahe Härmatis Öö Kuu Pakane',
}


# Sama pilt sobib ka teisele nimele
SAMA = {'Susi': 'Hunt', 'Uibo': 'Õunapuu', 'Visnapuu': 'Kirsipuu', 'Künnapas': 'Künnapuu', 'Pajupuu': 'Paju', 'Pärnapuu': 'Pärn'}


def fotod(N):
    """Pildid 480 × 360 kausta pildid/; olemasolevat faili uuesti ei laadi."""
    from PIL import Image
    import io
    P = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nimepildid.json'), encoding='utf-8'))
    liigid = {v[1].lower(): k for k, v in json.load(open(os.path.join(SIIA, '../loomad/liigid.json'), encoding='utf-8')).items()}
    kaust, F = os.path.join(SIIA, 'pildid'), {}
    os.makedirs(kaust, exist_ok=True)
    for r in ('loomad', 'linnud', 'kalad', 'puud'):
        for n in RYHMAD[r].split():
            x = P.get(SAMA.get(n, n))
            if n not in N['p'] or not x:
                continue
            nr = x[1].split('/')[0]
            f = os.path.join(kaust, nr + '.webp')
            if not os.path.exists(f):
                b = urllib.request.urlopen(urllib.request.Request('https://inaturalist-open-data.s3.amazonaws.com/photos/' + x[1], headers={'User-Agent': 'andmeproov/1.0'}), timeout=60).read()
                i = Image.open(io.BytesIO(b)).convert('RGB')
                w, h = i.size
                if w / h > 4 / 3:
                    i = i.crop((round((w - h * 4 / 3) / 2), 0, round((w + h * 4 / 3) / 2), h))
                else:
                    y = (h - w * .75) * .35  # pea on püstisel pildil enamasti ülal
                    i = i.crop((0, round(y), w, round(y + w * .75)))
                i.resize((480, 360), Image.LANCZOS).save(f, quality=78, method=6)
            F[n] = [nr, ', '.join(filter(None, [x[2], x[3]])), 'https://www.inaturalist.org/photos/' + nr, r] + ([liigid[x[0].lower()]] if x[0].lower() in liigid else [])
    return F


def mitu(r):
    return max(r[0], 0) + max(r[1], 0)


def edetabel(N):
    R = {k: sorted(([n, mitu(N['p'][n])] for n in v.split() if n in N['p']), key=lambda x: -x[1]) for k, v in RYHMAD.items()}
    ajad = []
    for i in range(18):
        s = ([], [])
        for n, r in N['e'].items():
            if len(r[6]) > i and r[6][i]:
                s[0 if r[1] > r[0] else 1].append([n, r[6][i]])
        ajad.append([sorted(L, key=lambda x: -x[1])[:10] for L in s])
    # Vanavanemate nimed, mis on jälle lastel: palju kõige vanemate ja kõige nooremate seas, vahepeal vähe
    tagasi = []
    for n, r in N['e'].items():
        v = [x or 0 for x in r[6]]
        if len(v) == 18 and mitu(r) > 150:
            noor, vana, kesk = max(v[:3]), max(v[14:]), max(v[7:12])
            if noor >= 4 and vana >= 4 and kesk < .35 * min(noor, vana):
                tagasi.append([n, mitu(r), v, min(noor, vana)])
    tagasi.sort(key=lambda x: -x[3])
    d = lae('rahvas.json', 'https://andmed.stat.ee/api/v1/et/stat/RV021', json.dumps({'query': [{'code': 'Aasta', 'selection': {'filter': 'item', 'values': ['2026']}}, {'code': 'Sugu', 'selection': {'filter': 'item', 'values': ['2', '3']}}, {'code': 'Vanuserühm', 'selection': {'filter': 'top', 'values': ['1']}}], 'response': {'format': 'json'}}).encode())
    rahvas = {x['key'][0]: int(x['values'][0]) for x in d['data']}
    open(os.path.join(SIIA, 'edetabel.json'), 'w', encoding='utf-8').write(pakk({'rahvas': [rahvas['2'], rahvas['3']], 'ryhmad': R, 'ajad': ajad, 'tagasi': [t[:3] for t in tagasi[:10]], 'fotod': fotod(N)}))
    for k, v in R.items():
        print(k, len(v), v[:6])
    print('tagasi', [t[0] for t in tagasi[:16]], rahvas)
    for i in (0, 3, 6, 9, 12, 15, 17):
        print(i, [[n for n, _ in L[:6]] for L in ajad[i]])


def maakonnad():
    d = lae('maakonnad_wfs.json', 'https://gsavalik.envir.ee/geoserver/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=baasandmed:ehak_maakond&outputFormat=application/json&srsName=EPSG:3301')
    G = {f['properties']['nimi'].replace(' maakond', ''): shape(f['geometry']) for f in d['features']}
    L = coverage_simplify([G[k] for k in MK], 900)
    x0, y0, x1, y1 = min(g.bounds[0] for g in L), min(g.bounds[1] for g in L), max(g.bounds[2] for g in L), max(g.bounds[3] for g in L)
    s, K = 640 / (x1 - x0), []
    for n, g in zip(MK, L):
        O = sorted(getattr(g, 'geoms', [g]), key=lambda p: -p.area)
        joon = ''
        for p in O:
            if p.area < 6e6 and p is not O[0]:
                continue
            for q in [p.exterior, *p.interiors]:
                if q.length < 9000 and q is not p.exterior:
                    continue
                joon += 'M' + 'L'.join(f'{(x - x0) * s:.0f} {(y1 - y) * s:.0f}' for x, y in list(q.coords)[:-1]) + 'z'
        c = O[0].representative_point() if not O[0].contains(O[0].centroid) else O[0].centroid
        K.append([n, joon, round((c.x - x0) * s), round((y1 - c.y) * s)])
    open(os.path.join(SIIA, 'maakonnad.json'), 'w', encoding='utf-8').write(pakk({'w': 640, 'h': round((y1 - y0) * s), 'k': K}))
    print('maakonnad', os.path.getsize(os.path.join(SIIA, 'maakonnad.json')))


N = {'e': {}, 'p': {}}
for f in glob.glob(os.path.join(SIIA, 'andmed', '*.json')):
    for o, d in json.load(open(f, encoding='utf-8')).items():
        N[o].update(d)
edetabel(N)
maakonnad()
tuntud(N)
