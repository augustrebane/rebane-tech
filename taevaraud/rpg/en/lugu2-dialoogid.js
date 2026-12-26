/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2-dialoogid.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare dialoogid ja lühikesed jutud.
   Paariline on lugu-dialoogid.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Jutud on failis MAAILM2.md sõna-sõnalt samad (võrdleb f6-lugu.js kavand): muuda alati mõlemat.
   Tähtsus: 100 põhilugu, 70 esimene kohtumine, 60 kõrvallugu jätkub, 42 kõrvallugu algab, 40 muu.
   Tegu mine: 'ylesoit' viib paigast paika (täidab vestluse aken). Tingimus saar: 1 | 2 ütleb, kummal saarel see jutt käib: Rein on mõlemal. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const D = L.dialoogid = L.dialoogid || {};
const d = (id, npc, o, read, valikud) => {
  const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud;
  if (q.alam && !q.kui) q.kui = { on: ['_alam'] };                       // seda lippu ei panda kunagi: alamdialoog ei tule ise ette
};
/* Rein on mõlemal saarel. Tema vanadel juttudel saart ei ole ja need tuleksid ette ka Päevasaare kail (kõrvallugu lõpeks Viiu sauna kõrval), seega käivad need siit alates ainult Loojasaarel. */
for (const id in D) if (D[id].npc === 'rein' && !D[id].alam && !(D[id].kui && D[id].kui.saar)) D[id].kui = Object.assign({ saar: 1 }, D[id].kui);
const EI_VEEL = [{ t: 'Time to row.', tegu: { mine: 'ylesoit' } }, { t: 'I’m not ready yet.' }];

/* ================= Koidu küla paadisild: esimene minek (paigutus paadi_jutt) ================= */
d('paat_1', 'jutustaja', { kui: { on: ['lopp'], ei: ['kai_tuttav'] }, tahtsus: 100 }, [
  ['jutustaja', 'There is a strange boat at the jetty. Two birches stand in its bow, in full leaf. It is November.'],
  ['rein', 'Came by itself, from the east. The ale is foaming and the bread is warm. I checked.'],
  ['rein', '“Hilja.” That means late. I can see that much myself. The letter is three and a half years old, but the bread is today’s. I can’t put a price on that.'],
  ['ell', 'The Kadaka girls are no more. But when there is an invitation, someone goes.'] ],
  [{ t: 'Go up to the boat.', viib: 'paat_ytle', kui: { on: ['lopp_ytle'] } }, { t: 'Go up to the boat.', viib: 'paat_pilt', kui: { ei: ['lopp_ytle'] } }]);
d('paat_pilt', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Miina presses another of her drawings into your hand, on a piece of stone. This time there is no red line. Above the sea is a yellow patch, and it is square.'],
  ['rein', 'The sun is round, little one.'],
  ['jutustaja', 'Miina shakes her head.'] ],
  [{ t: 'Get into the boat.', viib: 'paat_sulge', kui: { on: ['lopp_sulge'], ei: ['lopp_anna'] } }, { t: 'Get into the boat.', viib: 'paat_anna', kui: { on: ['lopp_anna'] } }]);
d('paat_sulge', 'jutustaja', { alam: 1 }, [
  ['rein', 'I’m not touching Jaen’s boat. Three knots. We’ll take the one that came.'],
  ['jutustaja', 'As you row past, Jaen’s boat knocks against the jetty. Three times. There are no waves.'] ], EI_VEEL);
d('paat_anna', 'jutustaja', { alam: 1 }, [
  ['rein', 'Look, a stranger! You’ve got a familiar walk. Come along, a wedding is dull on your own.'],
  ['jaen', 'I’ll take you. In this direction I have never once arrived.'],
  ['jaen', 'Sit in the middle. They don’t ask for names there. They look to see if you have a shadow. You do.'] ], EI_VEEL);
d('paat_ytle', 'jutustaja', { alam: 1 }, [
  ['miina', 'It was light in the east last night. I drew it the way it was.'],
  ['mina', 'Why is the sun square?'],
  ['miina', 'I don’t know. It was.'],
  ['rein', 'I promised I’d go home tomorrow. Then this boat came. Well, tomorrow won’t run away.'] ], EI_VEEL);

/* ================= Kai: avaneb ise, üks kord (paigutus kai_jutt) ================= */
d('kai_1', 'jutustaja', { kui: { yl: 'pulm', etapp: 'charlotte', ei: ['kai_tuttav'] }, tahtsus: 100 }, [
  ['koiemees', 'Is there evening where you come from?'],
  ['mina', 'There was.'],
  ['jutustaja', 'You step past him and your shadow falls on him. He falls asleep. Standing up, rope in hand.'],
  ['jutustaja', 'A small white butterfly comes out of his mouth, circles once and goes back in.'],
  ['koiemees', '…tell Kreet I slipped…'],
  ['jutustaja', 'The whole quay falls silent. Then the people come. They don’t look you in the face. They look down, at your shadow.'] ],
  [{ t: 'Stand still.', viib: 'kai_2' }]);
d('koiemees_arkvel', 'koiemees', { kui: { ei: ['kai_tuttav'] }, tahtsus: 40 }, [
  ['koiemees', 'Is there evening where you come from?'] ]);
d('kai_2', 'jutustaja', { alam: 1, tegu: { lipp: 'kai_tuttav' } }, [
  ['jutustaja', '“Don’t move,” someone says. “Please. Don’t move.”'],
  ['charlotte', 'Form a queue, please. Children first. Three breaths each.'],
  ['mina', 'What is wrong here?'],
  ['charlotte', 'Morning. For the fourth year running.'],
  ['uku', 'It’s my birthday tomorrow.'],
  ['jutustaja', 'No one laughs.'] ],
  [{ t: 'Bend down to him.', viib: 'kai_3', kui: { on: ['lopp_anna'] } }]);
d('kai_3', 'jutustaja', { alam: 1 }, [
  ['uku', 'What are you called?'],
  ['mina', '———.'],
  ['uku', 'I had a cat that didn’t have a name either. It was a good cat.'] ]);

/* ================= 6. peatükk: Natuke veel ================= */
/* kai_tuttav ka siin: kes kail jutu kinni paneb ja kohe kõrtsi läheb, jääks muidu järjekorratahvlist ja viiest raamatu kirjest ilma */
d('charlotte_tere', 'charlotte', { kui: { yl: 'pulm', etapp: 'charlotte' }, tahtsus: 100, tegu: { lipp: ['charlotte_tuttav', 'kai_tuttav'] } }, [
  ['charlotte', 'Come in or stay outside. One does not greet across a threshold.'],
  ['charlotte', 'Sleep comes only in a shadow that moves. The cliff’s shadow does not move. Yours does. That is why they look at you like that.'],
  ['mina', 'Why doesn’t evening come here?'],
  ['charlotte', 'There is a wedding at Uustalu. Everyone agreed to dance until evening, and the bagpipes are still playing. People say the day cannot end before the wedding does.'],
  ['charlotte', 'I say nothing. I keep the queue. The bride is selling belts on the quay. Do ask her.'] ]);
d('hilja_tere', 'hilja', { kui: { yl: 'pulm', etapp: 'hilja' }, tahtsus: 100, tegu: { ava: 'pood' } }, [
  ['hilja', 'Hello, have a belt, have two, the name’s Hilja, it means late, it’s never late here, only I am.'],
  ['mina', 'Whose wedding is it at Uustalu?'],
  ['hilja', 'Mine. … Almost mine. They were about to put the wife’s bonnet on me and I got so hot. I just stepped out for a moment.'],
  ['hilja', 'I told the piper, keep playing until I say…'],
  ['jutustaja', 'One word short, she stops. She puts the belts back in the chest and takes them out again.'],
  ['hilja', 'Go and see if Tanel is cross. And if the Kadaka girls have come. I’m not finishing without them.'] ]);
d('tanel_tants', 'tanel', { kui: { yl: 'pulm', etapp: 'tanel' }, tahtsus: 100 }, [
  ['jutustaja', 'The bridegroom is dancing alone. His arm is around an empty space, and he looks at it as if someone were there.'],
  ['tanel', 'Hush, you’ll put me out of step. She went to meet the Kadaka girls, just for a moment. I’m keeping her place.'],
  ['mina', 'The Kadaka girls are no more.'],
  ['jutustaja', 'Tanel takes three steps forward and one to the side. His arm does not drop.'],
  ['tanel', 'Then tell Hilja that. All I know is how to keep a place.'] ]);
/* kui: pooleli jäänud küsimus ei tohi tagasi tulla siis, kui Pillimees on juba võidetud */
const vastus = kui => [{ t: 'No. They are no more.', viib: 'hilja_teab', kui }, { t: 'Not yet.', viib: 'hilja_ootab', kui }];
d('hilja_uudis', 'hilja', { kui: { yl: 'pulm', etapp: 'uudis' }, tahtsus: 100 }, [
  ['hilja', 'Is he cross? Don’t tell me. Tell me. Are the Kadaka girls coming?'] ], vastus({ yl: 'pulm', etapp: 'uudis' }));
d('hilja_teab', 'hilja', { alam: 1, tegu: { lipp: ['hilja_teab', 'rehi_lahti'] } }, [
  ['jutustaja', 'Hilja folds up a belt. Very small.'],
  ['hilja', 'All seven?'],
  ['mina', 'All seven.'],
  ['hilja', 'Then I’ll have to say the word myself. I’ll come after you, but the pipes keep me out of the barn. See to it that he’s in your shadow, and quiet. And then stand still.'] ]);
/* Kes nii vastas, selle võitluses sõna ei tule: Hiljalt küsitakse uuesti (hilja_kysib), kuni Pillimees on võitmata */
d('hilja_ootab', 'hilja', { alam: 1, tegu: { lipp: ['hilja_ootab', 'rehi_lahti'] } }, [
  ['hilja', 'Good. Then there’s time.'],
  ['jutustaja', 'She smiles with such relief that you look away.'] ]);
d('hilja_kysib', 'hilja', { kui: { yl: 'pulm', etapp: 'pillimees', on: ['hilja_ootab'], ei: ['hilja_teab'] }, tahtsus: 61, teine: 1 }, [      // teine: samas aknas pärast teist juttu ta ei küsi, vaid järgmisel korral
  ['hilja', 'Are they coming now?'] ], vastus({ yl: 'pulm', etapp: 'pillimees' }));

/* ---------- Pillimees pärast võitu ---------- */
const MYNT = [{ t: 'Throw the coin into the sea.', viib: 'pillimees_merre' }, { t: 'Keep the coin.', viib: 'pillimees_endale' }];
const VAIKUS = [
  ['pillimees', 'So this is what silence is like.'],
  ['tanel', 'I would have said it on the very first evening. But you were laughing so beautifully.'],
  ['hilja', 'I wasn’t laughing. I was out of breath.'],
  ['pillimees', 'They paid in advance. In gold. It’s still in my palm and it won’t let go.'] ];
d('pillimees_teab', 'pillimees', { kui: { on: ['hilja_teab'], ei: ['myndi_merre', 'myndi_endale'] }, tahtsus: 100 }, [
  ['jutustaja', 'The Piper lays the pipes across his knees and listens.'],
  ...VAIKUS ], MYNT);
/* Hilja sai vastuse, aga Pillimees võideti enne, kui ta oma sõna öelda jõudis */
d('pillimees_hiljem', 'pillimees', { kui: { on: ['hilja_teab'], ei: ['hilja_ytles', 'myndi_merre', 'myndi_endale'] }, tahtsus: 101 }, [
  ['jutustaja', 'The pipes are already silent when Hilja reaches the barn door. She says the word all the same. Quietly.'],
  ...VAIKUS ], MYNT);
d('pillimees_eitea', 'pillimees', { kui: { ei: ['hilja_teab', 'myndi_merre', 'myndi_endale'] }, tahtsus: 90 }, [
  ['pillimees', 'The pipes fell silent. But no one said the word.'],
  ['tanel', 'A little longer. She’ll be here any moment.'],
  ['jutustaja', 'The Piper holds out his palm to you. There is a single coin on it.'] ], MYNT);
d('pillimees_merre', 'pillimees', { alam: 1, tegu: { lipp: 'myndi_merre', anna: { mark: 'uustalu' } } }, [
  ['jutustaja', 'You throw the coin into the sea. For a little while it glints on the water, as if it were still making up its mind.'],
  ['pillimees', 'Now I don’t owe anyone a single tune.'],
  ['jutustaja', 'From his belt he gives you a birch-bark mark that shows a door without a threshold. “That’s Uustalu’s,” he says. “They fed me.”'] ]);
d('pillimees_endale', 'pillimees', { alam: 1, tegu: { lipp: 'myndi_endale', anna: { ese: 'u:pillimehemynt' } } }, [
  ['jutustaja', 'The coin is soft as wax. It bends around your finger by itself.'],
  ['pillimees', 'Then the job is in your hands now.'],
  ['jutustaja', 'Somewhere, very quietly, the pipes are breathing. The others don’t hear it.'] ]);

/* ---------- Pööre ---------- */
d('idavarav', 'jutustaja', { kui: { yl: 'pulm', etapp: 'varav' }, tahtsus: 100 }, [
  ['jutustaja', 'The east gate of the barn is open. For the first time no one is looking at their feet. They are all looking out to sea.'],
  ['tanel', 'Why does it have corners?'],
  ['jutustaja', 'The light above the sea is square. For three years they have stood with their backs to it.'] ]);
d('uku_uks', 'uku', { kui: { yl: 'pulm', etapp: 'uku' }, tahtsus: 100, tegu: { lipp: 'peatykk6_labi' } }, [
  ['mina', 'The light has corners.'],
  ['uku', 'I know. You asked what’s wrong here. The door is. It’s open.'],
  ['uku', 'Hilja sent you a hat. She says it’s not a hat.'],
  ['ott', 'The pipes fell silent. So evening is coming. I’ve put on a clean shirt.'],
  ['rein', 'I set off home. My shadow didn’t come along.'],
  ['jutustaja', 'Rein’s shadow is standing on the quay with a crate in its arms. Rein is standing beside you, and he has nothing to say.'] ]);
d('hilja_parast', 'hilja', { kui: { on: ['peatykk6_labi', 'hilja_teab'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'I didn’t marry. I got to the end. Keep the bonnet. If I need it, I’ll say so myself.'] ]);
d('hilja_ootas', 'hilja', { kui: { on: ['peatykk6_labi', 'hilja_ootab'], ei: ['hilja_teab'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'The pipes stopped by themselves. That doesn’t count if no one says anything. Does it? You keep the bonnet. Then no one can put it on my head.'] ]);

/* ================= Esimesed kohtumised ================= */
const tere = (id, npc, tegu, read, kui) => d(id, npc, { kui: Object.assign({ on: ['charlotte_tuttav'] }, kui), tahtsus: 70, yks: 1, tegu }, read);
tere('ott_tere', 'ott', { lipp: 'ott_tuttav', ava: 'sepp' }, [
  ['ott', 'Come on down, it’s dark in here. In the light you can’t see the colour of the iron. Bring me whatever’s too good to wear.'],
  ['ott', 'Only don’t bring me gold. Gold is soft, but it holds on.'],
  ['mina', 'There’s a blind smith at work on Loojasaar.'],
  ['ott', 'Then he’s not my brother. Laas has good eyes. … Does he strike one blow more than he needs to?'],
  ['mina', 'He does.'],
  ['jutustaja', 'Ott puts down his hammer and looks around in the dark under the ship, as if trying out what it is like.'] ]);
tere('kreet_tere', 'kreet', { lipp: 'kreet_tuttav', ava: 'mall' }, [
  ['jutustaja', 'Kreet feels your sleeve with her right hand. The left is a fist and stays a fist.'],
  ['kreet', 'Nothing here comes undone by itself, someone has to undo it. An unknown thing, a curse, a knot. Take the end and pull.'],
  ['kreet', 'Take this end of thread and tie it to your nail. When you want to come back, drive the nail into the ground. I’ll pull.'],
  ['mina', 'What’s in your fist?'],
  ['kreet', 'Don’t ask about the hand.'] ]);
tere('ingel_tere', 'ingel', { lipp: 'ingel_tuttav', ava: 'ravi' }, [
  ['ingel', 'Speak softly. No one is sleeping in the next room.'],
  ['ingel', 'Wounds don’t heal by themselves here. I sew, and you believe.'],
  ['mina', 'Who is in the next room?'],
  ['ingel', 'Mother. See the chalk line? Your shadow must not cross it.'],
  ['mina', 'Why?'],
  ['ingel', 'Because then she will fall asleep.'] ]);
tere('truuta_6', 'truuta', { lipp: 'truuta_tuttav' }, [
  ['truuta', 'Your shadow is like an old fur coat. Makes me want to crawl in under it. Don’t worry, Ingel won’t allow it.'],
  ['truuta', 'I’ll tell you a bedtime story. Once upon a time the sun had a home. The room was small, but then the sun was hardly ever in. And then…'],
  ['jutustaja', 'She looks at the window. There is a sheet over it.'],
  ['truuta', 'No. After that the story gets dark.'] ]);
tere('uku_tere', 'uku', { lipp: 'uku_tuttav' }, [
  ['uku', 'My tooth is loose. Three years now.'],
  ['uku', 'Father went to shut the door. He promised to be back by evening.'],
  ['ingel', 'To look at the light. Father went to look at the light.'],
  ['uku', 'To shut the door.'] ]);
tere('rein_saar', 'rein', { lipp: 'rein_saarel', ava: 'pors' }, [
  ['rein', 'People who haven’t slept for three years will buy anything. I just sold a man his own hat.'],
  ['rein', 'I’ve put my sign out, too: no credit, ask tomorrow.'],
  ['jutustaja', 'At the word “tomorrow” everyone on the quay falls silent.'] ], { saar: 2 });

/* ================= Kõrvallood ================= */
d('kool_tere', 'koolmeister', { kui: { on: ['charlotte_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'tund' } }, [
  ['koolmeister', 'Sit down. Latecomers sit at the front.'],
  ['jutustaja', 'Fourteen children are sitting on stones. The fifteenth stone is empty and just the right size for you.'],
  ['mina', 'How long does this lesson last?'],
  ['koolmeister', 'Until the shadow is on six. That is the timetable. If I break the timetable, that is what they will learn from me.'] ]);
d('paikesekell', 'jutustaja', { kui: { yl: 'tund', etapp: 'kell' }, tahtsus: 60 }, [
  ['jutustaja', 'You step in front of the sundial. Your shadow covers the five, grows a little longer and covers the six.'],
  ['jutustaja', 'Fourteen children stand up at once. No one runs. Then one runs. Then all of them.'] ]);
d('kool_lopp', 'koolmeister', { kui: { yl: 'tund', etapp: 'koolmeister' }, tahtsus: 60 }, [
  ['koolmeister', 'They knew everything long ago. For the last two years they did the asking and I did the answering.'],
  ['mina', 'What did they ask?'],
  ['koolmeister', 'When the lesson would end.'],
  ['koolmeister', 'Hilja put her farm’s mark behind the blackboard. For that she stood in the corner. She was only released for her wedding. Take the mark with you.'] ]);
d('rein_halg', 'rein', { kui: { saar: 2, on: ['rein_saarel'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'halg' } }, [
  ['rein', 'Look in the tavern stove. The same logs for the fourth year. They burn and never burn up.'],
  ['rein', 'Take one to Tiiu of Koidu. She won’t buy anything from me any more, but she’ll buy it from you and tell the others. Tomorrow I’ll be rich.'] ]);
d('tiiu_halg', 'kylanaine', { kui: { yl: 'halg', etapp: 'tiiu' }, tahtsus: 60 }, [
  ['kylanaine', 'A log that doesn’t burn up? Well now. Put it in the stove and we’ll see.'],
  ['jutustaja', 'The two of you watch. The fire is pretty and warm. An hour later there is ash in the stove.'],
  ['kylanaine', 'It burned beautifully. I got a whole pot of ash. Tell Rein thank you.'] ]);
d('rein_halg_lopp', 'rein', { kui: { yl: 'halg', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'It burned for an hour. Beautifully. She got a whole pot of ash.'],
  ['jutustaja', 'Rein is silent for so long that you begin to worry.'],
  ['rein', 'Then we’ll sell ash.'],
  ['rein', 'Take this brooch. The cuckoo dropped it on my head while I was counting. I don’t want to know how far I would have got.'] ]);
d('charlotte_nimi', 'charlotte', { kui: { on: ['charlotte_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'seespool' } }, [
  ['charlotte', 'You come from Loojasaar. Is Ash Manor still standing?'],
  ['mina', 'It is. The baron is not.'],
  ['charlotte', 'Reinhold’s name was on every spoon there. My name was nowhere in the house. I searched every room.'],
  ['charlotte', 'Should you find yourself there again, do look at his armour. He never permitted me to clean it.'] ]);
d('charlotte_nimi_lopp', 'charlotte', { kui: { yl: 'seespool', etapp: 'charlotte' }, tahtsus: 60 }, [
  ['mina', 'There is a name on the inside of the baron’s breastplate. Over the heart, pressed in with a finger.'],
  ['charlotte', 'His own.'],
  ['mina', 'Yours.'],
  ['charlotte', 'I never looked on the inside.'],
  ['jutustaja', 'From her neck she takes a spoon with Reinhold’s name on it and puts it in the drawer with the other spoons.'],
  ['charlotte', 'I do not want the iron. I already have the name.'] ]);

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 6 on 6. peatükk, 7 pärast seda; kellel on number 6, sellel peab olema ka 7. Pilli vaikimise ja Uku jutu vahel on ikka 6: ükski ütlus (ka loendis jutud) ei tohi väita, et pill praegu mängib või keegi praegu tantsib.
   jutudSaarel[2]: kes seisab mõlemal saarel (Rein). Valib R.lugu.jutt(K, npc). „Homme“ ütlevad ainult Rein ja Uku. */
const juurde = (t, q) => { const T = L[t] = L[t] || {}; for (const id in q) T[id] = t === 'jutudPeatykis' ? Object.assign(T[id] || {}, q[id]) : q[id]; };
juurde('jutud', {
  charlotte: ['The forest ended and the sea began. The fishermen did not ask whose lady I was.', 'Today I gutted fish with a knife that has no one’s name on it. You cannot imagine how good that is.', 'Nothing is forgotten here. I remember even the things I should like to forget.',
    'At the manor I had twelve servants and not one apron. Here it is the other way round.', 'This bread is three years old and perfectly fresh. Please do not praise it.', 'I count the breaths aloud. Otherwise everyone says afterwards that they were given only two.', 'There is a cupboard in front of the window. I tell guests that it is the fashion in manors just now.'],
  ott: ['In the evening they’ll hang me. I made the hook myself. Made a proper one.', 'Laas always struck one blow too many. I struck one too few. Father put us at one anvil and the work came out exact.', 'If something creaks, bring it here. If someone creaks, take them to Ingel.',
    'Pay whenever you like. Only not in the evening. In the evening I have to go.', 'A ship makes a good roof. Keeps the water off, and its nose still points out to sea.', 'A child brought me a nail and asked if it was finished. I said a nail is finished when it holds something together.', 'I’m forging nails ahead. Then the next smith won’t have to start from nothing.'],
  hilja: ['Once the chest is empty they can’t marry me off. I sell and sell and there’s always one more at the bottom.', 'Two gloves are four thalers, one glove is four too, I won’t sell just one, the other would be all alone.', 'Mother said a bride cries before the wedding and laughs after, I laughed before and then it all got mixed up.',
    'I only talk fast so no one has time to ask me anything in between.', 'Thirty belts I wove, and with every belt I thought, I’ll think it over during the next one.'],
  kreet: ['Knitting takes two hands. Unravelling takes one.', 'Thread doesn’t lie. Pull and you’ll see.', 'You’re standing on the thread.', 'A knot isn’t evil. Someone was in a hurry, that’s all.', 'I’m unravelling a jumper. Fourth year. A sleeve is still a sleeve.',
    'If the thread pulls tight, that’s me pulling. If it doesn’t, you never wanted to come.'],
  ingel: ['Shh. … No, she’s breathing.', 'Sit. Not there, that chair creaks.', 'A wound stays exactly as it was here. So don’t get hit at all.', 'You may drink some water. Put the mug down quietly. Quieter than that.', 'Uku asks a hundred things in a row. Two of them I can answer.',
    'I brew sleeping draught by the jugful. They all drink it up, thank me and look at me with their eyes wide open.'],
  truuta: ['I have been dying for three years. On the first day they came to say goodbye. Now they come to borrow salt.', 'Ingel thinks I can’t hear. I can. She whispers very loudly.', 'My burial shirt is ready, three years in the cupboard. I expect it’s out of fashion by now.',
    'A bedtime story is a simple thing. You talk until the child is asleep. No one ever said what to do if it isn’t.', 'Ingel says the sheet is over the window because there’s a draught. Three years of draught, and the sheet has not moved once.', 'In the old days the child would fall asleep at the part where the sun gets home. I never get that far any more.'],
  uku: ['The cuckoo keeps calling my name. It just puts one letter too many in front.', 'Tomorrow I’ll be seven. Today I’ve already said that lots of times.', 'Your shadow is longer than you. So you’re that long too, only lying down.', 'The mouse behind the stove is waiting for my tooth. I keep going to tell it: not yet.',
    'Father promised to make me a willow whistle. That’s easier than shutting a door.', 'The rope man sleeps with his eyes shut. I looked from close up. That’s how it’s done.', 'I counted the waves. There were a hundred. I don’t know any more numbers, so I started again.'],
  koiemees: ['…hold the end… hold…', '…do I pull… or slacken…', '…tell Kreet…', 'The rope man sleeps standing up. The rope is in his hand, and it holds.', 'The rope man is snoring. People stand on the quay and listen to it as if it were a song.', 'The rope man smiles in his sleep. In the queue they argue about what he sees there.',
    'The butterfly is sitting on the rope man’s cap. When he draws a breath, it lifts its wings.'],
  koolmeister: ['Questions are to be asked standing up. Answers likewise.', 'The chalk never runs out. At first I was glad.', 'They know their times tables. Up to three hundred times three hundred.', 'I worked out how many hours there are in this lesson. I did not tell the children the answer.',
    'One does not begin a new chapter just before going home. That is how they came to know this one so well.', 'The fifteenth stone is for a latecomer. There is no latecomer in the timetable, but there is a stone.'],
  tanel: ['My shoes are whole. I looked. I don’t look at my feet.', 'I spent two weeks learning to dance. Mother said there was no need to be so thorough for one evening.', 'My step goes one, two, three, four. Hers went one, two, three, door.',
    'She said: for a moment. I thought I knew how long a moment was.', 'She is half a head shorter than me. I know it by my arm.']
});
juurde('jutudPeatykis', {
  charlotte: { 6: ['People say the wedding is to blame. I keep the queue and note who says it loudest.', 'I know the Uustalu tune by heart. I even know the place where the pipes draw breath.'],
    7: ['The pipes fell silent, and the queue grew twice as long. Now they believe that something can end.', 'Today someone asked me what time it was. For the first time. I did not know what to say.'] },
  ott: { 7: ['The shirt’s clean and there’s no evening. I stand a bit further from the forge now.', 'Everyone’s very kind to me now. They were before, too, but then they looked me in the eye.'] },
  hilja: { 6: ['When the pipes play, my foot taps by itself. Don’t look then.', 'You can hear the pipes even with your fingers in your ears. I tried.', 'If you see Tanel, don’t say I asked. Say I was selling. … Don’t say anything at all.'],
    7: ['You can buy a belt just for the belt now. Before, everyone bought them out of pity, I could see that.', 'It’s gone so quiet. I talk slower now, so the words last longer.'] },
  kreet: { 6: ['There’s a hammer going under the ship. I’m not listening.'], 7: ['The pipes stopped. Now you hear the hammer more.'] },
  ingel: { 7: ['Everyone talks about evening now. In my house we don’t.'] },
  truuta: { 7: ['The pipes have stopped, have they? I heard it. Old people hear silence best of all.'] },
  uku: { 7: ['Now they all say door. But no one asks whose.'] },
  tanel: { 7: ['My arm hangs at my side now. It’s odd. It doesn’t know what to do there.', 'I don’t know which foot you start with in silence.', 'I sat down for the first time. The bench had been right there all along.'] },
  rein: { 7: ['Don’t look down. I know.', 'It’s lighter walking without a shadow. I liked it heavier.'] }
});
{ const S = L.jutudSaarel = L.jutudSaarel || {}; S[2] = Object.assign(S[2] || {}, {
  rein: ['Everyone here wants to buy night. I’ve carried goods from three kingdoms, but there was never any night in the barrels.', 'I sold a man a pillow. He brought it back and said it doesn’t work.', 'They haggle for a long time here. No one’s in a hurry to get home to bed.', 'I’m going home tomorrow. See how they all went quiet? Works every time.',
    'Evening Harbour has no evening, and Päevasaar, Day Island, has exactly one day. It must have been a man from Hiiumaa who named them.', 'I don’t count the cuckoo any more. Only a little. Nine hundred and twelve.', 'The pig in a poke sells well here. At least it’s dark in the poke.'] }); }
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
