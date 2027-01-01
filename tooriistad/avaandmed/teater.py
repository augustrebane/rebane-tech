"""Teatrietendused ja vabad kohad lehele „Teater“. uuenda.py kutsub kord tunnis funktsiooni `teater`.
Allikas: Piletimaailma avalik infovoog (Eesti avaandmete portaal, väljaandja SA Eesti Draamateater), mis on mõeldud teistel lehtedel näitamiseks.
Fail teater.json: kohad = [[nimi, linn, x, y, aadress]], read = [[algus Eesti aja järgi, lavastus, ingliskeelne nimi või '', teater, koha number, saal, vabu kohti, märkus]]; aeg = millal küsisime (Unixi aeg).
Lavastuste kirjeldusi, pilte ja ostulinke me ei salvesta."""
import collections, datetime, json, os, re, urllib.parse
from zoneinfo import ZoneInfo

VOOG = 'https://www.piletimaailm.com/performances/feed.json'
LIIGID = {'Teater', 'Tants'}
# Kohad, mille aadressi infovoos ei ole
AADRESS = {'Laulupeomuuseum': 'Jaama tn 14, Tartu linn', 'Mere Kultuurikeskus': 'Mere pst 5, Tallinn', 'Kohila Gümnaasium': 'Kooli tn 1, Kohila alev', 'Tõstamaa mõis': 'Kalli mnt 13, Tõstamaa alevik', 'Eesti Draamateater': 'Pärnu mnt 5, Tallinn'}
LINN = {'Viimsi Artium': 'Viimsi'}
NIMI = {'Theatrumi saal': 'Theatrum', 'Rahvusteater Vanemuine': 'Vanemuine', 'Vaba Lava Narva Teatrikeskus': 'Vaba Lava Narvas', 'Paide Muusika- ja Teatrimaja': 'Paide teatrimaja', 'Rakvere Teatrimaja': 'Rakvere Teater', 'Kumu Auditoorium': 'Kumu auditoorium'}
TEATER = {'Teater Endla': 'Endla', 'Ugala teater': 'Ugala', 'UUS TEATER': 'Uus Teater'}
MARKUS = [('Reserveeritud', r'reserveeritud(?:\s+etendus)?'), ('Kontrolletendus', r'kontrolletendus'), ('Esietendus', r'esietendus'), ('Lisaetendus', r'lisaetendus'), ('Viimased etendused', r'viimas(?:ed|eid|t)\s+(?:etendus|kord[ia]?)\w*'), ('Uuslavastus', r'uuslavastus')]
OIGE = {'Luukere juhani juhtumised': 'Luukere Juhani juhtumised'}
SUUR, VAIKE = 'A-ZÕÄÖÜŠŽ', 'a-zõäöüšž'


def lause(s):
    """„KOLM ÕDE“ → „Kolm õde“: suur täht ainult algul ja pärast lause lõppu või koolonit."""
    return re.sub(rf'(^|[.!?…:]\s+)([{VAIKE}])', lambda m: m[1] + m[2].upper(), s.lower())


def lavastus(nimi, teater='', jutt=''):
    """Lavastuse nimi ilma autori, teatri, teise keele ja hüüdlauseta. Annab (nimi, märkus). `jutt`: kirjeldus, kust näeme, millised sõnad käivad suure tähega."""
    s, markus = re.sub(r'\s+', ' ', re.sub(r'<[^>]*>', ' ', nimi)).strip(), ''
    for m, r in MARKUS:
        if re.search(r, s, re.I):
            markus = markus or m
            s = re.sub(rf'[\s/(–-]*\b{r}\b\s*[!)]*', ' ', s, flags=re.I).strip()
    s = re.sub(r'[\u0400-\u04ff][\u0400-\u04ff\s,.:!?«»"–-]*', ' ', s)
    s = re.sub(r"''|[“”„«»]", '"', s).replace('...', '…')
    eesliide = rf'[{SUUR}\d][{SUUR}\d.…:,!?&\'-]*'
    s = re.sub(r'^FOORUMETENDUS:\s*', '', s)
    m = re.match(rf'^({eesliide}(?:\s+{eesliide})*)(?=\s|$)', s)
    if m and len(re.findall(rf'[{SUUR}]', m[1].split(' ')[0].split(':')[0])) >= 3 or m and len(re.findall(rf'[{SUUR}]{{3,}}', m[1])) >= 2:
        s = re.sub(rf'\s+[{SUUR}]\.?$', '', m[1]) if m[1] != s else m[1]
        s = lause(s)
    elif re.search(r'"([^"]{2,})"', s):
        s = re.search(r'"([^"]{2,})"', s)[1]
        s = lause(s) if s.upper() == s else s
    else:
        s = re.sub(r'\s+(?:lavastaja|režissöör|autor)\b.*$', '', s, flags=re.I)
        s = re.sub(rf'\s+[{SUUR}][{VAIKE}]+(?:\s+x\s+[{SUUR}][{VAIKE}]+)+.*$', '', s)
        s = re.sub(r'\s+RT matinee$', '', s)
        for t in (teater, 'Teater ' + teater):
            if t and len(s) > len(t) + 2 and s.endswith(' ' + t):
                s = s[:-len(t)].strip()
    s = s.strip(' "-–/,;:').strip()
    q = re.search(re.escape(s), re.sub(r'\s+', ' ', jutt), re.I) if len(s) > 3 and nimi.upper().startswith(s.upper()) and not nimi.startswith(s) else None
    return OIGE.get(s) or (q[0] if q and q[0][0].isupper() and q[0] != q[0].upper() else s), markus


def puhas(s):
    return re.sub(r'\s+', ' ', s or '').strip(' .,')


def teatrinimi(s):
    s = re.sub(r'^(?:MTÜ|OÜ|SA|AS)\s+|\s+(?:MTÜ|OÜ|SA|AS)$', '', puhas(s))
    return TEATER.get(s, s)


def kohanimi(s, linn):
    """„Tallinn, Salme Kultuurikeskus“ ja „Laulupeomuuseum, Jaama 14, Tartu“ → ainult maja nimi."""
    L = [o for o in puhas(s).split(', ') if not re.search(r'\d+\w?$', o) or o.startswith('Sakala')] or [puhas(s)]
    L = [o for o in L if o not in ('Tallinn', 'Tartu', linn)] or L
    return NIMI.get(L[0], L[0])


def saal(s):
    """Saali nimi, kui see midagi ütleb: „suur saal“ jah, „Nummerdatud saal“ ja „Saal“ ei."""
    s = re.sub(r'\s*(?:kohtadega|\d+ kohta|sissepääs\b.*|[BA] sissepääs.*)\s*', ' ', puhas(s).split('/')[0]).strip()
    s = re.sub(r',? Vanemuise 45a$|^Vaba Lava |, A-saal$', '', s)
    if re.search(r'nummerdatud|^saal$|^teatrisaal$|^auditoorium$|blackbox e\.|^kohtadega|\d', s, re.I):
        return ''
    s = re.sub(r'^Rakvere Teatr?i?(?:er)? (suur|väike) maja$', r'\1 maja', s)
    return s[:1].lower() + s[1:] if s.upper() != s else s.capitalize()


def otsi_koht(lae, aadress):
    """Aadressi järgi [linn, x, y] Maa- ja Ruumiameti aadressiotsingust."""
    try:
        b = lae('https://inaadress.maaamet.ee/inaadress/gazetteer?' + urllib.parse.urlencode(dict(address=aadress, results=1)), 'teater-' + re.sub(r'\W+', '_', aadress)[:100], 30)
        a = json.loads(b)['addresses'][0]
        linn = a.get('asustusyksus') or ''; linn = re.sub(r' (?:linn|alev|alevik|küla)$', '', a['omavalitsus'] if not linn or 'linnaosa' in linn else linn)
        return [linn, round(float(a['viitepunkt_x'])), round(float(a['viitepunkt_y']))]
    except Exception:
        return None


def aadressid(x, maja):
    """Kõik viisid, kuidas aadressi küsida, täpsem ees."""
    a, linn = puhas(x.get('location_address_address')), puhas(x.get('location_address_city'))
    a = re.sub(r'\b\d{5}\b', '', a).replace('pst.', 'pst ').replace('tn.', 'tn ')
    a = re.sub(r'(\d+\w?)-\d+\b', r'\1', a)
    osad = [puhas(o) for o in a.split(',') if puhas(o)]
    if maja in AADRESS:
        yield AADRESS[maja]
    if osad:
        yield ', '.join(osad + ([linn] if linn and linn not in a and 'maa' not in linn else []))
        for o in osad[1:] + [linn]:
            if o and 'maa' not in o.lower():
                yield f'{osad[0]}, {o}'


def teater(VALJA, lae, nyyd=None):
    Z = ZoneInfo('Europe/Tallinn'); nyyd = nyyd or datetime.datetime.now(Z)
    V = json.loads(lae(VOOG, 'piletimaailm.json', 90, 2)); V = V if isinstance(V, list) else next(v for v in V.values() if isinstance(v, list))
    if len(V) < 5:
        raise RuntimeError(f'infovoos on ainult {len(V)} rida')
    tee = os.path.join(VALJA, 'teater.json')
    try:
        vana = json.load(open(tee, encoding='utf-8'))
    except (OSError, ValueError):
        vana = dict(kohad=[], read=[])
    teada, KOHAD, read, leidmata = {k[0]: k for k in vana['kohad'] if k[2]}, {}, [], set()
    for x in V:
        if x.get('category') not in LIIGID or x.get('state') not in (None, 'on_sale', 'sold_out'):
            continue
        t = datetime.datetime.strptime(x['date'], '%Y/%m/%d %H:%M:%S %z').astimezone(Z)
        if t < nyyd - datetime.timedelta(hours=1):
            continue
        maja = kohanimi(x['location_venue_name'], puhas(x.get('location_address_city')))
        if maja not in KOHAD:
            k = teada.get(maja)
            if not k:
                for a in aadressid(x, maja):
                    q = otsi_koht(lae, a)
                    if q:
                        k = [maja, LINN.get(maja, q[0]), *q[1:], a]; break
            if k:
                KOHAD[maja] = k
            else:
                leidmata.add(maja); continue
        korraldaja = teatrinimi(x['organizer_name']); nimi, markus = lavastus(x['name'], korraldaja, x.get('full_description_plain') or '')
        en = x.get('name_en') or ''; en = '' if en.strip() == x['name'].strip() else lavastus(en, korraldaja)[0]
        read.append([t.strftime('%Y-%m-%dT%H:%M'), nimi, '' if en == nimi else en, korraldaja, maja, saal(x.get('location_venue_hall_name')), max(0, int(x.get('free_seat_count') or 0)), markus])
    tulekul = [r for r in vana['read'] if r[0] > nyyd.strftime('%Y-%m-%dT%H:%M')]
    if len(read) < len(tulekul) * .5:
        raise RuntimeError(f'etendusi {len(read)}, enne {len(tulekul)}; vana fail jääb')
    N = sorted({r[4] for r in read}); nr = {n: i for i, n in enumerate(N)}; read.sort(key=lambda r: (r[0], r[3], r[1]))
    for r in read:
        r[4] = nr[r[4]]
    f = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
    pea = f(dict(seis=nyyd.date().isoformat(), kuni=nyyd.strftime('%Y-%m-%dT%H:%M'), aeg=int(nyyd.timestamp()), kohad=[KOHAD[n] for n in N]))[:-1]
    s = re.sub(r'<(?=[A-Za-z/!?])', '‹', pea + ',"read":[\n' + ',\n'.join(map(f, read)) + '\n]}\n')
    open(tee, 'w', encoding='utf-8').write(s)
    print(f'teater: {len(read)} etendust {len(N)} majas, {sum(r[6] > 0 for r in read)} vabade kohtadega, {len(s.encode()) // 1024} KB' + (f'; koht leidmata: {", ".join(sorted(leidmata))}' if leidmata else ''))
