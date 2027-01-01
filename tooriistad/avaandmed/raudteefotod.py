"""Lisab faili raudteed/kohad.json jaamade vabad fotod (Wikimedia Commons) koos autori, litsentsi ja aastaga.
Jooksuta pärast ajalugu.py osa „raudteed": python3 tooriistad/avaandmed/raudteefotod.py

Koha andmetes on siis p ja mh (esimene foto ja selle räsi) ning F: [[fail, räsi, laius, kõrgus, autor, litsents, aasta]].
Tühi autor on teadmata, tühi litsents tähendab, et foto on vabaks kasutamiseks. Aasta „~1910" on umbes, „1930s" on kümnend.
Fotod on käsitsi valitud kategooriatest „Former train stations in Estonia" ja „Train stations in Estonia" ning jaamade artiklitest (1. jaanuar 2027)."""
import hashlib, json, os

FAIL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed/raudteed/kohad.json')
SA3, SA4, SA3EE = 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0 EE'
# Koha nimi failis kohad.json: fotod, vanem foto ees
FOTOD = {
    'Abja raudteejaam': [('Abjas dzelzceļa stacija 1.jpg', 1600, 1200, 'ScAvenger (Jānis Vilniņš)', SA3, '2011')],
    'Avinurme raudteejaam': [('Avinurme jaamahoone.jpg', 783, 481, '', '', '1928')],
    'Eidapere raudteejaama hoone': [('Eidapere railway station.jpg', 6016, 4000, 'Ivo Kruusamägi', 'CC BY 4.0', '2017')],
    'Ellamaa raudteejaam': [('Ellamaa jaam, 1920. a. lõpp või 1930. a. algus.jpg', 3277, 2123, '', '', '~1930'), ('Endine Ellamaa raudteepeatus.JPG', 4288, 3216, 'Tibukonn', SA3, '2014')],
    'Esna raudteejaam': [('Esna jaamahoone.jpg', 1600, 1200, 'EV Raudtee', SA4, '2004')],
    'Haapsalu raudteejaam': [('Haapsalu raudteejaam kolmes pildis.jpg', 1445, 1000, 'Lee Nuutre', SA3, '2011')],
    'Halliste raudteejaam': [('Halliste jaam ja jaamahoone.jpg', 3137, 2261, '', '', '~1910')],
    'Harku raudteejaam': [('Harku jaamahoone.jpg', 1600, 1200, 'EV Raudtee', SA4, '2004')],
    'Ikla raudteejaam': [('Ikla jaamahoone.jpg', 1024, 768, 'EV Raudtee', SA4, '2004')],
    'Jaakna raudteepeatus': [('Jaakna jaamahoone põhjafassaad.jpg', 768, 1024, 'EV Raudtee', SA4, '2004')],
    'Järva-Jaani raudteejaam': [('Järva-Jaani jaamahoone.jpg', 1600, 1200, 'EV Raudtee', SA4, '2004')],
    'Kaagjärve raudteejaam': [('Kaagjärve jaamahoone.jpg', 1600, 1200, 'EV Raudtee', SA4, '2004')],
    'Kaarli raudteejaam': [('Kaarli jaam (endine Õisu - Euseküll).jpg', 1892, 1261, '', '', '1898–1918')],
    'Karuse raudteejaam': [('Karuse 1930s.jpg', 3094, 1940, '', '', '1930s'), ('Karuse railway station 2009.jpg', 2048, 1536, 'Jaan Rebane', '', '2009')],
    'Kilingi-Nõmme raudteejaam': [('Kilingi-Nõmme jaama peahoone.jpg', 4288, 3216, 'Tibukonn', SA4, '2013')],
    'Kirbla raudteejaam': [('Kirbla jaamahoone Rapla-Virtsu raudteel.jpg', 6744, 4363, '', '', '1932')],
    'Kirna raudteejaam': [('Kirna raudteejaam, taga Kirna mägi.jpg', 798, 534, '', '', '1938')],
    'Koikküla raudteejaam': [('Koikküla jaam.jpg', 1322, 881, '', '', '~1900–1915')],
    'Koikse raudteejaam': [('Koikse jaamahoone 30Apr2009.jpg', 2560, 1920, 'Jaan Rebane', '', '2009')],
    'Kolu raudteejaam': [('Kolu raudteejaama hoone.jpg', 629, 393, '', '', '1935')],
    'Kurenurme raudteejaam': [('Kurenurme jaamahoone.jpg', 1472, 1104, 'EV Raudtee', SA4, '2004')],
    'Kõnnu raudteejaam': [('Kõnnu jaamahoone.jpg', 768, 1024, 'EV Raudtee', SA4, '2004')],
    'Laanemetsa raudteejaam': [('Laanemetsa jaamahoone.jpg', 1600, 1200, 'EV Raudtee', SA4, '2004')],
    'Laatre raudteejaam': [('Laatre jaamahoone.jpg', 1024, 768, 'EV Raudtee', SA4, '2004')],
    'Luuri raudteejaam': [('Luuri jaamahoone.jpg', 6192, 4128, 'P. Eier', '', '1933')],
    'Metsa raudteepeatus': [('Endise Metsa raudteepeatuse perroon.JPG', 4288, 3216, 'Tibukonn', SA3, '2014')],
    'Mõisaküla raudteejaam': [('Fotopostkaart, Halliste khk, Mõisaküla, vaksal, hoone, Mulgi Ekspress, postitempel 28.09.1936, u 1935.jpg', 3385, 2223, '', '', '~1935'), ('Meizakilas dzelzceļa stacija 7.jpg', 1600, 1200, 'ScAvenger (Jānis Vilniņš)', SA3, '2011')],
    'Märjamaa raudteejaam': [('Märjamaa jaamahoone 30Apr2009.jpg', 2560, 1920, 'Jaan Rebane', '', '2009'), ('Märjamaa raudteejaama veetorn.jpg', 2472, 3296, 'Jüri Kapp', SA3EE, '2010')],
    'Nigula raudteepeatus': [('Endine Nigula raudteepeatus.JPG', 4288, 3216, 'Tibukonn', SA3, '2014')],
    'Nõmme-Väike raudteejaam': [('Nõmme Väike teine jaamahoone.jpg', 640, 480, 'Lohusalu', 'GFDL', '2009'), ('Nõmme Väike esimene jaamahoone.jpg', 640, 480, 'Lohusalu', 'GFDL', '2009')],
    'Paeküla raudteejaam': [('Paeküla railway station 2009.jpg', 2560, 1920, 'Jaan Rebane', '', '2009')],
    'Paide raudteejaam': [('Paide jaamahoone 2013.JPG', 4512, 3000, 'Ivo Kruusamägi', SA3, '2013')],
    'Palivere raudteejaam': [('Palivere raudteejaam.JPG', 4288, 3216, 'Tibukonn', SA3, '2014')],
    'Pärnu raudteejaam': [('Raeküla jaam.JPG', 4288, 3216, 'Tibukonn', SA3, '2013')],
    'Pühatu raudteejaam': [('Pühatu jaamahoone 30Apr2009.jpg', 2560, 1920, 'Jaan Rebane', '', '2009')],
    'Raiküla raudteejaam': [('Raikküla raudteejaam 1.jpg', 2048, 1536, 'Jaan Rebane', '', '2009')],
    'Ridala raudteejaam': [('Endine Ridala raudteepeatus.JPG', 4288, 3216, 'Tibukonn', SA3, '2014')],
    'Risti raudteejaam': [('Risti jaam.JPG', 4288, 3216, 'Tibukonn', SA4, '2015')],
    'Rootsi raudteejaam': [('Rootsi jaam 07Jul2009.jpg', 2048, 1536, 'Jaan Rebane', 'CC0', '2009')],
    'Rumba raudteejaam': [('Rumba jaamahoone 07Jul2009.jpg', 2048, 1536, 'Jaan Rebane', 'CC0', '2009')],
    'Sigaste raudteejaam': [('Sigaste jaam.jpg', 3140, 2308, '', '', '~1910')],
    'Sinialliku jaamahoone': [('Sinialliku jaamahoone.JPG', 3744, 2299, 'Ilme Parik', SA4, '2014')],
    'Sompa jaam': [('Sompa jaamahoone.jpg', 600, 419, '', '', '1950s')],
    'Sonda jaamahoone': [('Sonda vana jaamahoone.jpg', 638, 425, '', '', '1916'), ('Sonda raudteejaam enne II maailmasõda.jpg', 799, 535, '', '', '1930s')],
    'Surju raudteejaam': [('Surju raudteejaam.JPG', 4288, 3216, 'Tibukonn', SA3, '2013')],
    'Sõrve raudteejaam': [('Sõrve Raudteejaam.jpg', 5312, 2988, 'Oleg39', SA4, '2016')],
    'Sürgavere raudteejaam': [('Sürgavere jaamahoone raudtee poolt.jpg', 3961, 3017, 'Tibukonn', 'CC0', '2024')],
    'Taebla raudteejaam': [('Taebla jaamahoone.jpg', 5736, 3408, 'Tibukonn', SA4, '2021')],
    'Tamsalu laiarööpmelise jaamahoone': [('Tamsalu jaamahoone.jpg', 3448, 2340, 'Ivar Leidus', SA3, '2012')],
    'Toila jaam': [('Toila jaamahoone.jpg', 2592, 1616, 'EV Raudtee', SA4, '1995')],
    'Tootsi raudteejaam': [('Tootsi jaamahoone.jpg', 5557, 2532, 'Ivar Leidus', SA3EE, '2012')],
    'Tori raudteejaam': [('Tori railway station.jpg', 4512, 3000, 'Ivo Kruusamägi', 'CC BY 4.0', '2017')],
    'Tudu raudteejaam': [('Tudu raudteejaam.jpg', 3680, 2192, 'Ed. Pääro', '', '1927')],
    'Tuudi raudteejaam': [('Tuudi old railway station 1.jpg', 2048, 1536, 'Jaan Rebane', SA3, '2008')],
    'Vaskrääma raudteejaam': [('Vaskrääma jaamahoone.JPG', 4288, 3216, 'Tibukonn', SA3, '2013')],
    'Vigala raudteejaam': [('Vigala station 1930.jpg', 4364, 2791, '', '', '1930')],
    'Viluvere raudteejaama kelder': [('Viluvere raudteepeatus 2017.jpg', 6016, 4000, 'Ivo Kruusamägi', 'CC BY 4.0', '2017')],
    'Virtsu raudteejaam': [('Virtsu vaksal.jpg', 880, 554, '', '', '1930s')],
    'Vodja raudteejaam': [('Vodja jaamahoone.jpg', 1200, 926, 'EV Raudtee', SA4, '2004')],
    'Voltveti raudteejaam': [('Kunagine Volveti jaam aastal 2007.jpg', 720, 540, 'TaivoIn', SA4, '2007')],
    'Vändra raudteejaam': [('Vändra jaamahoone.jpg', 1728, 1296, 'Tibukonn', SA4, '2018')],
    'Vääna raudteejaam': [('Vääna 17-1.jpg', 3648, 2736, 'Epp', SA3EE, '2011')],
    'Võhmuta raudteejaam': [('Võhmuta jaama raudteetööliste maja.jpg', 1944, 2592, 'EV Raudtee', SA4, '2004')],
}
rasi = lambda f: hashlib.md5(f.replace(' ', '_').encode()).hexdigest()[:2]

if __name__ == '__main__':
    d, leitud = json.load(open(FAIL, encoding='utf-8')), set()
    for r in d['k']:
        if r[3] in FOTOD:
            leitud.add(r[3]); F = [[f, rasi(f), w, h, a, l, y] for f, w, h, a, l, y in FOTOD[r[3]]]
            r[5].update(p=F[0][0], mh=F[0][1], F=F)
    json.dump(d, open(FAIL, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('kohti fotoga:', sum('F' in (r[5] if len(r) > 5 else {}) for r in d['k']), '| puudu:', sorted(set(FOTOD) - leitud), '| vana foto ilma autorita:', [r[3] for r in d['k'] if len(r) > 5 and r[5].get('p') and 'F' not in r[5]])
