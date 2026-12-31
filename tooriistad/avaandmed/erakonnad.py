"""Leht „Erakonnad“: iga registris oleva erakonna liikmed, kohad, hääled ja raha. Kutsub valimine.py kord päevas, valimisnädalal hääled iga kolme minuti järel.

Allikad: e-äriregister (erakondade loend, liikmete nimekirjad, nimed ja olek), Riigikogu avaandmed (fraktsioonid), Valimiste infosüsteemi avaandmed (hääled ja kohad 2023, 2024 ja 2025, siis 2027), ERJK (failist erakonnaraha.json).

Liikmete nimekirjast loeme ainult arvud kokku. Nimesid ega sünniaegu ei panda faili ega logisse."""
import collections, csv, datetime, html, io, json, re

from tervishoid import TANA, kirjuta
from rkapi import rk

REG = 'https://ariregister.rik.ee/est/'
# registrikood: (lühike nimi, tähis valimiste failides, registrisse kandmise päev). Uue erakonna leiab leht registrist ise, siis on lühike nimi sama mis ametlik
TEADA = {'80551335': ('Eesti 200', 'EE200', '2018-06-08'), '80040344': ('EKRE', 'EKRE', '1998-06-25'), '80243584': ('Isamaa', 'IE', '2006-11-15'), '80053370': ('Keskerakond', 'KESK', '1998-10-26'), '80626222': ('KOOS', 'KOOS', '2023-05-08'), '80608655': ('Parempoolsed', 'PP', '2022-03-15'), '80374223': ('Rahva Ühtsus', '', '2014-09-04'),
         '80643657': ('Rahvuslased ja Konservatiivid', 'EERK', '2024-08-07'), '80589722': ('Rahvusliberaalid', 'VAP', '2020-12-08'), '80043147': ('Reformierakond', 'REF', '1998-07-06'), '80223139': ('Rohelised', 'ROH', '2005-06-16'), '80052459': ('Sotsiaaldemokraadid', 'SDE', '1998-10-15'), '80060022': ('Vasakliit', 'EÜVP', '1998-12-01')}
FRAKTSIOON = {'Eesti 200': '80551335', 'Konservatiivse': '80040344', 'Isamaa': '80243584', 'Keskerakon': '80053370', 'Reformierakon': '80043147', 'Sotsiaaldemokraat': '80052459', 'Parempoolse': '80608655', 'Roheli': '80223139', 'mittekuuluvad': ''}
# erakondade järjekord failis valimised.json, ja kes seal on
VALDADES = ['80043147', '80040344', '80053370', '80551335', '80052459', '80243584', '80060022', '80608655', '80223139']
VANUS, LIITUS = (26, 36, 51, 66, 81), (2000, 2005, 2010, 2015, 2020)      # rühmade piirid: alla 26, 26–35, …; enne 2000, 2000–2004, …
paev = lambda s: datetime.date(*map(int, reversed(s.split('.')))) if re.fullmatch(r'\d\d\.\d\d\.\d{4}', s or '') else None
ilus = lambda n: n.replace('ISAMAA', 'Isamaa').replace(' - ', ' – ')


def ryhmad(L, piirid):
    O = [0] * (len(piirid) + 1)
    for v in L: O[sum(v >= p for p in piirid)] += 1
    return O


def liikmed(lae, kood):
    """[liikmeid, keskmine vanus, sel aastal liitunuid, viimase 30 päevaga liitunuid], vanuserühmad, liitumise aja rühmad."""
    R = list(csv.reader(io.StringIO(lae(f'{REG}political_party/members/{kood}?download=CSV') or ''), delimiter=';'))
    if not R or R[0][2:4] != ['Sünniaeg', 'Liikmeks astumise aeg']: raise RuntimeError(f'{kood}: liikmete nimekirja kuju on muutunud')
    S, A = [paev(q[2]) for q in R[1:] if len(q) > 3], [paev(q[3]) for q in R[1:] if len(q) > 3]; V = [TANA.year - s.year - ((TANA.month, TANA.day) < (s.month, s.day)) for s in S if s]; J = [a for a in A if a and a <= TANA]
    if not S or len(V) < len(S) * .95 or len(J) < len(S) * .95: raise RuntimeError(f'{kood}: ridu {len(S)}')
    return [len(S), round(sum(V) / len(V), 1), sum(a.year == TANA.year for a in J), sum((TANA - a).days < 30 for a in J)], ryhmad(V, VANUS), ryhmad([a.year for a in J], LIITUS)


def haaled(s):
    """Erakonna tähis: [hääli, % kõigist häältest, kohti] ühest tulemuste failist (Riigikogu ja Euroopa Parlament)."""
    s = s[:s.find('<districts>')] if '<districts>' in s else s
    return {k: [int(h), float(p), int(m)] for k, h, p, m in re.findall(r'<party>\s*<name>[^<]*</name>\s*<code>([^<]*)</code>\s*<votes>(\d+)</votes>\s*<percentage>([^<]*)</percentage>\s*<numberOfMandates>(\d+)', s)}


def volikogud(s):
    """Erakonna tähis: [hääli, % kõigist häältest, kohti volikogudes, mitmes vallas või linnas oli nimekiri, mitmes sai kohti]."""
    O, V = {}, 0
    for u in re.findall(r'<resultsInAdminUnit>[\s\S]*?</resultsInAdminUnit>', s):
        kogu = '<code>0000</code>' in u.split('</adminUnit>')[0]
        if not kogu and '<mandateCount>' not in u: continue      # maakond
        V += not kogu
        for k, q in re.findall(r'<party>\s*<name>[^<]*</name>\s*<code>([^<]*)</code>([\s\S]*?)</party>', u):
            a = lambda t: float((re.search(rf'<{t}>([\d.]+)', q) or [0, 0])[1]); r = O.setdefault(k, [0, 0, 0, 0, 0])
            if kogu: r[0], r[1] = int(a('votes')), a('percentage')
            else: m = int(a('numberOfMandates')); r[2] += m; r[3] += 1; r[4] += m > 0
    return O, V


def suurim(W, r):
    """Vald või linn, kus erakond sai 2023. aastal kõige suurema osa sealsetest häältest, ja see osa protsentides. Alla 500 häälega valdu (Ruhnu, Kihnu, Vormsi) ei arvesta: seal loeb iga üksik hääl."""
    i = VALDADES.index(r); a, b = max((x[3][i] / sum(x[3]), x[0]) for x in W if sum(x[3]) >= 500); return [b, round(a * 100, 1)]


def varasemad(xml, kaust, vana):
    """Lõppenud valimised, mis enam ei muutu: {registrikood: {rk, ep, kov}} ja valdade arv 2025. aastal."""
    rk23, ep, (kov, vallad) = haaled(xml('RK_2023', 'RESULTS')), haaled(xml('EP_2024', 'RESULTS')), volikogud(xml('KOV_2025', 'RESULTS'))
    e = collections.Counter()
    for t, q in re.findall(r'<partyCode>([^<]*)</partyCode>([\s\S]*?)</party>', xml('RK_2023', 'VOTING_RESULT_IN_COUNTIES')):
        m = re.search(r'<rowName>Nimekiri kokku</rowName>[\s\S]*?<name>E-hääled</name>\s*<value>(\d+)', q); e[t] += int(m[1]) if m else 0
    if sum(q[2] for q in rk23.values()) != 101 or sum(e.values()) != 312181 or sum(q[2] for q in ep.values()) != 7 or not 70 < vallad < 90: raise RuntimeError(f'varasemad valimised: {len(rk23)}, {len(ep)}, {vallad}')
    W = vana(kaust, 'valimised')['read']; O = {}
    for r, (_, t, _) in TEADA.items():
        q = {}
        if t in rk23:
            q['rk'] = [*rk23[t], e[t], *suurim(W, r)]
        if t in ep: q['ep'] = ep[t]
        if t in kov: q['kov'] = kov[t]
        O[r] = q
    return O, vallad


def erakonnad(kaust, lae, xml, vana, uus, kandideerib):
    """Read tähestiku järjekorras: {k: registrikood, n: lühike nimi, t: ametlik nimi, v: varasemad nimed registris, r: registrisse kandmise päev, s: olek (R või L), l: liikmete arvud, a: vanuserühmad, j: liitumise aja rühmad,
    f: kohti fraktsioonis, rk/ep/kov: eelmised valimised, raha: [aasta, tulu, riigitoetus, annetused, liikmemaks, laenud, tulu varalt], kand: kandidaate 2027, m: tähis 2027. aasta failides}. `ajalugu`: [päev, {kood: liikmeid}] kord nädalas. `haaled`: 2027. aasta seis."""
    enne = vana(kaust, 'erakonnad') or {}; E = {q['k']: q for q in enne.get('read', [])}
    h = lae(REG + 'political_party') or ''; i = h.find('political_party/members/'); osa = h[:h.find('</table>', i)]; KOOD = list(dict.fromkeys(re.findall(r'political_party/members/(\d{8})', osa)))
    if not 8 <= len(KOOD) <= 30: raise RuntimeError(f'erakondi {len(KOOD)}')
    if enne.get('vallad') and all('rk' in q or q['k'] not in VALDADES for q in E.values()): V, vallad = {k: {n: q[n] for n in ('rk', 'ep', 'kov') if n in q} for k, q in E.items()}, enne['vallad']
    else: V, vallad = varasemad(xml, kaust, vana)
    W = vana(kaust, 'valimised')['read']; F = collections.Counter()
    for k, q in V.items():
        if 'rk' in q: q['rk'] = [*q['rk'][:4], *suurim(W, k)]
    for m in rk('plenary-members', lang='et'):
        # Lahkunul on avatud rida „mittekuuluvad“. Kui avatud rida ei ole üldse (näiteks ameti vahetuse ajal), siis loeb viimati lõppenud rida, nagu ka ametlikes hääletustulemustes
        n = max((((f.get('membership') or {}).get('endDate') or '9', f['name']) for f in m.get('factions') or [] if f.get('active', True)), default=('', 'mittekuuluvad'))[1]; k = next((k for t, k in FRAKTSIOON.items() if t in n), None)
        if k is None: raise RuntimeError(f'tundmatu fraktsioon: {n}')
        F[k] += 1
    if not 95 <= sum(F.values()) <= 101: raise RuntimeError(f'Riigikogus {sum(F.values())} liiget')
    R = vana(kaust, 'erakonnaraha'); y, Z = R['read'][-1]; L = []
    kand, nimed27 = collections.Counter(), {}
    if kandideerib:
        for t, m, n in re.findall(r'<partyCode>([^<]*)</partyCode>\s*<partyName>([^<]*)</partyName>[\s\S]*?<numberOfCandidates>(\d+)', xml(uus, 'ELECTION_CANDIDATES')):
            if int(n): kand[t] += int(n); nimed27[t] = html.unescape(m)
    for k in KOOD:
        d = next(q for q in json.loads(lae(f'{REG}api/autocomplete?q={k}'))['data'] if str(q['reg_code']) == k); t = ilus(d['name']); n, tahis, r = TEADA.get(k, (t, '', '')); l, a, j = liikmed(lae, k); raha = [e for e in (d['name'], *d['historical_names']) if ilus(e).replace('EKRE – ', '') in R['erakonnad']]
        nimed = [ilus(x) if not x.isupper() else ' '.join(w.capitalize() for w in x.split()) for x in d['historical_names'] if not re.match(r'MTÜ|Mittetulundusühing', x)]; q = dict(k=k, n=n, t=t, v=[x for x in nimed if x.casefold() not in t.casefold()], r=r, s=d['status'], l=l, a=a, j=j, f=F[k], **V.get(k, {}))
        if raha:
            w = Z.get(str(R['erakonnad'].index(ilus(raha[0]).replace('EKRE – ', ''))))
            if w: q['raha'] = [y, sum(w[0]), w[0][0], w[0][1] + w[0][5], w[0][2], w[0][4], w[0][3]]
        L.append(q)
    if nimed27:      # iga nimekiri peab leidma oma erakonna; muidu jäävad kandidaatide arvud kõigil tulemata, et lehel ei oleks kellegi kohta valet teadet
        O, puudu = seosta(L, nimed27)
        if puudu: print('VIGA erakonnad: registrist ei leitud', '; '.join(puudu))
        else:
            for q in L:
                if q['k'] in O: q['m'] = O[q['k']]; q['kand'] = kand[O[q['k']]]
    AJ = [q for q in enne.get('ajalugu', []) if q[0] < TANA.isoformat()]
    if AJ and (TANA - datetime.date.fromisoformat(AJ[-1][0])).days < 7 and len(AJ) > 1: AJ.pop()      # viimane seis on alati tänane, varasemad on nädalase vahega
    kirjuta(kaust, 'erakonnad', dict(kuni=TANA.isoformat(), rahvast=sum((vana(kaust, 'rahvastik') or {}).get('in', [])), vallad=vallad, vabad=F[''], **({'haaled': enne['haaled']} if 'haaled' in enne else {}), ajalugu=[*AJ, [TANA.isoformat(), {q['k']: q['l'][0] for q in L}]][-60:], read=sorted(L, key=lambda q: tahestik(q['n']))), 8)


def tahestik(n):
    """Eesti tähestiku järjekord."""
    return ['abcdefghijklmnopqrsšzžtuvwõäöüxy'.find(t) for t in n.casefold() if t.isalpha() or t.isdigit()]


lihtne = lambda n: re.sub(r'[\W_]|eesti(?!maa)|erakon[dn]a?', '', re.sub(r'^EKRE\s*[-–]', '', n).casefold())


def seosta(read, nimed):
    """Erakonnad valimiste failis: ({registrikood: tähis}, leidmata nimed). Võrdleme ametlikku, lühikest ja varasemaid nimesid, siis varasemate valimiste tähist. Üksikkandidaadid jäävad välja."""
    O, puudu = {}, []
    for t, n in nimed.items():
        if 'SIK' in t and 'ksik' in n: continue
        k = next((q['k'] for q in read if lihtne(n) in {lihtne(e) for e in (q['t'], q['n'], *q['v'])}), None) or next((q['k'] for q in read if q.get('m') == t or TEADA.get(q['k'], ('', '', ''))[1] == t), None)
        if k and k not in O: O[k] = t
        else: puudu.append(n)
    return O, puudu


def erakondade_haaled(kaust, xml, vana, uus, algus):
    """Valimisõhtul: `haaled`: [[loetud jaoskondi, kokku, kas e-hääled on loetud], {registrikood: [hääli, %, kohti]}]. Muutmata seisu uuesti ei kirjuta."""
    d = vana(kaust, 'erakonnad')
    if not d or TANA < algus or TANA > algus + datetime.timedelta(35): return
    s = xml(uus, 'RESULTS'); m = re.search(r'<confirmedPollingStationsCount>(\d+)</confirmedPollingStationsCount>\s*<totalPollingStationsCount>(\d+)', s); H = haaled(s)
    if not m or not sum(q[0] for q in H.values()):
        if 'haaled' in d: raise RuntimeError('erakondade hääled puuduvad, varem olid')
        return
    S, puudu = seosta(d['read'], {t: html.unescape(n) for n, t in re.findall(r'<party>\s*<name>([^<]*)</name>\s*<code>([^<]*)', s) if t in H}); O = {k: H[t] for k, t in S.items()}
    if puudu: print('VIGA erakondade hääled: registrist ei leitud', '; '.join(puudu))
    uued = [[int(m[1]), int(m[2]), int('<eVotesCounted>true' in s)], O]
    if d.get('haaled') != uued: d['haaled'] = uued; d.pop('seis', None); kirjuta(kaust, 'erakonnad', d, 8)
