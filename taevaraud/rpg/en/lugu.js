/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: lugu. Tegelased, ülesanded, bossid, proloog, lõpud, nimega koletised, vihjed ja lühikesed read.
   Dialoogid: lugu-dialoogid.js. Kirjad, nende kohad ja koodeks: lugu-koodeks.js. Esemete ja talude lood: lugu-esemed.js.
   Failide järjekord ei ole tähtis. Leping: rpg/LEPING.md, jaotis 11. Maailm: rpg/MAAILM.md.

   TEKSTID. {nimi} on kangelase nimi, alati nimetavas käändes; asendab R.lugu.tekst(K, s). Rea (repliigi) kuju on kõikjal [rääkija, tekst].
   Rääkija 'mina' on kangelane, 'jutustaja' on kirjeldus ilma rääkijata (kaldkirjas, nimeta).

   TINGIMUS (kui). { yl, etapp, on, ei } nagu lepingus; etapp võib olla loend. Lisaks nimi: 'Liisu' (K.edu.nimed sisaldab), eiNimi, peatykk: [vähim, suurim],
   ese: 'paariline' (nimega ese on seljas), saar: 1 | 2 (kummal saarel kangelane praegu on), vanaRelv: 10 (relv on kangelase tasemest vähemalt nii palju maha jäänud või puudub). Kontrollib R.lugu.sobib(K, kui). Alamdialoogid (väli alam: 1) avanevad ainult valiku kaudu.

   SIHT. 'raagi' täitub, kui näidati dialoogi, mille kui.yl ja kui.etapp on sama ülesande sama etapp. 'tapa' t on koletise, bossi või nimega koletise id.
   'loe' ja 'kasuta' täituvad kohe ka siis, kui kiri on juba loetud või objekt juba kasutatud. 'leia' loeb paigutuse kirjeid, millel on sama asi (kasutatud või loetud).
   'joua' ilma kohata täitub alale jõudmisel.

   TEGU. { lipp, alusta, lopeta, anna, ava, nimi, lopp: 'sulge'|'anna'|'ytle', mine: 'ala' või 'ala:koht' }. ava, lopp ja mine täidab vestluse aken, muu R.yl.tee. Ühes teos võib olla mitu võtit. anna on sama kujuga nagu tasu:
   { xp, taaler, ese: 'u:id', mark: 'id', tooraine: { taevas: 1 }, joogid: 1 (mõlemad joogid täis) }. Ese 'relv' on sama liiki haruldane relv, mis tal käes on, kangelase tasemel. Viimase etapi täitumine lõpetab ülesande ise ja annab tasu.

   BOSSI NIMI. Kirjad annavad nime tükke (nimeOsa: { boss, osa: 'Lii··' }). R.lugu.nimeSeis(K, boss) → { mask, valmis, nimi }. Kui valmis, lisa nimi K.edu.nimed hulka
   ja luba võitluses hüüda. Pärast võitu ava R.yl.dialoog(K, bossi id): need dialoogid on kirjas nagu külarahval (npc = bossi id). */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};

/* ---------- Tegelased. ala ja koht: kus seisab; teenused: mida L.ava() avab; kui: millal seal on ---------- */
L.tegelased = {
  ell: { nimi: 'Ell the Rememberer', amet: 'rememberer', vanus: 71, ala: 'kyla', koht: 'sein', teenused: ['mall'],
    kirjeldus: 'Knits every dead person’s name into a glove pattern. Recognises things no one else knows, and lifts curses.' },
  laas: { nimi: 'Laas the Blind Smith', amet: 'smith', vanus: 52, ala: 'kyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Cannot see, but hears from the iron whose hands it has been in. Forges, melts and mends.' },
  rein: { nimi: 'Hiiu Rein', amet: 'trader', vanus: 38, ala: 'kyla', koht: 'pood', teenused: ['pood', 'pors'],
    kirjeldus: 'A Hiiumaa man who came to the island to trade and can no longer get away. Makes jokes when he starts to be afraid.' },
  holst: { nimi: 'Pastor Holst', amet: 'pastor', vanus: 63, ala: 'kyla', koht: 'mardituba', teenused: [],
    kirjeldus: 'A pastor without a church. Answers every question except the one you asked.' },
  viiu: { nimi: 'Viiu the Healer', amet: 'healer', vanus: 29, ala: 'kyla', koht: 'saun', teenused: ['ravi'],
    kirjeldus: 'Brews draughts and wastes no words. Buried her husband herself, and by name, the last to do so on the whole island.' },
  tonis: { nimi: 'Tõnis', amet: 'manor servant', vanus: 24, ala: 'kyla', koht: 'saun', teenused: [], kui: { on: ['peatykk1_labi'] },
    kirjeldus: 'Ran away from the manor. Looks down when you look him in the eye.' },
  miina: { nimi: 'Miina', amet: 'child', vanus: 8, ala: 'kyla', koht: 'kaev', teenused: [],
    kirjeldus: 'Does not speak. With charcoal she draws one and the same red line above the sea.' },
  jupp: { nimi: 'Jupp', amet: 'kratt', vanus: 0, ala: 'kyla', koht: 'kaev', teenused: [],
    kirjeldus: 'A broom, a pot and a cartwheel. Demands work. Picks up thalers and carries goods to the village.' },
  jaen: { nimi: 'Jaen the Boatman', amet: 'boatman', vanus: 0, ala: 'kyla', koht: 'sild', teenused: [], kui: { ei: ['jaen_laks'] },
    kirjeldus: 'Brings people to the island. Never goes further than the shore. No one remembers him younger.' },
  kylamees: { nimi: 'Mihkel of Koidu', amet: 'farmer', vanus: 47, ala: 'kyla', koht: 'kaev', teenused: [], kirjeldus: 'Says the village is small but whole. Says it every day.' },
  kylanaine: { nimi: 'Tiiu of Koidu', amet: 'farmwife', vanus: 44, ala: 'kyla', koht: 'elli_maja', teenused: [], kirjeldus: 'A farmwife who came from Allika. Her dowry was a bucket.' },
  kylamees2: { nimi: 'Old Siim', amet: 'fisherman', vanus: 66, ala: 'kyla', koht: 'sild', teenused: [], kirjeldus: 'Went to sea every day before the plague. Now he mends nets that are whole.' },
  mina: { nimi: '{nimi}', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  jutustaja: { nimi: '', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  labidamees: { nimi: 'Spademan', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  ussikuningas: { nimi: 'Serpent King', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  suurtamm: { nimi: 'Great Oak', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  tuhaparun: { nimi: 'Ash Baron', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  vanapaike: { nimi: 'Old Sun', amet: '', vanus: 0, teenused: [], kirjeldus: '' }
};

/* ---------- Peatükid: tiitelkaart alguses ja kokkuvõte pärast lõppu ---------- */
L.peatykid = [
  { nr: 1, yl: 'nimeta', nimi: 'Nameless Graves',
    tekst: 'In the summer of 1710 one man dug three hundred and twelve graves. At the last one the pastor began to write down the name. By the third letter both of them had forgotten it.',
    kokkuvote: 'The dead are coming home, because no one knows their names or how to send them back. On the first page of the church book there are seven lines that have been scraped away with a knife.' },
  { nr: 2, yl: 'kroon', nimi: 'The Stolen Crown',
    tekst: 'The bog always gave everything back: a spade, a boot, a stray cow. Then something was taken from the bog, and now it gives nothing back any more.',
    kokkuvote: 'On the scraped page were the names of seven people. When they were written down, someone stirred under the ground. When they were scraped away, it fell silent. What those seven did, the stones in the grove know.' },
  { nr: 3, yl: 'hiis', nimi: 'The Silent Grove',
    tekst: 'No birds sing in the grove. The old people say the birds are listening. What they are listening to, no one says.',
    kokkuvote: 'Seven people gave away their names to put to sleep the one who lies beneath the crater. Six went down. The seventh did not come.' },
  { nr: 4, yl: 'parun', nimi: 'The Man Who Wanted to Be Remembered',
    tekst: 'In the manor the master’s name is on every spoon. On the forks too. On the dog’s collar too. The dog’s name is nowhere.',
    kokkuvote: 'The baron opened the grave to dig sky-iron from it. Ever since, someone has been calling names at night. The baron wrote them down. The last name in the book is yours.' },
  { nr: 5, yl: 'paike', nimi: 'The Sun’s Grave',
    tekst: 'Snow never lay at the bottom of the crater. Everyone knew that. No one asked who was so warm down there.',
    kokkuvote: 'It was not evil. It had called everyone, and no one had called it.' }
];

/* ---------- Ülesanded. alguses: 1 = käsil kohe mängu algusest. Kogemuse suurus: põhilugu umbes terve tase, kõrvallugu umbes kolmandik ---------- */
const PEA = L.PEA = [0, 500, 1700, 4000, 8500, 20000, 30000, 41000, 55000], KORV = L.KORV = [0, 140, 500, 1200, 2600, 5000, 10000, 14000, 18000];      // indeks on peatüki number
const yl = L.ylesanded = {};
yl.nimeta = { nimi: 'Nameless Graves', peatykk: 1, pea: 1, alguses: 1, etapid: [
  { id: 'kylla', tekst: 'Go up from the shore to Koidu village.', siht: { k: 'joua', ala: 'kyla' } },
  { id: 'ell', tekst: 'Talk to Ell the Rememberer. She sits under the wall of gloves.', siht: { k: 'raagi', npc: 'ell' } },
  { id: 'holst', tekst: 'Ask Pastor Holst where the church book is.', siht: { k: 'raagi', npc: 'holst' } },
  { id: 'magi', tekst: 'Go through the Empty Farms to Plague Hill.', siht: { k: 'joua', ala: 'katkumagi' } },
  { id: 'haud', tekst: 'Find a small grave on Plague Hill with a doll on it.', siht: { k: 'loe', kiri: 'nukk' } },
  { id: 'raamat', tekst: 'Find the church book in St Martin’s Church and read it.', siht: { k: 'loe', kiri: 'kirikuraamat' } },
  { id: 'labidamees', tekst: 'Defeat the Spademan in the crypt under the church. He is looking for his daughter’s name. If you know it, call it out during the fight.', lyhi: 'Defeat the Spademan in the crypt under the church.', siht: { k: 'tapa', t: 'labidamees', n: 1 } },
  { id: 'tagasi', tekst: 'Take the church book to Pastor Holst.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[1], taaler: 120, ese: 'u:meelitu_solg' } };
yl.kroon = { nimi: 'The Stolen Crown', peatykk: 2, pea: 1, etapid: [
  { id: 'viiu', tekst: 'Talk to Viiu the healer. There are snakes in the village well.', siht: { k: 'raagi', npc: 'viiu' } },
  { id: 'tonis', tekst: 'Talk to Tõnis, who is ill. He is lying by the sauna.', siht: { k: 'raagi', npc: 'tonis' } },
  { id: 'kyla', tekst: 'Go through Misty Bog to the Drowned Village.', siht: { k: 'joua', ala: 'uppunud' } },
  { id: 'torn', tekst: 'By the bell tower of the Drowned Village, find the chest where Tõnis hid the crown.', lyhi: 'By the bell tower of the Drowned Village, find the chest with the crown.', siht: { k: 'loe', kiri: 'krooni_varrukas' } },
  { id: 'pesa', tekst: 'Take the crown to the Serpent King’s den.', siht: { k: 'joua', ala: 'ussipesa' } },
  { id: 'ussikuningas', tekst: 'Defeat the Serpent King. A child once gave him a name. Look for it in a lullaby and in an old milk bowl.', lyhi: 'Defeat the Serpent King.', siht: { k: 'tapa', t: 'ussikuningas', n: 1 } },
  { id: 'tagasi', tekst: 'Go to Pastor Holst with the crown and read the scraped page.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[2], taaler: 300, ese: 'u:ussikroon' } };
yl.hiis = { nimi: 'The Silent Grove', peatykk: 3, pea: 1, etapid: [
  { id: 'laas', tekst: 'Talk to Laas the smith. He knows how to get into the grove.', siht: { k: 'raagi', npc: 'laas' } },
  { id: 'mets', tekst: 'Go through Crow Wood to the Silent Grove.', siht: { k: 'joua', ala: 'hiis' } },
  { id: 'kohus', tekst: 'Read the court paper by the old pyre.', siht: { k: 'loe', kiri: 'kohtuprotokoll' } },
  { id: 'kivi', tekst: 'Read the seventh stone. The Serpent King’s crown helps you read the old writing.', lyhi: 'Read the seventh stone.', siht: { k: 'loe', kiri: 'kivi_7' } },
  { id: 'juured', tekst: 'Go down under the roots of the Great Oak.', siht: { k: 'joua', ala: 'juured' } },
  { id: 'suurtamm', tekst: 'Defeat the Great Oak. Beneath it lie the ashes of the keeper of the grove. Her name has stayed on a ribbon and in the song of a stump.', lyhi: 'Defeat the Great Oak.', siht: { k: 'tapa', t: 'suurtamm', n: 1 } },
  { id: 'tagasi', tekst: 'Talk to Ell.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: PEA[3], taaler: 700, ese: 'u:himot_myts' } };
yl.parun = { nimi: 'The Man Who Wanted to Be Remembered', peatykk: 4, pea: 1, etapid: [
  { id: 'tonis', tekst: 'Talk to Tõnis. He served at the manor and knows the house.', siht: { k: 'raagi', npc: 'tonis' } },
  { id: 'mois', tekst: 'Go through the Manor Park to Ash Manor.', siht: { k: 'joua', ala: 'mois' } },
  { id: 'markmik', tekst: 'Find the baron’s notebook in the manor library and read it.', siht: { k: 'loe', kiri: 'paruni_markmik' } },
  { id: 'rauakoda', tekst: 'Go to the Ironworks.', siht: { k: 'joua', ala: 'rauakoda' } },
  { id: 'tuhaparun', tekst: 'Defeat the Ash Baron. Do not call his name, it makes him stronger. Break the three name plates.', lyhi: 'Defeat the Ash Baron. Break the three name plates, do not call his name.', siht: { k: 'tapa', t: 'tuhaparun', n: 1 } },
  { id: 'raamat', tekst: 'In the Hall of Names, read the baron’s book of names.', siht: { k: 'loe', kiri: 'nimede_raamat' } },
  { id: 'tagasi', tekst: 'Take the book of names to Pastor Holst.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: PEA[4], taaler: 1500, ese: 'u:ihalemb_kindad' } };
yl.paike = { nimi: 'The Sun’s Grave', peatykk: 5, pea: 1, etapid: [
  { id: 'jaen', tekst: 'Talk to Jaen the boatman at the village jetty. Ask who the seventh was.', lyhi: 'Ask Jaen the boatman who the seventh was.', siht: { k: 'raagi', npc: 'jaen' } },
  { id: 'sulg', tekst: 'Go through the Ironworks and the Mine to the Seal of the Seven.', siht: { k: 'joua', ala: 'sulg' } },
  { id: 'kivid', tekst: 'Read what is written by the six name stones.', siht: { k: 'loe', kiri: 'sule_kiri' } },
  { id: 'tyhi', tekst: 'Look at the empty place where the seventh should have stood.', siht: { k: 'loe', kiri: 'tyhi_koht' } },
  { id: 'haud', tekst: 'Go to the Sun’s Grave.', siht: { k: 'joua', ala: 'haud' } },
  { id: 'vanapaike', tekst: 'Hold out until the Old Sun falls silent. If you know the names of the Seven, call them: each name quiets it for a moment.', lyhi: 'Hold out until the Old Sun falls silent.', siht: { k: 'tapa', t: 'vanapaike', n: 1 } },
  { id: 'otsus', tekst: 'Talk to the Old Sun and decide.', siht: { k: 'lipp', lipp: 'lopp' } } ],
  tasu: { xp: PEA[5], taaler: 3000 } };

/* Kõrvalülesanded. andja: kellelt algab */
yl.volg = { nimi: 'The Boatman’s Debt', peatykk: 1, andja: 'jaen', alguses: 1, etapid: [
  { id: 'alla', tekst: 'Jaen gave you a girl’s coin. The girl stands deep underground in a row of stone figures, the smallest of them. It is a long way there.', lyhi: 'Take the coin to the stone girl deep underground.', siht: { k: 'kasuta', obj: 'unne_kuju' } },
  { id: 'tagasi', tekst: 'Tell Jaen what the small statue already had in its palm.', siht: { k: 'raagi', npc: 'jaen' } } ],
  tasu: { xp: KORV[5], ese: 'u:paadimeheraha' } };
yl.sona = { nimi: 'The Missing Word', peatykk: 1, andja: 'miina', etapid: [
  { id: 'j1', tekst: 'Miina left a charcoal drawing by the well. Look at it.', siht: { k: 'loe', kiri: 'joonis_1' } },
  { id: 'j2', tekst: 'Jupp took the second picture to the Empty Farms and nailed it to a kennel.', lyhi: 'The second picture is on a kennel in the Empty Farms.', siht: { k: 'loe', kiri: 'joonis_2' } },
  { id: 'j3', tekst: 'The third picture is in the Drowned Village, where the roofs rise out of the water.', lyhi: 'The third picture is in the Drowned Village, by the roofs.', siht: { k: 'loe', kiri: 'joonis_3' } },
  { id: 'j4', tekst: 'The fourth picture is in the Silent Grove, by the quiet tree.', siht: { k: 'loe', kiri: 'joonis_4' } },
  { id: 'j5', tekst: 'The fifth picture is in the music room of Ash Manor.', siht: { k: 'loe', kiri: 'joonis_5' } },
  { id: 'miina', tekst: 'Take the five pictures to Miina and lay them out in a row in front of her.', siht: { k: 'raagi', npc: 'miina' } } ],
  tasu: { xp: KORV[4], ese: 'u:unne_sormus' } };
yl.koputaja = { nimi: 'Who Is Knocking', peatykk: 1, andja: 'viiu', etapid: [
  { id: 'haud', tekst: 'Find Andres’s grave on Plague Hill. It is the only fresh grave with a name on its cross.', lyhi: 'Find Andres’s fresh grave on Plague Hill.', siht: { k: 'loe', kiri: 'andrese_haud' } },
  { id: 'viiu', tekst: 'Tell Viiu what you saw at the grave.', siht: { k: 'raagi', npc: 'viiu' } },
  { id: 'kindad', tekst: 'Take Andres’s gloves to his cross.', siht: { k: 'kasuta', obj: 'andrese_rist' } },
  { id: 'ohtu', tekst: 'Ask Viiu whether anyone has knocked again.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[1], ese: 'u:koidusolg' } };
yl.nali = { nimi: 'A Hiiumaa Man Goes to Heaven', peatykk: 1, andja: 'rein', etapid: [
  { id: 'tynn', tekst: 'By the shipwreck on Seal Shore, look for what is left of Priit, Rein’s friend.', lyhi: 'By the wreck on Seal Shore, look for what is left of Priit.', siht: { k: 'loe', kiri: 'priidu_tynn' } },
  { id: 'rein', tekst: 'Tell Rein the end of the joke.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[1], ese: 'u:verevend' } };
yl.mesi = { nimi: 'Telling the Bees', peatykk: 1, andja: 'viiu', etapid: [
  { id: 'taru', tekst: 'In the Empty Farms, find the beehive of Kaarel of Männi and tell the bees that their master is dead.', lyhi: 'In the Empty Farms, find the beehive of Kaarel of Männi.', siht: { k: 'kasuta', obj: 'manni_taru' } },
  { id: 'haud', tekst: 'The bees flew to Plague Hill. See which grave they settled on.', lyhi: 'On Plague Hill, see which grave the bees settled on.', siht: { k: 'loe', kiri: 'kaarli_haud' } },
  { id: 'viiu', tekst: 'Tell Viiu what the bees did.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[1], taaler: 60, mark: 'manni' } };
yl.leib = { nimi: 'The Bread Starter', peatykk: 1, andja: 'rein', etapid: [
  { id: 'astja', tekst: 'In the Empty Farms, look for the dough tub of Allika farm. There may still be living starter in it.', lyhi: 'In the Empty Farms, look for the dough tub of Allika farm.', siht: { k: 'kasuta', obj: 'leivaastja' } },
  { id: 'rein', tekst: 'Take the starter to Rein.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[1], taaler: 40, mark: 'allika' } };
yl.vaen = { nimi: 'Over One Cow', peatykk: 1, andja: 'laas', etapid: [
  { id: 'piirikivi', tekst: 'In the Empty Farms, find the boundary well. The masters of Karja and Hundi are arguing beside it.', lyhi: 'In the Empty Farms, find the boundary well.', siht: { k: 'loe', kiri: 'piirikivi' } },
  { id: 'laut', tekst: 'In the cowshed of Karja farm, find out where the milk went.', siht: { k: 'loe', kiri: 'karja_laut' } },
  { id: 'kauss', tekst: 'From the cowshed a child’s tracks led into the bog. In the Serpent King’s den, find the bowl the milk was poured into.', lyhi: 'Find the milk bowl in the Serpent King’s den.', siht: { k: 'loe', kiri: 'piimakauss' } },
  { id: 'lepitus', tekst: 'Go to the boundary well with the bowl and tell both men who drank the milk.', lyhi: 'Take the bowl to the boundary well and tell them who drank the milk.', siht: { k: 'kasuta', obj: 'piirikivi_kauss' } },
  { id: 'laas', tekst: 'Talk to Laas.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[2], taaler: 120, mark: 'karja' } };
yl.mardid = { nimi: 'Mummers at the Gate', peatykk: 2, andja: 'ell', etapid: [
  { id: 'mask', tekst: 'In the Empty Farms, look for the mummer’s mask of Märt of Nurme. The first line of the song is inside it.', lyhi: 'In the Empty Farms, look for the mummer’s mask of Märt of Nurme.', siht: { k: 'loe', kiri: 'mardilaul' } },
  { id: 'varav', tekst: 'Go to the gate of Koidu village and sing the mummers in.', siht: { k: 'kasuta', obj: 'mardivarav' } },
  { id: 'ell', tekst: 'Talk to Ell.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[2], ese: 'u:mardimask' } };
yl.pruut = { nimi: 'The Third Time of Asking', peatykk: 2, andja: 'holst', etapid: [
  { id: 'teade', tekst: 'In St Martin’s Church, read whose wedding was never held.', siht: { k: 'loe', kiri: 'pruudi_teade' } },
  { id: 'kantsel', tekst: 'Step into the pulpit and call the couple’s banns for the third time.', siht: { k: 'kasuta', obj: 'kantsli_hoige' } },
  { id: 'holst', tekst: 'Talk to Pastor Holst.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: KORV[2], ese: 'u:pruudikroon' } };
yl.kaksikud = { nimi: 'Two Gloves, One Pattern', peatykk: 2, andja: 'ell', etapid: [
  { id: 'kiri', tekst: 'In the Empty Farms, look for the chest of Saare farm and read the twins’ letter.', lyhi: 'Find the chest of Saare farm and read the twins’ letter.', siht: { k: 'loe', kiri: 'saare_kiri' } },
  { id: 'haud', tekst: 'Go to Plague Hill and say the right name at the grave of the Saare twin.', siht: { k: 'kasuta', obj: 'saare_haud' } },
  { id: 'ell', tekst: 'Talk to Ell.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[2], taaler: 100, mark: 'saare' } };
yl.syda = { nimi: 'A Heart for the Kratt', peatykk: 2, andja: 'jupp', etapid: [
  { id: 'oun', tekst: 'Jupp says an apple has a heart. Take an apple from the village orchard.', siht: { k: 'kasuta', obj: 'oun' } },
  { id: 'kyynal', tekst: 'Jupp says a candle has a heart. Take a candle from the altar of St Martin’s Church.', lyhi: 'Take a candle from the altar of St Martin’s Church.', siht: { k: 'kasuta', obj: 'kyynal' } },
  { id: 'tamm', tekst: 'Jupp says a tree has a heart. Among the roots of the Oak, by the wall of axes, take a piece of heartwood.', lyhi: 'Take a piece of heartwood from the roots of the Oak.', siht: { k: 'kasuta', obj: 'tammesyda' } },
  { id: 'villem', tekst: 'Jupp is still waiting for his master, Villem of Nurme. Find out in the Empty Farms what became of him.', lyhi: 'Find out in the Empty Farms what became of Villem of Nurme.', siht: { k: 'loe', kiri: 'nurme_villem' } },
  { id: 'jupp', tekst: 'Take Jupp a bucket.', siht: { k: 'raagi', npc: 'jupp' } } ],
  tasu: { xp: KORV[3], ese: 'u:hobunael' } };
yl.solg = { nimi: 'The Nameless Brooch', peatykk: 2, andja: 'laas', etapid: [
  { id: 'nutt', tekst: 'Take the brooch with you and quiet ten mourners. They are on Plague Hill and in the church.', lyhi: 'Quiet ten mourners on Plague Hill or in the church.', siht: { k: 'tapa', t: 'leinaja', n: 10 } },
  { id: 'laas', tekst: 'Let Laas listen to the brooch again.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[2], taaler: 80, mark: 'luige' } };
yl.kell = { nimi: 'The Bog Bell', peatykk: 2, andja: 'holst', etapid: [
  { id: 'paevik', tekst: 'In the Drowned Village, find the bell tower and read the bell-ringer’s notes.', siht: { k: 'loe', kiri: 'kellamehe_paevik' } },
  { id: 'kell', tekst: 'In Misty Bog, find the bell that sank there and read its inscription.', siht: { k: 'loe', kiri: 'raba_kell' } },
  { id: 'loo', tekst: 'Ring the bog bell.', siht: { k: 'kasuta', obj: 'raba_kella_loo' } },
  { id: 'holst', tekst: 'Tell Holst what the bell said.', siht: { k: 'raagi', npc: 'holst' } } ],
  tasu: { xp: KORV[2], ese: 'u:kellanoor' } };
yl.arst = { nimi: 'The Plague Doctor’s Prescription', peatykk: 2, andja: 'viiu', etapid: [
  { id: 'leht1', tekst: 'Find the doctor’s first page by the lime pit on Plague Hill.', siht: { k: 'loe', kiri: 'arst_1' } },
  { id: 'leht2', tekst: 'Find the doctor’s second page by the bog-keeper’s hut in Misty Bog.', siht: { k: 'loe', kiri: 'arst_2' } },
  { id: 'leht3', tekst: 'In the end the doctor was called to the manor. Find his third page in the kitchen of Ash Manor.', lyhi: 'Find the doctor’s third page in the kitchen of Ash Manor.', siht: { k: 'loe', kiri: 'arst_3' } },
  { id: 'viiu', tekst: 'Take the prescription to Viiu.', siht: { k: 'raagi', npc: 'viiu' } } ],
  tasu: { xp: KORV[4], ese: 'u:katkunokk' } };
yl.karjus = { nimi: 'Eleven Lambs', peatykk: 3, andja: 'laas', etapid: [
  { id: 'pulk', tekst: 'In Crow Wood, look for the old shepherd’s tally stick. The lambs’ names are cut into it.', lyhi: 'In Crow Wood, look for the old shepherd’s tally stick.', siht: { k: 'loe', kiri: 'karjuse_pulk' } },
  { id: 'hyya', tekst: 'Go to the shepherd’s stone in Crow Wood and call the lambs home by name.', lyhi: 'At the shepherd’s stone, call the lambs home by name.', siht: { k: 'kasuta', obj: 'karjakivi' } },
  { id: 'laas', tekst: 'Talk to Laas.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[3], ese: 'u:toivelemb_voo' } };
yl.kivid = { nimi: 'The Stones of the Seven', peatykk: 3, andja: 'laas', etapid: [
  { id: 'kivid', tekst: 'Read all seven standing stones in the grove.', siht: { k: 'leia', asi: 'kivikiri', n: 7 } },
  { id: 'ohver', tekst: 'Read what is written on the offering stone.', siht: { k: 'loe', kiri: 'ohvrikivi' } },
  { id: 'ell', tekst: 'Ask Ell how a long story used to be knitted short.', siht: { k: 'raagi', npc: 'ell' } } ],
  tasu: { xp: KORV[3], ese: 'u:silmakivi' } };
yl.myts = { nimi: 'The Nameless Cap', peatykk: 4, andja: 'laas', etapid: [
  { id: 'hundid', tekst: 'Follow the wolf trail with the cap: defeat fifteen werewolves. They are in Crow Wood.', lyhi: 'Defeat fifteen werewolves in Crow Wood.', siht: { k: 'tapa', t: 'libahunt', n: 15 } },
  { id: 'pilt', tekst: 'In Crow Wood, by the mouth of the wolf cave, find the boulder with an old picture on it.', lyhi: 'In Crow Wood, find the boulder with a picture by the wolf cave.', siht: { k: 'loe', kiri: 'kaljupilt' } },
  { id: 'laas', tekst: 'Tell Laas what was in the picture.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[3], taaler: 300, mark: 'kivi' } };
yl.vend = { nimi: 'Tõnis’s Brother', peatykk: 4, andja: 'tonis', etapid: [
  { id: 'nimekiri', tekst: 'Find the casting list in the Ironworks and see what became of Juhan.', siht: { k: 'loe', kiri: 'valunimekiri' } },
  { id: 'juhan', tekst: 'Find number 31, Iron Juhan, in the Ironworks and put an end to his work.', lyhi: 'Find Iron Juhan in the Ironworks and put an end to his work.', siht: { k: 'tapa', t: 'raudjuhan', n: 1 } },
  { id: 'katel', tekst: 'Look at the boiler lid that was left by the great furnaces.', siht: { k: 'loe', kiri: 'juhani_kaas' } },
  { id: 'tonis', tekst: 'Take Juhan’s words to Tõnis.', siht: { k: 'raagi', npc: 'tonis' } } ],
  tasu: { xp: KORV[4], ese: 'u:vargakapp' } };
yl.vaht = { nimi: 'The Last Watchman', peatykk: 4, andja: 'rein', etapid: [
  { id: 'kask', tekst: 'Read the watch order on the iron gate of the Manor Park.', siht: { k: 'loe', kiri: 'vahi_kask' } },
  { id: 'kell', tekst: 'The watchman is waiting for the morning bell. Ring the fallen bell in St Martin’s Church.', lyhi: 'Ring the fallen bell in St Martin’s Church.', siht: { k: 'kasuta', obj: 'koidukella_loo' } },
  { id: 'ryy', tekst: 'Go back to the iron gate of the Manor Park.', siht: { k: 'kasuta', obj: 'vahi_ryy' } },
  { id: 'rein', tekst: 'Take Rein three thalers.', siht: { k: 'raagi', npc: 'rein' } } ],
  tasu: { xp: KORV[4], taaler: 1, ese: 'u:manivald_ryy' } };
yl.alasi = { nimi: 'The Nameless Gloves', peatykk: 5, andja: 'laas', etapid: [
  { id: 'raud', tekst: 'Go to the great furnaces in the Ironworks and put your gloved hand into the white iron.', lyhi: 'Put your gloved hand into the white iron in the Ironworks.', siht: { k: 'kasuta', obj: 'valge_raud' } },
  { id: 'laas', tekst: 'Tell Laas what the iron said.', siht: { k: 'raagi', npc: 'laas' } } ],
  tasu: { xp: KORV[4], tooraine: { taevas: 2 } } };
/* Bossi nime otsimine: hakkab ise, kui esimene nimetükk on loetud, ja juhatab järgmise kirja juurde (siht 'nimi', vt yl.js). Kelle nimi see on, öeldakse alles siis, kui tähed on koos */
const nimeYl = (boss, ptk, nimi, tekst, lopp, tasu) => { yl['nimi_' + boss] = { nimi, peatykk: ptk, etapid: [
  { id: 'otsi', tekst, lyhi: 'Known: {tahed:' + boss + '}. Find the missing letters.', siht: { k: 'nimi', boss } }, { id: 'hyya', tekst: lopp, lyhi: 'Call out in the fight: {tahed:' + boss + '}!', siht: { k: 'tapa', t: boss, n: 1 } } ], tasu: Object.assign({ xp: Math.round(KORV[ptk] / 2), ese: 'h2' }, tasu) }; };
nimeYl('labidamees', 1, 'Whose name is this?', 'Of the name sewn in red yarn you can read {tahed:labidamees}. Find the missing letters.', 'The name is {tahed:labidamees}. The Spademan is looking for it: call it out during the fight.', { taaler: 40 });
nimeYl('ussikuningas', 2, 'The name at the end of a song', 'Of someone’s name you can read {tahed:ussikuningas}. Find the missing letters.', 'The name is {tahed:ussikuningas}. That is what a child called the Serpent King: call it out during the fight.', { taaler: 80 });
nimeYl('suurtamm', 3, 'The crossed-out name', 'Of the grove keeper’s name you can read {tahed:suurtamm}. Find the missing letters.', 'The name is {tahed:suurtamm}. The Great Oak remembers her: call it out during the fight.', { taaler: 120 });

/* ---------- Seitse: kust tuleb eseme omaniku nimi. Kuni nimi puudub K.edu.nimed hulgast, on ese „Nimetu …" ---------- */
L.seitse = {
  himot_myts: { nimi: 'Himot', amet: 'hunter', kivi: 'kivi_1', yl: 'myts' },
  manivald_ryy: { nimi: 'Manivald', amet: 'fighter', kivi: 'kivi_2', yl: 'vaht' },
  toivelemb_voo: { nimi: 'Toivelemb', amet: 'shepherd', kivi: 'kivi_3', yl: 'karjus' },
  ihalemb_kindad: { nimi: 'Ihalemb', amet: 'smith', kivi: 'kivi_4', yl: 'alasi' },
  meelitu_solg: { nimi: 'Meelitu', amet: 'mourner', kivi: 'kivi_5', yl: 'solg' },
  unne_sormus: { nimi: 'Unne', amet: 'girl', kivi: 'kivi_6', yl: 'sona' },
  kaukomeel_saapad: { nimi: 'Kaukomeel', amet: 'boatman', kivi: 'kivi_7', yl: 'paike' }
};

/* ---------- Bossid. tekst… on üks lühike lõik; voitluses: read, mida ta võitluse ajal ütleb (juhuslikult, umbes iga 12 s järel) ---------- */
L.bossid = {
  labidamees: { nimi: 'Spademan', toeline: 'Liisu', kelle: 'his daughter’s name', vihjed: ['kirikuraamat', 'nukk', 'kellamehe_kiri', 'koidukell'], lippVaba: 'liisu_vaba', lippRaud: 'liisu_raud',
    tekstEnne: '“Three hundred and twelve graves. There is room for one more. But first tell me what she was called.”',
    tekstHyyd: 'The spade stops in mid-air. “Liisu,” he says. “That’s how I called her in to eat.”',
    tekstParast: 'He sits down on the edge of a grave and rubs the small of his back. The working day is over. The spade stays standing in the soil.',
    voitluses: ['“Stand still. I’m measuring.”', '“Deep. They all want it deep.”', '“The wife of Nurme farm. Mihkel of Nurme. Triin of Nurme.”', '“She had a doll. She had… she had a name.”', '“The soil is damp. Good digging.”', '“Don’t you lie there without a name too.”'] },
  ussikuningas: { nimi: 'Serpent King', toeline: 'Piimasuu', kelle: 'the name a child gave him', vihjed: ['hallilaul', 'krooni_varrukas', 'piimakauss'], lippVaba: 'piimasuu_vaba', lippRaud: 'piimasuu_raud',
    tekstEnne: '“I knew the rim of the bowl. I drank and did not look up. I do not do that any more.”',
    tekstHyyd: 'The great head sinks low. The tongue flicks through the air once, as if searching for the smell of milk.',
    tekstParast: 'The snake lays his head down beside the bowl. He does not look at the crown.',
    voitluses: ['“Your boots smell of the manor.”', '“The hand that gave was small. The hand that took was big.”', '“The bog does not scream. The bog waits.”', '“All snakes hear me. I listen to one child.”', '“For sixty-five years I kept the bowl clean.”'] },
  suurtamm: { nimi: 'Great Oak', toeline: 'Maret', kelle: 'the name of the keeper of the grove', vihjed: ['kohtuprotokoll', 'lint', 'kannulaul', 'kongi_sein'], lippVaba: 'maret_vaba', lippRaud: 'maret_raud',
    tekstEnne: 'All the leaves turn towards you at once. Inside the tree a woman says: “Someone with an axe again.”',
    tekstHyyd: 'The branches stop in mid-air. “Who said that?” asks the tree. “Who said that?”',
    tekstParast: 'The roots let go of the earth. Inside the tree someone breathes out, for the first time in fifty-nine years.',
    voitluses: ['“A hundred axes. Not one spade.”', '“What did I do? I watered.”', '“Ash is good for the soil. Thank you.”', '“They wrote: witch. They wrote nothing more.”', '“Stand quietly. The tree stands too.”'] },
  tuhaparun: { nimi: 'Ash Baron', taisnimi: 'Reinhold von Aschenfeldt', toeline: 'Reinhold', kelle: 'the name that is everywhere here', vihjed: ['purskkaev', 'paruni_markmik'], poorab: 1, lippVaba: 'reinhold_vaba', lippRaud: 'reinhold_raud',
    tekstEnne: '“Do not introduce yourself, it does not matter. Who I am, you can read on the wall.”',
    tekstHyyd: '“Yes,” says the baron. “More. Louder.” The iron on his chest turns white.',
    tekstParast: 'The iron cools. The face inside it looks around as if it had woken in a strange house.',
    tahvlid: ['“One plate may fall. Everyone knows who I am.”', '“Reinhold von… Reinhold von… Read it out. Someone, read it out!”', '“Whose hall is this? Who let me in here?”'],
    voitluses: ['“I am staying. You are passing through.”', '“Iron is not buried.”', '“Say my name. No matter how. Even in anger.”', '“My father’s portrait burned. Now I have no father.”', '“Belong to someone who will be remembered. It is a great honour.”'] },
  vanapaike: { nimi: 'Old Sun', toeline: null, kelle: 'the name no one says', vihjed: [], lippVaba: null, lippRaud: null,
    tekstEnne: 'Someone huge is under the ground. It is not evil. It is groping in the dark, and you are what came to hand.',
    tekstHyyd: '“No. I have already tried that.”',
    tekstParast: 'It falls silent. The cracks in it glow like coals that no one has fed for a long time.',
    jargud: [
      { nimi: 'The Crust', tekst: '“…Mihkel? …Ann? Is anyone there?”' },
      { nimi: 'The Caller', tekst: '“STONE! RIVER! CHILD! COME, ALL OF YOU! WHICH OF YOU AM I?”' },
      { nimi: 'The Empty Place', tekst: '“{nimi},” it says. “{nimi}. {nimi}.” Three times, just as on that night.' } ],
    voitluses: ['“Liisu? No. Liisu was small.”', '“Am I the one who is striking you?”', '“I called the stone a stone, and the stone was content.”', '“They all ran. You are standing.”', '“Reinhold? No. Twice no.”', '“There is one empty place here. I do not fit in it.”', '“One word is warmer than the others. I keep it in my hand.”'] },
  /* Põhjatu kaevu boss. Tema nimi on kangelase enda nimi (omaNimi: 1), seda ei ole vaja otsida */
  vari: { nimi: 'Your shadow', toeline: null, omaNimi: 1, kelle: 'the name you know best', vihjed: [], lippVaba: null, lippRaud: null,
    tekstEnne: 'This is you. More exactly, the one who stayed at home on the night you were called.',
    tekstHyyd: '“Yes?” says the shadow in your voice, and lowers its hand.',
    tekstParast: 'It sits down the way you sit down when you are tired. Then you have one shadow again.',
    voitluses: ['“You could have stayed asleep.”', '“The porridge is warm at home. I left some for you.”', '“At the third call I rolled over and slept on.”', '“Has anyone there said thank you to you?”', '“One of us was right. I don’t know yet which.”'] }
};

/* ---------- Proloog: paat. Mängitakse pärast kangelase loomist ---------- */
L.proloog = [
  ['jutustaja', 'In the night someone called you by name. Three times. You got up, pulled on your boots and went down to the shore.'],
  ['jutustaja', 'A boat was waiting on the shore. The man in the boat did not ask where you wanted to go.'],
  ['jaen', 'Sit in the middle. At first everyone sits at the edge.'],
  ['jaen', 'Loojasaar. We’ll be there in an hour. Or tomorrow. Over there it no longer makes any difference.'],
  ['jaen', 'What are you called?'],
  ['mina', '{nimi}.'],
  ['jaen', '{nimi}. Hold it in your fist like a coin. Names get lost here.'],
  ['jaen', 'And if someone calls you at night, don’t answer before the third time. The dead call twice. They have no breath for a third.'],
  ['mina', 'I was called three times.'],
  ['jutustaja', 'The boatman pulls at the oars several times before he answers.'],
  ['jaen', 'Yes. I know.'],
  ['jaen', 'I don’t take a fare. You take this coin instead. It belongs to a girl. When you reach her, give it back.'],
  ['mina', 'Where will I find her?'],
  ['jaen', 'Below. The others stand there in a row, she is the smallest. Everyone gets there in the end.'],
  ['jutustaja', 'The sky is grey. It grows neither dark nor light. Then the bottom of the boat touches stones.']
];
/* Kangelase loomise kaardid Jaeni silmade läbi */
L.loomine = {
  klassi_kysimus: 'The boatman looks at your hands.',
  klass: {
    sulane: { lause: '“These hands have threshed other people’s grain. There is grain standing here too. Only the farmers are gone.”', lugu: 'Twenty years in other people’s barns. You never got land of your own, but you did get a strong back.' },
    kytt: { lause: '“You are looking at the shore, not at me. A hunter. Good. There are more tracks here than there are those who made them.”', lugu: 'You can follow a trail even in the dark, and you know when a forest is too quiet. It is too quiet here.' },
    noid: { lause: '“You are muttering to yourself. If it’s about the sea, thank you. If it’s about me, it’s too late.”', lugu: 'Back home people feared your words and still came to ask for help, in the evening, by the back door.' }
  },
  nime_kysimus: '“What are you called?”',
  karm: { nimi: 'One life', tekst: 'If you die, you do not come back. Your name goes on Ell’s wall of gloves.' }
};
/* Raskused avanevad pärast lõppu */
L.raskused = [
  { nimi: 'Time of souls', tekst: 'The dead come home and wait to be sent back by name.' },
  { nimi: 'Time of hunger', tekst: 'The year 1696 comes back. That year people threshed empty straw, and everything that moved, moved towards food.' },
  { nimi: 'Time of plague', tekst: 'The summer of 1710. The graves are open and no one has time any more to ask who you are.' }
];

/* ---------- Lõpud. enne: jutt enne valikut; read: kohe pärast valikut; epiloog: külas ja mujal (võta R.lugu.epiloog(K, id), see lisab valikute jäljed).
   Lipud pärast valikut: lopp (väärtus on lõpu id) ja lopp_<id>. Lõpus „anna" on {nimi} kangelase endine nimi (K.edu.antudNimi). ---------- */
L.lopud = {
  sulge: {
    nimi: 'Close the grave', valik: 'Speak the seven names.', selgitus: 'You need all seven names. The Old Sun sleeps on.',
    vaja: ['Himot', 'Manivald', 'Toivelemb', 'Ihalemb', 'Meelitu', 'Unne', 'Kaukomeel'], puudu: 'You do not know all seven names yet.',
    read: [
      ['mina', 'Himot. Manivald. Toivelemb. Ihalemb. Meelitu. Unne.'],
      ['jutustaja', 'With each name one stone goes dark. The sixth is the smallest and goes dark last.'],
      ['jaen', 'There is one more.'],
      ['jutustaja', 'The boatman is standing beside you, barefoot. He has never been this far from the shore before.'],
      ['mina', 'Kaukomeel.'],
      ['jaen', 'Here. They used to answer “here” when a name was called. I practised it all the way.'],
      ['jutustaja', 'He steps onto the empty place and turns his toes inwards. The door closes as softly as the door of a sleeper’s room.'],
      ['vanapaike', 'Is it night now?'],
      ['mina', 'It is.'],
      ['jutustaja', 'It falls asleep. Going up the stairs, you can hear its breathing for a long time.']
    ],
    epiloog: [
      ['jutustaja', 'Morning comes. It is grey, but it is morning.'],
      ['jutustaja', 'The golden sun rises over the sea, beautiful and warm and mute. The dead stay on the hill.'],
      ['jutustaja', 'The boat stands at the jetty, its rope tied with three knots. Someone had wanted to be sure.'],
      ['jutustaja', 'In the evenings the sky turns from grey to black. Ell watches it and has the feeling that something is missing. Then sleep comes.']
    ],
    pealkiri: 'Grey Morning' },
  anna: {
    nimi: 'Give your own name', valik: 'Give it your own name.', selgitus: 'You become nameless. Your name is no longer in any book.',
    vaja: [], hoiatus: 'The hero’s name disappears. You can play on, but no one knows any more what you were called.',
    read: [
      ['mina', '{nimi}. Take it. You have tried it before, but that time you took it. Now I am giving it.'],
      ['vanapaike', 'Does that make a difference?'],
      ['mina', 'A name that is taken does not fit. A name that is given does.'],
      ['jutustaja', 'It tries the name quietly. Then a little louder. The cracks in it close one by one.'],
      ['vanapaike', 'So warm. Did you carry this all the time?'],
      ['jutustaja', 'You want to answer, but you no longer know who asked, or whom.'],
      ['jutustaja', 'It gets up. On the stairs it makes room for you, politely, as for a stranger.']
    ],
    epiloog: [
      ['jutustaja', 'In the morning {nimi} rises over the sea. Low, as in the old days.'],
      ['jutustaja', 'The sun calls the stone a stone and the river a river. In the village it calls everyone by name, and everyone looks up.'],
      ['jutustaja', 'At you it stops. It searches for the word, does not find it and moves on.'],
      ['jutustaja', '“{nimi} rose early today,” people say at the well. A beautiful name for the sun. No one knows where it came from.'],
      ['jutustaja', 'The boatman is the only one who nods to you. He knows what it means to give a name away.'],
      ['ell', 'I found this glove on the end of my needles. I don’t remember who I was knitting it for. Try it on. See, it fits your hand.']
    ],
    pealkiri: '———' },
  ytle: {
    nimi: 'Tell it its name', valik: 'Tell it its name.', selgitus: 'You must know the name yourself. No one on the island can tell it to you.',
    vaja: [], kysimus: '“What was I called?”', vale: '“No. I have already tried that.”', tyhi: 'It waits. It is used to waiting.',
    abi: [ // pärast 3., 6. ja 9. valet vastust
      '“One word is warmer than the others,” it says. “I took it first of all. A short word. People said it every evening.”',
      '“The stones knew,” it says. “Each stone one letter. The bell knew the end. The song knew the beginning.”',
      '“In the morning there is Koit,” it says. “Who is there in the evening?”' ],
    /* AINUS koht kogu mängus, kus see sõna võib olla: õige vastus ja sellele järgnev tekst. */
    oige: ['eha'],
    read: [
      ['mina', 'Eha.'],
      ['jutustaja', 'It does not move. Somewhere very deep, something stops that has been sounding all this time.'],
      ['vanapaike', 'Eha.'],
      ['vanapaike', 'They said that every evening. They stood at their doors, hands under their aprons, and said it. I thought they were talking about the weather.'],
      ['mina', 'They were looking at you.'],
      ['vanapaike', 'All the time?'],
      ['mina', 'Every evening.'],
      ['jutustaja', 'She rises slowly, the way an old person rises from bed. Then no longer like an old person.']
    ],
    epiloog: [
      ['jutustaja', 'She crosses the sea, low. She does not blaze. She is simply going home, and behind her everything turns red: the water, the stones, Viiu’s apron, Laas’s blind eyes.'],
      ['jutustaja', 'The whole village is standing on the shore. Behind them come others, from the mine and the forest. They have faces. One man feels his nose and begins to laugh.'],
      ['laas', 'Red. Before the black. That’s the one.'],
      ['holst', 'Koit and… Koit and Eha.'],
      ['jutustaja', 'The boat is pushed into the water. In it sit six people who have not sat down for a long time. The smallest gives the boatman a coin.'],
      ['jaen', 'Then it is paid.'],
      ['jutustaja', 'Miina stands in front of everyone, her feet in the water. She lifts her hand and waves.'],
      ['miina', 'Eha!'],
      ['jutustaja', 'In the morning the golden sun rises as always. But in the evening everyone stands at their doors and waits. They know for whom.']
    ],
    pealkiri: 'Red Evening' }
};
/* Epiloogi lisaread valikute järgi */
L.epiloogiRead = [
  { kui: { on: ['liisu_vaba'] }, rida: ['jutustaja', 'There is a cross on the small grave: LIISU, SIX YEARS OLD. A doll sits leaning against it, and the gravedigger’s spade has been washed clean.'] },
  { kui: { on: ['liisu_raud'] }, rida: ['jutustaja', 'The small grave still has no cross. Sometimes, when you draw the iron, someone laughs inside it who is six years old.'] },
  { kui: { on: ['piimasuu_vaba'] }, rida: ['jutustaja', 'At the edge of the bog someone drinks the bowl empty every evening. Tõnis brings a new one. He stays to sit beside it for a while and takes nothing.'] },
  { kui: { on: ['piimasuu_raud'] }, rida: ['jutustaja', 'The bog is quiet. In spring the snakes come out and lie for a long time in a ring around one spot, as if waiting for someone.'] },
  { kui: { on: ['maret_vaba'] }, rida: ['jutustaja', 'A thrush is singing in the grove. Ell walked there for three hours, leaning on her stick, and tied a new ribbon to the oak. This time with a knot.'] },
  { kui: { on: ['maret_raud'] }, rida: ['jutustaja', 'The grove is still silent. Ell does not ask why. She has knitted one glove and keeps it in her pocket.'] },
  { kui: { on: ['reinhold_vaba'] }, rida: ['jutustaja', 'Doors and window frames are being carried out of Ash Manor. On one door the name is still there, because no one could be bothered to scrape it off.'] },
  { kui: { on: ['reinhold_raud'] }, rida: ['jutustaja', 'In the Ironworks sits an iron man, waiting to be introduced.'] },
  { kui: { on: ['nali_labi'] }, rida: ['rein', 'A Hiiumaa man goes to heaven and knocks… No. I’ll tell that one later.'] },
  { kui: { on: ['koputaja_labi'] }, rida: ['jutustaja', 'There are three knocks at Viiu’s door. This time it is Tõnis, and he has brought fish.'] },
  { kui: { on: ['alasi_labi'] }, rida: ['jutustaja', 'In the evening Laas puts his hammer down before the food gets cold.'] },
  { kui: { on: ['syda_labi'] }, rida: ['jutustaja', 'Jupp sits on the edge of the well and does nothing. Clonk, goes his pot. Clonk. Clonk.'] },
  { kui: { on: ['pruut_labi'] }, rida: ['jutustaja', 'Holst is writing from Ell’s gloves, ten names every evening. He started from line two hundred and ninety.'] }
];

/* ---------- Põhjatu kaev (pärast lõppu) ---------- */
L.kaev = {
  nimi: 'The Bottomless Well',
  tekst: 'The well of Koidu has no bottom. Everyone knew it; to a bucket it made no difference. Everything people have forgotten has sunk into it, layer upon layer, like peat.',
  korrused: [
    'Here are those whose name only one person remembered.', 'Here are the things people asked about: where did I put it?', 'Here are the roads no one walks any more.',
    'Here are the last verses of songs.', 'Here are the promises that were made in the evening.', 'Here are the dogs who were told that the master would be right back.',
    'Here are the words that grandmothers used to say and no one asked about.', 'Here are the first days that a child does not remember.', 'Here are the last days that no one wanted to remember.',
    'No one has come back from below here to tell of it.' ]
};
/* Kellegi mantel: pärandus järgmistele kangelastele pärast lõppu „anna" */
L.kellegiMantel = { nimi: 'Someone’s Cloak', osad: [
  'Someone wore this. In the village they remember the cloak, but not the person.',
  'In the pocket there is a crust of bread and a coin. Whoever wore it meant to come back.',
  'Inside the lining there is a place for a name. The thread is still there, the name has been given away. Every morning that place grows warm.' ] };

/* Maailma kohtade tekstid, mis kehtivad failis maailm.js kirjutatu asemel (ainult need, mida lugu muudab) */
L.kohad = {
  rand: { paadid: { n: 'The Boats of Mere Farm', t: 'There are posts for three boats. The ropes of two are still here. In the third, all three men went.' } },
  talud: { kaev: { n: 'Boundary Well', t: 'Karja and Hundi have argued here for sixty-five years. Now they are dead and still have not finished.' } },
  krypt: { kaarkamber: { n: 'Vestry', t: 'The church book is open. The last line breaks off in the middle of a name, and the quill is broken.' } }
};

/* ---------- Nimega koletised: iga liigi kohta vähemalt üks. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu ---------- */
L.nimegaKoletised = {
  kuues: { nimi: 'The Sixth', t: 'kodukaija', ala: 'kelder', koht: 'asemed', lause: '“Five beds were made,” he says. “I counted too. There were six of us.”', tekst: 'Five people hid in the cellar and nailed the hatch shut from the inside. Grandfather stayed above. He had been coughing.' },
  hangumees: { nimi: 'Pitchfork Siim', t: 'kondine', ala: 'katkumagi', koht: 'vanad', lause: 'He is still pitching hay. There is no hay, so he pitches whatever comes his way.', tekst: 'Siim died in the last summer of the famine, the day before the first bread. No one took the fork out of his hands.' },
  salveisand: { nimi: 'Lord of the Grain Bin', t: 'rott', ala: 'talud', koht: 'rehi', lause: 'It has eaten the seed corn of three farms and looks at you as if you were the fourth.', tekst: 'Seed corn was not touched even in the famine. The rat did not know that rule.' },
  kett: { nimi: 'Chain', t: 'marukoer', ala: 'talud', koht: 'koorem', lause: 'The watchdog of Nurme farm. The farm is gone, the chain is broken, but it still keeps watch.', tekst: 'Chain was its name before it was its misery. For three months it waited for someone to call it.' },
  hallnokk: { nimi: 'Greybeak', t: 'kaaren', ala: 'katkumagi', koht: 'auk', lause: 'During the plague it grew so fat that it could not fly. Now it flies again.', tekst: 'People said a raven lives a hundred years. This one was already remembered here from the last plague.' },
  mustloor: { nimi: 'The Black Veil', t: 'leinaja', ala: 'kabel', koht: 'kong', lause: 'She weeps for someone whose name she will not say. She knows it. She will not say it.', tekst: 'Maret’s mother came to the cell door on three nights. They did not let her in. She has never left.' },
  tyyrimees: { nimi: 'Helmsman Harm', t: 'uppunu', ala: 'laev', koht: 'kapten', lause: '“Turning south. Turning south. And there is that shore again.”', tekst: 'Harm held his course for three weeks. There was nothing wrong with the compass. There was something wrong with the world.' },
  roomari: { nimi: 'Mari of the Reeds', t: 'nakk', ala: 'roosaar', koht: 'laulukivi', lause: '“Come closer. I sing softly, because there are few words left.”', tekst: 'Nixes sing the songs that people forget. That is why they have had so much work lately.' },
  eksitaja: { nimi: 'The Misleader', t: 'virvatuli', ala: 'raba', koht: 'vanker', lause: '“This way,” says the little light. The voice is your own.', tekst: 'The coachman followed the little light because it spoke in his own voice. He trusted himself.' },
  sadanahka: { nimi: 'Hundred Skins', t: 'rastik', ala: 'ussipesa', koht: 'nahk', lause: 'It has shed its skin a hundred times, and all those skins are still here, in a row.', tekst: 'The Serpent King’s oldest relative. It remembers the child who came with a bowl, and never bit anyone who was small.' },
  turbaisa: { nimi: 'Father Peat', t: 'mudakoll', ala: 'raba', koht: 'turbaaugud', lause: 'For twenty years fuel was cut from him. He has come to ask for the pieces back.', tekst: 'The peat pits are as long as a man. People thought they had been dug. They are footprints.' },
  halltobi: { nimi: 'The Ague', t: 'luupainaja', ala: 'uppunud', koht: 'katused', lause: 'It was sitting on someone’s chest when the water came. Now it is looking for a new place.', tekst: 'The man on the roof dreamed that he could not breathe. When he woke up, it was true.' },
  jahune: { nimi: 'Madis of Veski', t: 'mudakoll', ala: 'veski', koht: 'luus', lause: '“Put your hand on the scales,” says the miller. “Don’t look at the reading. I’ll tell you the reading.”', tekst: 'Madis closed the sluice and went to bed. He had been promised a new mill. He did not tell the village, because he did not want a quarrel.' },
  vosavillem: { nimi: 'Thicket Villem', t: 'libahunt', ala: 'hundikoobas', koht: 'sygavik', lause: 'He has seven nicknames. People made them up so as not to say the real one.', tekst: 'Grey-coat, forest uncle, Thicket Villem. He had a real name too, a human one. The last to say it was his wife.' },
  kolmsadaringi: { nimi: 'Three Hundred Rings', t: 'kannukoll', ala: 'hiis', koht: 'raiesmik', lause: 'Count the rings if you have time. At one ring there is the mark of an axe, and from there on it is angry.', tekst: 'The tree died of a single blow, but the stump never understood.' },
  pulmatuul: { nimi: 'The Wedding Wind', t: 'tuulispask', ala: 'mets', koht: 'tormimurd', lause: 'A bridal ribbon is dancing inside the whirl. The one who wore the ribbon is no more.', tekst: 'The wedding party drove straight through the whirlwind so as not to be late for church. Out on the other side came the horses, the fiddler and the groom.' },
  sammalselg: { nimi: 'Mossback', t: 'mesikapp', ala: 'mets', koht: 'ring', lause: 'He slept for three winters in a row. Someone woke him by name, but it was not his name.', tekst: 'People called the bear Grandad, Honeypaw and Broadfoot. Once a voice from under the ground called him Kustas. He came to see who dared.' },
  rittmeister: { nimi: 'Rittmeister Snout', t: 'koerakoon', ala: 'park', koht: 'duell', lause: '“Sniff, men. A new name. Fresh.”', tekst: 'The dogsnouts followed the war and sniffed out people in hiding. The baron hired them to find one particular name.' },
  kapral: { nimi: 'Corporal Lind', t: 'laskur', ala: 'park', koht: 'kujud', lause: '“We have no orders to retreat. We have orders to wait.”', tekst: 'The officer who gave the order fell in the first minute. The corporal has been waiting for his next order for nearly ten years.' },
  kustas: { nimi: 'Overseer Kustas', t: 'kubjas', ala: 'viinakook', koht: 'ahi', lause: '“Whoever asks when the working day ends keeps working.”', tekst: 'Kustas remembered who came late to work. He did not remember names, only backs.' },
  proua: { nimi: 'The Lady in the Mirror', t: 'peegelneid', ala: 'mois', koht: 'peeglisaal', lause: 'The lady drove away. The mirror did not let all of her go.', tekst: 'Before she left, Lady Charlotte looked in the mirror to make sure she still existed. The mirror kept that glance.' },
  raudjuhan: { nimi: 'Iron Juhan, number 31', t: 'raudkratt', ala: 'rauakoda', koht: 'valu', lause: 'From the bottom of the boiler someone calls: “Tõnis. Tõnis. Tõnis.”', tekst: 'The casting list says: the voice stayed inside. The hammer did not help.' },
  ahjualune: { nimi: 'The One Under the Furnace', t: 'soekoll', ala: 'rauakoda', koht: 'ahjud', lause: 'If no one carries the ash out of the furnace, one day it starts to move by itself.', tekst: 'For three years no one had time to clean the furnace. The ash took it as permission to stay.' },
  esimene: { nimi: 'The First Miner', t: 'nimetu', ala: 'kaevandus', koht: 'kristallid', lause: 'He dug ahead of everyone and heard it before everyone. The pickaxe is still in his hand.', tekst: 'He was called three nights in a row. On the third night he went to see who was calling so beautifully.' },
  puurija: { nimi: 'The Old Borer', t: 'rauauss', ala: 'saht', koht: 'pohi', lause: 'The miners heard it even before anyone began to make iron worms.', tekst: 'There are eleven iron worms on the casting list. In the ground the miners counted twelve.' },
  asemik: { nimi: 'The Seventh’s Stand-in', t: 'sulevaht', ala: 'sulg', koht: 'valve', lause: 'When the seventh did not come, an eighth was carved from stone. He knows that he is not the right one.', tekst: 'He stood in the empty place for three hundred years. Then he stepped aside, because that place belonged to someone.' },
  silmatera: { nimi: 'Apple of the Eye', t: 'kild', ala: 'haud', koht: 'kild', lause: 'This shard fell from beside the eye. It is watching.', tekst: 'Before the fall it saw the whole island. It is still looking for the house where people waved in the mornings.' }
};
/* Eliitide hüüdnimed: inimesemoodi koletistel eesnimi + hüüdnimi, teistel ainult hüüdnimi. Iga esi + järel annab liitsõna */
L.hyydnimed = {
  esi: ['Earth', 'Bone', 'Ash', 'Cold', 'Iron', 'Stone', 'Mist', 'Blood', 'Night', 'Rust', 'Mud', 'Frost', 'Soot', 'Salt', 'Grey', 'Black'],
  jarel: ['mouth', 'claw', 'tooth', 'eye', 'paw', 'belly', 'neck', 'chest', 'nose', 'ear', 'back', 'knee', 'coat', 'club', 'root', 'tongue'],
  eesnimi: ['Jaan', 'Mats', 'Hindrik', 'Ado', 'Peep', 'Kaarel', 'Märt', 'Toomas', 'Laur', 'Pärtel', 'Krõõt', 'Leenu', 'Riste', 'Epp', 'Madli', 'Tiiu', 'Hedu', 'Kadri'],
  inimesemoodi: ['kodukaija', 'kondine', 'leinaja', 'uppunu', 'laskur', 'kubjas', 'koerakoon']
};

/* ---------- Surma järel näidatav rida ---------- */
L.surmaread = [
  'The soil is patient. Rise.', 'Someone said your name. Quietly, but they said it.', 'Ell picked up her needles. Then she put them down again.', 'Holst opened the book, looked at an empty line and closed the book.',
  'Viiu says: “Again. This time watch where you step.”', 'Jupp waits. Jupp knows how.', 'You were called twice. Do not answer.', 'Rein put your things up for sale and took them back at once. He felt ashamed.',
  'Laas says: “The left boot is clicking again. Alive.”', 'The grave was too short for you.', 'The boatman looked your way and shook his head: no, not yet.', 'Miina drew a line with charcoal. The line went on.',
  'You did not stay in the soil. The soil did not recognise you yet.', 'Someone kept your place warm.' ];
/* Teisel saarel: read surma ekraanil ja laused, mida näeb paadis (laadimise ajal, L.paadiLause: iga sõit järgmine lause). Vihjed teisele saarele lähevad loendisse L.laadimisvihjed2: neid näeb ainult sinna minnes */
L.surmaread2 = ['You fell asleep for a moment. The whole harbour was envious.'];
L.paadisRead = L.paadisRead || ['Rein is counting the cuckoo’s calls. He has got to four hundred.'];
L.paadiLause = (K, kuhu) => { const P = L.paadisRead || [], k = K && K.edu && K.edu.kord ? K.edu.kord.sadam : 0; return P.length ? P[Math.max(0, 2 * (k || 1) - (R.maailm && R.maailm.saar && R.maailm.saar(kuhu) > 1 ? 1 : 2)) % P.length] : null; };
L.laadimisvihjed2 = L.laadimisvihjed2 || [];

/* ---------- Laadimisvihjed: osa aitab mängus, osa on vana tarkus ---------- */
L.laadimisvihjed = [
  'A mourner’s wail raises the dead again. Silence the mourner first of all.',
  'A will-o’-the-wisp explodes when it goes out. Don’t stay next to it.',
  'A seal warden’s shield is in front. His back is bare.',
  'A dead musketeer takes a long time to reload. That is your moment.',
  'A nameless one takes away your temporary strength. Kill it before you use your best moves.',
  'A mirror maiden sends shots back. Get close, or wait until she turns her back.',
  'An iron worm rises from where you stand. Move when the ground shakes.',
  'A nix’s zither pulls you in. A dodge breaks the song.',
  'A dogsnout can smell even someone who is hiding.',
  'An overseer drives the others on. Without an overseer everyone works less.',
  'A skeleton’s pitchfork reaches further than a hand. Step aside, not back.',
  'A coal troll leaves fire behind it. Watch where you retreat.',
  'A nightmare appears behind you. When it vanishes, turn around.',
  'A boss’s true name breaks its defence. The names are written in the world: on graves, ribbons, a bell and a bowl.',
  'The Ash Baron’s name is not worth calling. That is just what he wants.',
  'Read what is on walls, in chests and on stones. A name often comes in pieces.',
  'A named item tells its story in three parts. The parts open when you do what its former owner did.',
  'Every memory you open makes the item stronger.',
  'A house mark works differently in every kind of socket. Try the same mark in a weapon and in armour.',
  'Two marks in one item may be married. Or at feud. Read the stories of the farms.',
  'Feuding marks give a lot of power and ask something in return.',
  'A cursed item is strong and asks its price. Ell lifts the curse, but then some of the power goes too.',
  'Common things are good material for the smith. Laas throws nothing away.',
  'An item can be tempered in sky-iron once. It may work or it may not, but no one can take it back.',
  'Pig in a poke: you can’t look inside. Rein says that’s the exciting part.',
  'Jupp picks up thalers and takes goods to the village to sell. Give him work and he is at peace.',
  'A waystone remembers you. Touch it and you can come back here.',
  'The stash is shared by all your heroes. Put there what is waiting for the right hand.',
  'During the plague money was worth nothing. Bread was.',
  'When there are many vipers, the king is near.',
  'If someone calls you at night, don’t answer before the third time. The dead call twice.',
  'If you get lost in the forest, turn your coat inside out.',
  'In the time of souls no one spins. The yarn gets tangled round the feet of the dead.',
  'In the time of souls food is left on the table overnight. In the morning no one asks who ate it.',
  'When the master dies, the bees must be told.',
  'When there is a dead person in the house, the mirror is covered.',
  'A knife is thrown into a whirlwind. Afterwards it is worth checking for blood on the blade.',
  'Against a nightmare a five-pointed star is drawn on the door in one line, without lifting the hand.',
  'In the evening a wolf is not called a wolf. People say “Grey-coat” and look at the door.',
  'Where a small blue light burns in the bog, someone is drying money. Or you.',
  'You do not tell a nix your name.',
  'A cross is drawn on a loaf before it is cut.',
  'In the old songs words go in pairs: koit kindles, cattle come. If one is missing, its partner tells you which letter it begins with.',
  'Old stones are stingy. Each gives one letter.',
  'Two bells were cast: one for the morning, the other for the evening.',
  'Laas says: iron is red before it is black.',
  'One ordinary word is missing on the island. Everyone talks around it.',
  'No one can call themselves by name. Someone else has to do it.',
  'Iron remembers what people forget.',
  'Everyone in the village has one name they do not say aloud.'
];

/* ---------- Kohad, kus üks sõna on puudu: Mäletusraamat kogub need kokku (näita ainult loetuid) ---------- */
L.puuduvSona = {
  pealkiri: 'One word is missing',
  tekst: 'In letters and songs there are places where one word should be. People fall silent there. Here are the places you have found.',
  kirjad: ['malestussein', 'ilmatahvel', 'toome_kiri', 'aabits', 'koidukell', 'raba_kell', 'kellamehe_paevik', 'hallilaul', 'ohvrikivi', 'markmiku_leht', 'noodileht', 'kupja_kask', 'joonis_2', 'joonis_5', 'proovitud']
};

/* ---------- Abilised ---------- */
const loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
/* {nimi} → kangelase nimi */
/* {nimi} = kangelase nimi · {tahed:boss} = mis bossi nimest on teada, näiteks ···su */
L.tekst = (K, s) => String(s).replace(/\{nimi\}/g, (K && K.nimi) || '———').replace(/\{tahed:([a-z]+)\}/g, (q, b) => (L.nimeSeis ? L.nimeSeis(K, b).mask : '···'));
/* Mitmes peatükk on käsil: 1–5, pärast esimese saare lõppu 6, teise saare peatükkide järel 7 ja 8 ning pärast selle lõppu 9 (lugu3.js), 10 (lugu4.js), 11 (lugu5.js), 12 (lugu6.js), 13 (lugu7.js) ja 14.
   Mitte rohkem kui üks üle viimase peatüki, mis loendis on: kuni järgmist kirjutatud ei ole, jääb „pärast lõppu" kestma */
L.peatykk = K => {
  const l = (K && K.edu && K.edu.lipud) || {};
  if (l.lopp) return Math.min(l.peatykk13_labi ? 14 : l.peatykk12_labi ? 13 : l.peatykk11_labi ? 12 : l.peatykk10_labi ? 11 : l.peatykk9_labi ? 10 : l.lopp2 ? 9 : l.peatykk7_labi ? 8 : l.peatykk6_labi ? 7 : 6, Math.max(...L.peatykid.map(p => p.nr)) + 1);
  for (let i = 4; i >= 1; i--) if (l['peatykk' + i + '_labi']) return i + 1;
  return 1;
};
/* Millisel etapil ülesanne on: etapi id või null, kui ei ole käsil. K.edu.yl[id].etapp on etapi id või järjenumber */
L.etapp = (K, id) => {
  const q = K && K.edu && K.edu.yl && K.edu.yl[id], y = L.ylesanded[id]; if (!q || !y || q.valmis) return null;
  const e = typeof q.etapp === 'number' ? y.etapid[q.etapp] : y.etapid.find(z => z.id === q.etapp); return e ? e.id : null;
};
/* Kummal saarel kangelane praegu on (külalise enda loos loeb see paik, kus ta päriselt seisab) */
const saar = K => { const M = R.maailm, e = (K && K.edu) || {}; return M && M.saar ? M.saar(M.teeb || (R.yl && R.yl.siin ? R.yl.siin(K) : e.ala)) : 1; };
/* Kas tingimus kehtib */
L.sobib = (K, kui) => {
  if (!kui) return true;
  const e = (K && K.edu) || {}, l = e.lipud || {}, n = e.nimed || [];
  if (kui.saar && kui.saar !== saar(K)) return false; if (kui.voi && !kui.voi.some(k => L.sobib(K, k))) return false;      // voi: vähemalt üks neist tingimustest
  if (kui.yl) { const id = L.etapp(K, kui.yl); if (!id || (kui.etapp != null && !loend(kui.etapp).includes(id))) return false; }
  for (const f of loend(kui.on)) if (!l[f]) return false;
  for (const f of loend(kui.ei)) if (l[f]) return false;
  for (const f of loend(kui.nimi)) if (!n.includes(f)) return false;
  for (const f of loend(kui.eiNimi)) if (n.includes(f)) return false;
  if (kui.peatykk) { const p = L.peatykk(K); if (p < kui.peatykk[0] || p > kui.peatykk[1]) return false; }
  if (kui.vanaRelv) { const r = K && K.varustus && K.varustus.relv; if (r && !((K.tase || 1) - (r.t || 1) >= kui.vanaRelv)) return false; }
  if (kui.ese) { const v = (K && K.varustus) || {}; if (!Object.keys(v).some(p => v[p] && loend(kui.ese).includes(v[p].u))) return false; }
  return true;
};
/* Kes teeb seda tööd sellel saarel, kus kangelane on: { id, n nimetav, o omastav, os osastav, le alaleütlev, tais täisnimi, taiso täisnimi omastavas }. roll nagu R.maailm.teenija ('sepp', 'pood', 'mall', 'ravi', 'pors');
   vaikimisi loeb kangelase koht, s = 1 | 2 annab kindla saare. Lause, milles on teenija nimi, võtab käände siit: nime külge lõppu ei liideta. */
L.NIMED = {
  ell: { n: 'Ell', o: 'Ell’s', os: 'Ell', le: 'Ell', tais: 'Ell the Rememberer', taiso: 'Ell the Rememberer’s' }, laas: { n: 'Laas', o: 'Laas’s', os: 'Laas', le: 'Laas', tais: 'Laas the Smith', taiso: 'Laas the Smith’s' },
  rein: { n: 'Rein', o: 'Rein’s', os: 'Rein', le: 'Rein', tais: 'Hiiu Rein', taiso: 'Hiiu Rein’s' }, viiu: { n: 'Viiu', o: 'Viiu’s', os: 'Viiu', le: 'Viiu', tais: 'Viiu the Healer', taiso: 'Viiu the Healer’s' },
  kreet: { n: 'Kreet', o: 'Kreet’s', os: 'Kreet', le: 'Kreet', tais: 'Kreet the Unraveller', taiso: 'Kreet the Unraveller’s' }, ott: { n: 'Ott', o: 'Ott’s', os: 'Ott', le: 'Ott', tais: 'Ott the Smith', taiso: 'Ott the Smith’s' },
  hilja: { n: 'Hilja', o: 'Hilja’s', os: 'Hilja', le: 'Hilja', tais: 'Hilja', taiso: 'Hilja’s' }, ingel: { n: 'Ingel', o: 'Ingel’s', os: 'Ingel', le: 'Ingel', tais: 'Ingel the Healer', taiso: 'Ingel the Healer’s' }
};
L.kes = (K, roll, s) => { const M = R.maailm, id = (M && M.teenija && M.teenija(roll, s || saar(K))) || { sepp: 'laas', pood: 'rein', mall: 'ell', ravi: 'viiu', pors: 'rein' }[roll] || ''; return Object.assign({ id }, L.NIMED[id] || { n: '', o: '', os: '', le: '', tais: '', taiso: '' }); };
/* Bossi viimane sõna: L.bossid[boss].sona = { kes: tegelase id, tekst, kui }. Tagastab selle, kui sõna sellel kangelasel tulla saab, muidu null (ringi ei teki) */
L.sona = (K, boss) => { const b = L.bossid[boss], q = b && b.sona; return q && L.sobib(K, q.kui) ? q : null; };
/* Bossi nime tükid kokku: { mask: 'Lii··', valmis, nimi } */
L.nimeSeis = (K, boss) => {
  const b = L.bossid[boss], t = b && b.toeline; if (!t) return { mask: '', valmis: false, nimi: null };
  const e = (K && K.edu) || {}, loetud = e.loetud || []; let m = Array.from(t, () => '·');
  if ((e.nimed || []).includes(t)) m = Array.from(t);
  for (const id of loetud) { const o = L.kirjad && L.kirjad[id] && L.kirjad[id].nimeOsa; if (o && o.boss === boss) Array.from(o.osa).forEach((c, i) => { if (c !== '·' && i < m.length) m[i] = c; }); }
  const mask = m.join(''); return { mask, valmis: mask === t, nimi: mask === t ? t : null };
};
/* Viimane küsimus: kas mängija kirjutas õige nime. Suur- ja väiketähed, tühikud ja kirjavahemärgid ei loe */
L.nimeKontroll = s => L.lopud.ytle.oige.includes(String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}]/gu, ''));
/* Lühike ütlus, kui muud rääkida ei ole (peatüki ja lõpu järgi). n: juhuarv 0–1. Peatüki jutud on suurima numbri alt, mis käsiloleval ega varasemal peatükil olemas on.
   Kes seisab mõlemal saarel (Rein, Jupp), räägib teisel saarel ainult neid, mis on loendis L.jutudSaarel[2][npc], ja teise saare peatükkide omi (7 ja edasi); kui seda loendit ei ole, siis samu mis kodus.
   L.jutudAsemel[npc][number] asendab alates sellest peatükist kõik vanad jutud, ka üldised (sepp Ott ei räägi enam rippumisest); number 8 loeb juba siis, kui Villu on maetud, sest peielauani on veel tükk teed. */
L.jutudSaarel = L.jutudSaarel || {}; L.jutudAsemel = L.jutudAsemel || {};
L.jutt = (K, npc, n) => {
  const p = L.peatykk(K), v = (q, k) => (q && q[k]) || [], lipud = (K && K.edu && K.edu.lipud) || {}, l = lipud.lopp, oma = v(L.jutudSaarel[saar(K)], npc), P = (L.jutudPeatykis && L.jutudPeatykis[npc]) || {}, A = L.jutudAsemel[npc] || {};
  const suurim = (q, kuni) => Math.max(0, ...Object.keys(q).map(Number).filter(k => k <= kuni)), vali = m => (m.length ? m[Math.min(m.length - 1, Math.floor((n == null ? Math.random() : n) * m.length))] : ''), nr = suurim(P, p), uus = suurim(A, lipud.villu_maetud ? Math.max(p, 8) : p);
  /* Teine saar on läbi: seal räägivad kõik ainult uut juttu; Loojasaarel tuleb juurde rida selle lõpu järgi ja „kutsu“ järel kaovad laused, mille esimene lõpp jättis */
  const l2 = L.jutudLopp2 && lipud.lopp2, T2 = l2 ? v(saar(K) === 2 ? L.jutudLopp2[l2 === 'jata' ? 'jata' : 'ohtu'] : v(L.jutudLopp2.kyla, l2), npc) : []; if (T2.length && saar(K) === 2) return vali(T2);
  if (oma.length) { const u = nr > 6 ? v(P, nr) : []; return vali(u.concat(u, oma)); }
  if (uus) { const u = nr > uus ? v(P, nr) : []; return vali(u.concat(u, v(A, uus))); }
  const a = v(L.jutud, npc).filter(q => l !== 'anna' || lipud.nimi_tagasi || !/\{nimi\}|your name/.test(q)), b = v(P, nr).concat(T2, T2, l && !(l2 === 'kutsu' && l !== 'ytle') ? v(v(L.jutudLopp, l), npc) : []);
  return vali(l === 'ytle' && npc === 'miina' ? v(v(L.jutudLopp, l), npc) : b.concat(b, a));
};
/* Eliidi hüüdnimi: hyydnimi('kondine', rnd) → „Mats Luukõht", hyydnimi('rott', rnd) → „Tuhahammas". rnd annab juhuarvu 0–1 */
L.hyydnimi = (t, rnd) => {
  const H = L.hyydnimed, r = rnd || Math.random, vota = v => v[Math.min(v.length - 1, Math.floor(r() * v.length))], n = vota(H.esi) + vota(H.jarel);
  return H.inimesemoodi.includes(t) ? vota(H.eesnimi) + ' ' + n : n;
};
/* Epiloog: lõpu read koos valikute jälgedega (enne viimast rida) */
L.epiloog = (K, lopp) => {
  const e = L.lopud[lopp].epiloog, lisa = L.epiloogiRead.filter(q => L.sobib(K, q.kui)).map(q => q.rida), n = (K && K.edu && K.edu.antudNimi) || (K && K.nimi) || '———';
  return e.slice(0, -1).concat(lisa, e.slice(-1)).map(q => [q[0], q[1].replace(/\{nimi\}/g, n)]);
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
