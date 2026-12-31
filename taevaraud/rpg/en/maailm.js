/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: maailm. Siin on alade nimekiri (nimed, tasemed, naabrid, kohad ja nende ühelauselised lood), koletiste ja ilma loend
   ning uks teistele: R.maailm.tee(alaId, { seeme, raskus, K }) → ala, R.maailm.pakid(alaId) → kunstipakid.
   Ehitaja on failis maailm-ehitaja.js, seadeldised maailm-seaded.js, alad maailm-valjas.js, maailm-sees.js ja maailm-kyla.js. Leping: rpg/LEPING.md */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
/* Laadimise järjekord lehel ja testides */
M.failid = ['rpg/maailm.js', 'rpg/maailm-ehitaja.js', 'rpg/maailm-asustus.js', 'rpg/maailm-seaded.js', 'rpg/maailm-valjas.js', 'rpg/maailm-sees.js', 'rpg/maailm-kyla.js', 'rpg/yl.js'];

/* ---------- Alad ----------
   nimi, lyhi (laadimise ajal), peatykk 0–6, tase [vähim, suurim] raskusel 0, sees 0|1, teekivi 0|1, naabrid, lisa 1 = väike lisakoht,
   kaart [x, y] asukoht saare kaardil (0–100, x paremale, y alla; puudub = paik, kust ainult läbi sõidetakse: teda ei ole kaardil ega loendites, sealt koju ei saa), rahulik 1 = siin ei võidelda, boss = bossi id,
   saar 2 = teine saar (puudub = 1), kui { on: [lipp] } = millal paik mängus on (teisel saarel vaikimisi { on: ['lopp'] }) */
M.alad = {
  kyla:      { nimi: 'Koidu Village', lyhi: 'The last village where a fire burns.', peatykk: 0, tase: [1, 1], sees: 0, teekivi: 1, rahulik: 1, naabrid: ['rand', 'talud', 'raba'], kaart: [13.2, 85.5] },
  rand:      { nimi: 'Seal Shore', lyhi: 'The sea brings back everything that was left in it.', peatykk: 1, tase: [1, 2], sees: 0, teekivi: 1, naabrid: ['kyla', 'laev'], kaart: [9.7, 93] },
  talud:     { nimi: 'Empty Farms', lyhi: 'The doors are open. No one is home.', peatykk: 1, tase: [2, 4], sees: 0, teekivi: 1, naabrid: ['kyla', 'katkumagi', 'mets', 'kelder'], kaart: [19.6, 67.2] },
  katkumagi: { nimi: 'Plague Hill', lyhi: 'More people were brought here than there was time to name.', peatykk: 1, tase: [4, 6], sees: 0, teekivi: 1, naabrid: ['talud', 'krypt'], kaart: [13.2, 61.9] },
  krypt:     { nimi: 'St Martin’s Church', lyhi: 'The door was shut. From the outside.', peatykk: 1, tase: [6, 7], sees: 1, teekivi: 1, naabrid: ['katkumagi', 'krypt2'], kaart: [8.9, 57] },
  krypt2:    { nimi: 'St Martin’s Crypt', lyhi: 'There is someone below who has not finished digging.', peatykk: 1, tase: [7, 8], sees: 1, teekivi: 0, naabrid: ['krypt'], kaart: [6.5, 49.9], boss: 'labidamees' },
  raba:      { nimi: 'Misty Bog', lyhi: 'Step only on the boards. There are not boards everywhere.', peatykk: 2, tase: [8, 11], sees: 0, teekivi: 1, naabrid: ['kyla', 'uppunud', 'roosaar'], kaart: [26.3, 67.5] },
  uppunud:   { nimi: 'Drowned Village', lyhi: 'The roofs still show above the water.', peatykk: 2, tase: [11, 13], sees: 0, teekivi: 1, naabrid: ['raba', 'ussipesa', 'veski'], kaart: [33.8, 66.6] },
  ussipesa:  { nimi: 'Serpent King’s Den', lyhi: 'The belly of the bog. It is warm here.', peatykk: 2, tase: [13, 15], sees: 1, teekivi: 1, naabrid: ['uppunud'], kaart: [38.3, 69.8], boss: 'ussikuningas' },
  mets:      { nimi: 'Crow Wood', lyhi: 'The wolf trails here are wider than the human ones.', peatykk: 3, tase: [15, 18], sees: 0, teekivi: 1, naabrid: ['talud', 'hiis', 'park', 'hundikoobas'], kaart: [27.1, 55.2] },
  hiis:      { nimi: 'Silent Grove', lyhi: 'Birds sit on the branches and do not sing.', peatykk: 3, tase: [18, 20], sees: 0, teekivi: 1, naabrid: ['mets', 'juured', 'kabel'], kaart: [24.5, 48] },
  juured:    { nimi: 'Roots of the Oak', lyhi: 'There is more tree below than above.', peatykk: 3, tase: [20, 22], sees: 1, teekivi: 1, naabrid: ['hiis'], kaart: [21.2, 42.8], boss: 'suurtamm' },
  park:      { nimi: 'Manor Park', lyhi: 'The hedges grow by themselves. Someone clips them at night.', peatykk: 4, tase: [22, 25], sees: 0, teekivi: 1, naabrid: ['mets', 'mois', 'rauakoda', 'viinakook'], kaart: [36.1, 48.8] },
  mois:      { nimi: 'Ash Manor', lyhi: 'There is a light in every window. Not one shadow moves.', peatykk: 4, tase: [25, 27], sees: 1, teekivi: 1, naabrid: ['park', 'rauakoda'], kaart: [42.1, 44.7] },
  rauakoda:  { nimi: 'Ironworks', lyhi: 'The furnaces have not gone out for three years.', peatykk: 4, tase: [27, 30], sees: 1, teekivi: 1, naabrid: ['park', 'mois', 'kaevandus'], kaart: [48.5, 42], boss: 'tuhaparun' },
  kaevandus: { nimi: 'The Mine', lyhi: 'A hundred men went down. The lamps came up.', peatykk: 5, tase: [30, 33], sees: 1, teekivi: 1, naabrid: ['rauakoda', 'sulg', 'saht'], kaart: [53.3, 48.4] },
  sulg:      { nimi: 'Seal of the Seven', lyhi: 'The door was closed from the inside.', peatykk: 5, tase: [33, 36], sees: 1, teekivi: 1, naabrid: ['kaevandus', 'haud'], kaart: [51.5, 54.8] },
  haud:      { nimi: 'The Sun’s Grave', lyhi: 'There is someone here who does not know who they are.', peatykk: 5, tase: [36, 38], sees: 1, teekivi: 1, naabrid: ['sulg'], kaart: [44.9, 57.8], boss: 'vanapaike' },
  kaev:      { nimi: 'The Bottomless Well', lyhi: 'Every floor remembers some other place.', peatykk: 6, tase: [38, 60], sees: 1, teekivi: 0, naabrid: ['kyla'], kaart: [13.2, 72.8] },
  // väikesed lisakohad, igaühes nimega koletis
  laev:        { nimi: 'Wrecked Ship', lyhi: 'There is water and silence in the hold.', peatykk: 1, tase: [2, 3], sees: 1, teekivi: 0, lisa: 1, naabrid: ['rand'], kaart: [4.2, 91.5] },
  kelder:      { nimi: 'Farm Cellar', lyhi: 'The hatch was nailed shut. From the inside.', peatykk: 1, tase: [3, 4], sees: 1, teekivi: 0, lisa: 1, naabrid: ['talud'], kaart: [24.5, 62.7] },
  roosaar:     { nimi: 'Reed Island', lyhi: 'The reeds rustle even without wind.', peatykk: 2, tase: [10, 11], sees: 0, teekivi: 0, lisa: 1, naabrid: ['raba'], kaart: [29.6, 76.5] },
  veski:       { nimi: 'Watermill', lyhi: 'The miller took his time weighing. He weighed it wrong.', peatykk: 2, tase: [12, 13], sees: 1, teekivi: 0, lisa: 1, naabrid: ['uppunud'], kaart: [41.3, 64.4] },
  hundikoobas: { nimi: 'Wolf Cave', lyhi: 'There are no tooth marks on the bones.', peatykk: 3, tase: [17, 18], sees: 1, teekivi: 0, lisa: 1, naabrid: ['mets'], kaart: [32, 59.3] },
  kabel:       { nimi: 'Chapel', lyhi: 'Built from the stones of the grove.', peatykk: 3, tase: [19, 20], sees: 1, teekivi: 0, lisa: 1, naabrid: ['hiis'], kaart: [30.5, 42.8] },
  viinakook:   { nimi: 'Distillery', lyhi: 'Spirits were made here even in the famine.', peatykk: 4, tase: [24, 25], sees: 1, teekivi: 0, lisa: 1, naabrid: ['park'], kaart: [36.8, 54.8] },
  saht:        { nimi: 'Collapsed Shaft', lyhi: 'A whole shift fell through here.', peatykk: 5, tase: [32, 33], sees: 1, teekivi: 0, lisa: 1, naabrid: ['kaevandus'], kaart: [62.3, 37.9] }
};

/* ---------- Kohad ----------
   Iga nimega koht alal: n nimi, t mis siin juhtus (üks või kaks lauset, näidatakse siis, kui kangelane esimest korda kohale jõuab; R.yl.koht).
   Samad võtmed on ala väljal `kohad` (seal lisaks x, y, r) ja need sobivad lugu-failide väljale `koht` (paigutus, siht).
   Üldised kohad igal alal: algus, tee (juhuslik koht tee ääres), saladus, lopp, teekivi. */
M.kohad = {
  kyla: {
    kiik: { n: 'The Swing', t: 'The swing is oiled, though no one swings.' },
    sein: { n: 'Wall of Remembrance', t: 'On every glove there is one name. The bottom rows are still empty.' },
    sepikoda: { n: 'Laas’s Smithy', t: 'The forge has not gone out since the plague. Laas says that otherwise it would get too quiet.' },
    saun: { n: 'Village Sauna', t: 'It is heated on Saturdays. No one goes in for the first steam: that belongs to the departed.' },
    kaev: { n: 'Village Well', t: 'The well has two buckets. The second is for strangers.' },
    pood: { n: 'Rein’s Shelter', t: 'The barrels carry the stamps of three kingdoms. Rein says they are all genuine.' },
    sild: { n: 'Jetty', t: 'Jaen’s boat is always wet and always empty.' },
    aed: { n: 'Orchard', t: 'The apples were picked from every tree, even from those whose owner is no more.' },
    mardituba: { n: 'The Pastor’s Door', t: 'There is a stack of clean paper on the threshold. It has not been touched.' }
  },
  rand: {
    algus: { n: 'Landing Place', t: 'The boat went back before you had time to look round. There are only your tracks in the sand.' },
    marutuli: { n: 'Beacon', t: 'A fire was kept here for the ships. On the last night it burned brightly, but there was no one on the ship to look.' },
    vrakk: { n: 'The Ship Hope', t: 'The ship left here full of people. It came back empty, sails up.' },
    adruvall: { n: 'Seaweed Bank', t: 'There are shoes in the seaweed. They are all for the left foot.' },
    vorgud: { n: 'Net Racks', t: 'The nets are dry and whole. The fish have been hanging on the line for a second autumn.' },
    onn: { n: 'Fisherman’s Hut', t: 'The door has been nailed shut from the outside. The window has been broken from the inside.' },
    paadid: { n: 'The Boats of Mere Farm', t: 'There are posts for three boats. Two came back empty, the third did not come.' },
    hylgekivid: { n: 'Seal Rocks', t: 'The seals were the first to leave. Before that they stared at the land for three days.' },
    laid: { n: 'The Islet', t: 'No tracks lead here. One leads away.', saladus: 1 }
  },
  talud: {
    teerist: { n: 'Crossroads', t: 'There are three farm names on the signpost. Two have been scraped off, the third can no longer be read.' },
    rehi: { n: 'Burnt Barn', t: 'The barn burned from the inside. The basket of apples at the door was left whole.' },
    kaev: { n: 'Boundary Well', t: 'Two farms argued over this well for thirty years. Now it is equally quiet on both sides of the wall.' },
    korsten: { n: 'Chimney Without a House', t: 'The house was carted away log by log. The chimney was left, because it was still warm.' },
    hirmutis: { n: 'Scarecrow', t: 'The scarecrow is wearing the farmer’s Sunday coat. The ravens are not afraid of it. They are waiting.' },
    vagu: { n: 'Unfinished Furrow', t: 'The furrow ends in the middle of the field. The plough stands upright, as if the ploughman had stepped aside for a moment.' },
    pulmalaud: { n: 'Wedding Table', t: 'The table was laid for twenty. Five came, and even they sat far apart.' },
    koorem: { n: 'Broken-Down Cart', t: 'A whole household fitted on it. Then a wheel broke, and there was no one to ask for help.' },
    kuut: { n: 'Kennel', t: 'The chain has worn the ground bare in a circle. The dog waited for three months. Then it stopped waiting.' },
    lagendik: { n: 'Hidden Clearing', t: 'Grain and a horse were hidden here from the war. The horse is gone, the rope is still tied in a knot.', saladus: 1 }
  },
  katkumagi: {
    varav: { n: 'Graveyard Gate', t: 'There are strokes on the gatepost, in fives. The last five was left unfinished.' },
    karu: { n: 'Corpse Cart', t: 'The cart was left halfway. The pulling rope is carefully coiled.' },
    esimesed: { n: 'First Rows', t: 'The first crosses have a name and a year. The next have only a farm. The last have nothing.' },
    auk: { n: 'Third Pit', t: 'Two pits are full. The third was left open, because there was no one left to do the burying.' },
    lubi: { n: 'Lime Yard', t: 'Twenty barrels of lime were brought. No boards for coffins, because the carpenter was among the first.' },
    nukk: { n: 'Small Grave', t: 'This mound is smaller than the others and made with more care. The doll’s dress is clean.' },
    leinakask: { n: 'Mourning Birch', t: 'There was a name on every ribbon. The rain washed them out.' },
    vanad: { n: 'Old Plague Crosses', t: 'For the dead of the previous plague crosses were carved from stone. There were still carvers then.' },
    labidad: { n: 'Row of Spades', t: 'Eleven spades stand in a row. The twelfth is in the church.' },
    kirik: { n: 'Outside St Martin’s Church', t: 'There are seven niches in the wall. The statues have not been stolen, there never were any.' },
    kongas: { n: 'Mound by the Forest', t: 'Someone buried their fortune here and put a cross on top so that no one would dig.', saladus: 1 }
  },
  krypt: {
    eeskoda: { n: 'Porch', t: 'The door was shut from the outside. The claw marks are on the inside.' },
    loov: { n: 'Nave', t: 'Every farm had its own pew. At the last service they all fitted in one.' },
    kell: { n: 'Foot of the Tower', t: 'The bell fell at night. The rope did not break, it was cut.' },
    ristimine: { n: 'Font', t: 'There is thin ice on the water. In the ice is the print of a small hand.' },
    kaarkamber: { n: 'Vestry', t: 'The last line of the church book ends in the middle of a name. The quill is broken.' },
    kantsel: { n: 'Pulpit', t: 'In the pulpit is the page of the last sermon. There is one word on it, and it has been crossed out.' },
    altar: { n: 'Altar', t: 'The altar cloth has been unravelled into thread. Someone needed it for bandages.' }
  },
  krypt2: {
    vaesed: { n: 'Paupers’ Corner', t: 'Here lie those the congregation paid for. The bills are still here, the names are not.' },
    luukamber: { n: 'Ossuary', t: 'The bones are stacked by kind. That way more of them fitted.' },
    aadlikud: { n: 'Tomb of the Aschenfeldts', t: 'One and the same name is on all the coffins. The lid of the last one is open, and no one has ever lain inside.' },
    vara: { n: 'Church Treasure', t: 'The silver was hidden here from the plague. The plague was not looking for silver.', saladus: 1 },
    aed: { n: 'The Spademan’s Garden', t: 'The soil has been brought from above, spadeful by spadeful. The rows are straight. The crosses are blank.' }
  },
  raba: {
    laudtee: { n: 'Start of the Boardwalk', t: 'The names of three builders are cut into the first board. The third is unfinished.' },
    turbaaugud: { n: 'Peat Pits', t: 'The pits are as long as a man. Peat is not cut like that.' },
    kell: { n: 'Sunken Bell', t: 'The bell sank into the bog together with the sledge that carried it. It stirs in the wind but makes no sound.' },
    vanker: { n: 'Carriage in the Bog Pool', t: 'The coachman drove after the lights. The lights are still burning.' },
    ussikivi: { n: 'Snake Stone', t: 'There is a wooden bowl on the stone. The ground around the stone is pressed smooth, as if someone had waited there for a long time.' },
    kuivmets: { n: 'Dead Pines', t: 'The pines died standing, and all in the same autumn.' },
    onn: { n: 'Bog-keeper’s Hut', t: 'The bog-keeper knew every tussock by name. His tracks go across the water and do not sink.' },
    otsas: { n: 'End of the Boardwalk', t: 'There have never been boards beyond this point. The tracks go on all the same.' },
    saar: { n: 'Dry Island', t: 'A pine, a stone and a chest. Someone knew how to get here and did not go back.', saladus: 1 }
  },
  uppunud: {
    teevette: { n: 'Road into the Water', t: 'The village road goes into the lake and comes out on the other side. The wheel tracks are fresh.' },
    katused: { n: 'Rooftops', t: 'There is a hollow sat into the thatch. Someone waited here a long time for a boat.' },
    torn: { n: 'Bell Tower', t: 'The tower has room for two bells. The place of the evening bell is empty.' },
    kook: { n: 'Well Sweep', t: 'The well is at the bottom of the lake. The sweep still goes up and down.' },
    hall: { n: 'Cradle', t: 'A cradle stands on the shore under a tree. It rocks, though there is no wind.' },
    ou: { n: 'Yard Without a House', t: 'The house is under water, the gate is not. The gate has been properly closed.' },
    tamm: { n: 'Dam', t: 'The dam was built for the manor’s ironworks. The village was told about it the next morning.' },
    auk: { n: 'Snake Hole', t: 'The hole in the bank is smooth as a throat. It has been used for a thousand years.' },
    katuseots: { n: 'High Roof', t: 'Everything dear was carried up onto this roof. There are no people here.', saladus: 1 }
  },
  ussipesa: {
    nahk: { n: 'The Skin', t: 'The skin is forty paces long. It was shed in a hurry.' },
    munad: { n: 'Egg Chamber', t: 'The eggs are cold. No one has been to them since the crown was taken.' },
    kuld: { n: 'Bog Gold', t: 'Brooches, coins and rings. The bog took nothing. All this was brought to it.', saladus: 1 },
    kauss: { n: 'Milk Bowl', t: 'A small bowl, right for a child’s hands. At the bottom is a ring of dried milk.' },
    kroon: { n: 'Place of the Crown', t: 'There is a ring-shaped hollow in the stone. The crown lay here so long that the stone gave way.' }
  },
  mets: {
    laager: { n: 'Hunter’s Camp', t: 'The fire is still warm. All the traps are set facing the camp.' },
    manni: { n: 'The Männi Family’s Trees', t: 'The Männi family moved up into a tree to escape the plague. The ladder was pulled up, and there it stayed.' },
    varesed: { n: 'Crows’ Oak', t: 'The birds sit in a circle and stare at the middle. There is nothing in the middle.' },
    roovlid: { n: 'Robbers’ Camp', t: 'The carts are from four farms. Nothing is missing. It was not the goods they wanted.' },
    tormimurd: { n: 'Windfall', t: 'The storm broke the trees in one night, and only here. All the trunks point towards the manor.' },
    miil: { n: 'Charcoal Burner’s Place', t: 'The kiln needs watching for seven nights. Since the sixth night the bench has been empty.' },
    koobas: { n: 'Mouth of the Wolf Cave', t: 'Three winters’ worth of bones have been carried here. Not one has tooth marks.' },
    ring: { n: 'Witches’ Ring', t: 'The ring is perfect. The grass inside it has never been trodden.', saladus: 1 }
  },
  hiis: {
    linditee: { n: 'Ribbon Path', t: 'Every ribbon is a prayer. The old ones are tied with a knot, the new ones are only thrown over a branch.' },
    ohvrikivi: { n: 'Offering Stone', t: 'There is water in the hollows and coins in the water. The newest one bears the baron’s coat of arms.' },
    riit: { n: 'Site of the Pyre', t: 'Here the keeper of the grove was burned. Grass has not grown over this spot.' },
    seitse: { n: 'Seven Stones', t: 'Six stones have sunk into the ring. The seventh stands straight.' },
    kalme: { n: 'Stone Graves', t: 'The ancestors lie with their heads to the north. The last of them has turned over.' },
    vaikus: { n: 'Quiet Tree', t: 'The branches are full of birds. Their beaks are open. There is no sound.' },
    raiesmik: { n: 'The Felling', t: 'Three stumps. They got as far as the fourth tree, but never came back.' },
    tamm: { n: 'Great Oak', t: 'There are a hundred axes in the trunk. The tree has grown over them.' },
    allikas: { n: 'Eye Spring', t: 'The water is so clear that you can see your face at the bottom. Not a reflection, but at the bottom.', saladus: 1 }
  },
  juured: {
    vaik: { n: 'Resin Chamber', t: 'In the resin there is a fly, a leaf and a ring. The ring is on a finger.' },
    kookonid: { n: 'Cocoons', t: 'The roots have wrapped them up carefully. Some of them are breathing.' },
    kirved: { n: 'Wall of Axes', t: 'The axes went through the trunk and came out here. The handles have begun to grow.' },
    pesa: { n: 'Dried-out Nest', t: 'There are bones in the nest, and silver brooches among the bones. They all belonged to one woman.', saladus: 1 },
    tuhk: { n: 'Ash Under the Roots', t: 'Among the roots is a handful of ash. All the roots grow around it, not through it.' }
  },
  park: {
    varav: { n: 'Iron Gate', t: 'The lock is on the outside. It was not to keep people out that this gate was shut.' },
    told: { n: 'Overturned Carriage', t: 'The carriage had room for four. A fifth ran alongside for as long as they could.' },
    kujud: { n: 'Row of Ancestors', t: 'The baron’s ancestors. Their faces were hacked off, so that only one would be remembered.' },
    purskkaev: { n: 'Fountain', t: 'The water disappeared on the same day that digging began beneath the manor.' },
    labyrint: { n: 'Hedge Maze', t: 'The gardener clipped the paths anew every week. They looked for him for two days.' },
    lehtla: { n: 'Arbour', t: 'There was dance music here even on the night the village burned.' },
    duell: { n: 'Duelling Ground', t: 'Twenty paces. One line of tracks turns round at the tenth.' },
    roosid: { n: 'Rose Garden', t: 'The roses were wrapped in linen for the winter. The same winter the village buried its dead without linen.' },
    mois: { n: 'Outside the Manor', t: 'There is a light in every window. Not one shadow moves.' },
    salaaed: { n: 'Behind the Hedge', t: 'A bench for two. A name is carved on one side; on the other it has been cut out.', saladus: 1 }
  },
  mois: {
    hall: { n: 'Entrance Hall', t: 'The chandelier fell among the guests. The music did not stop.' },
    soogisaal: { n: 'Dining Room', t: 'The table is laid for twelve. The thirteenth chair stands facing the wall.' },
    raamatukogu: { n: 'Library', t: 'One and the same word has been cut out of every book.' },
    peeglisaal: { n: 'Hall of Mirrors', t: 'In the mirrors everything is as it was yesterday. You are not there.' },
    muusika: { n: 'Music Room', t: 'There is dust on the keys. On one key there is none.' },
    magamistuba: { n: 'The Baron’s Bedroom', t: 'The bed has not been slept in for three years. The chair in front of the mirror is worn through.' },
    maalid: { n: 'Portrait Corridor', t: 'The faces have been burned out of the portraits. Whoever did it held the candle very steadily.' },
    kook: { n: 'Kitchen', t: 'The cook put a pot on the fire and went to see who was calling.' },
    kabinet: { n: 'Locked Study', t: 'The door was locked. The key was on the other side, under the rug, as if someone had been expected.', saladus: 1 }
  },
  rauakoda: {
    ahjud: { n: 'Great Furnaces', t: 'The furnaces have not been put out for three years. The stokers have been changed often.' },
    valu: { n: 'Casting Hall', t: 'In the sand there is a mould of a hand and a mould of a foot. There are nine moulds of a face, and none of them would do.' },
    vasar: { n: 'Water Hammer', t: 'The water has dried up. The hammer still beats.' },
    ladu: { n: 'Sky-Iron Store', t: 'If you put your ear to the ingots, you can hear someone reading names.', saladus: 1 },
    toolised: { n: 'Workers’ Corner', t: 'You had to hand in your name at the gate. You got a number for it.' },
    nimesaal: { n: 'Hall of Names', t: 'The same name is on three plates. One did not give him peace.' }
  },
  kaevandus: {
    suu: { n: 'Mouth of the Mine', t: 'On the post it says how many men went down. Every day the number has been corrected to a smaller one.' },
    vagonetid: { n: 'Last Mine Cart', t: 'The cart came up without the men. The lamps were all in it, and they were burning.' },
    varing: { n: 'Cave-in', t: 'Someone is knocking behind the cave-in. Three times, then silence, then again.' },
    kristallid: { n: 'First Crystals', t: 'The crystals grow towards wherever people are talking.' },
    redelid: { n: 'Ladders', t: 'The ladders have been sawn through. From above.' },
    lambid: { n: 'Lamp Room', t: 'Every lamp has a number. Under the number there is a scratch where the name was.' },
    tasku: { n: 'Walled-up Hollow', t: 'The wall was built in a hurry. The mortar is on the inside.', saladus: 1 }
  },
  sulg: {
    eesvolv: { n: 'Front Vault', t: 'People without faces are carved in the walls. The carver made no mistake.' },
    kujud: { n: 'Row of Statues', t: 'Seven statues. Six look down, the seventh towards the door.' },
    valve: { n: 'Guard Chamber', t: 'The guards are still standing. No one told them that their time is up.' },
    kivid: { n: 'Six Name Stones', t: 'Six stones are glowing. The seventh place is empty and clean.' },
    uks: { n: 'Last Door', t: 'The door was closed from the inside.' },
    annid: { n: 'Chamber of Gifts', t: 'Seven things were brought here. The marks in the dust are still there, each with its own shape.', saladus: 1 }
  },
  haud: {
    ribid: { n: 'Ribs', t: 'These are not pillars.' },
    nimepuu: { n: 'Name Tree', t: 'On every tag there is a name that was tried. None of them fitted.' },
    kaed: { n: 'Hands of Glass', t: 'They were not trying to escape. They were trying to hold on.' },
    syda: { n: 'Old Sun', t: 'It is huge and cold. It is listening.' },
    kild: { n: 'First Shard', t: 'This piece broke off before the fall. It still remembers what it was like up there.', saladus: 1 }
  },
  kaev: {
    algus: { n: 'Rim of the Well', t: 'The stone falls and falls. No sound ever comes.' }
  },
  laev: {
    lastiruum: { n: 'Hold', t: 'The barrels are closed and dry. No one here died of thirst.' },
    kajutid: { n: 'Cabins', t: 'There is a chalk cross on each door. The last cross was made from the inside.' },
    kapten: { n: 'Captain’s Cabin', t: 'According to the logbook the ship is still sailing.' }
  },
  kelder: {
    varud: { n: 'Winter Stores', t: 'The food would have lasted until spring. They did not.' },
    asemed: { n: 'Beds', t: 'Five beds. A sixth was never made.' },
    tagakelder: { n: 'Back Cellar', t: 'The partition was built later, and quickly.' }
  },
  roosaar: {
    maabumine: { n: 'Path in the Reeds', t: 'The reeds are broken in half. The breaks are still green.' },
    mets: { n: 'Burial Island', t: 'Those who were not allowed near the church were brought here.' },
    laulukivi: { n: 'Song Stone', t: 'The stone is smooth from sitting. On the side towards the water it is always wet.' }
  },
  veski: {
    jahuruum: { n: 'Flour Room', t: 'There are tracks in the flour. They go to the scales and back, to the scales and back.' },
    kivid: { n: 'Millstone Room', t: 'The stones turn empty. No one has the heart to stop them.' },
    luus: { n: 'Sluice Chamber', t: 'The miller closed the sluice himself. He was promised a new mill by word of mouth.' }
  },
  hundikoobas: {
    luuaed: { n: 'Bone Garden', t: 'The bones are laid in a row, the bigger ones first. That is what a human does.' },
    asemed: { n: 'Wolf Beds', t: 'There are shirts on the beds. They are all whole and folded.' },
    sygavik: { n: 'Back of the Cave', t: 'On the wall is the mark of Hundi farm. It was made with a claw.' }
  },
  kabel: {
    saal: { n: 'Chapel Hall', t: 'The stones in the wall have hollows. They once stood in the grove.' },
    kong: { n: 'Cell', t: 'The keeper of the grove was held here for three nights. On the wall are three strokes and one bird.' }
  },
  viinakook: {
    kelder: { n: 'Barrel Cellar', t: 'Every barrel is one village’s grain. The names of the villages are on the barrels, the villages are no more.' },
    ahi: { n: 'The Still', t: 'The still is hot. The distiller fell asleep beside it, and someone else went on with the work.' }
  },
  saht: {
    kukkumine: { n: 'Where They Fell', t: 'A whole shift fell through here. The next one was sent to look for them.' },
    pohi: { n: 'Bottom of the Shaft', t: 'The helmets are in a row. Someone counts them every day.' }
  }
};
for (const a in M.kohad) for (const k in M.kohad[a]) M.kohad[a][k].id = k;

/* ---------- Ilm: iga ala oma meeleolu ----------
   taust = ümbritsev valgus, suund = kust taevavalgus tuleb (maailma teljed, z üles), varv × tugevus = taevavalgus (mootor korrutab taust × 1,5 ja taevavalgus × 1,9),
   udu { v, tihedus }, sadu null|'vihm'|'lehed'|'tuhk'|'lumi'|'sademed'|'tolm', toon = värvitoon (mootor) */
const I = (taust, suund, varv, tugevus, uv, ut, sadu, toon) => ({ taust, suund, varv, tugevus, udu: { v: uv, tihedus: ut }, sadu, toon });
M.ILM = {
  kyla:      I([.14, .135, .20], [-.55, -.45, .5], [1.05, .66, .42], .85, [.34, .34, .42], .08, 'lehed', 'kyla'),        // viimane soe valgus mere poolt
  rand:      I([.13, .17, .23], [-.45, -.7, .55], [.60, .80, 1.05], .85, [.34, .42, .50], .17, null, 'rand'),
  talud:     I([.12, .15, .24], [-.6, -.4, .6], [.58, .72, 1.08], 1.0, [.32, .33, .36], .10, 'lehed', 'talud'),
  katkumagi: I([.11, .14, .165], [-.3, -.75, .6], [.60, .76, .86], .75, [.33, .37, .38], .18, 'vihm', 'katkumagi'),
  krypt:     I([.075, .08, .10], [.5, -.5, .7], [.50, .62, .82], .20, [.20, .22, .27], .05, 'tolm', 'krypt'),
  krypt2:    I([.062, .072, .092], [.4, -.5, .8], [.42, .54, .74], .16, [.14, .17, .21], .10, null, 'krypt'),
  raba:      I([.10, .145, .15], [-.4, -.5, .75], [.52, .80, .78], .75, [.34, .42, .39], .30, null, 'raba'),
  uppunud:   I([.10, .15, .20], [-.6, -.3, .7], [.50, .75, .95], .80, [.28, .38, .43], .24, 'vihm', 'uppunud'),
  ussipesa:  I([.075, .095, .08], [.3, -.6, .8], [.44, .62, .46], .18, [.16, .23, .17], .12, 'tolm', 'ussipesa'),
  mets:      I([.10, .11, .15], [.55, -.55, .62], [1.0, .76, .48], .75, [.25, .25, .24], .15, 'lehed', 'mets'),
  hiis:      I([.11, .13, .15], [-.35, -.6, .75], [.95, .86, .55], .85, [.32, .34, .29], .20, 'tolm', 'hiis'),
  juured:    I([.08, .074, .064], [.3, -.6, .8], [.62, .50, .32], .18, [.22, .16, .09], .10, 'tolm', 'juured'),
  park:      I([.10, .12, .19], [.6, -.45, .6], [.55, .68, 1.08], .95, [.27, .30, .38], .14, 'lehed', 'park'),
  mois:      I([.085, .075, .085], [.5, -.5, .8], [.66, .60, .74], .16, [.20, .17, .20], .04, 'tolm', 'mois'),
  rauakoda:  I([.075, .055, .05], [.4, -.6, .7], [.92, .50, .30], .15, [.26, .14, .09], .10, 'sademed', 'rauakoda'),
  kaevandus: I([.068, .066, .078], [.3, -.6, .8], [.52, .50, .58], .15, [.17, .14, .14], .10, 'tolm', 'kaevandus'),
  sulg:      I([.072, .072, .086], [-.4, -.6, .8], [.60, .58, .64], .19, [.17, .16, .19], .08, 'tolm', 'sulg'),
  haud:      I([.072, .058, .084], [.2, -.7, .7], [.62, .40, .56], .22, [.20, .08, .08], .12, 'tuhk', 'haud'),
  kaev:      I([.066, .068, .088], [.3, -.6, .8], [.46, .50, .70], .16, [.14, .15, .20], .12, null, 'krypt'),
  laev:      I([.068, .084, .10], [-.4, -.6, .7], [.44, .60, .72], .20, [.17, .24, .28], .10, null, 'uppunud'),
  kelder:    I([.068, .065, .066], [.3, -.6, .8], [.56, .50, .44], .14, [.15, .13, .11], .05, 'tolm', 'krypt'),
  roosaar:   I([.105, .145, .14], [-.4, -.5, .7], [.60, .82, .66], .75, [.33, .39, .33], .28, null, 'raba'),
  veski:     I([.080, .086, .096], [-.4, -.6, .7], [.54, .62, .70], .22, [.20, .23, .25], .06, 'tolm', 'uppunud'),
  hundikoobas: I([.074, .074, .088], [.3, -.6, .8], [.50, .54, .66], .17, [.15, .15, .18], .08, null, 'mets'),
  kabel:     I([.070, .074, .082], [.5, -.5, .7], [.62, .68, .76], .20, [.19, .20, .22], .06, 'tolm', 'krypt'),
  viinakook: I([.085, .070, .062], [.4, -.6, .7], [.86, .56, .34], .19, [.23, .16, .11], .08, 'tolm', 'rauakoda'),
  saht:      I([.062, .060, .072], [.3, -.6, .8], [.48, .44, .54], .13, [.16, .10, .10], .12, 'tolm', 'kaevandus')
};
/* Küla pärast lõppu: 'ytle' punane õhtu, rahvas rannas; 'anna' kuldne hommik; 'sulge' hall hommik */
M.HOMMIK = {
  ytle:  { taust: [.27, .19, .22], suund: [-.72, -.42, .34], varv: [1, .40, .24], tugevus: 1.15, udu: { v: [.62, .32, .30], tihedus: .07 }, sadu: null, toon: 'hommik' },
  anna:  { taust: [.29, .27, .27], suund: [-.60, -.45, .55], varv: [1, .76, .46], tugevus: 1.10, udu: { v: [.66, .54, .42], tihedus: .06 }, sadu: null, toon: 'hommik' },
  sulge: { taust: [.25, .27, .31], suund: [-.55, -.50, .66], varv: [.86, .88, .92], tugevus: .78, udu: { v: [.55, .58, .64], tihedus: .10 }, sadu: null, toon: 'rand' }
};
/* Teisel saarel on oma valgus: seda esimese saare lõpp ei muuda */
M.ilm = (id, o) => {
  if (M.alad[id] && M.alad[id].talv) return R.koopia(M.ILM[id]); if (id === 'kyla' && M.talvel && M.talvel(o && o.K)) return R.koopia(M.ILM.kylatalv);      // 9. peatükk: talve ei soojenda ükski lõpp
  const q = R.koopia(M.ILM[(o && o.ilme) || id] || M.ILM.kelder), l = o && o.K && M.saar(id) === 1 ? M.hommik(o.K) : ''; if (!l) return q; const h = R.koopia(M.HOMMIK[l]); if (id === 'kyla') return Object.assign(q, h);
  // päike on tagasi ka mujal: välialad jäävad oma nägu, aga valgus on soojem ja udu hõredam (vanadel aegadel, raskusel 1–2, on jälle hämar)
  if (M.alad[id] && !M.alad[id].sees && !o.raskus) { const s = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k); q.taust = s(q.taust, h.taust, .45); q.varv = s(q.varv, h.varv, .55); q.tugevus = q.tugevus * .5 + h.tugevus * .65; q.suund = h.suund; q.udu.tihedus *= .6; q.udu.v = s(q.udu.v, h.udu.v, .4); if (q.sadu === 'vihm') q.sadu = null; } return q;
};
/* Milline lõpp on kangelasel tehtud: 'ytle' | 'anna' | 'sulge' | '' (lipu lopp paneb juhtkood) */
M.hommik = K => { const l = (K && K.edu && K.edu.lipud) || {}; for (const k in M.HOMMIK) if (l.lopp === k || l['lopp_' + k]) return k; return ''; };
M.HELI = {
  kyla: { muusika: 'kyla', taust: 'kyla' }, rand: { muusika: 'rand', taust: 'meri' }, talud: { muusika: 'talud', taust: 'tuul' }, katkumagi: { muusika: 'katku', taust: 'vihm' }, krypt: { muusika: 'kirik', taust: 'kirik' }, krypt2: { muusika: 'krypt', taust: 'krypt' },
  raba: { muusika: 'raba', taust: 'raba' }, uppunud: { muusika: 'uppunud', taust: 'vesi' }, ussipesa: { muusika: 'ussipesa', taust: 'koobas' }, mets: { muusika: 'mets', taust: 'mets' }, hiis: { muusika: 'hiis', taust: 'vaikus' }, juured: { muusika: 'juured', taust: 'koobas' },
  park: { muusika: 'mois', taust: 'park' }, mois: { muusika: 'mois', taust: 'maja' }, rauakoda: { muusika: 'rauakoda', taust: 'ahjud' }, kaevandus: { muusika: 'kaevandus', taust: 'kaevandus' }, sulg: { muusika: 'sulg', taust: 'sulg' }, haud: { muusika: 'haud', taust: 'haud' }, kaev: { muusika: 'krypt', taust: 'koobas' },
  laev: { muusika: 'rand', taust: 'vesi' }, kelder: { muusika: 'talud', taust: 'koobas' }, roosaar: { muusika: 'raba', taust: 'raba' }, veski: { muusika: 'uppunud', taust: 'vesi' }, hundikoobas: { muusika: 'mets', taust: 'koobas' }, kabel: { muusika: 'kirik', taust: 'kirik' }, viinakook: { muusika: 'rauakoda', taust: 'ahjud' }, saht: { muusika: 'kaevandus', taust: 'kaevandus' }
};

/* ---------- Kaks saart ----------
   Kodu on küla, kuhu lõng koju toob ja kus kangelane pärast surma ärkab. Käändes nimed on siin valmis, lõppu juurde ei liideta (inglise keeles on väljend teistsugune). */
M.SAARED = {
  1: { nimi: 'Loojasaar', kodu: 'kyla', kohas: 'in Koidu village', kohta: 'to Koidu village' },
  2: { nimi: 'Päevasaar', kodu: 'sadam', kohas: 'in Evening Harbour', kohta: 'to Evening Harbour' }
};
M.saar = id => (M.alad[id] && M.alad[id].saar) || 1;
/* Selle saare kodu, kus on ala id: { id, kohas, kohta }. Kuni teise saare kodu ei ole tehtud, on kodu Koidu küla. */
M.kodu = id => { const s = M.SAARED[M.saar(id)] || M.SAARED[1], q = M.alad[s.kodu] ? s : M.SAARED[1]; return { id: q.kodu, kohas: q.kohas, kohta: q.kohta }; };
/* Kes mida teeb: sama töö, igal saarel oma inimene. roll: sepp | pood | mall (laud, kus asju ära tuntakse) | ravi | aidakast | pors; '' = seda ei paku siin keegi */
M.TEENIJAD = {
  1: { sepp: 'laas', pood: 'rein', mall: 'ell', ravi: 'viiu', pors: 'rein' },
  2: { sepp: 'ott', pood: 'hilja', mall: 'kreet', ravi: 'ingel', aidakast: 'charlotte', pors: 'rein' }
};
M.teenija = (roll, saar) => (M.TEENIJAD[saar] || M.TEENIJAD[1])[roll] || '';
/* Kas see paik on selle kangelase mängus olemas (kaart, loendid, teejuht, väljapääs) */
const tingimus = (K, kui) => { if (R.lugu && R.lugu.sobib) return !!R.lugu.sobib(K, kui); const l = (K && K.edu && K.edu.lipud) || {}; return [].concat(kui.on || []).every(f => l[f]) && ![].concat(kui.ei || []).some(f => l[f]); };
/* Paiga laadimislause: teisel saarel võib see looga muutuda (M.LYHI_HILJEM, maailm2.js) */
M.lyhi = (A, K) => { const T = M.LYHI_HILJEM, l = K && K.edu && K.edu.lipud; if (T && l) for (const id in T) if (M.alad[id] === A && [].concat(T[id][0]).every(n => l[n])) return T[id][1]; return (A && A.lyhi) || ''; };
M.nahtav = (K, id) => { const A = M.alad[id], kui = A && (A.kui || (A.saar > 1 ? { on: ['lopp'] } : null)); return !!A && (!kui || tingimus(K, kui)); };
/* Kas kangelane tohib sinna minna. Teisele saarele saab siis, kui pulmakutse on loetud; kes on seal juba käinud, pääseb alati tagasi */
M.lahti = (K, id) => { if (M.saar(id) === 1) return !!M.alad[id]; if (!M.nahtav(K, id)) return false; if (M.saar(id) === 3) return true; const E = (K && K.edu) || {}; if (M.alad[id].lahti && !M.alad[id].lahti(K)) return false; return !(R.lugu && R.lugu.kirjad && R.lugu.kirjad.pulmakutse) || !!(E.kaidud && E.kaidud[M.SAARED[2].kodu]) || (Array.isArray(E.loetud) && E.loetud.includes('pulmakutse')); };
/* Raskus kehtib seal, mille lugu on läbi: teisel saarel on see 0, kuni lipp lopp2 puudub */
/* Kas ala tõuseb kangelasega kaasa: teine saar ja 9. peatüki talv */
/* Mis lehel paik kaardil ja raamatus on: Jäätee kuulub kaardil mandri juurde (väli leht), ehkki kodu on tal veel saarel */
M.leht = id => (M.alad[id] && M.alad[id].leht) || M.saar(id);
M.touseb = id => M.saar(id) > 1 || !!(M.alad[id] && M.alad[id].talv);
const saabusVali = id => (M.alad[id] && M.alad[id].saabus) || (M.saar(id) > 1 ? 'saabus2' : 'saabus3');      // 10. peatüki aladel on oma arv: saabus4 (maailm4.js)
M.raskus = (K, id) => (M.alad[id] && (M.alad[id].talv || M.alad[id].labi) ? (K && K.edu && K.edu.lipud && K.edu.lipud[M.alad[id].labi || 'peatykk9_labi'] && K.raskus) || 0 : M.saar(id) === 1 || (K && K.edu && K.edu.lipud && K.edu.lipud.lopp2) ? (K && K.raskus) || 0 : 0);
/* Ala tasemed [algus, lõpp] nii, nagu neid näitavad kaart ja sildid. Teine saar tõuseb kangelasega kaasa: E.saabus2 on tase, millega ta sinna esimest korda jõudis,
   ja ükski paik ei ole sellest rohkem kui ühe võrra madalam. raskus: kui see on juba teada (koos mängides ütleb selle võõrustaja). Bossi tase on ala ülemine. */
M.saabub = K => { const V = Object.values((K && K.varustus) || {}).filter(e => e && e.t > 0); return Math.max((K && K.tase) || 1, V.length ? Math.round(V.reduce((s, e) => s + e.t, 0) / V.length) : 0); };      // tase või seljas olevate asjade keskmine tase (Põhjatust kaevust saab asju kuni 60. tasemeni)
M.saabus = (K, id) => { if (K && K.edu && M.touseb(id)) { const v = saabusVali(id); if (!K.edu[v]) K.edu[v] = M.saabub(K); } };      // esimene kord üle mere: tase jääb meelde
M.tasemed = (K, id, raskus) => {
  const t = (M.alad[id] || {}).tase || [1, 1]; if (!M.touseb(id)) return t.slice(); const r = raskus === undefined || raskus === null ? M.raskus(K, id) : raskus, s = Math.floor(((K && K.edu && K.edu[saabusVali(id)]) || M.saabub(K)) - 1);
  return t.map(a => (r ? Math.round((r > 1 ? 56 : 50) + (a - 38) / 2) : Math.max(a, s)));
};
/* Kus kangelane seisab, kui mäng avatakse: välialal sealsamas, koopas ja majas selle saare kodus. Pooleli jäänud ülesõit algab otsast. */
M.jatkab = K => { const E = (K && K.edu) || {}, id = E.ala, A = M.alad[id]; return A && !A.sees ? id : M.saar(id) === 1 && E.kaidud && !E.kaidud[M.SAARED[1].kodu] ? 'rand' : M.kodu(id).id; };

if (M.seo) M.seo();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
