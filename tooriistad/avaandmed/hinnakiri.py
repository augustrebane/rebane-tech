"""Tervisekassa hinnakiri läbi aegade: 39 tuntud teenust, 1997-2027. Kirjutab faili eestiavaandmed/hinnakiri/hinnad.json.

python3 -B tooriistad/avaandmed/hinnakiri.py <tookaust>

Töökaustas: hinnad.json (määruste hinnad Riigi Teatajast, võrreldud Tervisekassa failiga) ja toor/csv/teenused_jan27_Teenused.csv
(Tervisekassa fail „teenused_jan27.xlsx“ tekstina). Hind on see, mis kehtis selle aasta 1. juulil, 2027. aastal jaanuaris.
"""
import collections, csv, json, os, sys

SIIN = os.path.dirname(os.path.abspath(__file__))
VALJA = os.path.join(SIIN, '..', '..', 'eestiavaandmed', 'hinnakiri', 'hinnad.json')
# id: [tuba, nimi, ühe ... eest (omastav), nimi valikus]
T = dict(
    eriarst_esmane=['vastuvott', 'Eriarsti esimene vastuvõtt', 'ühe vastuvõtu'], eriarst_korduv=['vastuvott', 'Eriarsti korduv vastuvõtt', 'ühe vastuvõtu'],
    ode=['vastuvott', 'Õe vastuvõtt', 'ühe vastuvõtu'], psyhhiaater=['vastuvott', 'Psühhiaatri vastuvõtt', 'ühe vastuvõtu'], psyhholoog=['vastuvott', 'Psühholoogi vastuvõtt', 'ühe vastuvõtu'],
    vaimse_tervise_ode=['vastuvott', 'Vaimse tervise õde', 'ühe vastuvõtu'],
    perearst_pearaha=['perearst', 'Perearsti pearaha', 'ühe täiskasvanu eest kuus'], perearst_baasraha=['perearst', 'Perearsti baasraha', 'ühe nimistu eest kuus'], nouandeliin=['perearst', 'Nõuandetelefon 1220', 'kogu telefoniliini eest kuus'],
    voodipaev_sise=['haigla', 'Päev haiglas', 'ühe päeva'], intensiiv1=['haigla', 'Intensiivravi, kergem', 'ühe päeva'], intensiiv3=['haigla', 'Intensiivravi, raskem', 'ühe päeva'],
    oendusabi=['haigla', 'Õendushaigla', 'ühe päeva'], koduoendus=['haigla', 'Koduõde', 'ühe visiidi'],
    synnitus=['synnitus', 'Sünnitus', 'ühe sünnituse'], keisriloige=['synnitus', 'Keisrilõige', 'ühe lõikuse'], ivf=['synnitus', 'Kunstviljastamine', 'ühe korra'],
    pimesool=['opp', 'Pimesoole lõikus', 'ühe lõikuse'], sapipois=['opp', 'Sapipõie lõikus', 'ühe lõikuse'], kubemesong=['opp', 'Songalõikus', 'ühe lõikuse'], puus=['opp', 'Puusaliigese vahetus', 'ühe lõikuse'],
    polv=['opp', 'Põlveliigese vahetus', 'ühe lõikuse'], kae=['opp', 'Kaelõikus', 'ühe lõikuse'], mandlid=['opp', 'Mandlilõikus', 'ühe lõikuse'],
    kt=['uuring', 'Kompuuteruuring', 'ühe uuringu'], mrt=['uuring', 'Magnetuuring', 'ühe uuringu'], rontgen=['uuring', 'Kopsuröntgen', 'ühe pildi'], ultraheli=['uuring', 'Kõhu ultraheli', 'ühe uuringu'],
    mammograafia=['uuring', 'Mammograafia', 'ühe rinna uuringu'], ekg=['uuring', 'Südame EKG', 'ühe uuringu'], gastroskoopia=['uuring', 'Maouuring', 'ühe uuringu'], koloskoopia=['uuring', 'Jämesoole uuring', 'ühe uuringu'],
    hemogramm=['analyys', 'Vereanalüüs', 'ühe analüüsi'], glykoos=['analyys', 'Veresuhkur', 'ühe analüüsi'], kolesterool=['analyys', 'Kolesterool', 'ühe analüüsi'],
    fysio=['ravi', 'Füsioteraapia', 'ühe korra'], dialyys=['ravi', 'Neerudialüüs', 'ühe korra'],
    hamba_eemaldamine=['hammas', 'Hamba eemaldamine', 'ühe hamba'], taidis=['hammas', 'Hambaplomm', 'ühe plommi'])

# kus hinnarida on aastate jooksul sisu muutnud, ütleme seda lehel
MUUTUS = dict(
    perearst_pearaha='Kuni 2011. aastani on see 2–69-aastase, 2012–2025 7–49-aastase ja alates 2026. aastast vähemalt 7-aastase inimese pearaha.',
    perearst_baasraha='2026. aastal muutus perearstide rahastamise kord.', oendusabi='Kuni 2013. aastani oli see hooldusravi päev.',
    intensiiv1='2017. aastal tuli uus hinnarida ja hind tõusis korraga peaaegu kaks korda.', synnitus='2018. aastal muutus see, mida hind sisaldab.',
    keisriloige='Kuni 2016. aastani on see ainult lõikuse hind, ilma haiglapäevade ja narkoosita.', puus='Kuni 2013. aastani oli puusa ja põlve lõikusel üks ühine hind.',
    polv='Kuni 2013. aastani oli puusa ja põlve lõikusel üks ühine hind.', fysio='Kuni 2011. aastani oli see 60 minuti, hiljem 30 minuti hind.',
    mrt='2009. aastal jagati uuring mitmeks hinnareaks. Näitame tavalist uuringut.', ultraheli='Kuni 2009. aastani oli kõigil ultraheliuuringutel üks hind.',
    psyhhiaater='2006. aastal jagati vastuvõtt mitmeks hinnareaks.', hemogramm='2007. aastal vahetati laborianalüüside hinnaread välja.')

# sama inglise keeles: nimi, mille eest, selgitus
EN = dict(
    eriarst_esmane=['Specialist, first visit', 'one visit'], eriarst_korduv=['Specialist, follow-up visit', 'one visit'], ode=['Nurse appointment', 'one visit'],
    psyhhiaater=['Psychiatrist appointment', 'one visit', 'In 2006 the appointment was split into several prices.'], psyhholoog=['Psychologist appointment', 'one visit'], vaimse_tervise_ode=['Mental health nurse', 'one visit'],
    perearst_pearaha=['Family doctor, payment per patient', 'one adult a month', 'Until 2011 this is the payment for people aged 2–69, in 2012–2025 for people aged 7–49 and since 2026 for people aged 7 and over.'],
    perearst_baasraha=['Family doctor, basic payment', 'one patient list a month', 'The way family doctors are funded changed in 2026.'], nouandeliin=['Advice line 1220', 'the whole phone line a month'],
    voodipaev_sise=['A day in hospital', 'one day'], intensiiv1=['Intensive care, lighter', 'one day', 'In 2017 a new price was introduced and it almost doubled at once.'], intensiiv3=['Intensive care, heavier', 'one day'],
    oendusabi=['Nursing hospital', 'one day', 'Until 2013 this was a day of long-term care.'], koduoendus=['Home nurse', 'one visit'],
    synnitus=['Childbirth', 'one birth', 'What the price covers changed in 2018.'], keisriloige=['Caesarean section', 'one operation', 'Until 2016 this is the price of the operation only, without hospital days and anaesthesia.'], ivf=['IVF', 'one cycle'],
    pimesool=['Appendix operation', 'one operation'], sapipois=['Gallbladder operation', 'one operation'], kubemesong=['Hernia operation', 'one operation'],
    puus=['Hip replacement', 'one operation', 'Until 2013 hip and knee operations had one shared price.'], polv=['Knee replacement', 'one operation', 'Until 2013 hip and knee operations had one shared price.'],
    kae=['Cataract operation', 'one operation'], mandlid=['Tonsil operation', 'one operation'],
    kt=['CT scan', 'one scan'], mrt=['MRI scan', 'one scan', 'In 2009 the scan was split into several prices. We show the standard scan.'], rontgen=['Chest X-ray', 'one image'],
    ultraheli=['Abdominal ultrasound', 'one scan', 'Until 2009 all ultrasound scans had one price.'], mammograafia=['Mammogram', 'one breast'], ekg=['ECG (heart)', 'one test'],
    gastroskoopia=['Gastroscopy', 'one examination'], koloskoopia=['Colonoscopy', 'one examination'],
    hemogramm=['Blood count', 'one test', 'In 2007 the prices of laboratory tests were replaced with new ones.'], glykoos=['Blood sugar', 'one test'], kolesterool=['Cholesterol', 'one test'],
    fysio=['Physiotherapy', 'one session', 'Until 2011 this was the price of 60 minutes, later of 30 minutes.'], dialyys=['Dialysis', 'one session'],
    hamba_eemaldamine=['Tooth extraction', 'one tooth'], taidis=['Dental filling', 'one filling'])
assert EN.keys() == T.keys() and all((len(EN[i]) == 3) == (i in MUUTUS) for i in T)


def muutused(fail):
    """Mitu hinda 1. jaanuaril 2027 tõusis, langes ja jäi samaks; nullhinnaga read jäävad välja."""
    X = collections.defaultdict(list)
    for r in list(csv.reader(open(fail, encoding='utf-8')))[1:]:
        try: X[r[0].upper()].append((r[5], r[6] or '9999', float(r[3])))
        except ValueError: pass
    m = collections.Counter(); alla = 0
    for V in X.values():
        a = [v for v in V if v[0] <= '2026-12-31' <= v[1]]; b = [v for v in V if v[0] <= '2027-01-01' <= v[1]]
        if not a or not b or not (a[-1][2] or b[-1][2]): continue
        p, q = a[-1][2], b[-1][2]; m['tousis' if q > p else 'langes' if q < p else 'sama'] += 1
        if p and p < q < p * 1.005: alla += 1
    return dict(m, pisut=alla)


def main(too):
    d = json.load(open(f'{too}/hinnad.json')); R = []
    for t in d['teenused']:
        if t['id'] not in T: print('välja jäi', t['id']); continue
        a = {int(k): v for k, v in t['aastad'].items()}; y = 2027
        while y - 1 in a: y -= 1
        # kui vanim hind on üksik (1997 ja siis auk), on see eraldi
        v = [a[i]['hind_eur'] for i in range(y, 2028)]; enne = [[i, a[i]['hind'], a[i]['hind_eur']] for i in sorted(a) if i < y]; kr = [round(a[i]['hind'], 2) for i in range(y, 2011)]
        assert all(v) and len(enne) <= 1 and all(a[i]['valuuta'] == ('EEK' if i < 2011 else 'EUR') for i in a), t['id']
        tuba, nimi, yks = T[t['id']]; R.append(dict(i=t['id'], t=tuba, n=nimi, y=yks, a=y, v=v, **({'k': kr} if kr else {}), **({'m': MUUTUS[t['id']]} if t['id'] in MUUTUS else {}), e=EN[t['id']], **({'enne': enne[0]} if enne else {})))
    M = muutused(f'{too}/toor/csv/teenused_jan27_Teenused.csv')
    s = json.dumps(dict(seis='2027-01-01', kurss=15.6466, muutus=M, read='@'), ensure_ascii=False)
    open(VALJA, 'w', encoding='utf-8').write(s.replace('"@"', '[\n' + ',\n'.join(json.dumps(r, ensure_ascii=False, separators=(',', ':')) for r in R) + '\n]') + '\n')
    print(len(R), 'teenust', M, os.path.getsize(VALJA), 'baiti')


if __name__ == '__main__':
    main(sys.argv[1])
