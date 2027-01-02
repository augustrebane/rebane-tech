"""Teema „Eesti muusika": plaadid, laulud, laulukirjutajad, bändid, stiilid, keeled ja pillid.

Kasutus: python3 -B tooriistad/avaandmed/muusika.py <kaust>
Allikad kaustas:
- ERB_helisalvestis.zip — Eesti rahvusbibliograafia helisalvestised (data.digar.ee, CC BY-SA 3.0). Puudumisel laaditakse alla.
- liikmed.json — MusicBrainzi andmetest (CC0) Eesti esitajad ja bändide liikmed aastatega.
- lisabandid.json — veel Eesti bände, liikmeid ja plaate Discogsist, MusicBrainzist ja Vikipeediast (bandiallikad.py).
- asustus.json — asulate keskkohad (kula/2-asulad.py väljund ay2.json).
- isikud.json — Vikipeedia artiklid nimede kohta, mille kirjutab võti --nimed faili nimed.json.
- muusik.json — eestikeelse Vikipeedia muusikaartiklid {pealkiri: tekst}; kasutatakse nimede ja sünnikohtade jaoks.
Korda kord aastas. Kirjutab failid kaustadesse heliplaadid, laulud, laulukirjutajad, muusikud, muusikastiilid, laulukeel ja pillid.
"""
import collections, json, os, re, sys, unicodedata, urllib.request, zipfile
import xml.etree.ElementTree as ET

JUUR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'eestiavaandmed')
if os.environ.get('PYTHONHASHSEED') != '0':   # võrdsete järjestus on igal käivitusel sama
    os.environ['PYTHONHASHSEED'] = '0'; os.execv(sys.executable, [sys.executable, '-B', *sys.argv])
T = sys.argv[1]; C = collections.Counter; DD = collections.defaultdict
ZIP = f'{T}/ERB_helisalvestis.zip'
if not os.path.exists(ZIP):
    q = urllib.request.Request('https://data.digar.ee/erb/ERB_helisalvestis.zip', headers={'User-Agent': 'avaandmed/1.0'})
    with urllib.request.urlopen(q, timeout=300) as a, open(ZIP, 'wb') as f: f.write(a.read())


def lame(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()).strip()
def kirjuta(tee, d):
    os.makedirs(os.path.dirname(f'{JUUR}/{tee}'), exist_ok=True)
    with open(f'{JUUR}/{tee}', 'w') as f: json.dump(d, f, ensure_ascii=False, separators=(',', ':'))
    return os.path.getsize(f'{JUUR}/{tee}')


# ---------- Kirjete lugemine ----------
def kirjed():
    z = zipfile.ZipFile(ZIP)
    for _, e in ET.iterparse(z.open(z.namelist()[0])):
        if not e.tag.endswith('}record'): continue
        q = {}
        for c in e:
            if c.tag.endswith('}controlfield'): q.setdefault(c.get('tag'), []).append(c.text or '')
            elif c.tag.endswith('}datafield'): q.setdefault(c.get('tag'), []).append([(s.get('code'), s.text or '') for s in c])
        if q: yield q
        e.clear()


def nimed(r):
    """Kirje isikud: lühikuju („T. Mägi") → täisnimi, ning täisnimi → rollid."""
    M, rollid = {}, DD(set)
    for t in ('100', '700'):
        for x in r.get(t, []):
            q = dict(x); a = q.get('a', '').strip(' ,.'); roll = ' '.join(v for c, v in x if c == 'e').strip(' ,.')
            if ',' not in a: M.setdefault(a, a); rollid[a].add(roll); continue
            p, e = [s.strip() for s in a.split(',', 1)]; n = f'{e} {p}'.strip(); rollid[n].add(roll); M.setdefault(n, n); M.setdefault(p, n)
            if e:
                k = f'{e[0]}. {p}'; M[k] = n if M.get(k) in (None, n) else None
                M.setdefault('-'.join(w[0] + '.' for w in e.split()[0].split('-') if w) + ' ' + p, n)
    return M, rollid


def read505(r):
    """Sisukorra väljast lugude read: järjestikuste numbrite järgi tükeldatud."""
    V = []
    for f in r.get('505', []):
        s = re.sub(r'\s+', ' ', ' '.join(v.strip() for _, v in f)); A = []; e = 0
        for m in re.finditer(r"(?<![\w.,'/])(\d{1,3})\.(?=\s)", s):
            n = int(m[1])
            if n == e + 1 or (n == 1 and e > 1): A.append((m.start(), m.end())); e = n
        for i, (_, b) in enumerate(A):
            x = s[b:A[i + 1][0] if i + 1 < len(A) else len(s)].strip(' ;.').strip()
            if x: V.append(x)
    return V


MS, SS = r'(?:muus(?:ika|\.)?)', r'(?:sõn(?:ad|\.)?|tekst|lyrics?|words)'
def isikud(t, M):
    o = []
    for p in re.split(r',| ja | & | and |/', re.sub(r'\[[^\]]*\]|\([^)]*\)', '', t)):
        p = p.strip(' .;:[]')
        if not p or len(p) > 40 or (p[0].islower() and p != 'trad') or not re.search('[a-zäöõü]', p) or re.search(r'\d|\bsaj\b|\bCD\b| - |:', p): continue
        o.append(M.get(p) or p)
    return o


def vastutus(t, M):
    """„A. Oit ; sõn.: H. Karmo ; esit. H. Laks" → heliloojad, sõnade autorid, esitajad."""
    H, S, K = [], [], []
    for p in re.split(r'\s*;\s*', t):
        p = p.strip(' .')
        if not p: continue
        if m := re.match(rf'^(?:{MS}\s*(?:ja|&|,|and)\s*{SS}|{SS}\s*(?:ja|&|,)\s*{MS}|words and music(?: by)?)\s*:?\s*(.*)$', p, re.I): q = isikud(m[1], M); H += q; S += q
        elif re.match(rf'^(?:eestik\.?|eestikeelsed|eesti k\.?|e\.k\.|tlk)', p, re.I): continue
        elif m := re.match(rf'^{SS}\s*:?\s*(.*)$', p, re.I): S += isikud(m[1], M)
        elif m := re.match(rf'^{MS}\s*:?\s*(.*)$', p, re.I): H += isikud(m[1], M)
        elif m := re.match(r'^\[?\s*(?:esit(?:avad|ab)?|solist(?:id)?|laula(?:b|vad))\.?\s*:?\s*(?:ka\s+)?(.*)$', p, re.I): K += isikud(m[1].split(';')[0], M)
        elif p[0] == '[' or re.match(r'^(seadn|arr|seade|orig|remix|ork|lau|jutust|loeb|esiet)', p, re.I): continue
        elif not H and not S: H += isikud(p, M)
    return H, S, K


def kandja(r):
    a = ' '.join(v for x in r.get('300', []) for c, v in x if c == 'a')
    if re.search(r'78 p|šellak', a): return 's'
    if re.search(r'heliplaat|33 (?:1/3 )?p|45 p|vinüül', a): return 'v'
    if re.search(r'kas+ett', a): return 'k'
    if re.search(r'CD\b|laserplaat|DVD|minidisk', a): return 'c'
    if re.search(r'võrgu|helifail|digi|MP3', a): return 'd'
    return 'm'


PUHAS = lambda t: re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', t)).strip(' /:;=.,')
def loe():
    O = []
    for r in kirjed():
        if not any(dict(x).get('a', '').startswith('78') for x in r.get('072', [])): continue
        z = [re.sub(r' \(.*', '', dict(x).get('a', '')) for x in r.get('655', [])]
        if 'heliraamatud' in z: continue
        y = r['008'][0][7:11]; M, ro = nimed(r); F = r['245'][0]
        b = [re.sub(r' \(.*', '', dict(x).get('a', '')).strip(' ,.') for k in ('110', '710') for x in r.get(k, []) if 'esitaja' in ' '.join(v for c, v in x if c == 'e')]
        es = [n for n, q in ro.items() if any('esitaja' in w or w.startswith(('laulja', 'solist')) for w in q)]
        pea = PUHAS(re.split(r' = | : |\[Heli', ' '.join(v for c, v in F if c in 'anp'))[0]) or PUHAS(dict(F).get('a', ''))
        L = []
        for x in read505(r):
            t, _, v = x.partition(' / '); h = vastutus(v, M) if v else ([], [], []); t = PUHAS(re.sub(r'\s*\(\d+[:.\']\d+[\'"]*\)', '', t))
            if t: L.append((t, *h))
        # Salvestamise aasta loeb ainult siis, kui see on täpne: „1925-39“ ja „1920/30-ndatel“ jäävad välja
        aeg518 = ' '.join(dict(x).get('a', '') for x in r.get('518', []))
        d = [] if re.search(r'\d{4}\s*[-–/]\s*\d|ndat|ndail|aastat', aeg518) else sorted({int(a) for a in re.findall(r'\b(19\d\d|20[0-2]\d)\b', aeg518)})
        O.append(dict(y=int(y) if y.isdigit() else None, ke=y[:3] if y[:3].isdigit() else '', t=pea, b=b, e=es, M=M, he={n for n, q in ro.items() if any('helilooja' in w for w in q)}, z=z, v=kandja(r), k=r['008'][0][35:38], l=L,
                      r=[dict(x).get('a', '') for x in r.get('511', [])], d=d, pikk=(dict((r.get('300') or [[]])[0]).get('a', ''))))
    return O


KAHVEL = f'{T}/kirjed.pickle'
import pickle
if os.path.exists(KAHVEL) and '--uuesti' not in sys.argv: O = pickle.load(open(KAHVEL, 'rb'))
else: O = loe(); pickle.dump(O, open(KAHVEL, 'wb'))
print('muusikakirjeid', len(O), 'lugusid', sum(len(o['l']) for o in O))

# ---------- Ühised nimed ----------
LY = DD(C)
for o in O:
    for k, n in o['M'].items():
        if n and k != n and re.match(r'^(\w\.[ -]?)+\s*\S', k): LY[k][n] += 1
LYHI = {k: c.most_common(1)[0][0] for k, c in LY.items() if c.most_common(1)[0][1] >= .8 * sum(c.values())}
LYHI |= {'J. S. Bach': 'Johann Sebastian Bach', 'W. A. Mozart': 'Wolfgang Amadeus Mozart', 'G. F. Händel': 'Georg Friedrich Händel', 'K. A. Hermann': 'Karl August Hermann', 'F. R. Kreutzwald': 'Friedrich Reinhold Kreutzwald', 'J. V. Jannsen': 'Johann Voldemar Jannsen', 'Aavo Valtna': 'Avo Valtna'}
def hyydnimeta(n):
    """„Andres "Anz" Rohtma" → „Andres Rohtma": muidu on sama inimene andmetes kaks korda."""
    n = re.sub(r'^\S+ \[(\S+ [^\])]+)[\])]$', r'\1', n); n = re.sub(r'(?<=\w)[\[(](\w+)[\])]', r'\1', n)
    x = re.sub(r'\s+', ' ', re.sub(r'\s*["“”„«][^"“”„«»]{1,25}(?:["“”»]|$)\s*', ' ', n)).strip(' ]['); return x if ' ' in x else re.sub(r'["“”„«»\]\[]', '', n).strip()
# Sama inimene eri kujul: hüüdnimed ja plaaditrüki vead, mida reeglid ise kokku ei vii
SAMA = {'Lauri Varulven': 'Lauri Õunapuu', 'Varulven': 'Lauri Õunapuu', 'Kuriraivo': 'Raivo Piirsalu', 'Vjatšeslav Korbin': 'Vjatšeslav Kobrin', 'Slavka Kobrin': 'Vjatšeslav Kobrin', 'Mati Naude': 'Mati Nuude', 'Eva Talsi': 'Eeva Talsi', 'Vabarna Jalmar': 'Jalmar Vabarna', 'Tynu Aaare': 'Tõnu Aare', 'Olev Ehala': 'Olav Ehala', 'Harry Kõrvits': 'Harri Kõrvits'}
KIRI = dict(zip('абвгдежзийклмнопрстуфхцчшщъыьэюя', 'a b v g d e ž z i i k l m n o p r s t u f h ts tš š štš _ õ _ e ju ja'.split())) | {'ё': 'jo'}
def ladina(n):
    """Vene tähtedega nimi eesti kirjapildis („Сергей Соловьёв“ → „Sergei Solovjov“), et sama inimene ei oleks kaks korda."""
    if not re.search('[а-яё]', n, re.I): return n
    o = ''
    for i, c in enumerate(n):
        x = KIRI.get(c.lower(), c).replace('_', ''); x = 'j' + x if c.lower() == 'е' and (not i or n[i - 1].lower() in ' -аеёиоуыэюяьъ') else x
        o += x[:1].upper() + x[1:] if c.isupper() else x
    return o
def nimi(n): n = ladina(n); n = hyydnimeta(re.split(r'\s+(?:aka|a\.k\.a\.|ehk|alias)\s+', n)[0]); n = LYHI.get(n, n); return SAMA.get(n, n)
def lugu(t):
    """Loo pealkiri plaadi loendis: paralleelpealkiri teises keeles jääb ära."""
    return re.sub(r'\s+', ' ', re.sub(r'\s+([:;,.])\s', r'\1 ', re.split(r'\s=\s', t)[0])).strip(' ;:=')
MB = json.load(open(f'{T}/liikmed.json')); VIKI = json.load(open(f'{T}/muusik.json'))
EESTI = {re.sub(r' \(.*', '', n) for n, t in VIKI.items() if len(t) > 80} | {a['n'] for i, a in MB['A'].items() if a['ala'] and a['ala'] in ('67',)}


def esitaja(o):
    if o['b']: return ' ja '.join(dict.fromkeys(o['b'][:1] + (o['e'][:0])))
    return ' ja '.join(dict.fromkeys(o['e'])) if 0 < len(o['e']) <= 2 else ''


# ---------- Laulud ----------
LISA = r'(live|remix|re-?mix|instrumentaal|instrumental|karaoke|fonogramm|radio|raadio|versioon|version|demo|edit|mix|seade|bonus|intro|akustiline|acoustic|medley|popurrii|unplugged)'
def laulunimi(t):
    t = re.split(r' = ', t)[0]; t = re.sub(rf'\s*[:(,].*\b{LISA}.*$', '', t, flags=re.I); t = re.sub(r'\s*\([^)]*\)\s*$', '', t); t = re.split(r' : ', t)[0]
    return PUHAS(t).strip('"“”„ ')


YLD = set('intro outro v i ii iii iv vi vii allegro andante adagio presto largo moderato menuett menuetto finale finaal interlude interluud gavott sarabande prelude prelüüd valss polka tango fox foxtrot marss labajalavalss reinlander reinlender introduktsioon epiloog proloog scherzo rondo aaria kadrill bonus skit loits regilaul lorilaul galopp bolero rumba kyrie gloria credo sanctus agnus dei benedictus amen alleluia kontsert sonaat koraal improvisatsioon popurrii'.split()) | {'agnus dei', 'ave maria', 'kyrie eleison', 'bonus track', 'karksi polka'}
pere = lambda n: lame(n).split(' ')[-1] if n else ''
G = DD(list)
for i, o in enumerate(O):
    nahtud = set()
    for t, H, S, K in o['l']:
        n = laulunimi(t); k = lame(n)
        if len(k) < 2 or len(n) > 70 or k in nahtud: continue
        if not H and not S and len(o['he']) == 1: H = list(o['he'])
        nahtud.add(k); G[k].append((i, n, [nimi(h) for h in H], [nimi(s) for s in S], K))
RAHVA = {'trad', 'rahvaviis', 'rahvalaul', 'eesti rahvaviis'}
LAULUD = []
def aasta_(v): o = O[v[0]]; return o['d'][0] if len(o['d']) == 1 and o['y'] and o['d'][0] < o['y'] else o['y']
for k, V in G.items():
    R = DD(list); tund = []
    for v in V:
        hs = {pere(h) for h in v[2]}
        if not hs: tund.append(v); continue
        q = next((c for c in R if c & hs), None)
        if q is None: R[frozenset(hs)].append(v)
        else: R[q].append(v)
    if not R and k in YLD: continue
    # Ainult sõnade autoriga read: sama luuletaja laulu juurde, muidu eraldi laul
    yksi, SR = [], DD(list)
    for v in tund:
        ss = {pere(x) for x in v[3]}; q = next((c for c in R if ss & {pere(x) for w in R[c] for x in w[3]}), None) if ss else None
        if q is not None: R[q].append(v)
        elif ss:
            e = next((c for c in SR if c & ss), None); SR[e if e is not None else frozenset(ss)].append(v)
        else: yksi.append(v)
    for c, W in SR.items(): R[frozenset('s ' + x for x in c)] = W
    # Autorita read: kui peaaegu kõik autoriga read on üks ja sama laul, siis selle juurde
    if yksi and k not in YLD:
        suur = max(R, key=lambda c: len(R[c])) if R else None
        if suur is not None and len(R[suur]) >= .34 * len(yksi) and len(R[suur]) >= .6 * sum(map(len, R.values())): R[suur] += yksi
        elif yksi: R[frozenset()] = yksi
    # Kui üks autor on peaaegu kõigil plaatidel, on ülejäänud kirjed sama laul teise kirjapildiga
    if len(R) > 1 and k not in YLD:
        suur = max(R, key=lambda c: len(R[c]))
        if len(R[suur]) >= 10 and len(R[suur]) >= .75 * sum(map(len, R.values())):
            for c in [c for c in R if c != suur]: R[suur] += R.pop(c)
    for c, W in R.items():
        if not W: continue
        # Üle 20 aasta vanem salvestus, kus seda autorit kirjas ei ole, on teine samanimeline laul
        oma = lambda v: {pere(x) for x in v[2]} & c or {'s ' + pere(x) for x in v[3]} & c; Y = [aasta_(v) for v in W if aasta_(v) and oma(v)]
        if Y: W = [v for v in W if oma(v) or not aasta_(v) or aasta_(v) >= min(Y) - 20]
        pl = {}
        for i, n, H, S, K in W:
            o = O[i]; y = aasta_((i,)); ks = ' ja '.join(dict.fromkeys(K[:2])) or esitaja(o)
            q = pl.setdefault((lame(o['t']), lame(esitaja(o))), [y, ks]); q[0] = min(filter(None, (q[0], y)), default=None)
        def enam(j):
            a = C(n for v in W for n in dict.fromkeys(v[j])); m = max(a.values(), default=0); ko = sum(bool(v[j]) for v in W)
            u = {}
            for n, kk in a.most_common():
                if kk >= .3 * ko or kk == m and (m > 1 or len(a) == 1): u.setdefault((pere(n), n[0]), n)
            L = list(u.values()); L = [n for n in L if ' ' in n or n.lower() in RAHVA or not any(q != n and pere(q) == pere(n) or q.lower() in RAHVA for q in L)]; lyh = lambda n: bool(re.match(r'^(\w\.[ -]?)+', n))
            return [n for n in L if not lyh(n) or not any(pere(q) == pere(n) and not lyh(q) for q in L)][:5]
        nimekujud = C(v[1] for v in W); LAULUD.append([nimekujud.most_common(1)[0][0], enam(2), enam(3), len(pl), sorted(pl.values(), key=lambda q: q[0] or 9999), W])
LAULUD.sort(key=lambda l: -l[3])
print('laule', len(LAULUD), 'autoriga', sum(bool(l[1] or l[2]) for l in LAULUD), 'vähemalt viiel plaadil', sum(l[3] >= 5 for l in LAULUD))
if __name__ == '__main__' and '--vaata' in sys.argv:
    for l in LAULUD[:60]: print(l[3], l[0], '|', ', '.join(l[1]), '|', ', '.join(l[2]), '|', l[4][0], l[4][-1][0])


# ---------- Bändid ja muusikud ----------
PILL = re.compile(r'^(?:\(|[a-zäöõüšžа-яё\d"\'*&+]|Rhodes|Hammond|Moog|Korg|Roland|Wurlitzer|Fender|DJ$|MC$|MIDI|FX|Theremin|TB-|TR-|Yamaha|Ableton|Mellotron|Chapman|EWI)')
POLE = re.compile(r'^(Esita|Lisaks|Külali|Solist|Kaasa|Salvest|Pille|Pillim|Koor|Taust|Veel|Muusik|Osal|Liikm|Laulja|Kujund|Produ|Helir)')
def jupid(s):
    o, t, k = [], '', 0
    for ch in s:
        if ch in '([': k += 1
        elif ch in ')]': k = max(0, k - 1)
        if ch in ',;' and not k: o.append(t.strip()); t = ''
        else: t += ch
    return [x for x in o + [t.strip()] if x]


def koosseisud(o):
    """„Ruja: Urmas Alender, laul; Jaanus Nõgisto, kitarr" → (bänd, [(nimi, [pillid])])."""
    V = []
    for t in o['r']:
        for osa in re.split(r'(?:\.|\)|;|,)?\s*[-–]\s+(?=[A-ZÄÖÕÜŠŽ])|\.\s+(?=[A-ZÄÖÕÜŠŽ0-9][^:,;.]{1,45}:\s)', re.sub(r'\s+', ' ', t)):
            m = re.match(r'^\s*"?([^:]{2,60}?)"?\s*:\s*(.+)$', osa)
            if not m: continue
            n = re.sub(r'^[Aa]nsambel\s+"?|"$', '', m[1].strip()); b = next((x for x in o['b'] if x.lower() == n.lower()), None)
            if not b: continue
            L = []
            for j in jupid(re.split(r'\s\+\s|Lisaks:|Külali|[Ee]sita(?:ja|va)d? ka:', m[2])[0].strip(' .')):
                j = re.sub(r'\[[^\]]*\]', '', j).strip(' .')
                if not j: continue
                if m2 := re.match(r'^(.+?)\s*:\s+(.+)$', j):   # siit algab kogumikplaadi järgmine bänd või plaat
                    if lame(m2[1]) != lame(m2[2]): break
                    j = m2[1]
                if PILL.match(j):
                    if L: L[-1][1].append(re.sub(r'\s*\(.*?\)', '', j).strip())
                    continue
                for p in re.split(r' ja | & ', re.sub(r'\s*\([^)]*\)', '', j).strip(' ."')):
                    if p and len(p) < 45 and not re.search(r'orkest|koor|ansamb|kvart|\d|kitarr|kannel|viiul|sopran|tenor|luuper|protsessor|osaleb|клавиш|süntes|trumm|\bCD\b|palvekell|kellad$', p, re.I): L.append([nimi(o['M'].get(p) or p), []])
            V.append((b, L))
    return V


def pillinimi(p):
    """Ühtlane pillinimi; None, kui see ei ole pill ega laul."""
    p = re.sub(r'^\d+\.\s*|["\']', '', p.lower()).strip()
    for m, n in PILLID:
        if re.search(m, p): return n
    return None


PILLID = [(r'taust|backing', 'taustalaul'), (r'vokaal|laul|hääl|tenor$|sopran$|^alt$|bariton$|metsosopran|^bass \(hääl|räpp|solist|vocal|ümin|joig|jauram', 'laul'),
          (r'kontrabass', 'kontrabass'), (r'kontrafagott|fagott', 'fagott'), (r'bassklarnet|klarnet', 'klarnet'), (r'tromboon', 'tromboon'), (r'saksofon|saxo|sax$', 'saksofon'), (r'bassikitarr|basskitarr|^bass|bassid|elektribass|kitarrbass|fretless', 'basskitarr'),
          (r'hiiu ?kannel|jouhikko|hiiurootsi|talharpa', 'hiiu kannel'), (r'kannel|kandle|kandled', 'kannel'), (r'torupill', 'torupill'), (r'parmupill', 'parmupill'), (r'lõõts|karmoška|karmoška|garmon', 'lõõtspill'), (r'akordion|bajaan|bandoneon|kontsertiin', 'akordion'), (r'suupill|harmoonika|harmonica', 'suupill'),
          (r'viola da gamba|gamba', 'viola da gamba'), (r'altviiul|vioola|viola', 'vioola'), (r'viiul|fiidel', 'viiul'), (r'tšello|cello', 'tšello'), (r'mandol', 'mandoliin'), (r'bandžo|banjo|bandzo|ukulele|buzuki|bouzouki|balalaika|lauto|dobro|steel|hawai', 'muud näppepillid'),
          (r'kitarr|guitar', 'kitarr'), (r'trompet|trumpet|flüügelhorn|kornet', 'trompet'), (r'tuuba|metsasarv|eufoonium|sarv', 'metsasarv ja tuuba'), (r'plokkflööt|plokkflöödid', 'plokkflööt'), (r'flööt|flöödid|pikkoloflööt', 'flööt'), (r'oboe|inglissarv', 'oboe'), (r'vile|viled|pajupill|roopill', 'vilepillid'),
          (r'harf', 'harf'), (r'klavessiin', 'klavessiin'), (r'harmoonium|orel|hammond', 'orel'), (r'klaver(?!i saade)|piano', 'klaver'), (r'klahv|süntes|sünt|rhodes|moog|korg|wurlitzer|mellotron', 'klahvpillid'),
          (r'tromm|trumm|drum|cajon|bodhran', 'trummid'), (r'löök|perkus|tamburiin|rütmi|konga|bongo|djembe|marakas|kellamäng|metallofon|ksülofon|vibrafon|marimba|kellad|plaksud|triangel', 'löökpillid'), (r'elektroonika|programm|sämpl|arvuti|efekt|dj|plaadimäng|skrätš|sequen|live-el', 'elektroonika')]

ALIAS = {'Lenna': 'Lenna Kuurmaa', 'Laura': 'Laura Põldvere', 'Ines': 'Eda-Ines Etti', 'Birgit': 'Birgit Õigemeel', 'Kerli': 'Kerli Kõiv', 'Tanja': 'Tanja Mihhailova', 'Maarja': 'Maarja-Liis Ilus', 'Getter': 'Getter Jaani', 'Genka': 'Genka'}
AL = {i: a for i, a in MB['A'].items()}
# Sama bänd kahe kirjapildiga („Tuberkuloited“ ja „The Tuberkuloited“): jääb sagedasem
BK = DD(C)
for o in O:
    for b in o['b']: BK[re.sub(r'^the ', '', lame(b))][b] += 1
for a in AL.values():
    if a: BK[re.sub(r'^the ', '', lame(a['n']))][a['n']] += 0
MBN = {a['n'] for a in AL.values() if a}   # eelistus: MusicBrainzi kirjapilt, siis „The“-ga nimi, siis sagedasem
BM = {b: max(c, key=lambda x: (x in MBN, x.startswith('The '), c[x], x)) for k, c in BK.items() if k and len(c) > 1 for b in c}; BM = {b: n for b, n in BM.items() if b != n}
for o in O: o['b'] = list(dict.fromkeys(BM.get(b, b) for b in o['b']))
MBB = DD(lambda: DD(list)); MBA = {}
for a, b, s, e in MB['S']:
    A, B = AL.get(a), AL.get(b)
    if not A or not B or re.search(r'orkest|koor$|orchestra|choir|big band|bigbänd|collegium|vox clam', B['n'], re.I): continue
    bn = BM.get(B['n'], B['n']); MBB[bn][nimi(A['n'])].append([int(s) if s else None, int(e) if e else None]); MBA[bn] = [int(B['a']) if B['a'] else None, int(B['l']) if B['l'] else None]
SUUR = re.compile(r'orkest|koor\b|koor$|kollegium|collegium|big ?b[aä]nd|sümfoonia|puhkpill|lapsed|laste|stuudio|ooper|teater|vox clam|kammer|philharm', re.I)
BL = DD(list)
for i, o in enumerate(O):
    for b, L in koosseisud(o):
        if L and not SUUR.search(b): BL[b].append((i, L))
VB = {re.sub(r' \(.*', '', n) for n in VIKI}
plaate = C(b for o in O for b in set(o['b']))
BANDID, ISIK, PP, RI = {}, DD(set), DD(set), DD(set)   # PP: (bänd, inimene, pill) → plaadid; RI: (bänd, inimene) → kirjed
def vahe(a, b):
    """Mitu tähte on vaja muuta, et sõnast a saaks b."""
    r = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        e, r[0] = r[0], i
        for j, y in enumerate(b, 1): e, r[j] = r[j], min(r[j] + 1, r[j - 1] + 1, e + (x != y))
    return r[-1]


YHED = []
def yhenda(b, L2):
    """Bändi sees sama inimene kahe kirjapildiga: sõnad teises järjekorras või kuni kaks tähte erinev, aga mitte kunagi samal plaadil."""
    N = sorted(L2, key=lambda n: (-len(L2[n][1]), -len(L2[n][2]), n))
    for i, a in enumerate(N):
        for n in N[i + 1:]:
            if a not in L2 or n not in L2 or ' ' not in a or ' ' not in n or RI[b, a] & RI[b, n]: continue
            x, y = lame(a), lame(n)
            if not x or not y: continue
            if sorted(x.split()) == sorted(y.split()) or (x.split()[0], x.split()[-1]) == (y.split()[0], y.split()[-1]) or x.replace(' ', '') == y.replace(' ', '') or x[0] == y[0] and len(L2[n][1]) < 3 and not L2[n][2] and vahe(x, y) <= (2 if len(x) > 13 else 1):
                q = L2.pop(n); L2[a][0].update(q[0]); L2[a][1] |= q[1]; L2[a][2] += q[2]; RI[b, a] |= RI[b, n]; YHED.append((b, n, a))
                for k in [k for k in PP if k[0] == b and k[1] == n]: PP[b, a, k[2]] |= PP.pop(k)


for b in sorted(set(BL) | set(MBB)):
    if SUUR.search(b) or b in ALIAS: continue
    V, mb = BL.get(b, []), MBB.get(b, {})
    taisn = {n for _, L in V for n, _ in L if ' ' in n and not re.match(r'^\w\.', n)} | {n for n in mb if ' ' in n}
    def lahenda(n):
        if ' ' in n and not re.match(r'^(\w\.[ -]?)+', n): return n
        if m := re.match(r'^(\w)\.[ -]?(?:\w\.\s*)*(.+)$', n): K = [t for t in taisn if t[0] == m[1] and t.split(' ')[-1] == m[2]]
        else: K = [t for t in taisn if t.split(' ')[0] == n]
        return K[0] if len(K) == 1 else None
    P, L2 = {}, {}
    for i, L in V:
        o = O[i]; y = o['y']
        if not y: continue
        pk = lame(o['t']); q = P.setdefault(pk, [y, o['t'], 0]); q[0] = min(q[0], y)
        for n, I in L:
            n = lahenda(n)
            if not n: continue
            r = L2.setdefault(n, [C(), set(), []]); Q = {p for p in map(pillinimi, I) if p}; r[0].update(Q); r[1].add(pk); RI[b, n].add(i)
            for p in Q: PP[b, n, p].add(pk)
    for n, S in mb.items():
        if ' ' not in n and n not in EESTI: continue
        n = ALIAS.get(n, n) if ' ' not in n else n
        if ' ' not in n: n = lahenda(n) or n
        L2.setdefault(n, [C(), set(), []])[2] += [s for s in S if s[0] or s[1]]
    yhenda(b, L2)
    if len(L2) < 2 or len(L2) > 45 or ' ' not in b and any(n.split(' ')[0] == b for n in L2): continue   # „Lenna“ on laulja, mitte bänd
    BANDID[b] = (P, L2, MBA.get(b, [None, None]))
for i, o in enumerate(O):
    for b in set(o['b']) & set(BANDID):
        y = o['y']
        if y and o['t'] and len(o['b']) + len(o['e']) <= 2: q = BANDID[b][0].setdefault(lame(o['t']), [y, o['t'], 1]); q[0] = min(q[0], y); q[2] = 1
BANDID = {b: v for b, v in BANDID.items() if sum(q[2] for q in v[0].values()) >= 2 or b in VB or (b in MBB and len(v[0]))}
for b, (P, L2, _) in BANDID.items():
    for n in L2: ISIK[n].add(b)
print('bände', len(BANDID), 'inimesi', len(ISIK), 'mitmes bändis', sum(len(v) > 1 for v in ISIK.values()), C(len(v) for v in ISIK.values()).most_common(8))

# ---------- Stiilid ----------
STIILID = [('h', r'hip ?hop|räpp|trap$'), ('j', r'jazz|bluus|blues|swing|dixiel|bossa'), ('l', r'laste|hällilaul|mängulaul'), ('v', r'vaimulik|kirik|gospel|jõulu|kristlik|missa|passioon|psalm|koraal|reekviem'), ('o', r'koorilaul|koorimuusika'),
           ('r', r'rahvalaul|rahvaviis|pärimus|folk|rahvapill|regilaul|rahvatants|runolaul|etno'), ('t', r'rock|metal|punk|grunge|hardcore|rokk|emo$|post-rock'), ('d', r'electronic|elektron|techno|house|ambient|trance|drum|dubstep|downtempo|idm|breakbeat|elektroonil|müra$|eksperiment'),
           ('k', r'sümfoon|ooper|kammer|sonaa|kontserdid|orkestrimuusika|aaria|soololaul|kantaat|kantaadid|prelüüd|süit|avamäng|fuuga|variatsioon|etüüd|fantaasiad|poeem|serenaad|laulutsükl|tšello|klaverimuusika|ballett|romansid'), ('e', r'estraad|rahvalik|valsid|tangod|polka|romanss|šlaager|seltskond|operet|shanson|countr|tantsumuusika|tantsud'),
           ('p', r'pop|disko|disco|funk|soul|r&b|rhythm|rütmi|muusikal|hitid')]
def stiil(o):
    a = C()
    for t in o['z']:
        for i, (k, m) in enumerate(STIILID):
            if re.search(m, t, re.I): a[k] += 1 if k not in 'p' or t != 'populaarmuusika' else .4; break
    return max(a, key=lambda k: (a[k], -[q[0] for q in STIILID].index(k))) if a else ''


# ---------- Failid: muusikud ----------
plaat1 = {}
for o in O:
    for n in o['e']:
        n = nimi(n)
        if o['y'] and o['t'] and not o['b'] and len(o['e']) <= 2 and (n in ISIK or n in EESTI):
            y = o['y']; q = plaat1.setdefault(n, {}).setdefault(lame(o['t']), [y, o['t']]); q[0] = min(q[0], y)
kirjutas = C(n for l in LAULUD for n in set(l[1]) | set(l[2]))
stiilb = DD(C)
for o in O:
    for b in o['b']: stiilb[b][stiil(o)] += 1

# Lisaallikad ainult bändide lehele: teiste lehtede arvud jäävad rahvusbibliograafia järgi
import copy, difflib
YLDNIMI = {'Vanemuine', 'Tallinn', 'Noorus', 'Segakvartett', 'Sekstett', 'Meeskvartett', 'Naiskvartett', 'Kvartett', 'Trio', 'Duo', 'Kvintett', 'Ansambel', 'Meesansambel', 'Naisansambel', 'Estonia', 'Koor', 'Rahvas'}
bvoti = lambda b: re.sub(r'^the ', '', lame(b)) or b.lower()
LISA, HN = (json.load(open(f'{T}/{f}.json')) for f in ('lisabandid', 'hyydnimed')); BANDID3, ISIK3, KEELES = copy.deepcopy(BANDID), DD(set), DD(C); ON = {bvoti(b): b for b in BANDID}
OMAPL = DD(dict)   # bändi enda plaadid rahvusbibliograafias
for o in O:
    for b in set(o['b']):
        KEELES[b][o['k']] += 1
        if o['y'] and o['t'] and len(o['b']) + len(o['e']) <= 2: q = OMAPL[b].setdefault(lame(o['t']), [o['y'], o['t'], 1]); q[0] = min(q[0], o['y'])
ERBN = {bvoti(b): b for b in sorted(OMAPL, key=lambda b: plaate[b])}
def eestikeelne(b): k = KEELES[b]; return k['est'] >= .6 * sum(k.values()) and len(OMAPL[b]) >= 2
for k in sorted(set(LISA) | {k for k, b in ERBN.items() if eestikeelne(b)} | {bvoti(b) for b in MBB}):
    q = LISA.get(k, dict(n=ERBN.get(k), a=None, l=None, m={}, p=[], s='')); vana = ON.get(k); b = vana or q['n'] or next(x for x in MBB if bvoti(x) == k)
    if not vana and (SUUR.search(b) or b in ALIAS or b in YLDNIMI or not re.search(r'[a-zäöõüа-я\d]', b, re.I) or re.search(r'solistid|selts|kool$|festival|konkurs|kogudus|kirik|kultuurihoone|orchest|orkester|оркестр|symphon|sinfoni|kremerata|^Homocord|variouse|esitajad', b, re.I)): continue
    P, L2, a = BANDID3.get(b, ({}, {}, [None, None])); P, L2, a = P, L2, list(a)
    for t, v in (OMAPL.get(ERBN.get(k), {}) if not vana else {}).items(): P.setdefault(t, v)
    for y, t in q['p']:
        pk = lame(t) or t; vp = P.get(pk)
        if vp is None and not any(len(pk) > 5 and (x.startswith(pk) or pk.startswith(x) and len(x) > 5) for x in P): P[pk] = [y, t, 1]
        elif vp and y < vp[0]: vp[0] = y
    LN = {lame(n): n for n in L2}; LP = {(x.split()[0], x.split()[-1]): n for x, n in LN.items() if ' ' in x}
    def leia(n):
        x = re.sub(r'^(dj|mc) ', '', lame(n)); y = lame(HN.get(x, '')); v = LN.get(x) or LN.get('dj ' + x) or LN.get(y) or LP.get((x.split()[0], x.split()[-1]) if ' ' in x else '')
        return v or next((LN[z] for z in LN if z[:2] == x[:2] and len(x) > 8 and difflib.SequenceMatcher(None, z, x).ratio() >= .87 or lame(HN.get(z, '-')) == x), None)
    if not vana:
        for n, A in MBB.get(b, {}).items():
            if ' ' in n or n in EESTI: L2.setdefault(n, [C(), set(), []])[2] += [s for s in A if s[0] or s[1]]; LN[lame(n)] = n
    for n, (pill, ajad) in q['m'].items():
        n = nimi(n); m = leia(n)
        if m is None: L2[m := n] = [C(), set(), []]; LN[lame(n)] = n
        L2[m][0].update({p for p in map(pillinimi, pill) if p})
        if not L2[m][2]: L2[m][2] += [s for s in ajad if s[0] or s[1]]
    a = [a[0] or q['a'], a[1] or q['l']]
    if a[0] and a[1] and a[1] < a[0]: a = [None, None]
    if len(L2) > 45 or ' ' not in b and any(n.split(' ')[0] == b for n in L2): continue
    if len(L2) == 1 and not P or not L2 and not P and not a[0]: continue   # ainult nimi ei ütle midagi
    BANDID3[b] = (P, L2, a)
    if q['s'] and not any(x for x in stiilb[b] if x): stiilb[b][q['s']] += 1
# Katkised nimed allikates: kaks inimest ühes, pill nime sees, külaline või muu, mis ei ole inimene
PARIS = {'HK = Henrik Kotkas': ['Henrik Kotkas'], 'Mihkel Mattisen Juss Tamm': ['Mihkel Mattisen', 'Juss Tamm'], 'Martin Jürman Loit Linnamägi': ['Martin Jürman', 'Loit Linnamägi'], 'Tommyboy & Typicalflow': ['Tommyboy', 'Typicalflow'], 'Tallinn 73': [], 'Duo Ruut ja Eesti Rahvusmeeskoor': []}
parisnimed = lambda n: PARIS.get(n) if n in PARIS else [] if re.match(r'külali|\d+$', n) else [re.sub(r'\s+(?:laul|vokaal|kitarr|bass|trummid)$', '', n)]
for b, (P, L2, _) in BANDID3.items():
    for n in [n for n in L2 if parisnimed(n) != [n]]:
        v = L2.pop(n)
        for m in parisnimed(n): q = L2.setdefault(m, [C(), set(), []]); q[0].update(v[0]); q[1].update(v[1]); q[2] += [s for s in v[2] if s not in q[2]]
    for n in L2: ISIK3[n].add(b)
print('lisaallikatega bände', len(BANDID3), 'liikmeteta', sum(not v[1] for v in BANDID3.values()), 'plaatideta', sum(not v[0] for v in BANDID3.values()), 'inimesi', len(ISIK3))
IN = sorted(set(ISIK3) | {n for n in plaat1 if ' ' in n}, key=lambda n: (-len(ISIK3.get(n, ())) - len(plaat1.get(n, {})), n)); INR = {n: i for i, n in enumerate(IN)}
PN = sorted({n for _, n in PILLID}); BV = []
for b, (P, L2, a) in sorted(BANDID3.items(), key=lambda v: -len(v[1][0])):
    pk = sorted(P, key=lambda k: P[k]); nr = {k: i for i, k in enumerate(pk)}; zz = stiilb[b].copy(); zz.pop('', None)
    BV.append([b, a[0], a[1], [P[k] for k in pk], [[INR[n], [PN.index(p) for p, _ in c.most_common(3)], sorted(nr[k] for k in s), t] for n, (c, s, t) in sorted(L2.items(), key=lambda q: (min([P[k][0] for k in q[1][1]] + [t[0] for t in q[1][2] if t[0]], default=9999), -len(q[1][1])))], max(zz, key=zz.get) if zz else ''])
print('muusikud', kirjuta('muusikud/bandid.json', dict(p=PN, i=[[n, sorted(plaat1.get(n, {}).values()), kirjutas.get(n, 0)] for n in IN], b=BV)), len(BV), len(IN))

if '--nimed' in sys.argv:  # nimed, mille kohta otsida Vikipeedia artiklit (isikud.json)
    json.dump(sorted({n for n, k in kirjutas.items() if k >= 2 and ' ' in n} | set(IN)), open(f'{T}/nimed.json', 'w'), ensure_ascii=False); print('nimesid', len(kirjutas)); sys.exit()

# ---------- Kes on Eesti autor: Vikipeedia artikli sissejuhatus ----------
AMET = [('laulja', r'laulja|solist|ooperisolist|bariton|sopran|tenor|metsosopran'), ('helilooja', r'helilooja'), ('laulukirjutaja', r'laulukirjutaja|laulusõnade autor'), ('dirigent', r'dirigent|koorijuht'), ('kitarrist', r'kitarrist'), ('pianist', r'pianist|klaverimängija|klahvpillimängija'), ('trummar', r'trummar|löökpillimängija'), ('bassist', r'bassist|basskitarrist|kontrabassist'),
        ('viiuldaja', r'viiuldaja|vioolamängija|altviiuldaja'), ('organist', r'organist'), ('räppar', r'räppar'), ('pillimees', r'akordionist|lõõtsamängija|saksofonist|trompetist|flötist|klarnetist|tšellist|pillimees|rahvamuusik|torupillimängija|kandlemängija|trombonist|metsasarvemängija|fagotist|oboist|löökpilli'), ('produtsent', r'produtsent'), ('DJ', r'\bDJ\b|diskor'),
        ('luuletaja', r'luuletaja|poeet'), ('kirjanik', r'kirjanik'), ('tõlkija', r'tõlkija'), ('näitleja', r'näitleja'), ('muusikapedagoog', r'muusikapedagoog|muusikaõpetaja'), ('muusik', r'muusik\b|muusikud')]
IS = {re.sub(r' \(.*', '', n): t for n, t in json.load(open(f'{T}/isikud.json')).items() if t[0] != '#'} if os.path.exists(f'{T}/isikud.json') else {}
IS |= {re.sub(r' \(.*', '', n): t for n, t in VIKI.items() if re.search(r'[Ss]ündi|\*|snd', t[:1500])}


def intro(t):
    t = re.sub(r'<ref[^>]*/>|<ref.*?</ref>|<!--.*?-->|<[^>]+>', '', t, flags=re.S)
    while (u := re.sub(r'\{\{[^{}]*\}\}', '', t)) != t: t = u
    return t


SYND = {}; EESTLANE = {}; ERIALA = {}
VALIS = set('Soome Norra Rootsi Läti Leedu Venemaa Ukraina Valgevene Saksamaa Taani USA Kanada Suurbritannia Inglismaa Austraalia Prantsusmaa Itaalia Gruusia Armeenia Kasahstan Poola Ungari Iirimaa'.split()) | {'Ameerika Ühendriigid'}   # neil on Eestis samanimelisi külasid
for n, t in IS.items():
    u = intro(t); m = re.search(r"\'\'\'.{2,90}?\'\'\'", u, re.S)
    if not m: continue
    x = u[m.start():m.start() + 1400]; y = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', x); q = re.search(r'\)?\s+(?:on|oli|olid)\s+(.{5,220})', y, re.S)
    EESTLANE[n] = bool(q and re.search(r'\beest(?:i|lan|lasest|imaal|lastest)|\bEesti\b', q[1][:160]))
    if q: ERIALA[n] = [k for k, r in AMET if re.search(r, q[1].split('. ')[0], re.I)][:3]
    # sünnikoht: esimene link pärast sünniaastat ja enne surma kriipsu
    w = re.search(r'\d{4}(?:\]\])?(.{0,160})', re.split(r'\s[–—-]\s|†|surnud|\)\s*(?:on|oli)\b', x[x.find('('):], maxsplit=1)[0], re.S)
    k = [a for a, _ in re.findall(r'\[\[([^\]|]*)(\|[^\]]*)?\]\]', w[1]) if not re.match(r'^\d|.*(\d{4}|aasta)$', a)] if w else []
    if not k and (w2 := re.search(r'\|\s*(?:sünnikoht|synnikoht|sünnilinn|sünd)\s*=\s*([^\n]*)', t)): k = [a for a, _ in re.findall(r'\[\[([^\]|]*)(\|[^\]]*)?\]\]', w2[1]) if not re.match(r'^\d|.*(\d{4}|aasta|jaanuar|veebruar|märts|aprill|mai|juuni|juuli|august|september|oktoober|november|detsember)$', a)]
    if k and not VALIS & set(k[:4]): SYND[n] = k
MBE = {a['n'] for a in MB['A'].values() if a['ala'] == '67'}
omamaine = lambda n: EESTLANE[n] if n in EESTLANE else n in MBE
print('isikuid', len(IS), 'eestlasi', sum(EESTLANE.values()), 'sünnikoht', len(SYND))


# ---------- Failid: laulud ----------
def puhtaks(kaust):
    d = f'{JUUR}/{kaust}'; os.makedirs(d, exist_ok=True)
    for f in os.listdir(d): os.remove(f'{d}/{f}')
def voti(t): k = lame(t).replace(' ', '_'); return (k + '_')[:2] if k and k[0].isalpha() else '0'
puhtaks('laulud/l'); F = DD(list); ALG = []; VALE = re.compile(r'^(ajad ja kombed|ajalooline taust|juhis kuulajale|mõju loomingule|teadmiste kontroll|huvitavaid fakte|sissejuhatus|lugu|laul|viis|\d+)$', re.I)
def korda(L): return list(dict.fromkeys('rahvaviis' if n.lower() in RAHVA else n for n in L))
for l in LAULUD:
    l[1], l[2] = korda(l[1]), ['rahvalaul' if n == 'rahvaviis' else n for n in korda(l[2])]
    if VALE.match(l[0]) or not (l[1] or l[2] or l[3] > 1): continue
    F[voti(l[0])].append([l[0], l[1], l[2], [[y, e] for y, e in l[4]]])
for k, L in F.items(): kirjuta(f'laulud/l/{k}.json', L)
LAULUNIMED = {l[0] for L in F.values() for l in L}
A = [l for l in LAULUD if l[3] >= 6 and not VALE.match(l[0]) and (l[1] or l[2])]
EPOP = [l for l in A if l[1] and all(omamaine(n) or n == 'rahvaviis' for n in l[1]) and any(omamaine(n) or n == 'rahvalaul' for n in l[2])]   # viis on Eesti autorilt või rahvaviis
print('laulud', len(F), sum(map(len, F.values())), sum(os.path.getsize(f'{JUUR}/laulud/l/{k}.json') for k in F), kirjuta('laulud/laulud.json', dict(f=sorted(F), n=sum(map(len, F.values())), s=[[l[0], l[1][:1] or l[2][:1], l[3]] for l in A], t=[[l[0], l[1], l[2], l[3], l[4][0]] for l in EPOP[:60]])))

# ---------- Failid: laulukirjutajad ----------
puhtaks('laulukirjutajad/a'); AU = DD(lambda: [C(), C(), {}])
for l in LAULUD:
    if VALE.match(l[0]): continue
    for j, r in ((1, 'v'), (2, 's')):
        for n in l[j]:
            # Kui autori nimi on kirjas alles üle 20 aasta hilisematel albumitel (uued sõnad vanale viisile), loeme ainult neid
            arv, y1, kes = l[3], l[4][0][0], l[4][0][1]; OM = [v for v in l[5] if pere(n) in {pere(x) for x in v[2] + v[3]} and aasta_(v)]
            if OM and y1 and min(map(aasta_, OM)) > y1 + 20: v = min(OM, key=aasta_); arv, y1, kes = len({(lame(O[v[0]]['t']), lame(esitaja(O[v[0]]))) for v in OM}), aasta_(v), ' ja '.join(dict.fromkeys(v[4][:2])) or esitaja(O[v[0]])
            q = AU[n]; q[2].setdefault((l[0], id(l)), [l[0], '', arv, y1, kes])[1] += r
PL = DD(lambda: [DD(set), DD(set)])          # autor → kümnend → plaadid
for i, o in enumerate(O):
    y = o['y'] or (int(o['ke'] + '0') if o['ke'] else None)
    if not y: continue
    for t, H, S_, K in o['l']:
        for j, N in ((0, H), (1, S_)):
            for n in N: PL[nimi(n)][j][y // 10 * 10].add((lame(o['t']), lame(esitaja(o))))
AF = DD(dict); AN = []; D0 = list(range(1900, 2030, 10))
for n, q in AU.items():
    if ' ' not in n or not omamaine(n) or len(q[2]) < 2: continue
    S_ = sorted(q[2].values(), key=lambda s: -s[2]); v, s = ([len(PL[n][j].get(d, ())) for d in D0] for j in (0, 1))
    AF[voti(n)][n] = S_[:120]; AN.append([n, len(S_), sum(v), sum(s), v, s, ERIALA.get(n, [])])
AN.sort(key=lambda a: -max(a[2], a[3]))
for k, L in AF.items(): kirjuta(f'laulukirjutajad/a/{k}.json', L)
print('autorid', len(AN), kirjuta('laulukirjutajad/autorid.json', AN), sum(os.path.getsize(f'{JUUR}/laulukirjutajad/a/{k}.json') for k in AF)); print([(a[0], a[1], a[2], a[3]) for a in AN[:30]])

# ---------- Failid: plaadid, stiilid, keeled ----------
puhtaks('heliplaadid/a'); YF = DD(dict); KOKKU = DD(C); ST, KE = DD(C), DD(C); NA = {}
KEELED = {'est': 'e', 'eng': 'i', 'rus': 'v', 'fin': 's', 'zxx': '0'}
# Lugu, mille kohta ei ole oma lehte, läheb faili nimekirjana [pealkiri]: selle nimi ei ole link
PEA = lambda t: re.sub(r'\s*\([^)]*\)$', '', t).split(': ')[0].strip('"“”„ ')
for o in O:
    y = o['y']
    if not y or not o['t'] or y < 1901: continue
    e = o['b'][0] if len(o['b']) == 1 or o['b'] and not o['e'] and len(o['b']) < 3 else '' if len(o['b']) > 2 or len(o['e']) > 4 else ', '.join(o['b'] + o['e']); e = ', '.join(o['b']) if 0 < len(o['b']) < 3 else e
    z = stiil(o); k = (lame(o['t']), lame(e), o['v']); L = [t if PEA(t) in LAULUNIMED else [t] for t in (lugu(t) for t, *_ in o['l'] if re.search(r'[^\W\d_]', t) and not re.match('[а-я]', t))]; p = YF[y].get(k)
    if p and len(p[4]) >= len(L): continue
    if not p: KOKKU[y][o['v']] += 1; ST[y][z] += 1; KE[y][KEELED.get(o['k'], 'm')] += 1
    YF[y][k] = [lugu(o['t']), e, o['v'], z, L]
    if z: NA.setdefault((y - y % 5, z), []).append((-len(o['b']) - len(o['e']), o['t'], e))
AA = range(min(YF), max(YF) + 1)
# Näidised lavale: iga aasta tuntuimate esitajate plaadid, igalt esitajalt üks
ESN = C(p[1] for d in YF.values() for p in d.values() if p[1] and re.search('[õäöü]', ' '.join([p[0], *(t if isinstance(t, str) else t[0] for t in p[4])]), re.I))
KOIKI = C(p[1] for d in YF.values() for p in d.values() if p[1]); ESN = C({n: k if k * 2 >= KOIKI[n] else k // 9 for n, k in ESN.items()}); ND = {}
for y, d in YF.items(): kirjuta(f'heliplaadid/a/{y}.json', sorted(d.values(), key=lambda p: (not p[4], not p[1], -ESN[p[1]], lame(p[0]))))
for y, d in YF.items():
    L, on = [], set()
    for p in sorted(d.values(), key=lambda p: (not p[1], -(len(p[4]) > 3), -ESN[p[1]] * (2 if re.search('[õäöü]', p[0], re.I) else 1), lame(p[0]))):
        if p[1] not in on and len(p[0]) < 60 and len(L) < 15: L.append(p[:3]); on.add(p[1])
    ND[y] = L
print('näidised', kirjuta('heliplaadid/naidised.json', ND))
print('plaadid', kirjuta('heliplaadid/plaadid.json', dict(a=min(YF), v='svkcdm', n=[[KOKKU[y][v] for v in 'svkcdm'] for y in AA])), sum(os.path.getsize(f'{JUUR}/heliplaadid/a/{y}.json') for y in YF), max(os.path.getsize(f'{JUUR}/heliplaadid/a/{y}.json') for y in YF))
# Iga stiili oma fail lehele muusikastiilid: {n: {aasta: [[pealkiri, esitaja, kandja]]}, e: [[esitaja, albumeid, esimene aasta, viimane aasta, on lehel muusikud]]}
puhtaks('muusikastiilid/a'); SN, SE = DD(dict), DD(lambda: DD(list)); ONLEHT = {lame(b[0]) for b in BV} | {lame(n) for n in IN}
for y, d in YF.items():
    for p in sorted(d.values(), key=lambda p: (not p[1], -ESN[p[1]] * (2 if re.search('[õäöü]', p[0], re.I) else 1), not p[4], lame(p[0]))):
        if not p[3]: continue
        L = SN[p[3]].setdefault(y, [])
        if len(L) < 7 and len(p[0]) < 60 and p[1] not in [q[1] for q in L]: L.append(p[:3])
        if p[1]: SE[p[3]][p[1]].append(y)
for z in SN: kirjuta(f'muusikastiilid/a/{z}.json', dict(n=dict(sorted(SN[z].items())), e=[[e, len(L), min(L), max(L), int(lame(e) in ONLEHT)] for e, L in sorted(SE[z].items(), key=lambda q: (-len(q[1]), lame(q[0]))) if len(L) > 1][:12]))
print('stiilide failid', {z: [e for e in list(json.load(open(f'{JUUR}/muusikastiilid/a/{z}.json'))['e'])[:4]] for z in SN})
VS = [k for k, _ in STIILID]
print('stiilid', kirjuta('muusikastiilid/stiilid.json', dict(a=min(YF), s=VS, n=[[ST[y][z] for z in VS] for y in AA])), 'keeled', kirjuta('laulukeel/keeled.json', dict(a=min(YF), k='eivsm0', n=[[KE[y][k] for k in 'eivsm0'] for y in AA])))
print({d: [(z, sum(ST[y][z] for y in range(d, d + 10))) for z in VS + ['']] for d in (1930, 1960, 1980, 2000, 2020)})

# ---------- Failid: pillid ----------
PB, PM = DD(lambda: DD(set)), DD(C)
for b, V in BL.items():
    if b not in BANDID: continue
    tn = {n for n in BANDID[b][1]}
    for i, L in V:
        o = O[i]; y = o['y']
        if not y: continue
        q = {p for _, I in L for p in {pillinimi(x) for x in I} if p}
        if len(q) < 2: continue
        PB[y // 10 * 10]['*'].add(b)
        for p in q: PB[y // 10 * 10][p].add(b)
for b, (P, L2, _) in BANDID.items():
    for n, (c_, s, t) in L2.items():
        for p, v in c_.items():
            if ' ' in n and v: PM[p][n] += len(PP[b, n, p])
KYM = [d for d in range(1960, 2030, 10)]
print('pillid', kirjuta('pillid/pillid.json', dict(d=KYM, b=[len(PB[d]['*']) for d in KYM], p=[[p, [len(PB[d][p]) for d in KYM], [[n, v] for n, v in sorted(PM[p].items(), key=lambda q: (-q[1], q[0]))[:12] if v], sum(v > 0 for v in PM[p].values())] for p in PN])))
print([(p, [len(PB[d][p]) for d in KYM], PM[p].most_common(3)) for p in PN], [len(PB[d]['*']) for d in KYM])

# ---------- Failid: muusikakant (kus muusikud on sündinud) ----------
AS = DD(list); LN = {'Kohtla-Järve': 'Kohtla-Järve linn'}
for a in json.load(open(f'{T}/asustus.json')):
    for q in a['ANIMI'].split(' / '): AS[q].append(a)
AS['Tallinn'] = [dict(ANIMI='Tallinn', ONIMI='Tallinn', MNIMI='Harju maakond', c=[542400, 6588900])]
def paik(K):
    """Sünnikoha lingid → (nimi, x, y); ainult siis, kui kohta ei saa segi ajada."""
    for j, k in enumerate(K[:3]):
        m = re.match(r'^(.*?)(?: \((.*)\))?$', k); n, lisa = m[1], (m[2] or '') + ' ' + ' '.join(K[j + 1:j + 4])
        n = re.sub(r' (linn|alev|alevik|küla|mõis|vallasisene linn)$', '', n)
        L = [a for q in (n, n + ' linn', n + ' alevik', n + ' küla', n + ' alev') for a in AS.get(q, [])]
        if not L or n in ('Saaremaa', 'Hiiumaa'): continue
        suur = [a for a in L if a['ANIMI'].endswith(('linn', 'alev'))]
        if len(L) == 1: a = L[0]
        elif len(suur) == 1: a = suur[0]
        else:
            V = [a for a in L if any(w and w in lisa for w in (a['ONIMI'].replace(' vald', '').replace(' linn', ''), a['MNIMI'].replace(' maakond', 'maa')))]
            if len(V) != 1: continue
            a = V[0]
        return n, round(a['c'][0]), round(a['c'][1]), a['ONIMI']
    return None
PLN = C(nimi(n) for o in O for n in set(o['e'])); MK = DD(list); puudu = []
MUUS = {n for n in IS if n in {re.sub(r' \(.*', '', v) for v in VIKI}}
for n, K in SYND.items():
    if n not in MUUS or not set(ERIALA.get(n, [])) - {'näitleja', 'kirjanik', 'tõlkija', 'luuletaja'} or re.search(r'\bpoliitik|Riigikogu (?:\w+ )?liige', intro(IS[n])[:900]) or EESTLANE.get(n) is False and PLN[n] < 2: continue
    q = paik(K)
    if q: MK[q].append([n, ERIALA[n], PLN[n] + kirjutas.get(n, 0) // 3])
    else: puudu.append((n, K[:2]))
EAM = [k for k, _ in AMET]; BANDIS, AUTOR = set(IN), {a[0] for a in AN}
print('muusikakant', kirjuta('muusikakant/kohad.json', dict(a=EAM, k=sorted([[q[0], q[1], q[2], [[n, [EAM.index(a) for a in A_], 1 if n in BANDIS else 2 if n in AUTOR else 0] for n, A_, _ in sorted(L, key=lambda l: -l[2])]] for q, L in MK.items()], key=lambda r: -len(r[3])))), len(MK), sum(map(len, MK.values())), len(puudu), puudu[:25])
if '--vaata' in sys.argv:
    for b in ('Ruja', 'Terminaator', 'Smilers', 'Metsatöll', 'Ewert and The Two Dragons', 'Vanilla Ninja', 'Laine'):
        P, L2, a = BANDID.get(b, ({}, {}, None)); print(b, a, len(P), [(n, c.most_common(2), len(s), t) for n, (c, s, t) in L2.items()][:9])
    print([(n, len(v)) for n, v in sorted(ISIK.items(), key=lambda x: -len(x[1]))[:40]])
