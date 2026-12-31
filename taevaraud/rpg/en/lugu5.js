/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu5.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 11. peatükk „Peotäis vaske“ (rpg/MAAILM5.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Kellata külas ja selle ümber aprillis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk11() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 10. peatükiga nagu enne. Teine kutse ei tee midagi.
   KELL on paigutuse kirje väljaga kell: 1. Teda lüüakse nagu vaenlast (sim-kell.js) ja sündmus { k: 'kell', id } loeb nagu asja kasutamine; vaenlase helin ei loe.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne seda tohib seda, et Pisikest ei maetud, ainult aimata (leib samal hommikul, arveraamat); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk11 = () => {
if (L.ylesanded.vask || !L.ylesanded.oled) return false;      // 11. peatükk algab sealt, kus 10. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA11 = L.PEA[11] = 115000, KORV11 = L.KORV[11] = 34000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 11, yl: 'vask', nimi: 'A Handful of Copper',
  tekst: 'Three bells were buried to keep them from the war. Since then nobody has known what time it is.',
  kokkuvote: 'Grandmother and Sexton are back in the tower. Little One is spoken of out loud now, and so is how good that bread was.' });

/* ---------- Kellata küla rahvas ---------- */
lisa('tegelased', {
  els: { nimi: 'Morning Els', amet: 'farmer’s wife', vanus: 36, ala: 'kellakyla', koht: 'els', teenused: ['pood'],
    kirjeldus: 'Says good morning at any hour. Her porridge is always warm.' },
  madle: { nimi: 'Bedtime Madle', amet: 'farmer’s wife', vanus: 52, ala: 'kellakyla', koht: 'madle', teenused: ['ravi'],
    kirjeldus: 'Speaks in a whisper so as not to wake anyone. Nobody but her is asleep in there.' },
  kersti: { nimi: 'Sunday Kersti', amet: 'farmer’s wife', vanus: 41, ala: 'kellakyla', koht: 'kersti', teenused: ['aidakast'],
    kirjeldus: 'Has worn her church dress for a second week now and sits only on the edge of the chair.' },
  joosep: { nimi: 'Swing Joosep', amet: 'swing keeper', vanus: 9, ala: 'kellakyla', koht: 'kiik', teenused: [],
    kirjeldus: 'Decides who gets on the swing. Hardly ever gets off it himself.' },
  valaja: { nimi: 'The Bell-founder', amet: '', vanus: 0, ala: 'valukoda', koht: 'ahi', teenused: [], kunst: 'kellavalaja', kui: { voi: [{ yl: 'vask', etapp: ['leib', 'tagasi', 'kiigele'] }, { on: ['peatykk11_labi'] }] },
    kirjeldus: 'Knows every bell by its voice. People’s names he does not remember.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  vask: { nimi: 'A Handful of Copper', peatykk: 11, pea: 1, etapid: [
    { id: 'priidik', tekst: 'Talk to Priidik, elder of Shore Village.', siht: { k: 'raagi', npc: 'priidik' } },
    { id: 'kellakyla', tekst: 'Knock on the windows of three farms in No-Bell Village and ask what time it is.', lyhi: 'Ask three farms what time it is.', siht: { k: 'leia', asi: 'mis_kell', n: 3 } },
    { id: 'kiik', tekst: 'Talk to Swing Joosep by the big swing.', siht: { k: 'raagi', npc: 'joosep' } },
    { id: 'augud', tekst: 'Go to the Bell Pits and strike the diggers’ dinner bell.', lyhi: 'Strike the dinner bell at the Bell Pits.', siht: { k: 'kasuta', obj: 'soogikell' } },
    { id: 'vanaema', tekst: 'Find Grandmother in the forest. The Underlanders gather where she is.', lyhi: 'Find Grandmother in the forest.', siht: { k: 'kasuta', obj: 'vanaema_koht' } },
    { id: 'koster', tekst: 'Look for Sexton in the Silent Belfry.', siht: { k: 'kasuta', obj: 'kostri_koht' } },
    { id: 'raamat', tekst: 'Read the church account book in the belfry.', siht: { k: 'loe', kiri: 'arveraamat' } },
    { id: 'valaja', tekst: 'Find the Bell-founder in the Foundry. Hold out, then lay the bread by the furnace and stay beside him.', lyhi: 'Find the Bell-founder in the Foundry.', siht: { k: 'tapa', t: 'kellavalaja', n: 1 } },
    { id: 'leib', tekst: 'Sit down by the furnace with the Bell-founder.', siht: { k: 'kasuta', obj: 'ahju_ees' } },
    { id: 'tagasi', tekst: 'Talk to Sunday Kersti in No-Bell Village.', siht: { k: 'raagi', npc: 'kersti' } },
    { id: 'kiigele', tekst: 'Go to the big swing.', siht: { k: 'kasuta', obj: 'kiige_ees' } } ],
    tasu: { xp: PEA11, taaler: 11000, ese: 'relv' } },
  pyhapaev: { nimi: 'Three Sundays', peatykk: 11, andja: 'kersti', etapid: [
    { id: 'leivad', tekst: 'Eat a piece of holiday bread in every farm.', siht: { k: 'leia', asi: 'pyhaleib', n: 3 } },
    { id: 'kersti', tekst: 'Talk to Sunday Kersti.', siht: { k: 'raagi', npc: 'kersti' } } ],
    tasu: { xp: KORV11, taaler: 3600 } },
  vaikne: { nimi: 'Half a Beat Behind', peatykk: 11, andja: 'madle', etapid: [
    { id: 'hinrik', tekst: 'Find the one in the belfry whose handbell is always late.', siht: { k: 'tapa', t: 'hilineja', n: 1 } },
    { id: 'madle', tekst: 'Talk to Bedtime Madle.', siht: { k: 'raagi', npc: 'madle' } } ],
    tasu: { xp: KORV11, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta teeb tööd. Talle öeldi sama, mis lastele, ja tema jäi seda uskuma ---------- */
lisa('bossid', {
  kellavalaja: { nimi: 'The Bell-founder', ala: 'valukoda', kutsutakse: 'The Bell-founder', toeline: null, vihjed: [], kordus: 'peatykk11_labi',
    tekstEnne: '“Hush. She is nearly ready.”',
    tekstHyyd: 'He does not raise his eyes. His ear is against the mould.',
    tekstParast: 'The hammer stays on the floor. He sits down by the furnace and the moulds cool one by one. For the first time he does not break them.',
    opetus: { kes: 'mina', tekst: 'He is waiting for an answer. I will lay the bread by the furnace and stay beside him.' },
    sona: { kes: 'mina', tekst: '“We ate it,” you say.' },
    jargud: [
      { nimi: 'Pouring', tekst: '“I have a handful of copper. The same handful every night.”' },
      { nimi: 'Who Gets There First', tekst: '“Now listen! If she is in the ground, she will answer.”' },
      { nimi: 'The Voice Is Wrong', tekst: '“That is not her. That is not her either.”' } ],
    voitluses: ['“Grandmother answers me from the ground. So does Sexton, a little later. Little One does not answer.”', '“They told me she was buried. I asked how deep.”', '“She was so light that you carried her under one arm.”', '“In the morning the voice is always wrong. Then I make a new one.”'],
    tekstEnne2: '“Today I am casting a cowbell. You may listen.”',
    voitluses2: ['“Any voice will do for a cow. A good customer.”', '“The bread is on the shelf. Hard, but honest.”', '“Did you hear Sexton? Late as ever.”'],
    tekstParast2: 'He hangs the new bell over the door. The voice is wrong. This time he leaves it hanging.' }
});
lisa('nimegaKoletised', {
  kolmeaugu: { nimi: 'Master of Three Holes', t: 'maaalune', ala: 'kellamets', koht: 'kolmauku', lause: 'There is tapping from three holes at once. Two of them hold only the echo.', tekst: 'He moved house every time somebody dug through his roof. Now he has three houses and not one of them has a ceiling.' },
  hilineja: { nimi: 'Half-Beat Hinrik', t: 'kellalooja', ala: 'tapul', koht: 'trepp', kaasa: 'maaalune', kaaslased: [2, 4], lause: 'The hand goes up on time. The bell comes a little later.', tekst: 'The sexton the bell was named after. That night he stopped the cart to ring the bell one last time. And so it grew light.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot5.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  vanaematila: ['The clapper of a big bell. The thin end is wrapped in cord so the hand will not slip.',
    'One side is beaten smooth and the other is like new. Grandmother always struck on the same side.',
    'Strike the ground with it and the ground answers. Then everything is quiet for a while, as in church.'],
  korvatagusemyts: ['A hat with its ear flaps tied behind the neck, so that everything can be heard.',
    'The wearer dug by night. By day the neighbours dug in the same spot, and everyone wondered who kept making that hole bigger.',
    'There is a lump of clay in the lining. Held to the ear, it tells you who is walking under the ground just now.'],
  kostrikell: ['A handbell with a clapper slightly shorter than it should be.',
    'Hinrik made it himself. Bells that would wait for him were not to be had ready-made.',
    'Madle knew by it when to serve the soup: she heard the bell, counted to three, and the door opened.'],
  kaheleivapoll: ['A leather apron with two pockets. Each pocket is exactly the size of a loaf.',
    'The founder got his two loaves as well. He asked what they were for, and everyone began to talk about the weather.',
    'There are crumbs in one pocket. The other is brushed clean, as if it were being kept for somebody.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('arveraamat', 'Church Account Book', { ala: 'tapul', koht: 'raamat', p: 'kast' }, [
  'NOVEMBER 1708. TAKEN TO THE FOREST BY NIGHT: GRANDMOTHER. SIX MEN.',
  'TAKEN TO THE FOREST BY NIGHT: SEXTON. DID NOT GET THERE.',
  'RECEIVED: EIGHT SACKS OF RYE. WHAT FOR IS NOT WRITTEN.',
  'GIVEN OUT: TWO LOAVES TO A HOUSE. THE CHILDREN WERE TOLD: ALL THREE ARE BURIED.',
  'BETWEEN THE PAGES IS A DRIED HEEL OF BREAD. WRITTEN IN THE MARGIN: MINE WAS LEFT UNEATEN. HINRIK, SEXTON.']);
kiri('augulaud', 'The Diggers’ Board', { ala: 'kellamets', koht: 'laager', p: 'silt' }, [
  'THIS SPOT HAS BEEN DUG ALREADY.',
  'IN ANOTHER KNIFE: SO HAS THIS ONE.',
  'IN A THIRD: I STRUCK IRON! IT WAS A SPADE.',
  'AT THE VERY BOTTOM: WE EAT WHERE THERE ARE NO HOLES.']);
kiri('valuseinal', 'The Founder’s Notes on the Wall', { ala: 'valukoda', koht: 'sein', p: 'silt', silt: 'A wall covered in charcoal writing' }, [
  'GRANDMOTHER: A VOICE LIKE SOMEBODY CALLING YOU TO SUPPER.',
  'SEXTON: A VOICE LIKE AN ANSWER FROM THE OTHER ROOM.',
  'LITTLE ONE: A VOICE LIKE A CHILD WHO COUNTS TO THREE AND SKIPS TWO.',
  'BELOW THAT ARE TALLY MARKS, FIVE BY FIVE, ALL THE WAY TO THE FLOOR.']);
const ETAPP = (...e) => ({ yl: 'vask', etapp: e });
L.paigutus.push(
  { ala: 'kellakyla', id: 'aken_els', koht: 'els_aken', p: 'aken', v: 1, asi: 'mis_kell', tegu: 'kasuta', silt: 'Bright window', dialoog: 'aken_els', kui: ETAPP('kellakyla') },
  { ala: 'kellakyla', id: 'aken_madle', koht: 'madle_aken', p: 'aken', v: 2, asi: 'mis_kell', tegu: 'kasuta', silt: 'Dark window', dialoog: 'aken_madle', kui: ETAPP('kellakyla') },
  { ala: 'kellakyla', id: 'aken_kersti', koht: 'kersti_aken', p: 'aken', v: 3, asi: 'mis_kell', tegu: 'kasuta', silt: 'Polished window', dialoog: 'aken_kersti', kui: ETAPP('kellakyla') },
  { ala: 'kellamets', id: 'soogikell', koht: 'laager', p: 'puukell', kell: 1, tegu: 'kasuta', silt: 'Dinner bell', kui: ETAPP('augud'), tekst: 'Nobody answers from the forest. The ground does. Strike the bell and step away.' },
  { ala: 'kellamets', id: 'vanaema_koht', koht: 'vanaema', p: 'labidad', tegu: 'kasuta', silt: 'Spades standing in the ground', dialoog: 'vanaema_koht', kui: ETAPP('vanaema') },
  { ala: 'tapul', id: 'kostri_koht', koht: 'koster', p: 'lahtine_muld', tegu: 'kasuta', silt: 'Loose earth under the floor', dialoog: 'kostri_koht', kui: ETAPP('koster') },
  { ala: 'valukoda', id: 'ahju_ees', koht: 'ahi', p: 'valuahi', tegu: 'kasuta', silt: 'A place by the furnace', dialoog: 'ahju_ees', kui: ETAPP('leib') },
  { ala: 'kellakyla', id: 'kiige_ees', koht: 'kiik', p: 'kiik', tegu: 'kasuta', silt: 'The big swing', dialoog: 'kiige_ees', kui: ETAPP('kiigele') },
  { ala: 'kellakyla', id: 'kiik_parast', koht: 'kiik', p: 'kiik', tegu: 'kasuta', kordub: 1, silt: 'The big swing', kui: { on: ['peatykk11_labi'] }, tekst: 'They make room for you on the swing. They still count to three, and the third one is bread.' },
  { ala: 'kellakyla', id: 'leib_els', koht: 'els_laud', p: 'pyhaleib', v: 1, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Els’s holiday bread', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'With caraway. Els looks the other way and counts how many slices you take.' },
  { ala: 'kellakyla', id: 'leib_madle', koht: 'madle_laud', p: 'pyhaleib', v: 2, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Madle’s holiday bread', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'The crust is hard. Beside it is a second plate, for somebody who is running late.' },
  { ala: 'kellakyla', id: 'leib_kersti', koht: 'kersti_laud', p: 'pyhaleib', v: 3, asi: 'pyhaleib', tegu: 'kasuta', silt: 'Kersti’s holiday bread', kui: { yl: 'pyhapaev', etapp: 'leivad' }, tekst: 'The prettiest one. Kersti laid out a knife for you and then went outside, just in case.' }
);

/* ################# Jutud ################# */
d('priidik_pyhapaev', 'priidik', { kui: { yl: 'vask', etapp: 'priidik' }, tahtsus: 100 }, [
  ['priidik', 'In No-Bell Village it has been Sunday for a second week now.'],
  ['mina', 'How does that work?'],
  ['priidik', 'I took their sheep back. At one farm they wished me good night and at the next good morning. At the third they told me to hurry or we would be late for church.'],
  ['mina', 'So what did you do?'],
  ['priidik', 'I left the sheep in the yard of the third farm and got out of there quickly. When I got home I was not too sure of the day myself.'],
  ['priidik', 'Their bells were buried to keep them from the war, all three. If you find even one, it will be Monday there again.'] ]);
d('aken_els', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'The room is bright. The table is laid and steam rises from the porridge.'],
  ['els', 'Good morning! You are up early.'],
  ['mina', 'What time is it here?'],
  ['els', 'Morning. It is always morning here. That way nobody has to think about the evening before.'] ]);
d('aken_madle', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'The shutters are closed. Through the crack you see one candle and two plates.'],
  ['madle', 'Hush. People are asleep.'],
  ['mina', 'What time is it here?'],
  ['madle', 'Late. My husband went out and will be back any moment. Until then I am not putting out the candle.'],
  ['mina', 'When did he leave?'],
  ['madle', 'This evening. It has been one long evening.'] ]);
d('aken_kersti', 'jutustaja', { kui: { yl: 'vask', etapp: 'kellakyla' }, tahtsus: 100 }, [
  ['jutustaja', 'Three pairs of church shoes stand in a row on the windowsill, polished to a shine and never worn.'],
  ['kersti', 'In working clothes! On a Sunday!'],
  ['mina', 'It was Sunday here yesterday too.'],
  ['kersti', 'So it was. It takes a bell to end a Sunday. Ours has not rung.'],
  ['kersti', 'The way I see it, until it rings there is to be no work. I am itching to scrub something, I can tell you.'] ]);
d('joosep_kiik', 'joosep', { kui: { yl: 'vask', etapp: 'kiik' }, tahtsus: 100 }, [
  ['joosep', 'Grandmother! Sexton! Little One!'],
  ['jutustaja', 'At the third name all the children on the swing lift their feet.'],
  ['mina', 'Who are you counting?'],
  ['joosep', 'The bells. Grandmother is the biggest. Sexton always calls a little later. Little One is small.'],
  ['mina', 'And why the feet?'],
  ['joosep', 'Little One is in the ground. So that nobody treads on her head.'] ],
  [{ t: 'Who put her there?', viib: 'joosep_kiik_2' }]);
d('joosep_kiik_2', 'joosep', { alam: 1, tegu: { lipp: 'kellad_teada' } }, [
  ['joosep', 'The grown-ups. At night. In the morning they said all three were buried in the forest, and then there was bread. We never got that much before or since.'],
  ['mina', 'Has anyone looked for them?'],
  ['joosep', 'Everyone has. Father has been nine times. We have nine holes in the forest and not one spade at home.'],
  ['joosep', 'There is a dinner bell on a tree out there. Strike it and the diggers come to eat. If there is still anyone left.'] ]);
d('vanaema_koht', 'jutustaja', { kui: { yl: 'vask', etapp: 'vanaema' }, tahtsus: 100 }, [
  ['jutustaja', 'There is not a single hole here. The grass has been sat flat and is full of crumbs. This is where everybody came to rest.'],
  ['jutustaja', 'You knock on the ground with a spade, three times. From below, three knocks answer.'],
  ['mina', 'Is she here?'],
  ['jutustaja', 'One knock. Then a great copper rim rises out of the soil. It is being pushed from below by many small hands.'],
  ['mina', 'You knew all along.'],
  ['jutustaja', 'From under the ground comes something that may be laughter. Well, nobody had asked.'] ]);
d('kostri_koht', 'jutustaja', { kui: { yl: 'vask', etapp: 'koster' }, tahtsus: 100 }, [
  ['jutustaja', 'The floorboards of the tower are loose, and the earth below them is soft. The bell lies right under the spot where he used to hang.'],
  ['mina', 'He never even made it to the forest.'],
  ['jutustaja', 'Cut into a board with a knife: IT IS GETTING LIGHT. SEXTON WAS LATE. BURYING HIM HERE.'],
  ['jutustaja', 'You tap the copper with a finger. The bell answers, but a little later than it should.'],
  ['mina', 'And where is Little One?'],
  ['jutustaja', 'There is no third hole here. On a chest by the wall lies the church account book. Something is tucked inside it, so that the covers will not close.'] ]);
d('ahju_ees', 'jutustaja', { kui: { yl: 'vask', etapp: 'leib' }, tahtsus: 100 }, [
  ['valaja', 'How many loaves did they get for her?'],
  ['mina', 'Two to a house.'],
  ['valaja', 'Was there enough for everyone?'],
  ['mina', 'For everyone.'],
  ['jutustaja', 'He breaks the heel of bread in two, gives you the bigger half and chews his own for a long time.'],
  ['valaja', 'Then she was heard all over the village. You cannot ask more of a bell.'] ]);
d('kersti_esmaspaev', 'kersti', { kui: { yl: 'vask', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['kersti', 'Two bells are back in the tower. We pulled on the rope and somebody pushed from under the ground. I did not look to see who.'],
  ['kersti', 'Grandmother rang, and a little later Sexton. I reached for the broom at once, because now it is Monday.'],
  ['mina', 'There will be no third.'],
  ['kersti', 'I know. I was the one who cut that bread. I counted the slices so that everyone would get the same.'],
  ['mina', 'The children still lift their feet on the swing.'],
  ['kersti', 'I see it from the window every day. I will fetch Els and Madle too. This is not a thing to say alone.'] ]);
d('kiige_ees', 'jutustaja', { kui: { yl: 'vask', etapp: 'kiigele' }, tahtsus: 100, tegu: { lipp: 'peatykk11_labi' } }, [
  ['jutustaja', 'Three women stand in front of the swing. Kersti tells them everything, even that the bread was warm and very good.'],
  ['joosep', 'Did everyone get full?'],
  ['els', 'We did. That morning we did.'],
  ['joosep', 'Then she is inside all of us.'],
  ['jutustaja', 'The swing picks up speed again. Grandmother, Sexton, bread. At the third one nobody lifts their feet any more.'],
  ['jutustaja', 'In the evening two bells ring, and after them comes a silence exactly as long as one small bell. Then the whole village goes to bed at the same time.'] ]);

/* Kõrvallood */
d('kersti_leivad', 'kersti', { kui: { on: ['kellad_teada'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'pyhapaev' } }, [
  ['kersti', 'There is holiday bread on the table in three farms. My holiday is today, Els had hers yesterday, and Madle will have hers when her husband gets home.'],
  ['mina', 'So when do you eat?'],
  ['kersti', 'We do not. It is not proper to feast alone, and we cannot get our days to agree.'],
  ['kersti', 'You eat a piece of each loaf. Once all three are cut, the holiday has come. There is no gluing them back together.'] ]);
d('kersti_leivad_lopp', 'kersti', { kui: { yl: 'pyhapaev', etapp: 'kersti' }, tahtsus: 60 }, [
  ['kersti', 'Whose was the best?'],
  ['mina', 'They all tasted the same.'],
  ['kersti', 'We share the leaven. It comes from one old loaf that the three of us never finished.'],
  ['jutustaja', 'Three tables are carried out into the yard and pushed together. One is having breakfast, one is having supper and one is in her church dress. Not a crumb is left.'] ]);
d('madle_mees', 'madle', { kui: { on: ['kellad_teada'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'vaikne' } }, [
  ['madle', 'My Hinrik was the sexton. He was half a beat late with everything. That is why the middle bell was named Sexton too.'],
  ['mina', 'Did he go to bury the bells?'],
  ['madle', 'He did, and he promised to be back for soup. The candle is burning. If I blow it out, then he really is late.'],
  ['madle', 'A handbell goes about the belfry at night, every stroke a little too late. If you see him, tell him the soup is warm.'] ]);
d('madle_mees_lopp', 'madle', { kui: { yl: 'vaikne', etapp: 'madle' }, tahtsus: 60 }, [
  ['mina', 'I told him the soup is warm.'],
  ['madle', 'What did he say?'],
  ['mina', 'Nothing at first. After a while he nodded.'],
  ['madle', 'Then it was him.'],
  ['jutustaja', 'Madle fills both plates with soup and finishes her own. Then she counts to three and blows out the candle. She gives you three shards of sky iron. Until now they kept Hinrik’s chair level.'] ]);

/* ---------- Ütlused: 11 on ka 10. peatüki järel kehtiv number (lugu4.js), read lisanduvad sinna; 12 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 12: ['Two bells came across the water last night. Where the third should have been, I counted stitches.', 'Two bells out of three. By our reckoning that is a lot.'] },
  laas: { 12: ['Copper and a little tin. I can hear the founder tapping from here. He is no longer angry at the metal.'] },
  viiu: { 12: ['There are no good decisions in a hungry winter. There are the ones after which somebody gets up in the morning.'] },
  holst: { 12: ['A church bell for bread. As a pastor I ought to say something about it. I have been thinking for three days, and all that comes to mind is amen.'] },
  rein: { 12: ['Eight sacks of rye for a bell! I would have got ten. And then I would never have slept at night again.'] },
  kylanaine: { 12: ['It is Monday over there now. I started on the washing just in case, so as not to fall behind.'] },
  miina: { 12: ['Miina counts to three on her fingers and puts the third finger in her mouth.'] },
  priidik: { 12: ['In No-Bell Village it is Thursday now. Here too. We have never got on so well with the neighbours.', 'The sheep came back. It goes by the bell now.'] },
  kroot: { 12: ['I have been on that swing of theirs. Sixty-four years old, skirt flying, and at the third one I shouted: bread!'] },
  aadu: { 12: ['I made two new hooks for the tower. The third, the old one, is still there. Nobody asked me to. I just did not take it down.'] },
  els: { 11: ['Good morning!', 'The porridge is warm. It is always breakfast time here.'], 12: ['I went to bed last night. I had forgotten how good it is.', 'Good morning! This time it really is.'] },
  madle: { 11: ['Hush. Walk on tiptoe.', 'Good night. The door is open, but it is not open for you.'], 12: ['I slept my fill. So did the cat.', 'Els comes to sit with me in the evenings now. Our evenings never used to fall at the same time.'] },
  kersti: { 11: ['No darning on a Sunday. There are holes in the stockings and my hands are in my lap.', 'Sit down, but do not do anything useful.'], 12: ['Monday was a very good day. So was Tuesday. Friday I am still looking forward to.', 'I darned nine pairs of stockings. It was a long Sunday.'] },
  joosep: { 11: ['The grown-ups dig and we count. Neither of us has found anything yet.', 'You can come on the swing too. But feet up when I say so!'], 12: ['Grandmother, Sexton, bread!', 'I asked if Sexton would have been good too. They said nobody tried him.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('maaalune', 'Underlander', T3,
  'They live beneath us, their feet against our feet. Our floor is their ceiling.',
  'They hear everything that is done above ground, even what is done at night and in secret. It pays to ask politely.',
  'Strike a bell and step away: they gather at the bell. If you stand quiet for a moment, they no longer know where you are.');
o('kellalooja', 'Bell-ringer', T3,
  'A villager with a handbell. He walks behind the blind ones and tells them where somebody is.',
  'When the church bells were taken away, somebody went from house to house every evening with a handbell. Some of them are still on their way.',
  'Hit him when he raises his hand: the bell drops at his own feet. If you cannot reach that far, dodge through the ring.');
o('savivorm', 'Clay Mould', T3,
  'A bell mould that has walked away from the furnace. Inside it is warm and empty.',
  'The mould knows exactly what bell was meant to come out of it. Now it is looking for something to pour in.',
  'Blows barely get through the clay. Ring a bell beside it: the first ring cracks the clay and the second strips it off.');
o('kellavalaja', 'The Bell-founder', [0, 1, 1],
  'He cast three bells and knows them by their voices. Two of them he can still hear from under the ground.',
  'He was told the same as the children. He went to the forest and put his ear to the ground, every evening, all winter long.',
  'Reach the new bell before he does. Two rings at once stop him in his tracks. At the end there is no need to strike: lay the bread by the furnace and stay beside him.');
Object.assign(C.paigad, {
  kellakyla: { nimi: 'No-Bell Village', tekst: 'It is morning in one window, night in another and Sunday in the third. Nobody is wrong. They simply have not agreed.' },
  kellamets: { nimi: 'The Bell Pits', tekst: 'Hundreds of holes, and a spade at the edge of each. The bells were buried so secretly that the ones who buried them search the hardest.' },
  tapul: { nimi: 'The Silent Belfry', tekst: 'The wooden bell tower stands apart from the church. There are pigeons where the bells were. They fly out every hour on the hour, from old habit.' },
  valukoda: { nimi: 'The Foundry', tekst: 'The furnace has not gone out on a single night. The floor glitters with shards, and every shard was almost right.' }
});
Object.assign(C.sundmused, {
  kelladmetsa: { nimi: 'The bells are taken away', aeg: 'November 1708', alates: 10, kui: { voi: [{ yl: 'vask', etapp: ['augud', 'vanaema', 'koster', 'raamat', 'valaja', 'leib', 'tagasi', 'kiigele'] }, { on: ['peatykk11_labi'] }] }, tekst: 'The army was casting cannon out of church bells. No-Bell Village took its own down from the tower in one night. In the morning everyone was told they were in the forest, under the ground.' },
  kaksleiba: { nimi: 'Two loaves to a house', aeg: 'November 1708', alates: 11, tekst: 'The smallest bell was given away for eight sacks of rye. Every house got two loaves. Everyone guessed what they were for, and nobody said it to anyone else.' }
});
C.inimesed.valaja = { nimi: 'The Bell-founder', lood: [{ alates: 11, tekst: 'Cast Little One anew every night and waited for the ground to answer. Now he casts cowbells. They do not have to sound like anybody.' }] };
C.inimesed.els = { nimi: 'Morning Els', lood: [{ alates: 10, kui: { on: ['kellad_teada'] }, tekst: 'Stayed in the morning when there were two loaves in the house. She told nobody about it. She only laid the table every day.' }] };
C.inimesed.madle = { nimi: 'Bedtime Madle', lood: [{ alates: 10, kui: { on: ['vaikne_labi'] }, tekst: 'Waited for her husband with soup for so long that the evening could not end. Hinrik got there at last, as always, half a beat late.' }] };
C.inimesed.kersti = { nimi: 'Sunday Kersti', lood: [{ alates: 11, tekst: 'Cut both loaves and counted the slices. That is why she remembered best how many there were.' }] };
C.inimesed.joosep = { nimi: 'Swing Joosep', lood: [{ alates: 10, kui: { on: ['kellad_teada'] }, tekst: 'Started the counting on the swing so that the little ones would not forget the bells’ names. He was six then, and the smallest himself.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
