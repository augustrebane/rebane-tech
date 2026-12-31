/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu7.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 13. peatükk „Peotäis tuult“ (rpg/MAAILM7.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Pealtkuulaja külas ja tuulikute mäel augustis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk13() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 12. peatükiga nagu enne. Teine kutse ei tee midagi.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne raamatu sammu tohib seda, et mölder jahvatas öösel haigetele, ainult aimata (tühjad kotid, igal ühe talu märk); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk13 = () => {
if (L.ylesanded.tuul || !L.ylesanded.liiv) return false;      // 13. peatükk algab sealt, kus 12. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA13 = L.PEA[13] = 140000, KORV13 = L.KORV[13] = 41000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 13, yl: 'tuul', nimi: 'A Handful of Wind',
  tekst: 'On the hill stands a windmill nobody takes grain to. Everybody has heard why. Nobody has said it.',
  kokkuvote: 'The mill turns by day and the queue reaches down the hill. They still talk in the queue, but now they look first to see whose mouth it is.' });

/* ---------- Pealtkuulaja küla rahvas ---------- */
lisa('tegelased', {
  reet: { nimi: 'They-Say Reet', amet: 'poepidaja', vanus: 44, ala: 'tuulekyla', koht: 'pood', teenused: ['pood'],
    kirjeldus: 'Sells buttons, nails and news. The news comes free with the goods.' },
  kustas: { nimi: 'Heard-It Kustas', amet: 'sepp', vanus: 51, ala: 'tuulekyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Over the hammer he hears only half a story. He makes the other half himself, because he cannot stand unfinished work.' },
  tiit: { nimi: 'Neighbour Tiit', amet: 'talumees', vanus: 37, ala: 'tuulekyla', koht: 'aed', teenused: ['aidakast'],
    kirjeldus: 'Everything he knows, the neighbour told him. The neighbour says the same about Tiit.' },
  mai: { nimi: 'Reportedly Mai', amet: 'ravitseja', vanus: 63, ala: 'tuulekyla', koht: 'pink', teenused: ['ravi'],
    kirjeldus: 'Knows a herb for every ailment and three stories for every herb. One of them works.' },
  jaak: { nimi: 'Flour-Jaak', amet: 'miller', vanus: 0, ala: 'suurtuulik', koht: 'trepp', teenused: [], kunst: 'molder', kui: { voi: [{ yl: 'tuul', etapp: ['trepp', 'tagasi', 'kott'] }, { on: ['peatykk13_labi'] }] },
    kirjeldus: 'Sits on the mill steps and sifts something through his fingers. Behind his ears is two-year-old flour.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  tuul: { nimi: 'A Handful of Wind', peatykk: 13, pea: 1, etapid: [
    { id: 'kaarel', tekst: 'Talk to Somebody Kaarel at Nobody’s Tavern.', siht: { k: 'raagi', npc: 'kaarel' } },
    { id: 'reet', tekst: 'Go to Eavesdrop village and talk to They-Say Reet.', lyhi: 'Talk to They-Say Reet in Eavesdrop village.', siht: { k: 'raagi', npc: 'reet' } },
    { id: 'kustas', tekst: 'Pass Reet’s news on to Heard-It Kustas at the forge.', siht: { k: 'raagi', npc: 'kustas' } },
    { id: 'tiit', tekst: 'Talk to Neighbour Tiit. He is already waving at you.', siht: { k: 'raagi', npc: 'tiit' } },
    { id: 'kotid', tekst: 'Look at three scarecrows in Stackland. They are wearing sacks.', lyhi: 'Look at three scarecrows in Stackland.', siht: { k: 'leia', asi: 'hirmutis', n: 3 } },
    { id: 'uks', tekst: 'Read the note on the miller’s door on Seven Mills Hill.', siht: { k: 'loe', kiri: 'moldriuks' } },
    { id: 'raamat', tekst: 'Find the miller’s book in his storehouse and read it.', siht: { k: 'loe', kiri: 'moldriraamat' } },
    { id: 'molder', tekst: 'Go to the Great Mill. Hold out, and when he asks, go to him from shelter to shelter and answer.', lyhi: 'Go to the Great Mill.', siht: { k: 'tapa', t: 'molder', n: 1 } },
    { id: 'trepp', tekst: 'Talk to Flour-Jaak on the mill steps.', siht: { k: 'raagi', npc: 'jaak' } },
    { id: 'tagasi', tekst: 'Go back to They-Say Reet.', siht: { k: 'raagi', npc: 'reet' } },
    { id: 'kott', tekst: 'See what is behind Reet’s door.', siht: { k: 'kasuta', obj: 'jahukott_uksel' } } ],
    tasu: { xp: PEA13, taaler: 13500, ese: 'relv' } },
  karu: { nimi: 'The Bear on the Church Roof', peatykk: 13, andja: 'tiit', etapid: [
    { id: 'kustas', tekst: 'Ask Heard-It Kustas where he got the bear.', siht: { k: 'raagi', npc: 'kustas' } },
    { id: 'mai', tekst: 'Ask Reportedly Mai where she got the badger.', siht: { k: 'raagi', npc: 'mai' } },
    { id: 'katus', tekst: 'Look at Reet’s roof yourself.', siht: { k: 'kasuta', obj: 'katusekass' } } ],
    tasu: { xp: KORV13, taaler: 4400 } },
  siim: { nimi: 'Big Mouth', peatykk: 13, andja: 'mai', etapid: [
    { id: 'siim', tekst: 'Find Bigmouth Siim in Stackland.', siht: { k: 'tapa', t: 'suursuu', n: 1 } },
    { id: 'mai', tekst: 'Talk to Reportedly Mai.', siht: { k: 'raagi', npc: 'mai' } } ],
    tasu: { xp: KORV13, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta otsib esimest suud ---------- */
lisa('bossid', {
  molder: { nimi: 'The Miller', ala: 'suurtuulik', kutsutakse: 'The Miller', toeline: null, vihjed: [], kordus: 'peatykk13_labi',
    tekstEnne: '“There is no grain. I grind what I am brought.”',
    tekstHyyd: 'He listens to the name go by on the wind and shakes his head: that one came from somebody else too.',
    tekstParast: 'The wind stands still. He takes the label off a sack, reads it and turns it over. The other side is clean.',
    opetus: { kes: 'mina', tekst: 'He asks who said it. I will go to him, from shelter to shelter, and answer.' },
    sona: { kes: 'mina', tekst: '“I said it,” you say. “About the cat. It went on from my own mouth.”' },
    jargud: [
      { nimi: 'Millstone', tekst: '“The stone goes round. So does the talk.”' },
      { nimi: 'Turns the Mill', tekst: '“They bring it from every side. And nobody is the beginning.”' },
      { nimi: 'All the Winds', tekst: '“Who said it? Who said it? Who?”' } ],
    voitluses: ['“Seven hundred sacks of talk. A label on every one: they say.”', '“I sifted all of it. All of it is chaff.”', '“The wind is better at night. And nobody looks at night.”', '“Somebody whispers it, and I have to grind it fine.”'],
    tekstEnne2: '“The queue is down there. Or have you come to try your strength?”',
    voitluses2: ['“Good rye this year. Mind the stone!”', '“They say you hit hard. I am checking.”', '“Faster, I have Tiit’s oats at three!”'],
    tekstParast2: 'He beats the flour off his sleeves and gives you a hot barley loaf. There is no label on it. Everybody knows where it came from.' }
});
lisa('nimegaKoletised', {
  suursuu: { nimi: 'Bigmouth Siim', t: 'jutukott', ala: 'kuhjamaa', koht: 'suurkuhi', kaasa: 'jutukott', kaaslased: [4, 6], lause: 'He swallows the other bags and grows with every tale.', tekst: 'He was an ordinary bag until somebody trusted him with a first secret. Nobody could tie him shut: the string was shorter than the story.' },
  tiivajyri: { nimi: 'Wing-Jüri', t: 'labahull', ala: 'veskimagi', koht: 'murdtiib', kaasa: 'koodimees', kaaslased: [1, 2], lause: 'He has one sail in front and one behind. His sides are open.', tekst: 'In spring he promised the tavern he would fly down off the hill. He got the sails off. He has yet to come down.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot7.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  koodivars: ['Two sticks and a leather strap. The short end is called the enemy, the long end the friend.',
    'The thresher hit the rye three times and the air once, to straighten his back. The fourth stroke sent the chaff flying in a neat row.',
    'The man who borrowed it brought it back and asked if it was safe to stand in front of. It is not.'],
  tuulelipp: ['A wooden fish that sat on a roof ridge for fifty years and always looked where the bad weather came from.',
    'In the morning the farmer looked first at the fish and then at his wife. The fish was wrong less often.',
    'Now it sits among the arrows and turns the nose of each one slightly more right.'],
  aganapeotais: ['A handful of chaff that never runs out.',
    'The winnower threw the grain in the air and caught only what was heavy. The light part went into the neighbour’s yard.',
    'Anyone who comes too close to you is light as well. Throw it up and see where he lands.'],
  moldripoll: ['A linen apron so floury that it stands up by itself.',
    'The miller wore it in storms too. He said the apron held him down, and not the other way round.',
    'In the pocket are seven strings, and on the end of each string is the creak of one door.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('moldriuks', 'Note on the Miller’s Door', { ala: 'veskimagi', koht: 'majauks', p: 'silt', silt: 'Note on the door' }, [
  'I GRIND EVEN IF YOU CANNOT PAY. JAAK.',
  'BELOW, IN A SECOND HAND: DO NOT COME HERE. THEY SAY.',
  'IN A THIRD: WHAT DO THEY SAY?',
  'IN A FOURTH: THE SAME.',
  'IN A FIFTH: OH, I SEE.']);
kiri('moldriraamat', 'The Miller’s Book', { ala: 'veskimagi', koht: 'ladu', p: 'kirjapult', silt: 'The Miller’s Book' }, [
  'BY DAY: TIIT, TWO SACKS, PAID IN EGGS.',
  'BY NIGHT: THE FARM WITH THE RED SHUTTER. ALL SICK. ONE SACK BEHIND THE DOOR. PAYMENT: A DASH.',
  'BY NIGHT: THE FARM WITH TWO BIRCHES. ONE SACK. A DASH.',
  'BY NIGHT: DASH. DASH. DASH.',
  'I DID NOT KNOCK. THEY WOULD HAVE TO GET UP AND THANK ME.',
  'LAST LINE: TODAY NOTHING WAS BROUGHT. I ASKED WHY. I WAS TOLD THAT THEY SAY.']);
kiri('tuuletahvel', 'The News Board', { ala: 'tuulekyla', koht: 'tahvel', p: 'kriidipakk', silt: 'Board by the well' }, [
  'LOST: ONE MITTEN. FOUND: ONE MITTEN. NOT THE SAME ONE.',
  'WHOEVER TAKES WATER FROM MY WELL KNOWS WHO THEY ARE. SO DOES EVERYONE ELSE.',
  'EVERYTHING WRITTEN HERE IS TRUE. SIGNED: SOMEBODY.']);
const ETAPP = (...e) => ({ yl: 'tuul', etapp: e });
L.paigutus.push(
  { ala: 'kuhjamaa', id: 'hirmutis_luuk', koht: 'hirmutis1', p: 'kotihirmutis', v: 1, asi: 'hirmutis', tegu: 'kasuta', silt: 'Scarecrow in a red scarf', dialoog: 'hirmutis_luuk', kui: ETAPP('kotid') },
  { ala: 'kuhjamaa', id: 'hirmutis_kask', koht: 'hirmutis2', p: 'kotihirmutis', v: 2, asi: 'hirmutis', tegu: 'kasuta', silt: 'Scarecrow in a hat', dialoog: 'hirmutis_kask', kui: ETAPP('kotid') },
  { ala: 'kuhjamaa', id: 'hirmutis_pott', koht: 'hirmutis3', p: 'kotihirmutis', v: 3, asi: 'hirmutis', tegu: 'kasuta', silt: 'Scarecrow with a pot on its head', dialoog: 'hirmutis_pott', kui: ETAPP('kotid') },
  { ala: 'tuulekyla', id: 'katusekass', koht: 'redel', p: 'redel', tegu: 'kasuta', silt: 'Ladder by Reet’s roof', dialoog: 'katusekass', kui: { yl: 'karu', etapp: 'katus' } },
  { ala: 'tuulekyla', id: 'jahukott_uksel', koht: 'reedauks', p: 'jahukott', tegu: 'kasuta', silt: 'Sack behind the door', dialoog: 'jahukott_uksel', kui: ETAPP('kott') },
  { ala: 'tuulekyla', id: 'jahukott_parast', koht: 'reedauks', p: 'jahukott', tegu: 'kasuta', kordub: 1, silt: 'Sack of flour', kui: { on: ['peatykk13_labi'] }, tekst: 'There is a label on the sack: “To Tiit. From Reet.” Behind Tiit’s door is another, with the names the other way round.' }
);

/* ################# Jutud ################# */
d('kaarel_tuul', 'kaarel', { kui: { yl: 'tuul', etapp: 'kaarel' }, tahtsus: 100 }, [
  ['kaarel', 'I went over the hill for oats. The wind there blows from every side at once. The cart passed me twice.'],
  ['mina', 'An empty cart?'],
  ['kaarel', 'The horse was in front, looking over his shoulder. He said nothing, and for him that is a very bad sign.'],
  ['mina', 'What do they say in that village?'],
  ['kaarel', 'Everything. But ask who said it and it goes quiet. They say you must not go up the hill. That is all I know, I only repeat it.'] ]);
d('reet_kass', 'reet', { kui: { yl: 'tuul', etapp: 'reet' }, tahtsus: 100 }, [
  ['reet', 'A new face! They say you came from the tavern, drank one milk and paid at once. A pleasant person.'],
  ['mina', 'Who says that?'],
  ['reet', 'They say. Listen, I am stuck behind the counter. Stop at the forge and say my cat is sitting on the roof. Kustas has a ladder.'],
  ['mina', 'The cat is on the roof. Is that all?'],
  ['reet', 'What is there to add? A cat and a roof. You may say she is pretty, if you like.'] ]);
d('kustas_kass', 'kustas', { kui: { yl: 'tuul', etapp: 'kustas' }, tahtsus: 100 }, [
  ['mina', 'Reet’s cat is sitting on the roof.'],
  ['kustas', 'What is sitting on the roof?'],
  ['jutustaja', 'The hammer keeps going. You shout it again. He nods as if he had long expected something of the kind.'],
  ['kustas', 'Big?'],
  ['mina', 'Ordinary.'],
  ['kustas', 'Big, then. I will tell Mai too, she has to know. No ladder today. If it is up on the roof already, who knows what else it has in mind.'] ]);
d('tiit_karu', 'tiit', { kui: { yl: 'tuul', etapp: 'tiit' }, tahtsus: 100 }, [
  ['tiit', 'Have you heard? There is a bear on the church roof! It ate the bell-ringer’s boots.'],
  ['mina', 'Who said so?'],
  ['tiit', 'The neighbour. Somebody told the neighbour. I am not saying anything, I am only talking.'],
  ['mina', 'You do not even have a church here.'],
  ['tiit', 'There, you see, then it is even worse. It was the same with the miller. They say he ground the plague. Who fetched flour there I cannot say, but we have plenty of sacks. The scarecrows wear them. Birds do not mind, people do.'] ]);
d('hirmutis_luuk', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'A red shutter is sewn on the front of the sack. The house with that shutter stands at the edge of the village, and two children live there.'],
  ['mina', 'Two years ago they were all sick. Who made bread for them?'],
  ['jutustaja', 'The scarecrow shrugs. That is the wind.'] ]);
d('hirmutis_kask', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'This sack has two small birches on it. There is a string round the neck, and the knot was tied in the dark and in a hurry.'],
  ['mina', 'The sack is clean. Somebody washed it before throwing it out.'],
  ['jutustaja', 'A sparrow is nesting under the hat. She knows what was in the sack and is very pleased with it.'] ]);
d('hirmutis_pott', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kotid' }, tahtsus: 100 }, [
  ['jutustaja', 'The mark on the third sack has been cut in two, but pinned together again.'],
  ['mina', 'Somebody was ashamed and then thought better of it.'],
  ['jutustaja', 'There is still a handful of flour at the bottom. Up on the hill one mill is turning, though the others stand still.'] ]);
d('jaak_trepp', 'jaak', { kui: { yl: 'tuul', etapp: 'trepp' }, tahtsus: 100 }, [
  ['jaak', 'About the cat, you say. Two years I sifted, looking for somebody who was the beginning. They were all the middle.'],
  ['mina', 'So you never found where the plague story began.'],
  ['jaak', 'I did. The bottom sack. “The mill turns at night.” There was nothing else in it. And it was true, somebody had just seen it.'],
  ['mina', 'Why did you not tell them who you were grinding for?'],
  ['jaak', 'I did not want people to talk.'],
  ['jutustaja', 'He thinks about that for a while and then laughs so hard that flour flies out of his beard.'] ]);
d('reet_tagasi', 'reet', { kui: { yl: 'tuul', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['mina', 'Two years ago there was a sack of flour behind your door one morning.'],
  ['reet', 'They say that … No. It was behind my door. I saw it. I thought it was only me, and I kept my mouth shut.'],
  ['mina', 'There was a sack behind every door.'],
  ['reet', 'And everybody kept their mouth shut! About the biggest thing in the whole village, and nobody said a word.'],
  ['jutustaja', 'She shuts the shop and goes out through the porch. Soon you hear her in the yard, telling somebody something in a loud voice and under her own name.'],
  ['reet', 'Tiit has already gone up the hill with a load. Kustas took the ladder over. Look what is behind my door today!'] ]);
d('jahukott_uksel', 'jutustaja', { kui: { yl: 'tuul', etapp: 'kott' }, tahtsus: 100, tegu: { lipp: 'peatykk13_labi' } }, [
  ['jutustaja', 'Behind the door is a sack, still warm. This time it has the miller’s mark on it, and it was brought in the middle of the day.'],
  ['mai', 'Reportedly I got one too. Not reportedly. I did! Two of them.'],
  ['kustas', 'I heard there are buns in the oven.'],
  ['tiit', 'The neighbour said … I am saying it. There are buns in the oven. Come over, all of you.'],
  ['jutustaja', 'Up on the hill the mill is turning. Everyone looks at it, and for a moment nobody talks. For this village that is a very long time.'] ]);

/* Kõrvallood */
d('tiit_karujutt', 'tiit', { kui: { voi: [{ yl: 'tuul', etapp: ['uks', 'raamat', 'molder'] }, { on: ['peatykk13_labi'] }] }, tahtsus: 42, yks: 1, tegu: { alusta: 'karu' } }, [
  ['tiit', 'I cannot stop thinking about that bear. If it has eaten his boots already, ours are next.'],
  ['mina', 'I will follow the story back and see where it came from.'],
  ['tiit', 'Back? Stories only go forward. But try. I had it from the neighbour, and the neighbour bought a horseshoe from Kustas.'] ]);
d('kustas_karu', 'kustas', { kui: { yl: 'karu', etapp: 'kustas' }, tahtsus: 60 }, [
  ['mina', 'Did you say there was a bear on the church roof?'],
  ['kustas', 'A bear? I heard badger. Mai was talking about a badger. I made it a bear, because a badger is not heavy enough to make a roof creak.'],
  ['mina', 'Did the roof creak as well?'],
  ['kustas', 'It must have, with a bear on it.'] ]);
d('mai_mager', 'mai', { kui: { yl: 'karu', etapp: 'mai' }, tahtsus: 60 }, [
  ['mina', 'Where did you get the badger?'],
  ['mai', 'Reportedly something big and hairy was sitting on somebody’s roof. Kustas was shouting it across the road. Only a badger can be that big and that hairy.'],
  ['mina', 'Or a cat.'],
  ['mai', 'A cat! Who would talk about a cat? Go and see for yourself. If it is a badger looking back at you, do not try to trim its claws. I have.'] ]);
d('katusekass', 'jutustaja', { kui: { yl: 'karu', etapp: 'katus' }, tahtsus: 60 }, [
  ['jutustaja', 'You climb the ladder. A cat is sitting on the roof ridge. She is of ordinary size and is watching the wind.'],
  ['mina', 'They are talking about you.'],
  ['jutustaja', 'The cat yawns. Then she steps onto your shoulder, as if she had been waiting for that all along.'],
  ['reet', 'Ordinary after all! And I had already put up the shutters. Take the money, I was just paid in advance for three bear traps.'] ]);
d('mai_siim', 'mai', { kui: { voi: [{ yl: 'tuul', etapp: ['kotid', 'uks', 'raamat', 'molder'] }, { on: ['peatykk13_labi'] }] }, tahtsus: 42, yks: 1, tegu: { alusta: 'siim' } }, [
  ['mai', 'I had a secret. Only one. I told it into a bag, to feel lighter.'],
  ['mina', 'And the bag?'],
  ['mai', 'The bag grew a mouth. Now it walks around Stackland swallowing the other bags. Reportedly it is as big as a calf.'],
  ['mina', 'What was the secret?'],
  ['mai', 'Bring it back and you will see if I tell you. I will not.'] ]);
d('mai_siim_lopp', 'mai', { kui: { yl: 'siim', etapp: 'mai' }, tahtsus: 60 }, [
  ['mina', 'Siim is quiet. Out of him came thirty stories and one small piece of paper.'],
  ['mai', 'Did you read it?'],
  ['mina', 'It is only the recipe for your healing salve. Half of it is lard.'],
  ['mai', 'Six groats a jar! And you say it in such a loud voice.'],
  ['jutustaja', 'She gives you three shards of sky-iron. Until now they held the lids down on the salve jars, so the smell would not get out.'] ]);

/* ---------- Ütlused: 13 on ka 12. peatüki järel kehtiv number (lugu6.js), read lisanduvad sinna; 14 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 14: ['Word came from the mainland that a bear on the island knits mittens. I did not correct it. Orders went up.'] },
  laas: { 14: ['Dressing a millstone is easy. The hard part is knowing when it is done.'] },
  viiu: { 14: ['Half lard. I knew it! Now she pays me two plasters not to pass it on.'] },
  holst: { 14: ['A letter came from the mainland about my sermon. It had three ideas in it that were not mine. Good ideas.'] },
  rein: { 14: ['They say I am going fishing tomorrow. Now I suppose I have to.'] },
  kylanaine: { 14: ['I never talk about people. I only talk about their neighbours.'] },
  miina: { 14: ['Miina told Tiia a secret. Tiia said it had been hers.'] },
  priidik: { 14: ['Twenty-seven mouths and one cat. The story gained three kilos in every mouth. I worked out the bear.'] },
  kroot: { 14: ['The wind spun me round three times in the dance. My partner could only applaud.'] },
  aadu: { 14: ['A windmill has its door high up and steps in front. You can pull the steps away. A sensible man.'] },
  els: { 14: ['Good morning! The barley loaf came down the hill before the cock was up.'] },
  madle: { 14: ['The mill hums so well that sleep comes a long way to meet you.'] },
  kersti: { 14: ['News travels on foot now and costs half as much. On Sundays it is free.'] },
  joosep: { 14: ['I counted the sails. Four. Then the wind blew and I never got to the end again.'] },
  toomas: { 14: ['For the first time it really is the wind. It seems a shame to be cross with it.'] },
  polemari: { 14: ['A healer from over the hill sells a salve. Half of it is lard, so half of it works.'] },
  kaarel: { 14: ['The horse went over the hill and has told me everything. I will not repeat it, nobody would believe it.'] },
  eianna: { 14: ['Pertel heard at the tavern that he was missing. He went out at once to look for himself.'] },
  reet: { 13: ['They say buttons are getting dearer. I am still deciding whose.', 'I never say anything about anybody. Ask me about whom.'], 14: ['Buttons cost the same. That is me saying so, and let anybody argue.', 'There is less news, but it weighs more.'] },
  kustas: { 13: ['I heard you have a good sword. Or a good board. One of the two.', 'Speak up! Or do not, I will think of something.'], 14: ['I put the hammer down when somebody talks. The work drags, but there are fewer bears.', 'I lent out the ladder. To the cat.'] },
  tiit: { 13: ['The neighbour said you would come. The neighbour also said you would not. He was right once.', 'The storage chest is over there. The neighbour’s is better, but he says that about mine.'], 14: ['Two sacks of rye, paid in eggs. Like in the old days.', 'I asked the neighbour what he thinks himself. He had to sit down.'] },
  mai: { 13: ['Reportedly this works. Reported by whom, the jar does not say.', 'Show me your tongue. Reportedly you are well.'], 14: ['The salve is five groats now. One groat went on lard.', 'Two sacks behind the door and I have not told anyone! Only you. And the people at the well.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('jutukott', 'Talebag', T3,
  'A small bag on two short legs. Its mouth is not shut, and it has no plans to shut it.',
  'Every bag once had one sentence in it. Along the way people added whatever they had to hand.',
  'A gust blows them full. Stay in shelter yourself and let them fly into a stack, and they will burst in each other’s laps.');
o('koodimees', 'Flail Man', T3,
  'Threshes grain that has been gone for a long time. His rhythm is good.',
  'There was nowhere to take the grain, because nobody was allowed up the hill. Nobody told the hands that were used to threshing.',
  'His stroke sends you downwind. Look first at what is behind you.');
o('labahull', 'Sail-Hulk', T3,
  'Carries a broken windmill sail like a shield and looks out through the lattice.',
  'The village decided to wreck the mill so that nothing bad could come from it. Each of them got as far as one sail and then felt too ashamed to go on.',
  'He cannot be hit from the front. Wait for a gust: the wind swings the sail round and leaves his back open.');
o('molder', 'The Miller', [0, 1, 1],
  'Floury from head to boots. The millstone rolls after him like a dog.',
  'He ground at night for those who could not come themselves, and left the sack behind the door. Somebody saw the mill turning.',
  'Stand behind a stone wall when it blows. When he finally asks who said it, do not strike. Walk to him against the wind.');
Object.assign(C.paigad, {
  tuulekyla: { nimi: 'Eavesdrop village', tekst: 'Five farms on a hill, a wooden weathervane on every roof and every window ajar. They know all about you before you arrive.' },
  kuhjamaa: { nimi: 'Stackland', tekst: 'The sheaves stand in rows like people in church. It is a good place to wait out the wind.' },
  veskimagi: { nimi: 'Seven Mills Hill', tekst: 'Six mills stand still and one is turning. Turn a mill by its tail and the wind will follow.' },
  suurtuulik: { nimi: 'The Great Mill', tekst: 'The top of the hill, where it always blows. The stone walls were built so the miller could get down his steps.' }
});
Object.assign(C.sundmused, {
  oojahu: { nimi: 'The mill turns at night', aeg: 'Autumn 1710', alates: 12, kui: { voi: [{ yl: 'tuul', etapp: ['molder', 'trepp', 'tagasi', 'kott'] }, { on: ['peatykk13_labi'] }] }, tekst: 'In the sick farms nobody had the strength to go to the mill. Every morning there was a sack of flour behind somebody’s door. Nobody knocked and nobody asked.' },
  karujutt: { nimi: 'How a Cat Became a Bear', aeg: 'August 1712', alates: 13, tekst: 'A cat was sitting on a roof. In the third mouth she was a badger, and in the fifth a bear. There is no church in that village.' }
});
C.inimesed.jaak = { nimi: 'Flour-Jaak', lood: [{ alates: 13, tekst: 'The miller who did not want people to talk about him, and got two years of talk for it. Now he grinds by day.' }] };
C.inimesed.reet = { nimi: 'They-Say Reet', lood: [{ alates: 13, tekst: 'She knew everything about everyone and told nobody about the sack behind her own door. Then she did, and under her own name.' }] };
C.inimesed.kustas = { nimi: 'Heard-It Kustas', lood: [{ alates: 13, tekst: 'He heard half and forged the other half himself. He made a cat into a bear, because the roof had to creak.' }] };
C.inimesed.tiit = { nimi: 'Neighbour Tiit', lood: [{ alates: 13, tekst: 'For the first time in his life he said something the neighbour had not said first. It was about buns.' }] };
C.inimesed.mai = { nimi: 'Reportedly Mai', lood: [{ alates: 12, kui: { on: ['siim_labi'] }, tekst: 'She trusted her only secret to a bag. Now everyone knows the recipe, and the salve sells better than before.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
