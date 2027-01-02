#!/usr/bin/env python3
"""Mängude „Ehita ajatelg“, „Kes valitses?“ ja „Pane bänd kokku“ andmed. Käivitatakse käsitsi pärast ajatelje või muusikute andmete uuendamist:
    python3 -B tooriistad/avaandmed/ajaloomangud.py
Midagi uut siin ei kirjutata: sündmused ja võimu vahetumine tulevad failist ajatelg/lood.json, bändid ja nende liikmed failist muusikud/bandid.json.
Mängu lähevad ainult sündmused, mille üle on paras mängida: sõdu, küüditamisi ja õnnetusi siin ei ole."""
import json, pathlib

AVA = pathlib.Path(__file__).resolve().parents[2] / 'eestiavaandmed'
loe = lambda t: json.loads((AVA / t).read_text())


def salvesta(t, d):
    p = AVA / t; p.parent.mkdir(exist_ok=True); p.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n'); print(t, p.stat().st_size)


# sündmus nii, nagu see on ajateljel | joonis failist ajatelg/pildid.js | selgem nimi kaardi peal (et | en), kui ajatelje nimi üksi jääks arusaamatuks
SUNDMUSED = '''
Pärnu jõe äärde jõuavad inimesed|koda
Kundas peatuvad hülgekütid ja kalurid|vene
Õpitakse tegema savinõusid|pott
Algavad karjakasvatus ja põllutöö|siil
Saaremaale langeb Kaali meteoriit|kaali
Saaremaal kerkib Asva kindlus|linnus
Eestisse jõuab raud|tare
Roomlane kirjutab aestidest|tare|Rooma ajaloolane kirjutab aestidest|A Roman historian writes about the Aesti
Virumaale jõuavad Rooma mündid|tare
Küngastele ehitatakse linnuseid|linnus
Tallinn jõuab maailmakaardile|linnus
Tallinn saab linnaõigused|kindlus
Tallinn kuulub Hansa Liitu|kirik
Tallinnas tegutseb juba Raeapteek|kirik
Oleviste torn kerkib taeva poole|kirik|Oleviste kiriku torn kerkib taeva poole|The spire of St Olaf’s Church reaches for the sky
Eestisse jõuab luteri usk|kirik
Vanim säilinud eestikeelne raamat|kirik
Tartus avatakse ülikool|ylikool
Esimene eestikeelne Uus Testament|kirik
Räpinas hakkab tööle paberiveski|mois
Ilmub eestikeelne piibel|kirik
Esimene eestikeelne ajakiri|tare
Tartu ülikool avatakse uuesti|ylikool
Esimene eestikeelne ajaleht|ylikool
Tartus valmib tähetorn|ylikool
Pärisorjus kaotatakse|mois
Tallinnas pannakse ilma iga päev kirja|tuulik
Pärnus avatakse supelmaja|mois
Narvas asutatakse Kreenholmi vabrik|vabrik
Hakkab ilmuma Perno Postimees|tuulik|Hakkab ilmuma ajaleht Perno Postimees|The newspaper Perno Postimees begins to appear
„Kalevipoeg“ ilmub rahvaraamatuna|tare
Esimene üldlaulupidu|kask
Eesti teatri algus|ylikool
Esimene rong|vedur|Eestis sõidab esimene rong|The first train runs in Estonia
Esimene rahvaloendus|tare
Otepääl õnnistatakse sinimustvalge lipp|kirik
Tallinnas hakkab sõitma hobutramm|kirik
Vanimad kirjas olevad Eesti plaadid|talu|Ilmuvad vanimad teadaolevad Eesti heliplaadid|The oldest known Estonian records appear
Tartus luuakse Eesti Rahva Muuseum|ylikool
Vändatakse esimesed Eesti filmid|talu
Põlevkivi hakatakse kaevandama|vabrik
Sünnib Eesti Vabariik|torn
Mõisate maa saavad talud|talu
Tartu ülikool hakkab õpetama eesti keeles|ylikool
Tartu rahu|torn|Sõlmitakse Tartu rahu|The Treaty of Tartu is signed
Esimene elektrirong|talu|Sõidab esimene elektrirong|The first electric train runs
Raadio hakkab rääkima|talu|Eesti raadio hakkab rääkima|Estonian radio goes on air
Mark vahetatakse krooni vastu|torn
Eestlased vahetavad nimesid|talu|Eestlased võtavad endale eestikeelseid nimesid|Estonians take Estonian names
Esimene telesaade|talu|Eestis on eetris esimene telesaade|The first television broadcast in Estonia
Tallinnas valmib lauluväljaku kaar|laulukaar
Mustamäel valmivad esimesed paneelmajad|paneel
Laev hakkab sõitma Helsingisse|laulukaar|Tallinnast saab pärast sõda jälle laevaga Helsingisse|Ships sail from Tallinn to Helsinki again after the war
Avatakse Viru hotell|paneel
Olümpiaregatt ja teletorn|teletorn|Tallinnas on olümpiaregatt ja valmib teletorn|The Olympic regatta and the TV tower in Tallinn
Eestimaa laul|laulukaar|Lauluväljakul on suurkogunemine „Eestimaa laul“|The great rally “Song of Estonia” is held
Balti kett|kask
Eesti on jälle iseseisev|torn
Eesti oma kroon|torn|Käibele tuleb Eesti oma kroon|Estonia’s own kroon comes into use
Tiigrihüpe|klaastorn|Algab Tiigrihüpe: koolid saavad arvutid|The Tiger Leap begins: schools get computers
Eesti võidab Eurovisiooni|laulukaar
Esimene digiallkiri|klaastorn|Antakse esimene digiallkiri|The first digital signature is given
Skype|klaastorn|Skype jõuab inimesteni|Skype is released
Eesti on Euroopa Liidus|torn|Eesti saab Euroopa Liidu liikmeks|Estonia joins the European Union
Esimene hääletamine internetis|klaastorn|Valimistel saab esimest korda hääletada internetis|The first online vote in an election
Kroon vahetatakse euro vastu|klaastorn
Uued rongid|elron|Sõitma hakkavad oranžid rongid|The orange trains start running
Esimene e-resident|klaastorn|Eesti saab esimese e-residendi|Estonia gets its first e-resident
Eesti lahkub Venemaa elektrivõrgust|elektrituulik
'''

# bänd | liikmed, kelle järgi seda tuntakse (nimi: pill)
BANDID = '''
Apelsin|Tõnu Aare: kitarr, Ants Nuut: tromboon, Mati Nuude: laul, Jaan Arder: viiul, Ivo Linna: laul
Curly Strings|Eeva Talsi: viiul, Taavet Niller: kontrabass, Villu Talsi: mandoliin, Jaan Jaago: kitarr
Dagö|Lauri Saatpalu: laul, Peeter Rebane: kitarr, Tarvi Kull: klahvpillid
Ewert and The Two Dragons|Ewert Sundja: laul, Erki Pärnoja: kitarr, Kristjan Kallas: trummid
Fix|Evald Raidma: orel, Väino Land: löökpillid, Priit Pihlap: kitarr
Genialistid|Ivar Põllu: laul, Allan Aint: kitarr, Feliks Kütt: basskitarr, Tauno Aints: klahvpillid
Hortus Musicus|Andres Mustonen: viiul, Jaan Arder: laul, Helle Mustonen: laul, Tõnis Kuurme: plokkflööt
In Spe|Erkki-Sven Tüür: flööt, Alo Mattiisen: klahvpillid, Peeter Brambat: flööt
J.M.K.E.|Villu Tamme: laul, Lembit Krull: basskitarr, Venno Vanamölder: trummid
Justament|Toomas Lunge: laul, Jaan Elgula: kitarr, Indrek Kalda: viiul
Jäääär|Tõnu Timm: kitarr, Jaan Sööt: laul, Tarvo Jaaksoo: basskitarr
Karavan|Karl Madis: laul, Agu Tammeorg: kitarr, Margus Martmaa: basskitarr
Kukerpillid|Toomas Kõrvits: kitarr, Ike Volkov: basskitarr, Arne Haasma: akordion, Heiki Vahar: viiul
Mahavok|Heini Vaikmaa: kitarr, Kare Kauks: laul, Karl Madis: saksofon, Kalev Aas: klahvpillid
Metsatöll|Markus Teeäär: kitarr, Lauri Õunapuu: torupill, Raivo Piirsalu: basskitarr, Marko Atso: trummid
Naised köögis|Kairi Leivo: laul, Kristiina Ehin: laul, Katrin Laidre: lõõtspill, Sofia Joons: viiul
Propeller|Peeter Volkonski: laul, Riho Sibul: kitarr, Ain Varts: kitarr, Peeter Malkov: flööt
Rock Hotel|Ivo Linna: laul, Margus Kappel: klahvpillid, Heigo Mirka: basskitarr, Andres Põldroo: kitarr
Ruja|Urmas Alender: laul, Jaanus Nõgisto: kitarr, Igor Garšnek: klahvpillid, Tiit Haagma: basskitarr
Singer Vinger|Hardi Volmer: laul, Mihkel Raud: kitarr, Roald Jürlau: kitarr
Smilers|Hendrik Sal-Saller: laul, Urmas Jaarman: basskitarr, Raido Kurri: trummid
Sõpruse Puiestee|Allan Vainola: laul, Mait Vaik: klahvpillid, Andrus Uutsalu: basskitarr
Terminaator|Jaagup Kreem: laul, Elmar Liitmaa: kitarr, Harmo Kallaste: klahvpillid, Henno Kelp: basskitarr
The Sun|Tanel Padar: laul, Tomi Rahula: klahvpillid, Danel Pandre: basskitarr
The Tuberkuloited|Indrek Raadik: laul, Alar Aigro: kitarr, Aivar Aigro: basskitarr, Olav Kund: trummid
Trad.Attack!|Sandra Vabarna: torupill, Jalmar Vabarna: kitarr, Tõnu Tubli: trummid
Traffic|Silver Laas: laul, Stig Rästa: kitarr, Ivo Priilinn: trummid
Ultima Thule|Riho Sibul: kitarr, Raul Vaigla: basskitarr, Tõnis Mägi: laul, Aare Põder: klahvpillid
Untsakad|Margus Põldsepp: lõõtspill, Jaanus Jantson: kitarr, Ilmar Kald: viiul
Vennaskond|Tõnu Trubetsky: laul, Allan Vainola: kitarr, Mait Vaik: basskitarr
Zetod|Jalmar Vabarna: kitarr, Artur Linnus: akordion, Martin Kütt: trummid, Matis Leima: viiul
'''


def sundmused():
    L = {}
    for q in loe('ajatelg/lood.json')['s']: L.setdefault(q[5][0], q)
    R = []
    for rida in SUNDMUSED.strip().split('\n'):
        n, pilt, *uus = rida.split('|'); a, _, _, leht, kuupaev, nimi, tekst = L[n]; A = abs(int(a))
        R.append([round(a, 2), kuupaev or [f'{A} eKr', f'{A} BC'] if a < 0 else kuupaev or [str(int(a))] * 2, uus or nimi, tekst, leht, pilt])
    R.sort(key=lambda r: r[0]); salvesta('ehitaajatelg/kaardid.json', R)


def voim():
    V = loe('ajatelg/lood.json')['voim']; salvesta('kesvalitses/voim.json', {'v': {k: [v[3], v[2]] for k, v in V['v'].items()}, 'r': [[r[0], r[2]] for r in V['r']]})

# Muusikaviktoriini albumid: tuntud pealkirjad, mis bändi nime ette ei ütle. Aasta tuleb andmetest
ALBUMID = '''
Curly Strings|Üle ilma; Pidu meis eneses
Dagö|Toiduklubi; Hiired tuules; Plaan Delta
Ewert and The Two Dragons|Good man down; Hands around the moon
J.M.K.E.|Külmale maale; Savist saar; Gringode kultuur
Jäääär|Tartu - väike puust linn; Pojaga restoranis
Justament|Murumängud Munamäel; Teadjamees
Kukerpillid|Pojad on mul õige naksid; Merel sündind
Metsatöll|Hiiekoda; Iivakivi; Äio; Karjajuht
Naised köögis|See tantsusaal on nugadega kaetud; Uhke ja vaba
Ruja|Kivi veereb; Põhi, lõuna, ida, lääs
Singer Vinger|Reanimatsioon; Amneesia
Smilers|Olen kuul; Mõistus on kadunud; Upun su silmadesse; Ainult unustamiseks
Sõpruse Puiestee|XX sajandi lapsed; Oota mind ära; Planeetidegi vahel kehtib raskus; Mõistlikult ja mugavalt
Terminaator|Minu väike paradiis; Pühertoonia; Singapur; Head uudised; Nagu esimene kord; Ingli puudutus
The Sun|Veidi valjem kui vaikus; Ma näen sind
The Tuberkuloited|Klassiõhtu; Lilleke rohus; Põlevad väljad
Trad.Attack!|Ah!; Kullakarva; Make your move; Bring it on
Traffic|Leidmatu; Eeter
Ultima Thule|Mis maa see on; Jälgede jälgedes
Untsakad|Nuur ma olli, ull ma olli; Karmi elu sunnil
Vennaskond|Rockipiraadid; Võluri tagasitulek; Insener Garini hüperboloid; Mina ja George
Zetod|Lätsi vällä kaema; Lätsi tarrõ tagasi
'''


def bandid():
    D = loe('muusikud/bandid.json'); P, I = D['p'], D['i']; B = {b[0]: b for b in D['b']}; kus = {}
    for b in D['b']:
        for m in b[4]: kus.setdefault(I[m[0]][0], set()).add(b[0])
    M, R = {}, []
    for rida in BANDID.strip().split('\n'):
        n, L = rida.split('|'); b = B[n]; liikmed = {I[m[0]][0]: [P[p] for p in m[1]] for m in b[4]}; V = []
        for q in L.split(', '):
            k, pill = q.split(': '); assert pill in liikmed[k], (n, k, pill, liikmed.get(k)); M.setdefault(k, len(M)); V.append([M[k], pill, [x for x in liikmed[k] if x != pill]])
        R.append([n, b[1], b[2], V])
    nimed = {r[0]: i for i, r in enumerate(R)}
    for rida in ALBUMID.strip().split('\n'):
        n, L = rida.split('|'); aastad = {a[1]: a[0] for a in reversed(B[n][3])}; R[nimed[n]].append([[x, aastad[x]] for x in L.split('; ')])
    # [[nimi, [bändid, kus ta on mänginud: number selles loendis]]], et valeks vastuseks ei satuks keegi, kes tegelikult ka selles bändis mängis
    salvesta('bandkokku/bandid.json', {'m': [[k, sorted(nimed[x] for x in kus[k] if x in nimed)] for k in M], 'b': R})


if __name__ == '__main__': sundmused(); voim(); bandid()
