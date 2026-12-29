#!/usr/bin/env python3
"""Vanade ajalehtede sõnaotsing: eestiavaandmed/ajaleht/sonad/.

Kasutus: python3 tooriistad/avaandmed/lehetekst.py <töökaust> <tekst|sonad|loend|mootkava>, just selles järjekorras; enne peab töökaustas olema 9200356.zip (vaata ajalugu.py)
Allikas: https://download.europeana.eu/newspapers/fulltext/edm/9200356.zip (Rahvusraamatukogu masinloetud tekst, vaba kasutus).
Fail on 18 GB, sellepärast loeme seda osade kaupa ja jätame alles ainult lehekülgede teksti.

Loend, mida loeb ajaleht/otsing.js:
  numbrid.json   ajalehenumbrid kuupäeva järgi; numbri järjekorranumber on loendites tema tunnus
  s/<n>.bin      sõnad tähestiku järgi: [ühine algus][lõpu pikkus][lõpp UTF-8][arv, varint][k][Rice'i kood: vahed]
  p/<n>.bin      kõrvuti suure algustähega sõnad (nimed): [räsi vahe, varint][arv, varint][numbrite vahed, varint]
Sõnad on väiketähtedega ja w on v, sest vanas kirjaviisis on „Wiljandi“ ja „Viljandi“ sama koht.
"""
import collections, datetime, glob, html, io, itertools, json, math, os, pickle, re, shutil, struct, subprocess, sys, time, urllib.request, zipfile, zlib
from multiprocessing import Pool
from multiprocessing.pool import ThreadPool

JUUR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SIIA = os.path.join(JUUR, 'eestiavaandmed', 'ajaleht')
ZIP = 'https://download.europeana.eu/newspapers/fulltext/edm/9200356.zip'
ALTO = 'https://download.europeana.eu/newspapers/fulltext/alto/9200356.zip'   # siin on kõigi 595 000 lehekülje tekst, aga nende sõnade kohti Europeana ei anna
TOO = sys.argv[1] if len(sys.argv) > 1 else '.'
AMBRID, PAARIOSI, OSA = 64, 512, 60000


def tukk(a, b, zip=ZIP):
    for k in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(zip, headers={'Range': f'bytes={a}-{b}', 'User-Agent': 'andmeproov/1.0'}), timeout=60) as r:
                if r.status == 206:   # vahel vastab server kogu failiga
                    return r.read()
        except OSError:
            pass
        time.sleep(2 ** k)
    raise SystemExit('teksti ei saanud laadida')


class Kaugel(io.RawIOBase):
    """Zip-faili sisukord ilma kogu faili laadimata."""
    def __init__(self, zip=ZIP):
        self.zip = zip
        with urllib.request.urlopen(urllib.request.Request(zip, method='HEAD', headers={'User-Agent': 'andmeproov/1.0'})) as r:
            self.n = int(r.headers['Content-Length'])
        self.p, self.a, self.b = 0, 0, b''
    def seekable(self): return True
    def readable(self): return True
    def tell(self): return self.p
    def seek(self, o, w=0):
        self.p = o if w == 0 else self.p + o if w == 1 else self.n + o
        return self.p
    def read(self, k=-1):
        k = self.n - self.p if k < 0 else min(k, self.n - self.p)
        if k <= 0:
            return b''
        if not (self.a <= self.p and self.p + k <= self.a + len(self.b)):
            self.a, self.b = self.p, tukk(self.p, min(self.n, self.p + max(k, 1 << 18)) - 1, self.zip)
        d = self.b[self.p - self.a:self.p - self.a + k]
        self.p += len(d)
        return d


def loe_osa(x):
    nr, L, lopp = x
    f = os.path.join(TOO, 'lk', f'{nr}.pkl')
    if os.path.exists(f):
        return
    s, R = L[0][1], []
    b = tukk(s, min(lopp, L[-1][1] + L[-1][2] + 4096) - 1)
    for n, o, c in L:
        h = o - s
        m, k = struct.unpack('<HH', b[h + 26:h + 30])
        d = zlib.decompress(b[h + 30 + m + k:h + 30 + m + k + c], -15)
        t = html.unescape('\n'.join(v.decode('utf-8', 'replace') for v in re.findall(rb'<rdf:value[^>]*>(.*?)</rdf:value>', d, re.S)))
        q = re.search(r'_(\d+)/(\d+)\.xml', n)
        R.append((int(q[1]), int(q[2]), '', zlib.compress(t.encode(), 6)))
    pickle.dump(R, open(f + '.t', 'wb'))
    os.rename(f + '.t', f)


def tekst():
    os.makedirs(os.path.join(TOO, 'lk'), exist_ok=True)
    K = Kaugel()
    osad, g, w = [], [], 0
    for i in sorted((i for i in zipfile.ZipFile(K).infolist() if i.filename.endswith('.xml')), key=lambda i: i.header_offset):
        g.append((i.filename, i.header_offset, i.compress_size))
        w += i.compress_size
        if w > 4e7:
            osad.append(g); g, w = [], 0
    if g:
        osad.append(g)
    N = numbrid()
    H = {int(x[0].split('_')[1].split('/')[0]) for L in osad for x in L}
    json.dump(sorted((n for n in H if n in N), key=lambda n: (N[n][:3], N[n][3], n)), open(os.path.join(TOO, 'jarjekord.json'), 'w'))
    with Pool(4) as p:
        p.map(loe_osa, [(n, L, K.n) for n, L in enumerate(osad)], 1)


def numbrid():
    """Tekstiga numbrid kuupäeva järgi: [(päev, lehe number loendis, kirje, lehekülgi)]."""
    N = {}
    for f in glob.glob(os.path.join(SIIA, 'aastad', '*.json')):
        a = int(os.path.basename(f)[:-5])
        for kp, L in json.load(open(f)).items():
            for l, k, lk in L:
                N[int(k, 36)] = (a, *map(int, kp.split('-')), l, k, lk)
    return N


SONA = re.compile(r'[^\W\d_]{3,24}')
SUUR = re.compile(r'\b[A-ZÄÖÜÕŠŽ][a-zäöüõšž]{3,15}\b')
PAAR = re.compile(r'(?=\b([A-ZÄÖÜÕŠŽ][a-zäöüõšž]{2,15})[ \n]([A-ZÄÖÜÕŠŽ][a-zäöüõšž]{2,15})\b)')
POOLITUS = re.compile(r'[-¬]\s*\n\s*(?=[a-zäöüõšžſ])')
lihtsaks = lambda t: t.lower().replace('w', 'v').replace('ſ', 's')


def rasi(s):
    """FNV-1a, sama mis failis ajaleht/otsing.js."""
    h = 0x811c9dc5
    for c in s:
        h = (h ^ ord(c)) * 0x01000193 & 0xffffffff
    return h


def sonad_osa(x):
    f, D = x
    nr = os.path.basename(f)[:-4]
    if os.path.exists(os.path.join(TOO, 'valmis', nr)):
        return
    W, S, P = collections.defaultdict(set), collections.defaultdict(set), collections.defaultdict(set)
    for n, _, _, z in pickle.load(open(f, 'rb')):
        d = D.get(n)
        if d is None:
            continue
        t = POOLITUS.sub('', zlib.decompress(z).decode())
        W[d].update(SONA.findall(lihtsaks(t)))
        S[d].update(lihtsaks(' '.join(set(SUUR.findall(t)))).split())
        P[d].update(lihtsaks(f'{a} {b}') for a, b in set(PAAR.findall(t)))
    B = [[] for _ in range(AMBRID)]
    for d, X in W.items():
        for w in X:
            B[rasi(w[:3]) % AMBRID].append(f'{w}\t{d}\t{int(w in S[d])}')
    for i, L in enumerate(B):
        open(os.path.join(TOO, 'ambrid', f's{i}.{nr}'), 'w').write('\n'.join(L) + '\n' if L else '')
    open(os.path.join(TOO, 'ambrid', f'p.{nr}'), 'w').write(''.join(f'{w}\t{d}\n' for d, X in P.items() for w in X))
    open(os.path.join(TOO, 'valmis', nr), 'w').close()


def sonad():
    for k in 'ambrid', 'valmis':
        os.makedirs(os.path.join(TOO, k), exist_ok=True)
    f = os.path.join(TOO, 'jarjekord.json')
    J = json.load(open(f))
    D = {n: i for i, n in enumerate(J)}
    with Pool(4) as p:
        p.map(sonad_osa, [(f, D) for f in sorted(glob.glob(os.path.join(TOO, 'lk', '*.pkl')))], 1)


def varint(n):
    b = bytearray()
    while n > 127:
        b.append(n & 127 | 128)
        n >>= 7
    b.append(n)
    return bytes(b)


def rice(L, N):
    """Kasvavad numbrid vahedena: jagatis ühtedena, jääk k bitiga."""
    k = max(0, int(math.log2(max(1, 0.69 * N / len(L)))))
    v, n, e = 0, 0, -1
    for d in L:
        g = d - e - 1
        e = d
        q = g >> k
        v = (v << q + 1 | (1 << q + 1) - 2) << k | g & (1 << k) - 1
        n += q + 1 + k
    b = -n % 8
    return varint(len(L)) + bytes([k]) + (v << b).to_bytes((n + b) // 8, 'big')


def amber(i):
    """Üks ämber: [(sõna, numbreid, mitmes suure algustähega, pakitud loend)]. Sorteerib kettal, sest mällu kõik ei mahu."""
    valja = os.path.join(TOO, 'pakk', f'{i}.pkl')
    if os.path.exists(valja):
        return
    N = len(json.load(open(os.path.join(TOO, 'jarjekord.json'))))
    F = sorted(glob.glob(os.path.join(TOO, 'ambrid', f's{i}.*')))
    q = subprocess.Popen(['sort', '-S', '300M', '-T', TOO, '-t', '\t', '-k1,1', '-k2,2n', *F], stdout=subprocess.PIPE, text=True, env={**os.environ, 'LC_ALL': 'C'})
    R = []
    for w, L in itertools.groupby((r.rstrip('\n').split('\t') for r in q.stdout), key=lambda x: x[0]):
        D = {}
        for _, d, s in L:
            D[int(d)] = D.get(int(d), 0) | int(s)
        R.append((w, len(D), sum(D.values()), rice(D, N)))
    if q.wait():
        raise SystemExit('sort')
    pickle.dump(R, open(valja + '.t', 'wb'))
    os.rename(valja + '.t', valja)


def neljad(w):
    w = f' {w} '
    return [w[i:i + 4] for i in range(len(w) - 3)]


def loend():
    os.makedirs(os.path.join(TOO, 'pakk'), exist_ok=True)
    with Pool(3) as p:
        p.map(amber, range(AMBRID), 1)
    osad = lambda: (x for f in sorted(glob.glob(os.path.join(TOO, 'pakk', '*.pkl'))) for x in pickle.load(open(f, 'rb')))
    # Masin on vana kirja lugenud vigadega. Usutav on sõna, mille iga nelja tähe jada tuleb ette ka sagedastes sõnades.
    G = collections.Counter(q for w, n, _, _ in osad() if n >= 60 for q in set(neljad(w)))
    hea = lambda w: min(G[q] for q in neljad(w))

    def alles(w, n, s):
        """Teemasõnad ja nimed on vahel suure algustähega, täitesõnad peaaegu mitte kunagi."""
        return s / n >= 0.07 if n > 100 else hea(w) >= 1 if n > 5 else hea(w) >= (1 if s else 8) if n > 1 else s and hea(w) >= 4
    S = sorted((w, r) for w, n, s, r in osad() if alles(w, n, s))
    kaust = os.path.join(SIIA, 'sonad')
    shutil.rmtree(kaust, ignore_errors=True)
    for k in 's', 'p':
        os.makedirs(os.path.join(kaust, k))
    algused, b, eel = [], bytearray(), ''
    def valmis():
        if b:
            open(os.path.join(kaust, 's', f'{len(algused) - 1}.bin'), 'wb').write(b)
            b.clear()
    for w, r in S:
        if not b or len(b) + len(r) > OSA:
            valmis()
            algused.append(w)
            eel = ''
        n = len(os.path.commonprefix([w, eel]))
        lopp = w[n:].encode()
        b += bytes([n, len(lopp)]) + lopp + varint(len(r)) + r
        eel = w
    valmis()
    print('sõnu', len(S), 'faile', len(algused), 'MB', sum(len(r) + 6 for _, r in S) / 1e6)

    # Kõrvuti nimed: „jaan tamm“. Fail valitakse esimese sõna järgi, et teise sõna käänded oleksid samas failis.
    P = [collections.defaultdict(set) for _ in range(PAARIOSI)]
    usk = {}
    for f in sorted(glob.glob(os.path.join(TOO, 'ambrid', 'p.*'))):
        for r in open(f):
            w, d = r.rstrip('\n').split('\t')
            x, y = w.split(' ')
            for z in x, y:
                if z not in usk:
                    usk[z] = hea(z) >= 2
            if usk[x] and usk[y]:
                P[rasi(x) % PAARIOSI][rasi(w) >> 8].add(int(d))
    kokku = 0
    for i, M in enumerate(P):
        b, e = bytearray(), 0
        for h in sorted(M):
            D, v = sorted(M[h]), 0
            b += varint(h - e) + varint(len(D))
            e = h
            for d in D:
                b += varint(d - v)
                v = d
        kokku += len(b)
        open(os.path.join(kaust, 'p', f'{i}.bin'), 'wb').write(b)
    print('nimepaarid MB', kokku / 1e6)

    N, J = numbrid(), json.load(open(os.path.join(TOO, 'jarjekord.json')))
    K = [a * 372 + (k - 1) * 31 + p - 1 for a, k, p, *_ in (N[n] for n in J)]
    json.dump({'n': len(J), 'algused': ' '.join(algused), 'p': [K[0]] + [y - x for x, y in zip(K, K[1:])], 'l': [N[n][3] for n in J], 'k': ' '.join(N[n][4] for n in J)}, open(os.path.join(kaust, 'numbrid.json'), 'w'), ensure_ascii=False, separators=(',', ':'))


def lehe_suurus(x):
    b = tukk(x[1], x[1] + 2600, ALTO)
    m, k = struct.unpack('<HH', b[26:30])
    g = re.search(rb'<Page\b[^>]*?HEIGHT="(\d+)" WIDTH="(\d+)"', zlib.decompressobj(-15).decompress(b[30 + m + k:]))
    return x[0].split('_')[1][:-4], [int(g[2]), int(g[1])] if g else None


def suurused(L):
    with ThreadPool(24) as p:
        return p.map(lehe_suurus, L)


def mootkava():
    """Europeana annab sõnade kohad 0,1 mm täpsusega. Lehe laiuse ja kõrguse järgi teeb leht neist protsendid: m/<n>.json, 512 numbrit failis, [[laius, kõrgus, laius, kõrgus …]]."""
    J = json.load(open(os.path.join(TOO, 'jarjekord.json')))
    H, kf = set(J), os.path.join(TOO, 'korgused.json')
    if not os.path.exists(kf):
        I = [(i.filename, i.header_offset) for i in zipfile.ZipFile(Kaugel(ALTO)).infolist() if i.filename.endswith('.xml') and int(i.filename.split('_')[1].split('/')[0]) in H]
        with Pool(3) as p:
            json.dump(dict(x for L in p.map(suurused, [I[a:a + 480] for a in range(0, len(I), 480)], 1) for x in L), open(kf, 'w'))
    G = collections.defaultdict(dict)
    for k, v in json.load(open(kf)).items():
        n, lk = k.split('/')
        if v:
            G[int(n.split('_')[-1])][int(lk)] = v
    kaust = os.path.join(SIIA, 'sonad', 'm')
    shutil.rmtree(kaust, ignore_errors=True)
    os.makedirs(kaust)
    for a in range(0, len(J), 512):
        json.dump([[x for lk in range(1, max(G[n], default=0) + 1) for x in G[n].get(lk, next(iter(G[n].values())))] for n in J[a:a + 512]], open(os.path.join(kaust, f'{a // 512}.json'), 'w'), separators=(',', ':'))
    print('mõõdud', len(G), 'puudu', sum(1 for n in J if not G[n]))


if __name__ == '__main__':
    {'tekst': tekst, 'sonad': sonad, 'loend': loend, 'mootkava': mootkava}[sys.argv[2]]()
