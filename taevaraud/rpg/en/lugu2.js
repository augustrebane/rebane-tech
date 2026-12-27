/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare tegelased, ülesanded, kirjad, paigutus ja tiitelkaardid.
   Paariline on lugu.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).

   Kirjade ja paigutuse kuju on sama mis failis lugu-koodeks.js. Lisaks:
     { ala, id, koht, ise: 1, dialoog, kui }        jutt avaneb ise, kui kangelane kohta jõuab
     { ala, id, valja: 'sadam', ise: 1, dialoog, kui }   jutt avaneb väljapääsu sadam juures minemise asemel (R.yl.lahkub), kuni sihtpaigas on käidud
     { …, tegu: 'kasuta', vari: 'lause' }           asi loeb ainult siis, kui kangelase vari on selle peal; muidu ütleb see lause
     { …, tegu: 'kasuta', tekst: 'lause' }          jutu asemel lühike teade
     { …, tegu: 'kasuta', lipp: 'lapsed_koju' }     kasutamine paneb lipu: õpilased (failis maailm2-valjas.js) on koolis ainult kuni selleni
     { …, asi: 'valguskott' }                       üks mitmest: loeb sihti { k: 'leia', asi, n }
     { …, hiljem: 1 }                               kuni tingimus ei kehti, ei panda asja kaardile üldse (Loojasaare paigad jäävad enne lõppu täpselt samaks ja teise saare pilte ei laeta)
   Selle saare keel: „homme“ ütlevad ainult Rein ja Uku; nime {nimi} ei kasutata; sõna, mille ütleb Hilja rehe uksel, on ainult bossi kirjes ja Oti oma ainult Kirstukandja kirjes ning jutus kandja_hiljem. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q);

/* Aadam on Valvemäel inimene kuni Kreeda vastuseni (lipp villu_sonad tuleb sammu sonad lõpus) ja jälle siis, kui kirst on maas; sammu kandja ajal on ta boss */
const HAUAL = ['haud', 'peied'], AADAM = ['ott', 'kreet', 'aadam', 'koobas', 'sonad'].concat(HAUAL);

/* ---------- Tegelased. kunst: kunstipakk, kui see ei ole n_<id> ---------- */
lisa('tegelased', {
  charlotte: { nimi: 'Lady Charlotte', amet: 'innkeeper', vanus: 52, ala: 'sadam', koht: 'korts', teenused: ['aidakast'],
    kirjeldus: 'Keeps the tavern and the queue for your shadow. Speaks formally to everyone, even to the fish.' },
  ott: { nimi: 'Ott the Smith', amet: 'smith', vanus: 44, ala: 'sadam', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Forges under an upturned ship. Talks about the work, not about himself.' },
  hilja: { nimi: 'Hilja', amet: 'bride', vanus: 19, ala: 'sadam', koht: 'kirst', teenused: ['pood'],
    kirjeldus: 'Is selling her dowry chest empty. Talks fast, and always stops one word short.' },
  kreet: { nimi: 'Kreet the Unraveller', amet: 'unraveller', vanus: 39, ala: 'sadam', koht: 'korts', teenused: ['mall'],
    kirjeldus: 'On the tavern steps she unravels knots, curses and one jumper. Her left hand is a fist.' },
  ingel: { nimi: 'Ingel the Healer', amet: 'healer', vanus: 33, ala: 'sadam', koht: 'ravi', teenused: ['ravi'],
    kirjeldus: 'Whispers and gives orders. Never stops listening to the next room.' },
  truuta: { nimi: 'Old Truuta', amet: 'grandmother', vanus: 78, ala: 'sadam', koht: 'ravi', teenused: [],
    kirjeldus: 'Lies in bed and tells a bedtime story whose ending no one has heard.' },
  uku: { nimi: 'Uku', amet: 'child', vanus: 6, ala: 'sadam', koht: 'kai', teenused: [],
    kirjeldus: 'Takes everything word for word. Everyone corrects him.' },
  koiemees: { nimi: 'Rope Man', amet: 'rope man', vanus: 58, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu', kui: { ei: ['peatykk6_labi'] },
    kirjeldus: 'Takes the ropes of the ships that come in. There are no ships, but the rope is in his hand.' },
  koolmeister: { nimi: 'Schoolmaster', amet: 'schoolmaster', vanus: 61, ala: 'kadakavali', koht: 'kool', teenused: [], kunst: 'unetu',
    kirjeldus: 'Under the open sky he gives a lesson that began on 12 May 1708 at eight o’clock.' },
  tanel: { nimi: 'Tanel the Bridegroom', amet: 'bridegroom', vanus: 24, ala: 'uustalu', koht: 'plats', teenused: [], kunst: 'pulmaline',
    kirjeldus: 'Dances alone, his arm around an empty space.' },
  pillimees: { nimi: 'Piper', amet: '', vanus: 0, teenused: [], kirjeldus: '' },
  /* 7. peatükk. Aadam: enne võitlust ja matuse ajal inimene, vahepeal boss (tingimus on paigutuses, sest boss räägib pärast võitu nimega kandja) */
  aadam: { nimi: 'Old Aadam', amet: 'Villu’s father', vanus: 71, ala: 'valvemagi', koht: 'haud', teenused: [], kunst: 'kandja', kui: { yl: 'muld', etapp: AADAM },
    kirjeldus: 'Carries his son on his back round an open grave. Speaks low, so as not to wake him.' },
  ebba: { nimi: 'Ebba', amet: 'shoe keeper', vanus: 36, ala: 'linnupank', koht: 'kingad', teenused: [], kui: { ei: ['uni_labi'] },
    kirjeldus: 'Sits at the mouth of the cave and keeps the sleepers’ shoes in a row. She does not go down.' },
  kandja: { nimi: 'Old Aadam', amet: '', vanus: 0, teenused: [], kirjeldus: '', byst: 'aadam' }
});

/* ---------- Tiitelkaart. kaart: 'sadam' = tuleb sinna jõudes, mitte kohe pärast esimese saare lõppu ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 6, yl: 'pulm', nimi: 'A Little Longer', kaart: 'sadam',
    tekst: 'In May 1708 a wedding was held on Päevasaar, the Day Island. Everyone agreed to dance until evening. Evening has not come since.',
    kokkuvote: 'The pipes are silent. Evening still did not come. But now you can see that the light has corners.' },
  { nr: 7, yl: 'muld', nimi: 'A Handful of Earth',
    tekst: 'The dead go down with the setting sun, so on Päevasaar they bury in the evening. The coffins stand in rows on the hill, in their fourth year of waiting.',
    kokkuvote: 'Villu is buried and the rope is unravelled. At the funeral table it came out that there was a knock on every door that evening, and a voice asked if the light was a bother. Everyone gave the same answer.' });

/* ---------- Ülesanded ---------- */
const PEA6 = (L.PEA || [])[6] || 30000, KORV6 = (L.KORV || [])[6] || 10000, PEA7 = (L.PEA || [])[7] || 41000, KORV7 = (L.KORV || [])[7] || 14000;
lisa('ylesanded', {
  pulm: { nimi: 'A Little Longer', peatykk: 6, pea: 1, etapid: [
    { id: 'kutse', tekst: 'Read the letter from the east at the jetty in Koidu village.', siht: { k: 'loe', kiri: 'pulmakutse' } },
    { id: 'charlotte', tekst: 'Cross to Päevasaar and talk to Lady Charlotte in the harbour.', siht: { k: 'raagi', npc: 'charlotte' } },
    { id: 'hilja', tekst: 'Ask Hilja whose wedding it is.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'tanel', tekst: 'Cross Juniper Field to Uustalu and talk to Tanel the bridegroom.', siht: { k: 'raagi', npc: 'tanel' } },
    { id: 'uudis', tekst: 'In the harbour, tell Hilja what became of the Kadaka daughters.', siht: { k: 'raagi', npc: 'hilja' } },
    { id: 'pillimees', tekst: 'Defeat the Piper in the barn at Uustalu. When the pipes breathe, keep him in your shadow and stand still.', lyhi: 'Defeat the Piper in the barn at Uustalu.', siht: { k: 'tapa', t: 'pillimees', n: 1 } },
    { id: 'varav', tekst: 'Look out through the east gate of the barn.', siht: { k: 'kasuta', obj: 'idavarav' } },
    { id: 'uku', tekst: 'In the harbour, tell Uku what you saw.', siht: { k: 'raagi', npc: 'uku' } } ],
    tasu: { xp: PEA6, taaler: 4000, ese: 'u:panematatanu' } },
  tund: { nimi: 'The Lesson Is Not Over Yet', peatykk: 6, andja: 'koolmeister', etapid: [
    { id: 'plaan', tekst: 'Read the timetable at the school.', siht: { k: 'loe', kiri: 'tunniplaan' } },
    { id: 'kell', tekst: 'Stand at the sundial so that your shadow falls on the six.', siht: { k: 'kasuta', obj: 'paikesekell' } },
    { id: 'koolmeister', tekst: 'Talk to the schoolmaster.', siht: { k: 'raagi', npc: 'koolmeister' } } ],
    tasu: { xp: KORV6, mark: 'lepa' } },
  halg: { nimi: 'An Honest Deal', peatykk: 6, andja: 'rein', etapid: [
    { id: 'tiiu', tekst: 'Sell Tiiu of Koidu a log that never burns up.', siht: { k: 'raagi', npc: 'kylanaine' } },
    { id: 'rein', tekst: 'Take Tiiu’s words to Rein.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV6, ese: 'u:kaosolg' } },
  seespool: { nimi: 'On the Inside', peatykk: 6, andja: 'charlotte', etapid: [
    { id: 'plaat', tekst: 'In the Ironworks, read the inside of the baron’s breastplate.', siht: { k: 'loe', kiri: 'rinnaplaat' } },
    { id: 'charlotte', tekst: 'Tell Charlotte what was written there.', siht: { k: 'raagi', npc: 'charlotte' } } ],
    tasu: { xp: KORV6, tooraine: { taevas: 3 } } },
  /* 7. peatükk */
  muld: { nimi: 'A Handful of Earth', peatykk: 7, pea: 1, etapid: [
    { id: 'ott', tekst: 'Ask Ott the smith why he has a clean shirt on.', siht: { k: 'raagi', npc: 'ott' } },
    { id: 'kreet', tekst: 'Ask Kreet the unraveller what she is holding in her fist.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'aadam', tekst: 'Go through Bird Cliff to Wake Hill and talk to the old man who carries a coffin.', lyhi: 'On Wake Hill, talk to the old man who carries a coffin.', siht: { k: 'raagi', npc: 'aadam' } },
    { id: 'koobas', tekst: 'Find the rope man in Night Cave and listen to what he says in his sleep.', siht: { k: 'raagi', npc: 'koiemees' } },
    { id: 'sonad', tekst: 'Take the rope man’s story to Kreet in the harbour.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'kandja', tekst: 'Defeat the Coffin Bearer on Wake Hill. When he sets the coffin down, keep him in your shadow and stand still.', lyhi: 'Defeat the Coffin Bearer on Wake Hill.', siht: { k: 'tapa', t: 'kandja', n: 1 } },
    { id: 'haud', tekst: 'Stand by Villu’s grave so that your shadow covers it.', siht: { k: 'kasuta', obj: 'villu_haud' } },
    { id: 'peied', tekst: 'Sit down to the funeral meal in Lady Charlotte’s tavern.', siht: { k: 'raagi', npc: 'charlotte' } } ],
    tasu: { xp: PEA7, taaler: 5000, ese: 'u:rusikas' } },
  kott: { nimi: 'A Sack of Light', peatykk: 7, andja: 'jupp', etapid: [
    { id: 'ingel', tekst: 'Ask Ingel where Jupp can put the light.', siht: { k: 'raagi', npc: 'ingel' } },
    { id: 'kotid', tekst: 'At the edge of Bird Cliff, empty three sacks of light into the sea.', siht: { k: 'leia', asi: 'valguskott', n: 3 } },
    { id: 'jupp', tekst: 'Talk to Jupp in the harbour.', siht: { k: 'raagi', npc: 'jupp' } } ],
    tasu: { xp: KORV7, tooraine: { taevas: 3 } } },
  uni: { nimi: 'What He Dreams', peatykk: 7, andja: 'ebba', etapid: [
    { id: 'kuula', tekst: 'In Night Cave, listen to what Ebba’s husband says in his sleep.', siht: { k: 'kasuta', obj: 'ebba_mees' } },
    { id: 'ebba', tekst: 'Talk to Ebba at the mouth of the cave.', siht: { k: 'raagi', npc: 'ebba' } } ],
    tasu: { xp: KORV7, ese: 'u:unesirp' } }
});

/* ---------- Boss. Nimi (kutsutakse) on kõigile teada ega murra midagi. sona: viimane sõna, kes selle ütleb ja millal see tulla saab; opetus: hüüe iga teise hingamise alguses, kuni sõna on võimalik ---------- */
lisa('bossid', {
  pillimees: { nimi: 'Piper', kutsutakse: 'Taavet', toeline: null, vihjed: [], lippVaba: 'myndi_merre', lippRaud: 'myndi_endale',
    tekstEnne: '“Come in! Your feet know the way. I can’t stop just now.”',
    tekstHyyd: '“Yes, in a moment,” says the Piper and plays on.',
    tekstParast: 'The Piper sits down. The pipes sink into his lap like a tired animal.',
    opetus: { kes: 'hilja', tekst: '“Now! Let your shadow fall on him and stand still,” Hilja calls from the yard.' },
    sona: { kes: 'hilja', kui: { on: ['hilja_teab'] }, lipp: 'hilja_ytles', tekst: '“Let go,” says Hilja at the barn door. The pipes play half a note and fall silent.' },
    jargud: [
      { nimi: 'One More Tune', tekst: '“It’s a short one.”' },
      { nimi: 'The Guests', tekst: '“Everyone into the ring! No one stands still!”' },
      { nimi: 'The Pipes Play Themselves', tekst: '“The bag breathes by itself. I’m only holding on.”' } ],
    voitluses: ['“They paid in advance. In gold.”', '“Whoever stands still spoils the beat.”', '“My hands fell asleep long ago. My fingers don’t sleep.”', '“The bride said: play until I say the word. She hasn’t said it.”'] },
  /* Kordusvõitluses, kui Villu on maetud (lipp villu_maetud), on kirst tühi: väli kordus on lipp, mille järel R.yl võtab tekstid tekstEnne2, voitluses2 ja tekstParast2. Mäletusraamat näitab alati esimesi */
  kandja: { nimi: 'The Coffin Bearer', kutsutakse: 'Aadam', toeline: null, vihjed: [], lippVaba: 'nael_merre', lippRaud: 'nael_endale', kordus: 'villu_maetud',
    tekstEnne: '“I carried him when he couldn’t walk. I can carry him now.”',
    tekstHyyd: '“Yes, in a moment,” says the Coffin Bearer and walks on.',
    tekstParast: 'The coffin is down. Aadam keeps a hand on the lid, the way you hold a child who wants to get up too early.',
    opetus: { kes: 'ott', tekst: '“Now! Keep him in your shadow and stand still,” Ott shouts from among the coffins.' },
    sona: { kes: 'ott', kui: { on: ['kreet_teab'] }, lipp: 'ott_tuli', tekst: 'Ott gets his shoulder under the other end of the coffin. “Let me,” he says. The old man does not look round. He feels it grow lighter.' },
    jargud: [
      { nimi: 'Three Steps', tekst: '“Three steps. Three steps I can always manage.”' },
      { nimi: 'The Watchers', tekst: '“Keep watch! Someone wants to take him from me.”' },
      { nimi: 'The Rope', tekst: '“This rope is not for you. Get out of the way.”' } ],
    voitluses: ['“No one is buried before evening.”', '“Speak low. He wakes easily.”', '“There should have been six bearers. Five went off to wait for evening.”', '“My back doesn’t hurt. My back is the only place where he is.”'],
    tekstEnne2: '“The coffin is empty. The hands don’t know it yet.”',
    voitluses2: ['“Three steps. Still three steps.”', '“The back won’t believe it until it has tried.”', '“It’s light. That’s the hardest part.”'],
    tekstParast2: 'The coffin is down. Aadam sits on the lid and rests his legs.' }
});

/* ---------- Nimega koletised. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu. kaasa: kes temaga koos seisab (muidu sama liik); kägu ja tuhahoidja on omasuguste seas alati üksi ---------- */
lisa('nimegaKoletised', {
  andrus: { nimi: 'Andrus the Mower', t: 'unetu', ala: 'kadakavali', koht: 'niitja', lause: '“One more swath,” he says. He said the same about the last one.', tekst: 'Andrus promised to come to the wedding as soon as the swath was finished. The invitation is tucked in his hatband. For the first time, the grass lies flat beneath him.' },
  kolmkymmendyks: { nimi: 'The Thirty-First', t: 'peremeheta', ala: 'kadakavali', koht: 'varjud', lause: 'You counted the shadows. This one did not want to be counted.', tekst: 'In the harbour they know whose the other shadows are. About this one no one said a thing. They all just checked that their own was still attached.' },
  pesatu: { nimi: 'Nestless', t: 'kuldkagu', kaasa: 'unetu', kaaslased: [3, 6], ala: 'kadakavali', koht: 'pesa', lause: 'One egg in the nest is bigger than the others. Its owner sits beside it and counts out your years.', tekst: 'A cuckoo lays in someone else’s nest and flies on. This one stayed to see who would bring up its child.' },
  evert: { nimi: 'Evert the Lightkeeper', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], ala: 'tuletorn', koht: 'torn', lause: '“I’ll light it as soon as it gets dark,” he says. The fire steel is already in his hand.', tekst: 'Evert lit the lamp in the tower for thirty years and was never once late. Now he is three years early.' },
  isamees: { nimi: 'Wedding Master', t: 'pulmaline', ala: 'ollekelder', koht: 'laud', lause: '“And in closing…” he says. Fourteen mugs rise again.', tekst: 'Fourteen men know this speech by heart. When the wedding master fell asleep, they said the ending themselves: “Good health.” Then they drank and put down their mugs.' },
  /* 7. peatükk */
  eeslendaja: { nimi: 'The Lead Bird', t: 'linnuparv', ala: 'linnupank', koht: 'pesad', lause: 'The others fly after it. It flies because the others keep following.', tekst: 'When it settled, they all settled. The cliff went so quiet that you could hear the feathers not falling.' },
  valvaja_kustas: { nimi: 'Kustas the Watcher', t: 'kirstuvalvaja', ala: 'valvemagi', koht: 'pingid', lause: '“I only came for an hour,” he says. The candle on the lid has burned no shorter since.', tekst: 'He promised to sit with a neighbour for one hour. No one came to relieve him, and to leave would have been rude. The neighbour would have done the same. The neighbour was in the coffin.' },
  kohe: { nimi: 'Captain Presently', t: 'uppunu', ala: 'lubadus', koht: 'kajut', lause: '“We sail presently. Presently,” he says. The sails are up. The anchor is down.', tekst: 'The order to sail was given on 12 May 1708 and has not been taken back. The ship is quiet now. The sails are still up, just in case.' },
  kasukaema: { nimi: 'The Coat Mother', t: 'kasukakoi', ala: 'ookoobas', koht: 'kasukad', lause: 'All the fur coats are eaten. The one on your back is still there.', tekst: 'On the first night she laid her eggs in a coat pocket and settled down to wait for spring. Spring stayed above, night stayed below. She never touched the buttons. Those were laid out in a row for the children.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi) for (const t of ['unetu', 'pulmaline', 'tuhahoidja', 'kirstuvalvaja', 'uneskondija']) if (!H.inimesemoodi.includes(t)) H.inimesemoodi.push(t); }

/* ---------- Ülesõit (ala ylesoit), ütlused ilma aknata. read: [sekund, kes, tekst]; touseb: siis, kui päevas langenu esimest korda uuesti tõuseb ---------- */
L.ylesoit = { kestus: 70, uppunud: 25, serv: 45,
  read: [
    [0, 'jutustaja', 'Night and water. Ahead is a white stripe across the whole sea. Its edge is as straight as a table’s.'],
    [8, 'rein', 'I don’t like it when there are straight things in the sea.'],
    [45, 'jutustaja', 'The bow is already in the day, you are still standing in the night. Then not any more. Somewhere a cuckoo calls.'],
    [62, 'rein', 'However many times it calls, that’s how many years you’ll live. One, two, three…'],
    [67, 'jutustaja', 'At a hundred Rein falls silent. The cuckoo does not.'] ],
  touseb: ['rein', 'That one was dead. I saw it. I don’t think he noticed.'] };
/* Hilisemad sõidud: üks lause laadimise ajal */
L.paadisRead = [
  'Rein is counting the cuckoo’s calls. He has got to four hundred.', 'You row and Rein talks. When he falls silent, the edge is near.', 'Rein asks whether the edge could be sold by the yard.',
  'Rein says the sea is cheaper here: you get night and day for the price of one.', 'Halfway across, Rein changes hats. He has a warmer one for the night.' ];
/* Surma järel teisel saarel */
(L.surmaread2 = L.surmaread2 && L.surmaread2.length ? L.surmaread2 : ['You fell asleep for a moment. The whole harbour was envious.']).push(
  'Kreet pulled. The thread held.', 'Ingel says: “Get up quietly. No one is sleeping in the next room.”', 'Uku watched you sleep. He says you did it right.', 'The queue waited around you, and no one pushed in.',
  'The rope man slept through it.', 'Rein kept your place. He did not ask any money for it. Yet.', 'Truuta wanted to know what it was like. You could not say.', 'The cuckoo counted you three times over and went on calling.');

/* ############################## Kirjad ja paigutus ############################## */
const K = L.kirjad = L.kirjad || {}, P = L.paigutus = L.paigutus || [];
const kiri = (id, nimi, o, read) => { K[id] = { nimi, tekst: read.join('\n') }; const p = { ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }; for (const v of ['kui', 'hiljem']) if (o[v]) p[v] = o[v]; P.push(p); };

/* ---------- Loojasaar ---------- */
kiri('pulmakutse', 'The wedding invitation', { ala: 'kyla', koht: 'sild', p: 'pulmapaat', silt: 'Letter in the bow', kui: { on: ['lopp'] }, hiljem: 1 }, [
  'TO THE DAUGHTERS OF KADAKA, ALL SEVEN.',
  'COME TO THE WEDDING. TODAY. TAAVET IS PLAYING THE PIPES. WE DANCE UNTIL THE SUN SETS.',
  'WE WON’T FINISH WITHOUT YOU.',
  'HILJA. MAY 1708.']);
kiri('reinu_silt2', 'The sign on the shop’s money box', { ala: 'kyla', koht: 'pood', p: 'kast', silt: 'Sign on the box', kui: { on: ['kai_tuttav'] }, hiljem: 1 }, [
  'AT THE WEDDING. PUT THE MONEY IN THE BOX. I KNOW THE PRICES.',
  'The sign hangs there even when Rein himself is standing beside it.']);
kiri('rinnaplaat', 'The baron’s breastplate', { ala: 'rauakoda', koht: 'nimesaal', p: 'raudmees', silt: 'The baron’s breastplate', kui: { yl: 'seespool' }, hiljem: 1 }, [
  'The breastplate hangs open like a cupboard door. On the outside, in large letters: REINHOLD.',
  'On the inside, over the heart, someone pressed a name with a finger while the iron was still soft: CHARLOTTE.',
  'The writing is small and hurried. It is how you write when you fear there won’t be time.']);

/* ---------- Päevasaar ---------- */
kiri('jarjekord', 'The evening queue', { ala: 'sadam', koht: 'kai', p: 'jarjekorratahvel', silt: 'Board on the quay', kui: { on: ['kai_tuttav'] } }, [
  'QUEUE FOR EVENING. THREE BREATHS EACH.',
  'CHILDREN FIRST, THEN THE SICK, THEN THOSE WHO SAY THEY DON’T NEED IT.',
  'WHOEVER PUSHES IN IS WELL AND GOES TO THE BACK.',
  'THE ROPE MAN HAS HAD HIS.']);
kiri('vahiraamat', 'The lighthouse logbook', { ala: 'tuletorn', koht: 'torn', p: 'kast', silt: 'Logbook' }, [
  '12 MAY 1708. NO WIND. NO BOATS.',
  'AT SIX IN THE EVENING IT GREW LIGHT IN THE EAST. FIRST A NARROW STRIPE, THEN A WIDER ONE. THE EDGE IS STRAIGHT.',
  'DID NOT LIGHT THE LAMP. IT DID NOT GET DARK.',
  'After that, every line has the same date.']);
kiri('tunniplaan', 'The timetable', { ala: 'kadakavali', koht: 'kool', p: 'tahvel' }, [
  'THE LESSON BEGINS WHEN THE SHADOW IS ON EIGHT.',
  'THE LESSON ENDS WHEN THE SHADOW IS ON SIX.',
  'IN BETWEEN, NO ONE ASKS HOW MUCH LONGER.']);

/* 7. peatükk */
kiri('kohtuotsus', 'The Verdict', { ala: 'valvemagi', koht: 'kohtupuu', p: 'silt', silt: 'Notice under the court tree' }, [
  'COURT IN THE MATTER OF THE DEATH OF VILLU OF PANGA. HELD IN THE TAVERN, BECAUSE THE BENCHES ARE THERE.',
  'OTT SAID: I PUSHED HIM. NO WITNESSES WERE HEARD, BECAUSE OTT AGREED.',
  'TO BE HANGED THIS EVENING.',
  'THE COURT PROVIDES THE ROPE. THE SMITH MAKES THE HOOK, BECAUSE THERE IS NO OTHER SMITH.']);
kiri('valvaja', 'Rules for Watchers', { ala: 'valvemagi', koht: 'pingid', p: 'silt', silt: 'Sign by the benches' }, [
  'A COFFIN IS NOT LEFT ALONE. WHOEVER TIRES CALLS ANOTHER.',
  'BY THE COFFIN THERE IS NO LAUGHING, NO FIGHTING AND NO SAYING THAT LIFE GOES ON.',
  'DO NOT SAY OF THE DEAD THAT THEY ARE SLEEPING. THE WATCHER HEARS IT TOO.']);
kiri('laevapaevik', 'Logbook of the Promise', { ala: 'lubadus', koht: 'kajut', p: 'kaptenilaud', silt: 'Logbook' }, [
  '12 MAY 1708. ON BOARD FOURTEEN MEN, SALT AND ONE CHURCH BELL. WE SAIL WITH THE EVENING WIND.',
  'NO WIND. WE WAIT FOR EVENING.',
  'THE MEN ASKED HOW MANY EVENINGS. I SAID: ONE.',
  'THE MEN WENT SWIMMING AND WERE GONE LONG. CAME BACK WET. FIT FOR WORK.']);
kiri('seinapilt', 'Picture on the Wall', { ala: 'ookoobas', koht: 'pilt', p: 'seinapilt', silt: 'Picture on the Wall' }, [
  'Drawn on the wall in charcoal: a door, and two figures on the threshold. One is going in, the other is coming out.',
  'In the story people tell, one of them is a bride. Neither wears a wreath here.',
  'Written below: IT WAS LIKE THIS EVERY EVENING. I SAW.']);
kiri('naeris', 'Letter to Rein', { ala: 'linnupank', koht: 'auk', p: 'tynn', silt: 'Note on the barrel' }, [
  'FOR REIN. NO NIGHT TO BE HAD. I ASKED EVERYWHERE.',
  'AM SENDING PILLOWS. IF THEY ARE BROUGHT BACK, SAY THERE IS NO MONEY.',
  'THE FOURTH STAMP IS TURNIP. DON’T EAT IT LIKE THE LAST ONE.']);

/* ---------- Asjad, jutud kohtades ja tegelased ---------- */
P.push(
  { ala: 'kyla', id: 'paadi_jutt', valja: 'sadam', ise: 1, dialoog: 'paat_1', kui: { on: ['lopp'], ei: ['kai_tuttav'] } },
  { ala: 'sadam', id: 'kai_jutt', koht: 'kai', ise: 1, dialoog: 'kai_1', kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] } },
  { ala: 'uustalu', id: 'idavarav', koht: 'rehi', p: 'rehevarav', tegu: 'kasuta', silt: 'East gate of the barn', dialoog: 'idavarav', kui: { yl: 'pulm', etapp: 'varav' } },
  { ala: 'kadakavali', id: 'paikesekell', koht: 'kell', p: 'paikesekell', tegu: 'kasuta', silt: 'Sundial', dialoog: 'paikesekell', lipp: 'lapsed_koju', vari: 'Your shadow misses the clock. Step towards the light.', kui: { yl: 'tund', etapp: ['plaan', 'kell'] } },
  { ala: 'kadakavali', id: 'tyhi_kivi', koht: 'kool', p: 'kivi', tegu: 'kasuta', silt: 'The fifteenth stone', tekst: 'You sit down. The stone is just the right size. Fourteen children look at the blackboard so as not to look at you.', kordub: 1, kui: { ei: ['lapsed_koju'] } },
  /* Kus tegelased seisavad. Rein on alati samal saarel kui kangelane: Koidu külas oma koha peal, siin kail. Kreet istub kõrtsi trepil, köiemees magab püsti kai otsas. */
  { ala: 'sadam', npc: 'koiemees', koht: 'kai', kui: { ei: ['peatykk6_labi'] } }, { ala: 'sadam', npc: 'uku', koht: 'kai' }, { ala: 'sadam', npc: 'rein', koht: 'kai' }, { ala: 'sadam', npc: 'hilja', koht: 'kirst' },
  { ala: 'sadam', npc: 'charlotte', koht: 'korts' }, { ala: 'sadam', npc: 'kreet', koht: 'korts' }, { ala: 'sadam', npc: 'ott', koht: 'sepikoda' }, { ala: 'sadam', npc: 'ingel', koht: 'ravi' }, { ala: 'sadam', npc: 'truuta', koht: 'ravi' },
  { ala: 'kadakavali', npc: 'koolmeister', koht: 'kool' }, { ala: 'uustalu', npc: 'tanel', koht: 'plats' },
  /* 7. peatükk. Haud loeb ainult varjus nagu päikesekell; kumb matus tuleb, otsustab valik jutu matus lõpus. Kotti saab tühjendada alles siis, kui Ingel on öelnud, kuhu */
  { ala: 'valvemagi', id: 'villu_haud', koht: 'haud', p: 'villuhaud', tegu: 'kasuta', silt: 'Villu’s grave', dialoog: 'matus', vari: 'The grave is in the light. Step to the bright side, and your shadow will fall on it.', kui: { yl: 'muld', etapp: 'haud' } },
  { ala: 'ookoobas', id: 'ebba_mees', koht: 'read', p: 'magaja', v: 1, tegu: 'kasuta', silt: 'Ebba’s husband', dialoog: 'ebba_mees', kui: { yl: 'uni', etapp: 'kuula' } },
  { ala: 'ookoobas', id: 'ebba_magab', koht: 'read', p: 'magaja', v: 2, tegu: 'kasuta', silt: 'Ebba and her husband', tekst: 'Ebba sleeps beside her husband. The gap between them is wide enough for someone small.', kordub: 1, kui: { on: ['uni_labi'] }, hiljem: 1 },
  ...['You open the sack and shake it out over the edge. Nothing falls. The sack is lighter.', 'A bird looks into the sack, blinks and flies on.', 'The sea grows brighter for a moment. Or so it seemed.'].map((tekst, i) => (
    { ala: 'linnupank', id: 'valguskott' + (i + 1), koht: 'kott' + (i + 1), p: 'valguskott', asi: 'valguskott', tegu: 'kasuta', silt: 'Sack of light', tekst, kui: { yl: 'kott', etapp: 'kotid' } })),
  /* Köiemees kõndis pärast 6. peatükki maa alla. Kreet ja Ott on matuse ajal korraga haua ääres ja sadamas, sest nende teenused peavad töötama. Jupp on Ingeli juures, Koidu külas jääb ta ka alles */
  { ala: 'ookoobas', npc: 'koiemees', koht: 'koiemees', kui: { on: ['peatykk6_labi'] } }, { ala: 'sadam', npc: 'jupp', koht: 'ravi', kui: { on: ['jupp_kaasas', 'peatykk6_labi'] } },
  { ala: 'linnupank', npc: 'ebba', koht: 'kingad', kui: { ei: ['uni_labi'] } }, { ala: 'valvemagi', npc: 'aadam', koht: 'haud', kui: { yl: 'muld', etapp: AADAM } },
  { ala: 'valvemagi', npc: 'kreet', koht: 'haud', kui: { yl: 'muld', etapp: HAUAL } }, { ala: 'valvemagi', npc: 'ott', koht: 'haud', kui: { yl: 'muld', etapp: HAUAL } }
);
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
