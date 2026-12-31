"""Riigikogu saali lehtede andmed Riigikogu avaandmetest (api.riigikogu.ee): kohaloleku kontrollid, istungite kestus, kõnede sõnad ja lähetused, alates XV koosseisu algusest 10.4.2023. uuenda.py kutsub kord nädalas funktsiooni `koik`.

Failides on ainult koondarvud ilma nimedeta. Istungite tekstist jäävad alles ainult sõnade sagedused kuude kaupa. Vana fail jääb alles ja küsime ainult uued päevad; kui faili ei ole, siis kõik algusest.
"""
import calendar, collections, datetime, json, os, re, sys

from raha import vana
from rkapi import rk
from tervishoid import TANA, kirjuta

ALGUS = '2023-04-10'


def kuud(alates):
    """Kuud alates kuupäevast `alates` tänaseni: (kuu, esimene päev, viimane päev)."""
    y, k = int(alates[:4]), int(alates[5:7])
    while (y, k) <= (TANA.year, TANA.month):
        yield f'{y}-{k:02d}', f'{y}-{k:02d}-01', f'{y}-{k:02d}-{calendar.monthrange(y, k)[1]}'
        y, k = (y, k + 1) if k < 12 else (y + 1, 1)


KUUS, STENO = {}, {}      # ühe käivituse jooksul ei küsi sama asja kaks korda


def haaletused(a, b):
    if a not in KUUS: KUUS[a] = rk('votings', startDate=a, endDate=b, lang='et') or []
    return KUUS[a]


def kohalolek(kaust):
    """Kohaloleku kontroll iga istungi alguses. read: [istungi algus, liik, kohal]; liik 0 korraline istung, 1 infotund, 2 erakorraline, täiendav või muu; kohal on esimese kontrolli arv 101-st, null kui kontrolli ei olnud. Viimased kaks kuud küsime iga kord uuesti."""
    E = vana(kaust, 'kohalolek').get('read', []); piir = str(TANA - datetime.timedelta(40))[:7]; R = [q for q in E if q[0][:7] < piir]
    for _, a, b in kuud(piir if R else ALGUS):
        for s in haaletused(a, b):
            K = sorted((v['startDateTime'], v['present'], v['absent']) for v in s['votings'] if v['type']['code'] == 'KOHALOLEKU_KONTROLL'); t = s['title'].lower()
            if K and K[0][1] + K[0][2] != 101: raise RuntimeError(f"kohalolek: {s['sittingDateTime']} saadikuid ei ole 101")
            R.append([s['sittingDateTime'][:16], 1 if t.startswith('infotund') else 0 if 'korraline istung' in t and 'erakorraline' not in t else 2, K[0][1] if K else None])
    R = [q for q in sorted(R, key=lambda q: q[0]) if q[0] >= ALGUS]; kirjuta(kaust, 'kohalolek', dict(kuni=R[-1][0][:10], read=R), 100)


def steno(alates):
    """Istungite tekstid päev korraga alates kuupäevast `alates`: (päev, istungid). Istungipäevad tulevad hääletuste loendist. Eilset ja tänast päeva ei võta: istung võib veel käia. Kui värske päeva stenogrammi veel ei ole, jääme sinna pidama ja küsime järgmine kord uuesti."""
    kuni = str(TANA - datetime.timedelta(2))
    for p in sorted({s['sittingDateTime'][:10] for _, a, b in kuud(alates) for s in haaletused(a, b) if max(alates, ALGUS) <= s['sittingDateTime'][:10] <= kuni}):
        if p not in STENO: STENO[p] = rk('steno/verbatims', startDate=p, endDate=p) or []
        if not any(e['type'] == 'SPEECH' for s in STENO[p] for a in s['agendaItems'] for e in a['events']) and p > str(TANA - datetime.timedelta(21)): return
        yield p, STENO[p]


def jargmine(p): return str(datetime.date.fromisoformat(p) + datetime.timedelta(1))


def istungid(kaust):
    """Istungite kestus stenogrammi kellaaegade järgi. read: [istungi algus, liik (nagu `kohalolek`), [[algus, lõpp], …]] minutites alguspäeva keskööst; vaheaeg on koht, kus stenogrammis on märge „V a h e a e g“ (või üle 45-minutiline auk). Uued on ainult päevad pärast faili lõppu."""
    E = vana(kaust, 'istungid').get('read', []); alates = jargmine(E[-1][0][:10]) if E else ALGUS; R = E[:]
    for p, L in steno(alates):
        for s in L:
            nimi = s['title'].lower(); keskoo = datetime.datetime.fromisoformat(p); A = sorted((int((datetime.datetime.fromisoformat(e['date'][:19]) - keskoo).total_seconds() // 60), bool(re.search(r'V a h e a e g\W*$', e['text'] or ''))) for a in s['agendaItems'] for e in a['events'])
            if len(A) < 2: continue
            O = [[A[0][0], A[0][0]]]
            for (m, vahe), (n, _) in zip(A, A[1:]):
                if n - m > (4 if vahe else 45): O.append([n, n])
                O[-1][1] = n
            O = [[a, max(b, a + 1)] for a, b in O]
            if not 0 <= O[0][0] < 1440 or O[-1][1] > 4 * 1440: raise RuntimeError(f'istungid: {p} kellaajad on imelikud')
            R.append([f'{p}T{O[0][0] // 60:02d}:{O[0][0] % 60:02d}', 1 if 'infotund' in nimi else 2 if 'erakorraline' in nimi or 'täiendav' in nimi else 0, O])
    R.sort(key=lambda q: q[0]); kirjuta(kaust, 'istungid', dict(kuni=R[-1][0][:10], read=R), 100)


VORMID = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sonavormid.txt')
SONA = re.compile(r'[^\W\d_]+(?:-[^\W\d_]+)*')
MARGID = '0123456789abcdefghijklmnopqrstuvwxyz'


def vormid():
    """(vähemalt mitu korda sõna on öeldud, {sõnavorm: algvorm}, {algvorm: sõnaliik}) failist sonavormid.txt. Igal real algvorm, sõnaliik (S nimisõna, A omadussõna, V tegusõna, H nimi, M muu) ja vormid, mis on sellega samas reas; „~abc“ on algvormi viimase abc-ta tüvi."""
    V, L, piir = {}, {}, 0
    for r in open(VORMID, encoding='utf-8'):
        if r.startswith('#'): piir = int(re.search(r'vähemalt (\d+)', r)[1]) if 'vähemalt' in r else piir; continue
        a, l, tyvi, *Q = r.rstrip('\n').split(' '); L[a] = l
        for q in Q: V[tyvi + q[1:] if q.startswith('~') else q] = a
    return piir, V, L


def pakk(A):
    """Kuude arvud lühidalt: alla 36 üks märk (36-süsteem), alla 972 suur täht ja märk (A on 1 · 36), üle selle „~“ ja kolm märki."""
    m = lambda n, k: ''.join(MARGID[n // 36 ** i % 36] for i in range(k)[::-1])
    return ''.join(m(n, 1) if n < 36 else chr(64 + n // 36) + m(n, 1) if n < 972 else '~' + m(n, 3) for n in A)


def lahti(t): return [int(a, 36) if a else (ord(b) - 64 if b else 0) * 36 + int(c, 36) for a, b, c in re.findall('~(...)|([A-Z]?)([0-9a-z])', t)]


def loe_sonad(L, V):
    """Ühe päeva kõnede sõnad: (sõnu kokku, {algvorm: kordi}). Istungi juhataja jutt jääb välja: see on suuresti töökord. Lause alguses oleva sõna suur täht ei loe, kui järgmine sõna ei ole samuti suure tähega (siis on see tõenäoliselt nimi)."""
    n, S = 0, collections.Counter()
    for e in (e for s in L for a in s['agendaItems'] for e in a['events'] if e['type'] == 'SPEECH' and not re.match('(Ase)?esimees', e['speaker'] or '', re.I)):
        t = e['text'] or ''
        for m in SONA.finditer(t):
            n += 1; w = m[0]; a = V.get(w)
            if not a and w[0].isupper() and re.search(r'(^|[.!?…:;„“"”–\n-])\s*$', t[max(0, m.start() - 4):m.start()]) and not t[m.end():m.end() + 2].strip()[:1].isupper(): a = V.get(w[0].lower() + w[1:])
            if a: S[a] += 1
    return n, S


def koned(kaust):
    """Sõnade sagedus Riigikogu kõnedes kuude kaupa. kuud ja sonu: kuu ja sõnade arv selles kuus; read: [algvorm, sõnaliik, kordi igas kuus (vt `pakk`)]. Sõnade loend on failis sonavormid.txt. Teksti ega kõnelejaid faili ei lähe. Uued on ainult päevad pärast faili lõppu."""
    E = vana(kaust, 'koned'); piir, V, LIIK = vormid(); kuni = E.get('kuni')
    if E and not set(LIIK) <= {q[0] for q in E['read']}: E, kuni = {}, None      # loendisse on lisatud sõnu: loeme kõik uuesti
    M = E.get('kuud', []); K = {k: [n, collections.Counter()] for k, n in zip(M, E.get('sonu', []))}
    for a, _, t in (q for q in E.get('read', []) if q[0] in LIIK):
        for k, n in zip(M, lahti(t)): K[k][1][a] = n
    for p, L in steno(jargmine(kuni) if kuni else ALGUS):
        n, S = loe_sonad(L, V); q = K.setdefault(p[:7], [0, collections.Counter()]); q[0] += n; q[1] += S; kuni = p
    for k, _, _ in kuud(ALGUS):
        if k <= kuni[:7]: K.setdefault(k, [0, collections.Counter()])
    M = sorted(K); kirjuta(kaust, 'koned', dict(kuni=kuni, vahemalt=piir, kuud=M, sonu=[K[k][0] for k in M], read=[[a, l, pakk([K[k][1][a] for k in M])] for a, l in sorted(LIIK.items())]), 500)


# Riigid lähetuse kirjelduses: riigi kood ja sõna algus; linn loeb siis, kui riiki ei ole nimetatud
RIIK = {q.split('=')[0]: re.compile(r'\b(?:' + q.split('=')[1] + ')') for q in '''AD=Andorra
AE=Araabia Ühend
AL=Albaani
AM=Armeeni|Jerevan
AO=Angola|Luanda
AR=Argentii?n
AT=Austria|Viin
AU=Austraalia
AZ=Aserbai|Bakuu
BA=Bosnia|Sarajevo
BE=Belgia|Brüssel
BG=Bulgaaria|Sofia
BR=Brasiilia
CA=Kanada|Ottawa|Toronto|Vancouver
CH=Šveits|Genf|Bern
CL=Tšiili
CN=Hiina
CO=[CK]olombia|Kolumbia
CY=Küpros|Nikosia
CZ=Tšehhi|Praha
DE=Saksamaa|Berliin|München
DK=Taani|Kopenhaage
EC=Ecuador
EG=Egiptus|Egiptuse
ES=Hispaania|Madrid|Barcelona
FI=Soome|Helsing|Ahvenamaa|Mariehamn
FR=Prantsus|Prantsuse|Strasbour|Pariis
GB=Suurbritannia|Ühendkuningri|Inglismaa|Šotimaa|London
GE=Gruusia|Thbilisi|Tbilisi
GR=Kreeka|Ateena
HR=Horvaatia|Zagreb|Dubrovnik
HU=Ungari|Budapest
ID=Indoneesia
IE=Iiri?maa|Iiri Vabariik|Dublin
IL=Iisrael
IN=India(?!n)
IQ=Iraa[gk]
IS=Island|Isalnd
IT=Itaalia|Rooma\\b|Roomas
JM=Jamaica
JO=Jordaania
JP=Jaapan|Tokyo
KE=Keenia
KG=Kõrgõzstan|Kirgiis
KH=Kambod
KR=Lõuna-Korea|Korea Vabariik|Soul\\b
KW=Kuveit
KZ=Kasahstan
LI=Liechtenstein
LB=Liibanon
LT=Leedu|Vilnius
LU=Luksembur
LV=Läti|Riia\\b|Riias
MA=Maroko
MC=Monaco
MD=Moldova|Chi[sș]in[aă]u
ME=Montenegro
MK=Põhja-Makedoonia|Skopje
MN=Mongoolia
MT=Malta
MX=Mehhiko
MY=Malaisia
NL=Holland|Madalmaad|Haag|Rotterdam
NO=Norra|Oslo
NZ=Uus-Meremaa
OM=Omaan
PA=Panama
PH=Filipiin
PL=Poola|Varssavi|Krak[oó]w
PT=Portugal|Lissabon
QA=Katar
RO=Rumeenia|Bukarest
RS=Serbia|Belgrad
RU=Venemaa
RW=Rwanda
SA=Saudi
SE=Rootsi|Stockholm
SG=Singapur
SI=Sloveenia|Ljubljana
SK=Slova(?:kki|ki )|Bratislava
SY=Süüria
TH=Tai\\b|Tai Kuningr
TN=Tuneesia
TR=Türgi|Ankara|Istanbul|Türkiye
TW=Taiwan|Taipei
TZ=Tansaania
UA=Ukraina|Kiiev|Kõiv|Kyiv|Lviv
US=Ameerika Ühend|Ameerikas\\b|USA\\b|Washington|New York
UY=Uruguay
UZ=Usbekistan
VA=Vatikan
VN=Vietnam
XK=Kosovo
ZA=Lõuna-Aafrika'''.split('\n')}


def riigid(t):
    """Mis riikides lähetus oli: loetelu enne koolonit („Suurbritannia: …“), muidu kogu kirjelduse järgi. Tühi, kui riiki ei selgu."""
    ette, k, _ = t.partition(':')
    for osa in ([ette, t] if k else [t]):
        L = [r for r, m in RIIK.items() if m.search(osa)]
        if L: return L
    return []


def lahetused(kaust):
    """Riigikogu liikmete välislähetused kuude kaupa, ilma nimedeta. kuud: [kuu, lähetusi, päevi, tundmatu riigiga]; read: [kuu, riik, lähetusi, päevi]. Üks lähetus on üks saadik ühel sõidul; kui käidi mitmes riigis, on lähetus kirjas igas riigis. Kuu on alguse järgi. Viimased kolm kuud küsime iga kord uuesti."""
    E = vana(kaust, 'lahetused'); piir = str(TANA - datetime.timedelta(92))[:7]; K = [q for q in E.get('kuud', []) if q[0] < piir]; R = [q for q in E.get('read', []) if q[0] < piir]; tundmatud = []
    for kuu, a, b in kuud(piir if K else ALGUS):
        U = {(q['user']['uuid'], q['startDate'], q['endDate'], re.sub(r'\s+', ' ', q['description'] or '').strip()) for d in rk('events', startDate=a, endDate=b, type='SECONDMENTS', lang='et') or [] for q in d['secondments'] if q['startDate'][:7] == kuu and q['startDate'] <= str(TANA) and not re.match('(Tartu|Eesti)\\b', q['description'] or '')}
        kestab = lambda q: (datetime.date.fromisoformat(q[2]) - datetime.date.fromisoformat(q[1])).days + 1; S = collections.defaultdict(lambda: [0, 0]); n = 0
        for q in U:
            L = riigid(q[3])
            if not L: n += 1; tundmatud.append(q[3])
            for r in L: S[r][0] += 1; S[r][1] += kestab(q)
        K.append([kuu, len(U), sum(map(kestab, U)), n]); R += [[kuu, r, *v] for r, v in sorted(S.items(), key=lambda p: (-p[1][0], p[0]))]
    if tundmatud: print('lahetused: riik ei selgu:', *sorted(set(tundmatud)), sep='\n  ')
    if sum(q[3] for q in K) > .05 * sum(q[1] for q in K): raise RuntimeError('lahetused: liiga paljudel lähetustel ei ole riiki')
    kirjuta(kaust, 'lahetused', dict(kuni=str(TANA)[:7], kuud=K, read=R), 100)


def koik(kaust):
    """Kõik lehed; ühe viga ei peata teisi."""
    vead = []
    for f in (kohalolek, istungid, koned, lahetused):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    globals()[sys.argv[1]](*sys.argv[2:])
