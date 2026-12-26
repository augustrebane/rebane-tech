/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2-koodeks.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare koodeks: olendid, paigad, sündmused, inimesed ja laadimisvihjed.
   Paariline on lugu-koodeks.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Olendil on kolm jagu: rahvajutt, mis temast sai, nõks võitluseks. Iga kirje ütleb midagi, mida mujal (dialoogis, kohas, esemel) ei öelda.
   alates: 5 = pärast esimese saare lõppu, 6 = pärast 6. peatükki; kui = lisatingimus: inimese kirje avaneb, kui temaga on räägitud. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const C = L.koodeks = L.koodeks || {}, O = C.olendid = C.olendid || {}, PG = C.paigad = C.paigad || {}, SU = C.sundmused = C.sundmused || {}, IN = C.inimesed = C.inimesed || {};
const T = [1, 25, 75], T2 = [1, 12, 40], B = [0, 1, 1];
const o = (id, nimi, tapmisi, a, b, c) => { O[id] = { nimi, tekst: [a, b, c], tapmisi }; };

/* ================= Olendid ================= */
o('unetu', 'Sleepless', T,
  'In the old days people said that sleep goes from farm to farm and steps in wherever the light has been put out. On Päevasaar it last made its rounds in May 1708. At every door it put a hand over its eyes and moved on.',
  'The nameless of Loojasaar lack a name. The sleepless have a name, and a family, and a job left half done. What they lack is sleep. They do not go far: on the first evening their shadows stuck fast to the ground.',
  'Up to three: stand still. They step into your shadow and fall asleep by themselves. A fourth will grab you, and then you strike. Cover whoever falls with your shadow at once.');
o('pulmaline', 'Wedding guest', T,
  'In the wedding dance no one was to drop hands before the pipes stopped. Otherwise the luck slipped out through the gap.',
  'Each of them is someone’s relative. At home the cow is unmilked and the bread is in the oven. For three and a half years they have said after every tune that this one was the last.',
  'They join hands, draw the ring tighter and whirl you along. Knock one out of the ring: the others sit down for a moment.');
o('tuhahoidja', 'Ash keeper', T2,
  'Clothes were washed with ash and fields were fed with it, and people moved into a new house with their own pot of it. That is why it was stolen more often than money.',
  'The one set to watch the hearth was the one who neither drank nor danced. Someone was to relieve him after the first dance. Everyone promised, and everyone remembers it to this day.',
  'He does not go far from the hearth. Lure him into striking and step out of the ring: the axe sticks in the ground, and until he has it out, every blow of yours does him more damage.');
o('kuldkagu', 'Golden cuckoo', T2,
  'In spring you had to have a bite to eat before the first cuckoo called. If you heard it on an empty stomach, the cuckoo had tricked you, and the whole year went wrong.',
  'The cuckoo gives out years and does not ask whether they are wanted. While it calls, the old people here put their hands over their ears.',
  'Each call puts a golden hoop on one enemy, and your shadow cannot send that one to sleep. Kill the cuckoo first of all. If it flies to another tree, go after it.');
o('peremeheta', 'Masterless shadow', T,
  'Children were told: don’t step on another person’s shadow, it is the tenderest part of them.',
  'On the first day some people went underground to get away from the light. No one could take their shadow along. The shadows are still waiting, and they seize anyone who walks like their owner.',
  'While it slides along the ground, it cannot be struck. Turn so that your shadow falls on it, and it vanishes by itself. If it is already standing, back away from its hands and strike.');
o('pillimees', 'Piper', B,
  'The Uustalu pipes can be heard all over the island. At first people danced to them, then they worked to them. Now they say that those pipes are all that props up the day.',
  'Taavet played at weddings for thirty years and always ended the dance himself, because he could tell when feet were getting tired. Just once he promised to wait until someone else said it was time.',
  'While the pipes play, don’t stand still, or you will dance. When they breathe, it is time to strike. Get between him and the gate, and your shadow falls on him. Then stand still for two seconds: the word is heard only in silence.');

/* ================= Paigad ================= */
Object.assign(PG, {
  ylesoit: { nimi: 'Between Night and Day', tekst: 'Fish swim through this line and notice nothing. People turn the boat round once and look again.' },
  sadam: { nimi: 'Evening Harbour', tekst: 'The cliff stands between the village and the morning. In the old days the sun only shone here in the evening, hence the name. Now it does not shine here at all, and that is the village’s greatest luck.' },
  kadakavali: { nimi: 'Juniper Field', tekst: 'People used to say there was no point in counting the sheep here, because half of them were junipers. Now there is no point in counting the junipers either.' },
  uustalu: { nimi: 'Uustalu', tekst: 'Uustalu means new farm. It is a hundred and fifty years old. The name stuck, because no one on the island has built a newer one since.' },
  tuletorn: { nimi: 'Lighthouse', tekst: 'The tower was built after three ships had run onto the same rock. The rock was left where it was, so that the keeper would not begin to doubt his work.' },
  ollekelder: { nimi: 'Ale Cellar', tekst: 'Fourteen men were sent down to fetch one barrel. The wedding master went along so that they would not stay long.' }
});

/* ================= Sündmused ================= */
Object.assign(SU, {
  uustalu_pulm: { nimi: 'The Wedding at Uustalu', aeg: '12 May 1708', alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'The whole island was invited, seven girls from across the sea and a piper who was paid in advance. Spoons were borrowed from three farms. The guests promised to be home before the evening milking.' },
  idas_valgeks: { nimi: 'It Grows Light in the East', aeg: '12 May 1708, six in the evening', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'In the first week people said it was beautiful. In the second week they hung sheets over the windows. In the third week someone hung a sheet over a sheep.' },
  pulmapaat: { nimi: 'The Wedding Boat Arrives', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'The boat was sent across the sea for the Kadaka daughters, a journey of one day. It arrived three and a half years later. The ale was still there, and still foaming.' },
  koiemees_magab: { nimi: 'The Rope Man Falls Asleep', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'He was the first since May 1708. The whole harbour came to look. Everyone remembered how to sleep, but no one had noticed before how beautiful it is from the outside.' },
  pill_vait: { nimi: 'The Pipes Fall Silent', aeg: 'November 1711', alates: 6, tekst: 'Half the guests went home, shoes in hand. The rest stayed at the dancing ground, because their way home leads towards the light. On every threshold people waited for evening. Evening did not come.' }
});

/* ================= Inimesed. Charlotte ja Rein on raamatus juba olemas, siin tuleb nende loole jätk ================= */
const isik = (id, nimi, lood) => { const q = IN[id]; if (q) q.lood = q.lood.concat(lood); else IN[id] = { nimi, lood }; };
isik('charlotte', 'Lady Charlotte', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'She asked the fishermen whether there was an island where nothing is forgotten. The fishermen looked at each other. “There is,” one of them said at last, “but we don’t often recommend it.”' },
  { alates: 5, kui: { on: ['seespool_labi'] }, tekst: 'Reinhold’s spoon is now in the tavern drawer. Sometimes a fisherman is handed it. No one reads what is written on it.' }]);
isik('rein', 'Hiiu Rein', [
  { alates: 5, kui: { on: ['rein_saarel'] }, tekst: 'He says he crossed the sea for the trade. He took along three sacks of salt and one chair. He has not sold any salt. He sits on the chair himself and talks to passers-by.' },
  { alates: 6, tekst: 'His shadow stayed behind on the quay of Päevasaar and does not step aside even when asked to. Rein walks round it and says “excuse me” every time.' }]);
isik('ott', 'Ott the Smith', [
  { alates: 5, kui: { on: ['ott_tuttav'] }, tekst: 'Laas’s younger brother. His trial was held in the tavern, and they were one bench short. Ott fetched the bench himself.' }]);
isik('hilja', 'Hilja of Lepa', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Nineteen years old. As a child she talked so fast that her mother made her say everything twice. The second time a completely different story came out.' },
  { alates: 6, kui: { on: ['hilja_teab'] }, tekst: 'For three and a half years she had practised saying it, into the bottom of the chest, under the belts. At the barn door it came out more quietly than in the chest.' },
  { alates: 6, kui: { on: ['hilja_ootab'], ei: ['hilja_teab'] }, tekst: 'When someone asks whether the wedding is over, she starts counting belts. She always gets to thirty. Then she starts again.' }]);
isik('kreet', 'Kreet the Unraveller', [
  { alates: 5, kui: { on: ['kreet_tuttav'] }, tekst: 'A widow. With her right hand she unravels, eats, knocks and turns the key. If something needs two hands, she does it with her teeth or leaves it undone.' }]);
isik('ingel', 'Ingel the Healer', [
  { alates: 5, kui: { on: ['ingel_tuttav'] }, tekst: 'The chalk line on the floor does not wear away. Ingel draws it over again and again, always from the same end, and then looks whether her mother is breathing.' }]);
isik('truuta', 'Old Truuta', [
  { alates: 5, kui: { on: ['truuta_tuttav'] }, tekst: 'She told the same bedtime story to her daughter, then to her grandson and now to the ceiling. She knows the ending by heart. The only trouble is that someone has to fall asleep first.' }]);
isik('uku', 'Uku', [
  { alates: 5, kui: { on: ['uku_tuttav'] }, tekst: 'Six years old, for the fourth year running. He tells the truth and is corrected. For the harder things, two people correct him at once.' },
  { alates: 6, tekst: 'One word of his has been corrected more than any other. That word is “door”. No one has come to tell him they are sorry. He does not know he could expect it.' }]);
isik('koiemees', 'Rope Man', [
  { alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Three years ago he cast off the last ship and stayed to take the rope of the next one. From the end of the quay you can see everything. At the trial no one asked him anything.' }]);
isik('koolmeister', 'Schoolmaster', [
  { alates: 5, kui: { on: ['tund_labi'] }, tekst: 'When the last child had gone, he sat down on the fifteenth stone himself and looked at the blackboard. Then he raised his hand. No one gave him leave to speak.' }]);
isik('tanel', 'Tanel of Uustalu', [
  { alates: 5, kui: { on: ['rehi_lahti'] }, tekst: 'He learned to dance in the granary, with a broom. That is why he is so good at keeping an empty place.' }]);
isik('taavet', 'Taavet the Piper', [
  { alates: 6, kui: { on: ['myndi_merre'] }, tekst: 'He walked out of the barn with the pipes under his arm and asked the first person he met what that rushing sound was. “The sea,” he was told. It had been there under the pipes all along.' },
  { alates: 6, kui: { on: ['myndi_endale'] }, tekst: 'He sits on the threshold of the barn and does not know where to put his hands. Somewhere far away someone is playing the same tune. Now and then Taavet corrects a mistake with his fingers in the air.' }]);

/* ================= Laadimisvihjed: näha ainult siis, kui sõit läheb teisele saarele ================= */
(L.laadimisvihjed2 = L.laadimisvihjed2 || []).push(
  'Here the light always comes from the upper right. Stand on the light side of the fallen, and your shadow falls on them.',
  'Whoever falls in the light rises again after three seconds. Cover them with your shadow. No one rises a second time.',
  'Only a newcomer has a blue shadow here. The brown shadows belong to the others, and those do not move.',
  'Up to three sleepless: stand still and they fall asleep in your shadow by themselves. A fourth will grab you.',
  'In the shade of the cliff, the tower and the barn you have no shadow of your own. Lure the enemy out into the light.',
  'Whoever falls asleep in your shadow gives you a little life and power.',
  'A golden hoop keeps its wearer awake. The cuckoo puts the hoops on, so the cuckoo first.',
  'Wedding guests come in a ring. Knock one out and the others sit down for a moment.',
  'After a blow, the ash keeper’s axe sticks in the ground. Then it is your turn.',
  'A shadow that slides along the ground does not fear weapons. It fears your shadow.',
  'Underground it is night. Whoever falls there stays down even without your shadow.',
  'A friend’s shadow counts as much as yours.',
  'The Piper won’t finish before the bride does. Talk to Hilja before you go to the barn.',
  'A gilded item is finished at once and stays that way. Iron grows with you.',
  'Waystones know each other even across the sea.',
  'Here it is Kreet’s thread that brings you home. She does the pulling, not you.',
  'No one says hello or shakes hands across a threshold. First you step inside.',
  'At a wedding, don’t sit where there is a hat.',
  'When the cuckoo calls, don’t count. If you already have, don’t say how far you got.',
  'Iron remembers what is past. Gold lets nothing pass.');
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
