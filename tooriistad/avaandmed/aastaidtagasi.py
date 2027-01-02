"""Leht „Täna aastaid tagasi“: iga aasta kohta sündmused, hitid, plaadid, ja filmid ühes väikeses failis (eestiavaandmed/aastaidtagasi/aastad.json).

Midagi uut siin ei koguta: sündmused ja filmid on valitud failis aastaidtagasi_valik.txt, muusika tuleb lehtede aastahitid, eestilaul ja heliplaadid failidest.
Arvud (rahvaarv, sünnid, palk, leib, laulupidu) võtab leht ise failist ajatelg/aastad.json ja nimed failist nimed/edetabel.json.
Käivita pärast muusikalehtede andmete uuendamist: python3 aastaidtagasi.py
"""
import datetime, json, pathlib, re

LEHED = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed'
loe = lambda nimi: json.loads((LEHED / nimi).read_text('utf-8'))
ALGUS, VALIK = 1920, pathlib.Path(__file__).with_name('aastaidtagasi_valik.txt')

def valik():
    """Sündmused [[päev, kuu] | [0, kuu] | 0, lause], filmid ja samade lausete ingliskeelne tekst (failis pärast märki |) aasta järgi."""
    S, F, I, a = {}, {}, {}, None
    for rida in VALIK.read_text('utf-8').splitlines():
        rida = rida.strip()
        if not rida or rida[0] == '#': continue
        if re.fullmatch(r'\d{4}', rida): a = rida; continue
        aeg, tekst = rida.split(' ', 1)
        if aeg == 'F': F[a] = tekst.split('; ')
        else: et, en = tekst.split(' | '); S.setdefault(a, []).append([0 if aeg == '-' else [int(x) for x in aeg.split('.')], et]); I.setdefault(a, []).append(en)
    return S, F, I

JATA = re.compile(r'orelid|rahu ?tervitus|preemia laure|ooperisolist|läbu laulud|megamix|kuldsed hitid|parimad|greatest|jõul|kingimuusika|kuulsaid eestlasi|käigumarsid|laulab\b|laulaa|solist|vol\.|osa \d', re.I)
JATA_KES = re.compile(r'baptisti|korjus|sümfooniaorkester|kammerorkester|uusväli|lepnurm|staatskapelle|victor|concert|stockholm|toronto|teater|laretei|kooristuudio|laulustuudio', re.I)

def plaadid(N):
    """Kuni kolm plaati, mis ilmusid sel aastal esimest korda (kordustrükid jäävad välja). Pealkiri on ladina tähtedega ja iga esitaja üks kord. Samanimelise plaadi pealkiri on null."""
    V, olnud = {}, set()
    for a in sorted(N):
        nahtud, L, uued = set(), [], set()
        for pealkiri, esitaja, _ in N[a]:
            t = re.sub(r'^(?:vokaal-instrumentaal)?(?:rahvamuusika|rock|rahvakunsti|vokaal)?ansambel (?=")', '', pealkiri, flags=re.I).replace('"', '').strip(); v = (re.sub(r'\W', '', t).lower(), esitaja); uued.add(v)
            if not esitaja.strip() or v in olnud or esitaja in nahtud or len(L) == 3: continue
            if re.search(r'[^\x20-\x7eäöüõšžÄÖÜÕŠŽ‘’´–é]', t + esitaja) or not 1 < len(t) < 40 or len(esitaja) > 34 or JATA.search(t) or JATA_KES.search(esitaja) or re.search(r'Meeskoor|Meestelaulu|Segakoor|Rahvusmeeskoor', t): continue
            nahtud.add(esitaja); L.append([None if re.sub(r'^(?:estraadi)?ansambel ', '', t, flags=re.I).lower() == esitaja.lower() else t, esitaja])
        olnud |= uued; V[a] = L
    return V

def main():
    S, F, I = valik(); H = loe('aastahitid/hitid.json'); E = loe('eestilaul/laulud.json'); N = loe('heliplaadid/naidised.json'); R = {}
    P = plaadid(N)
    KINO = {str(a): [n, v] for n, a, v in reversed(loe('andmed/kino.json')['read'])} # iga aasta kõige vaadatum Eesti film
    for a in map(str, range(ALGUS, datetime.date.today().year + 1)):
        r = {}
        if a in S: r['s'] = S[a]
        if a in F or a in KINO: f = F.get(a, []); k = KINO.get(a); r['f'] = ([k[0]] + [x for x in f if x != k[0]])[:3] if k else f[:3]
        if k := KINO.get(a): r['v'] = k[1]
        if a in H: r['h'] = [x[:2] for x in H[a][0][:3]]; r['w'] = H[a][1][0][:2] if H[a][1] else None
        if a in E and E[a]: r['e'] = E[a][0][:2]
        if P.get(a): r['p'] = P[a]
        if r: R[a] = {k: v for k, v in r.items() if v is not None}
    fail = LEHED / 'aastaidtagasi' / 'aastad.json'
    fail.write_text(json.dumps({'algus': ALGUS, 'a': R}, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    (fail.parent / 'aastad_en.json').write_text(json.dumps(I, ensure_ascii=False, separators=(',', ':')), 'utf-8')
    print('aastaidtagasi', fail.stat().st_size, 'baiti,', len(R), 'aastat')

if __name__ == '__main__': main()
