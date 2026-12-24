/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu-koodeks.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: Mäletusraamat. Kaks osa: 1) kirjad maailmas ja loo asjade kohad (R.lugu.kirjad, R.lugu.paigutus), 2) koodeks (R.lugu.koodeks).

   1. KIRJAD. Kiri: { nimi, tekst (read on eraldatud \n-iga), nimeOsa: { boss, osa: 'Lii··' }, puudub: 1 = selles kirjas on üks sõna puudu }.
   Paigutus: { ala, koht, id, p (asi failist asjad.js), tegu: 'loe'|'kasuta', silt, kiri | dialoog, asi (loeb sihi 'leia' jaoks), kui (sama kuju mis dialoogil), kordub: 1 }.
   'kasuta' avab dialoogi (failist lugu-dialoogid.js) ja täidab selle teo. Rea { ala, npc, koht, kui } järgi seisab tegelane siin.
   Kohtade nimed on failis maailm.js (M.kohad). Kirjas, kus on puudu üks tavaline sõna, ei tohi seda sõna kunagi kirjutada (vt MAAILM.md).

   2. KOODEKS. olendid: 26 koletist ja 6 bossi; tekst on kolmes jaos (rahvajutt, mis temast sai, nõks võitluseks), jagu i avaneb, kui tapetuid on vähemalt tapmisi[i]
   (0 = kohe, kui temast on kuuldud). Nõksud vastavad failidele koletised.js ja koletised-bossid.js.
   paigad: avaneb, kui seal on käidud. sundmused ja inimesed: alates = mitmes peatükk peab olema lõpetatud (0 = kohe); kui = lisatingimus nagu dialoogil. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};

/* ############################## 1. KIRJAD ############################## */
const K = L.kirjad = {}, P = L.paigutus = [];
/* kiri(id, pealkiri, { ala, koht, p, silt, asi, kui }, [read], { nimeOsa: [boss, osa], puudub }) */
const kiri = (id, nimi, o, read, lisa) => {
  const k = K[id] = { nimi, tekst: read.join('\n') };
  if (lisa && lisa.nimeOsa) k.nimeOsa = { boss: lisa.nimeOsa[0], osa: lisa.nimeOsa[1] };
  if (lisa && lisa.puudub) k.puudub = 1;
  const p = { ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }; if (o.asi) p.asi = o.asi; if (o.kui) p.kui = o.kui; P.push(p);
};
const asi = (id, o) => P.push(Object.assign({ id, tegu: 'kasuta' }, o));

/* ================= Koidu küla ================= */
kiri('joonis_1', 'Charcoal drawing: a line', { ala: 'kyla', koht: 'kaev', p: 'pink', silt: 'Charcoal drawing', kui: { on: ['ell_tuttav'] } }, [
  'A smooth piece of limestone. At the bottom is a wavy line: the sea. Above it is another line, straight and thick.',
  'Rowan berry has been rubbed over the charcoal, so the line is red. There is nothing else in the picture.',
  'Miina looks at you until you nod.']);
kiri('malestussein', 'The gloves on Ell’s wall', { ala: 'kyla', koht: 'sein', p: 'korv', silt: 'Ell’s gloves' }, [
  'Five rows of gloves, each with its own pattern. At the wrist there is one stitch for every letter: ANN is three stitches, MIHKEL six. Of some gloves only a heap of yarn and a nail are left.',
  'At the edge hangs a glove without a label. Black ground, a grey wave, a red stripe above the wave. At the wrist there are three stitches.',
  '“I finished this one in a single evening,” says Ell. “My fingers knew. My mouth does not.”'], { puudub: 1 });
kiri('reinu_silt', 'Rein’s price board', { ala: 'kyla', koht: 'pood', p: 'silt', silt: 'Price board' }, [
  'HIIU REIN. SALT, IRON, CLOTH, A LITTLE SILK.',
  'ALL GOODS ARE HONEST. IF NOT HONEST, THEN CHEAPER.',
  'NO CREDIT. ASK TOMORROW.',
  'Tomorrow the same board will be hanging here.']);
kiri('kiigepost', 'Notches on the swing post', { ala: 'kyla', koht: 'kiik', p: 'silt', silt: 'Swing post' }, [
  'Cut into the post is who danced for how long.',
  'KAAREL OF MÄNNI: HALF A NIGHT, THEN WENT TO EAT.',
  'HANS OF TAMMIKU: ONE NIGHT AND A WEDDING.',
  'ELTS OF KADAKA: THREE NIGHTS.',
  'Under the last line someone else has cut: THE FIDDLE PLAYED ONLY ON THE FIRST.']);
kiri('paadi_parras', 'Notches on an oar', { ala: 'kyla', koht: 'sild', p: 'puunott', silt: 'Old oar', kui: { ei: ['lopp_sulge', 'lopp_ytle'] } }, [
  'The oar is so old that its handle has worn as thin as a wrist. There are notches along the whole shaft, two hundred and fourteen of them.',
  'The very first ones are almost smooth. The last one is fresh. It is yours.']);

/* ================= Hülgerand ja laev ================= */
kiri('ilmatahvel', 'The fishermen’s weather board', { ala: 'rand', koht: 'onn', p: 'silt', silt: 'Weather board' }, [
  'Two suns are painted on the boards: one is rising, the other is going down.',
  'RED KOIT: LEAVE THE BOAT ASHORE.',
  'RED … : NETS IN THE SEA, TOMORROW WILL BE FINE.',
  'In the second line the wood has rotted through, just as far as one word. The rest of the board is sound.'], { puudub: 1 });
kiri('priidu_tynn', 'Barrel lid', { ala: 'rand', koht: 'vrakk', p: 'tynn', silt: 'Priit’s barrel' }, [
  'Scratched with a knife on the inside of the lid:',
  'REIN. THE WATER IS COMING QUIETLY. I HAVE SOME AIR HERE AND A FULL BARREL OF SPIRITS, SO I CAN’T COMPLAIN.',
  'YOU’LL FORGET THE ENDING ANYWAY. I’M WRITING IT DOWN.',
  'ST PETER SAYS: YOUR TIME HAS NOT COME YET. THE HIIUMAA MAN SAYS: I KNOW. I CAME TO SAVE A SEAT. REIN IS COMING LATER.',
  'COME LATER, REIN.',
  'A ring is tied to the lid with wire.']);
kiri('kaubaarve', 'Bill of goods', { ala: 'rand', koht: 'laid', p: 'kotid', silt: 'Hidden goods' }, [
  'SALT 12 BUSHELS. TOBACCO 3 BUNDLES. SILK 1 PIECE, SLIGHTLY WET.',
  'HALF FOR PRIIT. HALF FOR REIN.',
  'SIIM THE GATE GUARD GOT TOBACCO. OWES 3 THALERS.',
  'CANDLES FOR THE PASTOR. PAID WITH A SERMON. THE SERMON WAS LONG, NOW WE OWE HIM.']);
kiri('mere_vaiad', 'Three mooring posts', { ala: 'rand', koht: 'paadid', p: 'puunott', silt: 'Mooring posts' }, [
  'On every post is the anchor of Mere farm and a wooden label.',
  'FIRST BOAT: LENT TO TAMMIKU.',
  'SECOND BOAT: LEAKS. MEND BY SUNDAY.',
  'THIRD BOAT:',
  'The third label is in three different hands. TOOMAS. ADO. FATHER.']);
kiri('logiraamat', 'Logbook of the ship Hope', { ala: 'laev', koht: 'kapten', p: 'kast', silt: 'Logbook' }, [
  '24 June 1710. Loojasaar. Fires are burning on the shore, the people are singing. There are six sick on deck. The captain told us to say it is seasickness.',
  '26 June. Doctor Weiss died in the night. The cook has taken his mask.',
  '2 July. Sixty people want to leave the island. They pay in silver. We took them all aboard.',
  '9 July. Course south. A shore.',
  '12 July. Course south. The same shore.',
  'Date unknown. The passengers no longer answer when called by name. Course south.']);

/* ================= Tühjad talud ja kelder ================= */
kiri('joonis_2', 'Charcoal drawing: people on the shore', { ala: 'talud', koht: 'kuut', p: 'koerakuut', silt: 'Charcoal drawing' }, [
  'A piece of board, nailed to the kennel. There are seventeen nails. Jupp is thorough.',
  'The same sea, the same red line. People are standing on the shore, and they are all looking at the line.',
  'All their mouths are open in the same way. They are all saying one and the same word.'], { puudub: 1 });
kiri('nurme_uks', 'Lines scratched on a door', { ala: 'talud', koht: 'teerist', p: 'silt', silt: 'Door of Nurme farm' }, [
  'Scratched with a nail, each line lower than the one before:',
  'FATHER WENT TO THE VILLAGE TO FETCH WATER. MONDAY.',
  'MOTHER. WEDNESDAY.',
  'MIHKEL. WEDNESDAY.',
  'TRIIN. THURSDAY.',
  'IF YOU READ THIS, CALL US BY NAME. I CAN’T STAND UP ANY MORE.',
  'The writer did not write their own name.']);
kiri('piirikivi', 'Boundary stone', { ala: 'talud', koht: 'kaev', p: 'kivi' }, [
  'On the Karja side: NO HUNDI WOLF GETS PAST HERE.',
  'On the Hundi side: THE COW CAME HOME BY HERSELF.',
  'Lower down, each in its own corner:',
  'YOU’RE LYING.',
  'YOU’RE THE LIAR.']);
kiri('karja_laut', 'Notches on a cowshed log', { ala: 'talud', koht: 'tee', p: 'kast', silt: 'Cowshed of Karja farm' }, [
  'The manger is empty. On the log are the farmer’s notches, one for every evening when Punik the cow gave no milk. Ninety-one notches. Two of them are deeper: on those days the cow was gone too.',
  'On the same log, at the height of a child’s shoulder, is another row. One small circle for each notch, with a dot inside. Under the two deep notches there is a creature with four legs beside the circle.',
  'Someone kept the same count from the other side. Under the last circle are M, A and I.']);
kiri('toome_kiri', 'Letter from the son of Toome', { ala: 'talud', koht: 'lagendik', p: 'kirst', silt: 'Chest of Luige farm' }, [
  'Mall. I am well. The city is big and it stinks.',
  'In the evenings I go up on the rampart and look towards the sea. When the … comes, I know that you are looking at the same thing.',
  'Tell the old man of Kivi that I still have the travel money. I will bring it back myself.',
  'I know that you can’t read. Sing, then. Peep.',
  'Where one word should be, the paper is clean, as if nothing had ever been written there. The letter is worn through from folding.'], { puudub: 1 });
kiri('leenu_teade', 'Notice to Tammiku farm', { ala: 'talud', koht: 'tee', p: 'kast', silt: 'Box of Tammiku farm' }, [
  'In the autumn of 1700 two men were taken from Loojasaar on one cart, Hans and Peep. One of them is dead, the other is alive. The name of the dead man:',
  'The ink has run.',
  'On the back of the paper one and the same word has been pricked with a needle, again and again: WHICH. WHICH. WHICH.']);
kiri('tammiku_kiri', 'Mart’s letter to his mother', { ala: 'talud', koht: 'koorem', p: 'kast', silt: 'A soldier’s letter' }, [
  'Mother. I am alive. Here they call us by number, mine is eighteen.',
  'Jaak was seventeen. Now someone else is seventeen.',
  'At night I quietly name our whole family, so that no one is forgotten. When I come to myself I sometimes get stuck.',
  'When I come home and stop outside the door, call me by name. Then I will come in.']);
kiri('saare_kiri', 'The twins’ letter', { ala: 'talud', koht: 'tee', p: 'kirst', silt: 'Chest of Saare farm' }, [
  'Brother Jaan. I sign with your name, because I have no other here.',
  'In the ranks they call: Jaan! At first I was slow to answer. Now I am not.',
  'You were the one who drew the lot, but Leena was waiting for you. No one was waiting for me except the soup. It is right this way, don’t argue.',
  'One thing troubles me. If I die here, they will bury Jaan. If you die there, they will bury Jüri. Then no one will be able to find us afterwards.',
  'Leave the wall in the yard standing. We always came to eat in the same kitchen anyway.']);
kiri('hirmutise_tasku', 'Paper in the scarecrow’s pocket', { ala: 'talud', koht: 'hirmutis', p: 'hernehirmutis', silt: 'The scarecrow’s pocket' }, [
  'Look after my field. I am only going for the doctor.',
  'If anyone asks, you are me. You already have the coat on.',
  'Don’t believe the crows.']);
kiri('nalja_rehi', 'Numbers on the barn wall', { ala: 'talud', koht: 'rehi', p: 'kast', silt: 'Numbers in charcoal' }, [
  '1694: RYE 40 BUSHELS.',
  '1695: RYE 11 BUSHELS. RAIN.',
  '1696: RYE 2 BUSHELS. WE THRESHED THE STRAW TOO.',
  '1697: WE LIVE.',
  '1698: TWO OF US LIVE.']);
kiri('kivi_aed', 'The last stone of the wall', { ala: 'talud', koht: 'vagu', p: 'kivi', silt: 'White stone' }, [
  'At the end of every year the old man of Kivi set one white stone in the wall. There are fifty white stones.',
  'On the last one it says: FINISHED.',
  'The wall starts at the door and ends at the same door. There is no gate.']);
kiri('mardilaul', 'The mummer’s mask of Märt of Nurme', { ala: 'talud', koht: 'korsten', p: 'korv', silt: 'Mummer’s mask' }, [
  'A birch-bark face, a beard of tow. Märt of Nurme was the father of the mummers, but the words would not stay in his head. So they are scratched inside the mask:',
  'LET US IN, ST MARTIN’S MUMMERS,',
  'MUMMERS’ FINGERTIPS ARE FREEZING.',
  'He needed no more than that. After that everyone sang.']);
kiri('nurme_villem', 'Bones by the road', { ala: 'talud', koht: 'tee', p: 'luud' }, [
  'A man has fallen with his face towards the village. In his hand is a bucket, and he has not let go of the handle. Burned into the bottom of the bucket: VILLEM OF NURME.',
  'He had not left. He was already on his way back.']);
kiri('keldri_sein', 'Writing on the cellar wall', { ala: 'kelder', koht: 'asemed', p: 'kast', silt: 'Lines in charcoal' }, [
  'NIGHT 1. THERE ARE FIVE OF US. GRANDFATHER STAYED ABOVE BECAUSE HE WAS COUGHING.',
  'NIGHT 2. GRANDFATHER KNOCKS ON THE HATCH. ASKS IF WE ARE WARM.',
  'NIGHT 3. KNOCKS.',
  'NIGHT 4. DOES NOT KNOCK.',
  'NIGHT 5. I AM COUGHING.']);

/* ================= Katkumägi ================= */
kiri('nukk', 'A doll on a small grave', { ala: 'katkumagi', koht: 'nukk', p: 'nukk', silt: 'Small grave' }, [
  'A rag doll with two buttons for eyes. One is a uniform button.',
  'There is no cross on the grave. The soil has been freshly smoothed, though no one has been here.',
  'The owner’s name is sewn on the edge of the doll’s apron in red yarn. The beginning has unravelled. The last two letters are left: S and U.'], { nimeOsa: ['labidamees', '···su'] });
kiri('surnukaru', 'Lines in chalk', { ala: 'katkumagi', koht: 'karu', p: 'surnukaru', silt: 'Corpse cart' }, [
  'On the side of the cart are four lines, each in a different hand:',
  'COACHMAN SICK. THE HORSE KNOWS THE WAY.',
  'HORSE DEAD. FOUR OF US PULLED.',
  'TWO OF US PULLED.',
  'I PULL IT MYSELF. PEETER.']);
kiri('andrese_haud', 'Andres’s grave', { ala: 'katkumagi', koht: 'esimesed', p: 'haud' }, [
  'On the cross it says: ANDRES. VIIU’S HUSBAND. BURIED 3 MARCH 1711.',
  'The grass around the grave has been weeded. From the cross a path leads straight towards the village, trodden as deep as if it had been walked for twenty years.',
  'The footprints are one man’s. There and back.']);
kiri('kaarli_haud', 'Bees on a grave', { ala: 'katkumagi', koht: 'auk', p: 'haud', silt: 'A black mound', kui: { yl: 'mesi', etapp: 'haud' } }, [
  'A mound without a name. The soil is black with bees. They sit quietly, wings folded, as in church.',
  'Now it is known whose grave this is.']);
kiri('itk', 'A lament on birch ribbons', { ala: 'katkumagi', koht: 'leinakask', p: 'leinakask', silt: 'Birch with ribbons' }, [
  'There is one line on each ribbon:',
  'WHOSE BOOTS ARE STANDING AT THE DOOR?',
  'WHOSE SPOON IS IN THE CRACK OF THE WALL?',
  'WHOM DO I CALL IN TO DINNER?',
  'The last ribbon is empty. The mourner left a place where everyone puts in the name themselves.']);
kiri('nissid', 'Seven empty niches', { ala: 'katkumagi', koht: 'kirik', p: 'kivi', silt: 'Niches in the church wall' }, [
  'The niches are not for saints. At the bottom of each there is a hollow in the stone, each with its own shape: a cap, a robe, gloves, boots, a belt, a brooch, a ring.',
  'Six of the hollows are smooth from touching. The one for the boots is sharp, as if it had been carved yesterday.']);
kiri('arst_1', 'The doctor’s notes, page one', { ala: 'katkumagi', koht: 'lubi', p: 'lubi', silt: 'Barrel of lime' }, [
  'Prescription. Vinegar, garlic, juniper smoke. Do not go closer to the sick than three paces. Mask on.',
  'Fourteen sick today.',
  'Prescription. The vinegar has run out. At three paces they cannot hear me through the mask. Two paces.']);

/* ================= Püha Mardi kirik ja krüpt ================= */
kiri('kirikuraamat', 'The church book', { ala: 'krypt', koht: 'kaarkamber', p: 'kirikupink' }, [
  'PARISH OF LOOJASAAR. BURIED IN 1710.',
  'Down to line 289 there is a name on every line. On line 207 the ink is darker than on the others: Dorothea Holst. Then the lines grow shorter. Man. Woman. Woman. Child.',
  'The last line: 312. THE GRAVEDIGGER’S DAUGHTER, AGED 6. LII',
  'After the name there is an ink blot. The quill broke.',
  'On the first page of the book there are seven lines, all scraped away with a knife.'], { nimeOsa: ['labidamees', 'Lii··'] });
kiri('kellamehe_kiri', 'Letter to the next bell-ringer', { ala: 'krypt', koht: 'loov', p: 'kirikupink', silt: 'Letter under the pew' }, [
  'To the next bell-ringer. The rope is new. The bell is good, only in the cold the first stroke is hoarse.',
  'The gravedigger’s little girl is often here. She is so light that the rope lifts her off the floor. Don’t forbid it.',
  'I taught her letters. The very first thing she did was scratch her name on the edge of the bell with a nail. I meant to grind it off, but I hadn’t the heart. There is a little sky-iron in the bell. It will not forget in a hurry.']);
kiri('koidukell', 'The fallen church bell', { ala: 'krypt', koht: 'kell', p: 'kell', silt: 'The morning bell' }, [
  'On the rim there is cast lettering:',
  'MY NAME IS KOIT. I CALL IN THE MORNING. IN THE EVENING MY SISTER CALLS.',
  'At the lower edge, where even a child can reach, five crooked letters are scratched with a nail: LIISU.'], { nimeOsa: ['labidamees', 'Liisu'], puudub: 1 });
kiri('pruudi_teade', 'Banns that were called', { ala: 'krypt', koht: 'eeskoda', p: 'kirikupink', silt: 'Notice by the door' }, [
  'MART OF KOIDU AND KAI OF ALLIKA.',
  'BANNS CALLED FOR THE FIRST TIME ON THE SUNDAY AFTER MIDSUMMER.',
  'CALLED FOR THE SECOND TIME ON THE NEXT SUNDAY.',
  'FOR THE THIRD TIME:',
  'After that it is empty. On the third Sunday the door was already shut.']);
kiri('knorri_plaat', 'Grave slab of Pastor Knorr', { ala: 'krypt', koht: 'loov', p: 'hauaplaat', silt: 'Grave slab' }, [
  'HERE RESTS EBERHARD KNORR, PASTOR OF THIS PARISH.',
  'HE WROTE DOWN SEVEN NAMES, AND BELOW SOMETHING STIRRED.',
  'HE SCRAPED AWAY SEVEN NAMES, AND BELOW IT FELL SILENT.',
  'GOD FORGIVE HIM BOTH.']);
kiri('holsti_kiri', 'A letter never sent', { ala: 'krypt', koht: 'altar', p: 'kast', silt: 'Box behind the altar' }, [
  'To the church authorities. I ask to be released from my post. I am not ill.',
  'I have buried two hundred and eighty-nine people by name and twenty-three without. I wrote my own wife on line 207 and went on, because line 208 was waiting at the door.',
  'The last was a child I had christened myself. She screamed, I said her name, and she fell silent.',
  'I do not remember what I said.']);
kiri('aabits', 'The school primer', { ala: 'krypt', koht: 'ristimine', p: 'kirikupink', silt: 'Primer' }, [
  'A IS FOR AXE.',
  'E IS FOR',
  'H IS FOR HORSE.',
  'I IS FOR IRON.',
  'Beside each letter is a child’s drawing. Beside E there is the sea and a red line. The word has gone from the page, the paper is thinner there.'], { puudub: 1 });
kiri('labida_vars', 'Handle of the spade', { ala: 'krypt2', koht: 'aed', p: 'labidas', silt: 'Spade' }, [
  'There are notches in the handle, in fives. Three hundred and eleven.',
  'The three hundred and twelfth is not a notch. It is a tooth mark.']);
kiri('vaeste_arve', 'Bill for a pauper’s burial', { ala: 'krypt2', koht: 'vaesed', p: 'puusark', silt: 'Bill on the coffin lid' }, [
  'COFFIN: ON LOAN, BRING BACK.',
  'SHROUD: HALF.',
  'SPADEFULS: TWELVE.',
  'NAME: NOT ASKED.']);

/* ================= Udusoo ja Pilliroosaar ================= */
kiri('rabavahi_silt', 'The bog-keeper’s sign', { ala: 'raba', koht: 'laudtee', p: 'silt' }, [
  'STEP WHERE I STEPPED.',
  'DON’T FOLLOW THE LITTLE LIGHT. NOT EVEN IF IT KNOWS YOU.',
  'IF YOU SINK, LET GO OF YOUR BOOTS. BOOTS ARE CHEAPER THAN YOU.',
  'IF YOU FIND MY BOOTS, PUT THEM ON. I DON’T NEED THEM ANY MORE.']);
kiri('turbaloikaja', 'The peat-cutter’s notes', { ala: 'raba', koht: 'turbaaugud', p: 'turbahunnik', silt: 'Stack of peat' }, [
  'We found a man in the peat. Peat keeps well, even his eyelashes are still there.',
  'He is smiling. His hands are together in front, as if he were carrying a bowl, but there is no bowl.',
  'We buried him again. We haven’t had such a peaceful man here for a long time.']);
kiri('raba_kell', 'The sunken bell', { ala: 'raba', koht: 'kell', p: 'vaikell' }, [
  'The bell lies on its side, half in the peat. The sledge that carried it is under the bell.',
  'The lettering on the rim has melted, as if someone had stroked it with a finger for a long time:',
  'MY NAME IS …HA. I CALL IN THE EVENING. IN THE MORNING MY SISTER CALLS.'], { puudub: 1 });
kiri('arst_2', 'The doctor’s notes, page two', { ala: 'raba', koht: 'onn', p: 'kast', silt: 'Chest in the corner of the hut' }, [
  'Prescription. Smoke does not help. Garlic does not help, but they smile when I smell of it. One pace.',
  'I must confess. I am not a doctor. Doctor Weiss died on the ship. I am Klaus, the ship’s cook. I put on the mask because someone had to.',
  'They see the beak and grow calm. I haven’t the heart to take it off.']);
kiri('naki_kivi', 'Scratches on the song stone', { ala: 'roosaar', koht: 'laulukivi', p: 'kivi', silt: 'Song stone' }, [
  'Three lines are scratched into the stone:',
  'FOR A SONG I GAVE A WORD.',
  'FOR A WORD I GAVE A NAME.',
  'NOW I DON’T REMEMBER WHY I WANTED THE SONG.']);

/* ================= Uppunud küla ja veski ================= */
kiri('paisu_kask', 'Order about the dam', { ala: 'uppunud', koht: 'tamm', p: 'silt' }, [
  'BY ORDER OF THE HONOURABLE REINHOLD VON ASCHENFELDT THE RIVER WILL BE CLOSED ON THE EVENING OF 14 OCTOBER. THE HAMMER OF THE IRONWORKS NEEDS WATER.',
  'THE VILLAGE HAS BEEN TOLD.',
  'At the bottom someone has cut with a knife: WHO HAS?']);
kiri('kellamehe_paevik', 'The bell-ringer’s notes', { ala: 'uppunud', koht: 'torn', p: 'kast', silt: 'Box at the foot of the tower' }, [
  'I ring the evening bell when the sky turns … . So did Father, and so did Grandfather.',
  'May 1708. The bell makes no sound. The clapper strikes the rim, I can see it. Silence.',
  'September. Father once said that a bell listens to its name. I wanted to beg it by name. The name would not come to me.',
  '14 October. The water is coming. I am pulling. I am pulling. No one wakes.'], { puudub: 1 });
kiri('hallilaul', 'Lullaby', { ala: 'uppunud', koht: 'hall', p: 'korv', silt: 'Cradle' }, [
  'A song is carved on the side of the cradle:',
  'Hushaby, my little cradle,', 'do not fear, my little dear one.',
  'Koit now kindles, calls the cattle,', '…… embroiders evening’s edges.',
  'Snake lies sleeping on the doorstone,', 'crown upon his head all silver.',
  'Softly said the child: I’ve milk here,', 'come and drink it, little …suu.',
  'Two words are missing. Of the first nothing is left, of the second only the end: suu, a mouth.'], { nimeOsa: ['ussikuningas', '·····suu'], puudub: 1 });
kiri('krooni_varrukas', 'A crown in a shirt sleeve', { ala: 'uppunud', koht: 'torn', p: 'kirst', silt: 'Hidden chest' }, [
  'In the chest there is a shirt sleeve, and in the sleeve a crown. It is warm. Somewhere under the water someone raises their head.',
  'Written on the sleeve in charcoal:',
  'FORGIVE ME, …SUU. GRANDMOTHER MAI SAID THAT ONE CAN ALWAYS COME BACK TO YOU.'], { nimeOsa: ['ussikuningas', '·····suu'] });
kiri('joonis_3', 'Charcoal drawing: two suns', { ala: 'uppunud', koht: 'katused', p: 'kast', silt: 'Charcoal drawing' }, [
  'Birch bark, warped with damp. At one edge is a golden sun. It has eyes, but instead of a mouth there is a line.',
  'At the other edge, low over the water, is a red line. Miina has drawn a thick bar between them, so that no one mixes them up.',
  'The line does not belong to the golden sun. It was left behind by someone else.']);
kiri('moldri_arve', 'The miller’s account book', { ala: 'veski', koht: 'jahuruum', p: 'kotid', silt: 'Account book' }, [
  'NURME: 10 SACKS. WROTE DOWN 9.',
  'NURME: 12 SACKS. WROTE DOWN 11.',
  'TAMMIKU: FLOUR ON CREDIT. WILL PAY WHEN THE BROTHERS COME BACK.',
  'THE MASTER: SLUICE CLOSED ON 14 OCTOBER, A NEW MILL IN RETURN. WROTE DOWN: ONE MILL.',
  'THE VILLAGE I LEFT OUT.']);

/* ================= Ussikuninga pesa ================= */
kiri('piimakauss', 'The milk bowl', { ala: 'ussipesa', koht: 'kauss', p: 'piimakauss' }, [
  'A small wooden bowl, made to fit a child’s hand. The rim is worn smooth in one place. That is where someone drank.',
  'For sixty-five years no one has brought milk here, but the bowl is clean.',
  'Burned into the underside: PIIMA, milk. After that comes the crack.'], { nimeOsa: ['ussikuningas', 'Piima···'] });
kiri('rabakuld', 'Wishes on the bog gold', { ala: 'ussipesa', koht: 'kuld', p: 'kuldhunnik', silt: 'Bog gold' }, [
  'Into every thing is scratched the wish that was sent with it:',
  'THAT THE COW GETS WELL.',
  'THAT IT RAINS.',
  'THAT THE RAIN STOPS.',
  'THAT HE NOTICES ME.',
  'THAT HE STOPS NOTICING ME.',
  'At the very bottom is a wooden spoon, in a child’s hand: SO THAT YOU ARE NOT LONELY.']);

/* ================= Varesemets ja hundikoobas ================= */
kiri('soepoletaja', 'The charcoal burner’s notes', { ala: 'mets', koht: 'miil', p: 'kand', silt: 'The charcoal burner’s block' }, [
  'The kiln needs watching for seven nights. You must not sleep.',
  'First night. Quiet.',
  'Second night. The birds left, all at once.',
  'Fourth night. Counted the trees. Fourteen. Then sixteen. Then thirteen.',
  'Fifth night. The trees are calling someone. A woman’s name. I can’t make out the end.',
  'Sixth night. Now they are calling me.']);
kiri('karjuse_pulk', 'The shepherd’s tally stick', { ala: 'mets', koht: 'tee', p: 'tyvi', silt: 'Tally stick' }, [
  'SPRING 1697. Eleven notches, and after each notch a name:',
  'KAI. MIHKEL. ANN. LITTLE ANN. JUKU. EPP. TIIT. MADLI. SIIM. REET. BOY WITHOUT A NAME.',
  'These are not the names of sheep.',
  'On the other side of the stick are the same eleven names. In front of them are a cross and the year 1696.']);
kiri('kaljupilt', 'An old picture on a boulder', { ala: 'mets', koht: 'koobas', p: 'rahn', silt: 'Boulder with a picture' }, [
  'A man and a wolf drawn in red earth. The old people say it is a hunter following the trail of a wolf.',
  'But the wolf is not fleeing and the man is not running. They are walking side by side. The man’s hand is on the wolf’s back.']);
kiri('kasuka_opetus', 'Writing on birch bark', { ala: 'mets', koht: 'tormimurd', p: 'kand', silt: 'Note on a stump' }, [
  'If you get lost, turn your coat inside out. Then the forest does not recognise you and lets you go.',
  'I did. The forest let me go.',
  'At home no one recognised me either.']);
kiri('hundi_sark', 'Note among the shirts', { ala: 'hundikoobas', koht: 'asemed', p: 'kivi', silt: 'Folded shirts' }, [
  'WASHED CLEAN. IF YOU ARE HUMAN, PUT ONE ON.',
  'IF NOT, LEAVE IT HERE. I WILL BRING A NEW ONE ON SATURDAY.',
  'There are twenty-one shirts. All of them are clean.']);

/* ================= Vaikne hiis, kabel ja juured ================= */
kiri('kohtuprotokoll', 'The court paper', { ala: 'hiis', koht: 'riit', p: 'silt' }, [
  '14 August 1652. The accused: a woman, keeper of the grove. Her name is not written down, so that it does not soil the book. On the complaint there are three crosses, drawn by one hand.',
  'Witness: Ell, aged 12. Asked whether the woman talks to trees. Answered: yes. Asked whether the trees answer. Answered: no, they listen.',
  'The accused asked leave to say one word to the child. Not granted.',
  'Verdict: fire. The ashes to be buried under the tree where she sinned.',
  'In place of a signature the accused wrote one letter, M. It was struck out.'], { nimeOsa: ['suurtamm', 'M····'] });
const kivi = (n, jarg, read) => kiri('kivi_' + n, '' + jarg + ' stone', { ala: 'hiis', koht: 'seitse', p: 'nimekivi', asi: 'kivikiri' }, read);
kivi(1, 'The first', ['COULD TRACK A WOLF EVEN IN THE DARK. HE WENT DOWN FIRST.', 'The stone is smooth. The writing appears only when the Serpent King’s crown is near.']);
kivi(2, 'The second', ['A SINGLE GATE AND A SINGLE MAN. THE GATE STAYED SHUT. HE WENT DOWN SECOND.']);
kivi(3, 'The third', ['LEFT NOT ONE LAMB BEHIND. HE WENT DOWN THIRD AND COUNTED US.']);
kivi(4, 'The fourth', ['LEFT HIS ANVIL WARM. HE WENT DOWN FOURTH, HAMMER IN HAND.']);
kivi(5, 'The fifth', ['EVERY ONE OF US LEARNED TO WEEP FROM HER. SHE WENT DOWN FIFTH. SHE HAD ALREADY MOURNED US.']);
kivi(6, 'The sixth', ['HELD OUR HANDS WHEN WE WERE ALL AFRAID, THE SMALLEST OF US. SHE WENT DOWN SIXTH.']);
kivi(7, 'The seventh', ['ALSO GAVE HIS NAME. DID NOT COME DOWN.']);
kiri('ohvrikivi', 'Writing on the offering stone', { ala: 'hiis', koht: 'ohvrikivi', p: 'ohvrikivi', silt: 'Offering stone' }, [
  'There is water in the hollows and coins in the water. On the rim is writing, newer than on the seven stones but carved by the same hand:',
  'A STONE IS STINGY. EACH GIVES ONE.',
  'SET THEM IN A ROW.'], { puudub: 1 });
kiri('lint', 'A ribbon woven by a child', { ala: 'hiis', koht: 'linditee', p: 'lindipuu', silt: 'Faded ribbon' }, [
  'Half the stitches are inside out: a child’s work. All the other ribbons are tied with knots, this one with a bow, the way a child ties a shoelace.',
  'A name is woven into the ribbon. Of it the rain has left M, A and R.'], { nimeOsa: ['suurtamm', 'Mar··'] });
kiri('kannulaul', 'The song of the stump', { ala: 'hiis', koht: 'raiesmik', p: 'kand', silt: 'Humming stump' }, [
  'If you put your hand on the stump, it begins to hum, the way women hum at their work. Three lines can be heard clearly:',
  'the one who planted me is ashes,',
  'the one who watered me is ashes,',
  'call her now, oh call her, …ret.',
  'The beginning of the name stays inside the stump.'], { nimeOsa: ['suurtamm', '··ret'] });
kiri('joonis_4', 'Charcoal drawing: seven', { ala: 'hiis', koht: 'vaikus', p: 'lindipuu', silt: 'Charcoal drawing' }, [
  'A page from a hymn book, its blank side. Seven stick figures hold each other by the hand. Six are under the sea. The seventh sits in a boat, and his hand does not reach.',
  'The smallest has been drawn over three times, so that she won’t disappear.',
  'The red line is above them all.']);
kiri('kongi_sein', 'The cell wall', { ala: 'kabel', koht: 'kong', p: 'kivi', silt: 'Scratches on the wall' }, [
  'Three strokes and one bird. The strokes are for the nights.',
  'The bird is drawn in a single line. If you tilt your head, you can read in its wing: MARET.',
  'Beside it is another bird, small and clumsy. Some child has been here later.'], { nimeOsa: ['suurtamm', 'Maret'] });
kiri('kirve_vars', 'The handle of the first axe', { ala: 'juured', koht: 'kirved', p: 'juurikas', silt: 'Axe handle with writing' }, [
  'All the handles have begun to grow, but on one the writing can still be seen:',
  'I HAD TO STRIKE FIRST. OTHERWISE THEY WOULD HAVE THOUGHT I WAS ON HER SIDE.',
  'I WAS ON HER SIDE. SHE WAS MY SISTER.']);

/* ================= Mõisapark, viinaköök, Tuhamõis ================= */
kiri('vahi_kask', 'The watch order', { ala: 'park', koht: 'varav', p: 'silt' }, [
  'GATE GUARD: SIIM OF REBASE. THE ARMOUR IS A GIFT FROM THE MASTER. DO NOT TAKE IT OFF.',
  'RELIEF COMES IN THE MORNING, WHEN THE MORNING BELL IS RUNG IN THE CHURCH.',
  'NO ONE LEAVES BEFORE THAT.',
  'In the soil in front of the sign are two boot prints, sunk in up to the heel.']);
kiri('purskkaev', 'Writing on the fountain', { ala: 'park', koht: 'purskkaev', p: 'kivi', silt: 'Memorial inscription' }, [
  'REINHOLD VON ASCHENFELDT HAD THIS BUILT IN 1707.',
  'REINHOLD VON ASCHENFELDT HAD THIS REPAIRED IN 1708.',
  'REINHOLD VON ASCHENFELDT LOOKED AT THIS IN 1709.',
  'There is no water here. The river went to drive the hammer.'], { nimeOsa: ['tuhaparun', 'Reinhold'] });
kiri('proua_kiri', 'The lady’s letter', { ala: 'park', koht: 'told', p: 'told', silt: 'Overturned carriage' }, [
  'Reinhold. In the morning you asked me how I had slept. At noon you asked whose guest I was.',
  'Your name is on the plates, on the doors and on my nightgown. My name is nowhere in the house. I searched all the rooms.',
  'I am leaving while I still remember it myself.',
  'Charlotte']);
kiri('viina_arve', 'The distillery’s bill', { ala: 'viinakook', koht: 'kelder', p: 'tynn', silt: 'Bill on a barrel' }, [
  '1696. GRAIN TO THE DISTILLERY 400 BUSHELS. SPIRITS 900 QUARTS. THE MASTER IS PLEASED.',
  'In another hand, very small: that year there were two bushels in the barn.']);
kiri('paruni_markmik', 'The notebook of Reinhold von Aschenfeldt', { ala: 'mois', koht: 'raamatukogu', p: 'tugitool', silt: 'The baron’s notebook' }, [
  '1708, May. The hole is open. The iron rises by itself, like a tooth.',
  'June. At night someone down there calls names. I am having them all written down.',
  'August. The miners who were called come back without a face. They work well. They do not ask for wages. They do not ask for anything.',
  '1709. Today I could not remember my own father’s name. I read it on the frame of his portrait. Frames are useful.',
  '1711. A man is forgotten. Iron is not forgotten. The smith once explained to me how iron holds a name.'], { nimeOsa: ['tuhaparun', 'Reinhold'] });
kiri('markmiku_leht', 'A page torn from the notebook', { ala: 'mois', koht: 'kabinet', p: 'tool', silt: 'Torn page' }, [
  'On the first night it called only one word. Three times, as if asking. I wrote the word down here:',
  'There is a hole in the paper, three letters wide. The edges are brown.',
  'Strange. As I wrote, I knew that word. Everyone knows it. Children know it.',
  'In the morning I asked in the kitchen. No one understood what I was asking.'], { puudub: 1 });
kiri('sulguse_nimekiri', 'Things taken from the Seal', { ala: 'mois', koht: 'kabinet', p: 'kast', silt: 'Open box' }, [
  '1. Cap. Gave it to the huntsman.',
  '2. Armour. To the gate guard. Fits anyone, strangely.',
  '3. Belt. To the shepherd instead of wages.',
  '4. Gloves. To the Ironworks. They do not mind heat.',
  '5. Brooch. To the church, for the pastor’s kindness.',
  '6. Ring, child-sized. Worthless. Threw it out of the window.',
  '7. The place is empty. There are boot prints in the dust, toes towards the door. Someone stole before me.']);
kiri('portree_arve', 'The painter’s bill', { ala: 'mois', koht: 'maalid', p: 'tool', silt: 'Bill on a chair' }, [
  'Portrait, face and hands: 40 thalers.',
  'Face again: 10. The master said that it was not him.',
  'Face again: 10. The master said that it was his father.',
  'Face again, next to the mirror: 10. The master looked in the mirror and said that it was not him there either.',
  'Please pay before I get confused too.']);
kiri('noodileht', 'Evening song', { ala: 'mois', koht: 'muusika', p: 'tool', silt: 'Sheet of music' }, [
  'A song for teaching children. In the third line one word has been burned out. In its place there are two notes.',
  'The teacher has written in the margin: here look out of the window.'], { puudub: 1 });
kiri('joonis_5', 'Charcoal drawing: a face', { ala: 'mois', koht: 'muusika', p: 'klavessiin', silt: 'Charcoal drawing' }, [
  'Thick paper, the baron’s coat of arms in the corner. In the sea is a big round face, up to its chin in water. The eyes are closed, the mouth is open. The red line is no longer a line, it is the cheek.',
  'A little girl stands on the shore and waves.',
  'At the bottom are three empty squares. That is how a child leaves room for a word she cannot write.'], { puudub: 1 });
kiri('arst_3', 'The doctor’s notes, page three', { ala: 'mois', koht: 'kook', p: 'pikklaud', silt: 'Kitchen table' }, [
  'The baron asked whether I can keep death away. I said I can make soup.',
  'Prescription. What is left of it:',
  'Sit down beside them. Take their hand. Say their name.',
  'It makes no one well. But it is the only thing I have ever been called back for.']);

/* ================= Rauakoda ================= */
kiri('kupja_kask', 'Work order', { ala: 'rauakoda', koht: 'toolised', p: 'silt' }, [
  'WORK LASTS FROM KOIT TILL … .',
  'WHOEVER ASKS WHEN THAT IS KEEPS WORKING.',
  'OVERSEER KUSTAS',
  'Where one word should be, the board has been worn smooth. The men have been touching it with their fingers.'], { puudub: 1 });
kiri('valunimekiri', 'The casting list', { ala: 'rauakoda', koht: 'valu', p: 'kangid' }, [
  'No 29. Overseer, at his own request. The belly did not fit the mould.',
  'No 30. Servant, name lost.',
  'No 31. Juhan, bread thief. Weight before 4 poods, after 19. The voice stayed inside. Calls for someone. The hammer did not help.',
  'No 32. Leave free. For the master.']);
kiri('juhani_kaas', 'Boiler lid', { ala: 'rauakoda', koht: 'ahjud', p: 'soehunnik', silt: 'Boiler lid', kui: { yl: 'vend', etapp: ['katel', 'tonis'] } }, [
  'Written on the inside with a hot finger:',
  'TÕNIS TOOK THE BREAD. I SAID IT WAS ME.',
  'HE WAS HUNGRY. I WAS OLDER.',
  'TÕNIS. IF YOU READ THIS, THEN EAT.',
  'A pair of leather gloves is tied to the handle.']);
kiri('nimede_raamat', 'The baron’s book of names', { ala: 'rauakoda', koht: 'nimesaal', p: 'pikklaud', silt: 'Book of names' }, [
  'The book is open, with a pair of burnt smith’s gloves for a bookmark. Inside are the names the hole has called. Thousands, in fine handwriting. After each name there is a cross and the day the person went down.',
  'After the last name there is no cross. That name is:',
  '{nimi}',
  'Beside it is written: not from here. Coming from over the sea. We are waiting.']);
kiri('sepa_kiri', 'A letter in the bellows', { ala: 'rauakoda', koht: 'ladu', p: 'loots', silt: 'Old bellows' }, [
  'Reet. I know that you can’t read and that you are no more. I am writing anyway.',
  'Today the iron turned white, and inside it someone said: Laas, your food’s getting cold.',
  'No one says it like that but you. Tomorrow I will go and see.']);

/* ================= Kaevandus, šaht, sulg, haud ================= */
kiri('kaevuri_arve', 'Tally at the mouth of the mine', { ala: 'kaevandus', koht: 'suu', p: 'silt', silt: 'Tally in charcoal' }, [
  '100 WENT DOWN. 100 CAME UP.',
  '100 WENT DOWN. 97 CAME UP.',
  '97 WENT DOWN. 97 CAME UP. ONE DID NOT SAY HELLO.',
  '97 WENT DOWN. 40 CAME UP. NO ONE SAID HELLO.',
  'THE ONE WHO COUNTS IS GOING TOO.']);
kiri('kaevuri_kiri', 'Letter in a mine cart', { ala: 'kaevandus', koht: 'vagonetid', p: 'vagonett', silt: 'Mine cart' }, [
  'Wife. It is warm down here, in winter too.',
  'I won’t be coming up this Sunday. Here they call me by name. Not like the overseer does. Like you did at first.',
  'Only I am no longer sure whether it is my name or whether I just want it to be.',
  'Write and tell me what my name was.']);
kiri('lohkeplaan', 'Blasting plan', { ala: 'kaevandus', koht: 'varing', p: 'lohkeaine', silt: 'Barrels of gunpowder' }, [
  '1. BARRELS UNDER THE POST. DONE.',
  '2. FUSE TWENTY PACES. DONE.',
  '3. LIGHT IT AND RUN.',
  'Under the third line, in the same hand: WHY ARE WE SITTING HERE? WHOSE BARRELS ARE THESE?']);
kiri('sahti_redel', 'The last rung of the ladder', { ala: 'saht', koht: 'kukkumine', p: 'maak', silt: 'Piece of a ladder' }, [
  'THE LADDER ENDED. BELOW I WAS CALLED SO BEAUTIFULLY THAT I DID NOT LOOK HOW DEEP IT WAS.']);
kiri('sule_sein', 'Four pictures in stone', { ala: 'sulg', koht: 'eesvolv', p: 'murtudsammas', silt: 'Carved pictures' }, [
  'A big round face walks across the land. Stones, rivers and children raise their heads when it calls them.',
  'The face lies on the ground, mouth open. People hold their hands over their ears.',
  'Seven people are holding seven things.',
  'The face is asleep. Someone sits outside the door, with their back to it.']);
kiri('sule_kiri', 'Six name stones', { ala: 'sulg', koht: 'kivid', p: 'suletykk', silt: 'Writing in front of the name stones' }, [
  'Six stones are glowing. In each there is a line, as if the name were there but looking away. On the floor is written:',
  'WE GAVE OUR NAMES SO THAT IT WOULD SLEEP.',
  'WE DID NOT KNOW WHAT TO CALL IT.',
  'WHOEVER KNOWS, LET THEM NOT CLOSE THE GRAVE.']);
kiri('tyhi_koht', 'The empty place', { ala: 'sulg', koht: 'uks', p: 'tulekauss', silt: 'The seventh place' }, [
  'The seventh base is empty and clean. In the dust in front of it are two boot prints.',
  'The heels are towards the wall, the toes towards the door. Someone stood here and turned around.']);
kiri('proovitud', 'Names that were tried', { ala: 'haud', koht: 'ribid', p: 'tykk', silt: 'Melted writing' }, [
  'Names have been melted into the iron with a finger. After each name there is a line: did not fit.',
  'MIHKEL. ANN. STONE. ALDER. LIISU. PIIMASUU. HOPE. AXE. REINHOLD.',
  'After Reinhold there are two lines.',
  'Where the very first name stood, it has been rubbed smooth. There is no line after it.'], { puudub: 1 });
kiri('nimepuu', 'The name tree', { ala: 'haud', koht: 'nimepuu', p: 'nimepuu' }, [
  'A tree of black iron. Instead of leaves it has name tags, and they tinkle although there is no wind. REET. PRIIT. JUHAN. VILLEM. DOROTHEA.',
  'On the lowest branch is {nimi}. The writing is still soft.',
  'One leaf is blank and warm. When you step closer, it turns towards you.']);

/* ================= Asjad, mida saab kasutada (avavad dialoogi) ================= */
asi('manni_taru', { ala: 'talud', koht: 'tee', p: 'taru', silt: 'Beehive of Kaarel of Männi', dialoog: 'manni_taru', kui: { yl: 'mesi', etapp: 'taru' } });
asi('leivaastja', { ala: 'talud', koht: 'pulmalaud', p: 'tynn', silt: 'Dough tub', dialoog: 'leivaastja', kui: { yl: 'leib', etapp: 'astja' } });
asi('piirikivi_kauss', { ala: 'talud', koht: 'kaev', p: 'kivi', silt: 'Boundary stone', dialoog: 'piirikivi_kauss', kui: { yl: 'vaen', etapp: 'lepitus' } });
asi('andrese_rist', { ala: 'katkumagi', koht: 'esimesed', p: 'rist', silt: 'Andres’s cross', dialoog: 'andrese_rist', kui: { yl: 'koputaja', etapp: 'kindad' } });
asi('saare_haud', { ala: 'katkumagi', koht: 'esimesed', p: 'rist', silt: 'Crooked cross', dialoog: 'saare_haud', kui: { yl: 'kaksikud', etapp: 'haud' } });
asi('mardivarav', { ala: 'kyla', koht: 'talud', p: 'varav', silt: 'Village gate', dialoog: 'mardivarav', kui: { yl: 'mardid', etapp: 'varav' } });
asi('oun', { ala: 'kyla', koht: 'aed', p: 'korv', silt: 'Basket of apples', dialoog: 'oun', kui: { yl: 'syda', etapp: 'oun' } });
asi('kyynal', { ala: 'krypt', koht: 'altar', p: 'kyynlajalg', silt: 'Candle', dialoog: 'kyynal', kui: { yl: 'syda', etapp: 'kyynal' } });
asi('tammesyda', { ala: 'juured', koht: 'kirved', p: 'juuresammas', silt: 'Split trunk', dialoog: 'tammesyda', kui: { yl: 'syda', etapp: 'tamm' } });
asi('kantsli_hoige', { ala: 'krypt', koht: 'kantsel', p: 'kantsel', silt: 'Pulpit', dialoog: 'kantsli_hoige', kui: { yl: 'pruut', etapp: 'kantsel' } });
asi('raba_kella_loo', { ala: 'raba', koht: 'kell', p: 'puunott', silt: 'Ring the bell', dialoog: 'raba_kella_loo', kui: { yl: 'kell', etapp: 'loo' } });
asi('karjakivi', { ala: 'mets', koht: 'laager', p: 'kivi', silt: 'The shepherd’s stone', dialoog: 'karjakivi', kui: { yl: 'karjus', etapp: 'hyya' } });
asi('vahtmees', { ala: 'park', koht: 'varav', p: 'raudmees', silt: 'Watchman', dialoog: 'vahtmees', kordub: 1, kui: { ei: ['vaht_vaba'] } });
asi('koidukella_loo', { ala: 'krypt', koht: 'kell', p: 'puunott', silt: 'Ring the morning bell', dialoog: 'koidukella_loo', kui: { yl: 'vaht', etapp: 'kell' } });
asi('vahi_ryy', { ala: 'park', koht: 'varav', p: 'raudmees', silt: 'Empty armour', dialoog: 'vahi_ryy', kui: { yl: 'vaht', etapp: 'ryy' } });
asi('valge_raud', { ala: 'rauakoda', koht: 'ahjud', p: 'valuvorm', silt: 'White iron', dialoog: 'valge_raud', kui: { yl: 'alasi', etapp: 'raud' } });
asi('unne_kuju', { ala: 'sulg', koht: 'kujud', p: 'seitsekuju', silt: 'The smallest statue', dialoog: 'unne_kuju', kui: { yl: 'volg', etapp: 'alla' } });
asi('vana_paike', { ala: 'haud', koht: 'syda', p: 'tykk', silt: 'Old Sun', dialoog: 'paike_lopp', kordub: 1, kui: { yl: 'paike', etapp: 'otsus' } });

/* ================= Kus tegelased seisavad ================= */
P.push(
  { ala: 'kyla', npc: 'jupp', koht: 'kaev', kui: { ei: ['lopp_ytle'] } },
  { ala: 'kyla', npc: 'miina', koht: 'kaev', kui: { ei: ['lopp_ytle'] } },
  { ala: 'kyla', npc: 'tonis', koht: 'saun', kui: { on: ['peatykk1_labi'], ei: ['lopp_ytle'] } },
  { ala: 'sulg', npc: 'jaen', koht: 'uks', nihe: [4.2, .8], kui: { on: ['jaen_laks'], ei: ['lopp'] } }
);

/* ############################## 2. KOODEKS ############################## */
const T = [1, 25, 75], T2 = [1, 12, 40], B = [0, 1, 1];
const O = {};
const o = (id, nimi, tapmisi, a, b, c) => { O[id] = { nimi, tekst: [a, b, c], tapmisi }; };

/* ================= Koolnud ================= */
o('kodukaija', 'Revenant', T,
  'A revenant comes when the dead are still owed something: a shroud, a coffin board or a kind word. It walks outside the door in the evenings and does not say what it wants.',
  'There are many of them here, because no one sent them away by name. Most still head for their own farm and take fright when they see you there.',
  'Slow, but seldom alone. Fire and critical hits keep it from rising again. It barely notices cold and poison.');
o('kondine', 'Skeleton', T,
  'Bones do not rest while the work is unfinished. That is what they told haymakers who left a pitchfork standing.',
  'These are the dead of the famine. They were buried shallow, because the diggers had no strength, and they came out easily.',
  'The pitchfork reaches far straight ahead. Step aside and get close. Poison does not work on bones.');
o('leinaja', 'Mourner', T,
  'The lament-singer was called to the house before the coffin. Without a lament the soul did not understand that it was dead.',
  'In the plague summer they were called to every farm at once. The lament was left unfinished, and they keep starting again from the beginning.',
  'Her voice raises the dead. Silence her first, or break the song with a heavy blow. Soul damage hardly touches her, fire works well.');
o('uppunu', 'Drowned one', T,
  'The drowned were sought with bread: a loaf was set on the water, and where it stopped, there they were. If no one looked, they came by themselves.',
  'The people of the Drowned Village were asleep when the water came. Some still think it is a dream and try to catch hold of someone in order to wake up.',
  'When it grabs you, dodge: then it lets go. Lightning runs through anything wet. It is not afraid of cold.');
o('laskur', 'Dead musketeer', T,
  'They used to say that a soldier does not die until the order comes. These ones are waiting for the order.',
  'They were left behind when the ships sailed. Their powder is dry, for they have kept it under their coats for ten years.',
  'When the aiming line stops moving, step aside. While reloading he is helpless.');
o('kubjas', 'Overseer', T2,
  'The overseer’s whip had a name, the servant did not. That is what people said, and no one laughed.',
  'The ash on his face is from the Ironworks. He did not understand that he was dead, because the work went on.',
  'He drives the others on: they strike and move faster. He himself keeps behind them. Break through or shoot over.');

/* ================= Loomad ================= */
o('rott', 'Plague rat', T,
  'When the rats left a house, people were quick to follow them. When they came back, no one was quick enough.',
  'They have eaten everything the plague left on the tables. Now they are as big as dogs and still eat from the table.',
  'One bite is nothing, ten are the plague. Don’t let them surround you. Fire scatters the swarm.');
o('kaaren', 'Carrion raven', T,
  'A raven knows three days ahead where it is going. That is why no one said aloud whose roof it was sitting on.',
  'In the plague summer it did not have to fly anywhere.',
  'It circles and swoops. Keep a blow ready for the moment it comes down.');
o('marukoer', 'Mad dog', T,
  'From the doorway the dog was told: wait. For a dog that is the longest word there is.',
  'They waited until the waiting began to foam. Some still have a chain round their neck, with a piece of wall at the end.',
  'The pack surrounds you and attacks from behind. Put your back to a wall and hit the first one.');
o('rastik', 'Viper', T,
  'If in spring you saw the first viper before it saw you, a good year came. If it saw you first, a year came too.',
  'They are not evil, they are restless. When the king has no crown, a snake does not know whom to listen to.',
  'Hides in the grass and spits. Step out of the puddle. Most of all it fears cold; poison does nothing to it.');
o('libahunt', 'Werewolf', T,
  'Whoever crawled three times under a birch whose top was bent to the ground became a werewolf. Or whoever people said it about.',
  'The rags of a shirt on his back are real. Someone sewed them and washed them clean.',
  'He leaps to where you are going, not to where you are. When he howls, strike at once: otherwise he heals with every bite.');
o('mesikapp', 'Honeypaw', T2,
  'In the forest you do not call a bear a bear. You say Grandad or Honeypaw, and take off your hat.',
  'Autumn is lasting too long. It ate its fill, waited for snow and is still waiting. A bear that has not slept has no sense of humour.',
  'The charge and the standing blow show on the ground. Dodge and strike from the side. Cold does little to it.');

/* ================= Olendid ================= */
o('nakk', 'Nix', T2,
  'A nix trades a song for a name. That is why you never say at the waterside what you are called.',
  'Their songs are getting shorter, for there are fewer words left. They start one evening song every day, and none of them gets to the second line.',
  'The zither draws you in. Get behind something, or run at her and strike. Lightning hurts her most.');
o('virvatuli', 'Will-o’-the-wisp', T,
  'They said the little light burns where money is drying itself. They also said it is a child who went to fetch fire. Both were said quietly.',
  'It does not want to lead you astray. It wants someone to come with it.',
  'It explodes when it goes out. Shoot from afar or step away at once. Fire does not affect it, cold works well.');
o('mudakoll', 'Mud troll', T2,
  'Children were told that a troll lives in the bog, so that they would not step off the boardwalk. Then the grown-ups stayed on the boardwalk too.',
  'The bog used to give everything back. Now it comes to collect: peat, roots and everything that was left there.',
  'When there is a ring on the ground, get behind it. Cold makes it brittle. Poison and fire do not scare it much.');
o('luupainaja', 'Nightmare', T,
  'The nightmare comes through the keyhole and sits on the sleeper’s chest. A five-pointed star was drawn on the door in one line, without lifting the hand.',
  'Now no one on the island sleeps deeply, and it is cold.',
  'It vanishes and appears behind you. When it vanishes, dodge and turn around. Fire keeps it away.');
o('kannukoll', 'Stump troll', T,
  'Before felling, people knocked on the tree three times, so that whoever lived there had time to move out.',
  'The manor’s men did not knock. Whoever was inside now lives in the stump.',
  'Roots hold you, thorns come from afar. Fire eats it fastest.');
o('tuulispask', 'Whirlwind', T2,
  'A witch walks inside the whirl. If you throw a knife into it and there is blood on the blade afterwards, it is worth looking to see who in the village is limping.',
  'These witches are not going anywhere. They go round and round, because they have forgotten the place to go back to.',
  'The whirl pushes you and throws shots back. Wait until it dies down. Don’t waste lightning on it.');
o('koerakoon', 'Dogsnout', T,
  'The dogsnouts followed the war and searched for people by scent. People hid in the hay, but a stomach rumbles in hay too.',
  'They wear the uniforms of three kingdoms and do not remember whose side they are on. The nose remembers.',
  'When he raises his sword to guard, don’t strike from the front. Go round, wait or break the guard with a heavy blow. He can smell anyone in hiding.');
o('peegelneid', 'Mirror maiden', T2,
  'When someone died in a house, the mirrors were covered. Otherwise the soul stayed in there, looking.',
  'At the manor the mirrors were not covered. The baron wanted there to be more of him.',
  'The real maiden has a shadow inside her, a copy breaks at one blow. When she stands still, shots bounce back. Iron hurts her.');

/* ================= Raudsed ja nimetud ================= */
o('raudkratt', 'Iron kratt', T2,
  'A kratt was made of old junk on a Thursday night at a crossroads and given three drops of blood. Then it worked for as long as there was work.',
  'At the Ironworks they skipped the three drops. They took the whole man.',
  'Its armour is strong. After letting off steam it cools for two seconds, and then it is soft. Lightning goes through iron.');
o('soekoll', 'Coal troll', T,
  'No one said a bad word to the fire or spat on the coals. Otherwise the fire climbed out of the hearth at night to have a look.',
  'For three years the furnaces of the Ironworks were told only one word: more.',
  'It leaves fire behind it. Cold makes it brittle and puts out the trail.');
o('rauauss', 'Iron worm', T2,
  'The old people said that a worm moves inside the earth, and that springs come from its tunnels.',
  'The miners heard it, and the baron had it copied in iron. Now there are several in the ground, and no one knows which is the first.',
  'The ground shakes where it is about to rise. Step out of the ring, and strike while it is up.');
o('kild', 'Sun shard', T,
  'When the sun fell, there were shards everywhere. You were not to pick them up, because some of them looked back.',
  'This is a piece of it. It looks at you and does not recognise you. Then its look grows hotter.',
  'The beam moves straight and slowly. Move across it. Cold hurts it most.');
o('nimetu', 'Nameless', T,
  'There are no old tales about the nameless. They are a new thing. No one has made a song about them yet.',
  'It is not dead. Its name was tried, it did not fit, and no one put it back. It comes close to you because you have what it once had.',
  'Its touch takes your temporary strength or power. Don’t let them surround you, and strike before you use your best.');
o('sulevaht', 'Seal warden', T2,
  'The Seven had guards of stone, so that they would not tire. They were given no faces, so that they would not begin to have doubts about anyone.',
  'They were told: let no one in. They were not told when to stop.',
  'The shield stops everything from the front, but he turns slowly. Get behind him or stun him.');

/* ================= Bossid ================= */
o('labidamees', 'Spademan', B,
  'There is digging on the hill at night. People say the gravedigger is not dead, he just has not finished yet.',
  'In one summer Peeter buried three hundred and twelve people. The last was his six-year-old daughter. He told the pastor the child’s name, and with that it was gone, from both of them at once.',
  'Knock the open graves shut, otherwise new revenants keep coming out of them. During the ring of lime the only safe place is beside him. The true name closes all the graves at once.');
o('ussikuningas', 'Serpent King', B,
  'The Serpent King has a golden crown, and when he drinks milk he puts it down beside the bowl. Whoever gets the crown becomes wise. What the snake gets is not told.',
  'Seven-year-old Mai of Karja took him milk every evening and gave him a name. Sixty-five years later Mai’s grandson used the same story to take the crown.',
  'There is always one gap in the ring of poison. After the third dive he lies still for a moment: strike then. The true name puts out the poison and sends the young snakes away.');
o('suurtamm', 'Great Oak', B,
  'In the grove no one broke branches or spoke aloud. Whoever wanted to ask for something tied a ribbon and went quietly home.',
  'The ashes of the keeper of the grove were buried under her own tree, because the court thought that was a punishment. The tree made them into its heart.',
  'Hearts of resin heal and protect it, so break them first. During the flames, move round with the safe sector. The true name breaks all the hearts of resin at once.');
o('tuhaparun', 'Ash Baron', B,
  'They say the baron died on Midsummer Day. They also say that since then there has been more fire in the manor windows than before.',
  'Reinhold von Aschenfeldt opened the grave, took the iron from it and cast himself inside it. The iron remembered everything. He himself no longer did.',
  'Three name plates hold him together: break them. Do not call his name. When he holds his sword upright and waits, then you wait too.');
o('vanapaike', 'Old Sun', B,
  'Long ago the sun walked low and called everything by name. Then it grew tired and fell on our island. The new sun is made of gold and is silent.',
  'It did not die. It forgot its own name and is looking for it, trying other people’s like keys in a lock. It is not evil. It is alone.',
  'The crust is hard: strike when the cracks stand open after a great attack. Don’t let the nameless it calls reach it. The names of the Seven silence it, each of them once.');
o('vari', 'Your shadow', B,
  'When you look into a well, count the shadows on the water. If there is one more than there are people, you go home and don’t talk about it.',
  'This is you, the one who stayed at home that night. It too heard the three calls and rolled over. Everything you have done is a dream to it.',
  'It dodges, drinks and strikes like you. Break its drinking with a heavy blow. Call it by the name you know best.');

/* ================= Paigad ================= */
const paigad = {
  kyla: { nimi: 'Koidu Village', tekst: 'The last living village on the island: a couple of dozen people, a sauna, a smithy, a swing and a well. When the fires are lit in the evening, everyone looks first to see whether the neighbour’s chimney is smoking too.' },
  rand: { nimi: 'Seal Shore', tekst: 'Whoever sails away from the island arrives back here. The seals understood it first and left earlier.' },
  talud: { nimi: 'Empty Farms', tekst: 'Eighteen farms, seventeen of them empty. The doors are open, because the last to leave did not know they were the last.' },
  katkumagi: { nimi: 'Plague Hill', tekst: 'It used to be a mound. In the summer of 1710 three hundred and twelve people were brought here, and the mound became a hill. The first crosses have names, the last have nothing.' },
  krypt: { nimi: 'St Martin’s Church', tekst: 'In the front wall there are seven empty niches, and no one has ever said for whom. During the plague the sick were put in here and the door was shut from the outside.' },
  krypt2: { nimi: 'St Martin’s Crypt', tekst: 'Beneath the church are the bones of three centuries. The gravedigger has made a fresh row here too. He carried the soil down from above, spadeful by spadeful, because he will not bury anyone in stone.' },
  raba: { nimi: 'Misty Bog', tekst: 'There was a lake here before there was a bog, and a bay before there was a lake. The bog remembers water. It takes whoever steps off the boardwalk for a fish.' },
  uppunud: { nimi: 'Drowned Village', tekst: 'Nineteen houses and one bell tower. On the evening of 14 October 1708 the river was closed, because the manor’s hammer needed water. The bell woke no one, because no one remembered the bell’s name any more.' },
  ussipesa: { nimi: 'Serpent King’s Den', tekst: 'Under the bog is a cave where it is warm even in winter. Gifts used to be brought here. The smallest of them was a bowl of milk, and it was kept the longest.' },
  mets: { nimi: 'Crow Wood', tekst: 'People used to come here for nuts. Now they come only when they need to get to the other side. Whoever counts the trees gets a different number each time.' },
  hiis: { nimi: 'Silent Grove', tekst: 'Seven stones, one oak and many ribbons. The birds sit on the branches with their beaks open. They fell silent the same spring the baron began to dig.' },
  juured: { nimi: 'Roots of the Oak', tekst: 'Under the tree is a hall whose walls are roots. The axes used to cut it have grown through the trunk and hang here, handles down.' },
  park: { nimi: 'Manor Park', tekst: 'The faces of the statues were hacked off, so that a guest would remember only one. There is no gardener, but the hedges are clipped.' },
  mois: { nimi: 'Ash Manor', tekst: 'Twenty-two rooms, and in each the same name. The servants left one after another. The last of them no longer knew, on leaving, which name to answer to.' },
  rauakoda: { nimi: 'Ironworks', tekst: 'Sky-iron was cast here for the war. When the war moved elsewhere, they went on casting, because the furnaces were already hot.' },
  kaevandus: { nimi: 'The Mine', tekst: 'The miners said they were called more beautifully down there than at home. Whoever said so went down again the next day.' },
  sulg: { nimi: 'Seal of the Seven', tekst: 'Six people went in here and shut the door from the inside. The seventh was to follow right away.' },
  haud: { nimi: 'The Sun’s Grave', tekst: 'Everything here is of it. The floor is its side, the pillars are its ribs and the wind is its breathing. Speak quietly.' },
  kaev: { nimi: 'The Bottomless Well', tekst: 'The well of Koidu, seen from below. Everything people forget sinks down here: roads, songs, faces and the second half of every sermon.' },
  laev: { nimi: 'Wrecked Ship', tekst: 'The Hope carried sixty people away from the plague, and three weeks later she came back by herself. The ropes were whole and the table was laid.' },
  kelder: { nimi: 'Farm Cellar', tekst: 'Five people hid in here and nailed the hatch shut from the inside. The sixth stayed above, because he was coughing.' },
  roosaar: { nimi: 'Reed Island', tekst: 'Those who were not allowed near the church were buried here: strangers, the drowned and one sexton. The nix sings to them, because the church did not.' },
  veski: { nimi: 'Watermill', tekst: 'The mill stood highest of all and stayed dry. The miller heard the water in the night, rolled over and thought he would tell them in the morning.' },
  hundikoobas: { nimi: 'Wolf Cave', tekst: 'On a stone lie twenty-one clean shirts. A woman brought a new one every Saturday. There is no twenty-second, because by then the plague was in the village.' },
  kabel: { nimi: 'Chapel', tekst: 'Built from the stones of the grove, so that there would be more chapel and less grove. In 1652 a woman was held in the cell for three nights.' },
  viinakook: { nimi: 'Distillery', tekst: 'In the famine year four hundred bushels of grain went in here. On the barn wall in the village, the number for the same year is two.' },
  saht: { nimi: 'Collapsed Shaft', tekst: 'This is where the first sky-iron came from, and where the first call came from. The ladder was sawn through at the top so that no one would go down any more. They went anyway.' }
};

/* ================= Sündmused, aja järgi ================= */
const sundmused = {
  kukkumine: { nimi: 'The sun falls', aeg: 'Before everything else', alates: 0, tekst: 'Every morning the Old Sun walked across the land and called everything by name: the stone a stone, the river a river, the child a child. Whatever was called, lived. Then it grew tired and fell on our island. The smiths forged a new sun of gold. It is beautiful and warm, but mute.' },
  seitse: { nimi: 'The Seven close the grave', aeg: 'Before the church', alates: 3, tekst: 'The Old Sun woke and began to draw names to itself. Seven people forged their names into seven things, so that it would have something to hold in its hand until it fell asleep. Six went down. The seventh did not come.' },
  kirik: { nimi: 'Seven empty niches', aeg: 'When the church was built', alates: 1, tekst: 'The master builder asked whose statues would stand in the niches. The village elder answered that no one knew, but let there be seven of them.' },
  lehm: { nimi: 'Punik the cow is missing for two days', aeg: '1646', alates: 0, kui: { on: ['vaen_labi'] }, tekst: 'Mai of Karja, seven years old, took milk to the snake, and once took the cow along as well, so that the snake would see where milk comes from. On the way back, with a scratched leg, she sat down to rest on the Hundi doorstep. Sixty-five years of arguing came of it.' },
  knorr: { nimi: 'Pastor Knorr writes and scrapes', aeg: '1640s', alates: 2, tekst: 'A smith heard seven names in the iron and told them to the pastor. The pastor wrote them in the church book. The same night someone stirred under the ground. In the morning he scraped all seven away.' },
  kohus: { nimi: 'The trial of the keeper of the grove', aeg: 'August 1652', alates: 3, tekst: 'There were three crosses on the complaint, drawn by one hand. The witness was twelve years old and told the truth. It did not change the verdict.' },
  torm: { nimi: 'The storm of Mere farm', aeg: '1689', alates: 0, tekst: 'The father and two sons went out in one boat. The Luige singer sang on the shore, so that they could follow the voice home. By morning her voice was gone and the sea was silent.' },
  nalg: { nimi: 'The great famine', aeg: '1695–1697', alates: 0, tekst: 'The rain came on Midsummer Day and left at Michaelmas. In the second year straw was threshed. In the third year no more numbers were written on the barn wall, only: we live.' },
  nekrutid: { nimi: 'The conscripts’ cart', aeg: 'Autumn 1700', alates: 0, tekst: 'One man was taken from every farm, three from Tammiku. Lots were drawn from a hat. They said the last slip was blank. There was no slip left for the last man, and he was taken too.' },
  haud_lahti: { nimi: 'The baron opens the grave', aeg: 'Spring 1708', alates: 4, tekst: 'The baron knew the place from an old chronicle. He took six things from the seal and gave them away: the cap to the huntsman, the armour to the gate guard, the ring he threw out of the window. The iron began to rise by itself.' },
  sona: { nimi: 'A word disappears', aeg: 'Spring 1708', alates: 2, tekst: 'The same spring people began to fall silent at their doors in the evenings. They were used to saying something when the sun had gone. Now they stood for a while with their mouths open and then went inside.' },
  pais: { nimi: 'The river is closed', aeg: '14 October 1708', alates: 2, tekst: 'The miller shut the sluice and went home. The bell-ringer pulled the rope until the water reached his chest. The bell moved but made no sound. Nineteen houses were under water before midnight had passed.' },
  mardipaev: { nimi: 'The last mummers', aeg: 'November 1709', alates: 1, tekst: 'Eleven mummers went round all eighteen farms. Märt of Nurme forgot the words of the song and read them from inside his mask. Ell says no one has laughed like that since.' },
  laev: { nimi: 'The ship Hope', aeg: 'Summer 1710', alates: 0, tekst: 'The ship arrived on Midsummer Day with six sick on deck. A week later it left with sixty refugees on board. At the end of July it was back on the shore. People stood on deck, but no one waved.' },
  katk: { nimi: 'The plague', aeg: 'Summer and autumn 1710', alates: 0, tekst: 'It was a real disease, not witchcraft. In one summer three hundred and twelve people were buried. For twenty-three of them no one knew any more who they were.' },
  uks: { nimi: 'The church door', aeg: 'July 1710', alates: 1, tekst: 'The sick were put in the church and the door was shut from the outside. The old master of Koidu farm held the bar. For three nights he did not let anyone relieve him. On the fourth morning he went home and never spoke to anyone again.' },
  andres: { nimi: 'The last burial', aeg: '3 March 1711', alates: 1, tekst: 'Viiu dug the grave herself and said her husband’s name out loud. It was snowing. It was the last time anyone on the island was buried by name.' },
  kroon: { nimi: 'The crown is stolen', aeg: 'Midsummer Day 1711', alates: 2, tekst: 'Tõnis took his grandmother’s bowl to the bog. The snake put his crown down beside it, just as Grandmother had told. The story was accurate. That is why he was so easy to deceive.' },
  valu: { nimi: 'The baron casts himself in iron', aeg: 'Autumn 1711', alates: 4, tekst: 'The number of the mould was thirty-two. The baron stood in it himself and ordered them to pour. He had kept his own name for his last word, but the iron got there first.' },
  hingedeaeg: { nimi: 'The time of souls stands still', aeg: 'November 1711', alates: 0, tekst: 'The dead came home as they do every autumn. They were not called to the table or sent back, because no one knew their names. The golden sun has not risen over the sea since then.' }
};

/* ================= Inimesed. Iga lõik avaneb oma peatükiga ================= */
const inimesed = {
  ell: { nimi: 'Ell the Rememberer', lood: [
    { alates: 0, tekst: 'Seventy-one years old. Knits every dead person’s name into a glove pattern. Says that you can’t put a stone in your pocket.' },
    { alates: 3, tekst: 'At twelve she testified in court against the keeper of the grove. She told the truth. She tied the ribbon on the tree in the grove, with a bow, because she did not yet know how to make a knot.' }] },
  laas: { nimi: 'Laas the Blind Smith', lood: [
    { alates: 0, tekst: 'Once looked into white sky-iron. Since then he hears from iron whose hands it has been in. He does not talk about the last thing he saw.' },
    { alates: 4, tekst: 'He made the baron’s first moulds. The iron said in his dead wife’s voice: “Laas, your food’s getting cold.” He looked to see where it came from.' }] },
  rein: { nimi: 'Hiiu Rein', lood: [
    { alates: 0, tekst: 'A smuggler who got trapped on the island. Makes jokes, especially when it is quiet.' },
    { alates: 0, kui: { on: ['nali_labi'] }, tekst: 'Priit went down into the hold of the wreck and Rein told a joke from the deck. Priit shouted back the ending, the ship shifted, and the ending was never heard. For a year Rein knew only half the joke.' }] },
  holst: { nimi: 'Pastor Holst', lood: [
    { alates: 0, tekst: 'A pastor who does not go to church. When asked why, he has many reasons to choose from.' },
    { alates: 1, tekst: 'He buried two hundred and eighty-nine people by name, his own wife among them. At the three hundred and twelfth the name vanished from under his quill. He wrote no more.' },
    { alates: 4, tekst: 'He gave the baron the old chronicle, where the place of the grave was written down. In return the church got a new roof. It keeps the water out very well.' }] },
  viiu: { nimi: 'Viiu the Healer', lood: [
    { alates: 0, tekst: 'A widow, twenty-nine. Buried her husband herself, and by name, the last to do so on the whole island.' },
    { alates: 0, kui: { on: ['koputaja_labi'] }, tekst: 'For eight months she said good night to her husband every evening, and every evening he came to her door. She stopped. She has not told anyone that it was harder than the funeral.' }] },
  tonis: { nimi: 'Tõnis', lood: [
    { alates: 1, tekst: 'A servant who ran away from the manor. A viper bit the hand he took the crown with.' },
    { alates: 4, kui: { on: ['vend_labi'] }, tekst: 'It was he who took the bread for which his brother was put in the Ironworks. The crown was to buy his brother back. Now he finishes every mouthful.' }] },
  miina: { nimi: 'Miina', lood: [
    { alates: 0, tekst: 'Eight years old. Has not spoken since the plague. With charcoal she draws a red line above the sea and waits for someone to say something.' },
    { alates: 0, kui: { on: ['sona_labi'] }, tekst: 'She found the ring in the grass under a manor window, when she and her mother were delivering berries. Her mother told her to keep it. Someone will look for it one day, her mother said.' },
    { alates: 3, tekst: 'Viiu and Andres found her at a farm whose name no one knew. She had been sitting beside her mother for three days and was hoarse from calling.' }] },
  jupp: { nimi: 'Jupp', lood: [
    { alates: 0, tekst: 'An old kratt: a broom, a pot, a cartwheel. Its master, Villem of Nurme, told it to wait by the well and went to fetch a bucket.' },
    { alates: 0, kui: { on: ['syda_labi'] }, tekst: 'Villem was found by the road, bucket in hand, his face towards the village. The bucket is now inside Jupp’s pot and clonks as it rolls.' }] },
  jaen: { nimi: 'Jaen the Boatman', lood: [
    { alates: 0, tekst: 'Brings people to the island and never goes further than the shore. Old Siim’s father met him as a little boy, and Jaen was just the same then.' },
    { alates: 4, kui: { on: ['jaen_laks'] }, tekst: 'He is the seventh. He gave his name but did not go down. Later he carved seven stones for the grove and hid in them the thing he had understood too late.' }] },
  labidamees: { nimi: 'Peeter the Gravedigger', lood: [{ alates: 1, tekst: 'For every one of the dead he asked how tall, and made the grave a little longer, to be more comfortable. He does not answer to his own name. He asks for his daughter’s.' }] },
  liisu: { nimi: 'Liisu', lood: [{ alates: 1, kui: { nimi: 'Liisu' }, tekst: 'Six years old. The bell-ringer said she was so light that the bell rope lifted her off the floor. She scratched her name on the edge of the bell, because it was the first word she could write.' }] },
  mai: { nimi: 'Mai of Karja', lood: [{ alates: 2, tekst: 'As a child she took milk to the snake, and as a grandmother she told of it. She died before the plague. Tõnis says that is the only thing that makes it easier for him.' }] },
  maret: { nimi: 'Maret of Pihlaka', lood: [{ alates: 3, kui: { nimi: 'Maret' }, tekst: 'Keeper of the grove. She planted trees and watered them, and sometimes talked to them, because they did not interrupt. In the court paper there is one letter of her, and even that is struck out.' }] },
  reinhold: { nimi: 'Reinhold von Aschenfeldt', lood: [{ alates: 4, tekst: 'Feared being forgotten more than death. Had his name written everywhere and forgot all the others himself: father, wife, dog. In the end his own as well.' }] },
  charlotte: { nimi: 'Lady Charlotte', lood: [{ alates: 4, tekst: 'Left the manor in the autumn of 1709, while she still remembered her name. The carriage overturned in the park. She went on on foot, and her tracks can be seen as far as the forest.' }] },
  klaus: { nimi: 'Klaus the Ship’s Cook', lood: [{ alates: 0, kui: { on: ['arst_labi'] }, tekst: 'Put on the dead doctor’s mask because someone had to. He did not know how to heal. The sick kept asking for him again.' }] },
  priit: { nimi: 'Priit', lood: [{ alates: 0, kui: { on: ['nali_labi'] }, tekst: 'Rein’s friend and owner of half the business. Sat in the hold of a sinking ship with a barrel of spirits beside him and wrote the end of the joke on the lid, so that his friend would not forget it.' }] },
  villem: { nimi: 'Villem of Nurme', lood: [{ alates: 0, kui: { on: ['syda_labi'] }, tekst: 'Master of the richest farm on the island. During the plague he went to the village for water, forgot the bucket at home and went back for it. He told the kratt he would be right back. He was a man of his word.' }] },
  kaimart: { nimi: 'Mart of Koidu and Kai of Allika', lood: [{ alates: 1, kui: { on: ['pruut_labi'] }, tekst: 'Their banns were called twice. By the third Sunday Mart lay sick in the church and Kai was outside the door. Married: today. That is what the church book says.' }] }
};

L.koodeks = { peatykid: L.peatykid || [], olendid: O, paigad, sundmused, inimesed };
/* Kui see fail laeti enne faili lugu.js, võetakse peatükid hiljem sealt */
if (!L.peatykid) Object.defineProperty(L.koodeks, 'peatykid', { get: () => L.peatykid || [], enumerable: true });
/* Mitu jagu olendi kirjest on lahti: K.edu.tapetud ja K.edu.bossid järgi */
L.avatudJaod = (K, id) => { const q = O[id], e = (K && K.edu) || {}; if (!q) return 0; const n = Math.max((e.tapetud && e.tapetud[id]) || 0, Number((e.bossid && e.bossid[id]) || 0)); return q.tapmisi.filter(t => n >= t).length; };
/* Kas sündmus või lõik inimese loost on teada */
L.teada = (K, q) => (L.peatykk ? L.peatykk(K) : 1) > (q.alates || 0) && (!q.kui || !L.sobib || L.sobib(K, q.kui));
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
