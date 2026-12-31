/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu6.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 12. peatükk „Peotäis liiva“ (rpg/MAAILM6.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril, Eikellegi kõrtsis ja selle ümber juunis 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk12() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 11. peatükiga nagu enne. Teine kutse ei tee midagi.
   KEEL. Viimase sõna ütleb ainult boss.sona. Enne seda tohib seda, et inimesed ütlesid ennast ise maha, ainult aimata (hääl ukse taga, täpid mustandis); otse ei ütle seda keegi. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk12 = () => {
if (L.ylesanded.liiv || !L.ylesanded.vask) return false;      // 12. peatükk algab sealt, kus 11. lõpeb
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
const PEA12 = L.PEA[12] = 130000, KORV12 = L.KORV[12] = 38000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 12, yl: 'liiv', nimi: 'A Handful of Sand',
  tekst: 'An official counted who was left after the plague. In his book the same word stands after every farm.',
  kokkuvote: 'Everyone is in the book and everyone pays in autumn. There is no longer a free seat in the tavern, and everybody grumbles about it with great pleasure.' });

/* ---------- Eikellegi kõrtsi rahvas ---------- */
lisa('tegelased', {
  toomas: { nimi: 'Empty-Toomas', amet: 'innkeeper', vanus: 48, ala: 'eikorts', koht: 'lett', teenused: ['pood'],
    kirjeldus: 'Keeps an empty tavern and sweeps breadcrumbs off the floor every day. He believes the wind drops them.' },
  polemari: { nimi: 'Nobody-Mari', amet: 'healer', vanus: 57, ala: 'eikorts', koht: 'laud1', teenused: ['ravi'],
    kirjeldus: 'Lays a plaster on the table every day, just in case. By morning it is always taken.' },
  kaarel: { nimi: 'Somebody Kaarel', amet: 'carter', vanus: 39, ala: 'eikorts', koht: 'laud2', teenused: ['aidakast'],
    kirjeldus: 'Keeps the key to the storage chest and talks to his horse. The horse is the only one who answers.' },
  eianna: { nimi: 'No-Anna', amet: 'washerwoman', vanus: 34, ala: 'eikorts', koht: 'laud3', teenused: [],
    kirjeldus: 'Sits at one end of a table for two and keeps the other end taken.' },
  kirjamees: { nimi: 'The Assessor', amet: '', vanus: 0, ala: 'raamatukelder', koht: 'raamat', teenused: [], kunst: 'revident', kui: { voi: [{ yl: 'liiv', etapp: ['raamat', 'tagasi', 'jaanituli'] }, { on: ['peatykk12_labi'] }] },
    kirjeldus: 'Writes beautifully and slowly. The glass fell out of his spectacles long ago, but he can read.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  liiv: { nimi: 'A Handful of Sand', peatykk: 12, pea: 1, etapid: [
    { id: 'kersti', tekst: 'Talk to Sunday Kersti in the No-Bell Village.', siht: { k: 'raagi', npc: 'kersti' } },
    { id: 'toomas', tekst: 'Go to Nobody’s Tavern and talk to Empty-Toomas.', siht: { k: 'raagi', npc: 'toomas' } },
    { id: 'lauad', tekst: 'Look at three tables in the tavern. Somebody is eating there, after all.', lyhi: 'Look at three tables in the tavern.', siht: { k: 'leia', asi: 'yksik_laud', n: 3 } },
    { id: 'varav', tekst: 'Read the list of farms on the gate of the Empty Manor.', siht: { k: 'loe', kiri: 'taludekiri' } },
    { id: 'kaev', tekst: 'Look at the well in the manor yard.', siht: { k: 'kasuta', obj: 'mark_kois' } },
    { id: 'mustand', tekst: 'Find the Assessor’s rough draft in the writing rooms and read it through.', lyhi: 'Read the Assessor’s draft in the writing rooms.', siht: { k: 'loe', kiri: 'mustand' } },
    { id: 'uks', tekst: 'Knock on the back door of the writing rooms.', siht: { k: 'kasuta', obj: 'tagauks' } },
    { id: 'revident', tekst: 'Find the Assessor in the book cellar. Hold out, and when he asks, go up beside him and answer.', lyhi: 'Find the Assessor in the book cellar.', siht: { k: 'tapa', t: 'revident', n: 1 } },
    { id: 'raamat', tekst: 'Hold the candle for the Assessor until he has finished writing.', siht: { k: 'kasuta', obj: 'suur_raamat' } },
    { id: 'tagasi', tekst: 'Talk to Empty-Toomas in Nobody’s Tavern.', siht: { k: 'raagi', npc: 'toomas' } },
    { id: 'jaanituli', tekst: 'Go behind the tavern to the midsummer fire.', siht: { k: 'kasuta', obj: 'jaanitule_aares' } } ],
    tasu: { xp: PEA12, taaler: 12500, ese: 'relv' } },
  kannud: { nimi: 'Who Drank the Eight Jugs', peatykk: 12, andja: 'toomas', etapid: [
    { id: 'jaljed', tekst: 'Find three traces in the tavern of where the beer went.', siht: { k: 'leia', asi: 'olle_jalg', n: 3 } },
    { id: 'toomas', tekst: 'Talk to Empty-Toomas.', siht: { k: 'raagi', npc: 'toomas' } } ],
    tasu: { xp: KORV12, taaler: 4000 } },
  pool: { nimi: 'Half a Man', peatykk: 12, andja: 'eianna', etapid: [
    { id: 'pertel', tekst: 'Find Half-Pertel in the Empty Manor.', siht: { k: 'tapa', t: 'poolpertel', n: 1 } },
    { id: 'anna', tekst: 'Talk to No-Anna.', siht: { k: 'raagi', npc: 'eianna' } } ],
    tasu: { xp: KORV12, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri, ta tahab, et summa klapiks. Ta kirjutas üles täpselt seda, mida talle öeldi ---------- */
lisa('bossid', {
  revident: { nimi: 'The Assessor', ala: 'raamatukelder', kutsutakse: 'The Assessor', toeline: null, vihjed: [], kordus: 'peatykk12_labi',
    tekstEnne: '“Name. Farm. How many souls.”',
    tekstHyyd: 'He writes a name down, holds it up to the light and strikes it out.',
    tekstParast: 'The quill stays in the inkwell. He draws his hand across the page and the old sand runs to the floor. Beneath it every line is still there.',
    opetus: { kes: 'mina', tekst: 'He is asking whether anyone lives here. I will go up beside him and answer.' },
    sona: { kes: 'mina', tekst: '“We do live here,” you say.' },
    jargud: [
      { nimi: 'He writes', tekst: '“I write only what I am told.”' },
      { nimi: 'Two lines', tekst: '“One line is empty and so is the other. Two empties in all.”' },
      { nimi: 'The whole book', tekst: '“Again. From the beginning. The sum is wrong.”' } ],
    voitluses: ['“I knocked on forty-three doors. Thirty-eight of them answered.”', '“Smoke came from the chimney. That I am not allowed to add.”', '“The rye has been cut. By whom? An empty line.”', '“I was paid by the line, too. An empty line pays half.”'],
    tekstEnne2: '“Come to pay or to argue?”',
    voitluses2: ['“There are too many people in the tavern now. I had to write outdoors.”', '“Two more children have been born! I ran out of page.”', '“The sum is right. I am checking it anyway.”'],
    tekstParast2: 'He enters you as a visitor for the day and adds the date. He no longer shakes sand over it. He waits for it to dry.' }
});
lisa('nimegaKoletised', {
  poolpertel: { nimi: 'Half-Pertel', t: 'kirjutaja', ala: 'tyhimois', koht: 'ait', kaasa: 'tindiplekk', kaaslased: [3, 5], lause: 'He writes two orders with two hands. The right does not know what the left is doing.', tekst: 'The farm was entered as half a holding, and the farmer went into the same line. Since then he does everything by halves and only writes double.' },
  kolmepitseri: { nimi: 'Three-Seal Karel', t: 'pitser', ala: 'kirjakoda', koht: 'pitsrid', kaasa: 'tindiplekk', kaaslased: [2, 4], lause: 'One seal confirms, the second confirms the first, and the third is there just in case.', tekst: 'An office boy who had to seal every sheet three times. One evening he was left between the sheets, and nobody noticed the difference.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot6.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  kubjakepp: ['A thick hazel stick. There are tooth marks at the upper end.',
    'The overseer chewed it while the lord of the manor was speaking. He never said a word aloud.',
    'Whoever stands still in front of it is hurt more. The overseer called that keeping the queue in order.'],
  tagauksekampsun: ['A grey jersey, worn at the back as though it had spent a long time leaning on a door.',
    'For thirty years young men who wished to see nobody came in by the back door. The jersey was one and the same throughout.',
    'Four fences are knitted into the pattern, each with one paling missing. That was the way through.'],
  mustandinurk: ['The corner of a sheet with half a sentence on it: DO NOT.',
    'The rest of the sheet was copied out neatly. The corner stayed in the clerk’s pocket and carried on by itself.',
    'Lay it on the ground in front of someone and they stop to wonder what it is they must not do.'],
  liivatoos: ['A small pewter box with seven holes in the lid. It rustles when shaken.',
    'The sand comes from the yard of Nobody’s Tavern. The Assessor took a handful whenever nobody opened the door.',
    'Before the end of a letter you have to keep still for a moment and wait. After that the next line is the surest one.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('taludekiri', 'The list of farms', { ala: 'tyhimois', koht: 'varav', p: 'silt', silt: 'A list on the gate' }, [
  'THE TAVERN. EMPTY.',
  'WELL FARM. EMPTY.',
  'PERTEL’S FARM, HALF A HOLDING. EMPTY. FARMER: HALF.',
  'BARN-KEEPER’S, LINDEN AND FAR LINDEN. EMPTY, EMPTY, EMPTY.',
  'BELOW, IN ANOTHER HAND: WHO HUNG OUT THIS WASHING?']);
kiri('mustand', 'The Assessor’s draft', { ala: 'kirjakoda', koht: 'pult', p: 'kirjapult', silt: 'A rough draft' }, [
  'I KNOCKED. THERE WAS AN ANSWER. I WROTE DOWN WHAT THE ANSWER WAS.',
  'EVERY LINE ENDS WITH THE WORD EMPTY. AFTER EACH SUCH WORD THERE IS A SMALL DOT.',
  'IN THE MARGIN: A DOT MEANS THAT SOMEONE WAS BREATHING BEHIND THE DOOR.',
  'DOTS IN ALL: ONE HUNDRED AND TWELVE.',
  'AT THE VERY BOTTOM: WHAT AM I TO DO ABOUT THE ONES WHO BREATHE?']);
kiri('kortsiseinal', 'Writing on the tavern wall', { ala: 'eikorts', koht: 'sein', p: 'kriidipakk', silt: 'A wall chalked with writing' }, [
  'WHOEVER SITS HERE MUST PAY.',
  'IN ANOTHER HAND: NOBODY SITS HERE.',
  'IN A THIRD: THE SOUP IS GOOD, THOUGH.',
  'IN A FOURTH: I DID NOT LIKE IT.']);
const ETAPP = (...e) => ({ yl: 'liiv', etapp: e }), KANN = { yl: 'kannud', etapp: 'jaljed' };
L.paigutus.push(
  { ala: 'eikorts', id: 'laud_mari', koht: 'laud1', p: 'kortsilaud', v: 1, asi: 'yksik_laud', tegu: 'kasuta', silt: 'The table by the window', dialoog: 'laud_mari', kui: ETAPP('lauad') },
  { ala: 'eikorts', id: 'laud_kaarel', koht: 'laud2', p: 'kortsilaud', v: 2, asi: 'yksik_laud', tegu: 'kasuta', silt: 'The table by the stove', dialoog: 'laud_kaarel', kui: ETAPP('lauad') },
  { ala: 'eikorts', id: 'laud_anna', koht: 'laud3', p: 'kortsilaud', v: 3, asi: 'yksik_laud', tegu: 'kasuta', silt: 'The table behind the door', dialoog: 'laud_anna', kui: ETAPP('lauad') },
  { ala: 'tyhimois', id: 'mark_kois', koht: 'kaev', p: 'kaev', tegu: 'kasuta', silt: 'A well', dialoog: 'mark_kois', kui: ETAPP('kaev') },
  { ala: 'kirjakoda', id: 'tagauks', koht: 'tagauks', p: 'yksikuks', tegu: 'kasuta', silt: 'A door', dialoog: 'tagauks', kui: ETAPP('uks') },
  { ala: 'raamatukelder', id: 'suur_raamat', koht: 'raamat', p: 'suurraamat', tegu: 'kasuta', silt: 'An open book', dialoog: 'suur_raamat', kui: ETAPP('raamat') },
  { ala: 'eikorts', id: 'jaanitule_aares', koht: 'tuli', p: 'jaanituli', tegu: 'kasuta', silt: 'The midsummer fire', dialoog: 'jaanitule_aares', kui: ETAPP('jaanituli') },
  { ala: 'eikorts', id: 'jaanituli_parast', koht: 'tuli', p: 'jaanituli', tegu: 'kasuta', kordub: 1, silt: 'The midsummer fire', kui: { on: ['peatykk12_labi'] }, tekst: 'Someone pushes a log over for you to sit on. There are more logs than people, but people keep coming.' },
  { ala: 'eikorts', id: 'kann_aken', koht: 'aken', p: 'kann', v: 1, asi: 'olle_jalg', tegu: 'kasuta', silt: 'Jugs on the windowsill', kui: KANN, tekst: 'Three empty jugs with three different mouths printed on the rim. One has a moustache.' },
  { ala: 'eikorts', id: 'kann_kast', koht: 'kast', p: 'kann', v: 2, asi: 'olle_jalg', tegu: 'kasuta', silt: 'A jug in the horse’s oats', kui: KANN, tekst: 'Two jugs hidden in the oats. The horse is looking the other way.' },
  { ala: 'eikorts', id: 'kann_kelder', koht: 'luuk', p: 'kann', v: 3, asi: 'olle_jalg', tegu: 'kasuta', silt: 'Jugs on the cellar hatch', kui: KANN, tekst: 'Three jugs, and chalked on the floor: “tasted it, not ready yet”. That is Toomas’s own handwriting.' }
);

/* ################# Jutud ################# */
d('kersti_korv', 'kersti', { kui: { yl: 'liiv', etapp: 'kersti' }, tahtsus: 100 }, [
  ['kersti', 'I sent five loaves to Nobody’s Tavern. The basket came back empty and the boy swore that no one lives there.'],
  ['mina', 'Who took the loaves, then?'],
  ['kersti', 'That is what I asked. He put them on the table and turned his back, and when he looked round, one was already sliced.'],
  ['mina', 'Did he see the knife?'],
  ['kersti', 'The knife he saw. The hand he did not.'],
  ['kersti', 'In spring an official passed through there with a big book under his arm. Nobody from there has visited us since. Go and look. The bread does not worry me, but the bottom of that basket had been licked clean.'] ]);
d('toomas_tuul', 'toomas', { kui: { yl: 'liiv', etapp: 'toomas' }, tahtsus: 100 }, [
  ['jutustaja', 'The tavern smells of cabbage soup. The innkeeper is sweeping the floor and sweeps over your feet as well.'],
  ['mina', 'Good day.'],
  ['toomas', 'The door moved. Wind.'],
  ['mina', 'I am standing in front of you.'],
  ['toomas', 'And it talks, too. A strong wind for June.'],
  ['toomas', 'Nobody has been in since spring. I still cook a full pot of soup. By evening it is gone, because soup boils away.'] ]);
d('laud_mari', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'An old woman is eating soup by the window. On the bench beside her lie somebody else’s mittens.'],
  ['polemari', 'It is quiet here. Only me and that rustling.'],
  ['mina', 'What rustling?'],
  ['polemari', 'As if someone were turning pages. But there is nobody here who could read. There is nobody here at all.'] ]);
d('laud_kaarel', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'By the stove sits a carter with his back to Mari. Their backs are almost touching.'],
  ['kaarel', 'A good seat. My back is always warm here, and I have no idea why.'],
  ['mina', 'There is a person sitting behind you.'],
  ['kaarel', 'The horse said the same. But the horse is stupid, he pulls a cart.'] ]);
d('laud_anna', 'jutustaja', { kui: { yl: 'liiv', etapp: 'lauad' }, tahtsus: 100 }, [
  ['jutustaja', 'Two plates stand on the table behind the door. One has soup in it. The other is filled exactly halfway, and nobody is sitting at it.'],
  ['eianna', 'My husband is on his way. Half of him has been here already.'],
  ['mina', 'Which half?'],
  ['eianna', 'The half that eats. The half that talks stayed at the manor, where they put up the list. Look at the gate, if you can read and if you exist.'] ]);
d('mark_kois', 'jutustaja', { kui: { yl: 'liiv', etapp: 'kaev' }, tahtsus: 100 }, [
  ['jutustaja', 'On the list Well Farm is empty. The rope is wet. The bucket has just been hauled up, and there are fingerprints of six different sizes on it.'],
  ['mina', 'Who comes here for water?'],
  ['jutustaja', 'Only your own voice answers from the well, but a few times too often.'],
  ['jutustaja', 'There are tracks in the dust. Bare feet, wooden shoes, one walking stick. They all step round one another, as though the feet knew more than the eyes.'],
  ['mina', 'There is a mistake in somebody’s book.'] ]);
d('tagauks', 'jutustaja', { kui: { yl: 'liiv', etapp: 'uks' }, tahtsus: 100 }, [
  ['jutustaja', 'The door stands in the middle of the wall with nothing but masonry behind it. You knock three times.'],
  ['toomas', 'There is nobody here!'],
  ['jutustaja', 'It is Toomas’s voice. After it comes another, and then a whole row, young and old, all through the wood. They all say the same sentence.'],
  ['mina', 'They are still here. He took them with him.'],
  ['jutustaja', 'Then it goes quiet. Last of all somebody small whispers: “Has he gone?”'],
  ['jutustaja', 'In the wall beside the door a stair leads down. From below comes the scratching of a quill.'] ]);
d('suur_raamat', 'jutustaja', { kui: { yl: 'liiv', etapp: 'raamat' }, tahtsus: 100 }, [
  ['kirjamees', 'The tavern. How many souls?'],
  ['mina', 'Four. And a horse.'],
  ['kirjamees', 'The horse goes in another book. I know his name, he introduced himself.'],
  ['jutustaja', 'You hold the candle. He writes until it is the length of a finger, and after each name he waits for the ink to dry on its own.'],
  ['kirjamees', 'One hundred and twelve dots. One hundred and twelve names. It is the first time I have had anything left over from nothing.'],
  ['jutustaja', 'At the very bottom he writes you. He does not ask how it is spelt, and you do not correct him.'] ]);
d('toomas_tais', 'toomas', { kui: { yl: 'liiv', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['toomas', 'Good day, good day! Wait, I cannot get past. Mari, take your legs out of the way!'],
  ['mina', 'You can see her.'],
  ['toomas', 'I can, and she owes me for forty soups. So does Kaarel. Three months they sat here while I praised the wind.'],
  ['toomas', 'The official knocked and I shouted through the door that there was nobody here. So did Mari. Whoever is written down has to pay. We thought we were being clever.'],
  ['mina', 'Now you will have to pay in autumn.'],
  ['toomas', 'We will. But paying is easier when you have company to curse with. Go round the back, they are lighting a fire.'] ]);
d('jaanitule_aares', 'jutustaja', { kui: { yl: 'liiv', etapp: 'jaanituli' }, tahtsus: 100, tegu: { lipp: 'peatykk12_labi' } }, [
  ['jutustaja', 'The fire can be seen three farms away, and people come from all three. Everyone has brought something that goes well with beer.'],
  ['polemari', 'Was it you sitting behind my back the whole time?'],
  ['kaarel', 'It was. You snore.'],
  ['eianna', 'Pertel, pass the mug. With the other hand as well, you have two of them again.'],
  ['jutustaja', 'The Assessor comes last of all and stops at the edge of the light. Toomas looks at him for a while and pushes a log his way.'],
  ['jutustaja', 'Someone chalks a large number on the back of the tavern door. The little boys count again all night long, and every time there are more.'] ]);

/* Kõrvallood */
d('toomas_kannud', 'toomas', { kui: { on: ['peatykk11_labi'], yl: 'liiv', etapp: ['varav', 'kaev', 'mustand', 'uks', 'revident'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kannud' } }, [
  ['toomas', 'Eight jugs of beer gone in one evening. From an empty house!'],
  ['mina', 'Perhaps somebody drank them.'],
  ['toomas', 'The wind again. Wind, if you are blowing in here anyway, find out where my jugs went. I am not leaving this counter, or somebody will steal the counter too.'] ]);
d('toomas_kannud_lopp', 'toomas', { kui: { yl: 'kannud', etapp: 'toomas' }, tahtsus: 60 }, [
  ['mina', 'Three jugs were drunk by guests. Two were hidden by the horse.'],
  ['toomas', 'And the other three?'],
  ['mina', 'Those were your own tastings.'],
  ['toomas', 'The wind knows too much.'],
  ['jutustaja', 'He puts money on the counter, turns his back and waits. When the money is gone, he nods with satisfaction.'] ]);
d('anna_pool', 'eianna', { kui: { yl: 'liiv', etapp: ['varav', 'kaev', 'mustand', 'uks', 'revident'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'pool' } }, [
  ['eianna', 'Our farm is half a holding. The official wrote my husband into the same line. Now half of Pertel comes home, eats half his soup and leaves halfway through the conversation.'],
  ['mina', 'And the other half?'],
  ['eianna', 'It writes at the manor. With both hands at once, because the work has to be done whole.'],
  ['eianna', 'Bring him home. I do not want a better husband. I want a whole one.'] ]);
d('anna_pool_lopp', 'eianna', { kui: { yl: 'pool', etapp: 'anna' }, tahtsus: 60 }, [
  ['mina', 'He put down both quills.'],
  ['eianna', 'I know. The plate is empty. The whole plate!'],
  ['jutustaja', 'At the other end of the bench the wood creaks, and somebody says the end of a sentence he broke off in spring.'],
  ['eianna', 'So he thought the cabbage was too salty. Three months I have waited to hear that.'],
  ['jutustaja', 'She gives you three shards of sky-iron. Until now half a bed stood on them so that it would not tilt.'] ]);

/* ---------- Ütlused: 12 on ka 11. peatüki järel kehtiv number (lugu5.js), read lisanduvad sinna; 13 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 13: ['On the mainland they counted the people again. I count stitches. Either way you end up one short and then find it in a sleeve.'] },
  laas: { 13: ['A pewter box, seven holes. Nice work. I would have made six, the sand lasts longer.'] },
  viiu: { 13: ['Nobody-Mari sent me some plasters. In return she wants to know whether anyone can see those as well.'] },
  holst: { 13: ['In the church register all their names are neatly in place. Nobody came to ask me. I am slightly offended.'] },
  rein: { 13: ['If that official comes here, I am not in. I will not be in tomorrow either. Goods may be passed through the door.'] },
  kylanaine: { 13: ['We have a table where the soup disappears by itself, too. But I know whose child that is.'] },
  miina: { 13: ['Miina is hiding. She shouts from under the table that there is no Miina here.'] },
  priidik: { 13: ['A hundred and twelve people came back without anyone having left. I am still working that one out.'] },
  kroot: { 13: ['I danced round the midsummer fire with someone who was not there in spring. Dances well, but only ever steps on toes.'] },
  aadu: { 13: ['A door in the middle of a wall, with masonry behind it. The hinges were good. I built it a room to go with.'] },
  els: { 13: ['Good morning! Five baskets came back from the tavern, all of them full.'] },
  madle: { 13: ['I slept on midsummer night. The others promised to stay up for me.'] },
  kersti: { 12: ['I will not mention that basket again. But it was a good basket.'], 13: ['They came from the tavern to say thank you. Four people, one horse and my basket.', 'Midsummer is the only holiday on which it is proper to be dusty.'] },
  joosep: { 13: ['The tavern boys wanted a turn on the swing. I counted them first. Nine. Then one more.'] },
  toomas: { 12: ['A strange wind. Puts money on the counter and takes the goods away. Let it blow.', 'I sweep and I sweep. Nowhere makes as many crumbs as an empty house.'], 13: ['Sit down, if you can find a seat. It is the first time in my life I have meant that.', 'I shared the soup out exactly. Far less of it boils away than I thought.'] },
  polemari: { 12: ['I will put the plaster here. It will not go to waste, nothing here goes to waste.', 'I would like someone to talk to. A pity there is nobody.'], 13: ['I owe for forty soups. I am paying in plasters.', 'I do not snore. Ask anyone you like. Just do not ask Kaarel.'] },
  kaarel: { 12: ['The storage chest is open. Take out, put in, I see nothing.', 'The horse says you have a friendly face. What he says it with, I do not know.'], 13: ['I hauled a whole cartload of empty pages away from the manor. A heavy load.', 'The horse got into the book as well. Now he waits to be called by name.'] },
  eianna: { 12: ['This seat is taken. Half of it.', 'Wash for two and half of it dries. That is how it is.'], 13: ['He talks the whole evening now. The whole of it! I never knew he had so much to say.', 'I knitted him the other mitten as well.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('kirjutaja', 'Clerk', T3,
  'A thin man with a desk on his back. He writes standing, walking and sometimes asleep.',
  'They were paid by the line. The shorter the word, the more lines in a day. The shortest word of all was “empty”.',
  'Step out of the ring before the sand goes on, and leave the others inside. If you strike him while he is writing, the order ends up beneath him.');
o('tindiplekk', 'Ink Blot', T3,
  'Hops from page to page. Afterwards nobody can tell what was written there before.',
  'Every blot was once a name on which the quill rested too long.',
  'No order ever sticks in their heads. Lure them into the ring and they break it by themselves.');
o('pitser', 'Seal', T3,
  'A big wax seal on two legs. Where it lands, the matter is settled.',
  'There is writing in the print that can only be read in a mirror: “So be it”.',
  'Its print orders you to stand still. So keep still and strike. It has to hop on, and breaks the order.');
o('revident', 'The Assessor', [0, 1, 1],
  'Went from farm to farm counting the living. The book was his only company.',
  'He heard breathing behind every door. The book had a column for the dead and a column for the living. There was none for those who breathed.',
  'An order he writes holds for him as well. When he asks whether anyone lives here, do not strike. Go up beside him and answer.');
Object.assign(C.paigad, {
  eikorts: { nimi: 'Nobody’s Tavern', tekst: 'At a crossroads. Soup is boiling in the pot, the benches are warm and the innkeeper is certain that nobody is there.' },
  tyhimois: { nimi: 'The Empty Manor', tekst: 'The doors are boarded up and papers hang from the branches. Seen through the window the rooms are dusty, but the seats of the chairs are not.' },
  kirjakoda: { nimi: 'The Writing Rooms', tekst: 'Long desks, vats of ink and heaps of sand in the corners. Here everything was copied out neatly, and that was the end of the matter.' },
  raamatukelder: { nimi: 'The Book Cellar', tekst: 'Shelves up to the ceiling and one open book on the floor. Its pages are turned with both hands and at a run.' }
});
Object.assign(C.sundmused, {
  hingeloendus: { nimi: 'The living are counted', aeg: 'Spring 1712', alates: 11, kui: { voi: [{ yl: 'liiv', etapp: ['kaev', 'mustand', 'uks', 'revident', 'raamat', 'tagasi', 'jaanituli'] }, { on: ['peatykk12_labi'] }] }, tekst: 'After the plague an official was sent from farm to farm to write down who was left and how much tax could be had from them. Far fewer of the living got into the book than there were.' },
  ukselause: { nimi: 'The sentence of forty-three doors', aeg: 'Spring 1712', alates: 12, tekst: 'Everyone said the same sentence through a closed door, each on their own account. Everyone thought that only they were that clever.' }
});
C.inimesed.kirjamees = { nimi: 'The Assessor', lood: [{ alates: 12, tekst: 'He wrote down exactly what he was told, and with a dot what he heard. The dots saved them all.' }] };
C.inimesed.toomas = { nimi: 'Empty-Toomas', lood: [{ alates: 12, tekst: 'Kept a full tavern for three months and complained to the wind that nobody came. The wind paid him honestly for everything the whole time.' }] };
C.inimesed.polemari = { nimi: 'Nobody-Mari', lood: [{ alates: 12, tekst: 'Treated people she could not see. The plasters vanished from the table, and by that she knew that somewhere somebody was getting better.' }] };
C.inimesed.kaarel = { nimi: 'Somebody Kaarel', lood: [{ alates: 12, tekst: 'For three months he kept his back warm against a stranger. Now he sits in the same seat and faces the other way.' }] };
C.inimesed.eianna = { nimi: 'No-Anna', lood: [{ alates: 11, kui: { on: ['pool_labi'] }, tekst: 'She laid the table for two even when only half of the other was left. Now she grumbles that he talks too much, and lets him talk.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
