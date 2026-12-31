#!/usr/bin/env python3
"""Sõnad seaduses: mida seadused ise sõnade kohta ütlevad („X on …“). Käivita käsitsi, umbes kord aastas:
    python3 -B tooriistad/avaandmed/seadusesonad.py <ajutine kaust>
Laeb alla kõigi kehtivate seaduste tekstid (nimekiri on failis andmed/seadused.json, teeb riik.py) Riigi Teatajast, umbes 5 minutit, ja kirjutab eestiavaandmed/seadusesona/sonad.json:
  seis, s: [seaduse nimi, …], r: [[sõna, seletus, seaduse number loendis s, paragrahv], …]
Tekst on sõna-sõnalt seadusest. Välja jäävad seletused, mis viitavad teisele paragrahvile, seadusele või määrusele, sest need ei ole omaette arusaadavad."""
import collections, datetime, glob, json, os, re, subprocess, sys, time, xml.etree.ElementTree as E
SIIN = os.path.dirname(os.path.abspath(__file__)); ANDMED = os.path.join(SIIN, '../../eestiavaandmed')
JATA = {'metaandmed', 'muutmismarge', 'normtehnmarkus', 'signatuur', 'lisaViide'}
A = r'(?:käesoleva (?:seaduse|seadustiku|jao|peatüki|osa|paragrahvi)|selle seaduse)(?: (?:ja selle alusel|\w+))* (?:tähenduses|mõttes)'
VIIDE = re.compile(r'§|paragrahv|lõike|lõige|artik|määrus|sätesta|käesolev|direktiiv|nimetatud|Euroopa Parlamendi|punkti|vastavalt|seaduses|seadustik|tähenduses', re.I)
# Sõnad, mis lause seest lahti murtult ei ütle midagi (vale kääne, katke või ainult ühe seaduse sisemine lühend)
EI = set('eesti elektri hoiu keda jalgratta kriisiolukorraks ettevõtjaks investeerimisühingul hädasolijaks käsirahaks oluliselt püsi sundvõõrandiandjaks süüdimõistetul süüdimõistetut ta tal tuhastajaks võrgu alkohol pant puurkaev diplomaat valitsusasutused maksja dokument kaup teenus tegevus taotleja projekt number üksus liige lisatasu kulu toiming tehing tehingud tarvik küsimused kohus jäägid kaablid põhipalk komponent meede tasu tulu kasutaja patendiamet omanik tegevuspiirkond kontserdiasutus leping dokumendid valitsusasutus teabeandja võrguettevõtja rajatis kes kellel kui mille mis eriseadusteks esemeks omasteks ülesandeks pensionileping osamaksumus puurauk võrk kauplemine edastamine organisatsioon tootja hoolsusmeetmed keskkonnaorganisatsioon müük vara seade süsteem partner kontrollija andmed jaotusvõrk erakond advokatuur kõrvaldamine tunnustamine'.split())
KAKS = set('pime isik;pimeda aeg;osmootne energia;avalik koht;niisutatud pühkepaber;püsiasustusega väikesaar;looduslik rohumaa;kaaviari käitlemine;vähemusrahvusest isik;ebaõnnestunud kõne;metsamaa lahustükk;oluline lainekõrgus;päästetööde paat;teisaldatav ujuvvahend;liikumispuudega isik;sõidukite kolonn;sõidueesõigusega tee;pukseeritav seade;väärismetalli proov;ametlik kohanimi;mitteametlik kohanimi;digitaalne sisu;teadev nõusolek;vahetu sund;strateegiline kaup;kollektiivne pöördumine;vältimatu abi;sõnniku kompostimine;kultuuriväärtuse väljavedu;geotermiline energia;alaline elanik;anonüümne annetus;laevapere liige;elusdoonori nõusolek;keskmine puue;raske puue;sügav puue;nakkuskahtlane isik;sooline võrdõiguslikkus;täiselektriline mootorsõiduk;veetaime kogumine;üldkasutatav veetee;füüsikalised ohutegurid;biomeetrilised andmed;isiku elukoht;psühhiaatriline abi;mitteavalik raudtee;vedel biokütus;ühiskondlik organisatsioon;bioloogiline aine'.split(';'))
silt = lambda e: e.tag.split('}')[-1]


def txt(e):
    S = []
    def k(q):
        if silt(q) in JATA: return
        S.append(q.text or '')
        for z in q: k(z); S.append(z.tail or '')
    k(e); return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', ' '.join(S))).replace(' ,', ',').replace(' .', '.').strip()


def puhas(t):
    t = re.sub(r'\s*\((RT|edaspidi|EL[TL])[^)]*\)', '', t); t = re.sub(r'\s+([,.;:)])', r'\1', t); return re.sub(r'\s+', ' ', re.sub(r'\(\s+', '(', t)).strip()


def seletused(tee):
    """Annab (sõna, seletus, paragrahv) ühe seaduse failist."""
    for p in E.parse(tee).getroot().iter():
        if silt(p) != 'paragrahv': continue
        nr = next((q.text for q in p if silt(q) == 'paragrahvNr'), ''); pk = next((txt(q) for q in p if silt(q) == 'paragrahvPealkiri'), ''); md = re.search(r'mõiste|termin|tähendus', pk, re.I)
        for l in p.iter():
            if silt(l) != 'loige': continue
            O = [(silt(q), txt(q)) for q in l]; s = next((b for a, b in O if a == 'sisuTekst'), '')
            m = re.match(rf'^(?:{A}[, ]*)?(?:on )?(.{{2,60}}?)(?: \(edaspidi [^)]*\))?,? (?:{A} )?on (?!.*:$)(.+?)\.?$', s, re.I) if md or re.search(A, s, re.I) else None
            if m: yield re.sub(rf',? ?{A}$', '', re.sub(rf'^{A}[, ]*(?:on )?', '', m[1], flags=re.I), flags=re.I), m[2].split('. ')[0], nr
            if s.rstrip().endswith(':') and (md or re.search(r'mõiste|tähenduses|terminei?d', s, re.I)):
                for a, b in O:
                    q = a == 'alampunkt' and re.search(r' [–—-] | on ', b[:90]) and re.match(r'^[\d ]+\) ?(.{2,70}?) ?(?:–|—|-| on ) ?(.+)$', b)
                    if q: yield q[1], q[2], nr


def main(kaust):
    os.makedirs(kaust, exist_ok=True); D = json.load(open(f'{ANDMED}/andmed/seadused.json', encoding='utf-8')); nimi = {r[0]: r[1] for r in D['read']}
    for k in nimi:
        f = f'{kaust}/{k}.xml'
        if not os.path.exists(f) or not os.path.getsize(f): subprocess.run(['curl', '-sS', '--max-time', '40', '-A', 'Mozilla/5.0', f'https://www.riigiteataja.ee/public-api/api/v1/akt/{k}/blob-xml', '-o', f]); time.sleep(.3)
    R = {}
    for k in nimi:
        for t, d, p in seletused(f'{kaust}/{k}.xml'):
            t, d = puhas(t).strip(' „“"'), puhas(d).strip(' ;.')
            if not t or len(d) < 25 or len(d) > 330 or VIIDE.search(d) or re.search(r'\d|käesolev|lõi[gk]|punkt', t) or d.count('(') != d.count(')'): continue
            t = t if re.match(r'[A-ZÕÄÖÜ]{2}', t) else t[0].lower() + t[1:]
            if t in KAKS or ' ' not in t and t not in EI and not re.match(r'(keelatud|lubatud|õigus|kohustatud|vajalik|võimalik|kohustus|nõutav|vähemalt|järgmi|esitatud|kehtiv|tehtud|antud|ka)\b', d): R.setdefault((t, d), (nimi[k], p))
    S = sorted({v[0] for v in R.values()}); tahed = {a: i for i, a in enumerate(' abcdefghijklmnopqrsšzžtuvwõäöüxy-')}
    r = sorted(([t, d, S.index(l), p] for (t, d), (l, p) in R.items()), key=lambda q: ([tahed.get(a, 99) for a in q[0].lower()], S[q[2]]))
    assert len(r) > 500, f'ainult {len(r)} seletust'
    os.makedirs(f'{ANDMED}/seadusesona', exist_ok=True)
    with open(f'{ANDMED}/seadusesona/sonad.json', 'w', encoding='utf-8') as f: f.write(json.dumps({'seis': D['kuni'], 'seadusi': len(nimi), 's': S}, ensure_ascii=False, separators=(',', ':'))[:-1] + ',"r":[\n' + ',\n'.join(json.dumps(q, ensure_ascii=False, separators=(',', ':')) for q in r) + '\n]}\n')
    mitu = collections.Counter(q[0] for q in r); print(len(r), 'seletust,', len(mitu), 'sõna,', len(S), 'seadusest; mitme seletusega:', ', '.join(f'{t} {n}' for t, n in mitu.most_common(24) if n > 1))


if __name__ == '__main__': main(sys.argv[1])
