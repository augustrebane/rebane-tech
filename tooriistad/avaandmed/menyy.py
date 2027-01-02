"""Kirjutab avaandmete lehtede ühise menüü („Vaata ka" ja keelenupp) kõigile lehtedele ühest nimekirjast.

Kasutus: python3 tooriistad/avaandmed/menyy.py   (pärast uue lehe lisamist siia nimekirja)
Pärast seda: node tooriistad/inglise/tee.mjs     (ingliskeelsed lehed)
"""
import os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import uuenemine
from ikoonid import IKOONID, MUUD as MUUD_IKOONID

SIIN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../eestiavaandmed')
# sama järjekord mis loendi lehel
LEHED = [
    ('kodu', 'Kodu ümbrus'),
    ('vanad', 'Vanad kaardid'),
    ('tulevik', 'Mis on tulemas'),
    ('bussiga', 'Bussiga kohale'),
    ('majad', 'Majade vanus'),
    ('paike', 'Päike ja varjud'),
    ('fotod', 'Fotod õhust'),
    ('maasees', 'Mis on maa all'),
    ('maapind', 'Maapind'),
    ('vaade', 'Kui kaugele näeb'),
    ('koolitee', 'Koolitee'),
    ('loomad', 'Loomad'),
    ('vesi', 'Kraanivesi'),
    ('kula', 'Küla lugu'),
    ('virmalised', 'Virmalised'),
    ('kosmos', 'Eesti kosmosest'),
    ('oo', 'Öötaeva pimedus'),
    ('aike', 'Äike'),
    ('synnipaev', 'Sünnipäeva ilm'),
    ('joulud', 'Valged jõulud'),
    ('meri', 'Meretase'),
    ('vihmapiisk', 'Vihmapiisa tee'),
    ('matk', 'Matkarajad'),
    ('laevad', 'Laevad'),
    ('linnud', 'Linnud'),
    ('suplus', 'Supluskohad'),
    ('saared', 'Saared'),
    ('rahvastik', 'Eesti arvudes'),
    ('oopaev', 'Eesti liikumas'),
    ('palgakodu', 'Aastapalga kodu'),
    ('laadimine', 'Auto laadimine'),
    ('elekter', 'Elektri hind'),
    ('eksam', 'Sõidueksam'),
    ('hanked', 'Hankeradar'),
    ('muistne', 'Muistsed kohad'),
    ('moisad', 'Mõisad'),
    ('raudteed', 'Kadunud raudteed'),
    ('tallinnatransport', 'Tallinna ühistransport'),
    ('vabadussoda', 'Vabadussõja paigad'),
    ('vrakid', 'Laevavrakid'),
    ('tuletornid', 'Tuletornid'),
    ('varinad', 'Maavärinad'),
    ('vanapilt', 'Vana pilt'),
    ('nimed', 'Nime lugu'),
    ('ajaleht', 'Päev ajalehes'),
    ('kohanimed', 'Nimede lõpud'),
    ('ajatelg', 'Ajatelg'),
    ('aastaidtagasi', 'Täna aastaid tagasi'),
    ('parand', 'Pärand'),
    ('emo', 'Lähim EMO'),
    ('veri', 'Verevarud'),
    ('gripp', 'Gripi vaktsiin'),
    ('soeluuring', 'Sõeluuringud'),
    ('eluiga', 'Eluiga'),
    ('synnitus', 'Sünnitushaiglad'),
    ('synnikaal', 'Sünnikaal'),
    ('vigastused', 'Kodused õnnetused'),
    ('ravimid', 'Ravimikapp'),
    ('puugid', 'Puugihaigused'),
    ('apteegid', 'Lähim apteek'),
    ('ohk', 'Õhu kvaliteet'),
    ('tolm', 'Õietolm'),
    ('nakkus', 'Nakkushaigused'),
    ('opid', 'Operatsioonid'),
    ('arstid', 'Arstid ja õed'),
    ('hinnakiri', 'Ravi hind'),
    ('nimistud', 'Perearsti nimistud'),
    ('emad', 'Emaks saamine'),
    ('uni', 'Kooliõpilaste uni'),
    ('suits', 'Suitsetamine'),
    ('helkur', 'Helkur pimedas'),
    ('vaktsiin', 'Vaktsineerimine'),
    ('imikud', 'Esimene sünnipäev'),
    ('lastevahk', 'Laste vähk'),
    ('lahjendus', 'Homöopaatia'),
    ('autism', 'Vaktsiin ja autism'),
    ('hinnad', 'Hinnatõus'),
    ('toiduhinnad', 'Hinnad läbi aja'),
    ('rahakott', 'Rahakott'),
    ('kohv', 'Kohv ja tee'),
    ('puuviljad', 'Puuviljad'),
    ('vahuvein', 'Vahuvein'),
    ('hooajakaup', 'Hooajakaup'),
    ('netiost', 'Netiostud'),
    ('riided', 'Riided'),
    ('kodumasinad', 'Kodumasinad'),
    ('kodusuurus', 'Kodu suurus'),
    ('tehased', 'Tehased'),
    ('riigiraha', 'Riigi raha'),
    ('ametid', 'Ametite palgad'),
    ('kodulaen', 'Kodulaen'),
    ('kytus', 'Kütuse hind'),
    ('maksud', 'Maksumaksjad'),
    ('onnetused', 'Liiklusõnnetused'),
    ('autod', 'Autod'),
    ('maanteed', 'Maanteede pulss'),
    ('kiirus', 'Kiirus'),
    ('lennud', 'Lennud'),
    ('tahed', 'Tähistaevas'),
    ('triibud', 'Kliimatriibud'),
    ('ookylm', 'Viimane öökülm'),
    ('tuul', 'Tuul'),
    ('jarved', 'Järvede sügavus'),
    ('mets', 'Metsa vanus'),
    ('pollud', 'Põllud'),
    ('seened', 'Seened'),
    ('marjad', 'Marjamets'),
    ('kala', 'Kala'),
    ('piim', 'Piim'),
    ('omatoit', 'Oma toit'),
    ('muna', 'Muna'),
    ('mesilased', 'Mesilased'),
    ('talud', 'Talud'),
    ('kari', 'Kari'),
    ('murded', 'Murded'),
    ('eurovisioon', 'Eurovisioon'),
    ('trenn', 'Trenn'),
    ('keeled', 'Keeled koolis'),
    ('riigieksam', 'Riigieksam'),
    ('koolid', 'Koolid'),
    ('laulupeod', 'Laulupeod'),
    ('teater', 'Teater'),
    ('kino', 'Kino'),
    ('muuseumid', 'Muuseumid'),
    ('raamatukogud', 'Raamatukogud'),
    ('sinuvanused', 'Sinuvanused'),
    ('pulmad', 'Pulmad'),
    ('yksi', 'Üksi elavad'),
    ('kolimine', 'Kolimine'),
    ('kylarahvas', 'Küla rahvas'),
    ('emakeel', 'Emakeel'),
    ('usk', 'Usk'),
    ('synnikuu', 'Sünnikuu'),
    ('linnarahvas', 'Linnarahvas'),
    ('paevakava', 'Päevakava'),
    ('varjumiskoht', 'Varjumiskoht'),
    ('kodutuli', 'Kodutuli'),
    ('kulutuli', 'Kulutuli'),
    ('valjakutsed', 'Politsei väljakutsed'),
    ('vargus', 'Vargus'),
    ('uppumine', 'Uppumine'),
    ('vabatahtlikud', 'Vabatahtlikud'),
    ('koduvaru', 'Koduvaru'),
    ('pettus', 'Pettus'),
    ('torm', 'Torm'),
    ('vool', 'Vool'),
    ('paikesepaneel', 'Päikesepaneel'),
    ('tuulikud', 'Tuulikud'),
    ('polevkivi', 'Põlevkivi'),
    ('prygi', 'Prügi'),
    ('veekulu', 'Veekulu'),
    ('ohusaaste', 'Õhusaaste'),
    ('toasoe', 'Toasoe'),
    ('kaitseala', 'Kaitseala'),
    ('ulepiiri', 'Elekter üle piiri'),
    ('eestisuurus', 'Eesti suurus'),
    ('otse', 'Otse edasi'),
    ('kodanikud', 'Kodanikud mujal'),
    ('turistid', 'Turistid'),
    ('kaubad', 'Eesti kaubad'),
    ('euroopahinnad', 'Hinnad Euroopas'),
    ('euroopapalk', 'Palk Euroopas'),
    ('rahulolu', 'Rahulolu'),
    ('esimene', 'Esimene ja viimane'),
    ('pikkus', 'Inimeste pikkus'),
    ('valimised', 'Tulemused valdades'),
    ('ehaal', 'E-hääl'),
    ('osalus', 'Osalus valdades'),
    ('seadused', 'Seadused'),
    ('seadusesona', 'Sõnad seaduses'),
    ('vabadpaevad', 'Vabad päevad'),
    ('rahvaalgatus', 'Rahvaalgatus'),
    ('vallaraha', 'Valla raha'),
    ('kellemaa', 'Kelle maa'),
    ('kyber', 'Küberjuhtumid'),
    ('eresidendid', 'E-residendid'),
    ('internet', 'Interneti kiirus'),
    ('xtee', 'X-tee'),
    ('riigikogu', 'Hääletused'),
    ('saadik', 'Saadik'),
    ('fraktsioonid', 'Fraktsioonid'),
    ('eelnoutee', 'Eelnõu tee'),
    ('algatajad', 'Algatajad'),
    ('kysimused', 'Küsimused'),
    ('koned', 'Kõned'),
    ('istungid', 'Istungid'),
    ('kohalolek', 'Kohalolek'),
    ('koosseisud', 'Koosseisud'),
    ('lahetused', 'Lähetused'),
    ('valimiskalender', 'Valimiste kalender'),
    ('haaletuskoht', 'Kus hääletada'),
    ('kandidaadid', 'Kandidaadid'),
    ('kohajagamine', 'Kohtade jagamine'),
    ('kohahind', 'Hääli koha kohta'),
    ('haaletusaeg', 'Hääletamise aeg'),
    ('valismaal', 'Hääletamine välismaal'),
    ('erakonnad', 'Erakonnad'),
    ('vordle', 'Võrdle'),
    ('erakonnaraha', 'Erakondade raha'),
    ('valimisosalus', 'Osalus läbi aja'),
    ('valimisohtu', 'Valimisõhtu'),
    ('valimisekraan', 'Valimiste suur ekraan'),
    ('minuvalimised', 'Minu valimised'),
    ('suletud', 'Suletud rajad'),
    ('keeluaeg', 'Liikumiskeeld'),
    ('metsaoo', 'Öö metsas'),
    ('lokkekohad', 'Lõkkekohad'),
    ('pikkmatk', 'Pikk matk'),
    ('bussmetsa', 'Bussiga metsa'),
    ('pimedat', 'Enne pimedat'),
    ('ratastool', 'Ratastooliga metsa'),
    ('nutimang', 'Nutimängud'),
    ('vaatetornid', 'Vaatetornid'),
    ('metsavesi', 'Vesi metsas'),
    ('rajaaares', 'Raja ääres'),
    ('laudtee', 'Laudtee'),
    ('magirada', 'Mägine rada'),
    ('telgitahed', 'Tähed telgi kohal'),
    ('yksilone', 'Üksildane lõke'),
    ('rahvuspargid', 'Rahvuspargid'),
    ('kuhutana', 'Kuhu täna?'),
    ('mitutelki', 'Mitu telki?'),
    ('paevavald', 'Päeva vald'),
    ('kaardile', 'Pane kaardile'),
    ('tosi', 'Tõsi või vale'),
    ('joonistaise', 'Joonista ise'),
    ('sada', 'Sada inimest'),
    ('mismaksis', 'Mis see maksis?'),
    ('miskuus', 'Mis kuus?'),
    ('misaasta', 'Mis aasta?'),
    ('piltohust', 'Pilt õhust'),
    ('jarjekord', 'Pane järjekorda'),
    ('kakskohta', 'Kaks kohta'),
    ('ehitaajatelg', 'Ehita ajatelg'),
    ('valeaeg', 'Vales ajas'),
    ('kesvalitses', 'Kes valitses?'),
    ('hitiraadio', 'Hitiraadio'),
    ('keslaulab', 'Kes laulab?'),
    ('bandkokku', 'Pane bänd kokku'),
    ('lauluvoitja', 'Kes võitis?'),
    ('muusikaviktoriin', 'Muusikaviktoriin'),
    ('sojadkodus', 'Sõjad sinu kandis'),
    ('muusikud', 'Bändid ja muusikud'),
    ('laulud', 'Laulude otsing'),
    ('heliplaadid', 'Sünniaasta muusika'),
    ('aastahitid', 'Aastahitid'),
    ('eestilaul', 'Eesti Laul'),
    ('laulukirjutajad', 'Laulude autorid'),
    ('bandiahel', 'Bändide ahel'),
    ('muusikakant', 'Muusikute sünnikohad'),
    ('muusikastiilid', 'Muusikastiilid'),
    ('pillid', 'Pillid'),
    ('laulukeel', 'Laulude keel'),
    ('kelleall', 'Kelle võimu all'),
    ('vabadusvoitlus', 'Muistne vabadusvõitlus'),
    ('jyrioo', 'Jüriöö ülestõus'),
    ('liivisoda', 'Liivi sõda'),
    ('pohjasoda', 'Põhjasõda'),
    ('rinne1918', 'Vabadussõja rinne'),
    ('rinne1941', 'Suvesõda 1941'),
    ('rinne1944', 'Rinne 1944'),
    ('metsavennad', 'Metsavennad'),
    ('martsirongid', 'Märtsiküüditamine'),
    ('laulevrevolutsioon', 'Laulev revolutsioon'),
    ('baltikett', 'Balti kett'),
    ('lahingud', 'Lahingute kaart'),
    ('sojajaljed', 'Sõja jäljed'),
    ('merepohi', 'Mere põhi'),
    ('merejaa', 'Merejää'),
    ('joelooked', 'Vanad jõelooked'),
    ('linnuteed', 'Lindude teekonnad'),
    ('rohelus', 'Roheluse kaart'),
    ('linnakasv', 'Linnade kasv'),
    ('rahvamaed', 'Rahvaarv mägedena'),
    ('veeaares', 'Elu vee ääres'),
    ('poekett', 'Lähim poekett'),
    ('samallaiusel', 'Samal laiusel'),
    ('seenekaart', 'Seenekaart'),
    ('tanavad', 'Mis linn see on?'),
]
# „Vaata ka": iga lehe juures kuus kõige lähedasemat lehte, ülejäänud leiab lingist „Kõik lehed"
SEOTUD = {k: v.split() for k, v in {
    # Uued ideed 2027
    'seenekaart': 'seened marjad mets kellemaa rohelus matk',
    'samallaiusel': 'otse eestisuurus kodanikud rahvamaed linnuteed kosmos',
    'linnuteed': 'linnud samallaiusel saared lennud loomad rohelus',
    'rohelus': 'mets kosmos pollud marjad linnuteed triibud',
    'merepohi': 'jarved vrakid meri merejaa tuletornid maapind',
    'merejaa': 'joulud meri merepohi triibud suplus laevad',
    'joelooked': 'vihmapiisk maapind jarved veeaares vanad merepohi',
    'aastaidtagasi': 'ajatelg synnipaev ajaleht aastahitid toiduhinnad nimed',
    'tallinnatransport': 'raudteed linnakasv bussiga oopaev ajatelg vanad',
    'nimistud': 'arstid apteegid emo hinnakiri ravimid bussiga',
    'hinnakiri': 'nimistud opid ravimid hinnad toiduhinnad arstid',
    'linnakasv': 'majad vanad linnarahvas tanavad fotod tallinnatransport',
    'rahvamaed': 'linnarahvas rahvastik veeaares kylarahvas samallaiusel kolimine',
    'veeaares': 'jarved suplus rahvamaed joelooked meri poekett',
    'poekett': 'kodu toiduhinnad rahakott bussiga veeaares kohv',
    'tanavad': 'piltohust kaardile linnakasv paevavald misaasta jarjekord',
    # Teema „Eesti muusika“
    'muusikud': 'bandiahel heliplaadid pillid laulukirjutajad muusikakant bandkokku', 'laulud': 'laulukirjutajad heliplaadid aastahitid muusikud laulukeel keslaulab',
    'heliplaadid': 'laulud muusikastiilid muusikud aastahitid laulukeel synnipaev', 'aastahitid': 'eestilaul eurovisioon heliplaadid laulud muusikud hitiraadio',
    'eestilaul': 'eurovisioon aastahitid laulukirjutajad laulud lauluvoitja laulupeod', 'laulukirjutajad': 'laulud eestilaul muusikakant heliplaadid muusikud laulupeod',
    'bandiahel': 'muusikud pillid muusikakant heliplaadid laulukirjutajad muusikastiilid', 'muusikakant': 'muusikud laulukirjutajad bandiahel murded nimed laulupeod',
    'muusikastiilid': 'heliplaadid laulukeel pillid aastahitid laulud muusikaviktoriin', 'pillid': 'muusikud muusikastiilid bandiahel laulukeel heliplaadid laulupeod',
    'laulukeel': 'muusikastiilid laulud heliplaadid murded keeled eestilaul',
    'ajatelg': 'kelleall lahingud laulevrevolutsioon muistne aastaidtagasi ehitaajatelg',
    # Teema „Sõda ja rahu“
    'sojadkodus': 'kelleall lahingud sojajaljed metsavennad kula rinne1944', 'kelleall': 'ajatelg sojadkodus vabadusvoitlus liivisoda pohjasoda kesvalitses',
    'vabadusvoitlus': 'jyrioo kelleall lahingud muistne sojadkodus liivisoda', 'jyrioo': 'vabadusvoitlus liivisoda kelleall lahingud moisad sojadkodus',
    'liivisoda': 'pohjasoda jyrioo kelleall lahingud sojadkodus moisad', 'pohjasoda': 'liivisoda rinne1918 kelleall lahingud vrakid sojadkodus',
    'rinne1918': 'vabadussoda rinne1941 lahingud raudteed sojadkodus ajaleht', 'rinne1941': 'rinne1944 rinne1918 metsavennad lahingud sojajaljed sojadkodus',
    'rinne1944': 'rinne1941 metsavennad sojajaljed lahingud sojadkodus vrakid', 'metsavennad': 'martsirongid sojajaljed rinne1944 lahingud sojadkodus parand',
    'martsirongid': 'metsavennad laulevrevolutsioon rinne1944 raudteed sojadkodus baltikett', 'laulevrevolutsioon': 'baltikett ajatelg laulupeod martsirongid rinne1918 kelleall',
    'baltikett': 'laulevrevolutsioon laulupeod martsirongid vabadussoda sojadkodus kelleall', 'lahingud': 'sojajaljed sojadkodus vabadussoda metsavennad rinne1944 vabadusvoitlus',
    'sojajaljed': 'lahingud metsavennad vabadussoda sojadkodus parand varjumiskoht',
    'kodu': 'vanad majad palgakodu tulevik bussiga poekett', 'vanad': 'vanapilt fotod kula majad raudteed kodu',
    'tulevik': 'kodu majad hanked koolitee vaade vanad', 'majad': 'kodu vanad paike parand kula linnakasv',
    'paike': 'kodu majad vaade oo tulevik elekter', 'fotod': 'vanad vanapilt kosmos maapind kodu muistne',
    'maasees': 'maapind vesi varinad kodu muistne vaade', 'maapind': 'maasees vaade pollud muistne fotod jarved',
    'vaade': 'maapind tuletornid matk paike oo kodu', 'koolitee': 'kodu koolid eksam loomad onnetused bussiga',
    'loomad': 'linnud matk mesilased kari mets kodu', 'vesi': 'suplus maasees kodu vihmapiisk meri jarved',
    'kula': 'kohanimed nimed moisad murded mets parand', 'virmalised': 'oo kosmos aike synnipaev paike tahed',
    'kosmos': 'virmalised fotod oo tahed laevad saared', 'oo': 'virmalised kosmos paike vaade tahed matk',
    'aike': 'synnipaev virmalised varinad tuul joulud meri', 'synnipaev': 'joulud ajaleht nimed eurovisioon pulmad aastaidtagasi',
    'meri': 'laevad suplus saared tuul tuletornid merejaa', 'matk': 'marjad linnud kaitseala seened mets maapind',
    'laevad': 'meri vrakid tuletornid saared lennud kala', 'linnud': 'loomad matk saared mesilased mets linnuteed',
    'suplus': 'vesi meri saared veeaares jarved vihmapiisk', 'saared': 'tuletornid meri laevad vrakid suplus maapind',
    'parand': 'ajatelg moisad muistne kula majad muuseumid', 'rahvastik': 'vordle palgakodu koolid nimed ametid rahvamaed', 'palgakodu': 'rahvastik kodu majad tulevik kodulaen ametid', 'laadimine': 'elekter eksam bussiga koolitee autod kytus',
    'elekter': 'laadimine palgakodu paike hinnad kytus hanked', 'eksam': 'laadimine koolitee loomad onnetused kiirus kodu',
    'hanked': 'tulevik elekter maksud riigiraha talud palgakodu', 'muistne': 'parand moisad kula vabadusvoitlus maapind valeaeg',
    'moisad': 'parand kula muuseumid vanapilt kohanimed kelleall', 'raudteed': 'vanad vanapilt vabadussoda tallinnatransport oopaev maanteed',
    'vabadussoda': 'rinne1918 lahingud sojajaljed vrakid raudteed ajaleht', 'vrakid': 'tuletornid laevad meri vabadussoda saared merepohi',
    'tuletornid': 'vrakid saared laevad meri vaade parand', 'varinad': 'maasees maapind aike ajaleht vrakid synnipaev',
    'vanapilt': 'vanad fotod ajaleht kino raudteed moisad', 'nimed': 'kula kohanimed synnipaev ajaleht rahvastik murded',
    'ajaleht': 'synnipaev vanapilt aastaidtagasi vabadussoda raudteed laulupeod', 'vihmapiisk': 'vesi suplus meri maapind jarved joelooked',
    'bussiga': 'oopaev kodu tallinnatransport laadimine maanteed muuseumid', 'joulud': 'synnipaev aike virmalised ookylm merejaa paike',
    'emo': 'apteegid veri synnitus vigastused bussiga nimistud', 'veri': 'emo opid ravimid soeluuring lastevahk eluiga',
    'gripp': 'nakkus ravimid puugid vaktsiin emo soeluuring', 'soeluuring': 'eluiga opid veri ravimid lastevahk emo',
    'eluiga': 'soeluuring suits emad trenn rahvastik imikud', 'synnitus': 'emad synnikaal emo imikud eluiga synnipaev',
    'synnikaal': 'synnitus emad synnipaev eluiga imikud soeluuring', 'vigastused': 'emo helkur puugid trenn opid loomad',
    'ravimid': 'apteegid eluiga gripp lahjendus opid hinnakiri', 'puugid': 'loomad matk nakkus vaktsiin vigastused tolm',
    'apteegid': 'emo ravimid gripp nimistud veri lahjendus', 'ohk': 'tolm suits nakkus elekter kodu emo',
    'tolm': 'ohk apteegid linnud matk ravimid mesilased', 'helkur': 'vigastused koolitee paike loomad onnetused emo',
    'suits': 'ohk eluiga soeluuring ravimid uni helkur', 'uni': 'koolitee suits helkur oopaev trenn emad',
    'opid': 'arstid hinnakiri soeluuring ravimid lastevahk apteegid', 'arstid': 'opid emo apteegid synnitus autism nimistud',
    'nakkus': 'gripp puugid apteegid vaktsiin ravimid arstid', 'emad': 'synnitus synnikaal nimed uni imikud rahvastik',
    'kohanimed': 'kula nimed moisad muistne murded seadusesona', 'oopaev': 'bussiga rahvastik laevad raudteed maanteed lennud',
    'vaktsiin': 'nakkus autism gripp imikud eluiga puugid',
    'imikud': 'emad synnitus synnikaal eluiga vaktsiin lastevahk',
    'lastevahk': 'soeluuring eluiga arstid imikud opid vaktsiin',
    'lahjendus': 'ravimid apteegid vaktsiin autism arstid gripp',
    'autism': 'vaktsiin nakkus gripp lastevahk imikud arstid',
    'hinnad': 'toiduhinnad kytus ametid kodulaen riigiraha omatoit',
    'toiduhinnad': 'hinnad rahakott kohv omatoit muna poekett',
    'rahakott': 'toiduhinnad hinnad netiost kohv maksud kytus', 'kohv': 'vahuvein puuviljad toiduhinnad rahakott piim kaubad', 'puuviljad': 'kohv hooajakaup omatoit marjad vahuvein kaubad',
    'vahuvein': 'kohv puuviljad hooajakaup tehased kaubad rahakott', 'hooajakaup': 'puuviljad vahuvein riided joulud pulmad netiost', 'netiost': 'riided kodumasinad rahakott pettus hooajakaup internet',
    'riided': 'kodumasinad netiost hooajakaup tehased prygi kaubad', 'kodumasinad': 'kodusuurus netiost riided vool prygi toasoe', 'kodusuurus': 'palgakodu kodulaen majad yksi kodumasinad toasoe',
    'tehased': 'kaubad riided vahuvein piim ametid kodumasinad',
    'riigiraha': 'maksud hanked ametid hinnad raamatukogud rahvastik',
    'ametid': 'palgakodu hinnad riigieksam arstid maksud riigiraha',
    'kodulaen': 'palgakodu hinnad ametid kodu kytus majad',
    'kytus': 'hinnad toiduhinnad laadimine elekter kodulaen ametid',
    'maksud': 'riigiraha hanked ametid palgakodu hinnad talud',
    'onnetused': 'kiirus maanteed koolitee eksam helkur kodu',
    'autod': 'laadimine eksam kiirus maanteed elekter onnetused',
    'maanteed': 'kiirus onnetused oopaev bussiga autod koolitee',
    'kiirus': 'maanteed onnetused autod eksam helkur oopaev',
    'lennud': 'laevad bussiga oopaev otse meri eurovisioon',
    'tahed': 'virmalised kosmos oo aike oopaev tuul',
    'triibud': 'synnipaev joulud ookylm tuul pollud virmalised',
    'ookylm': 'triibud joulud tuul marjad tolm pollud',
    'tuul': 'triibud ookylm aike meri ohk vrakid',
    'jarved': 'vesi suplus meri saared mets merepohi',
    'mets': 'loomad linnud rohelus marjad seened seenekaart',
    'pollud': 'talud omatoit ookylm kula triibud marjad',
    'seened': 'seenekaart marjad mets puugid matk pollud',
    'marjad': 'seened seenekaart mets puugid mesilased matk',
    'kala': 'jarved meri omatoit laevad piim suplus',
    'piim': 'kari talud omatoit muna hinnad kala',
    'omatoit': 'pollud piim hinnad muna kari seened',
    'muna': 'omatoit kari hinnad talud mesilased piim',
    'mesilased': 'pollud linnud marjad omatoit loomad mets',
    'talud': 'pollud kari mets piim omatoit hanked',
    'kari': 'piim talud rahvastik omatoit loomad muna',
    'murded': 'keeled kohanimed laulupeod nimed raamatukogud muistne',
    'eurovisioon': 'eestilaul aastahitid laulud laulupeod heliplaadid lennud',
    'trenn': 'koolid matk eurovisioon suplus uni keeled',
    'keeled': 'riigieksam koolid murded raamatukogud eurovisioon nimed',
    'riigieksam': 'keeled koolid raamatukogud palgakodu trenn rahvastik',
    'koolid': 'koolitee riigieksam keeled raamatukogud rahvastik trenn',
    'laulupeod': 'laulevrevolutsioon eurovisioon laulud muuseumid murded usk',
    'teater': 'kino muuseumid laulupeod raamatukogud eurovisioon vabadpaevad',
    'kino': 'teater eurovisioon muuseumid laulupeod raamatukogud ajaleht',
    'muuseumid': 'teater moisad raamatukogud kino parand laulupeod',
    'raamatukogud': 'muuseumid koolid ajaleht rahvastik kino keeled',
    'sinuvanused': 'rahvastik synnipaev eluiga synnikuu nimed yksi',
    'pulmad': 'nimed synnitus sinuvanused yksi synnikuu paevakava',
    'yksi': 'kodu palgakodu kodusuurus sinuvanused paevakava emakeel',
    'kolimine': 'rahvastik kylarahvas linnarahvas palgakodu kodu sinuvanused',
    'kylarahvas': 'kula kohanimed rahvastik kolimine linnarahvas rahvamaed',
    'emakeel': 'murded nimed rahvastik usk kylarahvas kodanikud',
    'usk': 'parand laulupeod rahvastik emakeel sinuvanused rahulolu',
    'synnikuu': 'synnitus synnipaev nimed sinuvanused pulmad rahvastik',
    'linnarahvas': 'kylarahvas kolimine rahvastik majad vanapilt linnakasv',
    'paevakava': 'uni trenn vabadpaevad sinuvanused rahulolu palgakodu',
    'varjumiskoht': 'kodu koduvaru torm vabatahtlikud emo kodutuli',
    'kodutuli': 'kulutuli vabatahtlikud koduvaru suits vigastused majad',
    'kulutuli': 'kodutuli vabatahtlikud mets torm triibud pollud',
    'valjakutsed': 'vargus pettus vabatahtlikud onnetused kiirus emo',
    'vargus': 'pettus valjakutsed kodu hinnad rahvastik autod',
    'uppumine': 'vabatahtlikud torm vigastused jarved meri kodutuli',
    'vabatahtlikud': 'kodutuli kulutuli torm uppumine emo varjumiskoht',
    'koduvaru': 'varjumiskoht torm kodutuli pettus toasoe veekulu',
    'pettus': 'vargus valjakutsed kyber internet koduvaru hinnad',
    'torm': 'tuul varjumiskoht vabatahtlikud uppumine koduvaru tuulikud',
    'vool': 'elekter ulepiiri tuulikud paikesepaneel polevkivi toasoe',
    'paikesepaneel': 'paike elekter vool toasoe tuulikud majad',
    'tuulikud': 'tuul vool paikesepaneel ulepiiri tuletornid elekter',
    'polevkivi': 'maasees vool ohusaaste toasoe maapind matk',
    'prygi': 'veekulu ohusaaste omatoit hinnad toasoe kaitseala',
    'veekulu': 'vesi prygi toasoe ohusaaste jarved suplus',
    'ohusaaste': 'ohk toasoe vool polevkivi prygi autod',
    'toasoe': 'ohusaaste vool majad paikesepaneel hinnad veekulu',
    'kaitseala': 'mets matk linnud jarved kellemaa polevkivi',
    'ulepiiri': 'vool elekter tuulikud kaubad paikesepaneel polevkivi',
    'eestisuurus': 'vordle otse kodanikud pikkus saared samallaiusel',
    'otse': 'eestisuurus kodanikud lennud saared internet samallaiusel',
    'kodanikud': 'kolimine eestisuurus emakeel turistid nimed linnarahvas',
    'turistid': 'kodanikud kaubad euroopahinnad lennud laevad omatoit',
    'kaubad': 'turistid euroopahinnad laevad mets piim esimene',
    'euroopahinnad': 'euroopapalk kaubad hinnad toiduhinnad esimene kytus',
    'euroopapalk': 'euroopahinnad vordle esimene palgakodu ametid rahulolu',
    'rahulolu': 'esimene pikkus yksi paevakava uni euroopapalk',
    'esimene': 'euroopapalk rahulolu euroopahinnad pikkus suplus riigiraha',
    'pikkus': 'sinuvanused rahulolu eluiga esimene eestisuurus rahvastik',
    'valimised': 'osalus kohajagamine kohahind ehaal riigikogu vallaraha',
    'ehaal': 'haaletusaeg valismaal valimiskalender eresidendid internet kyber',
    'osalus': 'valimisosalus valimisohtu valimised haaletuskoht rahvaalgatus vallaraha',
    'seadused': 'seadusesona eelnoutee riigikogu rahvaalgatus maksud riigiraha',
    'seadusesona': 'seadused eelnoutee kohanimed koned vabadpaevad emakeel',
    'vabadpaevad': 'seadusesona paevakava paike synnipaev joulud laulupeod',
    'rahvaalgatus': 'riigikogu seadused valimised osalus loomad mets',
    'riigikogu': 'saadik fraktsioonid eelnoutee kohalolek seadused koned',
    'vallaraha': 'vordle kellemaa riigiraha maksud koolid rahvastik',
    'kellemaa': 'majad kodu seenekaart kaitseala mets vallaraha',
    'kyber': 'pettus xtee internet ehaal eresidendid seadused',
    'eresidendid': 'ehaal xtee kodanikud internet ametid turistid',
    'internet': 'kyber xtee ehaal eresidendid elekter kodu',
    'saadik': 'riigikogu vordle fraktsioonid algatajad koosseisud kohalolek',
    'fraktsioonid': 'riigikogu saadik algatajad koosseisud erakonnad erakonnaraha',
    'xtee': 'internet ehaal eresidendid kyber ravimid seadused',
    'lahetused': 'riigikogu istungid kohalolek kodanikud turistid kaubad',
    'kohalolek': 'istungid riigikogu koned lahetused osalus paevakava',
    'istungid': 'kohalolek koned riigikogu eelnoutee oopaev lahetused',
    'koned': 'istungid kysimused riigikogu nimed emakeel ajaleht',
    'eelnoutee': 'algatajad riigikogu seadused seadusesona istungid koosseisud',
    'algatajad': 'eelnoutee riigikogu seadused fraktsioonid rahvaalgatus kysimused',
    'kysimused': 'koned riigikogu istungid algatajad rahvaalgatus eelnoutee',
    'koosseisud': 'riigikogu kandidaadid kohalolek sinuvanused eelnoutee saadik',
    'valimiskalender': 'haaletuskoht kandidaadid valismaal valimisohtu ehaal valimisekraan',
    'haaletuskoht': 'valimiskalender valismaal kandidaadid ehaal osalus kodu',
    'kandidaadid': 'erakonnad kohajagamine kohahind valimiskalender koosseisud riigikogu',
    'kohajagamine': 'kohahind kandidaadid valimised riigikogu fraktsioonid valimisosalus',
    'kohahind': 'kohajagamine kandidaadid valimisosalus valimised osalus rahvastik',
    'haaletusaeg': 'ehaal valimiskalender valimisosalus valimisohtu valismaal valimisekraan',
    'valismaal': 'valimiskalender haaletuskoht ehaal kodanikud eresidendid lahetused',
    'erakonnad': 'minuvalimised vordle erakonnaraha fraktsioonid kandidaadid valimised',
    'vordle': 'rahvastik erakonnad saadik vallaraha kakskohta palgakodu',
    'erakonnaraha': 'erakonnad riigiraha kandidaadid fraktsioonid koosseisud valimised',
    'valimisosalus': 'osalus haaletusaeg valimisohtu ehaal valimised kohalolek',
    'valimisohtu': 'valimisekraan valimisosalus minuvalimised haaletusaeg valimiskalender haaletuskoht',
    'valimisekraan': 'minuvalimised valimisohtu valimiskalender erakonnad kandidaadid haaletuskoht',
    'minuvalimised': 'erakonnad saadik valimisekraan valimiskalender haaletuskoht vordle',
    'suletud': 'keeluaeg matk lokkekohad metsaoo bussmetsa pikkmatk',
    'keeluaeg': 'kaitseala suletud matk linnud loomad metsaoo',
    'metsaoo': 'lokkekohad matk pikkmatk suletud oo tahed',
    'lokkekohad': 'metsaoo matk suplus kulutuli suletud nutimang',
    'pikkmatk': 'metsaoo matk suletud keeluaeg pimedat lokkekohad',
    'bussmetsa': 'matk bussiga pimedat nutimang suletud ratastool',
    'pimedat': 'matk helkur paike bussmetsa pikkmatk tahed',
    'ratastool': 'nutimang matk bussmetsa lokkekohad suplus muuseumid',
    'nutimang': 'matk bussmetsa ratastool pimedat loomad koolid',
    'vaatetornid': 'vaade rajaaares laudtee matk rahvuspargid kuhutana',
    'metsavesi': 'mitutelki metsaoo lokkekohad pikkmatk vesi yksilone',
    'rajaaares': 'matk magirada kuhutana vaatetornid laudtee parand',
    'laudtee': 'ratastool matk kuhutana vaatetornid magirada rajaaares',
    'magirada': 'maapind matk pikkmatk kuhutana rajaaares laudtee',
    'telgitahed': 'tahed oo metsaoo yksilone mitutelki kosmos',
    'yksilone': 'lokkekohad telgitahed metsaoo mitutelki metsavesi rahvuspargid',
    'rahvuspargid': 'kaitseala keeluaeg matk vaatetornid mets yksilone',
    'kuhutana': 'matk suletud pimedat bussmetsa magirada rajaaares',
    'mitutelki': 'metsaoo lokkekohad metsavesi telgitahed yksilone suletud',
    # Ajaloo ja muusika mängud
    'ehitaajatelg': 'ajatelg misaasta valeaeg kesvalitses jarjekord vanapilt',
    'valeaeg': 'ehitaajatelg ajatelg kesvalitses misaasta muistne piltohust',
    'kesvalitses': 'kelleall ehitaajatelg valeaeg ajatelg paevavald misaasta',
    'hitiraadio': 'aastahitid keslaulab muusikaviktoriin lauluvoitja heliplaadid misaasta',
    'keslaulab': 'hitiraadio aastahitid bandkokku muusikaviktoriin laulud lauluvoitja',
    'bandkokku': 'muusikud bandiahel muusikaviktoriin keslaulab pillid hitiraadio',
    'lauluvoitja': 'eestilaul eurovisioon muusikaviktoriin hitiraadio keslaulab bandkokku',
    'muusikaviktoriin': 'hitiraadio lauluvoitja bandkokku keslaulab muusikud muusikastiilid',
    'kakskohta': 'vordle paevavald jarjekord tosi rahvastik palgakodu',
    'paevavald': 'kaardile piltohust tosi vordle kula kakskohta',
    'kaardile': 'paevavald piltohust kohanimed misaasta tosi tanavad',
    'tosi': 'sada jarjekord mismaksis paevavald kakskohta miskuus',
    'joonistaise': 'misaasta mismaksis sada miskuus rahvastik toiduhinnad',
    'sada': 'tosi jarjekord joonistaise mismaksis rahvastik usk',
    'mismaksis': 'toiduhinnad misaasta joonistaise jarjekord hinnad tosi',
    'miskuus': 'misaasta synnikuu joonistaise sada tosi jarjekord',
    'misaasta': 'miskuus piltohust ajaleht mismaksis ehitaajatelg joonistaise',
    'piltohust': 'fotod kaardile paevavald misaasta vanapilt tanavad',
    'jarjekord': 'tosi sada mismaksis kaardile vordle ehitaajatelg',
}.items()}
LEHED = [(k, n, IKOONID[k]) for k, n in LEHED]
KORD = {k: (k, n, p) for k, n, p in LEHED}
for k in KORD:
    L = SEOTUD.get(k, [])
    assert len(L) == len(set(L)) == 6 and k not in L and set(L) <= set(KORD), f'SEOTUD: {k} vajab kuut teist lehte'
    assert sum(k in v for v in SEOTUD.values()) >= 2, f'SEOTUD: lehele {k} viitab liiga vähe lehti'
svg = lambda p: f'<svg viewBox="0 0 24 24" aria-hidden="true">{p}</svg>'
KOIK = f'<a href="../" class="koik"><i>{svg(MUUD_IKOONID["koik"])}</i>Kõik lehed</a>'

# Esilehe kastid ja „Täna sinu kodus“: iga lingi ikoon sama lehe järgi; jaluse kolm ikooni järjekorras
tee = os.path.join(SIIN, 'index.html')
s = vana = open(tee, encoding='utf-8').read()
for k in KORD:
    s, n = re.subn(rf'(<a href="{k}/" class="{k}[ "](?:(?!</a>).)*?<i>)<svg.*?</svg>(</i>)', lambda m: m[1] + svg(KORD[k][2]) + m[2], s, flags=re.S)
    assert n, f'esilehel puudub kast: {k}'
s = re.sub(r'<i data-m="(\w+)">.*?</i>', lambda m: f'<i data-m="{m[1]}">{svg((IKOONID | MUUD_IKOONID)[m[1]])}</i>', s, flags=re.S)  # teemade märgid
jalus = iter(svg(MUUD_IKOONID[k]) for k in ('varske', 'lukk', 'allikad'))
s = re.sub(r'<div class="teada">.*?</section>|<div class="teada">.*?<div class="mets">', lambda m: re.sub(r'<i><svg.*?</svg></i>', lambda _: f'<i>{next(jalus)}</i>', m[0], flags=re.S), s, flags=re.S)
if s != vana:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud esilehe ikoonid')

# Pikad sõnad võivad kitsas telefonis poolituda; inglise vaste on sõnastikus sama kujuga
POOLITUS = {n: n.replace(a, a + '&shy;') for n, a in (('Nakkushaigused', 'Nakkus'), ('Sünnitushaiglad', 'Sünnitus'), ('Puugihaigused', 'Puugi'), ('Operatsioonid', 'Operat'), ('Kooliõpilaste uni', 'Kooli'), ('Vabadussõda', 'Vabadus'), ('Liiklusõnnetused', 'Liiklus'), ('Vaktsineerimine', 'Vaktsi'), ('Maksumaksjad', 'Maksu'))}
KEEL = '<a class="keel" data-keel href="en.html" hreflang="en" lang="en" title="In English">EN</a>'
# Otsinguriba algus: nool ja teema märk on üks suur nupp, mis viib tagasi selle teema juurde, kus leht esilehel on
TAGASI = {}
for t, varv, mark, nimi, sisu in re.findall(r'<section class="ryhm teema" id="(\w+)"[^>]*style="--v:(#\w+)".*?<i data-m="\w+">(.*?)</i><h2[^>]*>([^<]*)</h2>(.*?)</section>', s, re.S):
    for k in re.findall(r'<a href="(\w+)/"', sisu):
        TAGASI[k] = f'<a class="teemale" href="../#{t}" style="--v:{varv}" aria-label="Tagasi teema juurde: {nimi}" title="Tagasi teema juurde: {nimi}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><i>{mark}</i></a>'
assert set(TAGASI) == set(KORD), f'lehel puudub teema: {set(KORD) ^ set(TAGASI)}'
KODUMARK = '<a href="/" class="kodumark"><img src="/favicon.svg" alt="" width="26" height="26"><b>rebane<i>.tech</i></b></a>'  # rebane iga lehe lõpus viib avalehele
for k, nimi, _ in LEHED:
    tee = os.path.join(SIIN, k, 'index.html')
    if not os.path.exists(tee):
        print('puudub', k)
        continue
    s = vana = open(tee, encoding='utf-8').read()
    teised = ''.join(f'<a href="../{a}/" class="{a}"><i>{svg(p)}</i>{POOLITUS.get(n, n)}</a>' for a, n, p in (KORD[x] for x in SEOTUD[k])) + KOIK
    s = re.sub(r'(<nav class="teised"[^>]*><h2>[^<]*</h2><div>).*?(</div>)', lambda m: m[1] + teised + m[2], s, flags=re.S)
    if 'class="kodumark"' not in s:
        s, n = re.subn(r'(<nav class="teised"[^>]*>.*?</div>)(</nav>)', lambda m: m[1] + KODUMARK + m[2], s, flags=re.S)
        assert n == 1, f'rebane puudub: {k}'
    s, n = re.subn(r'(<div class="otsi klaas[^>]*>)<a .*?</a>', lambda m: m[1] + TAGASI[k], s, count=1, flags=re.S)
    assert n, f'otsinguriba puudub: {k}'
    s = re.sub(r'<a class="reb" href="/".*?</a>', '', s, flags=re.S)
    s = re.sub(r'(<div id="lehepea" class="lehepea">)(<a class="keel".*?</a>)?', lambda m: m[1] + KEEL, s)
    # Uuenemise märk (yhis/uueneb.js): paneeliga lehtedel sanga järel, teistel pealkirja kohal
    s = re.sub(r'<button type="button" id="uueneb".*?</button>|<p id="otseseis".*?</p>', '', s, flags=re.S)
    if k in uuenemine.UUENEB:
        s, n = re.subn(r'(<button id="kang"[^>]*></button>|<div class="peakiri"><a class="keel".*?</a>)', lambda m: m[1] + uuenemine.mark(k), s, count=1, flags=re.S)
        assert n, f'uuenemise märk ei mahu: {k}'
    if s != vana:
        open(tee, 'w', encoding='utf-8').write(s)
        print('uuendatud', k)

# Nupud „Sama koht teistel kaartidel" (funktsioon siia): iga nupp saab märgi siit, muidu jääks mõni nupp märgita
tee = os.path.join(SIIN, 'yhis/kaart.js')
s = vana = open(tee, encoding='utf-8').read()
nupud = re.findall(r"(\w+): '", re.search(r'^const SIIA = \{(.*)\};$', s, re.M)[1])
assert set(nupud) <= set(KORD), f'SIIA: märk puudub: {set(nupud) - set(KORD)}'
s = re.sub(r'^const SIIA_MARK = .*$', lambda m: 'const SIIA_MARK = { ' + ', '.join(f"{k}: '{KORD[k][2]}'" for k in nupud) + ' };', s, flags=re.M)
if s != vana:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud kaart.js märgid', len(nupud))

# Kodu ümbruse teemad: samad kahetoonilised ikoonid mis esilehel
tee = os.path.join(SIIN, 'kodu/leht.js')
s = vana = open(tee, encoding='utf-8').read()
JAOD = {'ulevaade': 'koik', 'maja': 'majad', 'transport': 'bussiga', 'poed': 'pood', 'lapsed': 'laps', 'teenused': 'teenused', 'vaba': 'sport', 'turva': 'lukk', 'tulevik': 'tulevik'}
s = re.sub(r'^const JAOMARK = .*$', lambda m: 'const JAOMARK = { ' + ', '.join(f"{k}: '{(IKOONID | MUUD_IKOONID)[v]}'" for k, v in JAOD.items()) + ' };', s, flags=re.M)
if s != vana:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud kodu teemade märgid')

# sitemap.xml: iga lehe viimase muutmise päev. Andmefailid ei loe, muidu muutuks kuupäev iga päev ka siis, kui leht on sama
import datetime, subprocess
JUUR = os.path.join(SIIN, '..')
git = lambda *a: subprocess.run(['git', '-C', JUUR, *a], capture_output=True, text=True).stdout.strip()


def muudetud(tee):
    kaust, en = os.path.split(tee)
    F = [os.path.join(kaust, f) for f in (['en.html'] if en == 'en.html' else ['index.html'])] + ([os.path.join(kaust, 'leht.js')] if os.path.exists(os.path.join(JUUR, kaust, 'leht.js')) else [])
    return datetime.date.today().isoformat() if git('status', '--porcelain', '--', *F) else git('log', '-1', '--format=%cs', '--', *F)


kaart = os.path.join(JUUR, 'sitemap.xml')
s = vana = open(kaart, encoding='utf-8').read()
s = re.sub(r' *<url><loc>https://rebane\.tech/([^<]*)</loc>.*?</url>\n', lambda m: m[0] if os.path.exists(os.path.join(JUUR, m[1], '' if m[1].endswith('.html') else 'index.html').rstrip('/')) else '', s)      # kustutatud lehed välja
uued = [f'eestiavaandmed/{k}/{e}' for k in sorted(os.listdir(os.path.join(JUUR, 'eestiavaandmed'))) for e in ('', 'en.html') if os.path.exists(os.path.join(JUUR, 'eestiavaandmed', k, e or 'index.html')) and f'/eestiavaandmed/{k}/{e}</loc>' not in s]
s = s.replace('</urlset>', ''.join(f'  <url><loc>https://rebane.tech/{u}</loc></url>\n' for u in uued) + '</urlset>')      # uued lehed sisse
s = re.sub(r'<loc>https://rebane\.tech/([^<]*)</loc>(?:<lastmod>[^<]*</lastmod>)?', lambda m: m[0].split('</loc>')[0] + '</loc>' + (lambda k: f'<lastmod>{k}</lastmod>' if k else '')(muudetud(m[1])), s)
if s != vana:
    open(kaart, 'w', encoding='utf-8').write(s)
    print('uuendatud sitemap.xml')

# llms.txt: lehe lühike ülevaade tehisaru teenustele, pealkirjad ja kirjeldused tulevad lehtedelt endilt
import html


def ulevaade(tee):
    t = open(os.path.join(JUUR, tee, 'index.html'), encoding='utf-8').read()
    nimi, kirjeldus = (html.unescape(re.search(m, t)[1]).strip() for m in (r'<title>([^<]*)</title>', r'<meta name="description" content="([^"]*)"'))
    return f"- [{nimi.split(' | ')[0]}](https://rebane.tech/{tee}): {kirjeldus}"


muud = [t for t in re.findall(r'<loc>https://rebane\.tech/([^<]*)</loc>', open(kaart, encoding='utf-8').read()) if t and not t.endswith('en.html') and not t.startswith('eestiavaandmed/') and 'noindex' not in open(os.path.join(JUUR, t, 'index.html'), encoding='utf-8').read()]
s = f"""# rebane.tech

> Eesti avaandmed kaartidena ja lihtsas keeles: kirjuta aadress ja näed, mis selle ümber on. Lisaks mäng Taevaraud ja teised väikesed projektid. Lehe teeb August Rebane.

Kõik lehed on tasuta ja kontota. Andmed tulevad riigi ja teiste asutuste avaandmetest; allikas ja kuupäev on kirjas igal lehel. Sama leht inglise keeles on aadressil, mille lõpus on en.html.

## Eesti avaandmed

""" + '\n'.join([ulevaade('eestiavaandmed/'), *(ulevaade(f'eestiavaandmed/{k}/') for k, _, _ in LEHED)]) + '\n\n## Muu\n\n' + '\n'.join(ulevaade(t) for t in muud) + '\n'
tee = os.path.join(JUUR, 'llms.txt')
if not os.path.exists(tee) or open(tee, encoding='utf-8').read() != s:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud llms.txt')

# Halduse SEO graafikud: iga lehe märk samast nimekirjast
MUUD = {'avaleht': '<path d="M4 4l5 4h6l5-4v9l-8 8-8-8z"/>', 'avaandmed': MUUD_IKOONID['koik'], 'taevaraud': '<path d="M12 2l2.600 6.600L21 9l-5 4.500L17.500 21 12 17l-5.500 4L8 13.500 3 9l6.400-.400z"/>', 'muu': '<path fill-rule="evenodd" d="M6 3h9l4 4v14H6zM9 11h7v2H9zm0 4h7v2H9z"/>'}
tee = os.path.join(SIIN, '../haldus/margid.js')
s = "'use strict';\n/* Lehtede märgid halduse SEO graafikutele. Kirjutab tooriistad/avaandmed/menyy.py */\nconst MARGID = { " + ', '.join(f"{k}: '{p}'" for k, p in [*((k, p) for k, _, p in LEHED), *MUUD.items()]) + ' };\n'
if not os.path.exists(tee) or open(tee, encoding='utf-8').read() != s:
    open(tee, 'w', encoding='utf-8').write(s)
    print('uuendatud haldus/margid.js')
