/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu3.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 9. peatükk „Peotäis lund“ (rpg/MAAILM3.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on Loojasaarel detsembris 1711.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk9() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 8. peatükiga nagu enne.
   (Kui peatükk oleks loendis enne alade valmimist, paneks yl.js selle pärast 8. peatükki ise käima ja mängija jääks seisma.) Teine kutse ei tee midagi.
   KEEL. Viimast sõna („Tule sisse“) ütleb ainult boss.sona. „Ukse taha jäänu“ nime ei tea keegi, sest seda ei küsitud: ükski tekst ei tohi öelda, et see ununes. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk9 = () => {
if (L.ylesanded.lumi) return false;
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA9 = L.PEA[9] = 72000, KORV9 = L.KORV[9] = 23000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 9, yl: 'lumi', nimi: 'A Handful of Snow',
  tekst: 'It is snowing on Loojasaar. The old people watch it from indoors. Snow covers everything, they say, and it does not sound like a complaint.',
  kokkuvote: 'Sixteen got in, and that number was remembered. Nobody forgot the seventeenth. He simply was not counted.' });

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  lumi: { nimi: 'A Handful of Snow', peatykk: 9, pea: 1, etapid: [
    { id: 'viiu', tekst: 'Talk to Viiu. There are tracks in the snow.', siht: { k: 'raagi', npc: 'viiu' } },
    { id: 'rada', tekst: 'Follow the tracks to the shore.', siht: { k: 'joua', ala: 'lumerand' } },
    { id: 'kepp', tekst: 'See what was left standing at the edge of the ice.', siht: { k: 'loe', kiri: 'jaakepp' } },
    { id: 'raamat', tekst: 'Ask Pastor Holst about the great cold three winters ago.', siht: { k: 'raagi', npc: 'holst' } },
    { id: 'talu', tekst: 'In the Snowbound Farms, find a door someone is holding shut from inside.', lyhi: 'Find the door held shut in the Snowbound Farms.', siht: { k: 'kasuta', obj: 'uks_kinni' } },
    { id: 'kirst', tekst: 'Search the Frozen Bog for the ship’s chest and read the list.', lyhi: 'Search the bog for the ship’s chest.', siht: { k: 'loe', kiri: 'laevaraamat' } },
    { id: 'ell', tekst: 'Ask Ell who was left over.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'uksed', tekst: 'Get three doors opened in the village and set a lantern on each step.', siht: { k: 'leia', asi: 'lahtine_uks', n: 3 } },
    { id: 'laev', tekst: 'Go across the ice to the ship.', siht: { k: 'joua', ala: 'jaalaev' } },
    { id: 'ukseta', tekst: 'Hold out by the ship. When he stops striking, use your footprints to lead him to an open door.', lyhi: 'Lead the One Left Outside to an open door.', siht: { k: 'tapa', t: 'ukseta', n: 1 } },
    { id: 'tagasi', tekst: 'Talk to Ell.', siht: { k: 'raagi', npc: 'ell' } } ],
    tasu: { xp: PEA9, taaler: 7000, ese: 'u:ellisall' } },
  unerada: { nimi: 'The Thief Who Takes Nothing', peatykk: 9, andja: 'rein', etapid: [
    { id: 'rada', tekst: 'Look on the jetty to see where the tracks from Rein’s shelter lead.', lyhi: 'Look at the tracks on the jetty.', siht: { k: 'kasuta', obj: 'reinu_rada' } },
    { id: 'rein', tekst: 'Talk to Rein.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV9, taaler: 2500 } },
  lumeema: { nimi: 'The Snow Woman', peatykk: 9, andja: 'miina', etapid: [
    { id: 'noop', tekst: 'Ask Ell for a second button.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'miina', tekst: 'Take the button to Miina.', siht: { k: 'raagi', npc: 'miina' } } ],
    tasu: { xp: KORV9, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Nime ei saa hüüda: seda ei ole keegi küsinud. Viimase sõna ütleb kangelane ise, kui kolm ust on lahti ---------- */
lisa('bossid', {
  ukseta: { nimi: 'The One Left Outside', ala: 'jaalaev', kutsutakse: 'The One Left Outside', toeline: null, vihjed: [], kordus: 'peatykk9_labi',
    tekstEnne: '“I’m waiting. They said someone would be along in a moment.”',
    tekstHyyd: 'He does not look round. He does not know that it means him.',
    tekstParast: 'He stops on the threshold and stamps the snow off his boots before he steps in. The tracks go in at the door. None come out.',
    opetus: { kes: 'mina', tekst: 'He walks in my footprints. I’ll stand under an open door.' },
    sona: { kes: 'mina', kui: { on: ['uks_ell_lahti', 'uks_laas_lahti', 'uks_holst_lahti'] }, tekst: '“Come in,” you say.' },
    jargud: [
      { nimi: 'The Trail', tekst: '“Someone has just been this way. Are you that someone?”' },
      { nimi: 'The Drift', tekst: '“Soon you won’t be able to see that I was here. That’s easier for everyone.”' },
      { nimi: 'The Old Trail', tekst: '“I’ll try one more door. Only one.”' } ],
    voitluses: ['“Don’t light the fire on my account.”', '“I didn’t knock. You had already gone to bed.”', '“The ice will hold. I tested it.”', '“Sixteen got in. That’s a fine number.”'],
    tekstEnne2: '“The door is open. I’m only checking whether the ice holds.”',
    voitluses2: ['“Walk behind me. There’s a thin patch here.”', '“They’re keeping the soup warm. Nobody ever told me that before.”', '“I’m coming. This time I know where.”'],
    tekstParast2: 'He knocks on the ice three times with his pole, nods and goes in.' }
});
lisa('nimegaKoletised', {
  viimanereis: { nimi: 'The Threefold', t: 'kannulkaija', ala: 'lumerand', koht: 'vrakk', lause: 'There are three trails side by side in the snow. All three belong to the same man.', tekst: 'He went to the boat, forgot his oar at home and went back. Then he forgot which of the trips he was on. The snow kept all three.' },
  ukselukk: { nimi: 'The Farm’s Door-Bolt', t: 'harmatanu', ala: 'lumetalud', koht: 'rehi', lause: 'A man stands with his back against the door. The frost has stitched him to it.', tekst: 'He stood himself in front of the door so that the cold could not get in. The cold did not. Nor did the family get out.' }
});

/* ---------- Nimega esemete lood (esemed: loot3.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  uksepuu: ['An oak door bar. It went across the door in the evening and came off in the morning.',
    'During the great cold it did not come off in the morning. Somebody knocked, and the master of the house said it was the wind.',
    'The wind does not knock three times. The master knew that, and he hung the bar on a chain so that it could never go across a door again.'],
  rajalopp: ['The hunter read tracks the way others read a letter: from beginning to end, skipping nothing.',
    'In the great cold he found a trail that went round the village and past every door. It was not an animal’s.',
    'He followed it to the end. Nobody was there. Then he saw that the trail also came up behind him.'],
  salgukepp: ['The one with the staff walks in front. Three knocks on the ice, then one step.',
    'Sixteen times he said: it holds here. Sixteen times they believed him.',
    'On the shore he drove the staff upright into the edge of the ice, to have his hands free for knocking. It stayed there.'],
  ellisall: ['There is a hook on Ell’s wall for every glove. On one hook hung a shawl.',
    'The shawl was not wet. Ell did not want anyone counting the hooks.',
    'Now there is a glove on the hook. There is nothing left to hide there, and the shawl goes outdoors again.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('jaakepp', 'The Ice Pole', { ala: 'lumerand', koht: 'paadid', p: 'jaakepp' }, [
  'A long pole with an iron spike. You knock on the ice with it before you step there.',
  'There are seventeen notches on the shaft. Sixteen were cut in a row with the same knife. Each notch is one person who reached the shore.',
  'The seventeenth was made later, and a little to one side.']);
kiri('laevaraamat', 'The Ship’s List', { ala: 'lumesoo', koht: 'laudtee', p: 'kirst', silt: 'The Ship’s Chest' }, [
  'SIXTEEN NAMES. AFTER EACH NAME, THE HOUSE WHERE HE WAS TAKEN IN.',
  'LAST LINE: AND THE ONE WHO WALKS AHEAD. HOUSE: ELL’S, PROBABLY.',
  'IN ANOTHER HAND: ELL THINKS HE IS AT NURME.',
  'IN A THIRD: VILLEM OF NURME THINKS HE IS AT THE PASTOR’S.',
  'INSIDE THE LID: IN SPRING WE CROSS THE BOG TO THE OTHER HARBOUR. THE CHEST STAYS, THE ICE WILL NOT BEAR IT ANY MORE.']);
kiri('vahikorrad', 'The Watch Board', { ala: 'jaalaev', koht: 'laev', p: 'silt', silt: 'Board on the ship’s door' }, [
  'FIRST NIGHT IN THE ICE. ON WATCH: THE ONE WHO WALKS AHEAD.',
  'SECOND NIGHT. ON WATCH: THE SAME. THE OTHERS ARE TIRED.',
  'THIRD NIGHT. ON WATCH: THE SAME. HE SAID HE IS NOT COLD AT ALL.']);
const LAHTI = { yl: 'lumi', etapp: 'uksed' };
L.paigutus.push(
  { ala: 'lumetalud', id: 'uks_kinni', koht: 'teerist', p: 'koduuks', tegu: 'kasuta', silt: 'Door held shut', dialoog: 'uks_kinni', kui: { yl: 'lumi', etapp: 'talu' } },
  { ala: 'kyla', id: 'uks_ell', lipp: 'uks_ell_lahti', koht: 'elli_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'Ell’s door', kui: LAHTI, tekst: 'Ell has opened the door herself and set a stone against it. “So that I don’t change my mind,” she says.' },
  { ala: 'kyla', id: 'uks_laas', lipp: 'uks_laas_lahti', koht: 'sepa_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'Smithy door', kui: LAHTI, tekst: '“The cold’s coming in,” says Laas, and listens. “Let it. Iron can take it.”' },
  { ala: 'kyla', id: 'uks_holst', lipp: 'uks_holst_lahti', koht: 'mardi_lavi', tapselt: 1, p: 'lavelatern', asi: 'lahtine_uks', tegu: 'kasuta', silt: 'The pastor’s door', kui: LAHTI, tekst: 'Holst names three reasons why the door cannot be opened. He has no fourth. He opens the door.' },
  { ala: 'kyla', id: 'reinu_rada', koht: 'sild', p: 'jaljerida', tegu: 'kasuta', silt: 'Tracks on the jetty', kui: { yl: 'unerada', etapp: 'rada' }, dialoog: 'reinu_rada' }
);

/* ################# Jutud ################# */
d('viiu_jaljed', 'viiu', { kui: { yl: 'lumi', etapp: 'viiu' }, tahtsus: 100 }, [
  ['viiu', 'I counted everyone. Twice. Nobody is missing.'],
  ['viiu', 'But from every door one trail leads towards the sea. Only away, not one coming back.'],
  ['mina', 'Who was there?'],
  ['viiu', 'Look at the toes. He stood facing the door, a good while, the snow has melted through. Then he left.'],
  ['viiu', 'He didn’t knock. I would have heard that.'] ]);
d('holst_kylm', 'holst', { kui: { yl: 'lumi', etapp: 'raamat' }, tahtsus: 100 }, [
  ['mina', 'What is written about the cold three winters ago?'],
  ['holst', 'It was cold. Birds dropped out of the air. I thought there was a sermon in it, but the ink had frozen.'],
  ['jutustaja', 'He finds the page and leaves his hand lying on it.'],
  ['mina', 'Take your hand away.'],
  ['holst', 'There is one word there. Cold. Then two blank pages, and spring.'] ],
  [{ t: 'What should be on those two pages?', viib: 'holst_kylm_2' }]);
d('holst_kylm_2', 'holst', { alam: 1 }, [
  ['holst', 'A ship. The sea had frozen and it was stuck fast. The people came here on foot over the ice, and every house took one in.'],
  ['holst', 'I got the captain. He snored in Latin.'],
  ['mina', 'How many were there?'],
  ['holst', 'Everyone was given a place. I remember that very clearly. Very clearly. Why are you looking at me like that?'],
  ['holst', 'Ask at the farms. They took people in as well.'] ]);
d('uks_kinni', 'jutustaja', { kui: { yl: 'lumi', etapp: 'talu' }, tahtsus: 100 }, [
  ['jutustaja', 'The door is not locked, but it will not move. Someone inside is holding it with both hands.'],
  ['mina', 'Were people from the ship taken in here?'],
  ['jutustaja', '“We already have one,” says a voice behind the door. “Ask the neighbours.”'],
  ['mina', 'The neighbours said the same.'],
  ['jutustaja', 'It goes quiet behind the door. Then the hands let go. The room is empty, with snow on the floor. On the inside of the door are the marks of ten fingers.'] ]);
d('ell_konks', 'ell', { kui: { yl: 'lumi', etapp: 'ell' }, tahtsus: 100 }, [
  ['jutustaja', 'Among the gloves on Ell’s wall there is one hook without a glove. Ell has hung her shawl over it.'],
  ['mina', 'Whose hook is that?'],
  ['ell', 'I don’t remember.'],
  ['ell', 'That was wrong. I do remember. I remember deciding not to speak of it.'] ],
  [{ t: 'Speak of it now.', viib: 'ell_konks_2' }]);
d('ell_konks_2', 'ell', { alam: 1 }, [
  ['ell', 'I stood in the yard and shared them out among the houses. Sixteen houses, sixteen people. He had walked ahead of them all on the ice, and at the door he was last.'],
  ['ell', 'I told him: wait a little, someone will be along in a moment. And I went indoors, because my hands were cold.'],
  ['mina', 'Who was supposed to come?'],
  ['ell', 'Someone. Everyone thought he was at somebody else’s. In the morning you could still see the tracks. By noon they had drifted over, and I remember being glad.'] ],
  [{ t: 'What was his name?', viib: 'ell_konks_3' }]);
d('ell_konks_3', 'ell', { alam: 1 }, [
  ['ell', 'I didn’t ask.'],
  ['ell', 'When a name is forgotten, it is still somewhere, and I go and find it. But a name nobody asked for isn’t anywhere.'],
  ['ell', 'You can’t call him. Tell him what I ought to have told him. Only it can’t be said while the door is shut.'],
  ['ell', 'Three open doors can be seen from out on the ice. Mine is the first of them.'] ]);
d('ell_kinnas', 'ell', { kui: { yl: 'lumi', etapp: 'tagasi' }, tahtsus: 100, tegu: { lipp: 'peatykk9_labi' } }, [
  ['mina', 'He stepped inside. Stamped his boots clean first.'],
  ['ell', 'Did you ask his name?'],
  ['mina', 'I did. He thought for a long time. Then he said it’s good to be asked.'],
  ['jutustaja', 'Ell takes the shawl off the hook. In its place goes a single glove without a pattern, and under it a line: “Came across the ice. Waited.”'],
  ['ell', 'When it snows, I’ll leave the door ajar now. The room gets cold. It’s my room, let it.'],
  ['ell', 'The shawl is left over. You have it. There’s a draught by an open door.'] ]);

/* Kõrvallood */
d('rein_varas', 'rein', { kui: { on: ['lopp2'], saar: 1 }, tahtsus: 42, yks: 1, tegu: { alusta: 'unerada' } }, [
  ['rein', 'I have a thief at night. Every morning there are tracks outside my door.'],
  ['mina', 'What does he take?'],
  ['rein', 'Nothing! Seven nights running. I counted the stock and it’s all there. I have never had such an insulting thief.'],
  ['rein', 'The tracks go out on the jetty. See who it is. If he wants money, tell him I have none.'] ]);
d('reinu_rada', 'jutustaja', { kui: { yl: 'unerada', etapp: 'rada' }, tahtsus: 60 }, [
  ['jutustaja', 'The tracks begin at Rein’s bed. They go to the end of the jetty and stop there, toes pointing to Hiiumaa.'],
  ['jutustaja', 'The snow on that spot is trodden hard. Someone has stood here every night, for a long time. Then gone back, each time by the same trail.'],
  ['jutustaja', 'The thief walks in woollen socks. There is a hole in the left heel.'] ]);
d('rein_varas_lopp', 'rein', { kui: { yl: 'unerada', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'Show me your left sock.'],
  ['jutustaja', 'Rein shows it. Rein looks at the hole. For a good while Rein does not tell a single joke.'],
  ['rein', 'Did I walk out on the ice?'],
  ['mina', 'No. To the end of the jetty.'],
  ['rein', 'Good. In the daytime I also think that the ice will hold and home is just across the sea. Then I think, and who’d mind the shop here?'],
  ['rein', 'Take this money. The thief left it behind.'] ]);
d('miina_lumi', 'miina', { kui: { on: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'lumeema' } }, [
  ['jutustaja', 'Miina has made a snow woman by the well. She has an apron and hair of straw. There is only one eye in her face.'],
  ['jutustaja', 'Miina opens her hand to show that there are no more buttons. Then she points towards Ell.'] ]);
d('ell_noop', 'ell', { kui: { yl: 'lumeema', etapp: 'noop' }, tahtsus: 60 }, [
  ['mina', 'Miina needs a second button.'],
  ['ell', 'A blue one?'],
  ['mina', 'Yes. How do you know?'],
  ['ell', 'I’m knitting a glove for her mother. I asked what colour her eyes were. She pointed at the sky.'],
  ['jutustaja', 'She cuts a button off her own cardigan, the topmost one.'] ]);
d('miina_lumi_lopp', 'miina', { kui: { yl: 'lumeema', etapp: 'miina' }, tahtsus: 60 }, [
  ['jutustaja', 'Miina presses the button into the snow and takes three steps back. Looks. Steps up and moves it a little.'],
  ['jutustaja', 'Then she takes the mitten string from around her neck. One mitten she puts on her own hand and the other on the snow woman’s. The string between them is short.'],
  ['jutustaja', 'From her pocket she gives you three stones. They are melted underneath: they fell into the snow at night.'] ]);

/* ---------- Ütlused: 9 peatüki ajal, 10 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 9: ['Snow muddles my eyes. In all this white I can’t see where a glove begins.', 'Pay no attention to that shawl. It’s just hanging there.'], 10: ['Snow blew in at the door last night. I swept it up and left the door open.', 'One glove has no pattern. I can tell that one in the dark, too.'] },
  laas: { 9: ['The village is quiet under snow. I can hear the ash settle in the forge.', 'Three winters ago the iron got so cold it wouldn’t let go of my hand.'], 10: ['The door is ajar. Now I hear the ones who walk past, too.'] },
  viiu: { 9: ['You don’t rub frozen toes with snow. Whoever recommends it still has all his toes.', 'Fewer people fall ill when there’s snow. When it’s icy they all come at once.'], 10: ['This morning the snow outside the door was smooth. I looked all the same.'] },
  holst: { 9: ['The ink has frozen again. It is a very good reason.', 'Snow is beautiful. One can talk about snow for as long as one likes.'], 10: ['I filled in the blank pages. What I did is there. And what I didn’t do. The second page came out fuller.'] },
  rein: { 9: ['Snow is better in Hiiumaa. There’s more of it and it’s free.', 'In winter I sell warmth. Come closer, and that’s already a purchase.'], 10: ['Know what’s good about an open door? Even people who don’t buy anything can get in. And what’s bad about it? Same thing.'] },
  kylanaine: { 9: ['There was ice in the bucket this morning. I washed with what was left under it.'], 10: ['I left bread out on the counter in case someone comes in the night. In the morning it was still there. I’ll put it out again today.'] }
}; for (const id in U) T[id] = Object.assign(T[id] || {}, U[id]); }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], T2 = [1, 12, 40], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('kannulkaija', 'Heel-walker', T3,
  'On a snowy evening nobody looked behind them. If there were two trails behind you, you had to go home by a third.',
  'They cannot see. They step where someone has stepped before, because someone got through there alive. That is how the ship’s people crossed the ice, too.',
  'He always comes along your own trail. A dodge leaves no prints: the trail breaks and he is left in plain sight. Strike then.');
o('harmatanu', 'The Rimed', T3,
  'Whoever fell asleep on his feet in the great cold must not be shaken. You had to wait for him to thaw by himself.',
  'Frost grows most beautifully where someone is still breathing. It is warm under the Rimed man’s coat. That is why he does not understand that he is dead.',
  'Stands still until someone walks around him. Every step cracks the ice, and the third one wakes him. Keep away, or thaw him with fire: that makes him weaker.');
o('ukseta', 'The One Left Outside', [0, 1, 1],
  'He goes from door to door and does not knock. Whoever finds a melted patch on the step in the morning quickly sweeps it over.',
  'On the ice he walked ahead of them all, with a pole. If the ice held where he stood, it held for everyone. At the door he let the others go first, as always, and this time was left last.',
  'He does not see you, he reads tracks. Break the trail with a dodge. Later, lead him onto his own old trail: there he stops. At the end, stand under an open door.');
Object.assign(C.paigad, {
  lumerand: { nimi: 'Seal Shore in Snow', tekst: 'In winter you can’t tell where the shore ends. They used to stand spruces along the edge of the ice, so that the road had a side. This time nobody did.' },
  lumetalud: { nimi: 'Snowbound Farms', tekst: 'The drifts reach the eaves. The snow lies over the farms like a blanket someone pulled up so as not to look.' },
  lumesoo: { nimi: 'Frozen Bog', tekst: 'Once in twenty years or so you can walk straight across the bog. Then the hay was fetched out, and people said the bog was a good neighbour.' },
  jaalaev: { nimi: 'The Ship in the Ice', tekst: 'A merchant ship came with salt. The ice held it for four months and let it go in spring. After that nothing held it any more.' }
});
Object.assign(C.sundmused, {
  suurkylm: { nimi: 'The Great Cold', aeg: 'January 1709', alates: 8, kui: { voi: [{ yl: 'lumi', etapp: ['ell', 'uksed', 'laev', 'ukseta', 'tagasi'] }, { on: ['peatykk9_labi'] }] }, tekst: 'The sea froze over. The ship’s people came on foot across the ice and were given beds, each in a different house. The next summer brought the plague, and nobody spoke of that cold again. The plague was given as the reason.' },
  lahtiuks: { nimi: 'Three doors are opened', aeg: 'December 1711', alates: 9, tekst: 'Since then, whenever it snows, one door in the village is left ajar. Nobody arranges whose turn it is. Some nights they are all open.' }
});
C.inimesed.ukseta = { nimi: 'The One Who Walked Ahead', lood: [{ alates: 9, tekst: 'The ship’s book has a job in his place, not a name. He cut a notch in the pole for every person who made it over the ice. He cut his own only after waiting a good while for someone else to do it.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
