// Avaandmete lehtede jagamispildid (1200 × 630): eesti jagamine.jpg ja inglise jagamine.en.jpg.
// Ülal on lehe päris kaart, all kumab sama kaart lehe värvi alt läbi. Kaardita lehtedel on Eesti kaardi peal lehe joonis (pilt.svg).
// Tekst on keskel 560 px laiuses veerus: Facebook lõikab kommentaaris pildist keskmise ruudu (x 285–915) ja pealkiri peab ka seal terve olema.
// Pealkiri tuleb avaandmete loendi plaadilt, alapealkiri on siin.
// Lisand --kastid teeb samast kaardist ka avaandmete esilehe kastide pildid (pilt.webp, ilma tekstita: värvi ja teksti paneb peale stiil.css).
// Kasutus: node tooriistad/avaandmed/jagamispildid.cjs [--uued] [--kastid] [leht …]   (vajab playwrighti ja võrku)
// Pildistatud kaardid jäävad ajutisse kausta alles, --uued pildistab need uuesti. Kaardid võtavad umbes kaks minutit, pildid mõne sekundi.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const R = path.join(__dirname, '../../'), A = R + 'eestiavaandmed/', KAUST = path.join(os.tmpdir(), 'rebane-jagamispildid-2'), loe = f => fs.readFileSync(f, 'utf8'), css = loe(A + 'yhis/stiil.css');
const LIIK = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
// Alapealkirjades ei ole arve, mis iga päev muutuvad: pilt jääb vanaks
const L = {
  kodu: ['Hinnad, transport, poed ja turvalisus', 'Prices, transport, shops and safety'],
  vanad: ['Vanad kaardid aastast 1900 tänaseni', 'Maps from 1900 to today'],
  tulevik: ['Uued majad, planeeringud ja suured ehitused', 'New houses, plans and big projects'],
  majad: ['Vaata, kuidas su kant maja maja haaval kasvas', 'See how your area grew house by house'],
  paike: ['Majade ja puude varjud igal päeval', 'Shadows of buildings and trees on any day'],
  fotod: ['Aerofotod aastast 1939 tänaseni', 'Aerial photos from 1939 to today'],
  maasees: ['Kaeva läbi miljonite aastate vanuste kihtide', 'Dig through layers millions of years old'],
  maapind: ['Kraatrid, linnused ja kaevikud ilma metsata', 'Craters, hillforts and trenches without the forest'],
  vaade: ['Vaade torni otsast, mäelt või oma katuselt', 'The view from a tower, a hill or your own roof'],
  koolitee: ['Lühim tee ja tee, kus on vähem õnnetusi', 'The shortest way and a way with fewer accidents'],
  loomad: ['Loomad ja linnud sinu kodu lähedal', 'Animals and birds near your home'],
  vesi: ['Eesti veevärkide proovid lihtsas keeles', 'Tap water tests in plain language'],
  kula: ['Iga küla, aleviku ja linna lugu', 'Names, songs and sacred places'],
  vanapilt: ['Vana foto ja sama koht nüüd', 'An old photo and the same place now'],
  muistne: ['Linnused, kivikalmed ja kiviaja külad', 'Hillforts, stone graves and Stone Age villages'],
  moisad: ['Mõisad ja nende saksakeelsed nimed', 'Manors and their old German names'],
  ajaleht: ['Vali päev ja ava tolle aja leht', 'Pick a day and open an old newspaper'],
  nimed: ['Kus nad elavad ja kui vanad nad on', 'Where they live and how old they are'],
  raudteed: ['Sõida rongiga vanal kaardil', 'Ride a train on a 1930s map'],
  vabadussoda: ['Vabadussõja paigad 1918–1920', 'War of Independence sites 1918–1920'],
  muusikud: ['Üle 2000 bändi ja nende muusikud ühes võrgus', 'Over 2,000 bands and their musicians'],
  laulud: ['Viisi ja sõnade autorid ning esitajad', 'Composers, lyricists and performers'],
  laulukirjutajad: ['Kõige rohkem salvestatud autorid noodilehel', 'The most recorded songwriters as notes'],
  heliplaadid: ['Šellakplaadist internetini', 'From shellac discs to the internet'],
  aastahitid: ['Raadio 2 kuulajate lemmikud alates 1994. aastast', 'Raadio 2 listeners’ favourites since 1994'],
  eestilaul: ['Kõik finaalid, žürii ja rahva hääled', 'Every final, jury and public votes'],
  bandiahel: ['Leia tee ühe muusiku juurest teiseni', 'Find the way from one musician to another'],
  muusikakant: ['Muusikute ja lauljate sünnikohad kaardil', 'Where musicians and singers were born'],
  muusikastiilid: ['Koorilaulust hiphopini', 'From choral singing to hip-hop'],
  pillid: ['Kitarrist kandleni', 'From guitar to kannel'],
  laulukeel: ['Koor sajast lauljast näitab, mis keeles lauldakse', 'Shown by a choir of a hundred singers'],
  sojadkodus: ['800 aastat ühes loos', '800 years in one story'],
  kelleall: ['Üle 800 aasta ühel kaardil', 'Over 800 years on one map'],
  vabadusvoitlus: ['Ümerast Muhu linnuseni 1208–1227', 'From Ümera to Muhu, 1208–1227'],
  jyrioo: ['Harjumaast Saaremaani 1343–1345', 'From Harjumaa to Saaremaa, 1343–1345'],
  liivisoda: ['Moskva, Rootsi, Poola ja Taani', 'Moscow, Sweden, Poland and Denmark'],
  pohjasoda: ['Põhjasõda ja suur katk 1700–1721', 'The great war and the plague, 1700–1721'],
  rinne1918: ['Päevast päeva liikuval kaardil', 'Day by day on a moving map'],
  rinne1941: ['Lõunapiirilt Hiiumaale nelja kuuga', 'From the southern border to Hiiumaa'],
  rinne1944: ['Narvast Sõrveni liikuval kaardil', 'From Narva to Sõrve on a moving map'],
  metsavennad: ['Punkrid ja lahingud Eesti metsades', 'Bunkers and battles in Estonia’s forests'],
  martsirongid: ['19 rongi tunnist tundi', '19 trains hour by hour'],
  ajatelg: ['Kaks miljardit aastat ühel teljel', 'Two billion years on one timeline'],
  laulevrevolutsioon: ['Hirvepargist 20. augustini', 'From Hirvepark to 20 August'],
  baltikett: ['675 kilomeetrit käsikäes', '675 kilometres hand in hand'],
  lahingud: ['Üle saja lahingu ja piiramise', 'Over a hundred battles and sieges'],
  sojajaljed: ['Linnused, kaevikud, punkrid ja patareid', 'Castles, trenches, bunkers and batteries'],
  vrakid: ['Allveelaevad, sõjalaevad ja purjekad', 'Submarines, warships and sailing ships'],
  tuletornid: ['Millal see valmis ja kui kõrge see on', 'When it was built and how tall it is'],
  varinad: ['Maavärinad ja meteoriidikraatrid', 'Earthquakes and meteorite craters'],
  virmalised: ['Vastus sinu kodukoha kohta', 'The answer for your own place'],
  kosmos: ['Satelliidipilt igast päevast alates aastast 2000', 'A satellite picture of every day since 2000'],
  oo: ['Leia lähim koht, kus näeb Linnuteed', 'Find the nearest place to see the Milky Way'],
  aike: ['Vaata, kuidas äike üle Eesti liikus', 'See how a storm moved across Estonia'],
  synnipaev: ['Sama kuupäev igal aastal alates 1991', 'The same day, every year since 1991'],
  meri: ['Mõõdetud vesi, tormid ja kaart su koduni', 'Measured water, storms and a map'],
  matk: ['Matkarajad, laudteed, onnid ja lõkkekohad', 'Trails, boardwalks, cabins and campfire sites'],
  laevad: ['Laevad Eesti ümber praegu', 'Ships around Estonia right now'],
  linnud: ['Kaart näitab, millal kes Eestisse jõuab', 'The map shows when each bird reaches Estonia'],
  suplus: ['Supluskohad ja viimased veeproovid', 'Swimming spots and the latest water tests'],
  saared: ['Suured, nimetud ja kadunud saared', 'Large, unnamed and lost islands'],
  parand: ['Vanad talud, ohvrikivid ja metsavendade punkrid', 'Farms, sacred stones and bunkers'],
  rahvastik: ['Palk, töötus, haridus ja korteri hind Eesti valdades', 'Pay, unemployment, education and flat prices'],
  palgakodu: ['Sinu vald ja Tallinn samas mõõtkavas', 'Your municipality and Tallinn at the same scale'],
  elekter: ['Elektri börsihind täna ja homme', 'The market price today and tomorrow'],
  laadimine: ['Elektriauto laadijad ja hinnad kogu Eestis', 'Chargers and prices across Estonia'],
  eksam: ['Sõidueksamid büroode ja autokoolide kaupa', 'Driving tests by office and school'],
  hanked: ['Avatud riigihanked väikeettevõttele', 'Open public tenders in Estonia'],
  vihmapiisk: ['Tee ojadest ja jõgedest mereni', 'The way along streams and rivers to the sea'],
  bussiga: ['Kuhu jõuad poole tunni, tunni või kahe tunniga', 'Where you get in half an hour, one hour or two'],
  joulud: ['Lumi 24. detsembril alates aastast 1991', 'Snow on 24 December since 1991'],
  kohanimed: ['Kõik Eesti külad ja nende nimede lõpud', 'Estonian villages by the ending of their name'],
  oopaev: ['Bussid, rongid ja laevad ühel tööpäeval', 'Buses, trains and ferries on one working day'],
  emo: ['Haiglad ja kaugus sinu kodust', 'Hospitals and how far they are from your home'],
  veri: ['Verekeskuse varu veregruppide kaupa', 'The blood centre’s stock by blood group'],
  gripp: ['Vaktsineeritud igas maakonnas ja vanuses', 'Vaccinated people by county and age'],
  soeluuring: ['Vali sünniaasta ja vaata järele', 'Pick your year of birth and check'],
  eluiga: ['Vali oma vanus ja vaata keskmist', 'Pick your age and see the average'],
  synnitus: ['Sünnitushaiglad alates aastast 1992', 'Maternity hospitals since 1992'],
  synnikaal: ['Vastsündinute kaal alates aastast 1992', 'Birth weight in Estonia since 1992'],
  vigastused: ['Kukkumised, põletused ja teised õnnetused', 'Falls, burns and other accidents'],
  ravimid: ['Iga purk on üks ravimite rühm', 'Each jar is one group of medicines'],
  apteegid: ['Kirjuta aadress ja näed lähimaid apteeke', 'Type an address to see the nearest pharmacies'], ohk: ['Osakesed õhus praegu, kaheksas kohas', 'Particles in the air right now in eight places'],
  tolm: ['Lepp, kask, kõrrelised ja puju päeva kaupa', 'Alder, birch, grasses and mugwort day by day'], helkur: ['Sada inimest pimedal teel, 1990 kuni tänaseni', 'A hundred people on a dark road, from 1990 to today'],
  suits: ['Mehed ja naised alates 1990. aastast', 'Men and women since 1990'], uni: ['11-, 13- ja 15-aastased koolipäeval', 'Pupils aged 11, 13 and 15 on school days'],
  opid: ['Vaata keha pealt, mida kõige rohkem opereeritakse', 'See on the body what is operated on the most'], arstid: ['Arstid, õed, ämmaemandad ja hooldajad', 'Doctors, nurses, midwives and carers'],
  nakkus: ['Haigestunud Eestis igal aastal alates 2000', 'Cases in Estonia every year since 2000'], emad: ['Emade vanus 1992. aastast tänaseni', 'The age of mothers from 1992 to today'],
  puugid: ['Borrelioos ja entsefaliit maakondades', 'Lyme disease and encephalitis by county'],
  vaktsiin: ['Haiged Eestis enne vaktsiini ja nüüd', 'Cases in Estonia before the vaccine and now'],
  imikud: ['Tuhat last igal aastal alates 1924', 'A thousand children, every year since 1924'],
  lastevahk: ['Sada last viis aastat hiljem', 'A hundred children, five years later'],
  lahjendus: ['Kolmkümmend klaasi, kümme grammi suhkrut', 'Thirty glasses, ten grams of sugar'],
  autism: ['Kolm suurt uuringut seost ei leidnud', 'Three large studies found no link'],
  rahakott: ['Kuhu läks sajast eurost iga euro, alates 1995', 'Where each euro out of a hundred went, since 1995'],
  kohv: ['Ühe inimese nädala tassid laual', 'One person’s cups for a week on the table'],
  puuviljad: ['Banaanid, arbuusid ja õunad ühe inimese kohta', 'Bananas, watermelons and apples per person'],
  hooajakaup: ['Mida mis kuul Eestisse tuuakse', 'What arrives in Estonia in each month'],
  vahuvein: ['Sada klaasi: iga klaas on üks protsent', 'A hundred glasses, each one is one per cent'],
  netiost: ['Sada kappi: mida ostis netist 100 inimest', 'A hundred lockers: what 100 people bought online'],
  riided: ['Ühe inimese aasta uued riided pesunööril', 'One person’s new clothes for a year on a line'],
  kodumasinad: ['Pesumasinad, külmikud ja kohvimasinad aastate kaupa', 'Washing machines, fridges and coffee machines by year'],
  kodusuurus: ['Ühe inimese osa kodust igas linnas ja vallas', 'One person’s share of a home in every municipality'],
  tehased: ['Õlu, leib, sokid ja aknad: kaksteist liini', 'Beer, bread, socks and windows: twelve lines'],
  toiduhinnad: ['Leiva, piima ja liha hinnad alates 1996', 'Prices of bread, milk and meat since 1996'],
  hinnad: ['Hinnad Eestis alates 1998. aastast', 'Prices in Estonia since 1998'],
  riigiraha: ['Kümme purki, sada münti', 'Ten jars, a hundred coins'],
  ametid: ['Üks münt on üks euro tunnis', 'One coin is one euro an hour'],
  kodulaen: ['Kuumakse eri aegade intressiga', 'Monthly payment at past interest rates'],
  kytus: ['50 liitrit bensiini või diislikütust', '50 litres of petrol or diesel'],
  maksud: ['Eesti ettevõtted planeetidena', 'Estonian companies as planets'],
  onnetused: ['Vaata, mis on juhtunud sinu kodu lähedal', 'See what has happened near your home'],
  autod: ['Vaata saja auto pilti iga aasta kohta', 'A hundred cars for every year'],
  maanteed: ['Vaata, mis kell liigub kõige rohkem autosid', 'See when most cars are on the move'],
  kiirus: ['Sada autot ja nende kiirus igal kellaajal', 'A hundred cars and their speed at every hour'],
  lennud: ['Vaata kaardil iga kuu lennureisijaid', 'See each month’s passengers on the map'],
  tahed: ['Tähtkujud, planeedid ja Kuu Eesti taevas', 'Constellations, planets and the Moon'],
  triibud: ['Iga triip on üks aasta, alates 1828', 'Each stripe is one year, since 1828'],
  ookylm: ['Millal on kevade viimane öökülm?', 'When is the last frost of spring?'],
  tuul: ['Eesti tuuled kuu ja koha kaupa', 'Winds in Estonia by month and place'],
  jarved: ['Eesti sügavaimad ja tuntuimad järved', 'The deepest and best-known lakes'],
  mets: ['Sada puud ja sada protsenti metsast', 'A hundred trees for the whole forest'],
  pollud: ['Vili, raps, hein ja kartul kuni 10 km kaugusel', 'Cereals, rapeseed, hay and potatoes within 10 km'],
  seened: ['Mis kuul on seeni leitud?', 'When are mushrooms found in Estonia?'],
  marjad: ['Kus kasvab mustikas, pohl ja jõhvikas?', 'Where do forest berries grow?'],
  kala: ['Räim, kilu, ahven, koha ja teised', 'Herring, sprat, perch, pikeperch and others'],
  piim: ['Iga pudel on üks liiter päevas', 'Each bottle is one litre a day'],
  omatoit: ['Kaksteist taldrikut, oma ja toodud toit', 'Twelve plates of home-grown food'],
  muna: ['Kirjuta kood ja vaata, kuidas kana elas', 'Type the code, see how the hen lived'],
  mesilased: ['Kärjekaart sinu kodu ümber', 'A honeycomb map around your home'],
  talud: ['Eesti põllud õhust, suured ja väikesed', 'Estonian fields from the air'],
  kari: ['Iga lehm kaardil on tuhat looma', 'Every cow on the map is a thousand'],
  murded: ['Sipelgas, kartul ja lepatriinu eri kihelkondades', 'Old local words, parish by parish'],
  eurovisioon: ['Kes annab meile punkte ja kellele anname meie?', 'Who gives us points, and who gets ours?'],
  trenn: ['Jõusaal, jalgpall, ujumine ja teised alad', 'Gym, football, swimming and more'],
  keeled: ['Inglise, vene, saksa ja teised võõrkeeled', 'English, Russian, German and more'],
  riigieksam: ['Mitu õpilast sajast sai vähem punkte?', 'How many students in 100 scored lower?'],
  koolid: ['Koolide arv aastate kaupa ja koolid kaardil', 'Schools by year and on the map'],
  laulupeod: ['Mitu inimest laulukaare all laulis?', 'How many people sang under the arch?'],
  teater: ['Vabad kohad kaardil, linnade ja päevade kaupa', 'Free seats on the map, by town and day'],
  kino: ['Edetabel 1990. aastatest saadik', 'The chart since the 1990s'],
  muuseumid: ['Külastused elaniku kohta, maakonniti', 'Visits per resident, county by county'],
  raamatukogud: ['Laenutused elaniku kohta, kõik vallad ja linnad', 'Loans per resident in every municipality'],
  sinuvanused: ['Vali oma sünniaasta ja vaata', 'Choose your birth year and see'],
  pulmad: ['Pruutide ja peigmeeste vanus aastast 1970', 'The age of brides and grooms since 1970'],
  yksi: ['Üks, kaks või rohkem inimest kodus', 'One, two or more people at home'],
  kolimine: ['Kolimised maakondade vahel', 'Moves between counties'],
  kylarahvas: ['Külad ja linnad kaardil', 'Villages and towns on the map'],
  emakeel: ['Emakeeled omavalitsuste kaupa', 'First languages by municipality'],
  usk: ['Rahvaloenduse vastused', 'Answers from the census'],
  synnikuu: ['Sünnid kuude kaupa aastast 1927', 'Births by month since 1927'],
  linnarahvas: ['Linnad läbi rahvaloenduste', 'Towns through the censuses'],
  paevakava: ['Uni, töö, kodu ja vaba aeg', 'Sleep, work, home and free time'],
  varjumiskoht: ['Lähim avalik varjumiskoht sinu kodule', 'The public shelter nearest to your home'],
  kodutuli: ['Tulekahjude põhjused maja läbilõikes', 'Causes of fires in a cutaway house'],
  kulutuli: ['Tulekahjud kuude ja omavalitsuste kaupa', 'Fires by month and municipality'],
  valjakutsed: ['Politsei väljakutsed päevade kaupa', 'Police callouts by day'],
  vargus: ['Vargused omavalitsuste kaupa', 'Thefts by municipality'],
  uppumine: ['Uppumised kuude kaupa ja kuidas aidata', 'Drownings by month and how to help'],
  vabatahtlikud: ['Omavalitsuste kaupa kaardil', 'On the map, by municipality'],
  koduvaru: ['Vali, mitu inimest teil kodus on', 'Choose how many people live in your home'],
  pettus: ['Kelmide nipid ja mida ise teha saad', 'Scammers’ tricks and what you can do'],
  torm: ['Mida teeb tuul puu ja majaga', 'What wind does to a tree and a house'],
  vool: ['Puit, tuul, päike ja põlevkivi alates 1999', 'Wood, wind, sun and oil shale since 1999'],
  paikesepaneel: ['Kalluta ja keera katust', 'Tilt and turn the roof'],
  tuulikud: ['Suured tuulikud kaardil', 'Large wind turbines on the map'],
  polevkivi: ['Vanad kaevandused Virumaa all', 'Old mines beneath Virumaa'],
  prygi: ['Prügikotid inimese kohta aastas', 'Bags of rubbish per person per year'],
  veekulu: ['Liitrit inimese kohta päevas', 'Litres per person per day'],
  ohusaaste: ['Kust tuleb peentolm ja süsihappegaas', 'Where fine dust and carbon dioxide come from'],
  toasoe: ['Küte, soe vesi, söök ja seadmed', 'Heating, hot water, cooking and appliances'],
  kaitseala: ['Rahvuspargid ja kaitsealad kaardil', 'National parks and nature reserves'],
  ulepiiri: ['Soome ja Läti kuude kaupa', 'Finland and Latvia month by month'],
  eestisuurus: ['Aseta Eesti teise riigi peale', 'Place Estonia over another country'],
  otse: ['Vali linn ja mine otse edasi', 'Choose a town and go straight ahead'],
  kodanikud: ['Riigid maailmakaardil', 'Countries on the world map'],
  turistid: ['Külalised riikide ja kuude kaupa', 'Visitors by country and month'],
  kaubad: ['Laevatäis kaupa ja selle ostjad', 'A shipload of goods and its buyers'],
  euroopahinnad: ['Eesti hinnad Euroopa Liidu keskmise kõrval', 'Estonian prices next to the EU average'],
  euroopapalk: ['Palk ja hinnad Euroopa kaardil', 'Pay and prices on a map of Europe'],
  rahulolu: ['Anna hinne ja võrdle Euroopaga', 'Give a score and compare with Europe'],
  esimene: ['Eesti koht Euroopa Liidu riikide seas', 'Estonia’s place among the EU countries'],
  pikkus: ['Vali oma sünniaasta ja võrdle', 'Choose your birth year and compare'],
  valimised: ['Riigikogu ja Euroopa Parlamendi valimised', 'Riigikogu and European Parliament elections'],
  ehaal: ['E-hääled aastast 2005', 'Online votes since 2005'],
  osalus: ['Valimas käinud omavalitsuste kaupa', 'Turnout by municipality'],
  seadused: ['Kõik kehtivad seadused ühes riiulis', 'All the laws in force on one shelf'],
  rahvaalgatus: ['Rahvaalgatused läbi aastate', 'Citizens’ initiatives over the years'],
  riigikogu: ['Riigikogu avalikud lõpphääletused', 'Public final votes in the parliament'],
  vallaraha: ['Koolid, lasteaiad, teed ja kõik muu', 'Schools, nurseries, roads and everything else'],
  seadusesona: ['Arva sõnu ära või otsi neid sõnastikust', 'Guess the words or look them up'],
  vabadpaevad: ['Riigipühad, puhkus ja lipupäevad', 'Public holidays, leave and flag days'],
  kellemaa: ['Riigi, valla või eramaa, iga maatükk kaardil', 'State, municipal or private: every plot on the map'],
  kyber: ['Juhtumid, mis midagi häirisid', 'Incidents that disrupted something'],
  eresidendid: ['Päritoluriigid maailmakaardil', 'Home countries on the world map'],
  internet: ['Mõõdetud kiirus kaardil', 'Measured speeds on the map'],
  seenekaart: ['Kust leida kukeseeni, puravikke ja riisikaid', 'Where to find chanterelles, boletes and milkcaps'],
  samallaiusel: ['Pöörlev maakera põhjast lõunasse', 'A turning globe from north to south'],
  linnuteed: ['Üheksa linnu päris teekond Aafrikasse', 'The real journeys of nine birds to Africa'],
  rohelus: ['Keskmine aasta satelliidi pilgu läbi', 'An average year seen by satellite'],
  merepohi: ['Lase Läänemerest vesi välja', 'Let the water out of the Baltic Sea'],
  merejaa: ['22 talve satelliidi järgi', '22 winters seen by satellite'],
  joelooked: ['Vanad jõelooked laserkaardil', 'Old river bends on a laser map'],
  aastaidtagasi: ['Ilm, hinnad, hitid ja sündmused ühel aastal', 'Weather, prices, hits and events of one year'],
  tallinnatransport: ['Hobutrammist akutrollini, 1888 kuni täna', 'From horse trams to battery trolleybuses, since 1888'],
  nimistud: ['Kus on vabu kohti ja kus on täis', 'Where there are free places and where it is full'],
  hinnakiri: ['Vastuvõtt, uuring ja lõikus 1997–2027', 'Appointments, tests and surgery, 1997–2027'],
  linnakasv: ['25 linna maja haaval, 1850–2026', '25 towns, building by building, 1850–2026'],
  rahvamaed: ['Mida kõrgem mägi, seda rohkem inimesi', 'The higher the mountain, the more people'],
  veeaares: ['Meri, järved ja jõed ühel kaardil', 'The sea, lakes and rivers on one map'],
  poekett: ['Coop, Maxima, Rimi, Selver, Grossi ja Lidl', 'Coop, Maxima, Rimi, Selver, Grossi and Lidl'],
  tanavad: ['Kõik 47 Eesti linna', 'All 47 Estonian towns'],
  paevavald: ['Iga päev üks Eesti vald, kuus pakkumist', 'One Estonian municipality a day, six guesses'],
  kaardile: ['Linnad, saared ja väiksemad kohad', 'Towns, islands and smaller places'],
  tosi: ['Kaheksa lauset Eesti kohta', 'Eight statements about Estonia'],
  joonistaise: ['Arva, kuidas joon edasi läks', 'Guess how the line went on'],
  sada: ['Helkurid, usk, suitsetamine ja netiostud', 'Reflectors, religion, smoking and online shopping'],
  mismaksis: ['Leiva, piima ja või hind varem', 'Past prices of bread, milk and butter'],
  miskuus: ['Millal on torme, pulmi ja seeni kõige rohkem?', 'When are storms, weddings and mushrooms at their peak?'],
  misaasta: ['Viis vihjet ühe aasta kohta', 'Five clues about one year'],
  piltohust: ['Linnused, sadamad, karjäärid ja rannad', 'Castles, harbours, quarries and beaches'],
  jarjekord: ['Linnad, järved, hinnad ja filmid', 'Towns, lakes, prices and films'],
  kakskohta: ['Rahvaarv, korterid, palgad ja pindala', 'Population, flats, pay and area'],
  ehitaajatelg: ['Jääajast tänaseni: pane sündmused järjekorda', 'From the Ice Age to today: put events in order'],
  valeaeg: ['Leia pildilt asi, mis on valest ajast', 'Find the thing from the wrong time'],
  kesvalitses: ['Tallinn, Tartu ja Kuressaare läbi 800 aasta', 'Tallinn, Tartu and Kuressaare through 800 years'],
  hitiraadio: ['Keera raadiot ja leia õige aasta', 'Turn the radio and find the year'],
  keslaulab: ['Ühenda laulud ja lauljad', 'Connect the songs and the singers'],
  bandkokku: ['Vali lavale õiged pillimängijad', 'Choose the right players for the stage'],
  lauluvoitja: ['Neli finalisti ja üks võitja', 'Four finalists and one winner'],
  muusikaviktoriin: ['Hitid, bändid, pillid ja albumid', 'Hits, bands, instruments and albums'],
  vaatetornid: ['36 torni kõrvuti', '36 towers side by side'],
  metsavesi: ['Kraanid, kaevud, allikad ja järved', 'Taps, wells, springs and lakes'],
  rajaaares: ['Kosed, koopad, kivid ja linnused', 'Waterfalls, caves, boulders and hillforts'],
  laudtee: ['Rabade laudteede pikkus', 'Boardwalk lengths in the bogs'],
  magirada: ['Kui palju rada tõuseb ja langeb', 'How much a trail climbs and falls'],
  telgitahed: ['Kus on kõige pimedam telkimiskoht?', 'Where is the darkest campsite?'],
  yksilone: ['Kui kaugel on lähim maja?', 'How far is the nearest house?'],
  rahvuspargid: ['Kuus parki samas mõõtkavas', 'Six parks at the same scale'],
  kuhutana: ['Juhuslik matkarada sinu maakonnas', 'A random trail in your county'],
  mitutelki: ['Mitu telki mahub telkimiskohta?', 'How many tents fit at a campsite?'],
  saadik: ['Selle aasta hääled lõpphääletustel', 'This year’s final votes, MP by MP'],
  fraktsioonid: ['Riigikogu lõpphääletused', 'Final votes in the Riigikogu'],
  xtee: ['X-tee päringud alates 2003. aastast', 'X-tee queries since 2003'],
  lahetused: ['Saadikute lähetused alates 2023. aastast', 'MPs’ official trips since 2023'],
  kohalolek: ['Riigikogu istungid alates 2023. aastast', 'Riigikogu sittings since 2023'],
  istungid: ['Istungid päeva ja kellaaja järgi', 'Sittings by day and time'],
  koned: ['Kahe sõna võrdlus kuude kaupa', 'Compare two words month by month'],
  eelnoutee: ['Algatamisest vastuvõtmiseni, päev päeva kaupa', 'From first draft to final vote, day by day'],
  algatajad: ['Riigikogu eelnõud alates 1999. aastast', 'Bills in the Riigikogu since 1999'],
  kysimused: ['Saadikute arupärimised ja kirjalikud küsimused', 'MPs’ interpellations and written questions'],
  koosseisud: ['Koosseisud alates 1992. aastast', 'Its members since 1992'],
  valimiskalender: ['Kõik 2027. aasta valimiste päevad ja tähtajad', 'Every date and deadline of the 2027 election'],
  haaletuskoht: ['Kirjuta aadress ja näed kolme lähimat', 'Enter an address to see the three nearest'],
  kandidaadid: ['Vanus ja sugu igas ringkonnas', 'Age and sex in every district'],
  kohajagamine: ['Vaata kolme ringi ja proovi ise', 'See the three rounds and try it yourself'],
  kohahind: ['Hääled ja kohad 12 ringkonnas', 'Votes and seats in 12 districts'],
  haaletusaeg: ['Internetis, enne valimispäeva või valimispäeval', 'Online, in advance or on election day'],
  valismaal: ['Eesti saatkonnad ja konsulaadid maakeral', 'Estonian embassies and consulates on a globe'],
  vordle: ['Vallad, maakonnad, riigid, erakonnad ja saadikud', 'Municipalities, counties, countries, parties and MPs'],
  erakonnad: ['Liikmed, hääled, kohad ja raha', 'Members, votes, seats and money'],
  erakonnaraha: ['Tulud ja kulud alates 2014. aastast', 'Income and spending since 2014'],
  valimisosalus: ['Hääletajate osa alates 1992. aastast', 'Turnout since 1992'],
  valimisohtu: ['Osalus maakondades, päev-päevalt', 'Turnout by county, day by day'],
  valimisekraan: ['Loendur, kaardid ja mälumäng telerisse', 'A countdown, maps and a quiz for your TV'],
  minuvalimised: ['Sinu poliitikud, erakonnad ja piirkonnad koos', 'Your politicians, parties and areas together'],
  suletud: ['RMK teated radade, tornide ja lõkkekohtade kohta', 'RMK notices on trails, towers and campfire sites'],
  keeluaeg: ['Kaitsealad, kuhu osa aastast minna ei tohi', 'Protected areas closed for part of the year'],
  metsaoo: ['Metsaonnid, metsamajad ja telkimiskohad', 'Forest huts, cabins and places to camp'],
  lokkekohad: ['RMK lõkkekohad: varjualune, grill, puud ja vesi', 'RMK sites with shelter, grill, firewood and water'],
  pikkmatk: ['Neli RMK matkateed, päev päeva haaval', 'Four RMK hiking routes, day by day'],
  nutimang: ['Nutimängud matka- ja õpperadadel', 'Phone games on hiking and nature trails'],
  ratastool: ['Rajad, lõkkekohad ja külastuskeskused', 'Trails, campfire sites and visitor centres'],
  bussmetsa: ['RMK rajad bussi- ja rongipeatuste lähedal', 'RMK trails near bus and train stops'],
  pimedat: ['Vali kellaaeg ja kõndimise kiirus', 'Pick a start time and walking speed'],
};
/** Omavalitsuste kaart: kõrghariduse osakaal, sama värv mis lehel. */
const rahvastik = kast => {
  const J = f => JSON.parse(loe(A + f)), d = J('andmed/rahvastik.json'), p = J('rahvastik/piirid.json'), H = d.t.haridus.v, R = [...H].sort((a, b) => a - b), C = [[36, 48, 108], [56, 82, 156], [88, 124, 200], [136, 170, 228], [190, 212, 244], [240, 246, 255]];
  const varv = v => { const u = Math.min(.9999, R.indexOf(v) / (R.length - 1)) * 5, i = Math.floor(u); return `rgb(${C[i].map((a, k) => Math.round(a + (C[i + 1][k] - a) * (u - i)))})`; }, joon = q => q.map(r => { let x = 0, y = 0, s = ''; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; s += (i ? 'L' : 'M') + x + ' ' + (2700 - y); } return s + 'z'; }).join('');
  return `<svg viewBox="${kast ? '-670 150 4925 2586' : '-3150 -840 7230 3796'}" width="1200" height="630"><rect x="-4000" y="-2000" width="9000" height="9000" fill="#232356"/><g transform="translate(0 34)" fill="#10143a">${d.ov.map(n => `<path d="${joon(p.k[n])}"/>`).join('')}</g><g stroke="#1b2256" stroke-width="7">${d.ov.map((n, i) => `<path d="${joon(p.k[n])}" fill="${varv(H[i])}"/>`).join('')}</g><path d="${joon(p.harju)}" fill="none" stroke="#ff9a5c" stroke-width="26" stroke-linejoin="round"/></svg>`;
};
// Kaardi vaade: keskpunkt [pikkus, laius] ja suum. Keskpunkt satub pildi parempoolse osa keskele. koht: 1 = lehel on valitud avalik näidisaadress või [x, y], siit: täpsem aadress, p ja s: kalle ja pööre, eel: mida teha enne pildistamist, foto: pildista avatud fotot, joon: võrdluse joone koht, svg: kaart joonistatakse siin, lava: joonis tuleb lehe enda lõuendilt (yhis/lava.js)
const EESTI = [25.3, 58.75], O = 'OpenStreetMap', MRA = 'Maa- ja Ruumiamet, ' + O;
const V = {
  muistne: { c: EESTI, z: 6.9 }, moisad: { c: EESTI, z: 6.9 }, parand: { c: EESTI, z: 6.9 }, raudteed: { c: [23.849, 58.677], z: 11.35, siit: 'raudteed/#Rapla–Virtsu', a: MRA, eel: () => { soit.sees = true; vanaKaart(); for (let i = 0; i < 40; i++) { rong.sea(soit.t, 65900 + i * 130); rong.joonista(); rong.suits(.055, true); } rong.joonista(); } }, vabadussoda: { c: EESTI, z: 6.9 },
  vrakid: { c: [23.9, 59.1], z: 7.2 }, tuletornid: { c: [23.6, 58.85], z: 7 }, varinad: { c: [24.4, 58.8], z: 6.7 }, saared: { c: [22.8, 58.55], z: 8 }, suplus: { c: [25.2, 58.8], z: 7.1 }, vesi: { c: EESTI, z: 7.1 }, laadimine: { c: [24.64, 59.41], z: 10.2 },
  loomad: { c: [25.2, 58.9], z: 7, a: O + ', GBIF' }, linnud: { c: [25.2, 58.9], z: 7, a: O + ', GBIF' }, maasees: { c: EESTI, z: 7, a: 'Keskkonnaagentuur, ' + O }, tulevik: { c: [24.752, 59.43], z: 13, siit: 'tulevik/#Tallinn|542900|6587500', a: MRA }, matk: { c: [25.8, 59.5], z: 9.4, a: 'RMK, ' + O },
  meri: { c: [23.4, 58.9], z: 7.4, siit: 'meri/#|||0', a: 'Mapterhorn, EMODnet, ' + O }, aike: { c: [24.87, 58.62], z: 6.95, siit: 'aike/#|||2019-06-13', a: 'Soome Ilmateenistus, ' + O }, laevad: { c: [24.6, 59.65], z: 8, a: 'Fintraffic, ' + O }, kosmos: { c: [24.6, 58.8], z: 7, a: 'NASA, ' + O }, oo: { c: [23.85, 59.1], z: 7.2, siit: 'oo/#Vabaduse väljak, Tallinn|542400|6588900', a: 'NASA, ' + O },
  kula: { c: [25.88, 59.585], z: 11, siit: 'kula/#Käsmu|608900|6608400' }, kodu: { c: [26.6885, 58.3642], z: 13.9, koht: 1 }, koolitee: { c: [26.6935, 58.3638], z: 14.05, koht: 1 }, majad: { c: [26.7235, 58.3798], z: 14.9, p: 48, s: 8, koht: 1, a: MRA }, fotod: { c: [26.728, 58.379], z: 14.8, siit: 'fotod/#Tartu|659300|6474000', foto: 1948, a: MRA }, vanad: { c: [26.722, 58.378], z: 15, koht: 1, a: MRA },
  paike: { c: [26.7215, 58.38095], z: 16.95, siit: 'paike/#Tartu|659184|6474417|2027-06-21|1080', a: MRA }, vaade: { c: [26.75, 57.95], z: 8.6, siit: 'vaade/#Suur Munamägi|682100|6401500', a: 'Mapterhorn, ' + O },
  maapind: { c: [22.6693, 58.3727], z: 16.9, joon: 905, eel: () => { document.head.append(Object.assign(document.createElement('style'), { textContent: ':root { --x: 905px !important }' })); }, a: MRA },
  vihmapiisk: { c: EESTI, z: 7.1, a: 'Keskkonnaagentuur, ' + O }, kohanimed: { c: EESTI, z: 7, a: MRA }, bussiga: { c: [26.45, 58.5], z: 8.1, a: 'Ühistranspordi register, ' + O }, oopaev: { c: EESTI, z: 7.1, eel: () => { riba.peata(); riba.sea(460); }, a: 'Ühistranspordi register, ' + O }, joulud: { c: EESTI, z: 7, eel: () => riba.sea(2010), a: 'Keskkonnaagentuur, ' + O },
  rahvastik: { svg: rahvastik },
  emo: { c: [26.62, 58.12], z: 9, siit: 'emo/#Otepää|646885|6437793', a: 'Mapterhorn, ' + O }, synnitus: { c: EESTI, z: 7, a: 'Mapterhorn, ' + O }, gripp: { c: EESTI, z: 7, a: MRA }, puugid: { c: EESTI, z: 7, a: MRA },
  veri: { lava: 1 }, soeluuring: { lava: 1 }, eluiga: { lava: 1 }, synnikaal: { lava: 1 }, vigastused: { lava: 1 }, ravimid: { lava: 1 },
  apteegid: { c: [25.83, 59.56], z: 9.8, siit: 'apteegid/#Käsmu|608221|6608903', a: 'Mapterhorn, ' + O }, ohk: { lava: 1 }, tolm: { lava: 1 }, helkur: { lava: 1 }, suits: { lava: 1 }, uni: { lava: 1 }, opid: { lava: 1 }, arstid: { lava: 1 }, nakkus: { lava: 1 }, emad: { lava: 1 },
  vaktsiin: { lava: 1 }, imikud: { lava: 1 }, lastevahk: { lava: 1 }, lahjendus: { lava: 1 }, autism: { lava: 1 }, hinnad: { lava: 1 }, toiduhinnad: { lava: 1 }, rahakott: { lava: 1 }, kohv: { lava: 1 }, puuviljad: { lava: 1 }, hooajakaup: { lava: 1 }, vahuvein: { lava: 1 }, netiost: { lava: 1 }, riided: { lava: 1 }, kodumasinad: { lava: 1 }, kodusuurus: { lava: 1 }, tehased: { lava: 1 }, riigiraha: { lava: 1 }, ametid: { lava: 1 }, kodulaen: { lava: 1 }, kytus: { lava: 1 }, maksud: { lava: 1 },
  onnetused: { c: [25.1, 58.95], z: 6.9, a: 'Transpordiamet, ' + O }, autod: { lava: 1 }, maanteed: { c: [25.1, 59], z: 6.9, a: 'Transpordiamet, ' + O }, kiirus: { lava: 1 }, lennud: { lava: 1 },
  tahed: { lava: 1 }, triibud: { lava: 1 }, ookylm: { lava: 1 }, tuul: { lava: 1 }, jarved: { lava: 1 }, mets: { lava: 1 },
  pollud: { lava: 1 }, seened: { lava: 1 }, marjad: { lava: 1 }, kala: { lava: 1 }, piim: { lava: 1 }, omatoit: { lava: 1 }, muna: { lava: 1 }, mesilased: { lava: 1 }, talud: { lava: 1 }, kari: { lava: 1 }, murded: { lava: 1 }, eurovisioon: { lava: 1 }, trenn: { lava: 1 }, keeled: { lava: 1 }, riigieksam: { lava: 1 }, koolid: { lava: 1 }, laulupeod: { lava: 1 }, teater: { lava: 1, tee: "{ const s = silt; window.silt = (t, ...a) => /\\d/.test(t) ? 0 : s(t, ...a); KOIK = Object.entries({ Tallinn: 420, Tartu: 260, Rakvere: 190, 'Pärnu': 210, Viljandi: 120, Haapsalu: 90, 'Võru': 110, Kuressaare: 80 }).map(([n, v]) => ({ ...KOIK[0], linn: n, d: '2099-01-01', t: '2099-01-01T19:00', v })); paev = '2099-01-01'; naita(); }" }, kino: { lava: 1 }, muuseumid: { lava: 1 }, raamatukogud: { lava: 1 },
  sinuvanused: { lava: 1 }, pulmad: { lava: 1 }, yksi: { lava: 1 }, kolimine: { lava: 1 }, kylarahvas: { lava: 1 }, emakeel: { lava: 1 }, usk: { lava: 1 }, synnikuu: { lava: 1 }, linnarahvas: { lava: 1 }, paevakava: { lava: 1 }, varjumiskoht: { lava: 1 }, kodutuli: { lava: 1 }, kulutuli: { lava: 1 }, valjakutsed: { lava: 1 }, vargus: { lava: 1 }, uppumine: { lava: 1 }, vabatahtlikud: { lava: 1 }, koduvaru: { lava: 1 }, pettus: { lava: 1 }, torm: { lava: 1 }, vool: { lava: 1 }, paikesepaneel: { lava: 1 }, tuulikud: { lava: 1 }, polevkivi: { lava: 1 }, prygi: { lava: 1 }, veekulu: { lava: 1 }, ohusaaste: { lava: 1 }, toasoe: { lava: 1 }, kaitseala: { lava: 1 }, ulepiiri: { lava: 1 }, eestisuurus: { lava: 1 }, otse: { lava: 1 }, kodanikud: { lava: 1 }, turistid: { lava: 1 }, kaubad: { lava: 1 }, euroopahinnad: { lava: 1 }, euroopapalk: { lava: 1 }, rahulolu: { lava: 1 }, esimene: { lava: 1 }, pikkus: { lava: 1 }, valimised: { lava: 1 }, ehaal: { lava: 1 }, osalus: { lava: 1 }, seadused: { lava: 1 }, rahvaalgatus: { lava: 1 }, riigikogu: { lava: 1 }, vallaraha: { lava: 1 }, kyber: { lava: 1 }, eresidendid: { lava: 1 }, internet: { lava: 1 },
  saadik: { lava: 1 }, fraktsioonid: { lava: 1 }, xtee: { lava: 1 }, seadusesona: { lava: 1 }, vabadpaevad: { lava: 1 }, kellemaa: { c: [25.3, 58.95], z: 6.9, a: 'Maa- ja Ruumiamet, ' + O }, lahetused: { lava: 1 }, kohalolek: { lava: 1 }, istungid: { lava: 1 }, koned: { lava: 1 },
  eelnoutee: { lava: 1 }, algatajad: { lava: 1 }, kysimused: { lava: 1 }, koosseisud: { lava: 1 },
  suletud: { c: [25.6, 58.95], z: 7.1, a: 'RMK, ' + O }, keeluaeg: { c: [25.3, 58.95], z: 7.2, a: 'RMK, ' + O }, metsaoo: { c: [25.4, 58.9], z: 7.1, a: 'RMK, ' + O }, lokkekohad: { c: [24.152, 59.0965], z: 13.6, siit: 'lokkekohad/#508706.6550830', a: 'RMK, ' + O }, pikkmatk: { c: [25.2, 58.75], z: 6.9, a: 'RMK, ' + O }, nutimang: { c: [26.0895, 59.5699], z: 13.7, siit: 'nutimang/#618683.6604981', a: 'RMK, ' + O }, ratastool: { c: [25.6440, 59.4727], z: 13.1, siit: 'ratastool/#592912.6593017', a: 'RMK, ' + O }, bussmetsa: { c: [27.0250, 58.1282], z: 12.5, siit: 'bussmetsa/#677752.6448261', a: 'RMK, peatus.ee, ' + O }, pimedat: { lava: 1 },
  // Mängudes on küsimus juhuslik: `seeme` hoiab selle igal korral samana ja `tee` teeb enne pilti mõne käigu
  paevavald: { lava: 1, seeme: 5, tee: "pakutud = ['Hiiumaa vald', 'Rapla vald', 'Mulgi vald'].map(n => VALD.findIndex(v => v.n === n)); peidus = VALD.findIndex(v => v.n === 'Kastre vald'); naita()" }, kaardile: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click(); { const r = vaba(); document.getElementById('lava').dispatchEvent(new MouseEvent('click', { clientX: r.x + r.w * .62, clientY: r.y + r.h * .55, bubbles: true })); }" },
  tosi: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, joonistaise: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click(); for (let i = 18; i < 47; i++) J[i] = 25100 - 6900 * Math.sin((i - 17) / 19) - 700 * Math.sin(i / 2); dispatchEvent(new Event('resize'))" }, sada: { lava: 1, seeme: 1, tee: "document.querySelector('[data-mang=alusta]').click()" }, mismaksis: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, miskuus: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, misaasta: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click(); for (let i = 0; i < 3; i++) document.querySelector('[data-vihje]').click()" }, piltohust: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, jarjekord: { lava: 1, seeme: 10, tee: "document.querySelector('[data-mang=alusta]').click()" },
  kakskohta: { lava: 1, seeme: 3, tee: "document.querySelector('[data-mang=alusta]').click()" }, ehitaajatelg: { lava: 1, seeme: 4 }, valeaeg: { lava: 1, seeme: 11, tee: "document.querySelector('[data-mang=alusta]').click()" }, kesvalitses: { lava: 1, seeme: 9, tee: "document.querySelector('[data-mang=alusta]').click()" }, hitiraadio: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, keslaulab: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click(); document.querySelectorAll('#info select').forEach((s, i) => { if (i < 3) { s.value = i + ':' + [2, 0, 3][i]; s.dispatchEvent(new Event('change', { bubbles: true })); } })" }, bandkokku: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click(); for (let i = 0; i < 2; i++) document.querySelectorAll('[data-nimi][aria-pressed=false]')[i * 2].click()" }, lauluvoitja: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" }, muusikaviktoriin: { lava: 1, seeme: 7, tee: "document.querySelector('[data-mang=alusta]').click()" },
  vaatetornid: { lava: 1 }, metsavesi: { lava: 1 }, rajaaares: { lava: 1 }, laudtee: { lava: 1 }, magirada: { lava: 1 }, telgitahed: { lava: 1 }, yksilone: { lava: 1 }, rahvuspargid: { lava: 1 }, kuhutana: { lava: 1, seeme: 5 }, mitutelki: { lava: 1 },
  kelleall: { lava: 1, tee: "document.querySelector('[data-s=\"4\"]').click()" }, vabadusvoitlus: { lava: 1, tee: "document.querySelector('[data-s=\"8\"]').click()" }, jyrioo: { lava: 1, tee: "document.querySelector('[data-s=\"5\"]').click()" }, liivisoda: { lava: 1, tee: "document.querySelector('[data-s=\"7\"]').click()" }, pohjasoda: { lava: 1, tee: "document.querySelector('[data-s=\"1\"]').click()" }, rinne1918: { lava: 1, tee: "document.querySelector('[data-s=\"4\"]').click()" }, rinne1941: { lava: 1, tee: "document.querySelector('[data-s=\"3\"]').click()" }, rinne1944: { lava: 1, tee: "document.querySelector('[data-s=\"7\"]').click()" },
  martsirongid: { lava: 1, tee: "[...document.querySelectorAll('[data-t]')][9].click()" }, ajatelg: { lava: 1 }, laulevrevolutsioon: { lava: 1, tee: "document.querySelector('[data-i=\"5\"]').click()" }, baltikett: { lava: 1 }, sojadkodus: { lava: 1, koht: 1, tee: "[...document.querySelectorAll('[data-e]')].find(b => b.textContent.includes('1704')).click()" },
  nimistud: { c: [25.3, 58.85], z: 6.9, a: 'Terviseamet, Maa- ja Ruumiamet, ' + O }, hinnakiri: { lava: 1 }, aastaidtagasi: { lava: 1, siit: 'aastaidtagasi/#1976' }, tallinnatransport: { lava: 1, tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 1987; r.dispatchEvent(new Event('input', { bubbles: true })); })()" },
  seenekaart: { c: [25.3, 58.85], z: 6.9, a: 'Keskkonnaagentuur, GBIF, ' + O }, samallaiusel: { lava: 1 }, linnuteed: { lava: 1, tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 96; r.dispatchEvent(new Event('input', { bubbles: true })); })()" }, rohelus: { lava: 1, tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 118; r.dispatchEvent(new Event('input', { bubbles: true })); })()" }, merepohi: { lava: 1, tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true })); })()" }, merejaa: { lava: 1, tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 6; r.dispatchEvent(new Event('input', { bubbles: true })); })()" }, joelooked: { lava: 1 }, linnakasv: { lava: 1 }, rahvamaed: { lava: 1 }, veeaares: { lava: 1 }, poekett: { lava: 1 }, tanavad: { lava: 1, seeme: 5, tee: "document.querySelector('[data-mang=alusta]').click()" },
  muusikud: { lava: 1 }, laulud: { lava: 1 }, laulukirjutajad: { lava: 1 }, heliplaadid: { lava: 1 }, aastahitid: { lava: 1 }, eestilaul: { lava: 1 }, bandiahel: { lava: 1 }, muusikastiilid: { lava: 1 }, pillid: { lava: 1 }, laulukeel: { lava: 1 }, muusikakant: { c: [25.3, 58.85], z: 6.9 },
  lahingud: { c: [25.3, 58.85], z: 6.9 }, metsavennad: { c: [25.3, 58.85], z: 6.9 }, sojajaljed: { c: [25.3, 58.85], z: 6.9 },
  valimiskalender: { lava: 1 }, haaletuskoht: { lava: 1 }, kandidaadid: { lava: 1 }, kohajagamine: { lava: 1 }, kohahind: { lava: 1 }, haaletusaeg: { lava: 1 }, valismaal: { lava: 1 }, vordle: { lava: 1 }, erakonnad: { lava: 1 }, erakonnaraha: { lava: 1 }, valimisosalus: { lava: 1 }, valimisohtu: { lava: 1 }, valimisekraan: { lava: 1 }, minuvalimised: { lava: 1 },
};
// Kaardita lehed: joonise laius pikslites, vasak serv ja ülemine serv. Tähtis osa on keskel ülal
// Jagamispildi vaade: 880 px laiune telefonivaade, kus lehe paneel algab kõrguselt `all`; kaardil jääb alla `ruum` pikslit teksti jaoks. JK: lehe enda erandid
const KESK = { px: 880, py: 462, all: 288, ruum: { left: 0, top: 0, right: 0, bottom: 250 } }, JK = { muusikud: { madal: .74, kitsam: .8 }, laulud: { kitsam: .62 }, hinnakiri: { kitsam: .8 }, tallinnatransport: { kitsam: .55 }, nimistud: { z: 5.95, c: [25.1, 58.72] }, jarjekord: { kitsam: .5 }, saared: { c: [22.75, 58.62], z: 6.95 }, baltikett: { tee: "(() => { const r = document.querySelector('#ajad input'); r.value = 7; r.dispatchEvent(new Event('input', { bubbles: true })); })()" }, maapind: { joon: 600, eel: () => { document.head.append(Object.assign(document.createElement('style'), { textContent: ':root { --x: 600px !important }' })); } } };
const J = {
  ajaleht: [800, 200, 0], eksam: [900, 150, -20], elekter: [900, 150, -20], palgakodu: [900, 150, 30], hanked: [900, 150, 0], nimed: [900, 150, 40], synnipaev: [900, 150, 60], vanapilt: [1200, 0, -60], virmalised: [1500, -150, -40],
};
// Esilehe lai kast: kaart üle kogu laiuse, tähtis koht keskel ülal ja tekst all. LAI = ainult see, mis erineb jagamispildist; LJ = kaardita lehe joonise laius, vasak serv ja ülemine serv
const LAIUS = { px: 1200, py: 630, ruum: { left: 0, top: 0, right: 0, bottom: 330 } }, LAI = { kodu: { c: [26.727, 58.3778], z: 14.9, koht: [659300, 6474000] }, tulevik: { c: [24.752, 59.4245], z: 12.9 }, muistne: { c: [25.3, 59], z: 6.9 }, laadimine: { c: [24.74, 59.42], z: 10.3 }, meri: { c: [23.1, 58.75], z: 7.4 }, kosmos: { c: [24.9, 58.9], z: 6.9 } };
const LJ = { virmalised: [1900, -420, 0], synnipaev: [1080, -220, 0], vanapilt: [1700, -250, 0], elekter: [1200, 0, -40] }; // virmaliste kasti rebase paneb peale stiil.css, nii istub ta alati teksti kohal ja jalad ei kao värvi alla
// Esilehe kitsas kast: sama kaart püsti, tähtis koht ülal ja tekst all. Siin on ainult see, mis erineb jagamispildist
const KITSAS = { px: 640, py: 680, all: 250, lava: 330 }, K = { nimistud: { c: [24.95, 58.75], z: 6.25 }, ajatelg: { tee: "window.silt = () => {}; { const P = CanvasRenderingContext2D.prototype, m = P.moveTo, l = P.lineTo; let x0, y0; const q = P.roundRect; P.fillText = () => {}; P.roundRect = function (x, y, w, h, r) { if (w < 60 || h < 24) q.call(this, x, y, w, h, r); }; P.moveTo = function (x, y) { x0 = x; y0 = y; m.call(this, x, y); }; P.lineTo = function (x, y) { if (x === x0 && Math.abs(y - y0) > 60) return; l.call(this, x, y); }; } const L = document.querySelector('#lava'), R = L.getBoundingClientRect(); for (let i = 0; i < 3; i++) L.dispatchEvent(new WheelEvent('wheel', { deltaY: -140, clientX: R.left + R.width * .66, clientY: 100, bubbles: true, cancelable: true }))" }, sada: { tee: "window.silt = () => {}; document.querySelector('[data-mang=alusta]').click()" }, maapind: { z: 16.4, joon: 320, eel: () => { document.head.append(Object.assign(document.createElement('style'), { textContent: ':root { --x: 320px !important }' })); } }, koolitee: { z: 13.9 }, majad: { z: 14.7 }, oo: { c: [24.6, 59.2], z: 7.2 }, laevad: { c: [24.75, 59.72], z: 7.8 }, vrakid: { c: [24.3, 59.35], z: 7 }, tuletornid: { c: [23.4, 58.75], z: 6.8 }, varinad: { c: [24.2, 58.95], z: 6.7 }, matk: { z: 9.1 }, saared: { z: 7.7 }, vaade: { c: [26.95, 57.85] }, vaatetornid: { tee: 'i = 23; naita()' }, emo: { siit: '', c: [25.1, 58.85], z: 6.8 }, synnitus: { c: [25.1, 58.85], z: 6.8 } };
const lai = new Set('kodu vanad vanapilt muistne kohanimed parand virmalised kosmos meri rahvastik'.split(' ')), pealkirjad = f => Object.fromEntries([...loe(f).matchAll(/<a href="(\w+)\/(?:en\.html)?"(?:(?!<\/a>)[\s\S])*?<h3>(.*?)<\/h3>/g)].map(m => [m[1], m[2]]));
const KEELED = [['jagamine.jpg', pealkirjad(A + 'index.html')], ['jagamine.en.jpg', pealkirjad(A + 'en.html')]];

/** Pildistab lehe päris kaardi ja sama vaate paljast aluskaardist, kus ei ole nimesid ega lehe enda kihte. */
async function pildista(b, u, k, kast = '') { // kast: '' jagamispilt, 'lai' või 'kitsas' esilehe kast
  const kitsas = kast === 'kitsas', kesk = !kast, { c, z, p: kalle = 0, s: poore = 0, koht, siit, eel, foto, svg, lava, seeme, tee, kitsam, madal } = kitsas ? { ...V[k], z: V[k].z - .25, ...K[k] } : kast ? { ...V[k], ...LAI[k] } : { ...V[k], z: V[k].z - (V[k].z < 8 ? .7 : .3), ...JK[k] }, ruum = kitsas ? { left: 0, top: 0, right: 0, bottom: KITSAS.all } : kast ? LAIUS.ruum : KESK.ruum, x = await b.newContext({ viewport: kitsas ? { width: KITSAS.px, height: lava ? KITSAS.lava : KITSAS.py } : kesk && lava ? { width: KESK.px, height: KESK.py } : { width: 1200, height: 630 }, deviceScaleFactor: kesk && lava ? 2.5 : 2, colorScheme: 'light', reducedMotion: 'reduce' }), p = await x.newPage(), valmis = () => p.waitForFunction(() => window.KK?.loaded(), null, { timeout: 30000 }), klops = n => p.screenshot({ path: `${KAUST}/${n}${kast ? '-' + kast : ''}.png` });
  if (svg) { await p.setContent('<style>body{margin:0}svg{display:block}</style>' + svg('lai')); await klops(k); return x.close(); }
  await x.addInitScript(koht => { localStorage.setItem('kaart-tuttav', '1'); localStorage.setItem('moot', '0'); if (koht) localStorage.setItem('koht', JSON.stringify({ x: koht[0] || 657296, y: koht[1] || 6472486, t: 'Nooruse tn 9, Tartu linn', nimi: 'Nooruse tn 9, Tartu linn', kov: 'Tartu linn', mk: 'Tartu maakond' })); }, koht || false);
  if (seeme) await x.addInitScript(a => { let s = a; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; }, seeme);
  if (lava) { // peidetud paneel jätab joonisele sama vaba osa, mis pildil: jagamispildil ülemine osa, kastis kogu pind
    // verevaru muutub iga tund: pildil on kõik tilgad ühepalju täis
    await p.route(/andmed\/veri\.json/, async r => { const v = await r.fetch(), d = await v.json(); d.read = d.read.map(q => [q[0], 4, 0]); r.fulfill({ response: v, json: d }); });
    for (const l of kitsas ? [''] : ['', 'en']) { await p.goto(u + 'eestiavaandmed/' + k + '/' + (l && l + '.html')); await p.addStyleTag({ content: `body > :not(#kaart), .hea dd, .tervik, .sammud .on { visibility: hidden !important } #leht { position: fixed !important; inset: ${kesk ? KESK.all + 'px 0 auto 0' : KITSAS.lava - 4 + 'px 0 auto 0'} !important; width: 100% !important; margin: 0 !important; translate: none !important; transform: none !important } .otsi { position: fixed !important; top: -60px !important }` });
    if (kitsas || ['valimisekraan', 'minuvalimised', 'seadusesona', 'riigikogu', 'kandidaadid', 'kuhutana'].includes(k)) await p.evaluate(kast => window.pildiks?.(kast), kitsas); if (kitsam || madal) await p.evaluate(([k, h]) => { const v = vaba; vaba = () => { const r = v(); return { ...r, x: r.x + r.w * (1 - k) / 2, w: r.w * k, h: r.h * h }; }; dispatchEvent(new Event('resize')); }, [kitsam || 1, madal || 1]); if (tee) { await p.waitForTimeout(900); await p.evaluate(tee); } await p.waitForTimeout(1500); await klops(k + (l && '-en')); } return x.close();
  }
  await p.route(/yhis\/kaart\.js/, async r => { const v = await r.fetch(); r.fulfill({ response: v, body: (await v.text()).replace('new maplibregl.Map(', 'window.KK = new maplibregl.Map(') }); });
  await p.goto(u + 'eestiavaandmed/' + (siit || k + '/')); await valmis(); await p.waitForTimeout(koht || siit ? 3500 : 1800);
  if (foto) { // sama koht vana aerofoto pealt
    await p.evaluate(a => [...document.querySelectorAll('[data-f]')].find(e => e.textContent.includes(a)).click(), foto); for (let i = 0; i < 2; i++) { await p.waitForTimeout(2000); await p.evaluate(() => document.querySelector('#vaade [data-s="1"]').click()); } await p.waitForTimeout(3000);
    await p.addStyleTag({ content: '#vaade > :not(img):not(canvas) { display: none !important }' }); await klops(k); await p.evaluate(() => document.getElementById('vaade').close());
  }
  await p.addStyleTag({ content: 'body > :not(#kaart), .maplibregl-control-container, .kohasilm { display: none !important } #kaart { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important } * { animation: none !important; transition: none !important }' });
  const vaata = () => p.evaluate(([c, z, pitch, bearing, ruum]) => { KK.stop(); KK.setMaxBounds(null); KK.setMinZoom(3); KK.resize(); KK.jumpTo({ center: c, zoom: z, pitch, bearing, padding: ruum }); }, [c, z, kalle, poore, ruum]);
  await vaata(); await p.waitForTimeout(700); await vaata(); if (eel) await p.evaluate(eel); await valmis(); await p.waitForTimeout(kalle ? 5000 : 1500); if (!foto) await klops(k); if (kast) { console.log('kast', k); return x.close(); }
  await p.evaluate(() => { for (const e of document.querySelectorAll('.maplibregl-marker, .rongilava, #kaart .maa, #kaart .helbed')) e.style.display = 'none'; for (const l of KK.getStyle().layers) KK.setLayoutProperty(l.id, 'visibility', l.type !== 'symbol' && (!l.source || l.source === 'openmaptiles') ? 'visible' : 'none'); });
  await p.waitForTimeout(500); await valmis(); await p.waitForTimeout(700); await klops(k + '-alus'); await x.close(); console.log('kaart', k);
}

/** Lehes: värvib aluskaardi lehe tooni. Aluskaardil on vesi sinine, mets roheline, teed valged ja majad maast veidi tumedamad. */
async function varvi([allikas, toon]) {
  const i = new Image(); i.src = allikas; await i.decode(); const e = document.getElementById('varv'), g = e.getContext('2d', { willReadFrequently: true }); e.width = 1200; e.height = 630; g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, 1200, 630);
  const h = s => [1, 3, 5].map(n => parseInt(s.slice(n, n + 2), 16)), sega = (a, b, x) => a.map((v, n) => v + (b[n] - v) * x), maa = h(toon), hele = maa[0] * .3 + maa[1] * .59 + maa[2] * .11 > 150, tee = sega(maa, [255, 255, 255], hele ? .55 : .3), vesi = sega(maa, hele ? [150, 90, 0] : [8, 10, 34], hele ? .28 : .36), mets = sega(maa, hele ? [120, 120, 20] : [20, 60, 40], hele ? .22 : .3), maja = sega(maa, [255, 255, 255], .06);
  const D = g.getImageData(0, 0, 1200, 630), d = D.data, c = (x, a, b) => Math.max(0, Math.min(1, (x - a) / (b - a)));
  for (let n = 0; n < d.length; n += 4) { const [r, k, s] = [d[n], d[n + 1], d[n + 2]], m = Math.min(r, k, s), w = c(s - r, 6, 55), f = c(k - s, 10, 34) * (1 - w), v = (1 - w) * (1 - f), t = c(m, 238.5, 251) * v, j = c(235.5 - m, 0, 8) * v; for (let q = 0; q < 3; q++) { let o = maa[q]; o += (maja[q] - o) * j; o += (tee[q] - o) * t; o += (mets[q] - o) * f; o += (vesi[q] - o) * w; d[n + q] = o; } }
  g.putImageData(D, 0, 0);
}
/** Võrdluse joon nupuga (Maapind). */
const JOONESTIIL = '.j{position:absolute;top:0;bottom:0;width:5px;margin-left:-2.5px;background:#fff;box-shadow:0 0 10px rgba(10,20,40,.35)}.j::after{content:"";position:absolute;left:50%;top:var(--k,78%);width:58px;height:58px;translate:-50% -50%;border-radius:50%;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%231c2733%27 stroke-width=%272.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M9 7l-5 5 5 5M15 7l5 5-5 5%27/%3E%3C/svg%3E") center/32px no-repeat;box-shadow:0 4px 18px rgba(10,20,40,.4)}';
/** Lehes: pealkiri kuni kolmel real, suurim kiri, mis veergu mahub. */
async function mahuta() {
  await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode())); const h = document.querySelector('h1'); let px = 74; const sobib = () => h.scrollWidth <= h.clientWidth && h.offsetHeight <= Math.min(px * 3.1, 158);
  do h.style.fontSize = px + 'px'; while (!sobib() && (px -= 2) > 40); const s = document.querySelector('p'); if (px <= 40 || s.offsetHeight > 76) throw Error('Tekst ei mahu: ' + h.textContent + ' ' + s.textContent);
}

(async () => {
  const valik = process.argv.slice(2).filter(x => x[0] !== '-'), uued = process.argv.includes('--uued'), T = Object.keys(L).filter(k => !valik.length || valik.includes(k)); fs.mkdirSync(KAUST, { recursive: true });
  const s = http.createServer((q, r) => { const a = decodeURIComponent(q.url.split('?')[0]), f = a.startsWith('/@/') ? path.join(KAUST, a.slice(3)) : path.join(R, a.endsWith('/') ? a + 'index.html' : a); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': LIIK[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
  await new Promise(ok => s.listen(0, ok)); const u = `http://localhost:${s.address().port}/`, b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), koik = (R, n, f) => Promise.all(Array.from({ length: n }, async () => { for (let k; (k = R.shift());) await f(k); }));
  const puudu = k => V[k] && (uued || !fs.existsSync(`${KAUST}/${k}${V[k].svg || V[k].lava ? '' : '-alus'}.png`)), P = T.filter(puudu); if (T.some(k => J[k] || V[k].svg) && !P.includes('moisad') && !fs.existsSync(KAUST + '/moisad-alus.png')) P.push('moisad'); // kaardita lehtede taga on sama Eesti kaart
  await koik(P, 4, k => pildista(b, u, k));
  const rebane = `<i class="kyngas"></i><img class="reb" src="${u}eestiavaandmed/yhis/rebane.webp">`; // virmaliste jagamispilt: sama rebane mis avaandmete esilehel
  if (process.argv.includes('--kastid')) {
    const kuju = k => lai.has(k) ? 'lai' : 'kitsas'; await koik(T.filter(k => V[k] && (uued || !fs.existsSync(`${KAUST}/${k}-${kuju(k)}.png`))), 4, k => pildista(b, u, k, kuju(k)));
    const p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(u + 'privaatsus/');
    for (const k of T) { // kaardita kitsa kasti pilt on joonis pilt.svg ise
      if (!V[k] && !LJ[k]) continue; const kitsas = !lai.has(k), [w, h] = kitsas ? [KITSAS.px, V[k]?.lava ? KITSAS.lava : KITSAS.py] : [LAIUS.px, LAIUS.py], [jw, x, y] = LJ[k] || [], joon = K[k]?.joon;
      await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>*{margin:0}body{width:${w}px;height:${h}px;overflow:hidden;position:relative}.i{position:absolute;inset:0;width:100%;height:100%}.d{position:absolute}${JOONESTIIL}</style>${V[k] ? `<img class="i" src="${u}@/${k}-${kuju(k)}.png">` : `<img class="d" src="${u}eestiavaandmed/${k}/pilt.svg" style="width:${jw}px;left:${x}px;top:${y}px">`}${joon ? `<div class="j" style="left:${joon}px;--k:${kitsas ? 50 : 78}%"></div>` : ''}`);
      await p.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
      const png = (await p.screenshot()).toString('base64'); fs.writeFileSync(`${process.env.VALJA ? process.env.VALJA + '/' + k + '-' : A + k + '/'}pilt.webp`, Buffer.from(await p.evaluate(async a => { const i = new Image(); i.src = 'data:image/png;base64,' + a; await i.decode(); const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', .8).split(',')[1]; }, png), 'base64'));
    }
    await b.close(); s.close(); return console.log('Kastide pildid valmis');
  }
  await koik([...T], 3, async k => {
    const v = css.match(new RegExp(`\\.${k}(?:, \\.\\w+)*\\s*\\{\\s*--v: (#\\w+)`))[1], hele = k === 'koolitee', kaart = V[k], p = await b.newPage({ viewport: { width: 1200, height: 630 } }); await p.goto(u + 'privaatsus/');
    for (const [n, [fail, H]] of KEELED.entries()) {
      if (!H[k]) throw Error(`Pealkirja ei ole: ${k} ${fail}`); const [w, x, y] = J[k] || [];
      await p.setContent(`<!doctype html><meta charset="utf-8"><style>@font-face{font-family:B;src:url(${u}font/bricolage.woff2);font-weight:200 800}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;position:relative;font-family:B;color:${hele ? '#1d1604' : '#f6f7ff'};background:${v}}.i{position:absolute;left:0;top:0;width:1200px;height:630px}
.k{mask-image:linear-gradient(0deg,#000 40%,rgba(0,0,0,.9) 45%,rgba(0,0,0,.45) 53%,rgba(0,0,0,.1) 60%,transparent 65%)}.k::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,${v} 12%,transparent 54%);opacity:.6}.dk{mask:linear-gradient(transparent,#000 50px,#000 46%,transparent 64%)}.d{position:absolute}.dk .d{mask:linear-gradient(90deg,transparent,#000 14%,#000 86%,transparent)}
.kyngas{position:absolute;left:190px;top:330px;width:820px;height:440px;border-radius:50%;background:linear-gradient(#2f8f73,#0f4a42 45%)}.reb{position:absolute;height:300px;left:50%;translate:-50%;top:40px}.t{position:absolute;left:300px;bottom:24px;width:600px;text-align:center}h1{line-height:.99;letter-spacing:-.045em;font-weight:800;text-wrap:balance}p{margin-top:12px;font-size:31px;line-height:1.18;letter-spacing:-.01em;text-wrap:balance;opacity:.94}.m{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:14px;font-size:34px;line-height:1.2;font-weight:800;letter-spacing:-.035em}.m img{width:44px;height:44px}.m i{font-style:normal;color:${hele ? '#8a3503' : '#ffc59a'}}${JOONESTIIL}.o{position:absolute;right:16px;bottom:14px;font-size:15px;padding:4px 11px;border-radius:99px;background:rgba(255,255,255,.84);color:#17181a}</style>
${kaart ? `<img class="i" src="${u}@/${k}${kaart.lava && n ? '-en' : ''}.png">` : ''}${kaart?.lava ? `<div class="i" style="background:linear-gradient(0deg,${v} 30%,color-mix(in srgb,${v} 84%,transparent) 42%,transparent 62%)"></div>` : `<div class="i ${kaart ? 'k' : ''}"><canvas id="varv" class="i"></canvas></div>`}${kaart ? '' : `<div class="i dk"><img class="d" src="${u}eestiavaandmed/${k}/pilt.svg" style="width:${w}px;left:${x}px;top:${y}px">${k === 'virmalised' ? rebane : ''}</div>`}${JK[k]?.joon ? `<div class="j" style="left:${JK[k].joon}px;bottom:270px;--k:58%"></div>` : ''}<div class="t"><h1>${H[k]}</h1><p>${L[k][n]}</p><div class="m"><img src="${u}favicon.svg"><span>rebane<i>.tech</i></span></div></div>${kaart?.lava ? '' : `<div class="o">© ${kaart?.a || O}</div>`}`);
      if (kaart?.lava) await p.evaluate(() => Promise.all([...document.images].map(i => i.decode()))); else await p.evaluate(varvi, [`${u}@/${kaart && !kaart.svg ? k : 'moisad'}-alus.png`, v]); await p.evaluate(mahuta); await p.screenshot({ path: `${process.env.VALJA ? process.env.VALJA + '/' + k + '-' : A + k + '/'}${fail}`, type: 'jpeg', quality: 86 });
    }
    await p.close();
  });
  await b.close(); s.close(); console.log('Valmis', T.length);
})();
