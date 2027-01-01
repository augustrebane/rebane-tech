"""Teema „Metsa minek" lehed, mis ei ole kaardirakendused: vaatetornid, vesi, raja äärsed vaatamisväärsused, laudteed, raja kõrgused, üksildased lõkked, rahvuspargid, juhuslik rada ja telkide arv.

Kutsub rmk.py pärast faili rmk.json kirjutamist. Käsitsi tehtud loendid on siin failis. Iga arvu otsime RMK praegusest kirjeldusest uuesti üles: kui seda seal enam ei ole, jääb rida välja ja logisse tuleb teade.
rmk_korgus.json  raja number: [tõusu kokku m, madalaim m, kõrgeim m, [120 kõrgust madalaimast punktist]]; arvutatud korra Mapterhorni maapinna mudelist (Eestis Maa- ja Ruumiameti laserkõrgused), tõus on ainult muutused üle 2 m
rmk_maja.json    lõkkekoha number: [meetrit lähima elu- või ühiskondliku hooneni, suund kraadides]; ETAK, arvutatud korra

metsafaktid.json read (vesi): [nr, nimi, liik (0 kraan või kaev, 1 allikas, 2 järv või jõgi, 3 võta kaasa), x, y, küla, RMK tekst, inglise tekst, koha liik]
                 tornid [nr, nimi, kõrgus m, ülemine platvorm m või 0, 1 kui metallist, x, y, küla, mitu inimest korraga või 0], laudteed [nr, nimi, km, küla, raja nimi], telgid [nr, nimi, neljakohalisi telke, x, y, küla, koha liik],
                 pargid [nimi, km², aasta, rajad, lõkkekohad, telkimisalad, onnid ja majad, tornid, rajad km, [[x, y, …] sadades meetrites]], rajal {nr: [x, y, küla, liik, nimi]}
metsalokked.json read: [nr, nimi, maja m, suund, peatus m, suund, peatuse nimi, järgmine lõke m, suund, nimi, küla, x, y, järgmise lõkke nr]
metsarajad.json  read: [nr, nimi, km, ringrada, x, y, küla, märgid, tutvustus, inglise tutvustus, [x, y, vahed …] meetrites]
rajakorgus.json  read: [nr, nimi, km, tõus, madalaim, kõrgeim, küla, [120 kõrgust]]
"""
import json, math, os, re

SIIN = os.path.dirname(os.path.abspath(__file__))
TORN = [(459, 'Rauna', 30, 0, 1), (779, 'Valgesoo', 29.7, 23.8, 1), (181, 'Tellingumäe', 29, 25, 1), (171, 'Iisaku', 28, 0, 1), (834, 'Harimäe', 27.5, 24, 1), (563, 'Mäekonnu', 25, 0, 0), (917, 'Majakivi', 24.5, 0, 0), (837, 'Paganamaa', 24, 0, 0), (924, 'Rannametsa', 21.57, 0, 0), (356, 'Suitsu', 21, 0, 1),
        (811, 'Viti', 20, 0, 0), (1001, 'Simisalu', 19, 15.3, 1), (933, 'Venemäe', 19, 15.3, 1), (376, 'Raigastvere', 18, 0, 0), (920, 'Mukri', 18, 0, 0), (420, 'Kloostri', 16, 0, 0), (928, 'Soontagana', 16, 0, 0), (934, 'Vilsandi', 16, 0, 0), (927, 'Rüütli', 13, 10, 0), (911, 'Altmetsa', 12, 0, 0),
        (929, 'Suuretüki', 12, 0, 0), (935, 'Viru raba', 11.4, 0, 0), (195, 'Liipsaare', 11, 0, 0), (923, 'Paukjärve', 11, 0, 0), (915, 'Kõnnu Suursoo', 10, 0, 0), (914, 'Koigi', 9, 0, 0), (357, 'Keemu', 8, 0, 0), (355, 'Penijõe', 8, 0, 0), (919, 'Marimetsa', 7.6, 0, 0), (374, 'Saare', 7.5, 0, 0),
        (918, 'Männikjärve', 7, 0, 0), (921, 'Nigula', 7, 0, 0), (922, 'Silmakare', 6, 0, 0), (932, 'Tuhu', 5, 0, 0), (925, 'Kaplimäe', 4, 0, 0), (926, 'Rebastemäe', 4, 0, 0)]
LAUD = [(310, 'Simisalu–Matsimäe', 5), (309, 'Kakerdaja', 4), (414, 'Loosalu–Paluküla', 4), (308, 'Tammsaare–Järva-Madise', 3), (791, 'Viru raba', 3), (51, 'Meenikunno', 2.4), (230, 'Rannametsa–Tolkuse', 2.2), (324, 'Majakivi–Pikanõmme', 2), (819, 'Marimetsa', 1.94), (21, 'Valgesoo', 1.6), (344, 'Männikjärve', 1.3),
        (307, 'Paunküla mäed', .8), (409, 'Jalase', .7), (71, 'Sõõriksoo', .7), (541, 'Orjaku', .6), (405, 'Sandra', .35), (47, 'Kurtna', .3), (767, 'Ojakivi', .3), (176, 'Pähni', .2), (57, 'Tihu', .2)]
# Mida raja ääres näeb (leht rajaaares): kohtade numbrid, tekstid on lehe failis leht.js
RAJAL = [505, 290, 121, 315, 312, 70, 494, 959, 528, 324, 247, 543, 431, 767, 382, 303, 536, 377, 612, 939, 615, 574, 581, 425, 480, 638, 384, 41, 499, 765, 520, 118, 519, 229, 465, 326, 387, 550, 537, 364, 507, 988, 429, 584, 766, 549, 120]
PARGID = {'Lahemaa': 1971, 'Karula': 1993, 'Soomaa': 1993, 'Vilsandi': 1993, 'Matsalu': 2004, 'Alutaguse': 2018}
# Vesi: kohad, mille kirjeldust reegel valesti loeks (käsitsi üle vaadatud), ja kohad, mille kirjelduses vee kohta ei ole
VESI, VEETA = {24: 0, 175: 0, 771: 0, 772: 0, 780: 3}, {70, 76}
# Üle Narva jõe Venemaal olevaid maju ETAK-is ei ole, seega ei tea nende lõkkekohtade kaugust majast
PIIRI = {'Narva jõe lõkkekoht', 'Ovintse lõkkekoht'}


def vesi(tekst):
    """RMK vee kirjelduse liik: 0 kraan või kaev, 1 allikas, 2 järv, jõgi või raba, 3 võta kaasa."""
    l = tekst.lower(); ei = re.search(r'puudu|võimalus[t]? (?:läheduses )?(?:pole|ei ole)|vett .{0,14}pole|tuleb (?:\w+ )?(?:omal |endal )?kaasa|võta (?:oma )?kaasa|võta kaasa|kaasa võtta', l)
    if re.search(r'kauplus|tankla|osta', l): return 3
    if re.search(r'kraan|kaev(?!and)|joogiveeautomaat|olmehoone|hoonest|keskuses', l) and not re.search(r'^vee võtmise|^joogivee võtmise', l): return 0
    if re.search(r'allika', l): return 1
    vett = re.search(r'järv|jõ[eg]|oja|tii[gk]|raba|karjäär|kanal|lau[gk]a|veehoidla|veevõtukoh', l)
    return 3 if not vett or ei and not re.search(r'tarbeve(?:si|tt) (?:saab|[a-zõäöü]+jär|lähedal)|märjal aastaajal|veevõtukoh', l) else 2


def luhike(s, piir):
    """Esimesed terved laused, mis mahuvad `piir` tähemärgi sisse."""
    L = re.split(r'(?<=[.!?])\s+(?=[A-ZÕÄÖÜŠŽ])', s.replace('..', '.').strip()); o = L[0]
    for q in L[1:]:
        if len(o) + len(q) > piir: break
        o += ' ' + q
    return o if len(o) <= piir + 30 else o[:o.rfind(' ', 0, piir)].rstrip(' ,(–-') + ' …'


def lihtsaks(P, e):
    if len(P) < 3: return P
    (ax, ay), (bx, by) = P[0], P[-1]; l = math.hypot(bx - ax, by - ay); D = [abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / l if l > 1e-6 else math.dist((x, y), P[0]) for x, y in P]; i = max(range(len(P)), key=D.__getitem__)
    return [P[0], P[-1]] if D[i] < e else lihtsaks(P[:i + 1], e)[:-1] + lihtsaks(P[i:], e)


def yhenda(L):
    """Raja tükid üheks jooneks: alati lähima otsa juurde, kuni vahe on alla 150 m."""
    L = sorted((p for p in L if len(p) > 1), key=len, reverse=True); P = L.pop(0)
    while L:
        d, i, q = min((math.dist(P[0 if q < 2 else -1], p[0 if q % 2 == 0 else -1]), i, q) for i, p in enumerate(L) for q in range(4))
        if d > 150: break
        N = L.pop(i); N = N if q in (1, 2) else N[::-1]; P = N + P if q < 2 else P + N
    return P


def sees(L, x, y):
    s = False
    for r in L:
        for i in range(len(r)):
            a, b = r[i], r[i - 1]
            if (a[1] > y) != (b[1] > y) and x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]: s = not s
    return s


def koik(VALJA, kirjuta, I, S, SE, G, tana):
    """`I`: RMK kohtade loend, `S` ja `SE`: kirjeldused eesti ja inglise keeles numbri järgi, `G`: radade jooned punktidena (L-EST97)."""
    from rmk import puhas, vahedeks
    loe = lambda n: json.load(open(next(t for t in (os.path.join(VALJA, n + '.json'), os.path.join(SIIN, '..', '..', 'eestiavaandmed', 'andmed', n + '.json')) if os.path.exists(t)), encoding='utf-8'))
    R = {r[0]: r for r in loe('rmk')['read']}; EN = dict(loe('rmk_en')['read']); ID = {i['obj_id']: i['id'] for i in I}; oma = lambda n: json.load(open(os.path.join(SIIN, n), encoding='utf-8'))
    osa = lambda n, *k: '\n'.join(s['text'] or '' for s in S[ID[n]]['sections'] if s['key'] in k); alguses = lambda s: (s.get('intro') or {}).get('text') or ''; jutt = lambda n: alguses(S[ID[n]]) + '\n' + '\n'.join(s['text'] or '' for s in S[ID[n]]['sections'])
    suund = lambda a, b: round(math.degrees(math.atan2(b[0] - a[0], b[1] - a[1]))) % 360
    def arv(v, yhik=''): return re.escape(f'{v:g}').replace(r'\.', '[.,]') + yhik
    def olemas(n, nimi, *mustrid):
        if n in R and any(re.search(r'(?<!\d)' + m, jutt(n)) for m in mustrid): return True
        print('metsalehed: RMK kirjelduses ei ole enam:', nimi, mustrid); return False
    tornid = []
    for n, t, h, p, l in TORN:
        if not olemas(n, t, arv(h)): continue
        m = re.search(r'(?:viibida|kasutada|olla)[^.]{0,40}?(\d+)\s*inimes|(?:kuni|maksimaalselt)\s+(\d+)\s+inimes', osa(n, 'restrictions')); tornid.append([n, t, h, p, l, *R[n][2:4], R[n][5], int(m[1] or m[2]) if m else 0])
    laud = [[n, t, k, R[n][5], R[n][4]] for n, t, k in LAUD if olemas(n, t, arv(k, r'\s*k?m'), arv(round(k * 1000), r'\s*m'))]
    read = []
    for n, r in R.items():
        t = osa(n, 'water')
        if not t or n in VEETA: continue
        v = luhike(puhas(t) or t.strip(), 150); e = EN.get(n, {}).get('w', ''); read.append([n, r[4], VESI.get(n, vesi(t)), *r[2:4], r[5], v, luhike(e, 150) if e else '', r[1]])
    telgid = []
    for n, r in R.items():
        m = re.findall(r'paigaldada\s+(?:kuni\s+)?(\d+)\s*\(4', osa(n, 'camping'))
        if m and r[1] in (4, 5, 11): telgid.append([n, r[4], sum(map(int, m)) if r[1] == 5 or 'kohad' in r[4] else int(m[0]), *r[2:4], r[5], r[1]])
    telgid.sort(key=lambda r: -r[2]); pargid = []
    for r in loe('kaitseala')['read']:
        nimi = r[0].split()[0]
        if 'rahvuspark' not in r[0] or nimi not in PARGID: continue
        L = []
        for o in r[3]:
            P = [(o[0], o[1])]
            for i in range(2, len(o), 2): P.append((P[-1][0] + o[i], P[-1][1] + o[i + 1]))
            L.append(P)
        N = [q for q in R.values() if sees(L, (q[2] - 36e4) / 50, (q[3] - 637e4) / 50)]; mitu = lambda *k: sum(q[1] in k for q in N)
        pargid.append([nimi, round(r[2]), PARGID[nimi], mitu(0, 1), mitu(4), mitu(5), mitu(6, 7), mitu(8), round(sum(q[6].get('k', 0) for q in N if q[1] in (0, 1))), [vahedeks([(x / 2, -y / 2) for x, y in P]) for P in L if len(P) > 3]])
    if len(pargid) != 6 or len(tornid) < 30 or len(laud) < 15: raise RuntimeError(f'metsalehed: parke {len(pargid)}, torne {len(tornid)}, laudteid {len(laud)}')
    kirjuta('metsafaktid', read, tana, tornid=tornid, laudteed=laud, telgid=telgid, pargid=sorted(pargid, key=lambda r: -r[1]), rajal={n: [*R[n][2:4], R[n][5], R[n][1], R[n][4]] for n in RAJAL if n in R})

    MAJA, pe = {int(k): v for k, v in oma('rmk_maja.json').items()}, loe('kodu')['peatused']; P, x = [], 0
    for i in range(0, len(pe), 6): x += pe[i]; P.append((x, pe[i + 1], pe[i + 2]))
    lo = [r for r in R.values() if r[1] in (4, 5)]; yksi = []
    for r in lo:
        if r[4] in PIIRI or r[0] not in MAJA: continue
        a = r[2:4]; b = min(P, key=lambda p: (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2); q = min((q for q in lo if q is not r and math.dist(a, q[2:4]) > 60), key=lambda q: math.dist(a, q[2:4]))
        yksi.append([r[0], r[4], *MAJA[r[0]], round(math.dist(a, b[:2])), suund(a, b), b[2], round(math.dist(a, q[2:4])), suund(a, q[2:4]), q[4], r[5], *a, q[0]])
    kirjuta('metsalokked', sorted(yksi, key=lambda r: -r[2]), tana)

    KORGUS, rajad, korgus = oma('rmk_korgus.json'), [], []
    for n, L in G.items():
        if n not in R or R[n][1] > 1: continue
        r, J = R[n], yhenda(L); pikk = sum(math.dist(a, b) for a, b in zip(J, J[1:])); k = r[6].get('k') or round(sum(math.dist(a, b) for p in L for a, b in zip(p, p[1:])) / 1000, 1); nimi = r[4][:1].upper() + r[4][1:]
        if h := KORGUS.get(str(n)): korgus.append([n, nimi, k, *h[:3], r[5], h[3]])
        if pikk < 400 or not .5 <= k <= 30 or re.search(r'läbimatu|suletud|ei ole läbitav', alguses(S[ID[n]])): continue
        ring = math.dist(J[0], J[-1]) < 250 or 'r' in r[6]['f']
        rajad.append([n, nimi, k, int(ring), *r[2:4], r[5], r[6]['f'], luhike(puhas(alguses(S[ID[n]]), 900), 230), luhike(puhas(alguses(SE[n]), 900), 230) if n in SE and alguses(SE[n]) else '', vahedeks(lihtsaks(J, k * 3.2))])
    kirjuta('metsarajad', sorted(rajad, key=lambda r: r[1]), tana); kirjuta('rajakorgus', sorted(korgus, key=lambda r: r[1]), tana)
