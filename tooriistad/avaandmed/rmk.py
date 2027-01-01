"""Metsa minek: RMK puhkekohad, rajad, teated, liikumispiirangud ja pikad matkateed (rmk.ee avalik andmeliides) ning lähimad peatused (riiklik sõiduplaan).

rmk.json      read: [nr, liik, x, y, nimi, kus, lisa]; liik on number loendis LIIGID, x ja y on L-EST97 meetrites
              lisa: k raja pikkus km, f märgid (vt MARGID; O: RMK lubab ööbida), v varustus, w vesi, p parkimine, t telke, i inimesi majas, L ligipääs, N nutimäng, b peatused [[nimi, meetrit, tööpäeval, laupäeval, pühapäeval, r = rong]]
rmk_en.json   nr: samad tekstid inglise keeles (n nimi, v, w, p, L, N)
rmkrajad.json read: [nr, [[x, y, vahed ...], ...]]
metsateated.json read: [nr, tase, tekst, inglise keeles, kuni, [kohtade numbrid], [[matkatee, mitmes lõik], ...]]; kohti ei ole, kui RMK teade ei ütle, mis koha kohta see käib; tase 0 suletud, 1 osaliselt suletud, 2 ettevaatust, 3 külastuskeskuse teade
keeluaeg.json read: [kaitseala, vöönd, algus, lõpp, erand, hektarid, [[x, y, vahed ...], ...]]; algus ja lõpp on kuu * 100 + päev. Kaitsealuse liigi elupaigal nime ei ole: liiki me ei avalda.
pikkmatk.json read: [nr, nimi, km, [[lõigu algus, lõigu lõpp, km], ...], [x, y, vahed ...], [joone punktide km-id sajandikes, vahena], [[km, koha nr, meetrit teest], ...]]
"""
import collections, csv, datetime, heapq, html, io, json, math, os, re, zipfile
from kant import GTFS, lest, nimi as peatusenimi, toopaev
from liinid import lihtsam

API = 'https://rmk.ee/wp-json/rmk/v1/'
LIIGID = ['matkarada', 'opperada', 'jalgrattarada', 'veerada', 'lokkekoht', 'telkimisala', 'metsaonn', 'metsamaja', 'vaatetorn', 'puhkekoht', 'kulastuskeskus', 'muu']
MUUD = {'loodusmaja': 'metsamaja', 'randumissild': 'puhkekoht'}
SIIN = os.path.dirname(os.path.abspath(__file__))
MAAKOND = dict(harjumaa='Harjumaa', hiiumaa='Hiiumaa', jogevamaa='Jõgevamaa', jarvamaa='Järvamaa', laanemaa='Läänemaa', parnumaa='Pärnumaa', polvamaa='Põlvamaa', raplamaa='Raplamaa', saaremaa='Saaremaa', tartumaa='Tartumaa', valgamaa='Valgamaa', viljandimaa='Viljandimaa', vorumaa='Võrumaa')
MAAKOND |= {'ida-virumaa': 'Ida-Virumaa', 'laane-virumaa': 'Lääne-Virumaa'}
# märk: muster varustuse tekstis (tekst on väikeste tähtedega)
MARGID = dict(g=r'grillrest|lõkkerest', u=r'puukuur|puude varjualu|puude alus|puuriit|lõkkepuud|küttepuud', q=r'käimla|\bwc\b|tualet', a=r'katuse(?:ga|alu)|varikatus|varjualu|laavu', h=r'kamin|ahi|ahju|küttekol|tulease|pliit|pliidi', s=r'\bsaun')


def kysi(lae, tee):
    return json.loads(lae(API + tee, 'rmk_' + re.sub(r'\W+', '_', tee) + '.json', 90, 5))


def puhas(s, piir=600):
    """RMK tekst ilma viideteta mujale, telefonide ja e-posti aadressideta."""
    s = re.sub(r'\s*\n\s*', '\n', html.unescape(html.unescape(s or '')).replace('\xa0', ' ')).strip()
    L = [r for r in s.split('\n') if r and not re.search(r'põhimõtte|vaata\s?siit|vaata lisa|vaata ka teisi|nutimängu? juhend|principles|see here|read more|find out more|see also other', r, re.I)]
    s = ' '.join(r if re.search(r'[.!?:;,]$', r) else r + '.' for r in L)
    s = ' '.join(q for q in re.split(r'(?<=[.!?])\s+(?=[A-ZÕÄÖÜŠŽ0-9„“"])', s) if not re.search(r'@|\+372|https?:|www\.|\bsiin\.|\bhere\.', q))
    s = re.sub(r'\s{2,}', ' ', re.sub(r'\s+([.,!?])', r'\1', re.sub(r'\.{2,}$', '.', s))).strip()
    return s if len(s) <= piir else s[:s.rfind('. ', 0, piir) + 1] or s[:piir].rsplit(' ', 1)[0] + ' …'


def lahti(s, p=5):
    """Pakitud joon (polyline) L-EST97 punktideks."""
    i = la = lo = 0; P = []
    while i < len(s):
        for w in (0, 1):
            r = n = 0
            while True:
                b = ord(s[i]) - 63; i += 1; r |= (b & 31) << n; n += 5
                if b < 32: break
            d = ~(r >> 1) if r & 1 else r >> 1
            if w: lo += d
            else: la += d
        P.append(lest(lo / 10 ** p, la / 10 ** p))
    return P


def pikkus(P): return sum(math.dist(a, b) for a, b in zip(P, P[1:]))


def vahedeks(P):
    P = [(round(x), round(y)) for x, y in P]; V = [*P[0]]
    for a, b in zip(P, P[1:]): V += [b[0] - a[0], b[1] - a[1]]
    return V


def osa(x, *votmed): return next((s['text'] for s in (x or {}).get('sections', []) if s['key'] in votmed and s['text']), '')


def peatused(lae, malu):
    """Peatuse kohta väljumisi tööpäeval, laupäeval ja pühapäeval: {(x, y): [nimi, [t, l, p], rong]}, sama nimega lähestikku peatused koos."""
    z = zipfile.ZipFile(io.BytesIO(lae(GTFS, 'gtfs.zip', 240))); read = lambda n: csv.DictReader(io.TextIOWrapper(z.open(n), 'utf-8-sig')); kolm, _ = toopaev(z); d0 = datetime.datetime.strptime(kolm, '%Y%m%d').date()
    PAEVAD = [(d0 + datetime.timedelta(days=n)) for n in (0, 3, 4)]; on = [set() for _ in PAEVAD]; NIMED = ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday')
    for r in read('calendar.txt'):
        for i, d in enumerate(PAEVAD):
            if r[NIMED[d.weekday()]] == '1' and r['start_date'] <= d.strftime('%Y%m%d') <= r['end_date']: on[i].add(r['service_id'])
    if 'calendar_dates.txt' in z.namelist():
        K = {d.strftime('%Y%m%d'): i for i, d in enumerate(PAEVAD)}
        for r in read('calendar_dates.txt'):
            if r['date'] in K: (on[K[r['date']]].add if r['exception_type'] == '1' else on[K[r['date']]].discard)(r['service_id'])
    LIIN = {r['route_id']: r['route_type'] for r in read('routes.txt')}; REIS = {}
    for r in read('trips.txt'):
        m = tuple(r['service_id'] in s for s in on)
        if any(m) and LIIN.get(r['route_id']) not in ('4', '1000'): REIS[r['trip_id']] = (m, LIIN.get(r['route_id']) in ('2', '109'))
    rd = csv.reader(io.TextIOWrapper(z.open('stop_times.txt'), 'utf-8-sig')); pea = next(rd); a, b, c = (pea.index(k) for k in ('trip_id', 'stop_id', 'stop_sequence')); viimane = {}; rida = []
    for r in rd:
        if r[a] in REIS: n = int(r[c]); viimane[r[a]] = max(viimane.get(r[a], 0), n); rida.append((r[a], r[b], n))
    A = collections.defaultdict(lambda: [0, 0, 0, 0])
    for t, s, n in rida:
        if n < viimane[t]:      # liini lõpus peale ei saa
            m, rong = REIS[t]
            for i in range(3): A[s][i] += m[i]
            A[s][3] |= rong
    P = []
    for r in read('stops.txt'):
        if r['stop_id'] in A and 57.4 < float(r['stop_lat'] or 0) < 59.9 and 21.4 < float(r['stop_lon'] or 0) < 28.4: P.append((*lest(float(r['stop_lon']), float(r['stop_lat'])), peatusenimi(r['stop_name']), A[r['stop_id']]))
    return kolm, P


def lahimad(P, x, y, raadius=3000):
    """Lähimad eri nimega peatused; mõlema suuna peatused liidame, kaugus on linnulennult."""
    G = collections.defaultdict(list)
    for px, py, n, a in P:
        if abs(px - x) <= raadius and abs(py - y) <= raadius:
            d = math.hypot(px - x, py - y)
            if d <= raadius: G[n].append((d, a))
    L = sorted((round(min(v)[0]), n, [sum(a[i] for d, a in v if d < min(v)[0] + 400) for i in range(3)], any(a[3] for _, a in v)) for n, v in G.items())
    V = L[:2] + [next((r for r in L if r[2][i]), None) for i in range(3)]; valja = []      # kaks lähimat ja iga päeva lähim, kust midagi väljub
    for r in V:
        if r and r not in valja: valja.append(r)
    return [[n, d, *s, *([1] if r else [])] for d, n, s, r in sorted(valja, key=lambda r: r[0])]


def teekond(L, R=40):
    """Graaf matkatee tükkidest: ristumised leiab ka siis, kui üks tükk algab teise keskelt."""
    V, A, ru = [], collections.defaultdict(dict), collections.defaultdict(list)
    for P in L:
        Q = [P[0]]
        for a, b in zip(P, P[1:]):
            n = max(1, math.ceil(math.dist(a, b) / 60)); Q += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
        e = None
        for p in Q:
            i = len(V); V.append(p); ru[(int(p[0] // R), int(p[1] // R))].append(i)
            if e is not None: A[e][i] = A[i][e] = math.dist(V[e], p)
            e = i
    for i, p in enumerate(V):
        x, y = int(p[0] // R), int(p[1] // R)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                for j in ru.get((x + a, y + b), ()):
                    if j > i and j not in A[i] and math.dist(p, V[j]) <= R: A[i][j] = A[j][i] = math.dist(p, V[j]) * 1.5 + 5

    def leia(a, b):
        s, t = (min(range(len(V)), key=lambda i: math.dist(V[i], q)) for q in (a, b)); D, E, H = {s: 0}, {}, [(0, s)]
        while H:
            d, i = heapq.heappop(H)
            if i == t: break
            if d > D[i]: continue
            for j, w in A[i].items():
                if d + w < D.get(j, 1e18): D[j] = d + w; E[j] = i; heapq.heappush(H, (d + w, j))
        P = [t]
        while P[-1] != s: P.append(E[P[-1]])
        return [V[i] for i in P[::-1]]
    return leia


def pikad(lae, kujud, kohad):
    """Neli pikka matkateed: joon alguse ja lõpu vahel, pikkused RMK järgi, ööbimiskohad kuni 1,2 km teest."""
    O = kysi(lae, 'hiking-routes/parts.json'); valja = []
    O = [o for o in O if o.get('language', 'et') == 'et']
    for nr in (707, 708, 710, 852):
        S = sorted((o for o in O if o['routeObjId'] == nr), key=lambda o: o['order']); leia = teekond(kujud[nr]); P, KM, km, L = [], [], 0, []
        for o in S:
            a, b = (lest(q['lng'], q['lat']) for q in (o['coords'][0], o['coords'][-1])); T = lihtsam(leia(a, b), 12); m = re.search(r'lõik\s+(.+?)\s*\((\d+)\s*km', o['title']); pikk = int(m[2]); suhe = pikk / (pikkus(T) / 1000)
            if not .85 < suhe < 1.25: raise RuntimeError(f'pikk matkatee {nr} lõik {o["order"]}: joon {pikkus(T) / 1000:.0f} km, RMK {pikk} km')
            e = km
            for i, p in enumerate(T):
                if i: e += math.dist(T[i - 1], p) / 1000 * suhe
                P.append(p); KM.append(e)
            km += pikk; L.append([*(x.strip() for x in re.split(r'\s*[–-]\s*', m[1], maxsplit=1)), pikk])
        oo = []
        for r in kohad:
            if LIIGID[r[1]] not in ('telkimisala', 'metsaonn', 'lokkekoht') or LIIGID[r[1]] == 'lokkekoht' and 'O' not in r[6]['f']: continue
            b = min(((max(0, min(1, ((r[2] - ax) * (bx - ax) + (r[3] - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 or 1))), i) for i, ((ax, ay), (bx, by)) in enumerate(zip(P, P[1:])) if min(ax, bx) - 1300 < r[2] < max(ax, bx) + 1300 and min(ay, by) - 1300 < r[3] < max(ay, by) + 1300),
                    key=lambda q: math.hypot(P[q[1]][0] + (P[q[1] + 1][0] - P[q[1]][0]) * q[0] - r[2], P[q[1]][1] + (P[q[1] + 1][1] - P[q[1]][1]) * q[0] - r[3]), default=None)
            if not b: continue
            f, i = b; d = math.hypot(P[i][0] + (P[i + 1][0] - P[i][0]) * f - r[2], P[i][1] + (P[i + 1][1] - P[i][1]) * f - r[3])
            if d <= 2000: oo.append([round(KM[i] + (KM[i + 1] - KM[i]) * f, 1), r[0], round(d)])
        Q = [round(k * 100) for k in KM]; valja.append([nr, f'{L[0][0]}–{L[-1][1]}', km, L, vahedeks(P), [b - a for a, b in zip([0, *Q], Q)], sorted(oo)])
    return valja


def rmk(VALJA, lae, kirjuta, malu=''):
    I = [x for x in kysi(lae, 'objects/index.et.json') if x['coords'] and x['object_type'] in LIIGID + list(MUUD)]; E = {x['obj_id']: x for x in kysi(lae, 'objects/index.en.json')}
    S = {x['id']: x for x in kysi(lae, 'objects/content.et.json')}; SE = {x['id']: x for x in kysi(lae, 'objects/content.en.json')}; G = {g['obj_id']: [lahti(q['geom']) for q in g['geom']] for g in kysi(lae, 'geometry/objectsGeometry.json')}
    KUS = json.load(open(os.path.join(SIIN, 'rmk_kus.json'), encoding='utf-8')); paev, P = peatused(lae, malu); read, en, rajad, nahtud = [], {}, [], set()
    for x in sorted(I, key=lambda x: x['title']):
        if x['obj_id'] in nahtud: continue
        nahtud.add(x['obj_id']); nr, s, liik = x['obj_id'], S.get(x['id']), MUUD.get(x['object_type'], x['object_type']); F, L = x['facilities'], {}
        a, b = lest(x['coords'][0]['lng'], x['coords'][0]['lat']); n = re.sub(r'\s+', ' ', re.sub(r'\s*\([^)]*\)\s*$', '', x['title'])).strip(); m = re.search(r'\(([\d]+(?:[.,]\d+)?)\s*km\)', x['title'])
        var = osa(s, 'amenities'); vl = var.lower(); kute = re.sub(r'[^.,;()\n]*(?:puudu|pole|ei ole)[^.,;()\n]*', '', vl); ilma = re.sub(r'puu(?:de|halgude|-)?\s*(?:varjualu\w*|katusealu\w*|alus\w*|kuur\w*)', '', vl); vesi = osa(s, 'water').lower(); telk = osa(s, 'camping')
        if nr in G: rajad.append([nr, [vahedeks(lihtsam(p, 8)) for p in G[nr] if len(p) > 1]])
        ring = F['circular'] or nr in G and (kokku := sum(map(pikkus, G[nr]))) > 0 and any(math.dist(p[0], p[-1]) < 150 and pikkus(p) > .6 * kokku for p in G[nr] if len(p) > 3)      # RMK märk puudub mõnel rajal, mille joon ise alguspunkti tagasi jõuab
        if m: L['k'] = float(m[1].replace(',', '.'))
        elif liik in ('matkarada', 'opperada', 'jalgrattarada') and nr in G and (k := sum(map(pikkus, G[nr])) / 1000) >= .3: L['k'] = round(k, 1)
        f = ''.join(k for k, r in MARGID.items() if re.search(r, ilma if k == 'a' else kute if k == 'h' else vl)) + ('W' if vesi and not re.search(r'puudu|pole|ei ole|ei sobi|kaasa võt|võta kaasa|lähim|saab osta', vesi) else '') + ('k' if F['campfire_covered'] else '') + ('l' if F['campfire_open'] else '') + ('r' if ring else '') + ('T' if F['maintenance_winter'] or F['maintenance_year_round'] else '') + ('j' if F['accessibility']['parking'] else '') + ('n' if F['smart_game'] else '') + ('L' if F['accessibility']['disabled'] else '') + ('O' if F['overnight'] or liik == 'lokkekoht' and re.search(r'paigaldada\s+(?:kuni\s+)?\d+', telk, re.I) else '')
        L['f'] = f
        for k, v in dict(v=var, w=osa(s, 'water'), p=osa(s, 'parking'), L=osa(s, 'accessibility'), N=osa(s, 'smart_game')).items():
            if q := puhas(v): L[k] = q
        if q := re.search(r'paigaldada\s+(?:kuni\s+)?(\d+)', telk, re.I): L['t'] = int(q[1])
        if liik == 'metsamaja' and (q := re.search(r'piirarv\s+(\d+)', osa(s, 'restrictions')) or re.search(r'(?:mahutab|mahub)\D{0,12}(\d+)', vl)): L['i'] = int(q[1])
        if q := lahimad(P, a, b): L['b'] = q
        read.append([nr, LIIGID.index(liik), a, b, n, KUS.get(str(nr)) or MAAKOND.get((x['regions'] or [''])[0], ''), L])
        if e := E.get(nr):
            z = SE.get(e['id']); T = {'n': re.sub(r'\s+', ' ', re.sub(r'\s*\([^)]*\)\s*$', '', html.unescape(html.unescape(e['title'])))).strip().replace('isitor Center', 'isitor Centre').replace('isitor center', 'isitor centre').replace('forest hut', 'forest cabin')}
            for k, v in dict(v=osa(z, 'amenities'), w=osa(z, 'water'), p=osa(z, 'parking'), L=osa(z, 'accessibility'), N=osa(z, 'smart_game')).items():
                if q := puhas(v): T[k] = q
            en[nr] = T
    tana = datetime.date.today().isoformat(); kirjuta('rmk', read, tana, buss=f'{paev[:4]}-{paev[4:6]}-{paev[6:]}'); kirjuta('rmk_en', [[k, v] for k, v in sorted(en.items())], tana); kirjuta('rmkrajad', rajad, tana)
    kirjuta('pikkmatk', pikad(lae, G, read), tana); keeluaeg(lae, kirjuta, tana)
    import metsalehed; metsalehed.koik(VALJA, kirjuta, I, S, {n: SE[x['id']] for n, x in E.items() if x['id'] in SE}, G, tana); return len(read)


def keeluaeg(lae, kirjuta, tana):
    V = []
    for f in kysi(lae, 'restricted-areas/restrictedAreas.json')['features']:
        p, g = f['properties'], f['geometry']; a, k = int(p['alates'] or 0), int(p['kuni'] or 0)
        if not a or not k: continue
        elupaik = 'püsielupai' in (p['kaitseala'] or ''); T = []; ha = 0
        for pol in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
            for i, r in enumerate(pol):
                s = abs(sum(q[0] * w[1] - w[0] * q[1] for q, w in zip(r, r[1:]))) / 2e4; ha += -s if i else s; q = lihtsam([(c[0], c[1]) for c in r[:-1]] + [(r[0][0], r[0][1])], 14)
                if len(q) > 3: T.append([int(bool(i)), *vahedeks(q[:-1])])
        if not T: continue
        voond = re.sub(r'\s+', ' ', (p['voond_nimi'] or '').split(', ', 1)[-1].replace('skv.', '').strip()); erand = '' if elupaik else puhas(p['piirang_selgitus'], 420).strip('. '); erand = re.sub(r'[\s,;:]+\(?\d{1,2}\)?$', '', erand); erand = erand[:1].upper() + erand[1:]
        V.append(['' if elupaik else re.sub(r'\s+', ' ', p['kaitseala']).strip(), '' if elupaik else voond, a, k, erand + '.' if len(erand) > 6 else '', round(ha, 1), T])
    kirjuta('keeluaeg', sorted(V, key=lambda r: (r[0], r[1], r[2])), tana)


def teated(VALJA, lae, kirjuta):
    """Teated uuenevad iga päev. Lõppenud teated jätab leht ise kõrvale."""
    ET, EN = (kysi(lae, f'notifications?lang={k}')['notifications'] for k in ('et', 'en')); K = json.load(open(os.path.join(VALJA, 'rmk.json'), encoding='utf-8'))['read']; TEED = kysi(lae, 'hiking-routes/parts.json'); LIIK, NIMI = {r[0]: LIIGID[r[1]] for r in K}, sorted(((r[4], r[0]) for r in K if len(r[4]) > 6), key=lambda r: -len(r[0])); V = []
    tekst = lambda s: puhas(re.sub(r'<[^>]+>', '', re.sub(r'</p>|<br\s*/?>|</li>', '\n', s)), 700)
    inglise = {(n['end_date'], *sorted(n['obj_ids'])): tekst(n['content_html']) for n in EN}
    for n in ET:
        t = tekst(n['content_html']); o = [i for i in n['obj_ids'] if i in LIIK] or [i for k, i in NIMI if k.lower() in t.lower()][:1]; vt = t.lower()
        tee = [[q['routeObjId'], q['order']] for q in TEED if q['obj_id'] in n['obj_ids'] and q.get('language', 'et') == 'et']
        if not t or not o and not tee and n['obj_ids']: continue
        if 'torn' in vt and 'rada' not in vt.replace('rajatorn', '').replace('õpperaja', ''): o = [i for i in o if LIIK[i] == 'vaatetorn'] or o      # teade on ainult torni kohta, rada ise on avatud
        if o and all(LIIK[i] == 'kulastuskeskus' for i in o): tase = 3
        elif re.search(r'lõik on suletud|lõik suletud|rajalõik', vt) and 'suletud' in vt: tase = 1
        elif re.search(r'suletud|taristut kasutada', vt): tase = 0
        else: tase = 2
        V.append([n['id'], tase, t, inglise.get((n['end_date'], *sorted(n['obj_ids'])), ''), n['end_date'], o, *([tee] if tee else [])])
    kirjuta('metsateated', sorted(V, key=lambda r: (r[1], r[0])), datetime.date.today().isoformat()); return len(V)
