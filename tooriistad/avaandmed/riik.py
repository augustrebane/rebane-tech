"""Riigi ja digi lehtede andmed. uuenda.py kutsub kord nädalas funktsiooni `koik`; iga lehe kohta on oma funktsioon.

Allikad: Valimiste infosüsteemi avaandmed (opendata.valimised.ee), Riigi valimisteenistuse e-hääletamise statistika (valimised.ee), Riigi Teataja, Rahvaalgatus.ee, Riigikogu avaandmed (api.riigikogu.ee),
Statistikaamet, Riigi Infosüsteemi Amet, e-residentsuse programm (e-resident.gov.ee), X-tee faktileht (x-tee.ee), Ookla avaandmed.
Failidesse lähevad ainult koondarvud ja ametlikud nimetused: kandidaatide ega algatajate nimesid siin ei ole. Ainus erand on riigikogu.json, kus on Riigikogu liikmete avalikud hääled nimeliselt.
Kui allikas ei vasta või tulemus on liiga väike, tuleb viga ja vana fail jääb alles.
"""
import calendar, collections, datetime, html, json, math, os, re, sys, time, urllib.request
import xml.etree.ElementTree as ET

from raha import vana
from rkapi import rk
from tervishoid import TANA, kirjuta, kysi
from toimib import STAT, stat

PIIRID = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/rahvastik/piirid.json'), encoding='utf-8'))['k']
VALLAD = sorted(PIIRID)
LIIDETUD = {'Toila vald': 'Jõhvi vald'}      # vald, mis oli valimistel veel eraldi, aga on kaardil juba teise vallaga koos
VIS = 'https://opendata.valimised.ee/api/'
puhas = lambda s: html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', s))).replace('\xa0', ' ').strip()
silt = lambda e: e.tag.split('}')[-1]
koik_sildid = lambda e, n: [q for q in e.iter() if silt(q) == n]
tekstid = lambda e: {silt(q): (q.text or '').strip() for q in e}


def xml(url, paus=.5):
    r = ET.fromstring(kysi(url)); time.sleep(paus); return r


def vallafailid(valimine, liik, vahemalt):
    """Valimise failid omavalitsuste kaupa: [(EHAK-kood, xml)]."""
    N = [q['name'] for q in json.loads(kysi(f'{VIS}{valimine}/')) if q['name'].startswith(liik)]
    if len(N) < vahemalt:
        raise RuntimeError(f'{valimine}: faile ainult {len(N)}')
    return [(re.search(r'(\d{4})\.xml$', n)[1], xml(f'{VIS}{valimine}/{n}')) for n in N]


# Lehe erakondade järjekord; üksikkandidaadid on viimased
ERAKONNAD = ['Eesti Reformierakond', 'Eesti Konservatiivne Rahvaerakond', 'Eesti Keskerakond', 'Erakond Eesti 200', 'Sotsiaaldemokraatlik Erakond', 'ISAMAA Erakond', 'EESTIMAA ÜHENDATUD VASAKPARTEI', 'Erakond Parempoolsed', 'Erakond Eestimaa Rohelised', 'KOOS organisatsioon osutab suveräänsusele']


def haaled(valimine):
    """Kehtivad hääled erakondade kaupa: (kuupäev, kogu Eesti, {linn või vald: hääled}). Kandidaatide arve ei salvesta."""
    r = xml(f'{VIS}{valimine}/RESULTS.xml'); E = next(e for e in koik_sildid(r, 'electionResult')); V = {n: [0] * 11 for n in VALLAD}; M = next(q for q in E if silt(q) == 'votesAndMandates'); kokku = [0] * 11
    for q in M:
        t = tekstid(q); kokku[10 if silt(q) == 'independentCandidates' else ERAKONNAD.index(t['name'])] += int(t['votes'])
    if sum(kokku) != int(tekstid(next(q for q in E if silt(q) == 'statistics'))['votes']):
        raise RuntimeError(f'{valimine}: erakondade hääled ei anna kokku kõiki hääli')
    for kood, x in vallafailid(valimine, 'VOTING_RESULT_IN_PARISH_', 78):
        n = koik_sildid(x, 'adminUnitName')[0].text; n = LIIDETUD.get(n, n); n = n if n in V else 'Tallinn'; summa = 0      # Tallinna linnaosad on eraldi failides
        if n == 'Tallinn' and not re.search('linnaosa|^Tallinn', koik_sildid(x, 'adminUnitName')[0].text):
            raise RuntimeError(f'{valimine}: tundmatu omavalitsus {kood}')
        for p in koik_sildid(x, 'party'):
            nimi = tekstid(p).get('partyName'); v = sum(int(t['value']) for w in p if silt(w) == 'votesDistributionRow' for t in map(tekstid, koik_sildid(w, 'votesDistributionCell')) if t['name'] == 'K')
            V[n][10 if nimi in (None, '', 'Üksikkandidaadid') else ERAKONNAD.index(nimi)] += v; summa += v
        kehtivaid = next(int(t['value']) for q in koik_sildid(x, 'totalRow') if tekstid(q)['rowName'].startswith('Kehtivaid') for t in map(tekstid, koik_sildid(q, 'votesDistributionCell')) if t['name'] == 'K')
        if summa != kehtivaid:
            raise RuntimeError(f'{valimine}: {kood} hääled ei klapi')
    return koik_sildid(r, 'electionDate')[0].text, kokku, V


def ringid(V):
    """Ringide keskkohad (L-EST97), mis üksteist ei kata: algavad valla keskelt ja nihkuvad nii vähe kui võimalik. Ringi pind on häälte arv: 100 häält on 1,21 km²."""
    N = []
    for n in VALLAD:
        parim = None
        for q in PIIRID[n]:
            x = y = 0; P = []
            for i in range(0, len(q), 2): x += q[i]; y += q[i + 1]; P.append((x, y))
            s = a = b = 0
            for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]): z = x1 * y2 - x2 * y1; s += z; a += (x1 + x2) * z; b += (y1 + y2) * z
            if parim is None or abs(s) > parim[0]: parim = (abs(s), a / 3 / s, b / 3 / s)
        N.append([parim[1], parim[2], 11 * math.sqrt(sum(V[n]) / 100 / math.pi) * 1.04 + 7, parim[1], parim[2]])
    for _ in range(4000):
        for a in N: a[0] += (a[3] - a[0]) * .004; a[1] += (a[4] - a[1]) * .004
        for i, a in enumerate(N):
            for b in N[i + 1:]:
                dx = b[0] - a[0]; dy = b[1] - a[1]; m = a[2] + b[2]
                if dx * dx + dy * dy >= m * m: continue
                d = math.hypot(dx, dy) or 1; w = a[2] ** 2 / (a[2] ** 2 + b[2] ** 2); k = (m - d) / d * .55
                a[0] -= dx * k * (1 - w); a[1] -= dy * k * (1 - w); b[0] += dx * k * w; b[1] += dy * k * w
    return [[round(360000 + a[0] * 100), round(6370000 + a[1] * 100)] for a in N]


def valimised(kaust):
    """Ei uuene ise: uued valimised tuleb siia juurde kirjutada. read: [linn või vald, ringi x, ringi y, hääled Riigikogu valimistel, hääled Euroopa Parlamendi valimistel], hääled on järjekorras ERAKONNAD ja lõpus üksikkandidaadid; rk ja ep: valimiste päev ja kogu Eesti."""
    a, A, RK = haaled('RK_2023'); b, B, EP = haaled('EP_2024')
    kirjuta(kaust, 'valimised', dict(kuni=b, rk=[a, A], ep=[b, B], read=[[n, *q, RK[n], EP[n]] for n, q in zip(VALLAD, ringid(RK))]), 78)


def osalus(kaust):
    """Kohalike valimiste osavõtt, ei uuene ise. read: [linn või vald, hääletas 2025, valijaid 2025, hääletas 2021, valijaid 2021]."""
    KOOD = {'0784': 'Tallinn', '0250': 'Jõhvi vald', '0637': 'Põhja-Pärnumaa vald', '0806': 'Tori vald', '0514': 'Narva-Jõesuu linn', '0735': 'Sillamäe linn', '0142': 'Antsla vald', '0855': 'Valga vald'}      # koodid, mis on ainult kohalike valimiste failides
    for kood, x in vallafailid('EP_2024', 'VOTING_RESULT_IN_PARISH_', 78):
        KOOD.setdefault(kood, koik_sildid(x, 'adminUnitName')[0].text)
    V = {n: [0] * 4 for n in VALLAD}
    for j, e in enumerate(('KOV_2025', 'KOV_2021')):
        for kood, x in vallafailid(e, 'DETAILED_RESULT_PARISH_', 78):
            n = KOOD[kood]; q = V[LIIDETUD.get(n, n)]
            for t in map(tekstid, koik_sildid(x, 'participationRow')): q[2 * j] += int(t['votedCount']); q[2 * j + 1] += int(t['totalVotersInList'])
    if any(not 0 < q[i] < q[i + 1] for q in V.values() for i in (0, 2)):
        raise RuntimeError('osalus: mõne omavalitsuse arvud on puudu')
    kirjuta(kaust, 'osalus', dict(kuni='2025-10-19', enne='2021-10-17', read=[[n, *V[n]] for n in VALLAD]), 78)


VANUSED = ['16-17', '18-24', '25-34', '35-44', '45-54', '55-64', '65-74', '> 75']


def ehaal(kaust):
    """E-hääletajad kõigil valimistel. read: [liik (KOV, RK, EP), aasta, e-hääletajaid, hääletajaid, valijaid, [e-hääletajaid igas vanuserühmas]], vanemad ees."""
    s = kysi('https://www.valimised.ee/et/valimiste-arhiiv/elektroonilise-haaletamise-statistika').replace('\u2011', '-'); arv = lambda c: 0 if c in ('-', '') else int(re.sub(r'\D', '', c)); T = []
    for t in re.findall(r'<table.*?</table>', s, re.S):
        T.append([[puhas(c) for c in re.findall(r'<t[dh].*?</t[dh]>', r, re.S)] for r in re.findall(r'<tr.*?</tr>', t, re.S)])
    leia = lambda *P: next(({r[0]: r[1:] for r in t[1:]} for t in T if t and t[0][1:1 + len(P)] == list(P)), None)
    A, B, C = leia('Valijate koguarv', 'Hääletajate koguarv'), leia('E-hääletajate arv'), leia(*VANUSED); R = []
    if not (A and B and C) or set(A) != set(B) or set(A) != set(C):
        raise RuntimeError('ehaal: tabelid ei ole enam endise kujuga')
    for k in reversed(A):
        liik, y = k.split(); v = [arv(c) for c in C[k][:8]]; e = arv(B[k][0])
        if liik not in ('KOV', 'RK', 'EP') or sum(v) != e or not 0 < e < arv(A[k][1]) < arv(A[k][0]):
            raise RuntimeError(f'ehaal: {k} arvud ei klapi')
        R.append([liik, int(y), e, arv(A[k][1]), arv(A[k][0]), v])
    kirjuta(kaust, 'ehaal', dict(kuni=str(R[-1][1]), read=R), 15)


RT = 'https://www.riigiteataja.ee/'
# Välislepingute heakskiitmise seadused eraldame pealkirja järgi
VALISLEPING = re.compile(r'ratifitseeri|ühinemis|konventsioon|kokkulep|lepingu |protokoll|heakskiit|põhikirja|denonss', re.I)
OMA = {'Võlaõigusseadus', 'Kollektiivlepingu seadus', 'Töölepingu seadus', 'Halduskoostöö seadus'}
RAKENDUS = re.compile(r'^(Euroopa (Liidu Nõukogu määruse|patentide väljaandmise)).*(rakendamise|kohaldamise) seadus$')
# Ingliskeelsed nimed tulevad Riigi Teatajast. Need on seadused, millel seal kehtivat tõlget ei ole: nimi on meie tõlge
INGLISE = dict(q.split(' = ') for q in '''Aiandus- ja suvilakooperatiivide vara erastamise kohta = On Privatisation of Property of Gardening and Summer House Cooperatives
Balti Pataljoniga seotud välislepingute lõpetamise seadus = Act on Termination of International Agreements Related to the Baltic Battalion
Eesti keskmise palgaga seotud ametipalkade maksmise ajutise korralduse seadus = Temporary Procedure for Payment of Official Salaries Linked to Average Salary in Estonia Act
Elektrituruseadus = Electricity Market Act
Endise kruntrendimaa (obrokimaa) omandisse andmise ja kompenseerimise seadus = Transfer into Ownership and Compensation for Former Rental Plots (Obrok Land) Act
Endiste korteriühingute liikmete korterite tagastamise ja kompenseerimise seadus = Return of and Compensation for Apartments of Members of Former Apartment Associations Act
Endiste omanike õdedele ja vendadele või nende alanejatele sugulastele endise omaniku maal asuvate endise omaniku hoonete ja rajatiste tagastamise seadus = Return of Former Owners’ Buildings and Structures to Their Siblings or Siblings’ Descendants Act
Finantsinspektsiooni seadus = Financial Supervision Authority Act
Ida-Petserimaal ja Narva jõe tagusel Virumaal õigusvastaselt võõrandatud vara tagastamisnõude õiguse püsimise seadus = Preservation of Right to Claim Unlawfully Expropriated Property in Eastern Petseri County and Virumaa beyond the Narva River Act
Kaasomandis oleva elamu mõttelise osa erastamise seadus = Privatisation of Shares in Co-owned Residential Buildings Act
Kindlustusandja kriisi ennetamise ja lahendamise seadus = Recovery and Resolution of Insurers Act
Kindlustustegevuse seadus = Insurance Activities Act
Kriminaalmenetluse seadustik = Code of Criminal Procedure
Maagaasiseadus = Natural Gas Act
Paldiski omavalitsuse korraldamise seadus = Organisation of Local Government of Paldiski Act
Platvormitöö seadus = Platform Work Act
Rahapesu ja terrorismi rahastamise tõkestamise seadus = Money Laundering and Terrorist Financing Prevention Act
Riigihangete seadus = Public Procurement Act
Seadus kohtuväliselt represseeritud ja alusetult süüdimõistetud isikute rehabiliteerimise kohta = Act on Rehabilitation of Extrajudicially Repressed and Wrongfully Convicted Persons
Tsiviilkohtumenetluse seadustik = Code of Civil Procedure
Võlaõigusseadus = Law of Obligations Act
Võlaõigusseaduse, tsiviilseadustiku üldosa seaduse ja rahvusvahelise eraõiguse seaduse rakendamise seadus = Law of Obligations Act, General Part of the Civil Code Act and Private International Law Act Implementation Act
Ühistatud vara maksumuse määramise seadus = Determination of Value of Collectivised Property Act'''.split('\n'))


def seaduse_nimi(nimi, tolge):
    if m := re.fullmatch(r'(\d{4})\. aasta riigieelarve seadus|Riigi (\d{4})\. aasta (teise |kolmanda )?lisaeelarve seadus', nimi):
        return f'{m[1]} State Budget Act' if m[1] else f'{m[2]} {dict(teise="Second ", kolmanda="Third ").get((m[3] or "").strip(), "")}Supplementary Budget Act'
    return tolge or INGLISE.get(nimi, '')


def seaduse_tekst(kood):
    """[sõnu, paragrahve, muudetud mitu korda, vastu võetud aastal, viimati muudetud aastal]. Sõnad on paragrahvide tekstist, ilma numbrite ja lisadeta; üks muutev seadus loeb ühe korra, ka siis, kui see jõustus mitmes osas."""
    r = xml(f'{RT}public-api/api/v1/akt/{kood}/blob-xml', .45); S = []; pg = 0

    def kai(e):
        nonlocal pg
        n = silt(e)
        if n in ('metaandmed', 'muutmismarge', 'aktinimi', 'normtehnmarkus', 'signatuur', 'lisaViide'): return
        pg += n == 'paragrahv'; S.append(e.text or '')
        for q in e: kai(q); S.append(q.tail or '')
    for q in r: kai(q)
    paev = lambda e: next(((q.text or '')[:10] for q in e.iter() if silt(q) == 'aktikuupaev'), ''); V = koik_sildid(r, 'vastuvoetud'); M = {}
    for m in (q for q in r if silt(q) == 'muutmismarge'):
        a = next((q.text for q in m.iter() if silt(q) == 'aktViide' and q.text), None) or ''.join(''.join(q.itertext()) for q in m if silt(q) == 'avaldamismarge') or paev(m); M[a] = max(M.get(a, ''), paev(m))
    return [len(re.findall(r'[^\W\d_]{2,}', re.sub(r'<[^>]+>', ' ', ' '.join(S)))), pg, len(M), int((paev(V[0]) if V else '')[:4] or 0), int(max((v for v in M.values() if v[:4] <= str(TANA.year)), default='')[:4] or 0)]  # Riigi Teatajas on ka vigaseid kuupäevi (2205)


def tolked():
    """Seaduste ingliskeelsed nimed Riigi Teatajast: {eestikeelse teksti number: nimi}. Otsingu järjekord võib lehtede vahel muutuda ja mõni rida jääb siis vahele, seepärast käime otsingu läbi mitu korda, kuni kõik read on käes."""
    T, K = {}, set()
    for _ in range(6):
        i = 0
        while True:
            keha = {'general': {'searchText': '', 'searchText2': '', 'logicalOperator': 'AND', 'morphSearch': False, 'searchInTitle': True, 'searchInText': False, 'searchAfter': i}, 'precise': {'reportIssuerAndTypeList': [], 'inForceDate': f'{TANA}T00:00:00+02:00', 'status': 'IN_FORCE'}}
            d = json.loads(kysi(f'{RT}public-api/api/v1/en/search', keha)); K.update(q['id'] for q in d['results']); i += len(d['results']); time.sleep(.6)
            T.update({str(q['connectedTranslationId']): puhas(q['title']) for q in d['results'] if q['reportType'] == 'act'})
            if i >= d['all'] or not d['results']: break
        if len(K) >= d['all']: break
    return T


def seadused(kaust):
    """Kehtivad seadused. read: [Riigi Teataja number, nimi, nimi inglise keeles ('' kui ei ole), sõnu, paragrahve, muudetud mitu korda, vastu võetud, viimati muudetud]; valis: mitu välislepingu heakskiitmise seadust veel kehtib. Teksti loeme uuesti ainult siis, kui seadus on vahepeal muutunud."""
    L, p = [], 1
    while True:
        d = json.loads(kysi(f'{RT}api/oigusakt_otsing/1/otsi?leht={p}&limiit=100&dokument=seadus&kehtiv={TANA}&kehtivKehtetus=false&mitteJoustunud=false&tekst=terviktekst')); L += d['aktid']; n = d['metaandmed']['kokku']; time.sleep(.5)
        if len(L) >= n or not d['aktid']: break
        p += 1
    T = tolked()
    nimi = lambda a: puhas(a['pealkiri']); S = [a for a in L if not VALISLEPING.search(a['pealkiri']) or nimi(a) in OMA or RAKENDUS.search(nimi(a))]
    if len(L) < 900 or not 350 <= len(S) <= 450 or len(T) < 150:      # aasta alguses jõustub palju muudatusi ja nende tõlkeid veel ei ole: siis jääb alles eelmine tõlgitud nimi
        raise RuntimeError(f'seadused: loend on imelik ({len(L)}, {len(S)}, {len(T)})')
    V = {q[0]: q for q in vana(kaust, 'seadused').get('read', [])}; EN = {q[1]: q[2] for q in V.values()}; R = []
    for a in S:
        k = str(a['globaalID']); n = nimi(a); R.append([k, n, seaduse_nimi(n, T.get(k)) or EN.get(n, ''), *(V[k][3:] if k in V and V[k][7] <= TANA.year else seaduse_tekst(k))])
    if any(q[3] < 5 or not 1900 < q[6] <= TANA.year or q[7] > TANA.year for q in R):
        raise RuntimeError('seadused: mõne seaduse tekst või aasta on puudu')
    R.sort(key=lambda q: -q[3]); kirjuta(kaust, 'seadused', dict(kuni=TANA.isoformat(), valis=len(L) - len(S), read=R), 350)


# Rahvaalgatused, mis on üle vaadatud: algatuse tunnuse algus | teema | põhjus, miks pealkirja ei näita | meie lühike sõnastus | sama inglise keeles | pealkirja tõlge.
# Teemad: 0 loomad, 1 loodus, 2 lapsed ja pere, 3 kool, 4 tervis, 5 raha ja töö, 6 riik ja valimised, 7 muu. Uus algatus, mida siin ei ole, läheb teemasse „muu“ ja selle pealkirja ei näita, kuni see rida on lisatud.
ALGATUSED = {q[0]: q[1:] for q in (r.split('|') for r in '''\
7dfc7a01|5||Toidu käibemaksu vähendamine|Lower VAT on food|Initiative to lower the VAT rate on food
16488f41|5||Automaksu vastu|Against the car tax|Petition against introducing a car tax
842dac27|2||Perekonnaseaduse muutmine|Changing the Family Law Act|Petition to amend the Family Law Act
5dbd52d7|6|nimi|||
af57e807|6|nimi|||
eda30783|2||||Children must not be where the state saves money
9bcf7b4c|6|nimi|||
6ef02b9c|0||Kanade puurispidamise lõpetamine|Ending caged hen farming|Let us end the keeping of hens in cages in Estonia
07082803|2||Abielu määratluse säilitamine|Keeping the definition of marriage|Leave the definition of marriage unchanged
a096342b|4||Noorte koroonavaktsineerimise peatamine|Stopping the Covid vaccination of young people|Stop the mass Covid-19 vaccination of children and young people (under 25)
9dce564c|0||Loomade heaolu seadusemuudatused|Law changes on animal welfare|Let us stop the anti-animal bill and demand law changes that respect animal welfare
0a9bd719|5||Kütuse hinnatõusu leevendamine|Easing the rise in fuel prices|We demand relief measures to curb the rise in fuel prices
2fba409c|6|nimi|||
7e9d7fc3|5||Abordivastase liikumise rahastamise vastu|Against funding an anti-abortion movement|No to giving discretionary state grants to the anti-abortion movement
a31c8661|2||Lastevastaste seksuaalkuritegude aegumise kaotamine|No time limit for sexual crimes against children|Remove the limitation period for sexual crimes against children and set compensation for victims
4af921c8|2||||Every child matters
8305157a|7||Nursipalu harjutusväljaku laiendamise vastu|Against expanding the Nursipalu training area|No to expanding the Nursipalu training area
0af8e9f7|0||Koerte ketis pidamise keelamine|Banning the chaining of dogs|Let us ban keeping dogs on a chain
4696e828|0||Koerte keti otsas pidamise vastu|Against keeping dogs on a tether|Let us stop the legalisation of keeping dogs on a two-metre chain
ebf7b792|4||Koroonapiirangute vastu|Against the Covid restrictions|The Covid measures are not justified. It is time to return to normal life
e0bccd13|6||Erakorralised valimised|Early elections|Estonia needs early elections
38ad17ba|7||Elektritõukeratas alles 18-aastaselt|E-scooters only from the age of 18|Ban people under 18 from riding electric scooters
5c773cdd|2||Peretoetuste muutmine|Changing family benefits|Make family benefits fair
b358b3a7|3||Tasuta kõrghariduse säilitamine|Keeping higher education free|Keeping higher education free of charge
be0645d0|1||Metsade püsimist tagav seadus|A law that keeps forests standing|We demand a law that keeps forests standing – forests are for passing on
84efbff9|0||Loomakaitseseaduse muutmine|Changing the Animal Protection Act|ENOUGH! Initiative to amend the Animal Protection Act and related laws
fca656d5|6|nimi|||
09320388|0||Pürotehnika müügi keelamine eraisikutele|Banning the sale of fireworks to private persons|Enough of animal suffering and pointless banging! Let us ban the sale of fireworks to private persons in Estonia
a1dc806b|4||Maailma Terviseorganisatsiooni meetmete vastu|Against World Health Organization measures|NO to applying the WHO’s coercive measures
9a805471|0||Karusloomafarmide keelamine|Banning fur farms|Ban fur farms in Estonia
9354f80a|2||Perekonnaseaduse muutmise vastu|Against changing the Family Law Act|Petition not to amend the Family Law Act
2356b0bf|3||||Choose Estonian education
258d32ab|0||Pesitsusrahu looduskaitseseadusesse|A nesting season truce in the Nature Conservation Act|A mandatory nesting season truce in the Nature Conservation Act
b3cdad6d|0||Karmim karistus loomade piinamise eest|Harsher punishment for cruelty to animals|We demand harsher punishment for those who torture animals
a04ba875|5||Töölepingu seaduse muudatuste vastu|Against changes to the Employment Contracts Act|STOP the changes to the Employment Contracts Act
5bc29033|1||Saesaare paisjärve säilitamine|Keeping the Saesaare reservoir|Yes to keeping the Saesaare reservoir in Taevaskoja
90c32a98|0||Suurkiskjate arvukuse piiramine|Limiting the number of large carnivores|Appeal to bring the number of large carnivores under control
16451bdd|7||29. jaanuar riigipühaks|29 January as a public holiday|Slacking Day – let us make 29 January a public holiday
d30ec542|7||Ilutulestiku piiramine|Restricting fireworks|Restricting the use and sale of fireworks – for the good of people, animals and the environment
43efa757|3||Erivajadustega laste õpetajate kaitse|Protecting teachers of children with special needs|Petition to protect teachers of children with special needs
c989e806|2||Laste kaitse seksuaalkuritegude eest|Protecting children from sexual crimes|Let us protect children from sexual offenders
d83b7c4c|4||5G ohutuse piirnormid|Safety limits for 5G|Standing for Life: we demand safe exposure limits for 5G and long-term studies by the technology …
ee8fdc7f|5||Menstruaaltoodete käibemaksu kaotamine|No VAT on menstrual products|Make menstrual products VAT-free
3a07794d|1||Tuulikute vastu|Against wind turbines|An Estonia free of wind turbines
abd8c0e8|0||||Let us ban zoophilia in Estonia
dea02c0b|4||Rahvusvahelise pandeemialepingu vastu|Against the international pandemic agreement|Estonia must say ‘NO’ to the WHO’s so-called pandemic agreement
647fbd93|1||Sõrve looduskaitseala toetuseks|In support of the Sõrve nature reserve|Appeal in support of the Sõrve nature reserve in Harju county
84629339|4||Suitsuvabad kortermajad|Smoke-free apartment buildings|Creating a healthy, smoke-free environment in apartment buildings
b7054810|7||Kopli päästekomando säilitamine|Keeping the Kopli rescue station|Let us stop the closure of the Kopli rescue station
4efc5b6c|6||Piiriületus Venemaaga perekondlikel põhjustel|Crossing the border with Russia for family reasons|Proposal to keep border crossing between Estonia and Russia possible for family and humanitarian reasons
15858243|1||Kodumetsade kaitse|Protecting local forests|Public appeal to protect our home forests
ad48d189|2||Abielu mõiste säilitamine|Keeping the meaning of marriage|Do not change the meaning of marriage
18ed2a35|7||Süüvõime vanusepiiri alandamine|Lowering the age of criminal responsibility|Lower the minimum age of guilt to 12 so that the beatings in Pärnu county do not happen again
405c5e66|5||Energiabörsidelt lahkumine|Leaving the power exchanges|Petition on leaving the energy exchanges
fcdcbfc2|6|nimi|||
7a6f9e45|6||Riigikogu liikmete palga vähendamine|Cutting the pay of members of parliament|Cut the pay of members of the Riigikogu by half
ca1d32fd|6||Erakorralised valimised 2023|Early elections in 2023|We demand early elections in 2023
40bed752|1||Lageraiete lõpetamine|Ending clear-cutting|Make clear-cutting history
17606d1b|6|nimi|||
a3eaed0b|4||Tasuta menstruaaltarvikud noortele|Free menstrual products for young people|Free menstrual products for young people
d6c72042|6||Istanbuli konventsioonist lahkumine|Leaving the Istanbul Convention|We demand that Estonia leave the Istanbul Convention
1876af15|6||E-hääletuse tulemuste avalikustamine|Publishing the results of the e-vote|Publishing the results of the e-vote in the Riigikogu elections
d7416c17|2||Sõnaline perevägivald|Verbal domestic violence|With the power of words against domestic violence
29e7d4cf|6||E-hääletamise vastu|Against electronic voting|No to electronic voting
d8f30605|6||||We demand an immediate end to the sanctions policy forced on Estonia by the European Union
98e75341|0||||Cat welfare cannot be ensured with magic numbers – base the new rules on science
a8d79371|5||||Organic food must become cheaper! We want a 9% VAT rate for certified organic food
343fa0e9|1||||The use of glyphosate must be banned in Estonia
1685ffbe|5||||No VAT on medicines bought with donors’ support
a1b304c3|6|nimi|||
6d839fa1|6|nimi|||
437506e9|6|nimi|||
7a559362|2||||Fix the health insurance benefits after parental benefit
d9aa6851|3||Riigieksamid vabatahtlikuks 2021. aastal|State exams voluntary in 2021|Hold the 2021 state exams only if pupils want and choose to
dbe5cd08|7||||Signing the Rail Baltica agreement between the Baltic states on 31 January is unacceptable in its present form
92cc16ee|0||||Help end the legal slaughter of waterfowl
ecfed7ca|4||||Support persons should work under an employment contract
94a81c62|4||||To the government, in support of people with disabilities and reduced working ability
c02ecd57|6|nimi|||
abe003f2|6||||Stop the proceedings on the bill amending the Churches and Congregations Act and involve … in amending the law
921fe2f6|2||||A business ban for people who owe child support
574c7dc7|5||||Reform the second pension pillar payouts: the most benefit from collected savings
4c7addf1|6|nimi|||
e1c1d544|1||||For healing the living environment of the Väike väin strait
fce1cf83|6|nimi|||
15096193|1||||Forest appeal
2312afeb|1||||Public appeal to protect nature reserves
9fe50a8b|1||||A climate-neutral Estonia by 2035
0d1269f4|4||||Let us legalise euthanasia in Estonia
3c67e809|3||Üliõpilaste Eestisse jäämine|University students staying in Estonia|Please help university students stay in Estonia
eecb2a3a|7||||We support the Võro people’s wish to keep their native culture and living environment
abc7a6e2|7||||Let us stop Rail Baltica
d7ac082b|7||||We demand official recognition and protection of the rights of the indigenous peoples living in Estonia
6ba56e44|3||||Please make sure that strong rural schools and country life survive
7e133f46|4||||Let us ban disposable e-cigarettes in Estonia
c8fa05a9|7||||A category B driving licence already at 17
d400bf12|1||||For the protection of the flying squirrel and forests
77f4a769|3||||Rules on the use of smart devices in Estonian schools that support children
5ce29a7e|0||||Updating the policy on managing and hunting brown bears
2e903761|6||||We demand direct elections of the president of the Republic of Estonia
5b0406df|7||||Fireworks without victims
91937a54|1||||The state must take the pressure to log off the State Forest Management Centre
6593d6a9|6||||Repeat elections in 2023
f1700dae|3||||Public appeal on the funding of Estonian research and Estonian studies
8fc08ceb|6||||Petition to the Riigikogu to abolish e-voting
cd493a22|6|nimi|||
78ba564c|1||||Ban the growing of GMO crops in Estonia
df32a6a8|7||||A 30 € ceiling on parking fines
bd07065b|6||||End e-voting – it conflicts with international law and the Constitution of the Republic of Estonia
fc745635|0||||An animal is not a thing! Its place is not on a shop shelf
9e35878f|5||||The government must ensure cheap electricity
d6aee9ff|6||||Estonia’s duty to prevent genocide in Gaza
bb77e9b8|1||||A national special spatial plan: wind farms with 290-metre turbines in Viimsi, Kakumäe, Tabasalu …
390ba3c6|7||||Fireworks only at New Year
2f04ccc3|0||||Lower or no VAT on the veterinary costs of non-profits that rescue animals
899aad7c|6||||EXIT – Estonia ends its membership of the European Union
fdb8a336|0||||Make microchipping and registering cats and ferrets mandatory
6147196f|4||||A more humane assessment of disability
ca830cd4|6|nimi|||
3ebf9f2c|3||||Initiative to support the sustainability of Estonia’s teachers
1f1c0197|7||||Victims’ rights must be better protected
4c3ac6fa|1||||We demand fair compensation for nature conservation restrictions
711a49f4|6|nimi|||
aadaa018|6|nimi|||
d7b531a7|6||||Petition to protect freedom of speech
8bb3cd3b|6||||We demand that the government withdraw bill 165 SE*
0924566f|1||||Let us keep Alutaguse’s nature – we support enlarging the national park
7ad8d4b9|3||||Putting the funding of higher education and research in order
9880e724|4||||No to criminalising HHC
baffbc8f|4||||Let us make the Health Insurance Act fairer
c884586a|7|sobimatu|Rootsi vangide Tartusse toomise vastu|Against bringing Swedish prisoners to Tartu|
4984c82b|6|nimi|||
5febcb88|1||||Extending producer responsibility to cigarette butts as hazardous waste
cde86956|4||||Medical cannabis must be made truly available to patients
3b4d1a70|4||||Let us stop 5G
91653f27|6||||Estonia is not a nuclear testing ground
02bbff06|5||||We demand that VAT on all food sold be set to 0% immediately
577b124d|4||||Legalising and regulating cannabis for adults in Estonia
42880cae|7||||Let us tax fireworks to support volunteer rescuers
11eb4677|6||||Estonia supports the statehood of Palestine
45e4bd65|5||||Yes to savings and loan associations, no to foreign banks
c6d75f36|7||||We demand state recognition and protection of the rights of the indigenous people of Saaremaa
373edf9a|7||||For the protection of Estonia
b1c60e41|6||||The question of staying in the European Union should go to a referendum
4bed7bbb|5||||Senior officials can also manage on a smaller salary
6b5b1c4f|7||||Rail Baltica – elected ones, listen to the voters, do not take decisions that destroy our land
9b60d657|6||||Declaration: we refuse to go to war against Russia if the regime sends attacking forces to Ukraine, interfering …
9ac95925|1||||Petition for a referendum: should clear-cutting be banned in Estonia?
3d774678|7||||Let us ban food shops from throwing away edible food
20bfdc55|7||||New train stops in Tallinn sooner
489a826e|3||||Let us keep pupils’ workload reasonable
bba06bbf|7||||Make traffic safer for cyclists
629c0574|5||||We demand an end to the financial cancelling of Estonians
3ab89872|1||||Estonia’s natural landscape must not fall victim to the military – a defence industry park belongs in an industrial area
b5e0d73e|6||||A party must be punished for corruption offences with compulsory dissolution
da4e8071|3||||An appeal by upper secondary school pupils
536d40a4|2||||We demand that the marriage equality act be repealed
c6b17445|7||||Parking of electric scooters is dangerous and needs rules in the Traffic Act
059ea23f|4||||Proposals to the Riigikogu for better regulation of the cannabis market
1c2ca45a|3||||The Estonian school is the home of the Estonian language
8c6f46cb|6||||We demand that Estonian airspace be closed to military manoeuvres
200aa342|3||||Make state exams voluntary
a08b0550|6|nimi|||
6b4357a8|4||||All Covid deaths must be given an expert analysis
f4e4591a|4||||Let us stop treating vaping the same as smoking
6e750bf6|6||||We demand that international law be followed and warfare ruled out on the lands of Estonia’s indigenous peoples
71489fa0|3||||Let us send Ukrainian children to Estonian-language schools
0b1498e0|6||||All monuments to the Soviet Union and the Red Army must be removed from Estonia’s public space
39d06717|6||||Let property owners apply for visas and enter Estonia to look after and maintain their …
30a38bd7|7||||A B1 level Estonian requirement for taxi drivers
51bc483c|6||||Petition to secure the constitutional order. No early voting or e-voting
69a6f5f2|7||||Let us stop Rail Baltica and set up a committee of inquiry as in Latvia
4810be27|7||||We demand that, when the search for a missing person begins, the state use all available resources AT ONCE …
ed6b7d1e|6||||Petition for a social contract
cb1de61f|7||||Stricter conditions for the early release of people who committed serious violent and sexual crimes
b0d7c521|4||||We demand a stop to installing 5G technology in Estonia
0318c51b|7||||Estonian Sign Language Day as a flag day
ccb41083|4||||A care worker deserves decent pay
623d03dd|1||||Let us save the forests of Narva-Jõesuu
a47c4ae4|4||||Children’s mental health matters more than sorting them by vaccination
cbe55603|2||||IN DEFENCE OF THE PRIVILEGE OF THE FAMILY – marriage is a voluntary union of one man and one woman
751a81e4|2||||Let us protect a child’s right to both parents
fa89b530|6||||No to taking away the voting rights of Russian and Belarusian citizens
d2ed44ce|7||||For the protection of the Estonian flag
da6a192e|7||||Let us raise the wreck of the ferry Estonia
f13eb6d7|4||||Estonia needs a cannabis reform
5ec605ca|6||||Dissolve the Estonia–Israel parliamentary group in its present form, which in its work has put foreign …
51b78f52|1||||To amend the Earth’s Crust Act and keep quarries away from homes
1ac7db77|6||||We demand the complete abolition of e-voting
8a31585f|6||||End the handing out of discretionary grants in the Riigikogu
e05abc15|1||||Estonia needs a strategy for leaving oil shale energy
6ed053b6|7||||The building of Rail Baltica must be stopped to spare Estonia’s nature and avoid new tax rises
43709921|5||||Affordable electricity for all people in Estonia
78d2b66a|7|sobimatu|Kolme sõna tagasi toomine sõnaraamatusse|Bringing three words back into the dictionary|
e3e1e548|0||||No to begging with pets
d1c9a73c|4||||Petition to ease the punishments for drug use
7b9ecdfa|6||||Make e-voting observable
993c5c6e|6|nimi|||
5140419e|7||||Let us add a public holiday: a day off when a national or public holiday falls on a weekend
abec4b5e|6|inglise|Iseseisvuspäeva vastuvõtu külalised|Guests at the Independence Day reception|
6b8e7472|4||||Creating long-term care insurance
19d66359|3||||Proposal to hold a referendum on adding religious studies to the compulsory … of basic and upper secondary schools
a27b8758|4||||Let us stop the spread of masks containing toxic substances in Estonia
84b1d496|7||||Help complete and preserve the Linnahall mural
c132dd42|1||||Let us breathe! Appeal by the residents of Kohtla-Järve to the Riigikogu
40510730|6||||Let us stop the bill amending the Media Services Act
54b094a1|1||||Clean electricity by 2035
d9331c15|6||||Are the shell millions the tip of the iceberg? We demand a Riigikogu committee of inquiry
de34eefe|6||||Petition on the voting rights of foreign citizens and stateless persons permanently living in Estonia …
1b7e387d|6|nimi|||
8ab5d7d8|1||||Stopping the building permit of the oil plant
9716c7d0|6||||Stop funding from the state budget for parties with a valid criminal conviction
1922fa62|6|nimi|||
5561b1fd|1|vene|Kohtla-Järve õhk|The air in Kohtla-Järve|
0c69b154|2||||Repeal the same-sex act and section
768ad601|5||||Prices are rising and Estonians are forced to stand in queues for support en masse – what next?
9d1440ff|6||||Legalise early local elections called by residents
eb48df38|1||||Let us protect the Estonian sea together! Let us ban ship-to-ship transfers in Estonian waters
348ebe4d|7||||Remove dangerous drivers from traffic
c79c1938|5||||On studying the feasibility and effects of an unconditional basic income (citizen’s wage) in Estonia
07977bbe|1||||Stopping the enlargement of the Laidevahe nature reserve. Changing the Nature Conservation Act – local traditions …
ebe8c91a|6||||Change to the Aliens Act: easier conditions for the spouses and family members of Estonian citizens …
e2c0809f|7||||A new smooth surface for the Võru–Valga road
db3d09d6|7||||The Patarei sea fortress is in danger
6f423f98|3||||The chance for foreign students and workers to study and work in Estonia
a35a236d|0||||Ending the obligation to put pets down and changing the term ‘stray animal’
7465c596|5||||Let us introduce a 32-hour working week without cutting pay
1c733986|7||||Make the aspirations of Noor-Eesti (Young Estonia) compulsory reading for members of the Riigikogu
203c6a82|3||||Let us give school communities more rights
ccda0d78|6|inglise|Lähisugulaste riiki lubamine|Letting close relatives into the country|
e869d161|5||||LET’S DO IT! Let us give Estonians working in Finland in CONSTRUCTION and every other field the chance to fill …
932683cb|6||||Restoring round-the-clock opening for pedestrians at the Narva–Ivangorod border crossing
a9b9a6e6|1||||Ending the lowering of the water level of the Tarvastu reservoir and keeping the lake
c5102043|1||||Put the European eel under protection'''.split('\n') if r)}
FAAS = {'sign': 0, 'parliament': 1, 'government': 1, 'done': 2}
NIMED = {q.lower(): q for q in 'HHC WHO 5G Eesti Eestis Venemaa Valgevene Rail Baltic Euroopa Narva Riigikogu Kohtla-Järve Saesaare'.split()}


def pealkiri(s):
    """Algataja pealkiri: ilma ümbritsevate jutumärkide, venekeelse lõpu ja läbiva suurtäheta, pikk pealkiri lühendatud."""
    s = re.sub(r'[А-яЁё][^A-Za-z]*$', '', re.sub(r'\s+', ' ', s)).strip().lstrip('"“”„').strip(); s = re.sub('“?STOPP”', 'STOPP', s).rstrip('.*,!“”" ')
    if sum(q.isupper() for q in s) > .5 * sum(q.isalpha() for q in s):
        s = s.lower(); s = s[:1].upper() + s[1:]; s = re.sub(r'\bbalti(cu)?\b', lambda m: 'Balti' + (m[1] or ''), re.sub(r'\btaevaskoja', 'Taevaskoja', re.sub(r'[\w-]+', lambda m: NIMED.get(m[0], m[0]), s)))
    s = re.sub(r'„([^“”„]*)[“”]', r'‚\1‘', re.sub(r'“([^“”„]*)“', r'„\1“', s).replace('Ei" ', 'Ei ').replace(' - ', ' – ').replace('"', '')); s = re.sub('[„“”](?=$)', '', s)
    return s if len(s) < 110 else s[:104].rsplit(' ', 1)[0] + ' …'


def rahvaalgatus(kaust):
    """Riigikogule mõeldud algatused. read (vähemalt 1000 allkirja): [allkirju, teema, tähtaeg (aasta ja selle osa), seis, põhjus, miks pealkirja ei näita, pealkiri, meie sõnastus, sõnastus inglise keeles, pealkirja tõlge]; seis: 0 kogutakse, 1 Riigikogus, 2 lõppenud, 3 tähtaeg möödas ja edasi saatmata; vahem: [allkirju, tähtaeg] ülejäänute kohta."""
    r = urllib.request.Request('https://rahvaalgatus.ee/initiatives', headers={'User-Agent': 'avaandmete-uuendaja', 'Accept': 'application/vnd.rahvaalgatus.initiative+json; v=1'})
    with urllib.request.urlopen(r, timeout=90) as v: D = [q for q in json.load(v) if q['for'] == 'parliament' and (q['signatureCount'] or 0) > 0 and q['phase'] in FAAS]
    R, vahem, uusi = [], [], 0
    for q in sorted(D, key=lambda q: -q['signatureCount']):
        n, t = q['signatureCount'], q.get('signingEndsAt') or ''; aeg = round(int(t[:4]) + (int(t[5:7]) - .5) / 12, 2) if t else 0
        if n < 1000: vahem.append([n, aeg]); continue
        uusi += q['id'][:8] not in ALGATUSED; teema, kood, oma, oma_en, en = ALGATUSED.get(q['id'][:8], ['7', 'vaatamata', '', '', '']); f = FAAS[q['phase']]
        R.append([n, int(teema), aeg, 3 if f == 0 and t < TANA.isoformat() else f, kood, '' if kood else pealkiri(q['title']), oma, oma_en, '' if kood else en])
    print(f'rahvaalgatus: üle vaatamata {uusi}'); kirjuta(kaust, 'rahvaalgatus', dict(kuni=TANA.isoformat(), vahem=vahem, read=R), 220)


# Fraktsioonide lühikesed nimed lehel; tundmatu fraktsioon jääb ametliku nimega
FRAKTSIOONID = {'Eesti 200 fraktsioon': 'Eesti 200', 'Eesti Keskerakonna fraktsioon': 'Keskerakond', 'Eesti Konservatiivse Rahvaerakonna fraktsioon': 'EKRE', 'Eesti Reformierakonna fraktsioon': 'Reformierakond', 'Isamaa fraktsioon': 'Isamaa',
                'Sotsiaaldemokraatliku Erakonna fraktsioon': 'Sotsiaaldemokraadid', 'Fraktsiooni mittekuuluvad Riigikogu liikmed': 'Fraktsioonita'}
HAAL = ['POOLT', 'VASTU', 'ERAPOOLETU', 'EI_HAALETANUD', 'PUUDUB']


def saadikute_haaled(kaust, R, tunnused):
    """Kes kuidas hääletas: dict(fraktsioonid=[[ametlik nimi, nimi lehel, ametlik nimi inglise keeles]], saadikud=[[nimi, [[mitmendast hääletusest alates, fraktsiooni number, vahetuse kuupäev]], häälte rida]]).

    Häälte reas on iga hääletuse kohta üks märk samas järjekorras kui `R`: 0–4 nagu HAAL, tühik või rea lõpp = ei olnud siis Riigikogu liige.
    Küsib ainult hääletusi, mida kausta ega repo failis veel ei ole. Pooleli jäänud töö on failis riigikogu-pooleli.json ja järgmine kord jätkab sealt; kui kõik on käes, see fail kustub."""
    pooleli = os.path.join(kaust, 'riigikogu-pooleli.json'); piir = time.time() + 240; sama = lambda d: next((i for i, (a, b) in enumerate(zip(d['read'], R)) if [a[0], a[1], a[3]] != [b[0], b[1], b[3]]), min(len(d['read']), len(R)))
    alus = max((d for d in (vana(kaust, 'riigikogu'), vana(kaust, 'riigikogu-pooleli'), vana(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/andmed'), 'riigikogu')) if d.get('saadikud')), key=sama, default=None); n = sama(alus) if alus else 0; F = alus['fraktsioonid'] if n else []
    S = {nimi: [[q for q in fr if q[0] < n], rida[:n]] for nimi, fr, rida in alus['saadikud']} if n else {}; S = {k: v for k, v in S.items() if v[1].strip()}; print(f'riigikogu: hääled olemas {n}, puudu {len(R) - n}', flush=True)
    seis = lambda i: dict(read=[q[:4] for q in R[:i]], fraktsioonid=F, saadikud=[[k, fr, rida.rstrip()] for k, (fr, rida) in S.items()])
    def salvesta(i):
        with open(pooleli + '.uus', 'w', encoding='utf-8') as f: json.dump(seis(i), f, ensure_ascii=False, separators=(',', ':'))
        os.replace(pooleli + '.uus', pooleli)
    i = n
    try:
        for i in range(n, len(R)):
            if time.time() > piir: raise RuntimeError(f'riigikogu: hääli on {i} hääletusest {len(R)}, järgmine kord jätkab')
            kysin = lambda keel: rk(f'votings/{tunnused[i]}', lang=keel)['voters']; V = kysin('et')
            H = {re.sub(r'\s+', ' ', v['fullName']).strip(): (re.sub(r'\s+', ' ', v['faction']['name']).strip(), HAAL.index(v['decision']['code'])) for v in V}; loetud = collections.Counter(h for _, h in H.values())
            if len(V) != 101 or len(H) != 101 or [loetud[k] for k in range(5)] != R[i][3]: raise RuntimeError(f'riigikogu {R[i][0]}: nimelised hääled ei klapi koguarvudega')
            if uued := {f for f, _ in H.values()} - {f[0] for f in F}:
                inglise = {v['faction']['uuid']: v['faction']['name'].strip() for v in kysin('en')}; F += [[f, FRAKTSIOONID.get(f, f), next(inglise[v['faction']['uuid']] for v in V if v['faction']['name'].strip() == f)] for f in sorted(uued)]
            for nimi, (f, h) in H.items():
                q = S.setdefault(nimi, [[], '']); q[1] = q[1].ljust(i) + str(h); f = next(k for k, x in enumerate(F) if x[0] == f)
                if not q[0] or q[0][-1][1] != f: q[0].append([i, f])
            if i % 10 == 9: salvesta(i + 1)
    except Exception:
        if i > n: salvesta(i)
        raise
    # Fraktsiooni vahetuse päev on liikmete andmetes: esimene hääletus uues fraktsioonis võib olla nädalaid hiljem
    if muutus := [(k, fr, j) for k, (fr, _) in S.items() for j in range(1, len(fr)) if len(fr[j]) < 3]:
        L = {re.sub(r'\s+', ' ', q['fullName']).strip(): q['factions'] or [] for q in rk('plenary-members', membership=max(q['number'] for q in rk('memberships') if q['startDate'] <= R[-1][0]), status='ALL')}
        for k, fr, j in muutus:
            P = [v['membership']['startDate'] for v in L.get(k, []) if re.sub(r'\s+', ' ', v['name']).strip() == F[fr[j][1]][0] and R[fr[j][0] - 1][0] <= v['membership']['startDate'] <= R[fr[j][0]][0]]
            if P: fr[j] = [*fr[j][:2], min(P)]
        print('riigikogu: vahetuse päev teadmata', sum(len(fr[j]) < 3 for _, fr, j in muutus))
    if os.path.exists(pooleli): os.remove(pooleli)
    d = seis(len(R)); d.pop('read'); print('riigikogu: saadikuid', len(S), 'fraktsiooni vahetanud', sum(len(v[0]) > 1 for v in S.values())); return d


def riigikogu(kaust):
    """Read: [kuupäev, eelnõu nimi, nimi inglise keeles, [poolt, vastu, erapooletu, kohal ei hääletanud, puudus], tulemuse põhjus 1–4]; lisaks saadikute hääled (`saadikute_haaled`).

    Jooksva aasta avalikud lõpphääletused; kui sama eelnõu lõpphääletus tehti samal päeval uuesti, siis esimene tühistati ja loeme ainult viimast. `salajasi` on salajaste lõpphääletuste arv (ametisse nimetamised). Aasta algul, kui neid on alla 50, eelmine aasta. Põhjus: 1 poolt oli rohkem kui vastu, 2 poolt oli vähemalt 51, 3 ei, sest vaja oli 51, 4 ei, sest poolt ei olnud rohkem.
    Ingliskeelseid nimesid allikas ei anna: need on failis käsitsi ja jäävad alles, uue eelnõu juures on tühi ja leht näitab eestikeelset nime."""
    enne = vana(kaust, 'riigikogu').get('read', []); inglise = {q[1]: q[2] for q in enne}; tuntud = {(q[0], q[1], tuple(q[3])): q[4] for q in enne}
    for aasta in (TANA.year, TANA.year - 1):
        L = []
        for k in range(1, 13):
            if datetime.date(aasta, k, 1) > TANA: break
            for s in rk('votings', startDate=f'{aasta}-{k:02d}-01', endDate=f'{aasta}-{k:02d}-{calendar.monthrange(aasta, k)[1]}', lang='et') or []:
                L += [v for v in s['votings'] if v['description'] == 'Lõpphääletus']
        salajasi = sum(v['type']['code'] != 'AVALIK' for v in L); L = [v for v in L if v['type']['code'] == 'AVALIK']
        if len(L) >= 50: break
    viimane = {((v.get('relatedDraft') or {}).get('uuid') or v['uuid'], v['startDateTime'][:10]): v['uuid'] for v in sorted(L, key=lambda v: v['startDateTime'])}; print('riigikogu: tühistatud', len(L) - len(viimane)); L = [v for v in L if v['uuid'] in viimane.values()]
    R, tunnused, umbusaldusi = [], [], 0
    for v in sorted(L, key=lambda v: v['startDateTime']):
        e = v.get('relatedDraft') or {}; paev = v['startDateTime'][:10]
        if not e.get('uuid'): umbusaldusi += 1; continue      # umbusaldushääletusel eelnõu ei ole
        t = re.sub(r'\s+', ' ', e['title'] or '').strip(); m = re.match(r'Riigikogu (?:otsus|avaldus) ?[„"“](.*?)[“”"]?$', t); t = m[1] if m else t
        t = re.sub(r'[„"“”«»]', '', re.sub(r'^Ettepaneku tegemine Vabariigi Valitsusele ?', 'Ettepanek valitsusele ', t)).strip()
        s = [v['inFavor'], v['against'], v['neutral'], v['abstained'] - v['absent'], v['absent']]      # „abstained“ sisaldab ka puudujaid
        if sum(s) != 101 or min(s) < 0: raise RuntimeError(f'riigikogu {paev}: saadikuid kokku {sum(s)}')
        pohjus = tuntud.get((paev, t, tuple(s)))
        if not pohjus:
            d = rk(f"volumes/drafts/{e['uuid']}", lang='et'); vastu = {'VASTU_VOETUD': 1, 'TAGASI_LYKATUD': 0}.get(d.get('activeDraftStage'))
            if vastu is None or vastu and s[0] <= s[1] or not vastu and s[0] >= 51: raise RuntimeError(f'riigikogu {paev}: tulemus ei klapi häältega')
            pohjus = (2 if s[0] >= 51 else 1) if vastu else 3 if s[0] > s[1] else 4
        R.append([paev, t, inglise.get(t, ''), s, pohjus]); tunnused.append(v['uuid'])
    print('riigikogu: ingliskeelse nimeta', sum(not q[2] for q in R)); kirjuta(kaust, 'riigikogu', dict(kuni=R[-1][0], algus=R[0][0], umbusaldusi=umbusaldusi, salajasi=salajasi, read=R, **saadikute_haaled(kaust, R, tunnused)), 50)


# Kulud (RR302) rühmades, nagu lehel: lasteaed, kool, huviringid ja sport, kultuur, tee ja valgus, buss, eakad, toetused ja hoolekanne, valitsemine. Ülejäänu on lehel „Kõik muu“
KULUD = [['71'], ['72', '77', '78', '79', '80'], ['76', '53', '55'], ['56', '57', '58', '59', '60', '61', '62', '63'], ['21', '42'], ['22'], ['87', '88'], ['84', '85', '86', '89', '90', '91', '92', '93', '94', '95', '96', '97', '98'], ['3', '4', '6']]


def vallaraha(kaust):
    """Read: [linn või vald, kulud elaniku kohta, [kulud rühmade kaupa], elanikke]; esimene rida on kogu Eesti. Elanikke on aasta alguse ja lõpu keskmine."""
    T = {v['code']: v for v in json.loads(kysi(STAT + 'RR302.PX'))['variables']}; P = T['Piirkond/Haldusüksus']; aasta = max(T['Aasta']['values']); K = {t.strip('.'): k for k, t in zip(P['values'], P['valueTexts']) if t.startswith('..') and not t.startswith('...') or k == '1'}
    E = json.loads(kysi(STAT + 'RV0291U'))['variables']; koht = E[0]; N = {t.strip('.'): k for k, t in reversed([*zip(koht['values'], koht['valueTexts'])]) if not t.startswith('....')}
    if str(int(aasta) + 1) not in next(v for v in E if v['code'] == 'Aasta')['values']: aasta = str(int(aasta) - 1)
    A = [aasta, str(int(aasta) + 1)]; nimed = ['Kogu Eesti', *VALLAD, *LIIDETUD]; raha = stat('RR302.PX', **{'Aasta': [aasta], 'Piirkond/Haldusüksus': [K[n] for n in nimed]}); rahvas = stat('RV0291U', **{koht['code']: [N[n] for n in nimed], 'Aasta': A, 'Näitaja': ['1']})
    R = []
    for n in ['Kogu Eesti', *VALLAD]:
        O = [n, *(a for a, b in LIIDETUD.items() if b == n)]; inimesi = sum(rahvas[N[o], a, '1'] or 0 for o in O for a in A) / 2; kokku = lambda L: round(sum(raha[aasta, K[o], k] or 0 for o in O for k in L) * 1000 / inimesi)
        R.append([n, kokku(['1']), [kokku(L) for L in KULUD], round(inimesi)])
    kirjuta(kaust, 'vallaraha', dict(kuni=aasta, read=R), 79)


def kyber(kaust):
    """Käsitsi: Riigi Infosüsteemi Ameti kuuülevaated „Olukord küberruumis“ (vaadatud 30.12.2026), mõjuga juhtumeid kuus alates augustist 2018. Uus kuu läheb loetelu lõppu; `votlehti` on viimase kuu õngitsuslehed, `aastaarv` ameti täpsustatud aasta arvud."""
    R = [281, 354, 302, 295, 222,
         252, 170, 241, 297, 300, 251, 324, 280, 275, 260, 222, 268, 251, 245, 260, 255, 281, 276, 171, 205, 188, 279, 162, 149,
         226, 244, 172, 149, 154, 115, 111, 142, 190, 202, 179, 343, 205, 174, 198, 214, 198, 241, 206, 252, 200, 265, 288, 233,
         188, 206, 226, 230, 329, 243, 269, 305, 299, 337, 378, 309, 383, 439, 522, 430, 395, 438, 675, 499, 512, 658, 647, 920,
         1121, 909, 533, 1000, 1107, 413, 783, 759, 680, 1057, 851, 998, 768, 804, 886, 1138, 1561, 1232, 1044, 899, 964, 837, 874]
    kirjuta(kaust, 'kyber', dict(kuni=f'{2018 + (7 + len(R) - 1) // 12}-{(7 + len(R) - 1) % 12 + 1:02d}', algus=[2018, 8], votlehti=478, aastaarv=[[2024, 6515], [2025, 10185]], read=R), 100)


# Riigid ja alad, mille nimi on programmi statistikas teisiti kui failis yhis/riigid.en.js
RIIK = {'Turkey': 'TR', 'Bosnia & Herzegovina': 'BA', 'Hong Kong SAR China': 'HK', 'Occupied Palestinian Territories': 'PS', 'St. Kitts & Nevis': 'KN', 'Congo - Kinshasa': 'CD', 'Trinidad & Tobago': 'TT', 'Congo - Brazzaville': 'CG', 'Maldives': 'MV', 'Grenada': 'GD', 'Antigua & Barbuda': 'AG', 'St. Lucia': 'LC', 'Seychelles': 'SC', 'San Marino': 'SM', 'Guernsey': 'GG', 'Macao SAR China': 'MO'}


def eresidendid(kaust):
    """Read: [riigi kood, e-residente, nende ettevõtteid]. Andmed on e-residentsuse programmi statistikalehe sees; riik on kodakondsus. Riikide täpid on failis eresidendid/kaart.json (Natural Earth, 1 : 110 mln) ja ei muutu."""
    t = kysi('https://e-resident.gov.ee/dashboard/').replace('\\"', '"'); tabel = lambda n: json.loads(re.search(rf'"{n}":(\[\{{.*?\}}\])', t, re.S)[1])
    J = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/'); M = {n: k for k, n in re.findall(r"\b([A-Z]{2}): '([^']*)'", open(J + 'yhis/riigid.en.js', encoding='utf-8').read())} | RIIK; kaardil = json.load(open(J + 'eresidendid/kaart.json'))['riigid']
    R, muu, voorad = [], 0, []
    for q in tabel('search-e-residency-numbers-by-country'):
        k = M.get(q['citizenship'])
        if k in kaardil: R.append([k, q['e-residents'], q.get('number of companies') or 0])
        else: muu += q['e-residents']; voorad.append(q['citizenship'])
    arv = {q['names']: q['values'] for q in tabel('top-figures')}; kokku, ette = arv['Total number of e-residents of Estonia'], arv['Number of Estonian companies established by e-residents']; print('eresidendid: kaardil ei ole', ', '.join(voorad), muu)
    if muu > kokku / 100 or abs(sum(q[1] for q in R) + muu - kokku) > kokku / 50 or len({q[0] for q in R}) < len(R): raise RuntimeError(f'eresidendid: arvud ei klapi, riikides {sum(q[1] for q in R)}, määramata {muu}, kokku {kokku}')
    kirjuta(kaust, 'eresidendid', dict(kuni=max(q['Week of Date'] for q in tabel('number-of-e-residents')), kokku=kokku, ettevotteid=ette, maaramata=muu, read=sorted(R, key=lambda q: -q[1])), 150)


def internet(kaust, toor):
    """Käsitsi kord kvartalis: Ookla avaandmed (CC BY-NC-SA 4.0) on parquet-failides, mida Pythoni enda teek ei loe. Kausta `toor` lähevad enne failid ookla_fixed.json ja ookla_mobile.json ning tekst kuni.txt (kvartali viimane kuu, näiteks 2026-09):
    duckdb: select quadkey, tile_x, tile_y, avg_d_kbps, avg_u_kbps, avg_lat_ms, tests, devices from '<fail>.parquet' where tile_x between 21.4 and 28.3 and tile_y between 57.45 and 59.75

    Read: [linn või vald, allalaadimine, üleslaadimine (megabitti sekundis, kaalutud mõõtmiste arvuga), mõõtmisi, seadmeid]; ruudud 5 × 5 km: [veerg, rida, allalaadimine, mõõtmisi]."""
    from tervishoid import lest
    V = {}; T = dict(kuni=open(os.path.join(toor, 'kuni.txt')).read().strip())
    for n, L in PIIRID.items():
        for q in L:
            x = y = 0; o = []
            for i in range(0, len(q), 2): x += q[i]; y += q[i + 1]; o.append((x, y))
            X, Y = zip(*o); V.setdefault(n, []).append((o, min(X), max(X), min(Y), max(Y)))

    def sees(P, x, y):
        s = False
        for (a, b), (d, e) in zip(P, [P[-1], *P]):
            if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a: s = not s
        return s
    vald = lambda x, y: next((n for n, L in V.items() for P, a, b, d, e in L if a <= x <= b and d <= y <= e and sees(P, x, y)), None); suhe = lambda a, b: round(a / b / 1000)
    for nimi, fail in (('pysi', 'fixed'), ('mobiil', 'mobile')):
        W, R, E = {}, {}, [0, 0, 0, 0]
        for _, lo, la, d, u, _, n, s in json.load(open(os.path.join(toor, f'ookla_{fail}.json'))):
            X, Y = lest(lo, la); x, y = (X - 360000) / 100, (Y - 6370000) / 100; v = next(filter(None, (vald(x + a, y + b) for a, b in ((0, 0), (4, 0), (-4, 0), (0, 4), (0, -4)))), None)      # rannal ka 400 m kaugusel
            if not v: continue
            for q in (W.setdefault(v, [0, 0, 0, 0]), E): q[0] += d * n; q[1] += u * n; q[2] += n; q[3] += s
            r = R.setdefault(((X - 365200) // 5000, (6634100 - Y) // 5000), [0, 0]); r[0] += d * n; r[1] += n
        rida = lambda q: [suhe(q[0], q[2]), suhe(q[1], q[2]), q[2], q[3]]; T[nimi] = dict(eesti=rida(E), read=[[n, *rida(q)] for n, q in sorted(W.items())], ruudud=[[*k, suhe(*r), r[1]] for k, r in sorted(R.items())])
    if min(len(T[n]['read']) for n in ('pysi', 'mobiil')) < 70: raise RuntimeError('internet: valdu on liiga vähe')
    s = json.dumps(dict(seis=TANA.isoformat(), **T), ensure_ascii=False, separators=(',', ':')); open(os.path.join(kaust, 'internet.json'), 'w', encoding='utf-8').write(s + '\n'); print(f'internet: {len(s) // 1024} KB, andmed kuni {T["kuni"]}')


XTEE = 'https://www.x-tee.ee/factsheets/EE/js/'
# Asutused ja andmekogud, mis on olnud kuu viie suurima seas; nimed on lehel. Kohtutäiturid eraldi nimega ei ole: nad on koos
XKES = {'EE/GOV/70009770': 'tehik', 'EE/GOV/70000310': 'rik', 'EE/GOV/70008747': 'ppa', 'EE/GOV/74002523': 'taitur', 'EE/GOV/70006317': 'ria', 'EE/GOV/70000349': 'emta', 'EE/GOV/74000085': 'tootukassa', 'EE/GOV/70003098': 'maa', 'EE/COM/14335034': 'medicum', 'EE/COM/10644425': 'medicum',
        'EE/GOV/70009770/digilugu': 'tis', 'EE/GOV/74000091/kirst': 'kirst', 'EE/GOV/74000091/rets': 'rets', 'EE/GOV/70000310/paet': 'kohus', 'EE/GOV/70000310/arireg': 'ari', 'EE/GOV/70008440/rr': 'rr', 'EE/GOV/70000349/tor': 'tor', 'EE/GOV/70001490/liiklusregister': 'liiklus', 'EE/GOV/70000310/kr': 'kr', 'EE/GOV/70008747/pis': 'piir'}


def xtee(kaust):
    """X-tee päringud kuude kaupa: kuni 2019. aastani oli korraga kasutusel kaks versiooni, liidame need kokku nagu ameti enda leht. read: [aasta, päringuid, päevi, [päringuid tuhandetes iga kuu kohta, null kui kuu kohta andmeid ei ole või on need poolikud]];
    kes: {aasta: [aasta viimane kuu andmetes, [[küsija, päringuid]], [[andmekogu, päringuid]], asutusi ja ettevõtteid, teenuseid]} alates 2020. aastast."""
    A, B = (json.loads(kysi(XTEE + f))['stats'] for f in ('data.js', 'data_v6.json')); POOLIK = {(2005, 11), (2013, 8), (2013, 9), (2022, 6)}; R, KES, kuni, enne = [], {}, None, 0
    for y in range(2003, TANA.year + 1):
        K, n, paevi = [], 0, 0
        for k in range(1, 13):
            v = sum((d.get(str(y), {}).get('months', {}).get(str(k)) or {}).get('query_count', 0) for d in (A, B))
            if (y, k) >= (TANA.year, TANA.month) or (y, k) in POOLIK or not v: K.append(None); continue
            if v < .3 * enne and y > 2003: raise RuntimeError(f'xtee: {y}-{k:02d} on imelikult väike ({v})')
            enne = v if y > 2003 else 0; K.append(round(v / 1000)); n += v; paevi += calendar.monthrange(y, k)[1]; kuni = (y, k)
        if not n: continue
        R.append([y, n, paevi, K])
        if y >= 2020:
            k = max(int(k) for k, q in B[str(y)]['months'].items() if (y, int(k)) <= kuni and q.get('query_count')); q = B[str(y)]['months'][str(k)]; V = []
            for t in ('consumers_top', 'producers_top'):
                S = collections.Counter()
                for p in q[t].values(): S['taitur' if 'kohtutäitur ' in p['name_est'] else XKES.get(p['code'], p['name_est'])] += p['query_count']
                V.append([list(p) for p in S.most_common()])
            KES[y] = [k, *V, q['member_count'], q['service_count']]
    if len(R) < 20 or R[-1][1] / R[-1][2] < 5e6: raise RuntimeError('xtee: andmeid on liiga vähe')
    kirjuta(kaust, 'xtee', dict(kuni=f'{kuni[0]}-{kuni[1]:02d}', kes=KES, read=R), 20)


def koik(kaust):
    """Kõik lehed, mis ise uuenevad; ühe allika viga ei peata teisi."""
    vead = []
    for f in (ehaal, seadused, rahvaalgatus, riigikogu, vallaraha, eresidendid, xtee):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))


if __name__ == '__main__':
    globals()[sys.argv[1]](*sys.argv[2:])
