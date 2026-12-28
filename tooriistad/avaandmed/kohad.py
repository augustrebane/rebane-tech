"""Kodu ümbruse kohad: ainult need, mida kinnitab amet või koha pidaja ise.

  pood      poeketi enda poenimekiri: Coop, Maxima, Rimi, Grossi ja Lidl. Selveri poe koht on OpenStreetMapist, 28.12.2026 võrreldud Selveri poelehega.
  apteek    Ravimiamet
  arst      Tervise ja Heaolu Infosüsteemide Keskus, perearstide nimistute vastuvõtukohad
  pakk      Omniva ja Smartposti pakiautomaatide nimekirjad
  lasteaed  OpenStreetMapi lasteaed, mille kinnitab EHIS (sama koht) või ehitisregister (hoone on lasteaed)
  kool      EHISe kool, mille aadressi lähedal on ehitisregistri järgi õppehoone
Iga liik on eraldi: kui allikas ei vasta või annab kahtlaselt vähe ridu, jääb selle liigi vana loend alles.
"""
import collections, html, json, math, os, re, time, urllib.parse, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from kant import lae as _lae, lest

VAHIM = {'pood': 520, 'apteek': 380, 'arst': 220, 'pakk': 700, 'lasteaed': 430, 'kool': 380}
INADS = 'https://inaadress.maaamet.ee/inaadress/gazetteer?'
MALU = ''
SELVER_LISA = [(26.75013788, 58.40827816, 'Raadi Selver'), (24.93882064, 59.43875325, 'Loo Selver')]      # Selveri poelehel 28.12.2026, aga OpenStreetMapis veel ei olnud


def lae(u, nimi, aeg=60):
    for k in range(4):
        try:
            return _lae(u, MALU and os.path.join(MALU, nimi), aeg)
        except Exception:
            if k == 3: raise
            time.sleep(3 * 2 ** k)


def geo(aadress):
    """Aadress -> L-EST97 punkt; ainult siis, kui In-ADS leidis sama majanumbri."""
    try: a = json.loads(lae(INADS + urllib.parse.urlencode({'address': aadress, 'results': 1}), 'geo-' + re.sub(r'\W+', '_', aadress)[:120], 30))['addresses'][0]
    except Exception: return None
    nr = re.findall(r'\d+\s?[a-zA-Z]?\b', aadress); leitud = a['ipikkaadress'].lower().replace(' ', '')
    return (round(float(a['viitepunkt_x'])), round(float(a['viitepunkt_y']))) if not nr or nr[0].lower().replace(' ', '') in leitud else None


def geod(L):
    with ThreadPoolExecutor(5) as P: return list(P.map(geo, L))


def overpass(tingimus, nimi):
    q = f'[out:json][timeout:120];area["ISO3166-1"="EE"][admin_level=2]->.e;nwr[{tingimus}](area.e);out center tags;'
    for k in range(6):
        s = ('https://overpass-api.de', 'https://overpass.private.coffee')[k % 2] + '/api/interpreter?'
        try: return [(*lest(p['lon'], p['lat']), o['tags']) for o in json.loads(_lae(s + urllib.parse.urlencode({'data': q}), MALU and os.path.join(MALU, nimi), 150))['elements'] for p in [o.get('center') or o] if 'lat' in p and o.get('tags', {}).get('access') not in ('private', 'no')]
        except Exception as e: print('kohad:', nimi, s, e); time.sleep(5 + 8 * k)
    raise RuntimeError('OpenStreetMap ei vastanud')


# ---------- poed ----------
def coop():
    R = []
    for n in json.loads(lae('https://www.coop.ee/api/shops/all', 'coop.json'))['nodes']:      # ehitus-, mööbli- ja kaubamajad välja
        t = html.unescape(n['title']).strip()
        if n['type'] in ('Coop Konsum', 'Coop väikepood', 'Coop Maksimarket', 'Peremarket', 'Minimarket'): R.append((*lest(float(n['lng']), float(n['lat'])), t if re.search('coop|konsum|maksimarket', t, re.I) else 'Coop ' + t))
    return R


def maxima():
    s = html.unescape(lae('https://www.maxima.ee/kauplused', 'maxima.html').decode())
    return [(*lest(float(lo), float(la)), 'Maxima, ' + a.strip()) for la, lo, a in re.findall(r'data-lat="([\d.]+)"\s*data-lng="([\d.]+)"\s*data-size="\w*"\s*data-address="([^"]+)"', s)]


def rimi():
    s = html.unescape(lae('https://www.rimi.ee/kauplused', 'rimi.html').decode())
    return [(*lest(float(lo), float(la)), json.loads(f'"{n}"')) for n, lo, la in re.findall(r'"full_name":"([^"]+)".{0,900}?"longitude":"([\d.]+)","latitude":"([\d.]+)"', s)]


def grossi():
    s = html.unescape(lae('https://grossitoidukaubad.ee/kauplused/', 'grossi.html').decode())
    L = [(n.strip(), re.sub(r'(\bmnt|\btn)\.', r'\1 ', re.sub(r'^.*aadressiga ', '', a)).strip(' .')) for n, a in re.findall(r'<div class="kauplus".*?<h3>(.*?)</h3><p>(.*?)</p>', s, re.S) if not re.search('joogid|tööstuskaubad', n, re.I)]
    kohad = geod([a for _, a in L]); print('Grossi poode ilma kindla aadressita:', [n for (n, a), k in zip(L, kohad) if not k])
    return [(*k, 'Grossi Toidukaubad ' + n) for (n, _), k in zip(L, kohad) if k]


def lidl():
    U, R = 'https://www.lidl.ee', set(); p = json.loads(lae(U + '/s/et-EE/kauplused/_payload.json', 'lidl.json'))
    for t in sorted({v for v in p if isinstance(v, str) and re.fullmatch(r'/s/et-EE/kauplused/[\w/-]+/', v)}):
        q = json.loads(lae(U + t + '_payload.json', 'lidl' + t.replace('/', '-') + '.json'))
        for o in q:
            if isinstance(o, dict) and 'streetName' in o and 'longitude' in o: R.add((*lest(q[o['longitude']], q[o['latitude']]), 'Lidl, ' + re.sub(r'/.*', '', f"{q[o['streetName']]} {q[o['streetNumber']]}")))
    return sorted(R)


def pood():
    R = [z for f, n in ((coop, 220), (maxima, 60), (rimi, 60), (grossi, 60), (lidl, 10)) for v in [f()] for _ in [print(f.__name__, len(v))] if len(v) >= n or katki(f.__name__, len(v)) for z in v]
    S = []
    for x, y, t in sorted(overpass('"shop"~"^(supermarket|convenience)$"][~"^(name|brand)$"~"Selver"', 'selver.json'), key=lambda z: -len(z[2].get('name', ''))):
        if not any(math.dist((x, y), z[:2]) < 150 for z in S): S.append((x, y, t.get('name') or 'Selver'))
    S += [(x, y, n) for lo, la, n in SELVER_LISA for x, y in [lest(lo, la)] if not any(math.dist((x, y), z[:2]) < 300 for z in S)]
    if len(S) < 50: katki('selver', len(S))
    return R + S


def katki(nimi, n): raise RuntimeError(f'{nimi}: ridu ainult {n}')


# ---------- teenused ----------
def apteek():
    return [(*lest(*f['geometry']['coordinates']), re.sub(r'\s+HA\s*\d+$', '', f['properties']['Apteegi nimetus'].strip())) for f in json.loads(lae('https://apteegid.ravimiamet.ee/data/apteegid.json', 'apteegid.json'))['features'] if f['properties']['Tegevusala täpsustus'] == 'Üldapteek' and f['geometry']]


def lyhike(a):
    """„Harju maakond, Rae vald, Jüri alevik, Keskväljak 1/1" -> „Keskväljak 1/1"."""
    q = [x for x in a.split(', ') if not re.search(r' (maakond|vald|linnaosa)$', x)]; return q[-1] if q else a


def arst():
    A = sorted({k.findtext('adr_tekst') for k in ET.fromstring(lae('https://medre.tehik.ee/api-common/public/general-practitioner-lists/open-data', 'perearstid.xml', 120)).iter('koht') if k.findtext('adr_tekst')})
    return [(*k, 'Perearst, ' + lyhike(a)) for a, k in zip(A, geod(A)) if k]


def pakk():
    O = [(*lest(float(o['X_COORDINATE']), float(o['Y_COORDINATE'])), 'Omniva, ' + re.sub(r' pakiautomaat$', '', o['NAME'].strip())) for o in json.loads(lae('https://www.omniva.ee/locations.json', 'omniva.json')) if o['A0_NAME'] == 'EE' and o['TYPE'] == '0' and o['A1_NAME'] and not re.search('eelistus|picapac', o['NAME'], re.I)]
    S = [(*lest(float(i.findtext('lng')), float(i.findtext('lat'))), 'Smartpost, ' + re.sub(r' \(.*?\)$', '', i.findtext('name').strip())) for i in ET.fromstring(lae('https://my.smartpost.ee/api/ext/v1/places?country=EE', 'smartpost.xml')).iter('item') if i.findtext('country') == 'EE' and not i.findtext('name').startswith('PAKIPUNKT')]      # pakipunkt on poelett, mitte automaat
    print('Omniva', len(O), 'Smartpost', len(S))
    return O + S if min(len(O), len(S)) > 200 else katki('pakk', min(len(O), len(S)))


# ---------- koolid ja lasteaiad ----------
def oppehooned():
    R, s = [], 0
    while True:
        d = json.loads(lae('https://gsavalik.envir.ee/geoserver/ows?' + urllib.parse.urlencode(dict(service='WFS', version='2.0.0', request='GetFeature', outputFormat='application/json', srsName='EPSG:3301', typeNames='etak_tuletis:etak_ehr_hooned', cql_filter="kaos_kood_peamine LIKE '1263%' AND seisund='Olemas'", propertyName='fid,kaos_kood_peamine,ads_lahiaadress,shape', count=2000, startIndex=s, sortBy='fid')), f'oppehooned{s}.json', 90))['features']
        for f in d:
            g = f['geometry']
            if g: R.append(([r[0] for r in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])], f['properties']['kaos_kood_peamine'], (f['properties']['ads_lahiaadress'] or '').strip()))
        s += 2000
        if len(d) < 2000: return R if len(R) > 1500 else katki('õppehooned', len(R))


def kaugus(x, y, Q):
    m = 1e9
    for r in Q:
        if abs(r[0][0] - x) > 1500 or abs(r[0][1] - y) > 1500: continue
        sees = False
        for (x1, y1, *_), (x2, y2, *_) in zip(r, r[1:]):
            dx, dy = x2 - x1, y2 - y1; f = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy or 1))); m = min(m, math.hypot(x - x1 - f * dx, y - y1 - f * dy))
            if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1: sees = not sees
        if sees: return 0
    return m


def ehis():
    for o in ET.fromstring(lae('http://enda.ehis.ee/avaandmed/rest/oppeasutused/-/-/-/-/-/-/-/-/-/-/0/0/XML', 'ehis.xml', 300)).iter('oppeasutus'):
        a = o.find('juriidilineAadress')
        if o.findtext('staatus') == 'Registreeritud' and a is not None:
            t = lambda k: a.findtext(k) or ''; xy = (float(t('koordinaatY')), float(t('koordinaatX'))) if t('koordinaatX') else o.findtext('tyyp') == 'põhikool või gümnaasium' and geo(', '.join(filter(None, (t('aadress'), t('asukoht'), t('kov'), t('maakond')))))
            if xy: yield o.findtext('nimetus').strip(), o.findtext('tyyp'), round(xy[0]), round(xy[1])


def onOppehoone(x, y):
    """Suur või valesti joonistatud maja: küsime ehitisregistrist, mis hoone sellel aadressil on."""
    try:
        a = json.loads(lae(INADS + urllib.parse.urlencode(dict(x=x, y=y, results=1, nearest=1, features='EHITISHOONE')), f'hoone-{x}-{y}', 30))['addresses'][0]
        if float(a['kaugus']) > 25: return False
        e = json.loads(lae('https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=' + a['tunnus'], f'ehr-{a["tunnus"]}', 30))['ehitis']['ehitiseAndmed']; return bool(re.search('õppehoone|kool', f"{e.get('kaosIdTxt')} {e.get('nimetus')}", re.I))
    except Exception: return False


def kool():
    H = oppehooned(); K = [k for k in ehis() if k[1] == 'põhikool või gümnaasium']
    with ThreadPoolExecutor(4) as P: ok = list(P.map(lambda k: min(kaugus(k[2], k[3], h[0]) for h in H) <= 150 or onOppehoone(k[2], k[3]), K))
    print('koole', len(K), 'kinnitamata', sum(not v for v in ok), [k[0] for k, v in zip(K, ok) if not v]); return [(k[2], k[3], k[0].replace("''", '').strip()) for k, v in zip(K, ok) if v]


def lasteaed():
    H = [h for h in oppehooned() if h[1].startswith('12631')]; E = [k for k in ehis() if k[1] in ('lasteaed', 'lastehoid') or re.search('lasteaed|lasteaia|lastehoi', k[0], re.I)]; sona = lambda s: set(re.findall(r'\w{4,}', s.lower())) - {'lasteaed', 'lastehoid', 'kool', 'põhikool', 'tallinna', 'tartu', 'pärnu', 'narva', 'eralasteaed'}
    ametlik = {re.sub(r'\W+', '', k[0].lower()): k[0] for k in E}; R, valja = {}, []
    for x, y, t in overpass('"amenity"="kindergarten"', 'lasteaiad.json'):
        n = (t.get('name') or '').strip(); l = sorted((math.hypot(k[2] - x, k[3] - y), k[0]) for k in E); hoone = min((kaugus(x, y, h[0]), h[2]) for h in H)
        nimi = ametlik.get(re.sub(r'\W+', '', n.lower())) or next((m for d, m in l if d <= 200 and sona(m) & sona(n)), None) or (l[0][1] if l[0][0] <= 60 else None)
        if hoone[0] > 100 and l[0][0] > 200: valja.append(n); continue
        nimi = nimi or ('Lasteaed, ' + hoone[1] if hoone[0] <= 100 and re.search(r'\d', hoone[1] or '') else 'Lasteaed')
        if not any(m == nimi and math.hypot(x - a, y - b) < 120 for (a, b), m in R.items()): R[(x, y)] = nimi
    print('lasteaedu', len(R), 'kinnitamata', len(valja), valja[:12]); return [(*k, n) for k, n in R.items()]


def kohad(vana, malu=''):
    """vana: eelmise korra {liik: [[x, y, nimi], ...]}. Tagastab uue ja nende liikide loendi, mis jäid vanaks."""
    global MALU; MALU = malu; R, vead = {}, []
    for f in (pood, apteek, arst, pakk, lasteaed, kool):
        k = f.__name__
        try:
            L = sorted({(x, y, n[:60]) for x, y, n in f() if 360000 < x < 745000 and 6370000 < y < 6640000})
            if len(L) < max(VAHIM[k], .7 * len(vana.get(k, []))): katki(k, len(L))
            R[k] = [list(z) for z in L]
        except Exception as e:
            vead.append(f'{k} ({type(e).__name__}: {e})'); print('VIGA kohad', vead[-1])
            if vana.get(k): R[k] = vana[k]
    return R, vead


if __name__ == '__main__':
    import sys; R, vead = kohad({}, sys.argv[1] if len(sys.argv) > 1 else ''); print({k: len(v) for k, v in R.items()}, vead); json.dump(R, open(sys.argv[2], 'w'), ensure_ascii=False)
