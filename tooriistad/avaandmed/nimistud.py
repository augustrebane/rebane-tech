"""Perearstide nimistud: kus on arvutuslikult vabu kohti. Kirjutab faili andmed/nimistud.json.

Käivitab uuenda.py kord nädalas (osa „nimistud“). Käsitsi: python3 -B tooriistad/avaandmed/nimistud.py <tookaust> [--uuesti] [--nimed]

Allikas: Terviseameti tervishoiutöötajate ja tegevuslubade register (MEDRE), avalik otsing ja avaandmete fail; muutus 2015-2019 Tervisekassa
failist (AJALUGU). Aadresside asukohad: Maa- ja Ruumiamet (In-ADS).
Arstide nimesid ja isikukoode me ei loe ega salvesta. Ka asutuse nimi läheb faili ainult siis, kui selles ei ole inimese nime: kõik sõnad peavad
olema üldised või kohanimed (ULDISED). Uus tundmatu nimi jääb välja ja lehel on siis ainult aadress.
"""
import json, os, re, sys, time, urllib.parse, urllib.request
from collections import Counter
from xml.etree import ElementTree as E

SIIN = os.path.dirname(os.path.abspath(__file__))
VALJA = os.path.join(SIIN, '..', '..', 'eestiavaandmed', 'andmed')
AJALUGU = [['2015-04-01', 803, 1373460], ['2019-01-01', 786, 1328759]]      # [seis, nimistuid, inimesi]; hiljem seda faili enam ei avaldatud
API = 'https://medre.tehik.ee/api-common/public/general-practitioner-lists/'
VORM = {'oü', 'as', 'osaühing', 'täisühing', 'tü', 'pak', 'tk', 'shm', 'fie'}
ULDISED = set('''perearst perearstid perearstikeskus perearstikeskuse perearstikekus perearstiabi perearstikabinet tervisekeskus tervisekeskuse tervisemaja ambulatoorium arstid arst
 arstiabikeskus arstikeskus polikliiniku ennetuskliinik perekliinik perekeskus peremeditsiini peremeditsiin kolleegium ja keskus perearstide perearsti tervis tervise heaks ravitoode terviseagentuur
 minu sinu oma terve laps pere tervem medicenter eesti medicum medira medora medistar medical medikraft medisvet merimed meditiim mediteri medicor medica olimed bonmedica virumed mymed vitacon remedium
 alivio santevia sansento asklepion permer peremed peretervis peretohter peremeedik novatervis astermed flomed
 tallinna tartu narva pärnu rapla viimsi viljandi võru valgamaa haapsalu keila paldiski maardu saku saue laagri harku tabasalu kose kõue loo jüri kehra raasiku kuusalu kadrina tapa tamsalu väike-maarja vinni
 rägavere paide türi järva-jaani mustla vändra sindi surju tõstamaa häädemeeste elva puhja rannu alatskivi kallaste koosa roiu torma tõrva osula märjamaa nissi lääne-nigula kuressaare salme muhu dagö hiiuviide
 mustamäe nõmme lasnamäe haabersti kristiine pirita pirita-kose kose-lasnamäe kivimäe kalamaja kadrioru pelguranna telliskivi stroomi järveotsa magdaleena tõnismäe liivalaia ülemiste pealinna majaka laagna pae muuga
 linnamõisa merelahe ahtme järve sillamäe kajaka joala kivilinna ropka raatuse ülejõe ränilinna mõisavahe maarjavälja toome karulaugu kesklinna linna ädala neeme mahtra viru mai rahu mere pargi tuulemaa kopliranna'''.split())
YKSI = {'loo', 'toome'}      # üksi võib see sõna olla ka perekonnanimi


def lae(tee, url, keha=None, uuesti=False, paus=.25):
    if uuesti or not os.path.exists(tee):
        os.makedirs(os.path.dirname(tee), exist_ok=True)
        q = urllib.request.Request(url, data=keha and json.dumps(keha).encode(), headers={'User-Agent': 'avaandmed/1.0', 'Content-Type': 'application/json'})
        open(tee, 'wb').write(urllib.request.urlopen(q, timeout=60).read())
        time.sleep(paus)
    return open(tee, 'rb').read()


def ohutu(nimi):
    """Asutuse nimi ilusasti kirjutatult või None, kui nimes võib olla inimese nimi."""
    s = [w for w in re.split(r'[\s/]+', nimi.strip()) if w.lower().strip('.') not in VORM]
    if not s or not all(w.lower().strip('.,') in ULDISED for w in s) or all(w.lower() in ('perearst', 'perearstid', 'tervisekeskus') for w in s) or ' '.join(s).lower() in YKSI:
        return None
    vaike = {'ja', 'perearst', 'perearstid', 'perearstikeskus', 'perearstikeskuse', 'perearstikekus', 'tervisekeskus', 'tervisekeskuse', 'tervisemaja', 'perearstikabinet', 'ambulatoorium', 'arstid', 'arst', 'perearsti', 'perearstide', 'keskus', 'arstikeskus', 'arstiabikeskus', 'perearstiabi'}
    v = [w.lower() if w.lower() in vaike and i else '-'.join(p[:1].upper() + (p[1:].lower() if p.isupper() or p.islower() else p[1:]) for p in w.split('-')) for i, w in enumerate(s)]
    return re.sub('keskuse$', 'keskus', ' '.join(v).replace('perearstikekus', 'perearstikeskus').replace('perearsti keskus', 'perearstikeskus'))


def main(too, uuesti, valja=VALJA):
    valja = os.path.join(valja, 'nimistud.json'); os.makedirs(f'{too}/toor', exist_ok=True)
    lehti = json.loads(lae(f'{too}/toor/medre_filter/lk_0.json', API + 'filter', dict(page=0, size=100), uuesti))['totalPages']
    L = [x for i in range(lehti) for x in json.loads(lae(f'{too}/toor/medre_filter/lk_{i}.json', API + 'filter', dict(page=i, size=100), uuesti))['content']]
    xml = [f for f in sorted(os.listdir(f'{too}/toor')) if f.startswith('medre_od_nimistud') and f.endswith('.xml')]
    tee = f'{too}/toor/{xml[-1] if xml else "medre_od_nimistud.xml"}'
    r = E.fromstring(lae(tee, API + 'open-data', None, uuesti))
    X = {n.findtext('kood'): [(k.findtext('adr_id'), k.findtext('adr_tekst')) for k in n.iter('koht')] for n in r}
    VALLAD = list(json.load(open(os.path.join(SIIN, '..', '..', 'eestiavaandmed', 'rahvastik', 'piirid.json')))['k'])
    kohad, K, N, valed = {}, [], [], []

    def koht(adr, tekst):
        if adr in kohad: return kohad[adr]
        d = json.loads(lae(f'{too}/toor/inads/{adr}.json', 'https://inaadress.maaamet.ee/inaadress/gazetteer?' + urllib.parse.urlencode(dict(address=tekst, results=5)))).get('addresses') or []
        a = next((a for a in d if a['adr_id'] == adr), d[0] if d else None)
        if not a: valed.append(tekst); return None
        vald = a['omavalitsus']; asula = a['asustusyksus']
        if vald not in VALLAD: valed.append((vald, tekst)); return None
        # kahe sama viitepunktiga aadressi (sama maja eri nurgad) jaoks piisab ühest kohast
        x, y = round(float(a['viitepunkt_x'])), round(float(a['viitepunkt_y'])); i = next((i for i, k in enumerate(K) if abs(k[0] - x) < 12 and abs(k[1] - y) < 12), None)
        if i is None: i = len(K); K.append([x, y, a['aadresstekst'] or tekst.split(', ')[-1], asula, VALLAD.index(vald), set()])
        kohad[adr] = i; return i

    # nimistu: kood, inimesi, piir, 1 püsiv arst / 2 asendaja / 0 kumbagi ei ole, piirkonnad (valla number või linnaosa nimi), kohad, asutuse nimi
    for x in L:
        if x['status'] != 'IN_REGISTER' or not X.get(x['code']): continue
        k = list(dict.fromkeys(i for i in (koht(*a) for a in X[x['code']]) if i is not None))
        if not k: continue
        for i in k: K[i][5].update(n for n in (ohutu(l['companyName']) for l in x['licenses']) if n)
        N.append([x['code'], x['actualPatientsSize'], x['maxPatientsSize'], 1 if (x['generalPractitioner'] or {}).get('id') else 2 if (x['substitute'] or {}).get('id') else 0, [VALLAD.index(v) if v in VALLAD else v for v in (x['serviceArea'] or {}).get('values') or []], k, next((n for n in (ohutu(l['companyName']) for l in x['licenses']) if n), '')])
    for k in K: k[5] = sorted(k[5])
    try: enne = len(json.load(open(valja, encoding='utf-8'))['nimistud'])
    except (OSError, ValueError, KeyError): enne = 0
    if len(N) < max(300, enne * .8): raise RuntimeError(f'nimistud: {len(N)} nimistut, enne {enne}; vana fail jääb')
    s = json.dumps(dict(seis=r.get('hetk')[:10], kuni=r.get('hetk')[:10], ajalugu=AJALUGU, vallad=VALLAD, kohad='@K', nimistud='@N'), ensure_ascii=False)
    rida = lambda R: '[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in R) + '\n]'
    open(valja, 'w', encoding='utf-8').write(s.replace('"@K"', rida(K)).replace('"@N"', rida(N)) + '\n')
    print(len(N), 'nimistut', len(K), 'kohta', os.path.getsize(valja) // 1024, 'KB; valed', valed[:5])
    print('inimesi', sum(n[1] for n in N), 'vabu', sum(max(0, n[2] - n[1]) for n in N), 'ruumi', sum(n[2] > n[1] for n in N), 'üle', sum(n[1] > n[2] for n in N), 'täpselt täis', sum(n[1] == n[2] for n in N), 'püsiva arstita', sum(n[3] != 1 for n in N), 'asendajaga', sum(n[3] == 2 for n in N))
    print('nimega kohti', sum(bool(k[5]) for k in K)); return sorted({n for k in K for n in k[5]}), sorted({l['companyName'] for x in L for l in x['licenses'] if not ohutu(l['companyName'])})


if __name__ == '__main__':
    A, B = main(sys.argv[1], '--uuesti' in sys.argv)
    if '--nimed' in sys.argv: print('SEES', A); print('VÄLJAS', len(B))
