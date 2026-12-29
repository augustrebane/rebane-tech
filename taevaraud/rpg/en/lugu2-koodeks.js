/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2-koodeks.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare koodeks: olendid, paigad, sündmused, inimesed ja laadimisvihjed.
   Paariline on lugu-koodeks.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Olendil on kolm jagu: rahvajutt, mis temast sai, nõks võitluseks. Iga kirje ütleb midagi, mida mujal (dialoogis, kohas, esemel) ei öelda.
   alates: 5 = pärast esimese saare lõppu, 6 = pärast 6. peatükki, 7 = pärast 7. peatükki, 8 = pärast 8. peatükki; kui = lisatingimus: inimese kirje avaneb, kui temaga on räägitud. */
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

/* 7. peatükk */
o('linnuparv', 'Bird flock', T,
  'Birds of passage were not to be counted. It was said that some soul always flies along with the flock, and then the number would have come out wrong.',
  'The flock reached the island on 12 May 1708 and stayed up there to wait for dark. A bird comes down to roost only once the sun has gone. Their wings are tired, but rules are rules.',
  'They come down on whoever stands still. Keep moving and strike wide: a single blow hits only one bird. If they are already clinging to you, run a few steps and they take wing again.');
o('kirstuvalvaja', 'Coffin watcher', T2,
  'The dead were not left alone at night. People ate, sang and told stories beside them, so that evil would not come near and the dead would not be bored.',
  'You watch by night and bury by day. Here the night was left out. The watchers do not know whether their work is over or has not begun yet, and they are too embarrassed to ask.',
  'The coffin lid is his shield and he turns slowly: go round the side. When he slams the lid down, it sticks for a moment, so strike then. Do not step close to his coffin. That angers all the watchers at once.');
o('kasukakoi', 'Fur moth', T,
  'A moth does not touch clothes that are worn. That is why fur coats and old men were given an airing at least once a year.',
  'Under the ground there is night and warm wool, and a moth asks no more of life. The coats ran out in the second year. Now it sits beside the sleepers and waits for one of them to dream of something warm.',
  'It flies to wherever it is brightest. Light a cave lantern and step aside: then it circles there and takes no notice of you. Do not stand in the dust from its wings. It makes you drowsy.');
o('uneskondija', 'Sleepwalker', T2,
  'A sleepwalker was not to be called by name. The soul was elsewhere just then, and in its fright it might have taken the wrong way home.',
  'They fell asleep in Night Cave, but their work was left unfinished. One is looking for a scythe. Another is milking. A third keeps going in at the door, the door being one particular stone.',
  'He does not see, he hears. Do not strike and do not run. Stand quietly beside him, and after three seconds he lies down by himself. The loot is the same.');
o('kandja', 'The Coffin Bearer', B,
  'In the harbour they say that whoever meets a coffin bearer must take hold of the other end. That is why no one goes to meet him.',
  'Aadam is seventy-one and quarried limestone all his life. He knows exactly how much one back can carry. The coffin is a little heavier than that. That is why there are three steps and not four.',
  'The coffin covers his back, so strike from the front when he rests after the third step. Get between him and the light: in your shadow he sets the coffin down. Then stand still for two seconds. The other end is taken by the one who knows what Villu asked for.');

/* 8. peatükk */
o('kullatu', 'Gilded One', T,
  'In the old days a rich man’s body was covered in gold so that it would not change. The family came to look and said yes, that is his face. They did not stay long.',
  'This gold did not come off a brush. It simply settled on whoever walked towards the light for too long. Underneath there is a woollen coat, bread in the pocket and a foot still taking a step.',
  'In the light a blow rings off the gold as off a bell. Stand on the side of the light: in your shadow the gold cracks, and then you strike. Every third blow falls forwards; step aside.');
o('laternakratt', 'Lantern kratt', T2,
  'A kratt did whatever it was told and then at once asked for more work. A clever master thought up the next job before handing out the last.',
  'Its job was to light the way. Whose way, no one said. Now it lights everyone’s way, even when that way leads away from it.',
  'In its beam you have no shadow, and whoever falls there gets up again. Step out of the beam or take it on first. It won’t let you come close, but it can’t see round corners.');
o('koit', 'Koit', B,
  'Children were told that two sweethearts tend the fire of the sky. One lights it in the morning, the other puts it out in the evening. They meet for a moment in summer, when the nights are shortest.',
  'He opened the door so that the light would reach further. Then he went through the village, knocked at every door and asked if it was a bother. He believed the answer.',
  'The third knock strikes, so step out of the door-shaped light. When the lantern hangs on a peg, stand between the peg and him. When his eyes fall shut, stand between him and the door and don’t move. No need to run. He has done all the running already.');

/* ================= Paigad ================= */
Object.assign(PG, {
  ylesoit: { nimi: 'Between Night and Day', tekst: 'Fish swim through this line and notice nothing. People turn the boat round once and look again.' },
  sadam: { nimi: 'Evening Harbour', tekst: 'The cliff stands between the village and the morning. In the old days the sun only shone here in the evening, hence the name. Now it does not shine here at all, and that is the village’s greatest luck.' },
  kadakavali: { nimi: 'Juniper Field', tekst: 'People used to say there was no point in counting the sheep here, because half of them were junipers. Now there is no point in counting the junipers either.' },
  uustalu: { nimi: 'Uustalu', tekst: 'Uustalu means new farm. It is a hundred and fifty years old. The name stuck, because no one on the island has built a newer one since.' },
  tuletorn: { nimi: 'Lighthouse', tekst: 'The tower was built after three ships had run onto the same rock. The rock was left where it was, so that the keeper would not begin to doubt his work.' },
  ollekelder: { nimi: 'Ale Cellar', tekst: 'Fourteen men were sent down to fetch one barrel. The wedding master went along so that they would not stay long.' },
  linnupank: { nimi: 'Bird Cliff', tekst: 'The cliff has an echo, but it answers only birds. People it leaves waiting. The fishermen call out all the same, out of politeness.' },
  ookoobas: { nimi: 'Night Cave', tekst: 'Turnips used to be kept here in winter. They were carried out to make room for people. Now the turnips stand in the daylight and do not complain.' },
  valvemagi: { nimi: 'Wake Hill', tekst: 'The dead were brought here because this is the best place to see where the sun goes. Now it is the best place to see that it doesn’t.' },
  lubadus: { nimi: 'The Promise', tekst: 'The captain promised his wife that this was the last voyage. She asked him to put the promise in writing. He wrote it on the stern, in big letters.' },
  seisjad: { nimi: 'The Standers’ Road', tekst: 'No one built this road. People simply walked towards the light so many times that the grass learned it. Tracks leading back have only now begun to appear.' },
  laternakoda: { nimi: 'Lantern Foundry', tekst: 'Rings, spoons and bells were gathered here. The owners were given a receipt. The receipt said that everyone would get a day instead.' },
  lavi: { nimi: 'The Threshold', tekst: 'The island ends in a farmhouse. Fishermen always knew that house. Its window had the first light of the morning, and by that light they weighed anchor.' }
});

/* ================= Sündmused ================= */
Object.assign(SU, {
  uustalu_pulm: { nimi: 'The Wedding at Uustalu', aeg: '12 May 1708', alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'The whole island was invited, seven girls from across the sea and a piper who was paid in advance. Spoons were borrowed from three farms. The guests promised to be home before the evening milking.' },
  idas_valgeks: { nimi: 'It Grows Light in the East', aeg: '12 May 1708, six in the evening', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'In the first week people said it was beautiful. In the second week they hung sheets over the windows. In the third week someone hung a sheet over a sheep.' },
  pulmapaat: { nimi: 'The Wedding Boat Arrives', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'The boat was sent across the sea for the Kadaka daughters, a journey of one day. It arrived three and a half years later. The ale was still there, and still foaming.' },
  koiemees_magab: { nimi: 'The Rope Man Falls Asleep', aeg: 'November 1711', alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'He was the first since May 1708. The whole harbour came to look. Everyone remembered how to sleep, but no one had noticed before how beautiful it is from the outside.' },
  pill_vait: { nimi: 'The Pipes Fall Silent', aeg: 'November 1711', alates: 6, tekst: 'Half the guests went home, shoes in hand. The rest stayed at the dancing ground, because their way home leads towards the light. On every threshold people waited for evening. Evening did not come.' },
  /* 7. peatükk */
  kohus: { nimi: 'The Court in the Tavern', aeg: '12 May 1708, in the afternoon', alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'The oldest man who had his spectacles with him sat down as judge. Ott answered before the question was finished. The rope man waited outside the door to be asked as well. Then a ship came in, and he had to go to the quay.' },
  koputus: { nimi: 'Three Knocks', aeg: '12 May 1708, in the evening', alates: 7, tekst: 'There was a knock at every house at the same moment. The dogs did not bark. Afterwards everyone looked round their porch and said it must have been the door banging in the wind. There was no wind.' },
  koobas: { nimi: 'The Children Are Taken Underground', aeg: 'May 1708', alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'When night failed to come for the third time, the children were taken into the cave. The parents promised to stay only until the child was asleep. The children fell asleep at once. A little later, so did the parents.' },
  matus: { nimi: 'Villu Is Buried', aeg: 'November 1711', alates: 7, tekst: 'The island’s first burial since May 1708. No bell was rung, because the church bell is aboard the ship and the ship is waiting for wind. One verse was sung. There was no room for more in a single shadow.' },
  /* 8. peatükk */
  seisjad: { nimi: 'Seven go to close the door', aeg: 'May to June 1708', alates: 7, tekst: 'They went one at a time, each to look for the one before. At home they always said it would only take a little while. No one was sent an eighth time. He went by himself.' },
  latern: { nimi: 'A lantern is sent across the sea', aeg: 'May 1708', alates: 7, kui: { on: ['peatykk7_labi'] }, tekst: 'They cast for a whole week at the foundry, though there were no weeks any more. It was finished in the morning. All mornings were the same by then.' },
  tuhk_maetakse: { nimi: 'The fire is banked under ash', aeg: 'November 1711', alates: 8, kui: { ei: ['lopp2_jata'] }, tekst: 'No one remembered what to do with the first evening. They ate supper twice, put out the light and lit it again so as to put it out once more. Then they fell asleep.' }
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
  { alates: 5, kui: { on: ['ott_tuttav'] }, tekst: 'Laas’s younger brother. His trial was held in the tavern, and they were one bench short. Ott fetched the bench himself.' },
  { alates: 7, tekst: 'For three and a half years he took on no work that needed more than a day to finish. Now he wants to learn to make a clock. That takes a year. He asked twice whether he was allowed to.' }]);
isik('hilja', 'Hilja of Lepa', [
  { alates: 5, kui: { on: ['charlotte_tuttav'] }, tekst: 'Nineteen years old. As a child she talked so fast that her mother made her say everything twice. The second time a completely different story came out.' },
  { alates: 6, kui: { on: ['hilja_teab'] }, tekst: 'For three and a half years she had practised saying it, into the bottom of the chest, under the belts. At the barn door it came out more quietly than in the chest.' },
  { alates: 6, kui: { on: ['hilja_ootab'], ei: ['hilja_teab'] }, tekst: 'When someone asks whether the wedding is over, she starts counting belts. She always gets to thirty. Then she starts again.' }]);
isik('kreet', 'Kreet the Unraveller', [
  { alates: 5, kui: { on: ['kreet_tuttav'] }, tekst: 'A widow. With her right hand she unravels, eats, knocks and turns the key. If something needs two hands, she does it with her teeth or leaves it undone.' },
  { alates: 7, tekst: 'The left hand is open and learning everything over again. It can manage a door by now, but still drops the spoon. Doing up a button took a whole day, but the days are long here.' }]);
isik('ingel', 'Ingel the Healer', [
  { alates: 5, kui: { on: ['ingel_tuttav'] }, tekst: 'The chalk line on the floor does not wear away. Ingel draws it over again and again, always from the same end, and then looks whether her mother is breathing.' },
  { alates: 7, tekst: 'At the funeral table he ate sitting down for the first time in three years. Twice he went home in between to listen whether his mother was breathing. The soup was still warm.' }]);
isik('truuta', 'Old Truuta', [
  { alates: 5, kui: { on: ['truuta_tuttav'] }, tekst: 'She told the same bedtime story to her daughter, then to her grandson and now to the ceiling. She knows the ending by heart. The only trouble is that someone has to fall asleep first.' }]);
isik('uku', 'Uku', [
  { alates: 5, kui: { on: ['uku_tuttav'] }, tekst: 'Six years old, for the fourth year running. He tells the truth and is corrected. For the harder things, two people correct him at once.' },
  { alates: 6, tekst: 'One word of his has been corrected more than any other. That word is “door”. No one has come to tell him they are sorry. He does not know he could expect it.' },
  { alates: 7, tekst: 'He answered the one who knocked through the keyhole. It was so bright outside the door that he saw only knees. They were tired knees, says Uku, like his father’s after haymaking.' }]);
isik('koiemees', 'Rope Man', [
  { alates: 5, kui: { on: ['kai_tuttav'] }, tekst: 'Three years ago he cast off the last ship and stayed to take the rope of the next one. From the end of the quay you can see everything. At the trial no one asked him anything.' },
  { alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'He walked to Night Cave by himself, eyes shut, the rope trailing behind him. People stepped off the path and lifted the rope over the stones. At the mouth of the cave he took off his shoes. He did that in his sleep too.' }]);
isik('koolmeister', 'Schoolmaster', [
  { alates: 5, kui: { on: ['tund_labi'] }, tekst: 'When the last child had gone, he sat down on the fifteenth stone himself and looked at the blackboard. Then he raised his hand. No one gave him leave to speak.' }]);
isik('tanel', 'Tanel of Uustalu', [
  { alates: 5, kui: { on: ['rehi_lahti'] }, tekst: 'He learned to dance in the granary, with a broom. That is why he is so good at keeping an empty place.' }]);
isik('taavet', 'Taavet the Piper', [
  { alates: 6, kui: { on: ['myndi_merre'] }, tekst: 'He walked out of the barn with the pipes under his arm and asked the first person he met what that rushing sound was. “The sea,” he was told. It had been there under the pipes all along.' },
  { alates: 6, kui: { on: ['myndi_endale'] }, tekst: 'He sits on the threshold of the barn and does not know where to put his hands. Somewhere far away someone is playing the same tune. Now and then Taavet corrects a mistake with his fingers in the air.' }]);
isik('aadam', 'Old Aadam', [
  { alates: 6, kui: { on: ['villu_sonad'] }, tekst: 'The master of Panga. When people asked how his son was doing, he always answered: “Laughing.” He said no more than that. Everyone understood it was praise.' },
  { alates: 7, tekst: 'His back is free, but he still walks bent over and rests after every three steps. The stone for the fourth step has been chosen. He goes and lays a hand on it and says: in spring.' }]);
isik('ebba', 'Ebba the Shoe Keeper', [
  { alates: 6, kui: { on: ['uni_labi'] }, tekst: 'She knew the whole island by its shoes. Those who left the laces tied had promised to be back soon. Those who wiped their shoes clean first knew. Now the shoes are watched by whoever happens to be passing. All of them are still there.' }]);
isik('jupp', 'Jupp', [
  { alates: 6, kui: { on: ['kott_labi'] }, tekst: 'He practised sitting three times. The first time the pot fell over, the second time the wheel rolled away. The third time he stayed sitting and asked Ingel whether this was rest now or whether it was work too.' }]);
/* 8. peatükk */
isik('jaagup', 'Jaagup', [
  { alates: 7, kui: { on: ['seisja7_koju'] }, tekst: 'He finished carving the willow pipe on the way. At home he noticed that the boy was still the same height. He could not explain to anyone why that made him so glad.' }]);
isik('truuta', 'Old Truuta', [
  { alates: 7, kui: { on: ['joon_labi'] }, tekst: 'She gave the lantern away the day the chalk line disappeared. Under the bed there is an empty space now. She says it lets in a lovely cool draught.' }]);
isik('rein', 'Hiiu Rein', [
  { alates: 7, kui: { on: ['varjukaup_labi'] }, tekst: 'There are two partners now. The shadow keeps the books, because it does not say the sums out loud. Rein checks the figures and finds every time that they are right.' }]);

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
  'Iron remembers what is past. Gold lets nothing pass.',
  /* 7. peatükk */
  'The bird flock comes down on whoever stands still. Keep moving and strike wide.',
  'The coffin watcher’s lid is a shield. Go round the side and lure him away from his coffin.',
  'The fur moth flies to wherever it is brightest. Light a lantern and step aside.',
  'A sleepwalker does not see, he hears. Stand quietly beside him.',
  'There is no point in striking the Coffin Bearer from behind. That is where the coffin is.',
  'Ott comes to Wake Hill only if Kreet sends him. Tell Kreet everything the rope man said in his sleep.',
  'By a coffin there is no laughing and no fighting. The first is easier to keep to.',
  'Shoes are left with the toes pointing outwards. That way you can see who meant to come back.',
  /* 8. peatükk */
  'Strike a Gilded One only when your shadow is on it. Otherwise it just clangs.',
  'In a lantern kratt’s beam you have no shadow. Step out or break the lantern.',
  'A lantern kratt won’t let you come close. Strike from afar or drive it into a corner.',
  'No one runs far against the light. Walk calmly and keep your shadow in front of you.',
  'The third knock strikes. The first two give you time to step aside.',
  'When the lantern is hung on a peg, change sides. The shadow falls elsewhere then.',
  'You don’t run beside someone whose eyes are falling shut.',
  'Ash does not put out a fire. Ash keeps it until morning.');
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
