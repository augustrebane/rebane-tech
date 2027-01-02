#!/usr/bin/env python3
"""rebane.tech/eestiavaandmed andmete uuendaja (ainult Pythoni oma teegid).

  python3 uuenda.py aeg|tund|paev|nadal|koik|<ühe osa nimi> <väljundkaust> [vahemälu kaust]

„aeg“ uuendab ainult selle, mille aeg on käes (seis.json järgi), nii et vahele jäänud kord tehakse järgmisel korral ära.

Iga allikas on eraldi: kui üks ei vasta või annab kahtlaselt vähe ridu, jääb selle vana fail alles
ja teised uuenevad ikka. Väljundis ei ole eksami sooritajate, eksamineerijate ega proovivõtjate andmeid.
"""
import csv, collections, datetime, html, io, json, math, multiprocessing, os, re, shutil, sys, tempfile, time, urllib.error, urllib.parse, urllib.request, zipfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo

csv.field_size_limit(10**9)
SIIN = os.path.dirname(os.path.abspath(__file__))
TANA = datetime.date.today()
VALJA = MALU = ''


def lae(url, nimi, aeg=180, katseid=4):
    tee = os.path.join(MALU, nimi) if MALU else ''
    if tee and os.path.exists(tee):
        return open(tee, 'rb').read()
    for k in range(katseid):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': 'avaandmete-uuendaja'})
            with urllib.request.urlopen(r, timeout=aeg) as v:
                b = v.read()
            if tee:
                open(tee, 'wb').write(b)
            return b
        except Exception:
            if k == katseid - 1:
                raise
            time.sleep(5 * 2**k)


def kirjuta(nimi, read, kuni, **muu):
    """Salvestab ainult siis, kui ridu on vähemalt 60% eelmisest korrast."""
    tee = os.path.join(VALJA, nimi + '.json')
    try:
        enne = len(json.load(open(tee, encoding='utf-8'))['read'])
    except (OSError, ValueError, KeyError):
        enne = 0
    if not read or len(read) < enne * (.3 if nimi == 'hanked' else .6):
        raise RuntimeError(f'{nimi}: ridu {len(read)}, enne {enne}; vana fail jääb')
    f = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
    pea = f(dict(seis=TANA.isoformat(), kuni=kuni, **muu))[:-1]
    s = re.sub(r'<(?=[A-Za-z/!?])', '‹', pea + ',"read":[\n' + ',\n'.join(map(f, read)) + '\n]}\n')      # allika tekstis ei tohi olla lehe koodi
    open(tee, 'w', encoding='utf-8').write(s)
    print(f'{nimi}: {len(read)} rida, {len(s.encode()) // 1024} KB, andmed kuni {kuni}')


def geokoodi(aadress, liik=''):
    q = dict(address=aadress, results=1)
    if liik:
        q['features'] = liik
    try:
        a = json.loads(lae('https://inaadress.maaamet.ee/inaadress/gazetteer?' + urllib.parse.urlencode(q), 'geo-' + re.sub(r'\W+', '_', aadress)[:120], 30))['addresses'][0]
        return round(float(a['viitepunkt_x'])), round(float(a['viitepunkt_y']))
    except Exception:
        return None


def eestis(x, y):
    return 360000 < x < 745000 and 6370000 < y < 6640000


# ---------- sõidueksamid ----------
PILV = 'https://pilv.transpordiamet.ee/s/Iiee4OAYFq4lT1v/download?path=%2F&files='


def eksam():
    R = []
    for a in (TANA.year - 2, TANA.year - 1, TANA.year):      # aasta alguses on uue aasta fail veel tühi
        try:
            t = lae(f'{PILV}se_{a}.csv', f'se_{a}.csv').decode('utf-8', 'replace').lstrip('\ufeff')
            R += [r for r in csv.DictReader(io.StringIO(t)) if r['KATEGOORIA'] == 'B' and r['SEISUND'] in ('SOORITATUD', 'MITTE_SOORITATUD')]
        except Exception as e:
            print('eksam', a, e)
    kuud = sorted({r['KUUPAEV'] for r in R})[-12:]
    R = [r for r in R if r['KUUPAEV'] in kuud]

    def puhas(s):
        s = re.sub(r'\b(OÜ|AS|MTÜ|FIE|SA|Osaühing|Aktsiaselts|TÜ|UÜ|Tulundusühistu)\b', '', s or '', flags=re.I)
        return re.sub(r'\s+', ' ', re.sub(r'["„“”,.]', '', s)).strip()
    nimed, g, kokku = collections.defaultdict(collections.Counter), {}, collections.Counter()
    for r in R:
        s = puhas(r['VIIMANE_AUTOKOOL']); k = s.casefold(); nimed[k][s] += 1; kokku[k] += 1
        a = g.setdefault((r['BYROO'], k), [0, 0, collections.Counter()]); a[0] += 1
        if r['SEISUND'] == 'SOORITATUD':
            a[1] += 1
        else:
            a[2].update(v for v in (r['MITTEARVESTATUD'] or '').split('|') if v)
    rida = collections.defaultdict(lambda: [0, 0, collections.Counter()])
    for (b, k), a in g.items():      # väikesed koolid (alla 40 eksami) lähevad kokku
        q = rida[(b, k if k and kokku[k] >= 40 else '')]
        q[0] += a[0]; q[1] += a[1]; q[2] += a[2]

    def nimi(k):
        s = nimed[k].most_common(1)[0][0]
        return s.title() if s.isupper() and len(s) > 5 else s
    kirjuta('eksam', [dict(b=b, k=nimi(k) if k else '', n=a[0], ok=a[1], v=dict(a[2])) for (b, k), a in sorted(rida.items())], kuud[-1], alates=kuud[0])


# ---------- joogivesi ----------
VTIAV = 'https://vtiav.sm.ee/index.php/opendata/'
NAIT = {'Escherichia coli', 'Soole enterokokid', 'Coli-laadsed bakterid', 'Raud', 'Mangaan', 'Nitraat', 'Nitrit', 'Ammoonium', 'Fluoriid', 'Kloriid', 'Sulfaat', 'Naatrium', 'Plii'}
SAMA = {'Escherichia coli (Colilert)': 'Escherichia coli', 'Enterokokid': 'Soole enterokokid', 'Coli-laadsed bakterid (Colilert)': 'Coli-laadsed bakterid'}


def asula(s):
    # "Kooli tee 3, 65566 Väimela alevik, Võru vald, Võru maakond" -> "Väimela alevik, Võru vald, Võru maakond"
    q = [re.sub(r'^\d{5}\s+', '', x.strip()) for x in s.split(',')]
    k = [i for i, x in enumerate(q) if re.search(r' (küla|alevik|alev|linn|linnaosa)( / .*)?$|^Tallinn$', x)][:1] or [i for i, x in enumerate(q) if x.endswith('küla')][-1:] or [0]
    return re.sub(r' / [^,]*', '', ', '.join(q[k[0]:]))


def vesi():
    S, B, N, viimane = collections.defaultdict(dict), collections.defaultdict(dict), collections.Counter(), {}
    algus = (TANA - datetime.timedelta(days=730)).isoformat()      # kaks aastat tagasi tänasest, mitte aasta algusest
    for a in range(int(algus[:4]), TANA.year + 1):
        try:
            puu = ET.fromstring(lae(f'{VTIAV}veevargi_veeproovid_{a}.xml', f'proovid_{a}.xml'))
        except Exception as e:
            print('vesi', a, e)
            continue
        for p in puu.iter('proovivott'):
            m = re.match(r'(\d\d)\.(\d\d)\.(\d{4})', p.findtext('proovivotu_aeg') or '')
            if not m or p.findtext('veeliik') != 'Joogivesi':
                continue
            d, i = f'{m[3]}-{m[2]}-{m[1]}', p.findtext('veevark_id')
            if not algus <= d <= TANA.isoformat():
                continue
            N[i] += 1; viimane[i] = max(d, viimane.get(i, ''))
            for q in p.iter('naitaja'):
                n = SAMA.get(q.findtext('nimetus'), q.findtext('nimetus'))
                v, ok, u = q.findtext('sisaldus'), q.findtext('hinnang') != 'ei vasta nõuetele', (q.findtext('yhik') or '').strip()
                if not ok:
                    B[i].setdefault((d, n), []).append((v, u))
                if n in NAIT:      # samal päeval jääb alles halvim tulemus
                    e = S[i].get(n)
                    if not e or d > e[0] or d == e[0] and e[3]:
                        S[i][n] = [d, v, u, int(ok)]
    arv = lambda z: float(re.sub('[^0-9.]', '', (z[0] or '').replace(',', '.')) or 0)
    koond = lambda b: [[d, n, *max(x, key=arv), len(x)] for (d, n), x in sorted(b.items(), reverse=True)][:12]
    V = []
    for v in ET.fromstring(lae(VTIAV + 'veevargid.xml', 'veevargid.xml')).findall('veevark'):
        i, pk = v.findtext('id'), list(dict.fromkeys(asula(p.text) for p in v.iter('piirkond') if p.text))
        if not pk or i not in N:
            continue
        c, xy = v.find('koordinaadid/koordinaat'), None
        if c is not None and c.findtext('x'):
            xy = round(float(c.findtext('y'))), round(float(c.findtext('x')))
        V.append(dict(i=int(i), n=v.findtext('nimetus'), k=v.findtext('kaitleja_nimi'), t=int(v.findtext('tarbijate_arv') or 0), p=pk, xy=xy if xy and eestis(*xy) else None, c=N[i], l=viimane[i], a=S[i], b=koond(B[i])))

    def koht(x):
        if not x['xy']:
            x['xy'], x['u'] = geokoodi(x['p'][0], 'EHAK'), 1      # u: asukoht on asula keskpunkt
    with ThreadPoolExecutor(4) as ex:
        list(ex.map(koht, V))
    V.sort(key=lambda x: -x['t'])
    kirjuta('vesi', V, max(viimane.values()))


# ---------- vargused 500 m ruuduna ----------
def vargus():
    R = {}
    for f in ('vara_2', 'vara_1'):
        z = zipfile.ZipFile(io.BytesIO(lae(f'https://opendata.smit.ee/ppa/files/{f}.zip', f + '.zip')))
        n = next(x for x in z.namelist() if x.endswith('.csv'))
        for r in csv.DictReader(io.TextIOWrapper(z.open(n), encoding='utf-8', errors='replace'), delimiter='\t'):
            if r['ToimKpv'] and r['ToimKpv'] <= TANA.isoformat():
                R[r['JuhtumId']] = r
    kuni = max(r['ToimKpv'] for r in R.values())
    alates = f'{int(kuni[:4]) - 2}{kuni[4:]}'.replace('-02-29', '-02-28')
    # Politsei annab asukoha tihedamas kohas 500 m, hõredamas 1 km ruuduna. Kus on kas või üks 1 km kirje, loeme kokku kogu kilomeetriruudu.
    kirjed, suured, ruuduta = [], set(), 0
    for r in R.values():
        m = re.findall(r'\d+', f"{r['Lest_X'] or ''} {r['Lest_Y'] or ''}")
        x, y, s = (int(m[2]), int(m[0]), int(m[1]) - int(m[0]) + 1) if len(m) == 4 else (0, 0, 0)
        if s == 1000:
            suured.add((x // 1000, y // 1000))
        liik, koht = r['SyndmusLiik'] or '', r['KohtLiik'] or ''
        if r['ToimKpv'] <= alates or 'VARGUS' not in liik or re.search('KAUPLUS|KAUBAMAJA|HULGILADU|TEENINDUS|TANKLA|INTERNET', koht):
            continue
        if s not in (500, 1000):
            ruuduta += 1
            continue
        kirjed.append((x, y, 0 if 'JALGRATTA' in liik else 1 if re.search('KORTER|ERAMU|KELDER|TREPI|SUVILA|KORVALHOONE|GARAAZ', koht) else 2))
    G = collections.defaultdict(lambda: [0, 0, 0])
    for x, y, i in kirjed:
        km = (x // 1000, y // 1000)
        G[(1000, *km) if km in suured else (500, x // 500, y // 500)][i] += 1
    for km in suured:
        G[(1000, *km)]
    # tavaline arv: mediaan omavalitsuse elamuruutudes (vähemalt 10 elamut), eraldi 500 m ja 1 km ruutude kohta
    med = {}
    for kov, ruudud in json.load(open(os.path.join(SIIN, 'elamuruudud.json'), encoding='utf-8')).items():
        v = {500: {}, 1000: {}}
        for x, y in ruudud:
            km = (1000, x // 2, y // 2)
            k = km if km[1:] in suured else (500, x, y)
            v[k[0]][k] = sum(G.get(k, (0,)))
        med[kov] = [w for q in v.values() for w in (sorted(q.values())[len(q) // 2] if q else None, len(q))]
    kirjuta('vargused', [[*k, *v] for k, v in sorted(G.items())], kuni, alates=alates, tavaline=med, ruuduta=round(100 * ruuduta / (ruuduta + len(kirjed)), 1))


# ---------- liiklusõnnetused ----------
def onnetus():
    b = None
    for a in (TANA.year, TANA.year - 1):
        try:
            b = lae(f'{PILV}lo_2011_{a}.csv', f'lo_2011_{a}.csv')
            if b[:200].count(b';') > 5:
                break
        except Exception as e:
            print('õnnetus', a, e)
    P, kuni = [], ''
    for r in csv.DictReader(io.StringIO(b.decode('utf-8-sig')), delimiter=';'):
        t = r['Toimumisaeg']; f = lambda k: r[k] not in ('0', '')
        if not r['X koordinaat'] or int(t[:4]) < TANA.year - 9:
            continue
        try:
            y, x = round(float(r['X koordinaat'])), round(float(r['Y koordinaat']))
        except ValueError:
            continue
        if eestis(x, y):
            kuni = max(kuni, t[:10])
            P.append([x, y, int(t[:4]), int(t[11:13]), f('Jalakäija osalusel') | f('Jalgratturi osalusel') << 1 | f('Alaealise osalusel') << 3, int(r['Hukkunuid'] or 0)])
    kirjuta('onnetus', sorted(P), kuni, alates=str(TANA.year - 9))


# ---------- varjumiskohad ----------
def varju():
    b = lae('https://opendata.smit.ee/gis/varjumiskohad.csv', 'varjumiskohad.csv')
    try:
        t = b.decode('utf-8-sig')
    except UnicodeDecodeError:
        t = b.decode('cp1257', 'replace')
    V = [[r['nimi'], r['aadress'], round(float(r['lest_y'])), round(float(r['lest_x']))] for r in csv.DictReader(io.StringIO(t), delimiter=';') if r['lest_x']]
    kirjuta('varju', V, TANA.isoformat())


# ---------- koolid ----------
# Teenus vastab ainult http peal, https annab 404
def kool():
    """Päevase õppega koolid. Täiskasvanute koole ei ole; rea lõpus on 1, kui kool õpetab ainult 10.–12. klassi."""
    from kohad import kooliliik
    K = []
    for o in ET.fromstring(lae('http://enda.ehis.ee/avaandmed/rest/oppeasutused/-/-/-/-/-/-/-/-/-/-/0/0/XML', 'koolid.xml', 300)).iter('oppeasutus'):
        if o.findtext('staatus') == 'Registreeritud' and o.findtext('tyyp') == 'põhikool või gümnaasium' and kooliliik(o):
            a = o.find('juriidilineAadress'); g = lambda k: a.findtext(k) or ''
            K.append([re.sub(r"''(.+?)''", r'„\1“', o.findtext('nimetus')), g('aadress'), g('kov'), g('maakond'), g('koordinaatY'), g('koordinaatX'), kooliliik(o)])

    def koht(k):
        xy = (round(float(k[4])), round(float(k[5]))) if k[5] else geokoodi(f'{k[1]}, {k[2]}, {k[3]}')
        return [*k[:3], *xy, *([1] if k[6] == 'g' else [])] if xy and eestis(*xy) else None
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(koht, K))
    print('asukohata koole', R.count(None))
    kirjuta('kool', sorted(r for r in R if r), TANA.isoformat())


# ---------- riigihanked ----------
def kontaktita(t):
    """Hanke kirjeldus ilma inimese kontaktita: e-post, telefon ja kontaktisiku lause jäävad ainult riigihangete lehele."""
    t = re.sub(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+', '(e-post hanke lehel)', t)
    t = re.sub(r'(?i)[^.;]*\bkontaktisik\w*[^.;]*', ' (kontakt hanke lehel)', t)
    t = re.sub(r'(?i)\b(?:tel|telefon\w*|mob\w*)\b\.?:?\s*\+?\d[\d\s-]{5,14}|\+372[\s-]?\d[\d\s-]{5,9}|(?<![\d.,-])5\d{2}[\s-]\d{4,5}(?![\d.,-]?\d)', '(telefon hanke lehel)', t)
    return re.sub(r'(?:[A-ZÕÄÖÜŠŽ][\w-]+ ){1,2}[A-ZÕÄÖÜŠŽ][\w-]+,? *(?=\((?:telefon|e-post) hanke lehel\))', '', t)


def hanked():
    silt = lambda e: e.tag.split('}')[-1]

    def laps(e, *tee):
        for p in tee:
            e = next((c for c in e if silt(c) == p), None)
            if e is None:
                return None
        return e

    def tekst(e, *tee):
        z = laps(e, *tee)
        return (z.text or '').strip() if z is not None else ''
    H, a, k = {}, TANA.year, TANA.month
    for _ in range(4):
        try:
            b = lae(f'https://riigihanked.riik.ee/rhr/api/public/v1/opendata/notice/{a}/month/{k}/xml', f'hanked_{a}_{k}.xml', 300)
        except urllib.error.HTTPError as v:     # kuu esimestel päevadel ei ole uue kuu faili veel olemas
            if v.code != 412 or (a, k) != (TANA.year, TANA.month):
                raise
            a, k = (a, k - 1) if k > 1 else (a - 1, 12)
            continue
        for _, e in ET.iterparse(io.BytesIO(b)):
            if silt(e) != 'ContractNotice':
                continue
            pr, org, tahtaeg, viide = laps(e, 'ProcurementProject'), {}, '', ''
            for c in e.iter():
                s = silt(c)
                if s == 'Company':
                    org[tekst(c, 'PartyIdentification', 'ID')] = tekst(c, 'PartyName', 'Name')
                elif s == 'TenderSubmissionDeadlinePeriod':
                    tahtaeg = max(tahtaeg, tekst(c, 'EndDate')[:10] + ' ' + tekst(c, 'EndTime')[:5])
                elif s == 'URI' and not viide:
                    m = re.search(r'procurement/(\d+)', c.text or ''); viide = m[1] if m else ''
            raha = laps(pr, 'RequestedTenderTotal', 'EstimatedOverallContractAmount')
            eur = raha is not None and raha.get('currencyID', 'EUR') == 'EUR' and raha.text
            kirjeldus = re.split(r'\s*/\s*Kõrvaldamise alused', re.sub(r'\s+', ' ', tekst(pr, 'Description')))[0]
            koht = tekst(pr, 'RealizedLocation', 'Address', 'CityName')
            q = dict(id=viide, n=tekst(pr, 'Name'), d=kontaktita(kirjeldus)[:420], o=org.get(tekst(e, 'ContractingParty', 'Party', 'PartyIdentification', 'ID'), ''), y=tekst(pr, 'ProcurementTypeCode'),
                     c=[tekst(c, 'ItemClassificationCode') for c in pr if silt(c) in ('MainCommodityClassification', 'AdditionalCommodityClassification')][:6],
                     e=round(float(raha.text)) if eur else None, t=tahtaeg.strip(), g='' if re.match(r'(täpsustamata|eesti)$', koht, re.I) else koht)
            jrk, kaust = (tekst(e, 'IssueDate')[:10], int(tekst(e, 'VersionID') or 0)), tekst(e, 'ContractFolderID')
            if kaust not in H or jrk >= H[kaust][0]:
                H[kaust] = jrk, q
            e.clear()
        a, k = (a, k - 1) if k > 1 else (a - 1, 12)
    L = sorted((q for _, q in H.values() if q['n'] and q['id'] and q['t'][:10] >= TANA.isoformat()), key=lambda x: x['t'])
    kirjuta('hanked', L, max(j[0] for j, _ in H.values()))


# ---------- supluskohad ----------
def suplus():
    P, viimane = collections.defaultdict(dict), ''
    algus = (TANA - datetime.timedelta(days=730)).isoformat()      # leht ütleb „viimase kahe aasta proove“
    for a in range(int(algus[:4]), TANA.year + 1):
        try:
            puu = ET.fromstring(lae(f'{VTIAV}supluskoha_veeproovid_{a}.xml', f'suplusproovid_{a}.xml'))
        except Exception as e:      # aasta alguses ei ole uue aasta faili veel olemas
            print('suplus', a, e)
            continue
        for p in puu.iter('proovivott'):
            m = re.match(r'(\d\d)\.(\d\d)\.(\d{4})', p.findtext('proovivotu_aeg') or '')
            if not m or not algus <= (d := f'{m[3]}-{m[2]}-{m[1]}') <= TANA.isoformat():
                continue
            r = None
            for q in p.iter('naitaja'):
                n = SAMA.get(q.findtext('nimetus'), q.findtext('nimetus'))
                v = re.sub(r'\s', '', html.unescape(q.findtext('sisaldus') or ''))
                if n not in ('Escherichia coli', 'Soole enterokokid') or not v:
                    continue
                # samal päeval mitu proovi: alles jääb suurim tulemus; viga jääb alles igal juhul
                r = P[p.findtext('supluskoht_id')].setdefault(d, ['', '', 1])
                k, arv = int(n[0] == 'S'), lambda s: float(re.sub('[^0-9.]', '', s.replace(',', '.')) or 0)
                if not r[k] or arv(v) > arv(r[k]):
                    r[k] = v
                if q.findtext('hinnang') == 'ei vasta nõuetele':
                    r[2] = 0
            if r:
                viimane = max(viimane, d)
    L = []
    for s in ET.fromstring(lae(VTIAV + 'supluskohad.xml', 'supluskohad.xml')).findall('supluskoht'):
        t = lambda k: (s.findtext(k) or '').strip()
        c, xy = s.find('koordinaadid/koordinaat'), None
        if c is not None and c.findtext('x'):
            xy = round(float(c.findtext('y'))), round(float(c.findtext('x')))
        r = dict(i=int(t('id')), n=t('nimetus'), v=t('veekogu_nimi'), l=t('veekogu_tyyp'), a=asula(t('aadress')), r=int(t('tyyp') == 'supluskoht'), k=t('suplusvee_kvaliteediklass'),
                 xy=xy if xy and eestis(*xy) else None, p=[[d, *v] for d, v in sorted(P[t('id')].items(), reverse=True)][:14])
        if not r['xy']:
            r['xy'], r['u'] = geokoodi(r['a'], 'EHAK'), 1      # u: asukoht on asula keskpunkt
        L.append(r)
    kirjuta('suplus', sorted(L, key=lambda r: r['n']), viimane)


# ---------- vee temperatuur ja tuul: Ilmateenistuse jaamad, iga tund ----------
ILM = 'https://www.ilmateenistus.ee/ilma_andmed/xml/observations.php'
# Milline jaam mõõdab merd (*) ning millist jõge või järve; tuult näitavad kõik jaamad, kus seda mõõdetakse. Teiste väikeste jõgede jaamu ei ole vaja, sest seal randu ei ole.
VESI = {**dict.fromkeys('Kunda|Virtsu|Pärnu|Ruhnu|Ristna|Paldiski (Põhjasadam)|Heltermaa|Roomassaare|Kõrgessaare|Mõntu|Häädemeeste|Narva-Jõesuu|Pirita|Haapsalu sadam|Tilgu|Dirhami|Loksa'.split('|'), 'meri'),
        'Mustvee': 'Peipsi', 'Roosisaare': 'Tamula', 'Tartu': 'Emajõgi', 'Rannu-Jõesuu': 'Emajõgi', 'Kehra': 'Jägala', 'Keila': 'Keila', 'Narva linn': 'Narva', 'Kuningaküla': 'Narva', 'Tõrve': 'Pedja',
        'Reola': 'Porijõgi', 'Pajusi': 'Põltsamaa', 'Roostoja': 'Rannapungerja', 'Oore': 'Pärnu', 'Tõrva': 'Õhne'}


def rannailm():
    puu, L = ET.fromstring(lae(ILM, 'rannailm.xml', 30)), []
    for s in puu.iter('station'):
        n = s.findtext('name').strip()

        def arv(k, a, b):
            try:
                x = float(s.findtext(k))
                return round(x, 1) if a <= x <= b else None
            except (TypeError, ValueError):
                return None
        t = arv('watertemperature', -1.5, 32) if n in VESI else None
        u, p, k = arv('windspeed', 0, 60), arv('windspeedmax', 0, 80), arv('winddirection', 0, 360)
        if t is None and u is None:
            continue
        r = dict(n=re.sub(r' \(.*| sadam$| linn$', '', n), xy=list(lest(float(s.findtext('longitude')), float(s.findtext('latitude')))))
        r.update({a: x for a, x in dict(v=VESI.get(n) if t is not None else None, t=t, u=u, p=p, k=k).items() if x is not None})
        L.append(r)
    aeg = int(puu.get('timestamp'))
    kirjuta('rannailm', L, datetime.date.fromtimestamp(aeg).isoformat(), aeg=aeg)


# ---------- elektri börsihind ----------
def elekter():
    """Viimased 31 päeva ja homne päev, 15 minuti hinnad (€/MWh) Eesti päevade kaupa."""
    Z = ZoneInfo('Europe/Tallinn')
    algus = datetime.datetime.combine(TANA - datetime.timedelta(days=31), datetime.time(), Z).astimezone(datetime.timezone.utc)
    f = lambda a: a.strftime('%Y-%m-%dT%H:%M:%SZ')
    b = json.loads(lae(f'https://dashboard.elering.ee/api/nps/price?start={f(algus)}&end={f(algus + datetime.timedelta(days=34))}', 'elekter.json', 60))
    paevad = collections.defaultdict(dict)
    for r in b['data']['ee']:
        paevad[datetime.datetime.fromtimestamp(r['timestamp'], Z).date().isoformat()][r['timestamp']] = r['price']
    L = []
    for d, h in sorted(paevad.items()):
        t0 = int(datetime.datetime.combine(datetime.date.fromisoformat(d), datetime.time(), Z).timestamp())
        t1 = int(datetime.datetime.combine(datetime.date.fromisoformat(d) + datetime.timedelta(days=1), datetime.time(), Z).timestamp())
        v = [h.get(t) for t in range(t0, t1, 900)]      # kellakeeramise päeval on 92 või 100 veerandtundi
        if None not in v:
            L.append([d, t0, v])
    kirjuta('elekter', L, L[-1][0] if L else '')


# ---------- elektriauto laadijad ----------
LAADIJAD = 'data=' + urllib.parse.quote('[out:json][timeout:90];area["ISO3166-1"="EE"]["admin_level"="2"]->.a;nwr["amenity"="charging_station"](area.a);out center tags;')
TESLA = 'https://charging-roaming-data.tesla.com/reporting/datex/ee/locations'      # riigi andmeportaalis (AFIR), koos hinnaga
VORGUD = [('Enefit', r'en[er]*fit|eesti energia|^volt$|^elmo\b'), ('Alexela', 'alexela'), ('Elektrum Drive', 'elektrum'), ('Eleport', 'eleport'), ('Ignitis ON', 'ignitis'), ('eTerminal', 'terminal'), ('VOOL', '^vool'), ('Circle K', 'circle'),
          ('Liff', '^liff'), ('Neste', 'neste'), ('Tesla', 'tesla'), ('Lidl', 'lidl'), ('Ionity', 'ionity'), ('Olerex', 'olerex'), ('Europark', 'europark'), ('HUBCORE', 'hubcore'), ('Virta', '^virta'), ('Bolt', '^bolt'), ('Elinta', 'elinta')]
HINNAKIRI = {'Enefit': 'https://www.enefit.ee/et/era/avalik-laadimine', 'Eleport': 'https://eleport.com/et/laadimine/', 'Alexela': 'https://www.alexela.ee/et/node/541', 'Ignitis ON': 'https://ignitison.ee/hind', 'Neste': 'https://www.neste.ee/eraklient/jaamad/kiirlaadija'}


def hinnakiri(vork):
    """Võrgu avalik hinnakiri: [[laadija võimsus kuni kW, odavaim €/kWh, kalleim, registreerimata kasutaja], ...]."""
    t = re.sub(r'<s>.*?</s>', '', lae(HINNAKIRI[vork], 'hind-' + lame_nimi(vork), 40).decode('utf-8', 'ignore'), flags=re.S)      # läbikriipsutatud vana hind välja
    t = html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style)\b.*?</\1>', '', t, flags=re.S)))
    t = re.sub(r'\s+', ' ', t).replace('–', '-')
    n, vahe = r'(0[.,]\d+)', r'(0[.,]\d+) ?- ?(0[.,]\d+)'
    otsi = lambda m: re.search(m, t).groups()
    if vork == 'Enefit':
        r = r'Registreeritud kasutajale: Päeval \([^)]*\): ' + n + r' €/kWh Öösel \([^)]*\): ' + n + ' €/kWh Registreerimata kasutajale: ' + n
        a, b = otsi('kuni 100 kW ' + r), otsi('üle 100 kW ' + r)
        L = [[100, a[1], a[0], a[2]], [999, b[1], b[0], b[2]]]
    elif vork == 'Eleport':
        a, b, c = otsi(f'AC kuni 22 kW {n} €/kWh DC kuni 50 kW {n} €/kWh DC\\+ kuni 400 kW {n}')      # esimene riik lehel on Eesti
        L = [[22, a, a, 0], [50, b, b, 0], [999, c, c, 0]]
    elif vork == 'Alexela':
        g = otsi(f'Tariif \\(€/kWh\\) {vahe} {vahe} {vahe}')
        L = [[22, *g[:2], 0], [50, *g[2:4], 0], [999, *g[4:], 0]]
    elif vork == 'Ignitis ON':
        L = [[k, *otsi(m + '[^€]{0,60}alates-kuni ' + vahe), 0] for k, m in ((22, 'kuni 22 kW'), (149, '23-149 kW'), (999, 'alates 150 kW'))]
    else:      # Neste ütleb lehel ainult öise hinna
        L = [[999, *otsi(f'Öine laadimine {n}'), 0, 0]]
    L = [[k, *(float(str(x).replace(',', '.')) for x in v)] for k, *v in L]
    if not all(.1 <= x <= 1.2 for _, a, b, c in L for x in (a, b, c) if x) or any(b and a > b for _, a, b, _ in L):
        raise ValueError(f'{vork}: kahtlane hind {L}')
    return L


lame_nimi = lambda s: re.sub(r'\W+', '-', s.lower())


def lest(lon, lat):
    """WGS84 -> L-EST97 (sama valem mis lehel kaart.js)."""
    a, f = 6378137, 1 / 298.257222101
    e, R = math.sqrt(2 * f - f * f), math.pi / 180
    m = lambda p: math.cos(p) / math.sqrt(1 - (e * math.sin(p))**2)
    t = lambda p: math.tan(math.pi / 4 - p / 2) / ((1 - e * math.sin(p)) / (1 + e * math.sin(p)))**(e / 2)
    p1, p2, p0 = 58 * R, (59 + 1 / 3) * R, 57.51755393055556 * R
    n = math.log(m(p1) / m(p2)) / math.log(t(p1) / t(p2))
    F = m(p1) / (n * t(p1)**n)
    r0, r, o = a * F * t(p0)**n, a * F * t(lat * R)**n, n * (lon - 24) * R
    return round(500000 + r * math.sin(o)), round(6375000 + r0 - r * math.cos(o))


def laadimine():
    vana = {}
    try:
        vana = json.load(open(os.path.join(VALJA, 'laadimine.json'), encoding='utf-8'))
    except (OSError, ValueError):
        pass
    osm = None
    for server in ('https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'):
        try:
            osm = json.loads(lae(server + '?' + LAADIJAD, 'laadijad.json', 90, 1))['elements']
            break
        except Exception as e:
            print('laadijad:', server, type(e).__name__)
    if not osm:
        raise RuntimeError('OpenStreetMap ei vastanud')

    # iga laadija -> võrk, pistikud ja võimsus
    U = []
    for o in osm:
        t = o['tags']
        if t.get('access') in ('private', 'permit', 'no') or t.get('motorcar') == 'no' or t.get('bicycle') == 'designated':
            continue
        vork = next((v for k in ('network', 'operator', 'brand', 'name') for v, m in VORGUD if re.search(m, t.get(k, '').strip().lower())), '')
        kw = lambda s: max([float(x) for x in re.findall(r'\d+(?:\.\d+)?', s.replace(',', '.')) if 2 <= float(x) <= 1000] or [0])
        P = collections.defaultdict(float)
        for k, v in t.items():
            m = re.fullmatch(r'socket:(type2_combo|type2|type2_cable|chademo)(:output)?', k)
            if m and v != 'no' and v != '0':
                n = {'type2_combo': 'CCS', 'chademo': 'CHAdeMO'}.get(m[1], 'Type 2')
                P[n] = max(P[n], kw(v) if m[2] else 0)
        c = o.get('center', o)
        U.append(dict(xy=lest(c['lon'], c['lat']), v=vork, p=P, kw=max([kw(t.get('charging_station:output', '')), *P.values()]), n=int(t['capacity']) if t.get('capacity', '').isdigit() else 0,
                      k=int(t.get('access') == 'customers'), d=t.get('check_date', '')))

    # sama võrgu laadijad ühes parklas on üks jaam
    L = []
    for u in sorted(U, key=lambda u: (u['v'], u['xy'])):
        j = next((j for j in L if j['v'] == u['v'] and math.dist(j['xy'], u['xy']) < 70), None)
        if not j:
            L.append(dict(u, p=dict(u['p']), m=1))
            continue
        for n, w in u['p'].items():
            j['p'][n] = max(j['p'].get(n, 0), w)
        j['kw'], j['n'], j['k'], j['d'], j['m'] = max(j['kw'], u['kw']), j['n'] + u['n'] if j['n'] and u['n'] else 0, j['k'] and u['k'], max(j['d'], u['d']), j['m'] + 1

    # Tesla ametlikud andmed koos kellaaja hindadega asendavad kaardi omi
    N = {k: '{http://datex2.eu/schema/3/%s}' % v for k, v in dict(e='energyInfrastructure', f='facilities', l='locationReferencing').items()}
    T = []
    try:
        for s in ET.fromstring(lae(TESLA, 'tesla.xml', 40)).iter(N['e'] + 'energyInfrastructureSite'):
            hinnad = [float(v.text) for v in s.iter(N['f'] + 'value') if re.fullmatch(r'0\.\d+', v.text or '')]
            q = [int(v.text) // 1000 for v in s.iter(N['e'] + 'maxPowerAtSocket')]
            xy = lest(float(next(s.iter(N['l'] + 'longitude')).text), float(next(s.iter(N['l'] + 'latitude')).text))
            T.append(dict(xy=xy, v='Tesla', p={'CCS': max(q)}, kw=max(q), n=len(list(s.iter(N['e'] + 'refillPoint'))), k=0, d=TANA.isoformat(), h=[min(hinnad), max(hinnad)]))
    except Exception as e:
        print('tesla', type(e).__name__, e)
    if T:
        L = [j for j in L if not (j['v'] in ('Tesla', '') and any(math.dist(j['xy'], t['xy']) < (400 if j['v'] else 60) for t in T))] + T

    # hinnakirjad: kui mõni leht ei vasta või on muutunud, jääb selle vana hind koos vana kuupäevaga
    H, katki = {}, []
    for v in HINNAKIRI:
        try:
            H[v] = dict(seis=TANA.isoformat(), url=HINNAKIRI[v], r=hinnakiri(v))
        except Exception as e:
            katki.append(f'{v} ({type(e).__name__})')
            if v in vana.get('hinnad', {}):
                H[v] = vana['hinnad'][v]
    # Eleporti kolm kallimat kohta Tallinnas
    try:
        t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', lae(HINNAKIRI['Eleport'], 'hind-eleport', 40).decode('utf-8', 'ignore'))))
        for nimi, aadress in (('Rocca al Mare', 'Paldiski mnt 102, Tallinn'), ('Sikupilli', 'Tartu mnt 87, Tallinn'), ('Kristiine', 'Endla tn 45, Tallinn')):
            m, c = re.search(nimi + r', Tallinn (0,\d+) €/kWh', t), geokoodi(aadress)
            for j in L:
                if m and c and j['v'] == 'Eleport' and (j['kw'] > 50 or not j['kw']) and math.dist(j['xy'], c) < 450:
                    j['h'] = [float(m[1].replace(',', '.'))] * 2
    except Exception as e:
        katki.append(f'Eleporti erihinnad ({type(e).__name__})')

    # lähim aadress; varem leitud aadresse uuesti ei küsita
    teada = {tuple(r['xy']): r['a'] for r in vana.get('read', []) if r.get('a')}

    def aadress(xy):
        if tuple(xy) in teada:
            return teada[tuple(xy)]
        try:
            q = urllib.parse.urlencode(dict(x=xy[0], y=xy[1], results=5, nearest=1, features='EHITISHOONE'))
            R = json.loads(lae('https://inaadress.maaamet.ee/inaadress/gazetteer?' + q, f'laad-{xy[0]}-{xy[1]}', 30)).get('addresses') or []
            R = [a for a in R if a.get('aadresstekst') and float(a['kaugus']) < 250]
            a = min(R, key=lambda a: float(a['kaugus']))
            return a['aadresstekst'] + ', ' + ('Tallinn' if a['omavalitsus'] == 'Tallinn' else a['asustusyksus'] or a['omavalitsus'])
        except Exception:
            return ''
    with ThreadPoolExecutor(4) as t:
        A = list(t.map(aadress, [j['xy'] for j in L]))
    R = []
    for j, a in zip(L, A):
        r = dict(xy=list(j['xy']), v=j['v'], kw=round(j['kw']), a=a, p=[[n, round(w)] for n, w in sorted(j['p'].items(), key=lambda q: -q[1])])
        r.update({k: x for k, x in dict(n=j['n'], k=j['k'], d=j['d'], h=j.get('h')).items() if x})
        R.append(r)
    kirjuta('laadimine', sorted(R, key=lambda r: r['xy']), TANA.isoformat(), hinnad=H)
    if katki:
        raise RuntimeError('hinnakiri jäi vanaks: ' + ', '.join(katki))


def hind():
    import hind as H
    d = H.hinnad()
    json.dump(d, open(os.path.join(VALJA, 'hinnad.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('hind', len(d['koht']) + len(d['asum']))


def tulevik():
    import tulevik as U
    U.tulevik(VALJA)
    for f in ('ehitised', 'suurimad'):      # üle-eestilist ehituste loendit enam ei ole, sest enamik neist oli ammu valmis
        if os.path.exists(os.path.join(VALJA, f + '.json')): os.remove(os.path.join(VALJA, f + '.json'))


def poed(P, seis):
    """Lehe „poekett“ jaoks eraldi väike fail: poed keti kaupa, iga rida [x ja y vahe eelmisest, nimi]."""
    KETT = dict(maxima='Maxima', selver='Selver', lidl='Lidl', grossi='Gross', coop='Coop|Konsum|Maksimarket', rimi='Rimi|hyper|iseteeninduspood'); R, E, x, y = {k: [] for k in KETT}, {k: (0, 0) for k in KETT}, 0, 0
    for i in range(0, len(P), 3):
        x += P[i]; y = P[i + 1]; k = next((k for k, r in KETT.items() if re.search(r, P[i + 2])), None)
        if k: R[k] += [x - E[k][0], y - E[k][1], P[i + 2]]; E[k] = (x, y)
        else: print('pood ilma ketita:', P[i + 2])
    json.dump({'seis': seis, 'P': R}, open(os.path.join(VALJA, 'poed.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print('poed', {k: len(v) // 3 for k, v in R.items()})


def kodu():
    import kant as K
    tee = os.path.join(VALJA, 'kodu.json')
    try: vana = json.load(open(tee, encoding='utf-8'))
    except (OSError, ValueError): vana = {}
    d, vead = K.kodu(vana, MALU)
    json.dump(d, open(tee, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    poed(d['kohad']['pood'], d['seis'])
    print('kodu', len(d['peatused']) // 6, {k: len(v) // 3 for k, v in d['kohad'].items()})
    for f in ('kant', 'hind', 'vargus'):      # nende asemel on nüüd kodu, hinnad ja vargused
        if os.path.exists(os.path.join(VALJA, f + '.json')): os.remove(os.path.join(VALJA, f + '.json'))
    if vead: raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


def liinid():
    import liinid as L
    d, F = L.salvesta(VALJA, MALU)
    print('liinid', len(d['liinid']), 'joonefaile', len(F))


def rahvastik():
    import rahvastik as R
    print('rahvastik', R.rahvastik(VALJA))


def aike():
    import aike as A
    print('aike', A.aike(VALJA, lae)[0])


def joulud():
    """Lume paksus jõululaupäeval (24. detsembril) Keskkonnaagentuuri ilmajaamades, sentimeetrites. Rida: [jaam, x, y, [aasta kaupa; null = ei mõõdetud]]."""
    KA = 'https://keskkonnaandmed.envir.ee/'
    A = json.loads(lae(KA + 'f_kliima_paev?element_kood=eq.DSND&kuu=eq.12&paev=eq.24&select=jaam_kood,jaam_nimi,aasta,vaartus&order=aasta', 'joulud.json'))
    kus, nimed, V = {}, {}, collections.defaultdict(dict)
    for r in json.loads(lae(KA + 'f_kliima_jaam_vaatlus?element_kood=eq.DSND&select=jaam_kood,pikkuskraad,laiuskraad', 'joulujaamad.json')):
        if r['pikkuskraad'] and r['laiuskraad']:
            kus[r['jaam_kood']] = lest(r['pikkuskraad'], r['laiuskraad'])      # viimane rida on praegune asukoht
    for r in A:
        if r['vaartus'] is not None and 0 <= r['vaartus'] < 200 and r['jaam_kood'] in kus:
            V[r['jaam_kood']][r['aasta']] = round(r['vaartus']); nimed[r['jaam_kood']] = r['jaam_nimi']
    a, b = min(min(v) for v in V.values()), max(max(v) for v in V.values())
    L = sorted([nimed[k], *map(round, kus[k]), [v.get(y) for y in range(a, b + 1)]] for k, v in V.items())
    kirjuta('joulud', L, f'{b}-12-24', aastad=[a, b])


def tervishoid():
    import tervishoid as T
    T.statistika(VALJA)


def toimib():
    import toimib as T
    T.statistika(VALJA)


def raha():
    import raha as T
    T.koik(VALJA)


def liiklus():
    import liiklus as T
    T.liiklus(VALJA)


def loodus():
    import loodusandmed as T
    vead = []
    for f in (T.jarved, T.mets, T.triibud, T.ookylm, T.tuul):
        try:
            f(VALJA)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


def pold():
    import pold as T
    T.koik(VALJA)


def talu():
    import talu as T
    T.koik(VALJA)


def kooliaeg():
    import kool as T
    T.koik(VALJA)


def kultuur():
    import kultuur as T
    T.koik(VALJA)


def rahvas():
    import rahvas as T
    T.koik(VALJA)


def turva():
    import turva as T
    T.koik(VALJA)


def energia():
    import energia as T
    T.koik(VALJA)


def maailm():
    import maailm as T
    T.koik(VALJA)


def pood():
    """Teema „Poes ja kodus“: kaup, masinad, netiostud, kulud ja kodu pind."""
    import pood as T
    T.koik(VALJA)


def riik():
    import riik as T
    T.koik(VALJA)


def toompea():
    """Riigikogu lehed: saal (istungid, kohalolek, kõned, lähetused) ja parlament (eelnõud, küsimused, koosseisud). Hääletused on osas `riik`. Ühe viga ei peata teist."""
    import parlament, saal
    vead = []
    for m in (saal, parlament):
        try:
            m.koik(VALJA)
        except Exception as e:
            vead.append(str(e))
    if vead:
        raise RuntimeError('; '.join(vead))


def mangud():
    """Mängude andmed (teema „Mängud“): kokku pandud teiste lehtede failidest, seepärast kõige viimasena."""
    import mangud as T
    T.koik(VALJA)


def nimistud():
    """Perearstide nimistud: mitu inimest nimistus on ja kui palju sinna mahub. Arstide nimesid ega isikukoode ei loe."""
    import nimistud as T
    with tempfile.TemporaryDirectory() as k:
        T.main(k, True, VALJA)


def rmk():
    """RMK rajad, lõkkekohad, metsaonnid ja majad, matkatee lõigud ja kevadsuvised liikumiskeelud."""
    import rmk as T
    T.rmk(VALJA, lae, kirjuta, MALU)


def metsateated():
    """RMK teated: mis rajad ja kohad on praegu suletud."""
    import rmk as T
    T.teated(VALJA, lae, kirjuta)


def valimine():
    import valimine as T
    T.koik(VALJA)


def valimisohtu():
    """Osavõtt ja häälte lugemine; hääletamise nädalal iga tund, sagedamini teeb seda töö „Valimisõhtu“."""
    import valimine as T
    T.koik(VALJA, T.KIIRED)


def meretase():
    import loodusandmed as T
    T.meretase(VALJA)


def veri():
    import tervishoid as T
    T.veri(VALJA)


def gripp():
    import tervishoid as T
    T.gripp(VALJA)


def ohk():
    import tervishoid as T
    T.ohk(VALJA)


def tolm():
    import tervishoid as T
    T.tolm(VALJA)


# ---------- Haldusele: millal iga osa viimati õnnestus ----------
def seisud(tulemus):
    tee = os.path.join(VALJA, 'seis.json')
    try:
        R = json.load(open(tee, encoding='utf-8'))['read']
    except (OSError, ValueError, KeyError):
        R = {}
    for nimi, viga in tulemus.items():
        if viga:
            R[nimi] = {**R.get(nimi, {}), 'viga': viga, 'proov': int(time.time())}
            continue
        R[nimi] = dict(aeg=int(time.time()), proov=int(time.time()))
        fail = os.path.join(VALJA, {'vargus': 'vargused', 'hind': 'hinnad', 'tulevik': 'raie', 'tervishoid': 'emo', 'toimib': 'vaktsiin', 'raha': 'tarbijahind', 'liiklus': 'maanteed', 'loodus': 'jarved', 'pold': 'piim', 'talu': 'omatoit', 'kooliaeg': 'trenn', 'kultuur': 'muuseumid', 'rahvas': 'sinuvanused', 'turva': 'kodutuli', 'energia': 'vool', 'maailm': 'turistid', 'pood': 'vahuvein', 'riik': 'riigikogu', 'toompea': 'kohalolek'}.get(nimi, nimi) + '.json')
        kuni = os.path.exists(fail) and re.search(r'"kuni": ?"([^"T]{4,10})["T]', open(fail, encoding='utf-8').read(400))
        if kuni:
            R[nimi]['kuni'] = kuni[1]
    json.dump(dict(aeg=int(time.time()), read=R), open(tee, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


def teater():
    import teater as T
    T.teater(VALJA, lae)


def kaes(tund, paev, nadal):
    """Osad, mille aeg on käes: tunnised 45 minuti, päevased iga öö kella 3 ja nädalased iga esmaspäeva kella 3 järel (UTC). Ebaõnnestunut proovib uuesti kolme tunni pärast."""
    try:
        R = json.load(open(os.path.join(VALJA, 'seis.json'), encoding='utf-8'))['read']
    except (OSError, ValueError, KeyError):
        R = {}
    nyyd = datetime.datetime.now(datetime.timezone.utc)
    oo = (nyyd - datetime.timedelta(hours=3)).replace(hour=3, minute=0, second=0, microsecond=0)
    esmasp = oo - datetime.timedelta(days=oo.weekday())
    vana = lambda f, piir: R.get(f.__name__, {}).get('aeg', 0) < piir and R.get(f.__name__, {}).get('proov', 0) < nyyd.timestamp() - 3 * 3600
    L = [f for f in tund if R.get(f.__name__, {}).get('proov', 0) < nyyd.timestamp() - 45 * 60]
    L += [f for f in nadal if vana(f, esmasp.timestamp())] + [f for f in paev if f not in tund and vana(f, oo.timestamp())]
    # homne elektri hind tuleb börsilt pärast kella 12 (UTC): kuni seda ei ole, küsib iga tund uuesti
    homme = (nyyd.date() + datetime.timedelta(days=1)).isoformat()
    if elekter not in L and nyyd.hour >= 12 and R.get('elekter', {}).get('kuni', '') < homme and R.get('elekter', {}).get('proov', 0) < nyyd.timestamp() - 45 * 60:
        L.append(elekter)
    return L


OSA_AEG = 720      # sekundit; tavaliselt võtab kõige aeglasem osa (hind) umbes kuus minutit


def eraldi(f, toru):
    try:
        f(); viga = ''
    except Exception as e:
        viga = f'{type(e).__name__}: {e}'
    sys.stdout.flush(); toru.send(viga); toru.close()


def proovi(f):
    """Teeb ühe osa eraldi protsessis ja tagastab vea. Kui allikas jääb venima, lõpetab selle osa ja paneb vanad failid tagasi, et teiste osade uued andmed jõuaksid ikka lehele."""
    with tempfile.TemporaryDirectory() as koopia:
        shutil.copytree(VALJA, koopia, dirs_exist_ok=True)
        yhis, algus = multiprocessing.get_context('fork'), time.time(); loe, saada = yhis.Pipe(False)
        p = yhis.Process(target=eraldi, args=(f, saada)); p.start(); saada.close(); viga = None
        try:
            if loe.poll(OSA_AEG): viga = loe.recv()
        except EOFError: pass
        if viga is None:
            viga = 'töö katkes' if time.time() - algus < OSA_AEG else f'allikas ei vastanud {OSA_AEG // 60} minuti jooksul'; p.kill(); p.join()
            for n in set(os.listdir(VALJA)) - set(os.listdir(koopia)): os.remove(os.path.join(VALJA, n))
            shutil.copytree(koopia, VALJA, dirs_exist_ok=True)
        p.join(); print(f'{f.__name__}: {time.time() - algus:.0f} s', flush=True)
        return viga


if __name__ == '__main__':
    mis, VALJA = sys.argv[1], sys.argv[2]
    MALU = sys.argv[3] if len(sys.argv) > 3 else ''
    os.makedirs(VALJA, exist_ok=True)
    nadal, paev = [eksam, vesi, vargus, onnetus, varju, kool, laadimine, hind, rahvastik, kodu, liinid, tulevik, joulud, tervishoid, nimistud, toimib, raha, liiklus, loodus, pold, talu, kooliaeg, kultuur, rahvas, turva, energia, maailm, pood, riik, toompea, rmk, mangud], [valimine, metsateated, hanked, elekter, meretase, suplus, rannailm, aike, veri, gripp, ohk, tolm]
    tund = [rannailm, veri, ohk, teater] + ([valimisohtu] if datetime.date(2027, 3, 1) <= TANA <= datetime.date(2027, 3, 10) else [])
    vead, tulemus = 0, {}
    osad = kaes(tund, paev, nadal) if mis == 'aeg' else {'tund': tund, 'paev': paev, 'nadal': nadal, 'koik': nadal + paev}.get(mis) or [globals()[mis]]
    if os.environ.get('GITHUB_OUTPUT'):
        open(os.environ['GITHUB_OUTPUT'], 'a').write(f'osi={len(osad)}\n')
    if not osad:
        print('Kõik on värske.')
        sys.exit(0)
    print('Uuendan:', ', '.join(f.__name__ for f in osad), flush=True)
    for f in osad:
        viga = proovi(f)
        tulemus[f.__name__] = viga[:120]
        if viga:
            vead += mis not in ('tund', 'aeg')      # ajakava järgi uuendades teadet ei tule: haldus näitab viga ja järgmine katse tuleb ise
            print(f'VIGA {f.__name__}: {viga}', flush=True)
    seisud(tulemus)
    sys.exit(1 if vead else 0)
