"""Eesti bändide lisaallikad lehele „Bändid ja muusikud": Discogs (CC0), MusicBrainz (CC0) ja eestikeelne Vikipeedia (CC BY-SA 4.0).

Kasutus (korra aastas, kõik failid lähevad kausta <kaust>, kus on ka muusika.py allikad):
  python3 bandiallikad.py <kaust> viki
  python3 bandiallikad.py <kaust> esitajad          # <kaust>/artists.xml.gz aadressilt data.discogs.com
  curl … releases.xml.gz | gzip -dc | python3 bandiallikad.py <kaust> plaadid
  curl … json-dumps/<kuupäev>/release-group.tar.xz | xz -dc | grep -aFf <(cut -f2 mb/release_group) | python3 bandiallikad.py <kaust> mbaastad   # vajab <kaust>/mb/release_group
  python3 bandiallikad.py <kaust> kokku             # kirjutab <kaust>/lisabandid.json, mida loeb muusika.py
"""
import array, collections, html, json, re, subprocess, sys, unicodedata

T, TEGU = sys.argv[1], sys.argv[2]; DD = collections.defaultdict
def lame(s): return re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFKD', s.lower()).encode('ascii', 'ignore').decode()).strip()
def voti(s): return re.sub(r'^the ', '', lame(s)) or s.lower()
def loe(f): return json.load(open(f'{T}/{f}'))
def salvesta(f, d): json.dump(d, open(f'{T}/{f}', 'w'), ensure_ascii=False)
def numbrita(s): return re.sub(r'\*+$', '', re.sub(r' \(\d+\)$', '', s)).strip()
EESTIVIKI = r'\[\[Kategooria:[^\]]*Eesti[^\]]*(ansambl|bänd|duo|kollektiiv)'


def viki():
    """Koosseisud ja aastad Vikipeedia artiklite infokastist ja koosseisu loenditest."""
    W = loe('muusik.json'); E = {html.unescape(t): html.unescape(x) for t, x in W.items() if re.search(EESTIVIKI, x) and not re.search(r'loend|koor$|orkest', t)}
    def puhas(s):
        s = re.sub(r'<ref[^>/]*/>|<ref.*?</ref>|<!--.*?-->', '', s, flags=re.S); s = re.sub(r'\{\{[^{}]*\}\}', '', s); s = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', s)
        return re.sub(r"'{2,}|<[^>]+>", ' ', s).strip()
    NIMI = re.compile(r"^((?:[A-ZÕÄÖÜŠŽ][\wõäöüšžÕÄÖÜŠŽé'’.-]*\s+){1,3}[A-ZÕÄÖÜŠŽ][\wõäöüšžé'’-]+)")
    PILL = r'laul|vokaal|kitarr|bass|trumm|löök|klahv|klaver|süntes|viiul|akordion|lõõts|flööt|saks|tromp|tšello|kannel|perkus|solist|orel|torupill|parmupill|plokk|klarnet|tromboon|mandoliin|bandžo|ukulele|biit|DJ|räpp|arvuti|elektroon'
    PNIMI = r'(?:Basskitarr|Kitarr|Bass|Vokaal|Trummid|Laul|Klahvpillid|Klahvid|Klahv)\d?'
    EILIIGE = re.compile(r'helitehnik|helirežis|mänedž|manager|tantsija|insener|produtseer', re.I)   # meeskond, mitte pillimehed
    def rida(s):
        if re.search(r'külali|ainult kontser', s, re.I): return None
        s = puhas(re.sub(r'^[*#:\s]+', '', s)); s = re.sub(r'^' + PNIMI + r'\s*[:–-]?\s+(?=[A-ZÕÄÖÜŠŽ])', '', re.sub(r'\s+["„“”][^"„“”]{1,20}["“”]\s+', ' ', s)); m = NIMI.match(s)
        if not m or EILIIGE.search(s) and not re.search(PILL, s, re.I): return None
        r = s[len(m[0]):]; y = re.search(r'(?<!\d)((?:19|20)\d\d)\s*[–—-]\s*((?:19|20)\d\d)?(?!\d)', r); a = re.search(r'alates\s+(?:\w+\s+)?((?:19|20)\d\d)', r); k = re.search(r'kuni\s+(?:\w+\s+)?((?:19|20)\d\d)', r)
        t = (y[1], y[2]) if y else (a[1] if a else None, k[1] if k else None)
        P = [p.strip(' .') for p in re.split(r'[,;/]|\bja\b', re.sub(r'\([^)]*\)', '', re.sub(r'^\s*(?:["„“][^"„“”]*["“”]|\([^)]*\))?\s*[–—:,-]?\s*', '', r))) if re.search(PILL, p, re.I) and len(p) < 30]
        return [re.sub('-(?:' + PNIMI + ')?$', '', m[1].strip()), P[:4], [int(v) if v else None for v in t]]
    R = {}
    for t, x in E.items():
        L = []
        for osa in re.finditer(r'^(=+)\s*([^=\n]*(?:koosseis|liikmed)[^=\n]*?)\s*=+\s*\n(.*?)(?=^=+[^=\n]|\[\[Kategooria|\Z)', x, re.M | re.S | re.I):
            tarn, lisa = re.search(r"^\W*ainult kontser|^\W*mängis ainult kontser", osa[3], re.M | re.I), re.compile(r'tehnili|tuuri|^\W*asendus', re.I); vahele = lisa.search(osa[2])   # tärniga nimi: mängis ainult kontserdil
            for s in osa[3].split('\n'):
                if s.strip() and not s.startswith(('*', '#')): vahele = lisa.search(osa[2]) or lisa.search(s) and len(s) < 60
                elif s.startswith(('*', '#')) and not vahele and not (tarn and re.search(r'\]\]\s*\*|\w\*(?:\s|$)', s)) and (q := rida(s)): L.append(q)
        for v in ('koosseis', 'endised_liikmed'):
            if m := re.search(r'^\s*\|\s*' + v + r'\s*=(.*?)(?=^\s*\||^\}\})', x, re.M | re.S | re.I): L += [q for s in re.split(r'<br\s*/?>|\n|(?<=\]\]),|•', m[1]) if (q := rida(s))]
        D = {}
        for n, P, a in L:
            q = D.setdefault(n, [[], []]); q[0] += [p for p in P if p not in q[0]]
            if any(a) and a not in q[1]: q[1].append(a)
        te = re.search(r'^\s*\|\s*tegev\s*=\s*(.*)$', x, re.M); te = re.findall(r'(?:19|20)\d\d', puhas(te[1])) if te else []; J = puhas(x[:3000]); a = b = None
        if te: a, b = int(te[0]), int(te[1]) if len(te) > 1 else None
        elif m := re.search(r'tegutse(?:s|nud)\D{0,40}((?:19|20)\d\d)[\s.]*[–—-][\s]*((?:19|20)\d\d)', J): a, b = int(m[1]), int(m[2])
        elif m := re.search(r'(?:loodi|asutati|moodustati)\D{0,24}((?:19|20)\d\d)', J): a = int(m[1])
        R[re.sub(r' \((?:[^)]*ansambel|bänd|duo)[^)]*\)$', '', t)] = dict(m=D, a=a, l=b, k=re.findall(r'\[\[Kategooria:([^\]|]+)', x))
    salvesta('viki.json', R); print('artikleid', len(R), 'koosseisuga', sum(len(v['m']) > 1 for v in R.values()))


EESTIST = re.compile(r'\bEstonian?\b|\bEesti\b|\bTallinn\b|\bTartu\b')
def esitajad():
    """Discogsi esitajad, kelle tutvustus räägib Eestist või kelle nimi klapib mõne meile teada Eesti esitajaga."""
    V = {voti(re.sub(r' \(.*', '', n)) for n, t in loe('muusik.json').items() if re.search(EESTIVIKI, t)} | {voti(a['n']) for a in loe('liikmed.json')['A'].values() if a['t'] == '2'} | {voti(b) for b in loe('erbbandid.json')}
    p = subprocess.Popen(['gzip', '-dc', f'{T}/artists.xml.gz'], stdout=subprocess.PIPE); buf, R = b'', []
    while x := p.stdout.read(1 << 24):
        L = (buf + x).split(b'</artist>'); buf = L.pop()
        for q in L:
            i = q.find(b'<name>'); n = html.unescape(q[i + 6:q.find(b'</name>', i)].decode('utf8', 'replace')); eesti = b'Estonia' in q
            if i < 0 or not eesti and voti(numbrita(n)) not in V: continue
            t = q.decode('utf8', 'replace'); m = re.search(r'<members>(.*?)</members>', t, re.S); s = re.search(r'<profile>(.*?)</profile>', t, re.S)
            R.append([int(re.search(r'<id>(\d+)</id>', t)[1]), n, 0, [(int(u), html.unescape(v)) for u, v in re.findall(r'<name id="(\d+)">([^<]*)<', m[1])] if m else [], html.unescape(s[1])[:600] if s else '', int(eesti)])
    salvesta('esitajad.json', R); print('esitajaid', len(R))


def plaadid():
    """Discogsi plaadid voost: Eestis välja antud plaadid ja mitu plaati igal esitajal üldse on."""
    N = 30_000_000; tot, est = (array.array('I', bytes(4 * N)) for _ in range(2)); F = open(f'{T}/eestiplaadid.jsonl', 'w'); buf = b''; kuju = re.compile(rb'<id>(\d+)</id><name>([^<]*)</name>'); u = lambda s: html.unescape(s.decode('utf8', 'replace'))
    while x := sys.stdin.buffer.read(1 << 24):
        L = (buf + x).split(b'</release>'); buf = L.pop()
        for q in L:
            a = q.find(b'<artists>'); A = kuju.findall(q, a, q.find(b'</artists>', a)) if a >= 0 else []; E = b'<country>Estonia</country>' in q
            for i, _ in A:
                if int(i) < N: tot[int(i)] += 1; est[int(i)] += E
            if E or b'Estonia' in q and b'<country>USSR' in q:
                t, y = re.search(rb'<title>([^<]*)</title>', q), re.search(rb'<released>(\d{4})', q)
                F.write(json.dumps([[(int(i), u(v)) for i, v in A], u(t[1]) if t else '', int(y[1]) if y else None, [u(g) for g in re.findall(rb'<genre>([^<]*)</genre>', q)], [u(g) for g in re.findall(rb'<style>([^<]*)</style>', q)], 'E' if E else 'N', [u(g) for g in re.findall(rb'<format name="([^"]*)"', q)], b'Compilation' in q], ensure_ascii=False) + '\n')
    F.close(); salvesta('eestiarvud.json', {i: [est[i], tot[i]] for i in range(N) if est[i]})


def mbaastad():
    """Eesti esitajate plaatide esimene ilmumisaasta MusicBrainzi plaadirühmade voost."""
    R = {r.split('\t', 2)[1].encode() for r in open(f'{T}/mb/release_group', encoding='utf8')}; kuju = re.compile(rb'"id":"([0-9a-f-]{36})"')
    with open(f'{T}/mbaastad.tsv', 'w') as o:
        for r in sys.stdin.buffer:
            if R.isdisjoint(kuju.findall(r)) or b'{' not in r: continue
            try: q = json.loads(r[r.index(b'{'):])
            except ValueError: continue
            if q['id'].encode() in R and re.match(r'\d{4}', q.get('first-release-date') or ''): o.write(f"{q['id']}\t{q['first-release-date'][:4]}\n")


STIIL = {'Hip Hop': 'h', 'Jazz': 'j', 'Blues': 'j', "Children's": 'l', 'Folk, World, & Country': 'r', 'Rock': 't', 'Electronic': 'd', 'Classical': 'k', 'Pop': 'p', 'Funk / Soul': 'p', 'Reggae': 'p', 'Latin': 'p'}
def kokku():
    """Kõik allikad ühte faili: {võti: {n: nimi, a, l, m: {inimene: [[pillid], [[algus, lõpp]]]}, p: [[aasta, pealkiri]], s: stiil, kust}}."""
    R = {}; uus = lambda n: R.setdefault(voti(n), dict(n=n, a=None, l=None, m={}, p=[], s={}, kust=''))
    M = loe('liikmed.json')['A']; EE = set(open(f'{T}/mb/eesti_id').read().split()); BI = {i: a for i, a in M.items() if a['t'] == '2' and i in EE}
    SUUR = re.compile(r'orkest|koor\b|koor$|kollegium|collegium|big ?b[aä]nd|sümfoonia|symphon|orchestra|choir|puhkpill|ooper|teater|philharm|kammerkoor|Various', re.I)
    for a in BI.values():
        if SUUR.search(a['n']): continue
        q = uus(a['n']); q['kust'] += 'm'; q['a'] = int(a['a']) if a['a'] else q['a']; q['l'] = int(a['l']) if a['l'] else q['l']
    # MusicBrainzi plaadid
    Y = {}
    for r in open(f'{T}/mbaastad.tsv', encoding='utf8'):
        i, y = r.rstrip('\n').split('\t'); Y[i] = int(y)
    KR = {}; P = [r.rstrip('\n').split('\t') for r in open(f'{T}/mb/release_group', encoding='utf8')]; vaja = {q[3] for q in P}
    for r in open(f'{T}/mb/artist_credit_name', encoding='utf8'):
        q = r.split('\t', 3)
        if q[0] in vaja: KR.setdefault(q[0], []).append(q[2])
    for q in P:
        A = KR.get(q[3], [])
        if q[1] in Y and len(A) <= 2:
            for i in A:
                if i in BI and not SUUR.search(BI[i]['n']): uus(BI[i]['n'])['p'].append([Y[q[1]], q[2]])
    # Vikipeedia
    for n, v in loe('viki.json').items():
        if SUUR.search(n): continue
        q = uus(n); q['kust'] += 'v'; q['a'], q['l'] = (q['a'], q['l']) if q['a'] else (v['a'], v['l'])
        for i, (pill, ajad) in v['m'].items(): o = q['m'].setdefault(i, [[], []]); o[0] += pill; o[1] += ajad
        k = ' '.join(v['k']).lower(); s = 't' if re.search(r'rock|punk|metal', k) else 'h' if 'hiphop' in k else 'r' if 'rahvamuusika' in k else 'k' if 'vanamuusika' in k else ''
        if s: q['s'][s] = q['s'].get(s, 0) + 1
    # Discogs: Eesti esitaja on see, kelle tutvustus algab Eestiga, või meile teada nimi, kellel on vähemalt 40% plaate välja antud Eestis
    AR = {int(i): v for i, v in loe('eestiarvud.json').items()}; EP = DD(list)
    for r in map(json.loads, open(f'{T}/eestiplaadid.jsonl')):
        for i, _ in r[0]:
            if i != 194 and len(r[0]) <= 2: EP[i].append(r)
    DI = collections.Counter(); INIMESED = {lame(a['n']) for a in M.values() if a['t'] == '1'} | {lame(re.sub(r' \(.*', '', t)) for t, x in loe('muusik.json').items() if re.search(r'[Ss]ündi|snd', x[:1500])}
    for i, n, _, L, tekst, eesti in loe('esitajad.json'):
        n = numbrita(n); e, t = AR.get(i, [0, 0]); algus = bool(EESTIST.search(tekst[:140])) and not re.search(r'\b(Swedish|Finnish|Latvian|Russian|German|Japanese|American|British|Lithuanian|Norwegian|Danish)\b', tekst[:60]); ryhm = len(L) > 1 or bool(re.search(r'\b(band|group|duo|trio|ensemble|quartet|quintet|ansambel|act|collective|project)\b', tekst[:200], re.I)) or voti(n) in R
        if SUUR.search(n) or not ryhm: continue
        sama = voti(n) in R; osa = e / t if t else 0; yhis = len({lame(numbrita(v)) for _, v in L} & {lame(x) for x in R[voti(n)]['m']}) if sama else 0
        if not (algus or yhis or sama and e and osa >= .4): continue
        if not L and not sama and (lame(n) in INIMESED or re.search(r'\b(singer|musician|born|composer|producer|guitarist|pianist|songwriter|rapper|conductor|multi-instrumentalist|DJ|alias|aka|real name|solo|actor|actress|moniker)\b', tekst[:200], re.I)): continue
        if not EP.get(i) and len(L) < 2 and not sama: continue
        q = uus(n); q['kust'] += 'd'; DI[bool(L), sama] += 1
        for _, v in L:
            v = numbrita(v)
            if ' ' in v or v in {x for x in q['m']}: q['m'].setdefault(v, [[], []])
        for r in EP.get(i, []):
            if r[2] and r[1]: q['p'].append([r[2], re.sub(r'\s+', ' ', r[1]).strip()])
            for g in r[3]:
                if s := STIIL.get(g): q['s'][s] = q['s'].get(s, 0) + 1
    for q in R.values():
        D = {}
        for y, t in sorted(q['p'], key=lambda v: v[0]): D.setdefault(lame(t) or t, [y, t])
        q['p'] = sorted(D.values(), key=lambda v: v[0]); q['s'] = max(q['s'], key=q['s'].get) if q['s'] else ''
    # Sama inimese teised nimekujud (Genka = Henry Kõrvits): MusicBrainzi lisanimed
    H = DD(set); PN = {i: a['n'] for i, a in M.items() if a['t'] == '1'}
    for r in open(f'{T}/mb/artist_alias', encoding='utf8'):
        q = r.split('\t')
        if q[1] in PN and lame(q[2]) and lame(q[2]) != lame(PN[q[1]]): H[lame(q[2])].add(PN[q[1]])
    salvesta('hyydnimed.json', {k: min(v) for k, v in H.items() if len(v) == 1}); salvesta('lisabandid.json', R); print('bände', len(R), 'liikmetega', sum(len(q['m']) > 1 for q in R.values()), 'plaatidega', sum(bool(q['p']) for q in R.values()), 'aastaga', sum(bool(q['a']) for q in R.values()), dict(DI))


{'viki': viki, 'esitajad': esitajad, 'plaadid': plaadid, 'mbaastad': mbaastad, 'kokku': kokku}[TEGU]()
