"""Teema „Eesti sõjad“: lugude sammud, kihelkondade omanikud ja rinde kuupäevad → eestiavaandmed/andmed/soda_*.json ja sojapiirid.json.
Käivita: python3 -B tooriistad/avaandmed/sojad.py [loo nimi …]
Sündmused, kuupäevad ja arvud: eestikeelse Vikipeedia artiklid (1. jaanuari 2027 väljavõte) ja Läti Henriku kroonika nende kaudu. Andmed ei muutu, seda skripti on vaja ainult paranduste jaoks.
Alad: kihelkonnad failist andmed/murded.json. Vanemates sõdades on ala kuulunud sellele, kelle käes oli lähim linnus või maakond; 1918–1944 on kuupäev arvutatud lähimate teadaolevate kohtade järgi. Mõlemad on umbkaudsed ja lehel nii kirjas.
"""
import datetime
import json
import math
import pathlib
import re
import sys


def ll(x, y):
    """L-EST97 → pikkus- ja laiuskraad (sama valem mis yhis/kaart.js)."""
    a, f, e0 = 6378137, 1 / 298.257222101, None
    e = math.sqrt(2 * f - f * f)
    d = math.radians
    m = lambda b: math.cos(b) / math.sqrt(1 - (e * math.sin(b)) ** 2)
    t = lambda b: math.tan(math.pi / 4 - b / 2) / ((1 - e * math.sin(b)) / (1 + e * math.sin(b))) ** (e / 2)
    b1, b2, b0 = d(59 + 1 / 3), d(58), d(57.517553930555556)
    n = (math.log(m(b1)) - math.log(m(b2))) / (math.log(t(b1)) - math.log(t(b2)))
    F = m(b1) / (n * t(b1) ** n)
    r0 = a * F * t(b0) ** n
    dx, dy = x - 500000, r0 - (y - 6375000)
    r = math.hypot(dx, dy)
    T = (r / (a * F)) ** (1 / n)
    b = math.pi / 2 - 2 * math.atan(T)
    for _ in range(6):
        b = math.pi / 2 - 2 * math.atan(T * ((1 - e * math.sin(b)) / (1 + e * math.sin(b))) ** (e / 2))
    return math.degrees(math.atan2(dx, dy) / n) + 24, math.degrees(b)


def xy(lon, lat):
    """Pikkus- ja laiuskraad → L-EST97, täpsus alla 1 m (Newtoni samm valemile ll)."""
    x, y = 500000 + (lon - 24) * 111320 * math.cos(math.radians(lat)), 6375000 + (lat - 57.51755) * 111400
    for _ in range(5):
        a, b = ll(x, y)
        x += (lon - a) * 111320 * math.cos(math.radians(lat))
        y += (lat - b) * 111400
    return round(x), round(y)


JUUR = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed' / 'andmed'
KI = json.loads((JUUR / 'murded.json').read_text())['kihelkonnad']
NR = {k[0]: i for i, k in enumerate(KI)}
TSENTER = [(360000 + k[1] * 100, 6370000 + k[2] * 100) for k in KI]

KOHT = {'Tori': (547761, 6482438), 'Suure-Jaani': (585467, 6489137), 'Käina': (429399, 6521484), 'Emmaste': (418061, 6507949), 'Heltermaa': (444317, 6525520), 'Varbla': (484922, 6476254), 'Kõrgessaare': (411905, 6538957), 'Narva': (738716, 6589425), 'Narva-Jõesuu': (728266, 6596248), 'Vasknarva': (714733, 6546535), 'Vastseliina': (700198, 6403740), 'Räpina': (703848, 6445104), 'Võru': (678415, 6414737), 'Kanepi': (662897, 6430863),
    'Kunda': (643352, 6599247), 'Rakvere': (634419, 6580948), 'Valga': (623194, 6405963), 'Tapa': (611098, 6569931), 'Viitna': (614926, 6593381), 'Torma': (657821, 6523138), 'Mõisaküla': (569715, 6439681), 'Kärstna': (606027, 6446679), 'Taagepera': (600393, 6427484),
    'Jõgeva': (638568, 6514082), 'Aegviidu': (592128, 6572615), 'Jäneda': (596398, 6568963), 'Lehtse': (604222, 6569540), 'Järva-Jaani': (608328, 6546119), 'Ambla': (605859, 6563284), 'Kuusalu': (581383, 6590616), 'Valkla': (575918, 6593406), 'Kehra': (575736, 6578272), 'Loksa': (597019, 6605773),
    'Kaarepere': (645722, 6504684), 'Elva': (642136, 6456563), 'Jõhvi': (694494, 6584995), 'Vaivara': (715103, 6587227), 'Meriküla': (724601, 6591739), 'Utria': (719300, 6593300), 'Rõngu': (632366, 6446962), 'Puka': (631836, 6437039), 'Sangaste': (637810, 6422681), 'Orava': (704521, 6422371), 'Mehikoorma': (703576, 6460198),
    'Avinurme': (664501, 6542185), 'Iisaku': (689632, 6555726), 'Lohusuu': (675528, 6538225), 'Rakke': (629047, 6540945), 'Tamsalu': (620961, 6559812), 'Simuna': (637423, 6547882), 'Helme': (611075, 6432165), 'Tõrva': (613857, 6430526), 'Karksi': (592269, 6441530), 'Otepää': (647811, 6437858), 'Põlva': (681223, 6439584),
    'Antsla': (650313, 6412417), 'Rõuge': (673912, 6402457), 'Mõniste': (656084, 6388528), 'Hargla': (644329, 6387952), 'Mustvee': (669439, 6526888), 'Kallaste': (683032, 6506813), 'Paide': (589243, 6528025), 'Viljandi': (593137, 6469928), 'Põltsamaa': (614700, 6503154), 'Pärnu': (530760, 6471617), 'Haapsalu': (473492, 6532848),
    'Kuressaare': (411353, 6457437), 'Kärdla': (427820, 6540367), 'Tallinn': (542400, 6588900), 'Märjamaa': (524933, 6529588), 'Rapla': (546442, 6540210), 'Türi': (582020, 6519725), 'Vändra': (560160, 6502087), 'Kilingi-Nõmme': (556538, 6445970), 'Häädemeeste': (529102, 6437687), 'Abja': (579742, 6444023), 'Virtsu': (473022, 6492920),
    'Pärnu-Jaagupi': (529620, 6496999), 'Sillamäe': (712483, 6590502), 'Paldiski': (505591, 6580101), 'Porkuni': (626220, 6563542), 'Keila': (522396, 6574917), 'Risti': (503193, 6539889), 'Lihula': (490652, 6506086), 'Tehumardi': (396465, 6452083), 'Kuivastu': (462939, 6492391), 'Orissaare': (446452, 6491255), 'Tudulinna': (676805, 6548163),
    'Haljala': (628047, 6590642), 'Kose': (566832, 6560955), 'Juuru': (554643, 6547319), 'Tartu': (659300, 6474000), 'Kihnu': (500000, 6443214), 'Koeru': (614800, 6535900), 'Kadrina': (621654, 6579911), 'Mustjala': (400500, 6480300),
    'Erastvere': (664925, 6427880), 'Vanamõisa': (587337, 6478950), 'Leole': (588204, 6490964), 'Soontagana': (509399, 6502416), 'Muhu': (452197, 6493890), 'Valjala': (429430, 6474655), 'Varbola': (529270, 6544719), 'Lohu': (544544, 6554998), 'Kanavere': (561136, 6558742), 'Padise': (507586, 6564618), 'Pöide': (444585, 6485773),
    'Purtsa': (416065, 6485487), 'Maasilinn': (444701, 6492066), 'Hummuli': (622146, 6420397), 'Kasaritsa': (680244, 6408521), 'Vinni': (638399, 6575505), 'Pühajõe': (700507, 6587396), 'Kastre': (681596, 6475519), 'Koluvere': (506362, 6529360), 'Laiuse': (644260, 6518949), 'Harku': (533922, 6582698), 'Sõjamäe': (548500, 6587300), 'Pirita': (547300, 6592500),
    'Sinimäed': (717300, 6588200), 'Paju': (624700, 6410800), 'Sõrve': (384733, 6420362), 'Osmussaar': (467900, 6573500), 'Tagalaht': (390500, 6482500), 'Juminda': (588600, 6613000), 'Saaremaa': (418000, 6473000), 'Voltveti': (565500, 6446300), 'Kesk-Eesti': (600000, 6520000)}
for n, lo, la in [('Petseri', 27.60, 57.82), ('Võnnu', 25.27, 57.33), ('Ümera', 25.30, 57.53), ('Riia', 24.11, 56.95), ('Pihkva', 28.33, 57.82), ('Novgorod', 29.6, 58.5), ('Peterburi', 30.3, 59.93), ('Irboska', 27.86, 57.71), ('Turu', 22.27, 60.45), ('Soome', 24.9, 60.15), ('Taani', 20.6, 59.1), ('Rootsi', 20.6, 59.5), ('Ida-Preisi', 21.2, 56.4), ('Marienburg', 27.05, 57.42), ('Ikla', 24.35, 57.87), ('Jamburg', 28.61, 59.37)]:
    KOHT[n] = xy(lo, la)

MK = {'Saaremaa': 'Anseküla Jaani Jämaja Kaarma Karja Kihelkonna Kärla Muhu Mustjala Püha Pöide Valjala', 'Hiiumaa': 'Emmaste Käina Pühalepa Reigi', 'Tühi': 'Emmaste Käina Pühalepa Reigi Vormsi Kihnu',
    'Läänemaa': 'Ridala Martna Kullamaa Lääne-Nigula Noarootsi Kirbla Lihula Hanila Karuse Varbla Tõstamaa Audru Mihkli Pärnu-Jaagupi Vigala Märjamaa Pärnu', 'Soontagana': 'Mihkli Varbla Tõstamaa Audru Pärnu-Jaagupi Pärnu',
    'Harjumaa': 'Hageri Nissi Rapla Juuru Kose', 'Revala': 'Keila Harju-Madise Risti Jüri Jõelähtme Harju-Jaani Kuusalu', 'Järvamaa': 'Ambla Järva-Jaani Järva-Madise Koeru Peetri Paide Türi Anna',
    'Virumaa': 'Haljala Kadrina Rakvere Viru-Jaagupi Viru-Nigula Lüganuse Jõhvi Vaivara Iisaku Simuna Väike-Maarja', 'Vaiga': 'Laiuse Palamuse Äksi Maarja-Magdaleena Kodavere Torma Kursi Põltsamaa Pilistvere Kolga-Jaani',
    'Sakala': 'Vändra Suure-Jaani Viljandi Kõpu Paistu Tarvastu Halliste Karksi Helme Saarde Häädemeeste Tori', 'Ugandi': 'Tartu-Maarja Nõo Kambja Võnnu Puhja Rannu Rõngu Otepää Sangaste Karula Urvaste Kanepi Põlva Räpina Rõuge Hargla Vastseliina Luke',
    'Setumaa': 'Setumaa', 'Vormsi': 'Vormsi', 'Kihnu': 'Kihnu',
    # 14.–16. sajand: piiskoppide ja ordu maad
    'TartuPk': 'Tartu-Maarja Nõo Kambja Võnnu Puhja Rannu Rõngu Otepää Sangaste Urvaste Kanepi Põlva Räpina Rõuge Vastseliina Luke Äksi Maarja-Magdaleena Kodavere Palamuse Torma', 'OrduLõuna': 'Vändra Suure-Jaani Viljandi Kõpu Paistu Tarvastu Halliste Karksi Helme Saarde Häädemeeste Tori Pärnu Karula Hargla Laiuse Põltsamaa Pilistvere Kolga-Jaani Kursi',
    'OrduSaared': 'Pöide Muhu Jaani Valjala', 'Lääne': 'Ridala Martna Kullamaa Lääne-Nigula Noarootsi Kirbla Lihula Hanila Karuse Varbla Tõstamaa Audru Mihkli Pärnu-Jaagupi Vigala Märjamaa Vormsi Kihnu',
    # Liivi sõda: linnuste järgi
    'lNarva': 'Vaivara Jõhvi Iisaku', 'lRakvere': 'Haljala Kadrina Rakvere Viru-Jaagupi Viru-Nigula Lüganuse Simuna Väike-Maarja', 'lViljandi': 'Viljandi Suure-Jaani Kõpu Paistu', 'lKarksi': 'Karksi Halliste', 'lHelme': 'Helme Karula Hargla', 'lTarvastu': 'Tarvastu',
    'lPõltsamaa': 'Põltsamaa Pilistvere Kolga-Jaani Kursi', 'lPärnu': 'Pärnu Audru Tori Saarde Häädemeeste Tõstamaa Vändra Kihnu', 'lHaapsalu': 'Ridala Martna Lääne-Nigula Noarootsi Vormsi', 'lLihula': 'Kirbla Lihula Hanila Karuse Varbla Mihkli Pärnu-Jaagupi Vigala Märjamaa Kullamaa',
    'lPadise': 'Harju-Madise Risti', 'lTallinn': 'Jüri Jõelähtme Harju-Jaani Keila', 'lHarju': 'Hageri Nissi Rapla Juuru Kose Kuusalu', 'lSaaremaa': 'Anseküla Jämaja Kaarma Karja Kihelkonna Kärla Mustjala Püha Valjala Jaani Pöide Muhu'}
KOIK = [k[0] for k in KI]
MANNER = [n for n in KOIK if n not in (MK['Saaremaa'] + ' ' + MK['Tühi'] + ' Setumaa').split()]


def kihelkonnad(t):
    """„Sakala Ugandi Tartu-Maarja“ → numbrid."""
    N = []
    for s in t.split():
        N += {'Manner': MANNER, 'Kõik': KOIK}.get(s) or ([s] if s in NR and s not in MK else MK[s].split() if s in MK else [s])
    return [NR[n] for n in dict.fromkeys(N)]


def paev(s):
    """„1343-04-23“ → päeva number (aasta 1 algusest)."""
    return datetime.date.fromisoformat(s).toordinal()


def kaks(s):
    a = [x.strip() for x in s.split(' | ')]
    assert len(a) == 2, s
    return [a[0], re.sub(r'(?<=\d) (?=\d{3}\b)', ',', a[1])]   # inglise tekstis 10,000


def punkt(n):
    return [round(v) for v in KOHT[n]]


def S(aeg, silt, p, t, v='', n='', a='', peatu=''):
    """Üks samm. v: „O: Sakala Ugandi; E: Harjumaa“, n: „lahing Ümera; tuli Otepää“, a: „O Riia Otepää; E Tartu Võnnu“. Koha nime teine kuju käib kaldkriipsu taga: „lahing Sõjamäe“."""
    o = {'t': paev(aeg), 'k': kaks(silt), 'p': kaks(p), 'x': kaks(t)}
    assert len(o['x'][0]) <= 235 and len(o['x'][1]) <= 265, (silt, len(o['x'][0]), len(o['x'][1]))
    if v:
        o['v'] = {q.split(':')[0].strip(): kihelkonnad(q.split(':')[1]) for q in v.split(';')}
    if n:
        o['n'] = [[*punkt(k.split('=')[0]), m, k.split('=')[-1]] for m, k in (q.strip().split(' ', 1) for q in n.split(';'))]
    if a:
        o['a'] = [[q.split()[0], *punkt(q.split()[1]), *punkt(q.split()[2])] for q in a.split(';')]
    return o


def kokku(pooled, algus, sammud):
    """Iga kihelkonna omanikud: [[päev, pool], …]. Sammu sees vahetuvad lähemad enne, et kaart liiguks sujuvalt."""
    P = [[] for _ in KI]
    for q in algus.split(';'):
        for i in kihelkonnad(q.split(':')[1]):
            P[i] = [[0, q.split(':')[0].strip()]]
    assert all(P), [KI[i][0] for i, p in enumerate(P) if not p]
    eel = sammud[0]['t'] - 60
    for s in sammud:
        uued = [(i, pool) for pool, I in s.get('v', {}).items() for i in I if P[i][-1][1] != pool]
        K = [(k[0], k[1]) for k in s.get('n', [])] or [(a[3], a[4]) for a in s.get('a', [])] or [TSENTER[i] for i, _ in uued][:1]
        kaugus = {i: min(math.dist(TSENTER[i], k) for k in K) for i, _ in uued}
        J = sorted(kaugus, key=kaugus.get)
        for i, pool in uued:
            P[i].append([round(s['t'] - (s['t'] - eel) * .6 * (1 - (J.index(i) + 1) / len(J))), pool])
        eel = s['t']
    return P


def rindest(algus, faasid):
    """Kuupäevad lähimate kohtade järgi. faas = (pool, {'Narva': '1918-11-28', 'Tallinn': None, …}); None: siia ei jõutud."""
    P = [[[0, algus.get(k[0], algus['*'])]] for k in KI]
    for pool, kohad, *ainult in faasid:
        L = [(KOHT[n], d and paev(d)) for n, d in kohad.items()]
        for i, c in enumerate(TSENTER):
            if ainult and KI[i][0] not in ainult[0]:
                continue
            T = sorted((math.dist(c, k), d or 0) for k, d in L)[:3]
            if not T[0][1] or P[i][-1][1] == pool:
                continue
            W = [(1 / (q + 3000) ** 2, d) for q, d in T if d and q < T[0][0] + 30000]
            P[i].append([round(sum(w * d for w, d in W) / sum(w for w, _ in W)), pool])
    return P


LOOD, TAPNE = {}, {}
VARV = {'E': '#e9c46a', 'O': '#8fa8d8', 'T': '#e07a94', 'R': '#63b0e6', 'V': '#d0705a', 'N': '#cf5f4e', 'P': '#b58be0', 'S': '#8b93ad', 'B': '#6fbfa6'}


LYHI = {'E': 'Eestlased | Estonians', 'O': 'Ordu | The order', 'T': 'Taani | Denmark', 'R': 'Rootsi | Sweden', 'V': 'Venemaa | Russia', 'P': 'Poola | Poland', 'S': 'Saksamaa | Germany', 'B': 'Piiskopid | Bishops', 'N': 'Punaarmee | Red Army'}


def lugu(nimi, pooled, sammud, algus=None, P=None, lyhi=None):
    for s in sammud:
        assert s['t'] > 0
    assert [s['t'] for s in sammud] == sorted(s['t'] for s in sammud), nimi
    o = {'pooled': {k: [*kaks(v), VARV[k], kaks({**LYHI, **(lyhi or {})}[k])] for k, v in pooled.items()}, 's': sammud, 'k': P or kokku(pooled, algus, sammud)}
    TAPNE[nimi] = [(s['t'], s.pop('v')) for s in sammud if 'v' in s]  # sammude täpsed päevad lehe „kelleall“ jaoks
    LOOD[nimi] = o


# ---------- Muistne vabadusvõitlus ----------
lugu('vabadusvoitlus', {'E': 'Eestlased | Estonians', 'O': 'Riia piiskop ja ordu | Bishop of Riga and the order', 'T': 'Taani | Denmark', 'V': 'Novgorod ja Pihkva | Novgorod and Pskov'}, [
    S('1208-09-15', 'Sügis 1208 | Autumn 1208', 'Sõda algab Ugandis | War begins in Ugandi', 'Riia väed ja latgalid tungivad Lõuna-Eestisse ning põletavad Otepää linnuse. Sõda kestab peaaegu 20 aastat ja jõuab lõpuks igasse maakonda. | Forces from Riga and the Latgalians invade southern Estonia and burn the stronghold of Otepää. The war lasts almost 20 years and finally reaches every county.', n='tuli Otepää', a='O Võnnu Otepää'),
    S('1210-09-10', 'Sügis 1210 | Autumn 1210', 'Ümera lahing: eestlased võidavad | Battle of Ümera: the Estonians win', 'Eestlased piiravad Võnnu linnust ja taganevad siis. Jälitajad satuvad Ümera jõe ääres metsas varitsusse ja saavad lüüa. Lahingupaik on tänapäeva Lätis. | The Estonians besiege the castle of Cēsis and then pull back. Their pursuers walk into a forest ambush by the Ümera river and are beaten. The site is in present-day Latvia.', n='lahing Ümera', a='E Otepää Võnnu'),
    S('1211-03-01', 'Märts 1211 | March 1211', 'Viljandi peab kuus päeva vastu | Viljandi holds out for six days', 'Riia vägi piirab Viljandi linnust. Kuue päeva pärast lubavad sakalased ristiusu vastu võtta ja piirajad lahkuvad, aga rahu ei jää püsima. | The army from Riga besieges Viljandi. After six days the people of Sakala promise to accept Christianity and the besiegers leave, but the peace does not last.', n='piiramine Viljandi', a='O Riia Viljandi'),
    S('1212-03-15', 'Kevad 1212 | Spring 1212', 'Katk ja kolmeaastane vaherahu | Plague and a three-year truce', 'Vastastikused rüüsteretked ulatuvad Järvamaani välja. Kui maal levib katk, sõlmivad pooled kolmeks aastaks vaherahu. | Raids from both sides reach as far as Järvamaa. When plague spreads across the land, the two sides agree on three years of peace.', a='O Võnnu Järva-Jaani;E Viljandi Võnnu'),
    S('1215-04-01', 'Kevad 1215 | Spring 1215', 'Leole langeb, Lembitu võetakse vangi | Leole falls, Lembitu is captured', 'Riia vägi süütab Sakalas Leole linnuse põlema ja kaitsjad annavad alla. Sakalaste vanem Lembitu võetakse vangi ja ristitakse. | The army from Riga sets the stronghold of Leole in Sakala on fire and the defenders give up. Lembitu, an elder of Sakala, is taken prisoner and baptised.', n='tuli Leole', a='O Riia Leole'),
    S('1215-09-15', 'Sügis 1215 | Autumn 1215', 'Ugandi ja Sakala alistuvad | Ugandi and Sakala submit', 'Eestlaste katse ühiselt Riiat rünnata ei õnnestu. Pärast uusi rüüsteretki lasevad ugalased ja sakalased end ristida. | A joint Estonian attempt to attack Riga fails. After new raids the people of Ugandi and Sakala let themselves be baptised.', v='O: Ugandi Sakala'),
    S('1216-02-01', 'Talv 1216 | Winter 1216', 'Soontagana annab alla | Soontagana surrenders', 'Riia vägi piirab Läänemaa lõunaosas Soontagana linnust. Umbes kümne päeva pärast lasevad kaitsjad end ristida. | The army from Riga besieges the stronghold of Soontagana in southern Läänemaa. After about ten days the defenders accept baptism.', v='O: Soontagana', n='piiramine Soontagana', a='O Riia Soontagana'),
    S('1217-03-05', 'Talv 1217 | Winter 1217', 'Sakslased peavad Otepäält lahkuma | The Germans must leave Otepää', 'Novgorodi ja Pihkva vägi piirab koos saarlaste, harjulaste ja sakalastega Otepää linnust 17 päeva. Näljas kaitsjad lepivad kokku, et sakslased lahkuvad. | An army from Novgorod and Pskov, with men from Saaremaa, Harjumaa and Sakala, besieges Otepää for 17 days. The starving defenders agree that the Germans will leave.', v='E: Ugandi Sakala Soontagana', n='piiramine Otepää', a='V Pihkva Otepää;E Viljandi Otepää'),
    S('1217-09-21', '21. september 1217 | 21 September 1217', 'Madisepäeva lahing | Battle of St Matthew’s Day', 'Viljandi lähedal kohtuvad Lembitu kogutud malev ja Riia vägi. Eestlased saavad lüüa. Langevad nii Lembitu kui ka Riia poolel võidelnud liivlaste vanem Kaupo. | The army gathered by Lembitu meets the forces of Riga near Viljandi. The Estonians are defeated. Both Lembitu and Kaupo, a Livonian elder fighting for Riga, are killed.', v='O: Sakala Vaiga', n='lahing Vanamõisa=Madisepäeva lahing/St Matthew’s Day', a='O Riia Vanamõisa;E Kesk-Eesti Vanamõisa'),
    S('1218-02-15', 'Talv 1218 | Winter 1218', 'Läänemaa ja Järvamaa lepivad rahu | Läänemaa and Järvamaa make peace', 'Riia vägi rüüstab Läänemaad ja sealsed vanemad tunnistavad Riia võimu. Ka järvalased kordavad oma lubadusi. | The army from Riga ravages Läänemaa and its elders accept the rule of Riga. The people of Järvamaa also renew their promises.', v='O: Läänemaa Järvamaa Ugandi', a='O Riia Lihula'),
    S('1219-06-15', 'Juuni 1219 | June 1219', 'Taanlased maabuvad Tallinnas | The Danes land in Tallinn', 'Taani kuningas Valdemar II tuleb laevadega Lindanise linnuse alla. Eestlased ründavad laagrit, aga kaotavad. Aasta lõpuks on Revala maakond Taani käes. | King Valdemar II of Denmark arrives by ship at the stronghold of Lindanise. The Estonians attack his camp but lose. By the end of the year the county of Revala is Danish.', v='T: Revala', n='lahing Tallinn=Lindanise', a='T Taani Tallinn'),
    S('1220-03-15', 'Kevad 1220 | Spring 1220', 'Mandri vanemad alistuvad | The mainland elders submit', 'Riia vägi rüüstab Harjumaad ja Varbola linnus palub rahu. Kevadeks tunnistab kogu manner kas Riia piiskopi või Taani kuninga võimu. | The army from Riga ravages Harjumaa and the stronghold of Varbola asks for peace. By spring the whole mainland accepts either the bishop of Riga or the king of Denmark.', v='T: Harjumaa Virumaa Järvamaa', n='piiramine Varbola', a='O Riia Varbola'),
    S('1220-08-08', 'August 1220 | August 1220', 'Saarlased vallutavad Lihula | The islanders take Lihula', 'Rootslased hõivavad Lihula linnuse. Saarlased piiravad selle ümber, panevad põlema ja tapavad peaaegu kõik rootslased. Rohkem Rootsi sellesse sõtta ei sekku. | The Swedes occupy the stronghold of Lihula. The islanders surround it, set it on fire and kill almost all the Swedes. Sweden does not join this war again.', n='tuli Lihula', a='E Valjala Lihula'),
    S('1222-09-01', 'Suvi 1222 | Summer 1222', 'Saarlased lõhuvad taanlaste linnuse | The islanders destroy the Danish castle', 'Taani kuningas laseb Saaremaale kivilinnuse ehitada. Saarlased teevad 17 kiviheitemasinat, sunnivad taanlased lahkuma ja lammutavad linnuse maani maha. | The king of Denmark has a stone castle built on Saaremaa. The islanders make 17 stone-throwers, force the Danes to leave and tear the castle down.', n='lahing Saaremaa'),
    S('1223-02-10', '29. jaanuar 1223 | 29 January 1223', 'Viljandist algab suur ülestõus | A great uprising starts in Viljandi', 'Sakalased tapavad Viljandi linnuses orduvennad. Ülestõus haarab kogu mandri, taanlastele jääb ainult Tallinn. Appi kutsutakse Novgorodi ja Pihkva mehed. | The people of Sakala kill the brothers of the order in Viljandi. The uprising spreads across the mainland and the Danes keep only Tallinn. Men from Novgorod and Pskov are called to help.', v='E: Harjumaa Keila Harju-Madise Risti Jõelähtme Harju-Jaani Kuusalu Järvamaa Virumaa Läänemaa Vaiga Sakala Ugandi', n='lahing Viljandi;piiramine Tallinn', a='V Pihkva Tartu;E Varbola Tallinn'),
    S('1223-08-15', 'August 1223 | August 1223', 'Viljandi annab alla | Viljandi surrenders', 'Riia vägi piirab Viljandit 1. augustist. Kahe nädala pärast lõpetavad kaitsjad vastupanu ja Sakala alistub uuesti. | The army from Riga besieges Viljandi from 1 August. Two weeks later the defenders stop fighting and Sakala submits again.', v='O: Sakala', n='piiramine Viljandi', a='O Riia Viljandi'),
    S('1224-02-01', 'Talv 1224 | Winter 1224', 'Harju, Järva ja Viru alistuvad uuesti | Harju, Järva and Viru submit again', 'Riia ja Taani väed piiravad Harjumaal Lohu linnust kaks nädalat. Pärast selle langemist alistuvad ka järvalased ja virulased. | The forces of Riga and Denmark besiege the stronghold of Lohu in Harjumaa for two weeks. When it falls, the people of Järvamaa and Virumaa also submit.', v='T: Harjumaa Revala Virumaa Järvamaa', n='piiramine Lohu', a='O Viljandi Lohu;T Tallinn Lohu'),
    S('1224-08-31', 'August 1224 | August 1224', 'Tartu langeb | Tartu falls', 'Tartut kaitsevad eestlased koos vürst Vjatško ja tema 200 mehega. Linnus vallutatakse tormijooksuga ja peaaegu kõik kaitsjad tapetakse. Manner on vallutatud. | Estonians defend Tartu with Prince Vyachko and his 200 men. The stronghold is stormed and almost all the defenders are killed. The mainland has been conquered.', v='O: Ugandi Vaiga Läänemaa', n='tuli Tartu', a='O Riia Tartu'),
    S('1227-02-03', '3. veebruar 1227 | 3 February 1227', 'Viimasena alistub Saaremaa | Saaremaa is the last to submit', 'Üle mere jää tuleb kroonika järgi 20 000 meest. Muhu linnus langeb kuuendal päeval ja kaitsjad tapetakse. Seejärel annab alla Valjala. | According to the chronicle, 20 000 men come across the sea ice. The stronghold of Muhu falls on the sixth day and its defenders are killed. Then Valjala surrenders.', v='O: Saaremaa Tühi', n='tuli Muhu;piiramine Valjala', a='O Pärnu Muhu'),
    S('1238-06-07', 'Juuni 1238 | June 1238', 'Võitjad jagavad maa omavahel | The victors divide the land', 'Stensby lepinguga saab Taani Harju- ja Virumaa koos Tallinnaga. Mujal valitsevad ordu ning Tartu ja Saare-Lääne piiskop. | By the Treaty of Stensby Denmark gets Harjumaa and Virumaa with Tallinn. Elsewhere the order and the bishops of Tartu and Ösel–Wiek rule.', v='O: Järvamaa; T: Harjumaa Revala Virumaa'),
], algus='E: Kõik; V: Setumaa', lyhi={'O': 'Riia ja ordu | Riga', 'V': 'Pihkva | Pskov'})

# ---------- Jüriöö ülestõus ----------
lugu('jyrioo', {'E': 'Ülestõusnud eestlased | Estonian rebels', 'T': 'Taani kuningas | King of Denmark', 'O': 'Ordu | The order', 'B': 'Piiskopid | Bishops', 'V': 'Pihkva | Pskov', 'R': 'Rootsi | Sweden'}, [
    S('1343-04-23', '23. aprill 1343 | 23 April 1343', 'Harjumaa tõuseb üles | Harjumaa rises up', 'Ööl vastu jüripäeva hakatakse mõisaid põletama ja sakslasi tapma. Novgorodi kroonika järgi sai surma 300 inimest, teise kroonika järgi 1800. | On the night before St George’s Day people begin to burn manors and kill Germans. The Novgorod chronicle speaks of 300 dead, another chronicle of 1800.', v='E: Harjumaa Revala', n='tuli Kose=Harjumaa/Harjumaa'),
    S('1343-04-28', 'Aprilli lõpp 1343 | Late April 1343', 'Padise põleb, Tallinn on piiratud | Padise burns, Tallinn is besieged', 'Ülestõusnud põletavad Padise kloostri ja tapavad 28 munka. Nad valivad endale neli kuningat ja asuvad Tallinna piirama. | The rebels burn Padise Abbey and kill 28 monks. They choose four kings and besiege Tallinn.', n='tuli Padise;piiramine Tallinn', a='E Varbola Padise;E Kose Tallinn'),
    S('1343-05-01', 'Mai algus 1343 | Early May 1343', 'Ülestõus jõuab Läänemaale | The uprising reaches Läänemaa', 'Läänemaalased piiravad Haapsalu linnust. Harjulased saadavad saadikud Soome, et Rootsi foogtidelt abi paluda. | The people of Läänemaa besiege Haapsalu castle. Harjumaa sends envoys to Finland to ask the Swedish bailiffs for help.', v='E: Lääne', n='piiramine Haapsalu', a='E Tallinn Soome'),
    S('1343-05-04', '4. mai 1343 | 4 May 1343', 'Neli kuningat tapetakse Paides | The four kings are killed in Paide', 'Ordu kutsub eestlaste juhid Paide linnusesse läbi rääkima. Kohtumine lõpeb võitlusega: kõik neli kuningat ja nende kaaslased tapetakse. | The order invites the Estonian leaders to talks at Paide castle. The meeting ends in a fight: all four kings and their companions are killed.', n='lahing Paide', a='E Kose Paide;O Viljandi Paide'),
    S('1343-05-11', '11. mai 1343 | 11 May 1343', 'Kanavere lahing | Battle of Kanavere', 'Ordu vägi liigub Tallinna poole ja võidab eestlasi Kanavere soos. Kroonika räägib 1600 langenust, ajaloolased peavad seda arvu liiga suureks. | The order’s army moves towards Tallinn and beats the Estonians in the Kanavere bog. The chronicle speaks of 1600 dead; historians think the number is too high.', n='lahing Kanavere', a='O Paide Kanavere'),
    S('1343-05-14', '14. mai 1343 | 14 May 1343', 'Sõjamäe lahing | Battle of Sõjamäe', 'Tallinna lähedal purustab ordu ratsavägi linna piiranud eestlased. Kroonika järgi langeb 3000 inimest. Tallinn on piiramisest vaba. | Near Tallinn the order’s cavalry crushes the Estonians who had besieged the town. According to the chronicle 3000 people are killed. The siege is over.', v='O: Jüri Jõelähtme Harju-Jaani', n='lahing Sõjamäe', a='O Kanavere Sõjamäe'),
    S('1343-05-19', '19. mai 1343 | 19 May 1343', 'Rootsi abi jääb hiljaks | Swedish help comes too late', 'Viiburi ja Turu foogtide laevad jõuavad Tallinna alla mõni päev pärast lahingut. Tallinna ja Rakvere linnus on juba ordu käes ja Haapsalu piiramine lõpeb. | The ships of the bailiffs of Vyborg and Turku reach Tallinn a few days after the battle. The order already holds the castles of Tallinn and Rakvere, and the siege of Haapsalu ends.', v='O: Virumaa Kuusalu Keila; B: Lääne', n='piiramine Haapsalu', a='R Soome Tallinn;O Tallinn Haapsalu'),
    S('1343-06-01', '1. juuni 1343 | 1 June 1343', 'Pihkva vägi käib Otepääni | The Pskov army gets as far as Otepää', 'Umbes 5000 meest rüüstab Tartu piiskopi maid. Tagasiteel peetakse Vastseliina lähedal lahing. | About 5000 men ravage the lands of the bishop of Tartu. On their way back a battle is fought near Vastseliina.', n='lahing Vastseliina', a='V Pihkva Otepää'),
    S('1343-07-31', 'Juuli 1343 | July 1343', 'Saarlased võtavad Pöide linnuse | The islanders take Pöide castle', 'Saaremaal algab ülestõus. Kaheksa päeva pärast annab Pöide ordulinnus alla. Kaitsjad tapetakse, kuigi neile oli lubatud vaba lahkumine. | An uprising starts on Saaremaa. After eight days the order’s castle at Pöide surrenders. The defenders are killed although they had been promised free passage.', v='E: Saaremaa', n='piiramine Pöide', a='E Valjala Pöide'),
    S('1343-11-25', 'November 1343 | November 1343', 'Harjumaa surutakse maha | Harjumaa is crushed', 'Preisimaalt jõuab kohale ordu abivägi. Harjulaste kaks viimast linnust vallutatakse, arvatavasti olid need Varbola ja Lohu. Maakond rüüstatakse. | The order’s reinforcements arrive from Prussia. The last two strongholds of Harjumaa are taken, probably Varbola and Lohu. The county is ravaged.', v='O: Harjumaa Revala', n='tuli Varbola;tuli Lohu', a='O Ida-Preisi Varbola'),
    S('1344-02-16', 'Veebruar 1344 | February 1344', 'Saarlaste juht Vesse hukatakse | Vesse, leader of the islanders, is executed', 'Ordu vägi tuleb üle jää ja vallutab saarlaste linnuse, arvatavasti Purtsa. Vesse hukatakse, aga sulailm sunnib ordu lahkuma ja Saaremaa jääb vabaks. | The order’s army crosses the ice and storms the islanders’ stronghold, probably Purtsa. Vesse is executed, but thaw forces the order to leave and Saaremaa stays free.', n='tuli Purtsa', a='O Lihula Purtsa'),
    S('1345-02-15', 'Talv 1345 | Winter 1345', 'Saarlased annavad relvad ära | The islanders hand over their weapons', 'Pärast teist sõjakäiku lepitakse kokku: saarlased annavad relvad ära, annavad pantvange ja lõhuvad oma linnuse. Ordu saab uueks tugipunktiks Maasilinna. | After a second campaign the two sides agree: the islanders give up their weapons, hand over hostages and pull down their stronghold. Maasilinn becomes the order’s new base.', v='O: OrduSaared; B: Saaremaa', n='märk Maasilinn', a='O Lihula Maasilinn'),
    S('1346-08-29', 'August 1346 | August 1346', 'Taani müüb Põhja-Eesti | Denmark sells northern Estonia', 'Taani kuningas müüb Harju- ja Virumaa koos Tallinnaga 19 000 marga eest ordule. Nüüd valitseb ordu suuremat osa Eestist. | The king of Denmark sells Harjumaa and Virumaa with Tallinn to the order for 19 000 marks. The order now rules most of Estonia.', v='O: Harjumaa Revala Virumaa', n='märk Tallinn'),
], algus='T: Harjumaa Revala Virumaa; O: Järvamaa OrduLõuna OrduSaared; B: TartuPk Lääne Hiiumaa Anseküla Jämaja Kaarma Karja Kihelkonna Kärla Mustjala Püha; V: Setumaa')

# ---------- Liivi sõda ----------
lugu('liivisoda', {'V': 'Moskva tsaaririik | Tsardom of Moscow', 'R': 'Rootsi | Sweden', 'P': 'Poola-Leedu | Poland–Lithuania', 'T': 'Taani | Denmark', 'O': 'Ordu ja piiskopid | The order and bishops'}, [
    S('1558-05-11', '11. mai 1558 | 11 May 1558', 'Narva langeb | Narva falls', 'Tsaar Ivan IV väed on jaanuarist saadik Eestit rüüstanud. Mais puhkeb Narvas tulekahju. Venelased kasutavad segadust ära ja vallutavad linna. | The troops of Tsar Ivan IV have been raiding Estonia since January. In May a fire breaks out in Narva and the Russians take the town in the confusion.', v='V: lNarva', n='tuli Narva', a='V Novgorod Narva'),
    S('1558-08-20', 'Suvi 1558 | Summer 1558', 'Tartu alistub | Tartu surrenders', '18. juulil annab Tartu piiskop linna Vene vägedele üle. Suve lõpuks on tsaari käes ka Vastseliina, Rakvere ja Laiuse linnus. | On 18 July the bishop of Tartu hands the town over to the Russians. By the end of summer the tsar also holds the castles of Vastseliina, Rakvere and Laiuse.', v='V: TartuPk lRakvere Laiuse Karula', n='piiramine Tartu;piiramine Vastseliina;piiramine Rakvere', a='V Pihkva Tartu;V Narva Rakvere'),
    S('1560-04-20', 'Kevad 1560 | Spring 1560', 'Taani saab Saaremaa | Denmark gets Saaremaa', 'Saare-Lääne piiskop müüb oma maad Taani kuningale. Kuressaarde saabub neid valitsema kuninga 19-aastane vend hertsog Magnus. | The bishop of Ösel–Wiek sells his lands to the king of Denmark. The king’s 19-year-old brother, Duke Magnus, arrives in Kuressaare to rule them.', v='T: lSaaremaa lHaapsalu lLihula Hiiumaa', n='märk Kuressaare', a='T Taani Kuressaare'),
    S('1560-10-15', 'Sügis 1560 | Autumn 1560', 'Viljandi langeb, talupojad tõusevad üles | Viljandi falls, peasants revolt', 'Augustis annab alla ordu tugevaim linnus Viljandi. Sügisel hakkavad Harju- ja Läänemaa talupojad mõisaid põletama ja piiravad Koluvere linnust, aga saavad lüüa. | In August Viljandi, the order’s strongest castle, surrenders. In autumn the peasants of Harjumaa and Läänemaa burn manors and besiege Koluvere castle, but are defeated.', v='V: lViljandi lTarvastu lPõltsamaa', n='piiramine Viljandi;lahing Koluvere', a='V Tartu Viljandi'),
    S('1561-06-06', 'Juuni 1561 | June 1561', 'Tallinn valib Rootsi | Tallinn chooses Sweden', 'Tallinn ja Harju-Viru rüütlid annavad truudusvande Rootsi kuningale. Aasta lõpus ordu laguneb ja selle lõunapoolsed maad saab Poola kuningas. | Tallinn and the knights of Harju-Viru swear loyalty to the king of Sweden. At the end of the year the order is dissolved and its southern lands go to the king of Poland.', v='R: lTallinn lHarju lPadise; P: lPärnu lKarksi lHelme Järvamaa', n='märk Tallinn', a='R Soome Tallinn'),
    S('1563-08-04', 'August 1563 | August 1563', 'Rootsi võtab Läänemaa ja Hiiumaa | Sweden takes Läänemaa and Hiiumaa', 'Aasta varem said rootslased Paide ja Pärnu, nüüd vallutavad nad taanlastelt Haapsalu, Lihula ja Hiiumaa. Endised naabrid sõdivad Eestis omavahel. | The Swedes took Paide and Pärnu a year earlier; now they capture Haapsalu, Lihula and Hiiumaa from the Danes. Former neighbours fight each other in Estonia.', v='R: Järvamaa lPärnu lKarksi lHaapsalu lLihula Hiiumaa', n='piiramine Haapsalu', a='R Tallinn Haapsalu;R Tallinn Paide'),
    S('1565-06-15', 'Juuni 1565 | June 1565', 'Poola saab Pärnu | Poland gets Pärnu', 'Poola palgasõdurid hõivavad Pärnu linna. Külad jäävad aastateks sõjasalkade rüüstata. | Mercenaries in Polish service seize the town of Pärnu. For years the villages are left to raiding bands.', v='P: lPärnu', n='lahing Pärnu'),
    S('1570-08-21', 'August 1570 | August 1570', 'Magnus piirab Tallinna 30 nädalat | Magnus besieges Tallinn for 30 weeks', 'Tsaar on kuulutanud hertsog Magnuse Liivimaa kuningaks. Magnus piirab Vene vägedega Tallinna, aga peab märtsis 1571 tühjade kätega lahkuma. | The tsar has named Duke Magnus king of Livonia. Magnus besieges Tallinn with Russian troops, but has to leave empty-handed in March 1571.', n='piiramine Tallinn', a='V Narva Tallinn'),
    S('1573-01-01', '1. jaanuar 1573 | 1 January 1573', 'Paide langeb, Koluveres võidab Rootsi | Paide falls, Sweden wins at Koluvere', 'Paide linnuse vallutamist juhib tsaar Ivan IV ise ja kaitsjad tapetakse. 23. jaanuaril löövad rootslased Koluvere all palju suuremat Vene väge. | Tsar Ivan IV himself leads the capture of Paide castle and the defenders are killed. On 23 January the Swedes beat a much larger Russian army at Koluvere.', v='V: Järvamaa lKarksi', n='tuli Paide;lahing Koluvere', a='V Narva Paide'),
    S('1575-07-06', 'Juuli 1575 | July 1575', 'Pärnu langeb | Pärnu falls', 'Vene väed vallutavad kümnepäevase piiramise järel Pärnu. Nende käes on nüüd suurem osa Lõuna-Eestist. | Russian troops take Pärnu after a ten-day siege. They now hold most of southern Estonia.', v='V: lPärnu lHelme', n='piiramine Pärnu', a='V Viljandi Pärnu'),
    S('1576-02-22', 'Veebruar 1576 | February 1576', 'Rootsile jääb ainult Tallinn | Sweden keeps only Tallinn', 'Koluvere, Lihula, Haapsalu ja Padise annavad peaaegu võitluseta alla. Mandril on Rootsi käes veel ainult Tallinn ja selle ümbrus. | Koluvere, Lihula, Haapsalu and Padise surrender almost without a fight. On the mainland Sweden now holds only Tallinn and its surroundings.', v='V: lHaapsalu lLihula lPadise lHarju', n='piiramine Haapsalu;piiramine Padise', a='V Pärnu Haapsalu'),
    S('1577-03-15', 'Talv 1577 | Winter 1577', 'Tallinn peab vastu | Tallinn holds out', 'Vene väed piiravad Tallinna üle seitsme nädala ja lahkuvad siis. Pirita klooster põletatakse maha ja seda ei ehitata enam kunagi üles. | Russian troops besiege Tallinn for more than seven weeks and then leave. Pirita convent is burnt down and never recovers.', n='piiramine Tallinn;tuli Pirita', a='V Rakvere Tallinn'),
    S('1580-12-28', 'Detsember 1580 | December 1580', 'Nälg sunnib Padise alistuma | Starving Padise surrenders', 'Rootsi hakkab kaotatud maid tagasi võtma. Padise kloostris peavad piiratud venelased vastu 13 nädalat ja annavad siis linnuse üle. | Sweden goes on the offensive. The besieged Russians in Padise monastery hold out for 13 weeks and then hand it over.', v='R: lPadise lHarju', n='piiramine Padise', a='R Tallinn Padise'),
    S('1581-09-06', '6. september 1581 | 6 September 1581', 'Rootsi vallutab Narva | Sweden takes Narva', 'Pontus De la Gardie vägi võtab ühe aasta jooksul Rakvere, Haapsalu, Lihula, Narva ja Paide. Narva vallutamisel tapetakse tuhandeid inimesi. | Within one year the army of Pontus De la Gardie takes Rakvere, Haapsalu, Lihula, Narva and Paide. Thousands of people are killed when Narva is stormed.', v='R: lRakvere lHaapsalu lLihula lNarva Järvamaa', n='tuli Narva;piiramine Rakvere;piiramine Paide', a='R Soome Narva;R Tallinn Rakvere'),
    S('1582-01-15', 'Jaanuar 1582 | January 1582', 'Poola saab Lõuna-Eesti | Poland gets southern Estonia', 'Poola kuningas on tsaari Pihkva all kitsikusse ajanud. Jam Zapolski vaherahuga loovutab tsaar Poolale Tartu, Viljandi, Pärnu ja teised Lõuna-Eesti linnused. | The king of Poland has cornered the tsar at Pskov. By the truce of Yam-Zapolsky the tsar gives up Tartu, Viljandi, Pärnu and the other castles of southern Estonia to Poland.', v='P: TartuPk Laiuse Karula lViljandi lTarvastu lPõltsamaa lKarksi lHelme lPärnu', n='märk Tartu;märk Viljandi;märk Pärnu'),
    S('1583-08-10', 'August 1583 | August 1583', 'Sõda lõpeb | The war ends', 'Pljussa vaherahu järel on Eesti kolme riigi käes: põhjas valitseb Rootsi, lõunas Poola, Saaremaal Taani. Paljud külad on tühjad. | After the truce of Plyussa three states share Estonia: Sweden in the north, Poland in the south and Denmark on Saaremaa. Many villages stand empty.', n='märk Narva'),
], algus='O: Kõik; V: Setumaa', lyhi={'V': 'Moskva | Moscow', 'O': 'Ordu ja piiskopid | The order and bishops'})

# ---------- Põhjasõda ----------
lugu('pohjasoda', {'R': 'Rootsi | Sweden', 'V': 'Venemaa | Russia'}, [
    S('1700-10-04', 'Oktoober 1700 | October 1700', 'Peeter I piirab Narvat | Peter I besieges Narva', 'Tsaar Peeter I toob Narva alla umbes 37 000 meest ja laseb linna suurtükkidega pommitada. Rootsi garnison peab vastu. | Tsar Peter I brings about 37 000 men to Narva and bombards the town. The Swedish garrison holds out.', n='piiramine Narva', a='V Novgorod Narva'),
    S('1700-11-30', '30. november 1700 | 30 November 1700', 'Narva lahing: Rootsi võidab | Battle of Narva: Sweden wins', 'Kuningas Karl XII tuleb 10 500 mehega appi ja ründab lumetuisus üle kolme korra suuremat Vene väge. See on üks Rootsi ajaloo kuulsamaid võite. | King Charles XII comes to the rescue with 10 500 men and attacks a Russian army more than three times larger in a snowstorm. It is one of the most famous victories in Swedish history.', n='lahing Narva', a='R Tallinn Narva'),
    S('1701-09-15', 'September 1701 | September 1701', 'Rüüsteretked Võrumaale | Raids into Võrumaa', 'Karl XII läheb peaväega Poola sõdima. Eestisse jääb vähe sõdureid ja Vene väesalgad tungivad Räpina, Kasaritsa ja Rõuge alla. | Charles XII takes the main army to fight in Poland. Few soldiers stay in Estonia and Russian detachments push to Räpina, Kasaritsa and Rõuge.', n='lahing Räpina;lahing Kasaritsa;lahing Rõuge', a='V Pihkva Kasaritsa'),
    S('1702-01-09', '9. jaanuar 1702 | 9 January 1702', 'Erastvere lahing | Battle of Erastvere', 'Boriss Šeremetevi juhitud Vene vägi võidab esimest korda selles sõjas suure lahingu. Rootslased taganevad. | The Russian army led by Boris Sheremetev wins its first major battle of this war. The Swedes retreat.', n='lahing Erastvere', a='V Pihkva Erastvere'),
    S('1702-07-29', '29. juuli 1702 | 29 July 1702', 'Hummuli lahing | Battle of Hummuli', 'Umbes 19 000 venelast võidab 7000 rootslast. Lõuna-Eesti jääb kaitseta: külad ja mõisad põletatakse ning inimesi viiakse vangi. | About 19 000 Russians beat 7000 Swedes. Southern Estonia is left without protection: villages and manors are burnt and people are taken prisoner.', n='lahing Hummuli', a='V Vastseliina Hummuli'),
    S('1703-09-05', 'September 1703 | September 1703', 'Rakvere põleb | Rakvere burns', 'Vene vägi liigub Narva poolt läbi Virumaa. Rootslased süütavad Rakveres oma laod ja taganevad, pärast seda põletatakse ka linn. | A Russian army moves through Virumaa from Narva. The Swedes set fire to their stores in Rakvere and retreat; then the town is burnt as well.', n='tuli Rakvere;tuli Jõhvi', a='V Novgorod Rakvere'),
    S('1704-05-14', '14. mai 1704 | 14 May 1704', 'Lahing Emajõel | Battle on the Emajõgi river', 'Vene väed sulgevad Kastre juures jõe ja vallutavad Peipsi järve Rootsi sõjalaevad. Rootslaste ülem laseb oma laeva õhku. | Russian troops block the river at Kastre and capture the Swedish warships of Lake Peipus. The Swedish commander blows up his own ship.', n='lahing Kastre', a='V Pihkva Kastre'),
    S('1704-07-24', '24. juuli 1704 | 24 July 1704', 'Tartu alistub | Tartu surrenders', 'Tartut piiratakse kuus nädalat. Kui linnamüür variseb ja Vene sõdurid tungivad sisse, annab garnison alla. | Tartu is besieged for six weeks. When the town wall collapses and Russian soldiers break in, the garrison surrenders.', v='V: TartuPk Karula Hargla Laiuse', n='piiramine Tartu', a='V Pihkva Tartu'),
    S('1704-08-20', 'August 1704 | August 1704', 'Narva vallutatakse | Narva is taken', 'Peeter I väed vallutavad Narva tormijooksuga ja linn rüüstatakse. Rootsile jäävad Tallinn, Pärnu ning Lääne- ja Kesk-Eesti. | The troops of Peter I storm Narva and the town is looted. Sweden keeps Tallinn, Pärnu and western and central Estonia.', v='V: lNarva lRakvere', n='tuli Narva', a='V Peterburi Narva'),
    S('1708-07-25', 'Suvi 1708 | Summer 1708', 'Tartu hävitatakse | Tartu is destroyed', 'Peeter I laseb Tartu elanikud Venemaale viia ning linna kindlustused õhkida ja majad põletada. Linnast jäävad järele varemed. | Peter I has the people of Tartu taken to Russia, the fortifications blown up and the houses burnt. Only ruins are left of the town.', n='tuli Tartu'),
    S('1710-08-23', 'August 1710 | August 1710', 'Pärnu alistub ja katk levib | Pärnu surrenders and plague spreads', 'Pärast kaotust Poltaava lahingus ei saa Rootsi enam abi saata. Samal ajal jõuab Eestisse katk, mis tapab rohkem inimesi kui sõda ise. | After losing the battle of Poltava, Sweden can send no more help. At the same time plague reaches Estonia and kills more people than the war itself.', v='V: OrduLõuna lPärnu', n='piiramine Pärnu', a='V Riia Pärnu'),
    S('1710-10-10', 'Sügis 1710 | Autumn 1710', 'Tallinn annab alla | Tallinn surrenders', '10. oktoobril kirjutatakse Harkus alla Tallinna alistumisele. Linnas on katku surnud suurem osa rahvast. Sügisel alistub ka Kuressaare. | On 10 October the surrender of Tallinn is signed at Harku. Most of the townspeople have died of plague. Kuressaare surrenders in autumn too.', v='V: Kõik', n='piiramine Tallinn;piiramine Kuressaare', a='V Pärnu Tallinn'),
    S('1712-06-01', '1712 | 1712', 'Külad on tühjad | The villages are empty', 'Talude loendus näitab katku jälge: Läänemaal oli surnud 83%, Harjumaal 80% ning Järva- ja Virumaal 70% inimestest. Hiiumaal suri 53%. | A count of farms shows the toll of the plague: 83% of people had died in Läänemaa, 80% in Harjumaa and 70% in Järvamaa and Virumaa. On Hiiumaa 53% died.', n='arv Märjamaa=83%;arv Kose=80%;arv Koeru=70%;arv Rakvere=70%;arv Kärdla=53%'),
    S('1721-09-10', '10. september 1721 | 10 September 1721', 'Rahu: Eesti läheb Venemaale | Peace: Estonia goes to Russia', 'Uusikaupunki rahuga loovutab Rootsi Eesti ametlikult Venemaale. Järgmine suur sõda jõuab siia alles ligi 200 aasta pärast. | By the Treaty of Nystad Sweden officially gives Estonia to Russia. The next great war does not reach these parts for almost 200 years.', n='märk Tallinn;märk Tartu'),
], algus='R: Kõik; V: Setumaa')

# ---------- Vabadussõja rinne ----------
EI = None
RINNE1918 = rindest({'*': 'E', 'Setumaa': 'E'}, [
    ('N', {'Narva': '1918-11-28', 'Vaivara': '1918-11-29', 'Petseri': '1918-12-02', 'Vastseliina': '1918-12-05', 'Räpina': '1918-12-05', 'Vasknarva': '1918-12-07', 'Võru': '1918-12-08', 'Jõhvi': '1918-12-09', 'Kanepi': '1918-12-14', 'Lohusuu': '1918-12-14', 'Kunda': '1918-12-15', 'Rakvere': '1918-12-16', 'Valga': '1918-12-17',
        'Torma': '1918-12-18', 'Rakke': '1918-12-22', 'Simuna': '1918-12-20', 'Tartu': '1918-12-22', 'Tapa': '1918-12-24', 'Jõgeva': '1918-12-24', 'Kallaste': '1918-12-20', 'Viitna': '1918-12-24', 'Mõisaküla': '1918-12-27', 'Karksi': '1918-12-30', 'Kuusalu': '1918-12-31', 'Aegviidu': '1918-12-30', 'Järva-Jaani': '1918-12-28', 'Koeru': '1918-12-27',
        'Tõrva': '1919-01-01', 'Kärstna': '1919-01-02', 'Ambla': '1918-12-27', 'Elva': '1918-12-24', 'Valkla': EI, 'Kehra': EI, 'Tallinn': EI, 'Kose': EI, 'Juuru': EI, 'Rapla': EI, 'Keila': EI, 'Paide': EI, 'Türi': EI, 'Põltsamaa': EI, 'Viljandi': EI, 'Vändra': EI, 'Pärnu': EI, 'Kilingi-Nõmme': EI, 'Häädemeeste': EI, 'Haapsalu': EI, 'Lihula': EI,
        'Märjamaa': EI, 'Pärnu-Jaagupi': EI, 'Virtsu': EI, 'Kuressaare': EI, 'Kärdla': EI, 'Mustjala': EI, 'Orissaare': EI, 'Kihnu': EI, 'Padise': EI, 'Risti': EI}),
    ('E', {'Aegviidu': '1919-01-05', 'Karksi': '1919-01-05', 'Jäneda': '1919-01-06', 'Kärstna': '1919-01-06', 'Kuusalu': '1919-01-07', 'Lehtse': '1919-01-07', 'Loksa': '1919-01-08', 'Mõisaküla': '1919-01-03', 'Tapa': '1919-01-09', 'Järva-Jaani': '1919-01-09', 'Ambla': '1919-01-09', 'Jõgeva': '1919-01-09', 'Kunda': '1919-01-11', 'Rakvere': '1919-01-12',
        'Kaarepere': '1919-01-13', 'Rakke': '1919-01-11', 'Tartu': '1919-01-14', 'Torma': '1919-01-14', 'Lohusuu': '1919-01-15', 'Kallaste': '1919-01-16', 'Jõhvi': '1919-01-15', 'Vasknarva': '1919-01-15', 'Vaivara': '1919-01-17', 'Elva': '1919-01-17', 'Narva': '1919-01-19', 'Rõngu': '1919-01-25', 'Puka': '1919-01-25', 'Sangaste': '1919-01-28',
        'Räpina': '1919-01-29', 'Kanepi': '1919-01-29', 'Tõrva': '1919-01-30', 'Võru': '1919-02-01', 'Valga': '1919-02-01', 'Orava': '1919-01-31', 'Vastseliina': '1919-01-31', 'Petseri': '1919-02-04'}),
    ('N', {'Petseri': '1919-03-11', 'Vastseliina': '1919-03-13', 'Räpina': '1919-03-15'}, ['Setumaa', 'Vastseliina', 'Räpina']),
    ('E', {'Petseri': '1919-03-29', 'Vastseliina': '1919-05-10', 'Räpina': '1919-03-30'}, ['Setumaa', 'Vastseliina', 'Räpina'])])
lugu('rinne1918', {'E': 'Eesti väed | Estonian forces', 'N': 'Punaarmee | Red Army', 'S': 'Landesveer | Landeswehr'}, [
    S('1918-11-28', '28. november 1918 | 28 November 1918', 'Narva langeb, algab Vabadussõda | Narva falls, the war begins', 'Punaarmee ründab Narvat umbes 12 000 mehega. Kaitsjaid on vähe ja õhtuks tuleb linn maha jätta. | The Red Army attacks Narva with about 12 000 men. There are few defenders and by evening the town has to be given up.', n='lahing Narva', a='N Jamburg Narva'),
    S('1918-12-09', '9. detsember 1918 | 9 December 1918', 'Võru ja Jõhvi on kaotatud | Võru and Jõhvi are lost', 'Rinne liigub iga päevaga lääne poole. Kagu-Eestis ründab Punaarmee Pihkva poolt ja võtab Vastseliina, Räpina ja Võru. | The front moves west day by day. In the south-east the Red Army attacks from Pskov and takes Vastseliina, Räpina and Võru.', n='lahing Võru;lahing Jõhvi', a='N Pihkva Võru;N Narva Jõhvi'),
    S('1918-12-17', '17. detsember 1918 | 17 December 1918', 'Punaarmee võtab Rakvere ja Valga | The Red Army takes Rakvere and Valga', 'Raudteesõlmed lähevad üksteise järel Punaarmee kätte. Tallinnasse on jõudnud Inglise sõjalaevad, mis toovad Eestile relvi. | One railway junction after another falls to the Red Army. British warships have reached Tallinn and bring weapons for Estonia.', n='lahing Rakvere;lahing Valga', a='N Jõhvi Rakvere;N Võru Valga'),
    S('1918-12-24', '24. detsember 1918 | 24 December 1918', 'Jõuludeks on Punaarmee käes ka Tartu ja Tapa | By Christmas the Red Army also holds Tartu and Tapa', 'Tartu jäetakse maha 21. detsembril, Tapa jõululaupäeval. Samal ajal ehitatakse Tallinnas esimesi soomusronge ja koolipoisid lähevad vabatahtlikeks. | Tartu is given up on 21 December and Tapa on Christmas Eve. Meanwhile the first armoured trains are built in Tallinn and schoolboys volunteer for the army.', n='lahing Tartu;lahing Tapa', a='N Rakvere Tapa;N Räpina Tartu'),
    S('1919-01-03', '3. jaanuar 1919 | 3 January 1919', 'Rinne jääb Tallinna lähedal seisma | The front stops near Tallinn', 'Peaaegu kogu Ida- ja Lõuna-Eesti on Punaarmee käes. Valkla ja Priske all, umbes 35 kilomeetrit Tallinnast, lüüakse rünnak tagasi. | The Red Army holds almost all of eastern and southern Estonia. At Valkla and Priske, about 35 kilometres from Tallinn, the attack is beaten back.', n='lahing Valkla;lahing Voltveti', a='N Tapa Valkla;N Mõisaküla Voltveti'),
    S('1919-01-09', '9. jaanuar 1919 | 9 January 1919', 'Algab vastupealetung, Tapa on tagasi | The counter-offensive begins: Tapa is retaken', 'Soomusrongid sõidavad mööda raudteed rindest läbi ja jalavägi tuleb järele. Kolme päevaga võetakse tagasi Aegviidu, Jäneda ja Tapa. | Armoured trains drive through the front along the railway and the infantry follows. Aegviidu, Jäneda and Tapa are retaken within three days.', n='lahing Tapa;lahing Jõgeva', a='E Kehra Tapa;E Põltsamaa Jõgeva'),
    S('1919-01-14', '14. jaanuar 1919 | 14 January 1919', 'Tartu on vaba | Tartu is free', 'Soomusrongid ja Julius Kuperjanovi partisanid jõuavad Tartusse. Põhjas on kaks päeva varem vabastatud Rakvere. | Armoured trains and Julius Kuperjanov’s partisans reach Tartu. In the north Rakvere was freed two days earlier.', n='lahing Tartu;lahing Rakvere', a='E Jõgeva Tartu;E Tapa Rakvere'),
    S('1919-01-19', '19. jaanuar 1919 | 19 January 1919', 'Dessant Utrias ja Narva vabastamine | Utria landing and the liberation of Narva', 'Soome vabatahtlikud ja Eesti meremehed tulevad Utria rannas maale, Punaarmee selja taga. Kaks päeva hiljem on Narva vaba. | Finnish volunteers and Estonian sailors land on the Utria coast behind the Red Army. Two days later Narva is free.', n='lahing Utria;lahing Narva', a='E Loksa Utria;E Jõhvi Narva'),
    S('1919-01-31', '31. jaanuar 1919 | 31 January 1919', 'Paju lahing | Battle of Paju', 'Valga all võidetakse raskes lahingus läti punased kütid. Surmava haava saab partisanide juht Julius Kuperjanov. Järgmisel päeval vabastatakse Valga ja Võru. | Near Valga the Latvian Red Riflemen are beaten in a hard battle. Partisan leader Julius Kuperjanov is mortally wounded. Valga and Võru are freed the next day.', n='lahing Paju', a='E Sangaste Valga;E Kanepi Võru'),
    S('1919-02-04', '4. veebruar 1919 | 4 February 1919', 'Petseri on käes, maa on vaba | Petseri is taken, the land is free', 'Vastupealetung kestis neli nädalat. Veebruaris kulgeb rinne juba üle Eesti piiri Narva jõe taga, Petserimaal ja Põhja-Lätis. | The counter-offensive lasted four weeks. In February the front already runs beyond the border: behind the Narva river, in Petseri county and in northern Latvia.', n='lahing Petseri', a='E Võru Petseri'),
    S('1919-02-20', 'Veebruar 1919 | February 1919', 'Mäss Saaremaal | Revolt on Saaremaa', 'Saaremaal hakatakse sõjaväkke võtmisele vastu ja tapetakse kohalikke ametnikke. Mandrilt saadetud väeosa surub mässu nädalaga maha ja paljud mässajad hukatakse. | On Saaremaa people resist mobilisation and kill local officials. Troops sent from the mainland crush the revolt within a week and many rebels are executed.', n='lahing Kuressaare;märk Kuivastu', a='E Haapsalu Kuressaare'),
    S('1919-03-15', '15. märts 1919 | 15 March 1919', 'Uus rünnak kagus | New attack in the south-east', 'Punaarmee võtab Petseri, Vastseliina ja Räpina uuesti oma kätte. Petseri saadakse tagasi 29. märtsil. Võru pärast käivad kevadel rasked lahingud, aga linna ei loovutata. | The Red Army retakes Petseri, Vastseliina and Räpina. Petseri is won back on 29 March. Hard battles are fought for Võru in spring, but the town is not given up.', n='lahing Petseri;lahing Räpina', a='N Pihkva Petseri;N Pihkva Räpina'),
    S('1919-05-25', '25. mai 1919 | 25 May 1919', 'Läbimurre Pihkva poole | Breakthrough towards Pskov', 'Eesti väed murravad Petseri juures rindest läbi ja liiguvad edasi Pihkvasse ning Lätti. 30. mail teatab ülemjuhataja Johan Laidoner, et Eesti on vaenlasest vaba. | Estonian forces break through near Petseri and move on to Pskov and into Latvia. On 30 May commander-in-chief Johan Laidoner reports that Estonia is free of the enemy.', n='lahing Petseri', a='E Petseri Pihkva;E Valga Võnnu'),
    S('1919-06-23', '23. juuni 1919 | 23 June 1919', 'Võnnu lahing | Battle of Cēsis (Võnnu)', 'Põhja-Lätis võidetakse sakslaste väed Landesveer ja Rauddiviis. Seda päeva tähistame võidupühana. Lahingupaik on tänapäeva Cēsis. | In northern Latvia the German forces – the Landeswehr and the Iron Division – are beaten. Estonia marks the day as Victory Day. The site is present-day Cēsis.', n='lahing Võnnu', a='E Valga Võnnu;S Riia Võnnu'),
    S('1919-12-30', 'Detsember 1919 | December 1919', 'Kaitselahingud Narva all | Defensive battles at Narva', 'Peaaegu kaks kuud proovib Punaarmee Narvat vallutada, et rahukõnelustel rohkem saada. Viimane rünnak lüüakse tagasi 30. detsembril. | For almost two months the Red Army tries to take Narva to gain more at the peace talks. The last attack is beaten back on 30 December.', n='lahing Narva', a='N Peterburi Narva'),
    S('1920-01-03', '3. jaanuar 1920 | 3 January 1920', 'Kell 10.30 vaikivad relvad | At 10:30 the guns fall silent', 'Hakkab kehtima vaherahu. Igal aastal mälestame samal päeval ja samal kellaajal Vabadussõjas langenuid. | The ceasefire takes effect. Every year, on the same day and at the same time, Estonia remembers those who fell in the war.', n='märk Narva'),
    S('1920-02-02', '2. veebruar 1920 | 2 February 1920', 'Tartu rahu | Treaty of Tartu', 'Nõukogude Venemaa tunnustab Eesti iseseisvust ja pannakse paika riigi idapiir. Sõda on läbi. | Soviet Russia recognises the independence of Estonia and the eastern border is agreed. The war is over.', n='märk Tartu'),
], P=RINNE1918, lyhi={'E': 'Eesti | Estonia', 'S': 'Landesveer | Landeswehr'})

# ---------- 1941 ----------
RINNE1941 = rindest({'*': 'N'}, [('S', {'Ikla': '1941-07-07', 'Häädemeeste': '1941-07-07', 'Mõisaküla': '1941-07-07', 'Kilingi-Nõmme': '1941-07-08', 'Pärnu': '1941-07-08', 'Virtsu': '1941-09-01', 'Tori': '1941-07-09', 'Suure-Jaani': '1941-07-11', 'Heltermaa': '1941-10-14', 'Emmaste': '1941-10-13', 'Käina': '1941-10-15', 'Kõrgessaare': '1941-10-19', 'Viljandi': '1941-07-09', 'Võru': '1941-07-09', 'Antsla': '1941-07-09', 'Valga': '1941-07-09', 'Mõniste': '1941-07-08', 'Otepää': '1941-07-10', 'Vändra': '1941-07-10',
    'Tartu': '1941-07-12', 'Räpina': '1941-07-10', 'Vastseliina': '1941-07-08', 'Petseri': '1941-07-08', 'Põlva': '1941-07-10', 'Mehikoorma': '1941-07-12', 'Lihula': '1941-08-28', 'Märjamaa': '1941-08-15', 'Põltsamaa': '1941-07-14', 'Jõgeva': '1941-07-23', 'Türi': '1941-07-24', 'Torma': '1941-07-24', 'Mustvee': '1941-07-24', 'Kallaste': '1941-07-25', 'Kaarepere': '1941-07-24',
    'Paide': '1941-08-02', 'Koeru': '1941-08-01', 'Tapa': '1941-08-04', 'Järva-Jaani': '1941-08-03', 'Rakvere': '1941-08-07', 'Kunda': '1941-08-07', 'Kadrina': '1941-08-06', 'Simuna': '1941-08-04', 'Aegviidu': '1941-08-08', 'Haljala': '1941-08-07', 'Avinurme': '1941-08-05', 'Pärnu-Jaagupi': '1941-08-10', 'Jõhvi': '1941-08-13', 'Iisaku': '1941-08-12', 'Vaivara': '1941-08-16', 'Narva': '1941-08-17',
    'Loksa': '1941-08-20', 'Kuusalu': '1941-08-23', 'Kose': '1941-08-22', 'Rapla': '1941-08-20', 'Juuru': '1941-08-20', 'Keila': '1941-08-27', 'Tallinn': '1941-08-28', 'Paldiski': '1941-08-28', 'Padise': '1941-08-29', 'Risti': '1941-08-30', 'Haapsalu': '1941-09-01', 'Kuivastu': '1941-09-15', 'Orissaare': '1941-09-17', 'Mustjala': '1941-09-20', 'Kuressaare': '1941-09-21', 'Sõrve': '1941-10-05', 'Kärdla': '1941-10-18', 'Kihnu': '1941-09-05'})])
lugu('rinne1941', {'N': 'Nõukogude Liit | Soviet Union', 'S': 'Saksamaa | Germany'}, [
    S('1941-06-14', '14. juuni 1941 | 14 June 1941', 'Juuniküüditamine | June deportation', 'Nõukogude Liit on Eestit aasta aega okupeerinud. Ühe ööga viiakse kodudest Siberisse umbes 10 000 inimest. Paljud põgenevad metsa. | Estonia has been occupied by the Soviet Union for a year. In one night about 10 000 people are taken from their homes to Siberia. Many flee to the forests.', n='märk Tallinn;märk Tartu;märk Pärnu'),
    S('1941-07-07', '7. juuli 1941 | 7 July 1941', 'Saksa väed ületavad lõunapiiri | German troops cross the southern border', 'Kaks nädalat pärast sõja algust jõuavad sakslased Eestisse. Mõisaküla, Abja ja Häädemeeste on metsavennad juba enne neid enda kätte võtnud. | Two weeks after the war began the Germans reach Estonia. Forest brothers have already taken Mõisaküla, Abja and Häädemeeste before them.', n='lahing Häädemeeste;lahing Mõisaküla', a='S Riia Häädemeeste;S Marienburg Võru'),
    S('1941-07-12', '12. juuli 1941 | 12 July 1941', 'Rinne jääb Emajõele | The front stops at the Emajõgi river', 'Viie päevaga jõutakse Pärnusse, Viljandisse ja Tartusse. Kaks nädalat on rinne keset Tartut ja suur osa linnast põleb maha. | In five days the Germans reach Pärnu, Viljandi and Tartu. For two weeks the front runs through the middle of Tartu and much of the town burns down.', n='tuli Tartu;lahing Viljandi;lahing Pärnu', a='S Võru Tartu;S Häädemeeste Pärnu'),
    S('1941-07-15', '15. juuli 1941 | 15 July 1941', 'Märjamaa lahing | Battle of Märjamaa', 'Saksa eelüksused jõuavad Märjamaale, aga Punaarmee surub nad tagasi Pärnu-Jaagupi poole. Lääne-Eestis jääb rinne peaaegu kuuks ajaks paigale. | German advance units reach Märjamaa, but the Red Army pushes them back towards Pärnu-Jaagupi. In western Estonia the front stays put for almost a month.', n='lahing Märjamaa;tuli Põltsamaa', a='S Pärnu Märjamaa;N Rapla Märjamaa'),
    S('1941-07-24', '24. juuli 1941 | 24 July 1941', 'Piiramisrõngas Peipsi ääres | Encirclement by Lake Peipus', 'Saksa väed jõuavad Jõgeva kaudu Peipsi äärde. Emajõe ja Mustvee vahel jääb kaks Punaarmee diviisi piiramisrõngasse. | German troops reach Lake Peipus via Jõgeva. Two Red Army divisions are surrounded between the Emajõgi river and Mustvee.', n='lahing Jõgeva;tuli Mustvee', a='S Põltsamaa Mustvee;S Viljandi Türi'),
    S('1941-08-07', '7. august 1941 | 7 August 1941', 'Sakslased jõuavad mereni | The Germans reach the sea', 'Kunda all jõutakse Soome lahe äärde. Punaarmee on nüüd lõigatud kaheks: üks osa taandub Narva, teine Tallinna. | At Kunda they reach the Gulf of Finland. The Red Army is cut in two: one part retreats to Narva, the other to Tallinn.', n='lahing Kunda;lahing Rakvere', a='S Paide Kunda'),
    S('1941-08-17', '17. august 1941 | 17 August 1941', 'Narva on Saksa vägede käes | Narva is in German hands', 'Taganedes põletatakse külasid ja tehaseid ning õhitakse Narva raudteesild. Lahingud kanduvad edasi Leningradi alla. | Villages and factories are burnt during the retreat and the Narva railway bridge is blown up. The fighting moves on towards Leningrad.', n='lahing Narva', a='S Rakvere Narva'),
    S('1941-08-28', '28. august 1941 | 28 August 1941', 'Tallinn langeb | Tallinn falls', 'Punaarmee lahkub laevadega. Juminda neeme juures satub üle 200 laeva miinidele ja tule alla, umbes 60 neist upub ja hukkuda võis 15 000 inimest. | The Red Army leaves by sea. Off Cape Juminda more than 200 ships run into mines and gunfire; about 60 sink and perhaps 15 000 people die.', n='lahing Tallinn;lahing Juminda', a='S Rapla Tallinn;N Tallinn Soome'),
    S('1941-09-15', 'September 1941 | September 1941', 'Lahingud kanduvad saartele | The fighting moves to the islands', 'Mandril langesid viimastena Haapsalu ja Virtsu, 1. septembril. Kahe nädala pärast minnakse üle väina Muhu saarele ja 21. septembril jõutakse Kuressaarde. | The last mainland towns, Haapsalu and Virtsu, fell on 1 September. Two weeks later the troops cross the strait to Muhu and reach Kuressaare on 21 September.', n='lahing Kuivastu;lahing Kuressaare', a='S Virtsu Kuivastu;S Kuivastu Kuressaare'),
    S('1941-10-05', '5. oktoober 1941 | 5 October 1941', 'Sõrve langeb | Sõrve falls', 'Sõrve poolsaarel peab Punaarmee vastu kaks nädalat. Sealsed suurtükid valvasid laevateed Liivi lahte. | The Red Army holds out on the Sõrve peninsula for two weeks. Its guns guarded the way into the Gulf of Riga.', n='lahing Sõrve', a='S Kuressaare Sõrve'),
    S('1941-10-21', '21. oktoober 1941 | 21 October 1941', 'Hiiumaa on viimane | Hiiumaa is the last', 'Saksa väed tulevad 12. oktoobril üle Soela väina. Üheksa päevaga on kogu saar nende käes ja Eestis algab kolm aastat Saksa okupatsiooni. | German troops cross the Soela strait on 12 October. In nine days they hold the whole island, and three years of German occupation begin in Estonia.', n='lahing Kärdla', a='S Mustjala Kärdla'),
], P=RINNE1941, lyhi={'S': 'Saksa väed | German troops'})

# ---------- 1944 ----------
RINNE1944 = rindest({'*': 'S'}, [('N', {'Narva': '1944-07-26', 'Vaivara': '1944-09-19', 'Jõhvi': '1944-09-20', 'Iisaku': '1944-09-20', 'Petseri': '1944-08-11', 'Vastseliina': '1944-08-12', 'Võru': '1944-08-13', 'Antsla': '1944-08-14', 'Põlva': '1944-08-16', 'Räpina': '1944-08-14', 'Mehikoorma': '1944-08-16', 'Kanepi': '1944-08-16', 'Rõuge': '1944-08-13', 'Mõniste': '1944-08-15', 'Tartu': '1944-08-25',
    'Elva': '1944-08-25', 'Otepää': '1944-08-22', 'Sangaste': '1944-09-15', 'Valga': '1944-09-19', 'Helme': '1944-09-20', 'Kallaste': '1944-09-18', 'Mustvee': '1944-09-19', 'Torma': '1944-09-19', 'Jõgeva': '1944-09-20', 'Tudulinna': '1944-09-20', 'Avinurme': '1944-09-20', 'Simuna': '1944-09-20', 'Rakvere': '1944-09-21', 'Kunda': '1944-09-21', 'Porkuni': '1944-09-21', 'Tapa': '1944-09-21', 'Põltsamaa': '1944-09-21',
    'Loksa': '1944-09-22', 'Tallinn': '1944-09-22', 'Kose': '1944-09-22', 'Paide': '1944-09-22', 'Türi': '1944-09-23', 'Viljandi': '1944-09-22', 'Rapla': '1944-09-23', 'Keila': '1944-09-23', 'Paldiski': '1944-09-23', 'Pärnu': '1944-09-23', 'Vändra': '1944-09-23', 'Häädemeeste': '1944-09-24', 'Kilingi-Nõmme': '1944-09-23', 'Märjamaa': '1944-09-24', 'Haapsalu': '1944-09-24', 'Lihula': '1944-09-25', 'Virtsu': '1944-09-26',
    'Kuivastu': '1944-09-30', 'Kärdla': '1944-10-02', 'Käina': '1944-10-02', 'Emmaste': '1944-10-03', 'Kõrgessaare': '1944-10-03', 'Heltermaa': '1944-10-02', 'Varbla': '1944-09-25', 'Orissaare': '1944-10-05', 'Kuressaare': '1944-10-07', 'Mustjala': '1944-10-08', 'Tehumardi': '1944-10-09', 'Sõrve': '1944-11-24', 'Kihnu': '1944-09-28'})])
lugu('rinne1944', {'S': 'Saksamaa | Germany', 'N': 'Nõukogude Liit | Soviet Union'}, [
    S('1944-02-02', '2. veebruar 1944 | 2 February 1944', 'Rinne jõuab Narva jõele | The front reaches the Narva river', 'Saksa väed taganevad Leningradi alt. Narva jõe taga algab kaitselahing, mis kestab peaaegu pool aastat. Mobiliseeritakse kümneid tuhandeid eestlasi. | German troops retreat from Leningrad. A defensive battle begins on the Narva river and lasts almost half a year. Tens of thousands of Estonians are mobilised.', n='lahing Narva', a='N Peterburi Narva'),
    S('1944-02-14', '14. veebruar 1944 | 14 February 1944', 'Meriküla dessant | Meriküla landing', 'Punaarmee proovib rindest mere kaudu mööda minna ja saadab üle 500 mehe Meriküla randa. Dessant purustatakse mõne tunniga. | The Red Army tries to get round the front by sea and lands more than 500 men on the Meriküla coast. The landing is crushed within hours.', n='lahing Meriküla', a='N Peterburi Meriküla'),
    S('1944-03-09', '9. märts 1944 | 9 March 1944', 'Tallinna pommitamine | Bombing of Tallinn', 'Nõukogude lennukid pommitavad öösel Tallinna. Hukkub sadu inimesi ja tuhanded jäävad koduta. Kolm päeva varem hävis suurem osa Narva vanalinnast. | Soviet aircraft bomb Tallinn at night. Hundreds of people die and thousands lose their homes. Three days earlier most of the old town of Narva was destroyed.', n='tuli Tallinn;tuli Narva', a='N Peterburi Tallinn'),
    S('1944-07-26', '26. juuli 1944 | 26 July 1944', 'Narva jäetakse maha | Narva is given up', 'Saksa pool taandub Narvast umbes 20 kilomeetrit lääne poole, Sinimägede kaitseliinile. Punaarmee siseneb varemetes linna. | The German side falls back about 20 kilometres west of Narva to the Blue Hills (Sinimäed). The Red Army enters a town in ruins.', n='lahing Narva', a='N Jamburg Narva'),
    S('1944-08-10', 'August 1944 | August 1944', 'Sinimägede lahing | Battle of the Blue Hills (Sinimäed)', '25. juulist 10. augustini ründab Punaarmee kolme mäge Vaivara all. Siin peetakse Eesti ajaloo üks verisemaid lahinguid, aga rinne jääb paigale. | From 25 July to 10 August the Red Army attacks three hills near Vaivara. It is one of the bloodiest battles ever fought in Estonia, but the front does not move.', n='lahing Sinimäed', a='N Narva Sinimäed'),
    S('1944-08-13', '13. august 1944 | 13 August 1944', 'Uus rünnak tuleb kagust | A new attack from the south-east', 'Kui Narva all läbi ei pääse, ründab Punaarmee Pihkva poolt. Nelja päevaga langevad Petseri, Võru ja Antsla. | Unable to break through at Narva, the Red Army attacks from the Pskov side. Petseri, Võru and Antsla fall within four days.', n='lahing Petseri;lahing Võru', a='N Pihkva Võru;N Võru Antsla'),
    S('1944-08-25', '25. august 1944 | 25 August 1944', 'Tartu langeb | Tartu falls', 'Pärast kaks päeva kestnud lahinguid on Tartu Punaarmee käes ja rinne peatub jälle Emajõel. Linna süda on varemetes. | After two days of fighting Tartu is in Red Army hands and the front stops on the Emajõgi river again. The heart of the town is in ruins.', n='tuli Tartu', a='N Põlva Tartu'),
    S('1944-09-17', '17. september 1944 | 17 September 1944', 'Emajõe rinne murdub | The Emajõgi front breaks', 'Saksamaa on otsustanud Eestist lahkuda. Punaarmee murrab Tartu all läbi ja kihutab põhja poole. Üle mere põgeneb Rootsi ja Saksamaale kümneid tuhandeid inimesi. | Germany has decided to leave Estonia. The Red Army breaks through near Tartu and races north. Tens of thousands of people flee across the sea to Sweden and Germany.', n='lahing Tartu', a='N Tartu Jõgeva;N Tartu Mustvee'),
    S('1944-09-21', '21. september 1944 | 21 September 1944', 'Porkuni lahing: vend venna vastu | Battle of Porkuni: brother against brother', 'Porkuni järve ääres satuvad vastamisi Punaarmee Eesti laskurkorpus ja Saksa vormis eestlased. Mõlemal pool langeb sadu mehi. | By Lake Porkuni the Estonian Rifle Corps of the Red Army meets Estonians in German uniform. Hundreds of men fall on both sides.', n='lahing Porkuni', a='N Mustvee Porkuni'),
    S('1944-09-22', '22. september 1944 | 22 September 1944', 'Otto Tiefi valitsus ja Tallinna langemine | Otto Tief’s government and the fall of Tallinn', '18. septembril nimetatakse ametisse Otto Tiefi valitsus, et Eesti riik taastada. Neli päeva hiljem jõuab Punaarmee Tallinna. | On 18 September Otto Tief’s government is appointed to restore the Estonian state. Four days later the Red Army reaches Tallinn.', n='märk Tallinn', a='N Rakvere Tallinn'),
    S('1944-09-26', '26. september 1944 | 26 September 1944', 'Mandri viimane sadam langeb | The last mainland port falls', 'Kui Virtsu langeb, on kogu manner Punaarmee käes. Saksa väed on taandunud saartele ja Lätti. | With the fall of Virtsu the whole mainland is in Red Army hands. German troops have retreated to the islands and to Latvia.', n='lahing Virtsu', a='N Viljandi Virtsu'),
    S('1944-10-08', '8. oktoober 1944 | 8 October 1944', 'Tehumardi öölahing | Night battle of Tehumardi', 'Taganevad Saksa üksused satuvad pimedas kokku Nõukogude vägedega. Mere ääres võideldakse käsitsi, sest pimeduses ei näe, kes on oma. | Retreating German units run into Soviet troops in the dark. On the shore men fight hand to hand, unable to tell friend from foe.', n='lahing Tehumardi', a='N Kuivastu Kuressaare;N Kuressaare Tehumardi'),
    S('1944-11-24', '24. november 1944 | 24 November 1944', 'Sõrve: viimane lahing Eestis | Sõrve: the last battle in Estonia', 'Kuus nädalat kestnud lahingute järel lahkuvad viimased Saksa väed Sõrve säärelt. Suur sõda on Eestis läbi, metsades läheb vastupanu edasi. | After six weeks of fighting the last German troops leave the Sõrve peninsula. The great war is over in Estonia, but resistance goes on in the forests.', n='lahing Sõrve', a='N Tehumardi Sõrve'),
], P=RINNE1944, lyhi={'S': 'Saksa väed | German troops'})

# ---------- Kelle võimu all? ----------
# Kihelkonna omanikud järjest: oma sammud ja nende vahele Liivi sõja, Põhjasõja, Vabadussõja ja Teise maailmasõja täpsed kuupäevad
VOIM = [
    S('1207-01-01', 'Kuni 1208 | Until 1208', 'Oma maakonnad ja vanemad | Own counties and elders', 'Ühist riiki veel ei ole. Maad jagunevad maakondadeks ja kihelkondadeks, mida juhivad vanemad. Setumaa kuulub Pihkvale. | There is no single state yet. The land is divided into counties and parishes led by elders. Setomaa belongs to Pskov.'),
    S('1238-06-07', '1238 | 1238', 'Taani, ordu ja piiskopid | Denmark, the order and bishops', 'Pärast ristisõda jagavad võitjad maa: Harju- ja Virumaa saab Taani, ülejäänu jääb ordule ning Tartu ja Saare-Lääne piiskopile. | After the crusade the victors divide the land: Denmark gets Harjumaa and Virumaa, the order and the bishops of Tartu and Ösel–Wiek get the rest.'),
    S('1346-08-29', '1346 | 1346', 'Taani müüb oma osa ordule | Denmark sells its share to the order', 'Kolm aastat pärast Jüriöö ülestõusu müüb Taani kuningas Põhja-Eesti. Ordu ja piiskopid valitsevad siin veel üle 200 aasta. | Three years after the St George’s Night Uprising the king of Denmark sells northern Estonia. The order and the bishops now rule for more than 200 years.'),
    S('1570-08-21', '1570 | 1570', 'Neli riiki sõdib Eesti pärast | Four states fight over Estonia', 'Liivi sõda on kestnud 12 aastat. Moskva, Rootsi, Poola ja Taani hoiavad igaüks oma tükki ja mõni linnus vahetab mitu korda omanikku. | The Livonian War has lasted 12 years. Moscow, Sweden, Poland and Denmark each hold a piece, and some castles change hands several times.'),
    S('1583-08-10', '1583 | 1583', 'Rootsi, Poola ja Taani | Sweden, Poland and Denmark', 'Põhja-Eesti jääb Rootsile, Lõuna-Eesti Poolale ja Saaremaa Taanile. Tsaari väed on lahkunud. | Sweden keeps northern Estonia, Poland the south and Denmark Saaremaa. The tsar’s troops have left.'),
    S('1629-09-26', '1629 | 1629', 'Manner on Rootsi käes | Sweden holds the mainland', 'Rootsi ja Poola on sõdinud alates 1600. aastast ja Lõuna-Eesti on vahepeal mitu korda omanikku vahetanud. Altmargi vaherahuga jääb see Rootsile. | Sweden and Poland have been at war since 1600 and southern Estonia has changed hands several times. By the Truce of Altmark it stays with Sweden.'),
    S('1645-08-13', '1645 | 1645', 'Ka Saaremaa läheb Rootsile | Saaremaa also goes to Sweden', 'Taani kaotab sõja Rootsiga ja loovutab Saaremaa. Esimest korda on peaaegu kogu Eesti ühe riigi võimu all, ainult Setumaa kuulub Venemaale. | Denmark loses a war with Sweden and gives up Saaremaa. For the first time almost all of Estonia is under a single state; only Setomaa belongs to Russia.'),
    S('1656-10-12', '1656 | 1656', 'Tartu viis aastat tsaari käes | Tartu in the tsar’s hands for five years', 'Vene vägi vallutab Tartu ja Vastseliina. 1661. aasta rahuga saab Rootsi need tagasi. | A Russian army takes Tartu and Vastseliina. Sweden gets them back by the peace treaty of 1661.'),
    S('1710-10-10', '1710 | 1710', 'Algab Vene aeg | Russian rule begins', '1710. aasta sügiseks on kogu Eesti Vene tsaari käes, kuigi Põhjasõda kestab veel. See aeg kestab üle 200 aasta. | By the autumn of 1710 all of Estonia belongs to the Russian tsar, although the Great Northern War is not over yet. This period lasts more than 200 years.'),
    S('1917-10-20', 'Oktoober 1917 | October 1917', 'Saksa väed võtavad saared | German troops take the islands', 'Esimene maailmasõda jõuab Eestisse. Saksa laevastik toob väed Saaremaale ja Hiiumaale. | The First World War reaches Estonia. The German fleet brings troops to Saaremaa and Hiiumaa.'),
    S('1918-03-04', 'Märts 1918 | March 1918', 'Iseseisvus ja Saksa okupatsioon | Independence and German occupation', '24. veebruaril 1918 kuulutatakse Tallinnas välja Eesti Vabariik. Järgmisel päeval jõuavad linna Saksa väed ja jäävad novembrini. | On 24 February 1918 the Republic of Estonia is declared in Tallinn. German troops enter the city the next day and stay until November.'),
    S('1920-02-02', '1920 | 1920', 'Eesti riik | The Estonian state', 'Vabadussõda on võidetud. Tartu rahuga saab Eesti oma piirid, Setumaa kuulub esimest korda Eestile. | The War of Independence has been won. The Treaty of Tartu sets the borders, and Setomaa belongs to Estonia for the first time.'),
    S('1940-06-17', '1940 | 1940', 'Nõukogude Liit okupeerib Eesti | The Soviet Union occupies Estonia', 'Juunis 1940 tuleb Eestisse Punaarmee. Augustis liidetakse Eesti Nõukogude Liiduga. | The Red Army enters Estonia in June 1940. In August Estonia is annexed to the Soviet Union.'),
    S('1941-12-02', '1941 | 1941', 'Saksa okupatsioon | German occupation', 'Suvel ja sügisel 1941 vallutavad Eesti Saksa väed. Nad jäävad siia umbes kolmeks aastaks. | German troops take Estonia in the summer and autumn of 1941. They stay for about three years.'),
    S('1944-11-24', '1944 | 1944', 'Nõukogude okupatsioon algab uuesti | The Soviet Union again', 'Punaarmee vallutab Eesti 1944. aasta sügiseks uuesti. Okupatsioon kestab 47 aastat. | The Red Army takes Estonia again by the autumn of 1944. The occupation lasts 47 years.'),
    S('1991-08-20', '1991 | 1991', 'Eesti on jälle iseseisev | Estonia is independent again', '20. augustil 1991 taastab Eesti iseseisvuse. Viimased Vene väed lahkuvad 31. augustil 1994. | On 20 August 1991 Estonia restores its independence. The last Russian troops leave on 31 August 1994.'),
]
MUUTUS = [('1227-02-03', 'O', 'Manner Tühi'), ('1227-02-03', 'B', 'TartuPk Lääne Saaremaa Hiiumaa'), ('1227-02-03', 'O', 'OrduSaared'), ('1238-06-07', 'T', 'Harjumaa Revala Virumaa'), ('1346-08-29', 'O', 'Harjumaa Revala Virumaa')]


def voimud():
    P = [[[0, 'V' if k[0] == 'Setumaa' else 'E']] for k in KI]
    def pane(t, pool, I):
        for i in I:
            if P[i][-1][0] == t:
                P[i].pop()
            if not P[i] or P[i][-1][1] != pool:
                P[i].append([t, pool])
    # 1208–1227 samm-sammult nagu lehel „vabadusvoitlus“; Riia võimu all olevad maad jagame ordu ja piiskopi vahel nii, nagu need hiljem kuulusid
    lääs, tartu = set(kihelkonnad('Lääne')), set(kihelkonnad('TartuPk'))
    for t, v in TAPNE['vabadusvoitlus']:
        if t < paev('1227-02-03'):
            for pool, I in v.items():
                for i in I:
                    pane(t, 'B' if pool == 'O' and (i in lääs or i in tartu and t >= paev('1224-08-31')) else pool, [i])
    for t, pool, q in MUUTUS:
        pane(paev(t), pool, kihelkonnad(q))
    for t, v in TAPNE['liivisoda']:
        for pool, I in v.items():
            pane(t, pool, I)
    pane(paev('1617-08-01'), 'R', kihelkonnad('lPärnu')); pane(paev('1625-08-26'), 'R', kihelkonnad('Manner')); pane(paev('1645-08-13'), 'R', range(len(KI)))
    pane(paev('1656-10-12'), 'V', kihelkonnad('TartuPk')); pane(paev('1661-07-01'), 'R', kihelkonnad('TartuPk'))
    P[NR['Setumaa']] = [[0, 'V']]
    for t, v in TAPNE['pohjasoda']:
        for pool, I in v.items():
            pane(t, pool, I)
    pane(paev('1917-10-20'), 'S', kihelkonnad('Saaremaa Hiiumaa')); pane(paev('1918-02-25'), 'S', range(len(KI)))
    pane(paev('1918-11-19'), 'E', range(len(KI)))
    for R in (RINNE1918, ):
        for i, q in enumerate(R):
            for t, pool in q[1:]:
                pane(t, pool, [i])
    pane(paev('1940-06-17'), 'N', range(len(KI)))
    for R in (RINNE1941, RINNE1944):
        for i, q in enumerate(R):
            for t, pool in q[1:]:
                pane(t, pool, [i])
    pane(paev('1991-08-20'), 'E', range(len(KI)))
    return P


lugu('kelleall', {'E': 'Eestlased ja Eesti riik | Estonians and the Estonian state', 'O': 'Ordu | The order', 'B': 'Piiskopid | Bishops', 'T': 'Taani | Denmark', 'R': 'Rootsi | Sweden', 'P': 'Poola | Poland', 'V': 'Venemaa | Russia', 'S': 'Saksamaa | Germany', 'N': 'Nõukogude võim | Soviet rule'}, VOIM, P=voimud(), lyhi={'E': 'Eesti | Estonia', 'N': 'Nõukogude võim | Soviet rule'})

# ---------- Kirjutame failid ----------
def piirid():
    """Naaberkihelkondade ühine piir: [i, j, [[x, y], …]] sadades meetrites; kaks joont võivad olla kuni 250 m lahus, sest alad on lihtsustatud."""
    from shapely.geometry import LineString, MultiLineString, Polygon
    from shapely.ops import linemerge, unary_union
    def ringid(K):
        o = []
        for q in K:
            x = y = 0
            r = []
            for a, b in zip(q[::2], q[1::2]):
                x += a; y += b
                r.append((x, y))
            o.append(Polygon(r).buffer(0))
        return unary_union(o)
    A = [ringid(k[3]) for k in KI]
    L = []
    for i in range(len(A)):
        for j in range(i + 1, len(A)):
            if A[i].distance(A[j]) > 2:
                continue
            g = A[i].boundary.intersection(A[j].buffer(2.5))
            T = [q for q in getattr(g, 'geoms', [g]) if isinstance(q, LineString) and q.length > 0]
            if not T:
                continue
            m = linemerge(T) if len(T) > 1 else T[0]
            for q in getattr(m, 'geoms', [m]):
                if q.length > 12:
                    P = [[round(x), round(y)] for x, y in q.simplify(.8).coords]
                    o = [P[0][0], P[0][1]]
                    for a, b in zip(P, P[1:]):
                        o += [b[0] - a[0], b[1] - a[1]]
                    L.append([i, j, o])
    return L


def kirjuta(nimi, o):
    t = json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    (JUUR / f'{nimi}.json').write_text(t + '\n')
    print(nimi, len(t) // 1024, 'KB')


if __name__ == '__main__':
    valik = sys.argv[1:] or [*LOOD, 'piirid']
    for n in valik:
        if n == 'piirid':
            kirjuta('sojapiirid', piirid())
        else:
            kirjuta(f'soda_{n}', LOOD[n])
