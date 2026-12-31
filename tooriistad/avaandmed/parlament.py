"""Teema „Riigikogu“: eelnõude teekond ja algatajad 1999. aastast, küsimused ministritele ning koosseisud 1992. aastast. Allikas: Riigikogu avaandmed (api.riigikogu.ee).

Üksikute saadikute nimesid ega vanust failidesse ei pane, ainult koondarvud."""
import datetime, functools, os, re, statistics

from raha import vana
from rkapi import rk
from tervishoid import TANA, kirjuta

KOHTI = 101
ALGATAJAD_ALATES = 9      # VII ja VIII koosseisu eelnõudel on algatanud komisjon ja fraktsioon andmetes enamasti märkimata


@functools.cache
def algused():
    """{koosseisu number: esimene päev}; ainult need koosseisud, mis on juba alanud."""
    return {q['number']: q['startDate'] for q in rk('memberships') if q['startDate'] <= TANA.isoformat()}


def koosseis():
    """Praeguse koosseisu number."""
    return max(algused())


def terve(tee, **valik):
    """Kõik read ühe päringuga. Kui neid on üle tuhande, küsime loendi algusest ja lõpust, sest lehekülgede piiril jätab allikas mõne rea vahele ja annab teise topelt."""
    U = {}
    for jrk in ('asc', 'desc'):
        d = rk(tee, page=0, size=1000, sort='mark,' + jrk, **valik); U |= {q['uuid']: q for q in (d.get('_embedded') or {}).get('content') or []}; n = d['page']['totalElements']
        if n <= 1000: break
    if n > 1900: raise RuntimeError(f'{tee}: {n} rida on ühe loendi jaoks liiga palju')
    return list(U.values())


def vahe(a, b):
    return (datetime.date.fromisoformat(b[:10]) - datetime.date.fromisoformat(a[:10])).days


# ---- Eelnõude teekond ja algatajad ----
VALITSUS, KOMISJON, FRAKTSIOON, SAADIK, MUU = range(5)
TULEMUS = {'VASTU_VOETUD': 0, 'TAGASI_LYKATUD': 1, 'TAGASI_VOETUD': 2, 'TAGASI_VOETUD_TAISKOGUL_MENETLEMATA': 2, 'TAGASTATUD': 2, 'VALJA_LANGENUD_KOOSEISU_LOPPEMISEGA': 3, 'VALJA_LANGENUD': 3, 'VALJA_ARVATUD': 3, 'VALJA_KUULUTAMATA_JAETUD': 3, 'YHENDATUD': 4}      # ülejäänud (5) on pooleli


def ryhm(algatajad):
    """Kes algatas: valitsus, komisjon, fraktsioon (ka koos saadikutega), saadikud või muu (president või on algataja kirjas puudu). Osa IX ja X koosseisu saadikuid on kirjas liigiga „user“."""
    N = [a['name'] for a in algatajad]
    if any(re.match(r'(Vabariigi )?Valitsus', n) for n in N): return VALITSUS
    if any('komisjon' in n.lower() for n in N): return KOMISJON
    if any(n.endswith('fraktsioon') for n in N): return FRAKTSIOON
    return SAADIK if any(a['type'] in ('plenary-member', 'user') for a in algatajad) else MUU


def inglise(nimi, tuntud):
    """Muutmisseaduse nimi inglise keeles Riigi Teataja tõlgitud seadusenimede järgi; tühi, kui mõnda nime tõlgitud ei ole."""
    m = re.match(r'(.*?) (?:muutmise|täiendamise)(?: ja (?:sellega seonduvalt |sellest tulenevalt )?(.*) muutmise)? (?:seadus|seaduse muutmise seadus)$', re.sub(r'\s*\([^()]*\)\s*$', '', nimi)); osad = []
    for x in filter(None, m.groups() if m else ()):
        while x:
            k = next((k for k in tuntud if re.match(re.escape(k) + r'(, | ja | ning |$)', x, re.I)), None)
            if k: osad.append('the ' + tuntud[k]); x = re.sub(r'^(, | ja | ning )', '', x[len(k):])
            elif re.fullmatch(r'(sellega seonduvalt )?teiste (sellega seotud |seonduvate )?seaduste', x): osad.append('other Acts'); x = ''
            else: return ''
    return 'Act amending ' + (', '.join(osad[:-1]) + ' and ' + osad[-1] if len(osad) > 1 else osad[0]) if osad else ''


def ajalugu(n):
    """Algataja rühm iga seaduseelnõu kohta alates IX koosseisust: {eelnõu tunnus: rühm}. Küsime algatajate kaupa valitsuse, komisjonide ja fraktsioonide eelnõud; ülejäänute algataja (saadikud, president või loendist puuduv rühm) on eelnõu enda kirjes. Kestab umbes veerand tundi ja seda on vaja ainult siis, kui varasemad koosseisud on failist puudu."""
    kelle = {}
    for a in rk('lists/draft-initiators'):
        r = ryhm([a])
        if r == SAADIK or a['name'] == '-': continue
        for v in [dict(membership=k) for k in range(n, ALGATAJAD_ALATES - 1, -1)] if a['name'] == 'Vabariigi Valitsus' else [{}]:      # valitsuse eelnõusid on ühe loendi jaoks liiga palju
            for q in terve('volumes/drafts', **v, initiatorUuid=a['uuid'], draftTypeCode='SE'): kelle[q['uuid']] = min(r, kelle.get(q['uuid'], r))
    for k in range(ALGATAJAD_ALATES, n):
        for q in terve('volumes/drafts', membership=k, draftTypeCode='SE'):
            if q['uuid'] not in kelle: kelle[q['uuid']] = ryhm(rk('volumes/drafts/' + q['uuid'])['initiators'])
    return kelle


def eelnoud(kaust):
    """Kaks faili ühest loendist. eelnoutee.json: iga vastu võetud seadus [number, nimi, nimi inglise keeles, algataja rühm, algatamise päev, päevi esimese, teise lugemise lõpuni ja vastuvõtmiseni].

    algatajad.json: [koosseis, avaistung, [[seaduseks, tagasi lükatud, tagasi võetud või tagastatud, langes välja, liideti teise eelnõuga, pooleli] algataja järgi: valitsus, komisjonid, fraktsioonid, saadikud], muid algatajaid]; `kes` on praeguse koosseisu eelnõude algatajad, et iga nädal küsida ainult uusi."""
    n = koosseis(); L = terve('volumes/drafts', membership=n, draftTypeCode='SE'); ev, av = vana(kaust, 'eelnoutee'), vana(kaust, 'algatajad'); ALGUS = algused()
    if len(L) < 40: raise RuntimeError(f'eelnoud: {n}. koosseisus ainult {len(L)} eelnõu')
    enne = {q[0]: q for q in ev.get('read', [])} if ev.get('koosseis') == n else {}; kes = dict(av.get('kes', {}))
    repo = {q[0]: q for q in vana(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/andmed'), 'algatajad').get('read', []) if q[0] < 15}      # IX–XIV koosseis on repos üle kontrollitud ega muutu enam
    varasemad = [repo.get(q[0], q) for q in av.get('read', []) if ALGATAJAD_ALATES <= q[0] < n]

    def loe(k, E, kelle):
        A = [[0] * 6 for _ in range(5)]
        for q in E: A[kelle(q)][TULEMUS.get(q['activeDraftStage'], 5)] += 1
        if k < n and sum(a[5] for a in A): raise RuntimeError(f'algatajad: {k}. koosseisus on tundmatu lõpuga eelnõusid')
        return [k, ALGUS[k], A[:4], sum(A[4])]
    if av.get('koosseis') != n or len(varasemad) != n - ALGATAJAD_ALATES:
        kelle = ajalugu(n); varasemad = [loe(k, terve('volumes/drafts', membership=k, draftTypeCode='SE'), lambda q: kelle.get(q['uuid'], SAADIK)) for k in range(ALGATAJAD_ALATES, n)]; kes = {str(q['mark']): kelle.get(q['uuid'], SAADIK) for q in L}
    omastav = lambda s: re.sub('seadustik$', 'seadustiku', re.sub('seadus$', 'seaduse', s)); tuntud = {omastav(q[1]): q[2] for q in sorted(vana(kaust, 'seadused').get('read', []), key=lambda q: -len(q[1]))}; kasitsi = {q[1]: q[2] for q in [*vana(kaust, 'riigikogu').get('read', []), *ev.get('read', [])] if q[2]}
    R = []
    for q in L:
        mark = q['mark']; vastu = TULEMUS.get(q['activeDraftStage']) == 0
        if str(mark) in kes and (not vastu or mark in enne): R += [enne[mark]] if vastu else []; continue
        d = rk('volumes/drafts/' + q['uuid']); kes[str(mark)] = ryhm(d['initiators'])
        if not vastu: continue
        # Lugemise päev on viimane täiskogu istung, kus see lugemine päevakorras oli
        P = {}; a, b = d['initiated'], d['accepted']
        for r in d['readings']:
            for e in r['proceedingEvents']:
                if e.get('sittingTitle', '').startswith('Täiskogu'): P[r['readingCode']] = max(e['date'][:10], P.get(r['readingCode'], ''))
        t = re.sub(r'\s+', ' ', q['title']).strip(); lug = [vahe(a, P[k]) if P.get(k) and P[k] <= b else None for k in ('FIRST_READING', 'SECOND_READING')]
        R.append([mark, t, kasitsi.get(t) or kasitsi.get(re.sub(r'[„"“”«»]', '', t)) or inglise(t, tuntud), kes[str(mark)], a, *lug, vahe(a, b)])
    if vead := [q[0] for q in R if q[7] < 0 or q[5] is not None and not 0 <= q[5] <= (q[6] if q[6] is not None else q[7]) <= q[7]]: raise RuntimeError(f'eelnoud: kuupäevad on vales järjekorras {vead}')
    print('eelnoutee: ingliskeelse nimeta', sum(not q[2] for q in R)); kirjuta(kaust, 'eelnoutee', dict(kuni=TANA.isoformat(), koosseis=n, algus=ALGUS[n], read=sorted(R, key=lambda q: q[0])), 40)
    kirjuta(kaust, 'algatajad', dict(kuni=TANA.isoformat(), koosseis=n, read=[*varasemad, loe(n, L, lambda q: kes[str(q['mark'])])], kes=kes), 7)


# ---- Arupärimised ja kirjalikud küsimused ----
AMETID = [('pm', 'peaminister'), ('haridus', 'haridus'), ('oigus', 'justiits'), ('sise', 'siseminister'), ('raha', 'rahandus'), ('sots', 'sotsiaal|tervise'), ('valis', 'välisminister'), ('kultuur', 'kultuuri'), ('kliima', 'kliima|energeetika'), ('kaitse', 'kaitseminister'), ('regio', 'regionaal'), ('majandus', 'majandus'), ('taristu', 'taristu')]
# Teema pealkirja sõnade järgi; loeb esimene sobiv rida
TEEMAD = [(k, re.compile(r)) for k, r in (
    ('maksud', r"mootorsõidukimaks|automaks|käibemaks|tulumaks|aktsiis|maksupaket"),
    ('kaitse', r"kaitsev[äa]e|kaitsemin|riigikait|\bkaitse(kulu|tööst|valdk|vara|eelar|võim|liid|liit|ringk|koost|valmid|fond|hang)|laskemoon|droonikait|õhuründem|õhutõrje|\bnato\b|julgeolekuol|mobilisat|ajateen|allohvits|ohvitser|sõjaväe|väeosa|polügoon|varjend|varjumis|tsiviilkait|tsiviilobj|elanikkonnakait|elanikkonna kait|harjutusväl|nursipalu|liitlas|raketi|mereväe|kriisi(valmi|kind|õpp|aja)|sabotaa|miinitõr|haubits|heidutus|sireen|ohutea|suurhal|rahuvalve|lasketiir|droon|reservv|(?<!toidu)julgeolek"),
    ('valis', r"ukrain|venemaa|vene (föd|sõj|agress)|sanktsioon|valgeven|iisrael|palesti|gaza|süüria|lähis-ida|välispoli|välissuht|saatkon|suursaad|diplomaat|usaid|\busa\b|\bmaga\b|ameerika|trump|hiina|taiwan|gruusia|moldova|ungari|venezuela|gröönim|välisüh|külmutatud vara|rahvusvahelis|kasahst|usbek|aafrik|armeen|\bslava|euroopa (liidu|komisj|parlam)|\bwho\b|\büro\b|lepingute ratif|vabariigiga|liidu programmi"),
    ('kord', r"polits|\bppa\b|\bpiir(i|il|ile|ivalve|ijär|iüle)\b|piiripu|piiriül|piirival|kontrolljoon|sisser[äa]n|immigr|migrats|rändet|rändev|\bränne|\brände|pagul|põgenik|varjupai|elamislu|kodakond|viisa|võõrtöö|vangi|vangla|kinnipee|karistu|kuriteg|kuritöö|kuritegev|narko|uimast|pääst|\brelv|tulirelv|häirekes|jälit|prokura|kaitsepolits|vägival|seksuaalku|pettus|pettur|poevarg|petuk|kurjateg|õhuruum|korrakait|terrori|väljasaat|vangide|lõhkum|numbrituvast|trahv|passide|kadunuks|vaenu|antisemit|organiseeritud|turvakaam|sisejulge|kiirabi ja päästet"),
    ('energia', r"elektri(?!lise|kitar)|elektr\b|energia|energee|tuulepar|tuulegen|tuuleener|tuuletööst|tuulik|tuuma|põlevkiv|\bgaas|maagaas|\blng\b|kütuse|\bkütus|taastuv|päikesep|võrgutas|võrgu tar|võrgutar|auvere|elering|enefit|biometa|biogaas|vesinik|soojus|küttehin|kaugküt|desünkr|estlink|\bets\b|\bets ?2|\bco2|süsinik|kliima(?!min)|rohepö|rohelepp|rohereform|heitme|andmekesk|süsteemiteen|varustuskind"),
    ('maksud', r"maks(?!ete|mise|misest|tud|ta\b)|aktsiis|eelarve|kärp|kokkuhoi|riigi raha|riigivõl|riigilaen|võlakoor|lisakul|riigi kulu|valitsuse kulu|kulude|kulutus|riigivalitsemise kul|defitsii|äriettevõt.*suhtas|rahalis(te|t) vahend|strateegilistele partn|partneritele eraldat|reservfon|tuluprognoos|800 miljon|riigireform|riigisektor|keskvalits|töökohtade vähend|palgataseme|lahkumishüv|asekantsleri hüv|ametnike"),
    ('kool', r"kool|haridus|õpetaj|õpila|õppe|\bõpp|õping|lasteaia|lasteaed|ülikool|üliõp|tudeng|teadusas|teadusr|teadlas|teadus- ja arend|eksam|gümnaas|huvihar|huviteg|huviring|edasiõpp|tehisintell|tehisaru|ti-hüp|ti hüp|tihüpe|eestikeel|eesti keel|venekeel|vene keel|keele(õp|osk|nõu|ink|sead|kur|am)|numeraalne"),
    ('tervis', r"haigl|haigus|\bhaige|\bravi|ravim|ravikind|\barst|perearst|eriarst|tervis|meditsi|kiirabi|vaktsi|hambara|patsien|\bvähi|vähiravi|psühh|vaimse|vaimne|\bõendus|\bõde|apteek|apteegi|sünnitusm|abort|epideem|covid|koroona|suitset|tubaka|sigaret|alkohol|doonor|elundi|nakkus|taastusr|eutanaas|elulõpu|viljatus|tervena"),
    ('pere', r"pension|\blaps|laste|lapse|last[ei]\b|alaealis|\bpere|perede|perek|abielu|sotsiaal(?!m|v)|hooldus|hooldaj|hooldek|hoolde|hoolekan|puue|puude|puudeg|töövõim|sündim|sündivus|sünnit|rahvastik|demogra|vanema|vaesus|vaesu|toimetulek|eaka|vanur|naiste tug|naiste ja meeste|naiste var|sooneut|sooident|soovahet|lgbt|asendusko|ohvriabi|matuse|iive|elanike vähen|elanikkonna vähen|sündide|elatis|rahva tuleviku|erivajad|tugispets|lahkunud inim|represseer|omastehool|abivahen|südamekodu|võrdse(t|te)? (kohtl|võimal)|pornogr"),
    ('tee', r"\btee(de|d|töö|hoiu|ehitu|taris|\b)|teede|teetig|teelõi|maantee|raudtee|\brail\b|baltica|\brongi|elron|\bbuss|bussi|ühistransp|transpor|liiklus|kiirus|praam|parvlae|laevaühen|laevalii|\bsild|\bsilla|püsiühend|lennu|sadam|nordica|taristu|infrastr|mootorsõid|\bauto|sõiduk|juhil(oa|ub)|juhtimise lub|tunnel|\btrass|veolub|tõukera|posti(?!meh)|omniva|postkont|lairiba|internetiüh|sõidusood|sõidupil|minimop|talviste ühend|internetitee"),
    ('loodus', r"\bmets|lageraie|\braie|keskkon|loodus|elurik|jahi|\bhun[dt]|ilves|\bkaru|punahirv|\blind|\blinnu|kormoran|pesitsus|\bkala|kaluri|põlluma|põllum|maaelu|maaharim|\btalu|toidu|\btoit|seakat|\bloom(?!i)|mesila|toidujulge|kasside|koerte|piima|mesin|jäätme|pakend|prügi|saaste|\bvee(k|v|h|r|m|\b)|joogive|\bmere|\brand|\branna|kaevand|karjäär|maavar|fosfor|soode|märgala|kaitseala|kaitse alla|agro\b|\brmk\b|reost|haisu|ilmastik|kuusei"),
    ('kultuur', r"kultuur|rahvusring|\berr\b|\berr-|\berri|\berm\b|\böö25|meedia|ajakirj|kirik|\busu|usuli|õigeusu|patriarh|nevski|muuseu|teatri|teater|kontser|laulu|tantsu|\bsport|\bspordi|sotsiaalmeedia|sotsiaalvõrgust|postimehe|delfi|jalgpall|olümp|film|\bkino|mälestus|muinsus|monumen|pronkss|haua|ajalool|propastop|infovä|kunst|näitus|digiarhi|ringhääl|raamat|kirjandus|hasart|kasiino|lõimum|striimer|sümbool|reklaam|südametunn|sõnavab"),
    ('oigus', r"kohtu|kohus|õigus|seadus|eelnõu|andmeka|andmete|andmek|andmed|andmeb|isikuand|register|registr|rahapesu|korrupts|huvide|huvigrup|konflikt|läbipaist|valimis|e-häl|hääletam|digi|e-riik|infosüst|järelevalv|parlament|riigikogu|vastutus|teabe|ametipiir|toimingupii|bürokra|halduskoorm|notar|pankrot|omand|sunduur|hoonestus|advoka|nõukog|krüpto|eesti\.ee|kaebe|tsiviilhag|riigikontrol|riigikants|küsimuste|küsimusele|kirjalik|salast|valitsus|valitsuse|peaminist|poliitika|usaldusk|avalikkusele eks|häälteen|riigiamet|taotluste komis|ministri|minister|väljaütl|toimikute|epstein|valeinfo|komando|riigiteenist|volikogu|auditi|statisti|infovahet|dokumend"),
    ('majandus', r"majand|ettevõt|äriüh|tööst|tööt|töökoh|tööjõu|tööpuu|tööhõi|platvormitöö|palk|palga|inflats|\bhinna|\bhind|hinnat|kaubandu|poed|jaekett|turism|majutus|eksport|invest|konkurents|\bpank|\bpanga|pangand|\blhv|mikroraha|makse|kindlustus|\beuri|eluase|üüri|korter|kinnisv|ehitus|hanke|hange|riigihan|startup|smartcap|e-resid|\blaen|tarbija|krediid|arengukava|ida-virum|regiona|maakon|maapiirk|omavalits|kohalik|\bvald|\bvalla|saarema|hiiuma|kagu|lõuna-eest|narva|tallinn|elamu|elukall|kaugtöö|keskpan|operail|teenuste ost|\btartu|setoma|võru|\blinna|osaüh|\boü"),
)]


def teema(t):
    t = re.sub(r'\s*\([^()]*\)\s*$', '', t.lower())      # „(siseminister)“ nime lõpus on see, kellelt küsiti, mitte teema
    return next((k for k, r in TEEMAD if r.search(t)), 'muu')


def kysimused(kaust):
    """Read: [kellelt, millest, 0 arupärimine või 1 kirjalik küsimus, mitmes kuu]. Tagasi võetud ja esitajale tagastatud küsimusi ridades ei ole, nende arv on eraldi. Pealkirju ega nimesid faili ei pane."""
    n = koosseis(); KELLELT = [k for k, _ in AMETID] + ['muu']; MILLEST = list(dict.fromkeys(k for k, _ in TEEMAD)) + ['muu']; R, vastus, valjas = [], [[], []], [[0, 0], [0, 0]]; esitatud = [0, 0]; kuud = {}
    for l, tee in enumerate(('interpellations', 'written-questions')):
        for q in terve('volumes/' + tee, membership=n):
            t = q['title'].lower(); esitatud[l] += 1; a = q['submittingDate']; k = (int(a[:4]), int(a[5:7])); kuud.setdefault(k, [0, 0])[l] += 1
            if m := re.search(r'\((tagastatud|tagasi v)', t): valjas[l][m[1] != 'tagastatud'] += 1; continue
            s = q.get('addressee') or {}; amet = ((s.get('role') or {}).get('name') or s.get('name') or '').lower(); R.append([next((i for i, (_, r) in enumerate(AMETID) if re.search(r, amet)), len(AMETID)), MILLEST.index(teema(q['title'])), l, k])
            b = (q.get('agendaItem') or {}).get('sittingDate') if l == 0 else (q.get('answerDocument') or {}).get('respondDate')
            if b and b[:10] <= TANA.isoformat() and vahe(a, b) >= 0: vastus[l].append(vahe(a, b))
    alles = lambda k: sum(q[2] == 0 and q[3] == k for q in R); a0 = min(kuud); nr = lambda k: (k[0] - a0[0]) * 12 + k[1] - a0[1]; tipp = max(kuud, key=lambda k: kuud[k][0])
    if len(R) > 300 and sum(q[1] == len(MILLEST) - 1 for q in R) > len(R) * .1: raise RuntimeError('kysimused: liiga palju teemata küsimusi')
    kirjuta(kaust, 'kysimused', dict(kuni=TANA.isoformat(), algus=a0, kuid=nr((TANA.year, TANA.month)) + 1, kellelt=KELLELT, millest=MILLEST, esitatud=esitatud, valjas=valjas, vastuseid=[len(v) for v in vastus], paevi=[round(statistics.median(v)) if v else None for v in vastus], tipp=[*tipp, kuud[tipp][0], alles(tipp)], read=sorted([*q[:3], nr(q[3])] for q in R)), 100)


# ---- Koosseisud ----
def liida(V):
    """Kokku puutuvad vahemikud üheks: fraktsiooni vahetus ei katkesta liikmeks olekut."""
    R = []
    for a, b in sorted(V):
        if R and vahe(R[-1][1], a) <= 1: R[-1][1] = max(R[-1][1], b)
        else: R.append([a, b])
    return R


def vahemikud(q, n, algus):
    """Mis ajal inimene selles koosseisus liige oli: [(algus, lõpp)]. Kui mõni vahemik lõpeb esimese kuue nädala jooksul (saadikust sai näiteks minister), võtame täpsed päevad liikme enda lehelt."""
    A = [v for v in [q.get('plenaryMembership')] + [f.get('membership') for f in q.get('factions') or []] if v and v['membershipNumber'] == n]
    # Mõnel asendusliikmel on allikas liikmeks oleku algus vale: fraktsiooni tuli ta alles päeval, mil liikmeks olek andmete järgi juba lõppes
    if len(A) > 1 and A[0] is q.get('plenaryMembership') and A[0]['startDate'] <= algus and min(v['startDate'] for v in A[1:]) >= (A[0].get('endDate') or '9999-12-31'): A = A[1:]
    V = liida({(v['startDate'], v.get('endDate') or '9999-12-31') for v in A}); hiljem = (datetime.date.fromisoformat(algus) + datetime.timedelta(45)).isoformat()
    if V and not any(algus < b <= hiljem for _, b in V): return V
    d = rk('plenary-members/' + q['uuid'], includeInactive='true')
    return liida({(v['startDate'], v.get('endDate') or '9999-12-31') for m in d['memberships'] if m['membershipNumber'] == n for v in m['membershipRoleItems']})


def algseis(M, n, algus):
    """Esimene päev alates avaistungist, mil kõik 101 kohta on täidetud, ja selle päeva liikmed."""
    V = {q['uuid']: vahemikud(q, n, algus) for q in M}
    for i in range(60):
        p = (datetime.date.fromisoformat(algus) + datetime.timedelta(i)).isoformat(); L = [q for q in M if any(a <= p < b for a, b in V[q['uuid']])]
        if len(L) == KOHTI: return p, L
    raise RuntimeError(f'koosseisud: {n}. koosseisus ei ole ühelgi päeval 101 liiget')


def koosseisud(kaust):
    """Read: [number, esimene päev, mil kõik 101 kohta olid täidetud, naisi, esimest korda Riigikogus (VII koosseisul null), [liikmeid vanuserühmas 20–29 … 70+], keskmine vanus, liikmeid koosseisu jooksul, neist naisi].

    Alguse seis enam ei muutu, nii et küsime ainult praegust koosseisu; kõiki siis, kui mõni on failist puudu."""
    n = koosseis(); enne = {q[0]: q for q in vana(kaust, 'koosseisud').get('read', [])}; puudu = [k for k in range(7, n + 1) if k not in enne]; ALGUS = algused(); R, olnud = [], set()
    for k in range(7 if puudu else n, n + 1):
        M = list({q['uuid']: q for q in rk('plenary-members', membership=k, status='ALL')}.values()); lopus = [len(M), sum(q['gender'] == 'FEMALE' for q in M)]
        if k in enne: R.append([*enne[k][:6], *lopus])
        else:
            p, L = algseis(M, k, ALGUS[k]); D = [int(p[:4]) - int(q['dateOfBirth'][:4]) - (p[5:] < q['dateOfBirth'][5:10]) for q in L]; ryhmad = [0] * 6
            for v in D: ryhmad[min(5, max(0, v // 10 - 2))] += 1
            if min(D) < 21 or max(D) > 95: raise RuntimeError(f'koosseisud: vanus {min(D)}–{max(D)}')
            R.append([k, p, sum(q['gender'] == 'FEMALE' for q in L), None if k == 7 else sum(q['uuid'] not in olnud for q in L), ryhmad, round(statistics.mean(D), 1), *lopus])
        olnud |= {q['uuid'] for q in M}
    kirjuta(kaust, 'koosseisud', dict(kuni=TANA.isoformat(), read=[enne[k] for k in sorted(enne) if k < R[0][0]] + R), 9)


def koik(kaust):
    """Kõik lehed; ühe viga ei peata teisi."""
    vead = []
    for f in (eelnoud, kysimused, koosseisud):
        try:
            f(kaust)
        except Exception as e:
            vead.append(f'{f.__name__}: {type(e).__name__} {e}'); print('VIGA', vead[-1])
    if vead:
        raise RuntimeError('jäi vanaks: ' + '; '.join(vead))
