#!/usr/bin/env python3
"""rebane.tech/eestiavaandmed andmete uuendaja (ainult Pythoni oma teegid).

  python3 uuenda.py paev|nadal|koik|<ühe osa nimi> <väljundkaust> [vahemälu kaust]

Iga allikas on eraldi: kui üks ei vasta või annab kahtlaselt vähe ridu, jääb selle vana fail alles
ja teised uuenevad ikka. Väljundis ei ole eksami sooritajate, eksamineerijate ega proovivõtjate andmeid.
"""
import csv, collections, datetime, html, io, json, math, os, re, sys, time, urllib.parse, urllib.request, zipfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from zoneinfo import ZoneInfo

csv.field_size_limit(10**9)
SIIN = os.path.dirname(os.path.abspath(__file__))
TANA = datetime.date.today()
VALJA = MALU = ''


def lae(url, nimi, aeg=180):
    tee = os.path.join(MALU, nimi) if MALU else ''
    if tee and os.path.exists(tee):
        return open(tee, 'rb').read()
    for k in range(4):
        try:
            r = urllib.request.Request(url, headers={'User-Agent': 'avaandmete-uuendaja'})
            with urllib.request.urlopen(r, timeout=aeg) as v:
                b = v.read()
            if tee:
                open(tee, 'wb').write(b)
            return b
        except Exception:
            if k == 3:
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
    s = pea + ',"read":[\n' + ',\n'.join(map(f, read)) + '\n]}\n'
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
    for a in (TANA.year - 1, TANA.year):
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
    for a in (TANA.year - 1, TANA.year):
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
            if d > TANA.isoformat():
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
        if r['ToimKpv'] <= alates or 'VARGUS' not in liik or re.search('KAUPLUS|TANKLA|INTERNET', koht):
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
    kirjuta('vargus', [[*k, *v] for k, v in sorted(G.items())], kuni, alates=alates, tavaline=med, ruuduta=round(100 * ruuduta / (ruuduta + len(kirjed)), 1))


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
    K = []
    for o in ET.fromstring(lae('http://enda.ehis.ee/avaandmed/rest/oppeasutused/-/-/-/-/-/-/-/-/-/-/0/0/XML', 'koolid.xml', 300)).iter('oppeasutus'):
        if o.findtext('staatus') == 'Registreeritud' and o.findtext('tyyp') == 'põhikool või gümnaasium':
            a = o.find('juriidilineAadress'); g = lambda k: a.findtext(k) or ''
            K.append([o.findtext('nimetus'), g('aadress'), g('kov'), g('maakond'), g('koordinaatY'), g('koordinaatX')])

    def koht(k):
        xy = (round(float(k[4])), round(float(k[5]))) if k[5] else geokoodi(f'{k[1]}, {k[2]}, {k[3]}')
        return [*k[:3], *xy] if xy and eestis(*xy) else None
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(koht, K))
    print('asukohata koole', R.count(None))
    kirjuta('kool', sorted(r for r in R if r), TANA.isoformat())


# ---------- riigihanked ----------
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
        b = lae(f'https://riigihanked.riik.ee/rhr/api/public/v1/opendata/notice/{a}/month/{k}/xml', f'hanked_{a}_{k}.xml', 300)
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
            q = dict(id=viide, n=tekst(pr, 'Name'), d=re.sub(r'[\w.+-]+@[\w-]+(?:\.[\w-]+)+', '(e-post hanke lehel)', kirjeldus)[:420], o=org.get(tekst(e, 'ContractingParty', 'Party', 'PartyIdentification', 'ID'), ''), y=tekst(pr, 'ProcurementTypeCode'),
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
    for a in (TANA.year - 1, TANA.year):
        try:
            puu = ET.fromstring(lae(f'{VTIAV}supluskoha_veeproovid_{a}.xml', f'suplusproovid_{a}.xml'))
        except Exception as e:      # aasta alguses ei ole uue aasta faili veel olemas
            print('suplus', a, e)
            continue
        for p in puu.iter('proovivott'):
            m = re.match(r'(\d\d)\.(\d\d)\.(\d{4})', p.findtext('proovivotu_aeg') or '')
            if not m or (d := f'{m[3]}-{m[2]}-{m[1]}') > TANA.isoformat():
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


if __name__ == '__main__':
    mis, VALJA = sys.argv[1], sys.argv[2]
    MALU = sys.argv[3] if len(sys.argv) > 3 else ''
    os.makedirs(VALJA, exist_ok=True)
    nadal, paev = [eksam, vesi, vargus, onnetus, varju, kool], [hanked, elekter, suplus]
    vead = 0
    for f in {'paev': paev, 'nadal': nadal, 'koik': nadal + paev}.get(mis) or [globals()[mis]]:
        try:
            f()
        except Exception as e:
            vead += 1
            print(f'VIGA {f.__name__}: {type(e).__name__}: {e}')
    try:      # paar arvu avalehele
        D = lambda n: json.load(open(os.path.join(VALJA, n + '.json'), encoding='utf-8'))
        b = collections.defaultdict(lambda: [0, 0])
        for r in D('eksam')['read']:
            b[r['b']][0] += r['ok']; b[r['b']][1] += r['n']
        o = sorted((round(100 * x / n), k) for k, (x, n) in b.items() if n >= 300)
        json.dump(dict(eksam=[*o[-1], *o[0]], vesi=len(D('vesi')['read']), hanked=len(D('hanked')['read']), suplus=len(D('suplus')['read'])), open(os.path.join(VALJA, 'kokku.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    except Exception as e:
        print('kokkuvõte', e)
    sys.exit(1 if vead else 0)
