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
     { …, hiljem: 1 }                               kuni tingimus ei kehti, ei panda asja kaardile üldse (Loojasaare paigad jäävad enne lõppu täpselt samaks ja teise saare pilte ei laeta)
   Selle saare keel: „homme“ ütlevad ainult Rein ja Uku; nime {nimi} ei kasutata; sõna, mille ütleb Hilja rehe uksel, on ainult bossi kirjes. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q);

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
  koiemees: { nimi: 'Rope Man', amet: 'rope man', vanus: 58, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu',
    kirjeldus: 'Takes the ropes of the ships that come in. There are no ships, but the rope is in his hand.' },
  koolmeister: { nimi: 'Schoolmaster', amet: 'schoolmaster', vanus: 61, ala: 'kadakavali', koht: 'kool', teenused: [], kunst: 'unetu',
    kirjeldus: 'Under the open sky he gives a lesson that began on 12 May 1708 at eight o’clock.' },
  tanel: { nimi: 'Tanel the Bridegroom', amet: 'bridegroom', vanus: 24, ala: 'uustalu', koht: 'plats', teenused: [], kunst: 'pulmaline',
    kirjeldus: 'Dances alone, his arm around an empty space.' },
  pillimees: { nimi: 'Piper', amet: '', vanus: 0, teenused: [], kirjeldus: '' }
});

/* ---------- Tiitelkaart. kaart: 'sadam' = tuleb sinna jõudes, mitte kohe pärast esimese saare lõppu ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 6, yl: 'pulm', nimi: 'A Little Longer', kaart: 'sadam',
    tekst: 'In May 1708 a wedding was held on Päevasaar, the Day Island. Everyone agreed to dance until evening. Evening has not come since.',
    kokkuvote: 'The pipes are silent. Evening still did not come. But now you can see that the light has corners.' });

/* ---------- Ülesanded ---------- */
const PEA6 = (L.PEA || [])[6] || 30000, KORV6 = (L.KORV || [])[6] || 10000;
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
    tasu: { xp: KORV6, tooraine: { taevas: 3 } } }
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
    voitluses: ['“They paid in advance. In gold.”', '“Whoever stands still spoils the beat.”', '“My hands fell asleep long ago. My fingers don’t sleep.”', '“The bride said: play until I say the word. She hasn’t said it.”'] }
});

/* ---------- Nimega koletised. lause: kohtudes; tekst: Mäletusraamatusse pärast võitu. kaasa: kes temaga koos seisab (muidu sama liik); kägu ja tuhahoidja on omasuguste seas alati üksi ---------- */
lisa('nimegaKoletised', {
  andrus: { nimi: 'Andrus the Mower', t: 'unetu', ala: 'kadakavali', koht: 'niitja', lause: '“One more swath,” he says. He said the same about the last one.', tekst: 'Andrus promised to come to the wedding as soon as the swath was finished. The invitation is tucked in his hatband. For the first time, the grass lies flat beneath him.' },
  kolmkymmendyks: { nimi: 'The Thirty-First', t: 'peremeheta', ala: 'kadakavali', koht: 'varjud', lause: 'You counted the shadows. This one did not want to be counted.', tekst: 'In the harbour they know whose the other shadows are. About this one no one said a thing. They all just checked that their own was still attached.' },
  pesatu: { nimi: 'Nestless', t: 'kuldkagu', kaasa: 'unetu', kaaslased: [3, 6], ala: 'kadakavali', koht: 'pesa', lause: 'One egg in the nest is bigger than the others. Its owner sits beside it and counts out your years.', tekst: 'A cuckoo lays in someone else’s nest and flies on. This one stayed to see who would bring up its child.' },
  evert: { nimi: 'Evert the Lightkeeper', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], ala: 'tuletorn', koht: 'torn', lause: '“I’ll light it as soon as it gets dark,” he says. The fire steel is already in his hand.', tekst: 'Evert lit the lamp in the tower for thirty years and was never once late. Now he is three years early.' },
  isamees: { nimi: 'Wedding Master', t: 'pulmaline', ala: 'ollekelder', koht: 'laud', lause: '“And in closing…” he says. Fourteen mugs rise again.', tekst: 'Fourteen men know this speech by heart. When the wedding master fell asleep, they said the ending themselves: “Good health.” Then they drank and put down their mugs.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi) for (const t of ['unetu', 'pulmaline', 'tuhahoidja']) if (!H.inimesemoodi.includes(t)) H.inimesemoodi.push(t); }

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

/* ---------- Asjad, jutud kohtades ja tegelased ---------- */
P.push(
  { ala: 'kyla', id: 'paadi_jutt', valja: 'sadam', ise: 1, dialoog: 'paat_1', kui: { on: ['lopp'], ei: ['kai_tuttav'] } },
  { ala: 'sadam', id: 'kai_jutt', koht: 'kai', ise: 1, dialoog: 'kai_1', kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] } },
  { ala: 'uustalu', id: 'idavarav', koht: 'rehi', p: 'rehevarav', tegu: 'kasuta', silt: 'East gate of the barn', dialoog: 'idavarav', kui: { yl: 'pulm', etapp: 'varav' } },
  { ala: 'kadakavali', id: 'paikesekell', koht: 'kell', p: 'paikesekell', tegu: 'kasuta', silt: 'Sundial', dialoog: 'paikesekell', lipp: 'lapsed_koju', vari: 'Your shadow misses the clock. Step towards the light.', kui: { yl: 'tund', etapp: ['plaan', 'kell'] } },
  { ala: 'kadakavali', id: 'tyhi_kivi', koht: 'kool', p: 'kivi', tegu: 'kasuta', silt: 'The fifteenth stone', tekst: 'You sit down. The stone is just the right size. Fourteen children look at the blackboard so as not to look at you.', kordub: 1, kui: { ei: ['lapsed_koju'] } },
  /* Kus tegelased seisavad. Rein on alati samal saarel kui kangelane: Koidu külas oma koha peal, siin kail. Kreet istub kõrtsi trepil, köiemees magab püsti kai otsas. */
  { ala: 'sadam', npc: 'koiemees', koht: 'kai' }, { ala: 'sadam', npc: 'uku', koht: 'kai' }, { ala: 'sadam', npc: 'rein', koht: 'kai' }, { ala: 'sadam', npc: 'hilja', koht: 'kirst' },
  { ala: 'sadam', npc: 'charlotte', koht: 'korts' }, { ala: 'sadam', npc: 'kreet', koht: 'korts' }, { ala: 'sadam', npc: 'ott', koht: 'sepikoda' }, { ala: 'sadam', npc: 'ingel', koht: 'ravi' }, { ala: 'sadam', npc: 'truuta', koht: 'ravi' },
  { ala: 'kadakavali', npc: 'koolmeister', koht: 'kool' }, { ala: 'uustalu', npc: 'tanel', koht: 'plats' }
);
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
