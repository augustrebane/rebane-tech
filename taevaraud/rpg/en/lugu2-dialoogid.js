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
/* Rein ja Jupp on mõlemal saarel. Nende vanadel juttudel saart ei ole ja need tuleksid ette ka Päevasaarel (kõrvallugu lõpeks Viiu sauna kõrval), seega käivad need siit alates ainult Loojasaarel. */
for (const id in D) if ((D[id].npc === 'rein' || D[id].npc === 'jupp') && !D[id].alam && !(D[id].kui && D[id].kui.saar)) D[id].kui = Object.assign({ saar: 1 }, D[id].kui);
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
/* Kelle relv on tasemest kõvasti maha jäänud, sureks Kadakaväljal ikka ja jälle: ta saab uue ja joogid täis. Teised seda juttu ei näe. */
d('charlotte_relv', 'charlotte', { kui: { on: ['charlotte_tuttav'], ei: ['charlotte_relv', 'peatykk6_labi'], vanaRelv: 10 }, tahtsus: 100, tegu: { lipp: 'charlotte_relv', anna: { ese: 'relv', joogid: 1 } } }, [
  ['charlotte', 'With that weapon you will not get across Juniper Field.'],
  ['charlotte', 'A man left his here by the door and went to look at the belts. That was three years ago.'],
  ['charlotte', 'Take it. The draughts are under the counter. Take those too.'] ]);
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

/* ################# 7. peatükk: Peotäis mulda #################
   Ott ja Kreet räägivad oma loo alles siis, kui nad on tuttavad: muidu tuleks esimene kohtumine („Käe kohta ära küsi.“) pärast seda, kui käsi on juba seletatud. */
d('ott_sark', 'ott', { kui: { yl: 'muld', etapp: 'ott', on: ['ott_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'Why have you got a clean shirt on?'],
  ['ott', 'They’ll hang me in the evening. The court decided it, and I agreed. You don’t go there in a dirty shirt.'],
  ['mina', 'What for?'],
  ['ott', 'For Villu of Panga. We’d been pushing each other off the quay since we were boys, turn and turn about. This time there was a boat below.'],
  ['jutustaja', 'He picks up the hammer and puts it back in exactly the same place.'],
  ['ott', 'Kreet is his widow. Ask her what she’s got in her fist. I haven’t dared.'] ]);
d('kreet_rusikas', 'kreet', { kui: { yl: 'muld', etapp: 'kreet', on: ['kreet_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'What’s in your fist?'],
  ['jutustaja', 'Kreet looks at the fist as if it belonged to someone else.'],
  ['kreet', 'Earth. A handful. The widow throws it into the grave when the sun sets. Then he’s buried.'],
  ['mina', 'The sun didn’t set.'],
  ['kreet', 'No. The old man carries him about on Wake Hill, on his back. Won’t set him down. Says he will when Ott hangs.'],
  ['kreet', 'Go and see if he’s eaten.'] ]);
d('aadam_tere', 'aadam', { kui: { yl: 'muld', etapp: 'aadam' }, tahtsus: 100 }, [
  ['jutustaja', 'An old man walks round an open grave with a coffin on his back. Three steps, then he rests. Three steps, then he rests.'],
  ['mina', 'Kreet asks if you’ve eaten.'],
  ['aadam', 'Tell her Villu hasn’t either.'],
  ['mina', 'Why don’t you set him down?'],
  ['aadam', 'I will when Ott hangs. The rope man was holding the rope and saw it all. The court didn’t ask him.'],
  ['aadam', 'Now he’s asleep in Night Cave, under Bird Cliff. Follow the shoes.'] ]);
d('koiemees_unes', 'koiemees', { kui: { yl: 'muld', etapp: 'koobas' }, tahtsus: 100 }, [
  ['jutustaja', 'The rope man sleeps standing up, the rope in his hand. When you stay beside him, he begins to talk. He does not open his eyes.'],
  ['koiemees', '… Ott pushed him. For a laugh. Next time it would have been Villu’s turn …'],
  ['koiemees', '… there was a boat below. They looked at the water, nobody looked at the boat …'],
  ['koiemees', '… Villu was still laughing. “Tell Kreet I slipped,” he said to Ott. Then he wasn’t laughing any more …'],
  ['mina', 'Why didn’t you say so in court?'],
  ['koiemees', '… nobody asked …'] ]);
const villu = kui => [{ t: 'Villu asked Ott to say that he slipped.', viib: 'kreet_teab', kui }, { t: 'Villu slipped by himself.', viib: 'kreet_ei_usu', kui }];
d('kreet_sonad', 'kreet', { kui: { yl: 'muld', etapp: 'sonad' }, tahtsus: 100 }, [
  ['mina', 'The rope man talks in his sleep. He was on the quay that day.'],
  ['jutustaja', 'Kreet does not raise her head. The thread runs on.'],
  ['kreet', 'And what does he say?'] ], villu({ yl: 'muld', etapp: 'sonad' }));
d('kreet_teab', 'kreet', { alam: 1, tegu: { lipp: ['kreet_teab', 'villu_sonad'] } }, [
  ['jutustaja', 'The thread stops.'],
  ['kreet', 'Villu never slipped in his life.'],
  ['jutustaja', 'She says it over her shoulder, towards the smithy. The hammer is silent.'],
  ['kreet', 'Ott. Go to Father.'],
  ['ott', 'He won’t set the coffin down in the light. In your shadow he might. Stand still then, and I’ll come.'] ]);
/* Kes nii vastas, selle võitluses Ott ei tule: Kreet küsib uuesti (kreet_kysib), kuni Kirstukandja on võitmata */
d('kreet_ei_usu', 'kreet', { alam: 1, tegu: { lipp: ['kreet_ei_usu', 'villu_sonad'] } }, [
  ['kreet', 'Villu never slipped in his life.'],
  ['jutustaja', 'The fist closes tighter. She goes on unravelling, with one hand.'],
  ['kreet', 'Go, then. See that the old man doesn’t fall.'] ]);
d('kreet_kysib', 'kreet', { kui: { yl: 'muld', etapp: 'kandja', on: ['kreet_ei_usu'], ei: ['kreet_teab'] }, tahtsus: 61, teine: 1 }, [
  ['kreet', 'Who told you he slipped?'] ], villu({ yl: 'muld', etapp: 'kandja' }));

/* ---------- Kirstukandja pärast võitu. „Ma aitan“ ütleb Ott võitluse ajal; kui ta jäi hiljaks, siis siin ---------- */
const NAEL = [{ t: 'Throw the nail into the sea.', viib: 'kandja_merre' }, { t: 'Keep the nail.', viib: 'kandja_endale' }];
const LASE = [
  ['kandja', 'Let go. He won’t fall any more.'],
  ['ott', 'He asked me to say he slipped. I never told anyone.'],
  ['kandja', 'The iron nails all came out of the lid. Iron understands when someone wants to go. So I drove in a gold one.'],
  ['jutustaja', 'Aadam pulls the nail out of the lid and hands it to you. The nail is warm.'] ];
d('kandja_teab', 'kandja', { kui: { on: ['kreet_teab'], ei: ['nael_merre', 'nael_endale'] }, tahtsus: 100 }, [
  ['jutustaja', 'The coffin is down. Ott still holds the other end, as if he did not know whether he was allowed to stop.'],
  ...LASE ], NAEL);
d('kandja_hiljem', 'kandja', { kui: { on: ['kreet_teab'], ei: ['ott_tuli', 'nael_merre', 'nael_endale'] }, tahtsus: 101 }, [
  ['jutustaja', 'The coffin is already down when Ott reaches the hill. “Let me,” he says all the same, and takes hold of the other end.'],
  ...LASE ], NAEL);
d('kandja_eitea', 'kandja', { kui: { ei: ['kreet_teab', 'nael_merre', 'nael_endale'] }, tahtsus: 90 }, [
  ['jutustaja', 'The old man sits beside the coffin and looks at his feet.'],
  ['kandja', 'I set him down. Nobody said anything. My legs said it themselves.'],
  ['kandja', 'The iron nails all came out of the lid. Iron understands when someone wants to go. So I drove in a gold one.'],
  ['jutustaja', 'He pulls the nail out of the lid and hands it to you. The nail is warm.'] ], NAEL);
d('kandja_merre', 'kandja', { alam: 1, tegu: { lipp: 'nael_merre', anna: { mark: 'panga' } } }, [
  ['jutustaja', 'You throw the nail over the edge of the hill. Down below there is one small splash.'],
  ['kandja', 'Now nothing holds him any more. Only me, a little.'],
  ['jutustaja', 'He gives you a birch-bark mark that shows three steps. “That’s Panga’s,” he says. “Villu promised to cut the fourth in spring.”'] ]);
d('kandja_endale', 'kandja', { alam: 1, tegu: { lipp: 'nael_endale', anna: { ese: 'u:kirstunael' } } }, [
  ['jutustaja', 'You bend the nail round your finger. It goes easily, as if it had been waiting.'],
  ['kandja', 'Then you hold it. Someone has to have something in their hand.'],
  ['jutustaja', 'When you stand still, the nail pulls a little towards the ground.'] ]);

/* ---------- Matus ja peielaud. Teod on viimasel lehel: kes akna enne kinni paneb, saab jutu uuesti ---------- */
d('matus', 'jutustaja', { kui: { yl: 'muld', etapp: 'haud' }, tahtsus: 100 }, [
  ['jutustaja', 'The grave is in your shadow. There is no other evening on the island.'] ],
  [{ t: 'Stand still.', viib: 'matus_teab', kui: { on: ['kreet_teab'] } }, { t: 'Stand still.', viib: 'matus_eitea', kui: { ei: ['kreet_teab'] } }]);
d('matus_teab', 'jutustaja', { alam: 1, tegu: { lipp: 'villu_maetud' } }, [
  ['jutustaja', 'Ott takes one end of the coffin and Aadam the other. Six bearers were never needed.'],
  ['jutustaja', 'Kreet opens her fist. The earth is still damp.'],
  ['ott', 'It’s evening now. Here’s the rope.'],
  ['jutustaja', 'Kreet takes the rope in her lap, finds the end and starts to unravel it. With both hands.'],
  ['kreet', 'Tow always comes in handy.'] ]);
d('matus_eitea', 'jutustaja', { alam: 1, tegu: { lipp: 'villu_maetud' } }, [
  ['jutustaja', 'On one side of the grave stands Kreet, her fist closed, on the other Ott, the rope in his hands.'],
  ['ott', 'I pushed him. He asked me to tell you he slipped.'],
  ['kreet', 'Villu never slipped in his life. … Three years I’ve waited to see who would say it.'],
  ['jutustaja', 'She opens her fist. The earth is still damp.'],
  ['ott', 'It’s evening now. Here’s the rope.'],
  ['jutustaja', 'Kreet takes the rope in her lap and starts to unravel it. With both hands. “Tow always comes in handy,” she says.'] ]);
d('peied', 'charlotte', { kui: { yl: 'muld', etapp: 'peied' }, tahtsus: 100 }, [
  ['charlotte', 'Do sit. There is no queue today.'],
  ['kreet', 'Take this glove. I can’t get it straight any more.'],
  ['ott', 'Villu is buried and it’s still light. So it wasn’t because of me.'],
  ['ingel', 'It’s because of me. Someone knocked and asked if the light was a bother. I said it wasn’t.'],
  ['ott', 'Someone knocked at my door too.'],
  ['hilja', 'I was asked through the barn wall.'] ],
  [{ t: 'Who else?', viib: 'peied_veel' }]);
d('peied_veel', 'charlotte', { alam: 1, tegu: { lipp: 'peatykk7_labi' } }, [
  ['kreet', 'Three times. Very politely.'],
  ['uku', 'Me too. He’s waiting for someone. I said then there has to be a light on.'],
  ['jutustaja', 'Nobody looks at anybody. For three years each of them thought they were the only one who was asked.'],
  ['mina', 'Who is he waiting for?'],
  ['uku', 'He didn’t say. He only said it’s a long way.'],
  ['jutustaja', 'You know of one who has not reached home yet. You look into your bowl and say nothing.'] ]);

/* ---------- Muud jutud, üks kord ---------- */
d('truuta_7', 'truuta', { kui: { on: ['peatykk6_labi', 'truuta_tuttav'] }, tahtsus: 40, yks: 1 }, [
  ['truuta', 'Where were we? The sun had a home. Every evening the fire there was buried under the ash, so that there’d be something to blow on in the morning.'],
  ['mina', 'Who buried it?'],
  ['truuta', 'Whoever went to bed last. It’s the same in every house.'],
  ['ingel', 'Mother. Don’t tell it to the end.'],
  ['truuta', 'You see. He thinks that when the story runs out, so will I.'] ]);
d('uku_7', 'uku', { kui: { on: ['peatykk6_labi', 'uku_tuttav'], ei: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['uku', 'The rope man has gone. I asked where to. He said, to the evening.'],
  ['mina', 'But there is no evening.'],
  ['uku', 'There is, under the ground. They keep it there so the light won’t get at it.'] ]);
d('ott_parast', 'ott', { kui: { on: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['ott', 'I took the hook down. The lady hung a soup pot on it. Said it’s proper work.'],
  ['mina', 'And the shirt?'],
  ['ott', 'The shirt stayed on. I got used to it.'] ]);
d('kreet_parast', 'kreet', { kui: { on: ['peatykk7_labi'] }, tahtsus: 40, yks: 1 }, [
  ['kreet', 'I’m not unravelling the jumper any more. I’m knitting. There’s still thread left.'],
  ['mina', 'Who for?'],
  ['kreet', 'For Ott. He’s only got the one clean shirt.'] ]);

/* ---------- Kõrvallood ---------- */
d('jupp_saarel', 'jupp', { kui: { saar: 2, on: ['jupp_kaasas', 'peatykk6_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kott' } }, [
  ['jutustaja', 'Jupp is standing outside Ingel’s house. Seawater drips from the pot, and there is seaweed on the broom.'],
  ['jupp', 'Jupp came along the bottom. Boat takes money. Bottom does not.'],
  ['jupp', 'Too much light in the house. Jupp carries the light out in a sack. Sack full, out of the door, back again. Work!'],
  ['mina', 'Is it darker inside now?'],
  ['jupp', 'No! A hundred and eighty sacks and still light. Good work. Does not end.'],
  ['jupp', 'But where to empty the sacks? Not by the door, light goes back in. Ask Ingel.'] ]);
d('ingel_kott', 'ingel', { kui: { yl: 'kott', etapp: 'ingel' }, tahtsus: 60 }, [
  ['ingel', 'He goes back and forth here with a sack. At least he does it quietly.'],
  ['mina', 'Where can he put the light?'],
  ['ingel', 'Off Bird Cliff, into the sea. Three sacks are standing at the edge already. He doesn’t dare to empty them. The edge is high, and a wheel rolls.'] ]);
d('jupp_kott_lopp', 'jupp', { kui: { saar: 2, yl: 'kott', etapp: 'jupp' }, tahtsus: 60 }, [
  ['jupp', 'Empty? Good. Still light in the house. Work that does not end! Jupp found it!'],
  ['jutustaja', 'He picks up the sack, puts it down and stays there looking at it.'],
  ['jupp', 'Jupp wants to sit.'],
  ['mina', 'Who told you to?'],
  ['jupp', 'Nobody told. Jupp wants to.'],
  ['jupp', 'Iron is from the bottom. Three pieces. Must not be alone in the water. Take.'] ]);
d('ebba_tere', 'ebba', { kui: { on: ['peatykk6_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'uni' } }, [
  ['jutustaja', 'A woman sits at the mouth of the cave, setting shoes in a row. The toes point outwards.'],
  ['ebba', 'There’s real night down there. Whoever goes down falls asleep and doesn’t wake, because there is no morning. Someone has to look after the shoes.'],
  ['mina', 'Who have you got down there?'],
  ['ebba', 'My husband. He talks in his sleep. I can hear the voice from here, but not the words.'],
  ['ebba', 'Three years he’s been talking. And laughing. At home he’d stopped laughing.'],
  ['ebba', 'Go and listen who with.'] ]);
d('ebba_mees', 'jutustaja', { kui: { yl: 'uni', etapp: 'kuula' }, tahtsus: 60 }, [
  ['jutustaja', 'The man sleeps on his side. One arm is stretched out, as if he were leading someone by the hand.'],
  ['jutustaja', '“Don’t walk on the edge there,” he says through his sleep. “Give me your hand.”'],
  ['jutustaja', 'He listens to someone you cannot hear. Then he laughs.'],
  ['jutustaja', '“Mother is coming too. She’s just putting the shoes in a row first.”'],
  ['jutustaja', 'It is quiet for a while. “I don’t know either why it’s taking her so long.”'] ]);
d('ebba_lopp', 'ebba', { kui: { yl: 'uni', etapp: 'ebba' }, tahtsus: 60 }, [
  ['ebba', 'Well? Who with?'],
  ['mina', 'With a child. They’re walking hand in hand.'],
  ['jutustaja', 'Ebba is silent for a while. Then she turns one pair of shoes with the toes towards the cave.'],
  ['ebba', 'We had a daughter. Before all this light.'],
  ['mina', 'They ask why you’re taking so long.'],
  ['jutustaja', 'Ebba puts her own shoes beside the others. “I don’t need the sickle any more,” she says. “I’ll fall asleep without it now.”'] ]);

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 6 on 6. peatükk, 7 pärast seda, 8 pärast 7. peatükki; kellel on number 6, sellel peab olema ka 7, ja kellel 7, sellel ka 8 (kas siin või loendis jutudAsemel, mis asendab kõik vanad jutud). Pilli vaikimise ja Uku jutu vahel on ikka 6: ükski ütlus (ka loendis jutud) ei tohi väita, et pill praegu mängib või keegi praegu tantsib.
   jutudSaarel[2]: kes seisab mõlemal saarel (Rein, Jupp). Valib R.lugu.jutt(K, npc). „Homme“ ütlevad ainult Rein ja Uku. */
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
    'Father promised to make me a willow whistle. That’s easier than shutting a door.', 'I counted the waves. There were a hundred. I don’t know any more numbers, so I started again.'],
  koiemees: ['…hold the end… hold…', '…do I pull… or slacken…', '…tell Kreet…', 'The rope man sleeps standing up. The rope is in his hand, and it holds.', 'The rope man is snoring. People stand on the quay and listen to it as if it were a song.', 'The rope man smiles in his sleep. In the queue they argue about what he sees there.',
    'The butterfly is sitting on the rope man’s cap. When he draws a breath, it lifts its wings.'],
  koolmeister: ['Questions are to be asked standing up. Answers likewise.', 'The chalk never runs out. At first I was glad.', 'They know their times tables. Up to three hundred times three hundred.', 'I worked out how many hours there are in this lesson. I did not tell the children the answer.',
    'One does not begin a new chapter just before going home. That is how they came to know this one so well.', 'The fifteenth stone is for a latecomer. There is no latecomer in the timetable, but there is a stone.'],
  tanel: ['My shoes are whole. I looked. I don’t look at my feet.', 'I spent two weeks learning to dance. Mother said there was no need to be so thorough for one evening.', 'My step goes one, two, three, four. Hers went one, two, three, door.',
    'She said: for a moment. I thought I knew how long a moment was.', 'She is half a head shorter than me. I know it by my arm.'],
  aadam: ['Hush. This is a wake.', 'Kreet knitted him a jumper. Villu told me it itches. Wore it all the same.', 'He rests more than I do. It was the same at home.'],
  ebba: ['The small shoes are right at the front. That way the children will find them at once.', 'The quarryman’s shoes are up here, the quarryman is down there. The other way round would be worse.', 'I’m not asleep. I only shut my eyes now and then, to go over the shoes from memory.']
});
juurde('jutudPeatykis', {
  charlotte: { 6: ['People say the wedding is to blame. I keep the queue and note who says it loudest.', 'I know the Uustalu tune by heart. I even know the place where the pipes draw breath.'],
    7: ['The pipes fell silent, and the queue grew twice as long. Now they believe that something can end.', 'Today someone asked me what time it was. For the first time. I did not know what to say.'],
    8: ['I keep two queues now. The other is on Wake Hill, and there nobody pushes in.', 'The hook is good. So is the pot. One does not tell the guests the history of the hook.'] },
  ott: { 7: ['The shirt’s clean and there’s no evening. I stand a bit further from the forge now.', 'Everyone’s very kind to me now. They were before, too, but then they looked me in the eye.'] },
  hilja: { 6: ['When the pipes play, my foot taps by itself. Don’t look then.', 'You can hear the pipes even with your fingers in your ears. I tried.', 'If you see Tanel, don’t say I asked. Say I was selling. … Don’t say anything at all.'],
    7: ['You can buy a belt just for the belt now. Before, everyone bought them out of pity, I could see that.', 'It’s gone so quiet. I talk slower now, so the words last longer.'],
    8: ['Kreet gave me some tow. A whole rope’s worth. For lighting a fire, she said, if I ever need to.'] },
  kreet: { 6: ['There’s a hammer going under the ship. I’m not listening.'], 7: ['The pipes stopped. Now you hear the hammer more.'] },
  ingel: { 7: ['Everyone talks about evening now. In my house we don’t.'], 8: ['For three years I thought I was the only one who was asked. Now I’m cross that I wasn’t.'] },
  truuta: { 7: ['The pipes have stopped, have they? I heard it. Old people hear silence best of all.'], 8: ['They buried Villu, did they? You see. It can be done.'] },
  uku: { 6: ['The rope man sleeps with his eyes shut. I looked from close up. That’s how it’s done.'], 7: ['Now they all say door. But no one asks whose.'], 8: ['Now they don’t correct me any more. I waited a bit and then said myself that I must have got it wrong.'] },
  tanel: { 7: ['My arm hangs at my side now. It’s odd. It doesn’t know what to do there.', 'I don’t know which foot you start with in silence.', 'I sat down for the first time. The bench had been right there all along.'], 8: ['Yesterday I carried the bread up Wake Hill. Here yesterday is today too, but the bread was heavy.'] },
  rein: { 7: ['Don’t look down. I know.', 'It’s lighter walking without a shadow. I liked it heavier.'], 8: ['Nobody asked me. I would have asked for money.', 'Don’t look down. I know.', 'It’s lighter walking without a shadow. I liked it heavier.'] }      // tema vari seisab ikka kail
});
/* Kelle vanad jutud (rippumine, rusikas, harutamine, magamine kail) ühel hetkel enam ei kehti: number asendab alates sellest peatükist kõik eelmised. Valib L.jutt */
juurde('jutudAsemel', {
  aadam: { 8: ['My hands are empty. I put the hat between them, so they don’t go looking.', 'My back is straightening up by itself. I never asked it to.'] },
  ott: { 8: ['I’m forging nails. Iron ones.', 'A ship makes a good roof. When evening comes I’ll go to bed now, not up that hill.', 'Aadam came by. Sat for an hour without a word and then said that the fourth step is waiting.', 'Laas always struck one blow more. I struck one less. Now I strike it right.'] },
  kreet: { 8: ['I’ve got two hands now. The other one is still stiff.', 'With two hands a curse comes undone faster. I charge the same.', 'Ott has a broad back. It takes a lot of thread.', 'Somewhere the thread has another end. I’m not in a hurry.'] },
  koiemees: { 7: ['…hold the end… hold…', 'The rope man sleeps standing up. There’s plenty of room to lie down here, but then the rope would go slack.', '… is anyone coming … someone will …'] }
});
{ const S = L.jutudSaarel = L.jutudSaarel || {}; S[2] = Object.assign(S[2] || {}, {
  rein: ['Everyone here wants to buy night. I’ve carried goods from three kingdoms, but there was never any night in the barrels.', 'I sold a man a pillow. He brought it back and said it doesn’t work.', 'They haggle for a long time here. No one’s in a hurry to get home to bed.', 'I’m going home tomorrow. See how they all went quiet? Works every time.',
    'Evening Harbour has no evening, and Päevasaar, Day Island, has exactly one day. It must have been a man from Hiiumaa who named them.', 'I don’t count the cuckoo any more. Only a little. Nine hundred and twelve.', 'The pig in a poke sells well here. At least it’s dark in the poke.'],
  jupp: ['Light weighs nothing. Jupp still carries it with both hands.', 'There is order on the seabed. Anchors in a row. Jupp did it.', 'The drowned asked if it was evening yet. Jupp said: work.', 'Shadows are stuck here. Jupp’s is not. Jupp’s shadow has work.'] }); }
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
