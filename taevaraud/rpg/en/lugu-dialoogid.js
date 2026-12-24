/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu-dialoogid.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: dialoogid ja külarahva lühikesed ütlused (R.lugu.dialoogid, .jutud, .jutudPeatykis, .jutudLopp).
   Dialoog: { npc, kui, tahtsus, yks, alam, read: [[rääkija, tekst]…] (kuni 6), valikud: [{ t, viib, tegu }], tegu }.
   Näita selle tegelase dialoogidest seda, mille tingimus kehtib ja tähtsus on suurim; yks: 1 näidatakse üks kord. Tegu tehakse jutu lõpus.
   alam: 1 avaneb ainult valiku kaudu. npc: 'jutustaja' avaneb objektist (paigutuse väli dialoog).
   Id lõpuga _ytle: sama lugu siis, kui Vana Päike sai oma nime juba tagasi (lõpp „ytle"): Miina räägib ja sõna on kõigil meeles, aga seda siin ei kirjutata.
   Tähtsus: 100 põhilugu, 70 esimene kohtumine, 60 kõrvallugu jätkub, 50 ese, 40 kõrvallugu algab, 30 muu, 20 meeldetuletus. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const D = L.dialoogid = {};
const d = (id, npc, o, read, valikud) => {
  const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud;
  if (q.alam && !q.kui) q.kui = { on: ['_alam'] };                       // seda lippu ei panda kunagi: alamdialoog ei tule ise ette
};

/* ================= 1. peatükk: Nimeta hauad ================= */
d('ell_tere', 'ell', { kui: { yl: 'nimeta', etapp: 'ell' }, tahtsus: 100, tegu: { lipp: 'ell_tuttav' } }, [
  ['ell', 'Step into the light. Say your name.'],
  ['mina', '{nimi}.'],
  ['ell', 'Good. Some who come here can’t say theirs any more.'],
  ['ell', 'This is the time of souls. In the old days the dead were called to the table by name and sent back by name. Now they come, but no one knows who to send away.'],
  ['ell', 'I knit their names into glove patterns. At night the patterns unravel themselves. I can’t keep up.'],
  ['ell', 'The names are in the church book. Ask the pastor where that book is. I want to know what he says to you.'] ]);
d('ell_asjad', 'ell', { kui: { on: ['ell_tuttav'] }, tahtsus: 32, yks: 1, tegu: { ava: 'mall' } }, [
  ['ell', 'If you find a thing and don’t know what it is, bring it to me. I’ll know it.'],
  ['ell', 'If a thing is cursed, I’ll take the curse off. Then some of the power goes too. Curse and power are spun from the same wool.'],
  ['mina', 'What does it cost?'],
  ['ell', 'The yarn costs. I don’t.'] ]);
d('ell_koju', 'ell', { kui: { on: ['ell_tuttav'], ei: ['lopp_anna'] }, tahtsus: 31, yks: 1 }, [
  ['ell', 'Take this nail. When you want to go home, drive it into the ground and be still.'],
  ['ell', 'I’ll be calling you in the evening anyway. Whoever is called home by name gets home.'],
  ['mina', 'And back again?'],
  ['ell', 'Iron remembers where it was driven in. From nail to nail is a short way.'],
  ['ell', 'If someone is striking you, you can’t hear me. Get away from them first.'] ]);
d('holst_tere', 'holst', { kui: { yl: 'nimeta', etapp: 'holst' }, tahtsus: 100 }, [
  ['holst', 'Ah. A new face. That’s good. A face is a good thing.'],
  ['mina', 'Where is the church book?'],
  ['holst', 'The book. Yes. Books are generally in the church.'],
  ['mina', 'Why don’t you fetch it?'],
  ['holst', 'It’s slippery on the hill. And windy. And someone has to watch the candle.'],
  ['jutustaja', 'There is a candle on the table. It is not lit.'] ],
  [{ t: 'I’ll bring you the book.', viib: 'holst_tere_2' }]);
d('holst_tere_2', 'holst', { alam: 1 }, [
  ['holst', 'It’s in the vestry. In the crypt under the church there is… the gravedigger is still there. He has not finished his work.'],
  ['holst', 'If he asks you something, don’t lie to him. I lied. I said I would write the name in later.'] ]);
d('holst_ootab', 'holst', { kui: { yl: 'nimeta', etapp: ['magi', 'haud', 'raamat', 'labidamees'] }, tahtsus: 20, yks: 1 }, [
  ['holst', 'You’re still here. So am I. We have that in common.'],
  ['mina', 'The church is on the hill?'],
  ['holst', 'It was. Beyond the farms. The book is in the vestry. We’ll talk about everything else another time.'] ]);
const RAAMAT = [['jutustaja', 'Holst takes the book in both hands, carefully, as if it were a child.'],
  ['holst', 'Peeter said the name and I began to write. Three letters. Then neither he nor I knew the fourth. We stood at the edge of the grave and looked at each other.']];
const EDASI = [{ t: 'There is something else on the first page of the book.', viib: 'holst_esileht' }];
d('holst_raamat_vaba', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', on: ['liisu_vaba'] }, tahtsus: 102 }, RAAMAT.concat([
  ['mina', 'Liisu.'],
  ['holst', 'Liisu. I christened her myself. She screamed so hard that the candles trembled.'],
  ['jutustaja', 'He picks up the quill. Then he puts the quill down. “I’ll write it tomorrow,” he says.'] ]), EDASI);
d('holst_raamat_raud', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', on: ['liisu_raud'] }, tahtsus: 101 }, RAAMAT.concat([
  ['holst', 'Did you find out what she was called?'],
  ['mina', 'The name stayed in the iron of the gravedigger’s spade.'],
  ['holst', 'Then at least it is somewhere. In my hands it was not.'] ]), EDASI);
d('holst_raamat_eitea', 'holst', { kui: { yl: 'nimeta', etapp: 'tagasi', ei: ['liisu_vaba', 'liisu_raud'] }, tahtsus: 100 }, RAAMAT.concat([
  ['holst', 'Did he tell you the name?'],
  ['mina', 'He asked me for it.'],
  ['holst', 'Yes. Me too.'] ]), EDASI);
d('holst_esileht', 'holst', { alam: 1, tegu: { lipp: 'peatykk1_labi', alusta: 'kroon' } }, [
  ['holst', 'Seven lines, all scraped away with a knife. There is more writing beneath them. It’s in the old tongue, and I can’t read that.'],
  ['mina', 'Who can?'],
  ['holst', 'Ell talks of the Serpent King’s crown. Whoever wears it can read the old writing. I am a pastor. I don’t believe in such things.'],
  ['jutustaja', 'Then he presses an old brooch into your hand. “It was given to the church. Take it away,” he says. “At night it weeps.”'],
  ['jutustaja', 'He looks towards the well. “By the way, Viiu was looking for you,” he says. “There are snakes in the well. A lot of snakes.”'] ]);

/* ---------- Esimesed kohtumised ---------- */
d('laas_tere', 'laas', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'laas_tuttav', ava: 'sepp' } }, [
  ['laas', 'Stop. Your left boot is clicking. You came from the sea.'],
  ['mina', 'How do you know?'],
  ['laas', 'The sand crunches.'],
  ['laas', 'I can’t see, but iron talks. Every piece of iron says whose hands it has been in. Some never stop telling.'],
  ['laas', 'Bring me everything you don’t wear yourself. I melt, I mend, I work patterns over again. Only don’t ask what I last saw.'] ]);
d('rein_tere', 'rein', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'rein_tuttav', ava: 'pood' } }, [
  ['rein', 'Hello, hello! Alive? Very good. I charge the living more.'],
  ['rein', 'Hiiu Rein. Salt, iron, cloth. Jokes come free with the goods. Taking money for a joke would be fraud.'],
  ['mina', 'What is a man from Hiiumaa doing here?'],
  ['rein', 'Leaving. For a whole year now. You row straight out and arrive at the same shore. I think the sea is from Hiiumaa too, it never gives anything away.'],
  ['rein', 'If you have the nerve, there’s a pig in the poke. You can’t look inside, but you may take it away.'] ]);
d('viiu_tere', 'viiu', { kui: { on: ['ell_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'viiu_tuttav', ava: 'ravi' } }, [
  ['viiu', 'Show me your hand. The other side too. Tongue. Good.'],
  ['viiu', 'I cure everything except death and stubbornness. For the first there is no medicine, and for the second no one will take it.'],
  ['viiu', 'The life draught is in the red bottle, the power draught in the blue. Don’t mix them up. Rein did.'],
  ['mina', 'What happened to him?'],
  ['viiu', 'He was quiet for two hours. Everyone had a very peaceful time.'] ]);
d('jaen_tere', 'jaen', { kui: { on: ['ell_tuttav'], ei: ['jaen_laks'] }, tahtsus: 70, yks: 1 }, [
  ['jaen', 'So you made it up here. Most do.'],
  ['mina', 'Will you take me back too?'],
  ['jaen', 'I can row. We’ll arrive right here.'],
  ['jaen', 'Last year a sheep trader wanted to go back. We rowed for three days. He paid for each day separately.'],
  ['mina', 'Where is he now?'],
  ['jaen', 'On the hill.'] ]);
d('miina_tere', 'miina', { kui: { on: ['ell_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'miina_tuttav', alusta: 'sona' } }, [
  ['jutustaja', 'A girl is sitting by the well, her fingers black with charcoal. She looks at your boots, then your face, then nods.'],
  ['mina', 'What are you called?'],
  ['jupp', 'Miina. Miina does not talk. Jupp talks.'],
  ['jupp', 'Miina gave work: take the pictures into the dark, to those who don’t see. Jupp took them. Took five.'],
  ['jupp', 'Miina sat in Jupp’s place meanwhile. The waiting did not stop.'],
  ['jutustaja', 'Miina pushes a smooth stone towards you. There is a red line on it.'] ]);
d('jupp_tere', 'jupp', { kui: { on: ['ell_tuttav'], ei: ['jupp_kaasas'] }, tahtsus: 70 }, [
  ['jupp', 'Work. Give work. Jupp is standing. Jupp does not want to stand.'],
  ['mina', 'Whose are you?'],
  ['jupp', 'Villem’s of Nurme. Master went to fetch a bucket. Said: wait here. That is work. Jupp waits.'],
  ['mina', 'For how long?'],
  ['jupp', 'A year. Four months. Three days. Waiting is the hardest work. The broom wants to sweep. The wheel wants to roll.'] ],
  [{ t: 'Come with me. Pick up money and carry goods.', viib: 'jupp_tuleb' }, { t: 'Then keep waiting.', viib: 'jupp_ootab' }]);
d('jupp_tuleb', 'jupp', { alam: 1, tegu: { lipp: 'jupp_kaasas' } }, [
  ['jupp', 'Money! Goods! That is work! Jupp does it!'],
  ['jutustaja', 'It rolls three steps, stops and turns its pot back towards the well.'],
  ['jupp', 'Miina. If master comes, show him: Jupp will be right back.'] ]);
d('jupp_ootab', 'jupp', { alam: 1 }, [
  ['jupp', 'Jupp waits. Jupp knows how. Jupp just does not want to.'] ]);

/* ---------- Kõrvallood, mis algavad 1. peatükis ---------- */
d('viiu_koputaja', 'viiu', { kui: { on: ['viiu_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'koputaja' } }, [
  ['viiu', 'You’re going to the hill. Then look at one grave for me.'],
  ['viiu', 'Every evening someone knocks at my door. Twice, quietly. The others scratch. This one knocks like someone who knows where the doorstep is.'],
  ['mina', 'Have you opened it?'],
  ['viiu', 'No. I buried my husband myself. Andres. By name, with a cross. He should be the only one on that hill who sleeps.'],
  ['viiu', 'See whether the grave is whole. That’s all.'] ]);
d('viiu_rada', 'viiu', { kui: { yl: 'koputaja', etapp: 'viiu' }, tahtsus: 60 }, [
  ['mina', 'The grave is whole. But a path leads from it straight to your door.'],
  ['viiu', 'Walked many times?'],
  ['mina', 'Every evening.'],
  ['jutustaja', 'Viiu sets the bottles in a row. Then she sets them again.'],
  ['viiu', 'Before I go to bed I say good night to him. By name. Habit. The others wander because no one calls them. He comes because I do.'],
  ['viiu', 'Take him these gloves, they were left with me. The rest I’ll say myself. That is, I won’t say it.'] ]);
d('andrese_rist', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'You hang the gloves on the cross, one on each side. Now the cross has hands.'],
  ['jutustaja', 'The gloves are warm inside.'] ]);
d('viiu_vaikus', 'viiu', { kui: { yl: 'koputaja', etapp: 'ohtu' }, tahtsus: 60, tegu: { lipp: 'koputaja_labi' } }, [
  ['viiu', 'Last night I didn’t say it.'],
  ['mina', 'Did anyone knock?'],
  ['viiu', 'No.'],
  ['jutustaja', 'She puts one bottle in the wrong place and does not correct it.'],
  ['viiu', 'That’s how it should be. I just didn’t know it would be so quiet.'],
  ['viiu', 'Take this brooch. The last wedding in the village was mine. At the bottom of a chest it warms no one.'] ]);

d('viiu_mesi', 'viiu', { kui: { on: ['viiu_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'mesi' } }, [
  ['viiu', 'I need honey for wounds. Kaarel of Männi had hives. To get away from the plague he moved up into a tree with his family and lived there all summer.'],
  ['viiu', 'In autumn he came down to ask for bread. He never went up again.'],
  ['viiu', 'When the master dies, the bees must be told. You knock on the hive and say who has died. Otherwise they go on waiting.'],
  ['mina', 'And no one has told them?'],
  ['viiu', 'By then no one was telling anyone anything. Go and tell them. Politely.'] ]);
d('manni_taru', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'You knock on the hive three times. The humming stops.'],
  ['mina', 'Kaarel of Männi is dead.'],
  ['jutustaja', 'For a while nothing happens. Then they come out, one by one, in the middle of autumn, and fly in a single line towards Plague Hill.'] ]);
d('viiu_mesi_lopp', 'viiu', { kui: { yl: 'mesi', etapp: 'viiu' }, tahtsus: 60, tegu: { lipp: 'mesi_labi' } }, [
  ['mina', 'They flew to the hill and settled on a grave without a name.'],
  ['viiu', 'Then that one is Kaarel’s. One more is known.'],
  ['jutustaja', 'Viiu writes it on the sauna wall with charcoal. There are three names there already.'],
  ['jutustaja', 'On the windowsill lies a piece of honeycomb, fresh and warm, and on it the mark of Männi farm. No one has brought them.'] ]);

d('rein_nali', 'rein', { kui: { on: ['rein_tuttav'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'nali' } }, [
  ['rein', 'Listen to this one. A Hiiumaa man goes to heaven and knocks. “Who’s there?” asks St Peter. “Priit from Hiiumaa.”'],
  ['rein', 'St Peter looks in his book and says: your time has not come yet. And the Hiiumaa man answers…'],
  ['jutustaja', 'Rein falls silent. You have never seen him silent before.'],
  ['rein', 'Priit always told the ending. That’s how we split it: I did the beginning, he did the end. The money half and half too.'],
  ['rein', 'Last November he stayed in the hold of the Hope. I was standing on deck telling a joke. I haven’t been there since. I’ve got goods to sell.'],
  ['rein', 'If you happen to be out that way, see if… Well. See.'] ]);
d('rein_nali_lopp', 'rein', { kui: { yl: 'nali', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'nali_labi' } }, [
  ['mina', 'St Peter says: your time has not come yet. The Hiiumaa man says: I know. I came to save a seat. Rein is coming later.'],
  ['jutustaja', 'Rein does not laugh.'],
  ['jutustaja', 'Then he does. For so long that Viiu comes out of the sauna to look and goes quietly back in.'],
  ['rein', '“Rein is coming later.” That’s Priit all over. Such a bad joke.'],
  ['rein', 'We shared this ring between us. You take it. I’ll keep the joke.'] ]);
d('rein_leib', 'rein', { kui: { on: ['rein_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'leib' } }, [
  ['rein', 'I’ve got flour. Three sacks. I’ve got salt. I’ve even got butter, don’t ask where from. And there is no bread.'],
  ['mina', 'Why?'],
  ['rein', 'The starter died. Without a starter you don’t get bread, you get a stone. I got three stones. I sold one to Holst.'],
  ['rein', 'The dough tub at Allika was older than the church. There the bread never went mouldy and the well never ran dry. If there’s any starter left anywhere, it’s there.'] ]);
d('leivaastja', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The tub stands at the end of the wedding table, covered with a clean cloth. The starter inside it is rising. Someone fed it yesterday.'],
  ['jutustaja', 'Behind you stands the farmwife, her hands floury. She does not come closer. “Who for?” she asks.'],
  ['mina', 'For Ell. Laas. Viiu. Rein. Holst. Miina.'],
  ['jutustaja', 'She nods at each name, as if counting spoons onto a table. Then she breaks off a piece of the starter and puts it in your hand.'],
  ['jutustaja', '“It needs feeding every day,” says the farmwife. She has been dead since August last year.'] ]);
d('rein_leib_lopp', 'rein', { kui: { yl: 'leib', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'leib_labi' } }, [
  ['jutustaja', 'Half the village stands around the oven, breathing in. Then the first loaf comes out.'],
  ['rein', 'The first slice goes to whoever brought the starter. That’s only right. In Hiiumaa they’d have sold it.'],
  ['jutustaja', 'Viiu puts the second slice on the windowsill, on the outside. No one asks who it is for.'],
  ['rein', 'Inside the starter there was a wooden mark, two waves. Allika’s. Take it before I sell it.'],
  ['rein', 'I wanted to make a joke, but my mouth is full of bread.'] ]);

d('laas_vaen', 'laas', { kui: { on: ['laas_tuttav'] }, tahtsus: 41, yks: 1, tegu: { alusta: 'vaen' } }, [
  ['laas', 'In the evenings two men argue out at the farms, one on each side of the wall. I hear every word.'],
  ['laas', 'The Karja man says Hundi stole the cow’s milk and in the end the cow. The Hundi man says the cow came home by itself. Then they start over again.'],
  ['mina', 'How long have they been arguing?'],
  ['laas', 'Sixty-five years. First the fathers, then the sons. Now the sons are dead and still arguing. By the voices you can’t tell the difference.'],
  ['laas', 'Someone drank that milk. Find out who. I’d like to sleep one night.'] ]);
d('piirikivi_kauss', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'You put the bowl on the stone. From both sides of the wall two men come and look at it.'],
  ['mina', 'It was Mai of Karja who took the milk. Every evening, to the snake. Once she took the cow along for two days.'],
  ['jutustaja', '“Our Mai?” asks one. “Your Mai,” says the other.'],
  ['jutustaja', '“Then Punik was an honest cow,” says the first. “Punik was the best cow you ever had,” says the other. “I could have said so sooner.”'],
  ['jutustaja', 'They sit down side by side on the wall. After a while one of them says: “The wall is still on my land.”'] ]);
d('laas_vaen_lopp', 'laas', { kui: { yl: 'vaen', etapp: 'laas' }, tahtsus: 60, tegu: { lipp: 'vaen_labi', anna: { mark: 'hundi' } } }, [
  ['laas', 'They went quiet. Then I heard them laugh. Then they went quiet again.'],
  ['laas', 'Strange. I listen every evening, and now there’s a hole where they were.'],
  ['laas', 'They both left their marks. If you put them in the same iron, they’ll start arguing again in there. It makes the iron angry and strong. It makes it heavier for whoever wears it.'] ]);

/* ================= 2. peatükk: Varastatud kroon ================= */
d('viiu_kaev', 'viiu', { kui: { yl: 'kroon', etapp: 'viiu' }, tahtsus: 100 }, [
  ['viiu', 'Look in the well. I threw the first snake out. The second too. At the tenth I understood that they don’t come for nothing. They are coming for someone.'],
  ['viiu', 'Two days ago a servant crawled in from the direction of the manor. A viper had bitten him. His arm is black to the elbow.'],
  ['viiu', 'I know the plague. I don’t know this poison. It doesn’t want to kill him. It is waiting.'],
  ['mina', 'What for?'],
  ['viiu', 'Ask him yourself. He told me he knows nothing. He’s a bad liar. That’s a good sign.'] ]);
d('tonis_palavik', 'tonis', { kui: { yl: 'kroon', etapp: 'tonis' }, tahtsus: 100, tegu: { lipp: 'tonis_raakis' } }, [
  ['jutustaja', 'Tõnis is lying with his face to the wall. His right hand is wrapped in linen.'],
  ['tonis', 'Don’t look at the hand. … Look, then. That is the hand that took it.'],
  ['tonis', 'Grandmother Mai told me about the Serpent King. That when he drinks milk he puts his crown down beside the bowl. Grandmother told it as a beautiful story. I listened like a thief.'],
  ['tonis', 'I brought milk. He drank. He trusted the bowl.'],
  ['mina', 'Where is the crown?'],
  ['tonis', 'In the Drowned Village, in a chest by the bell tower. Take it back to him. Grandmother gave him a name, too. Something with milk in it.'] ]);
d('tonis_ootab', 'tonis', { kui: { yl: 'kroon', etapp: ['kyla', 'torn', 'pesa', 'ussikuningas'] }, tahtsus: 20, yks: 1 }, [
  ['tonis', 'Have you been there already? … Don’t answer.'],
  ['tonis', 'In the Drowned Village every cradle knew the song where the snake drinks milk. Grandmother sang it to us too.'],
  ['tonis', 'She said that if you call the snake by his right name, he stops to listen. I only ever called him snake.'] ]);
d('holst_kell', 'holst', { kui: { on: ['tonis_raakis'], ei: ['lopp_ytle'] }, tahtsus: 45, yks: 1, tegu: { lipp: 'kell_algas', alusta: 'kell' } }, [
  ['holst', 'Are you going to the Drowned Village? There was an evening bell there.'],
  ['holst', 'When it was rung, people put down their work. I used to sit on the church steps and watch the sky turn…'],
  ['mina', 'Turn what?'],
  ['holst', 'Like that. You know. There is a word for it, I have said it from the pulpit.'],
  ['jutustaja', 'He snaps his fingers. Once, twice. Then he looks at his hand.'],
  ['holst', 'If the bell is still there somewhere, ring it. Maybe it will come back to me.'] ]);
d('raba_kella_loo', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'You strike it. The bell shudders and rings run across the bog pools. There is no sound.'],
  ['jutustaja', 'The bell does everything a bell should do. Only what it would say is missing.'] ]);
d('holst_kell_lopp', 'holst', { kui: { yl: 'kell', etapp: 'holst', ei: ['lopp_ytle'] }, tahtsus: 60, tegu: { lipp: 'kell_labi' } }, [
  ['mina', 'The bell makes no sound. The name has melted away, only the last two letters are left: H and A.'],
  ['holst', 'They were cast as a pair. The morning one is Koit. We always said them together: Koit and…'],
  ['jutustaja', 'His mouth stays open. Then he closes it like a book.'],
  ['holst', 'Three years ago I still said it. I remember that I said it. I don’t remember anything more.'],
  ['holst', 'Take the bell rope. The bell-ringer pulled it until the water came. No one woke up, and that was not his fault. One day someone has to say so out loud.'] ]);
/* Sama lugu pärast lõppu „ytle": sõna on tagasi ja kell saab hääle */
d('holst_kell_ytle', 'holst', { kui: { on: ['lopp_ytle'], ei: ['kell_algas'] }, tahtsus: 45, yks: 1, tegu: { lipp: 'kell_algas', alusta: 'kell' } }, [
  ['holst', 'There is a bell in the bog that no one has heard for three years. The evening bell of the Drowned Village. I used to sit on the church steps and wait for it.'],
  ['holst', 'We have the word now. Now I’d like to have the bell too. Find it and ring it.'] ]);
d('holst_kell_lopp_ytle', 'holst', { kui: { yl: 'kell', etapp: 'holst', on: ['lopp_ytle'] }, tahtsus: 61, tegu: { lipp: 'kell_labi' } }, [
  ['mina', 'I rang the bell. No sound came.'],
  ['holst', 'You rang it by day. It is an evening bell. Wait a little.'],
  ['jutustaja', 'The sky turns red. From the bog comes a voice, low and warm, and the whole village puts down its work.'],
  ['holst', 'The bell-ringer’s father always said that a bell listens to its name. Now it has been called again.'],
  ['holst', 'Take the bell rope. The bell-ringer pulled it until the water came. It was not his fault. Now that has been said out loud.'] ]);
d('holst_kroon', 'holst', { kui: { yl: 'kroon', etapp: 'tagasi' }, tahtsus: 100, tegu: { lipp: 'peatykk2_labi', alusta: 'hiis' } }, [
  ['holst', 'Put the crown on. Read. Quickly, before I change my mind.'],
  ['jutustaja', 'The scraped page begins to glow. The names are gone. Beneath them are four lines.'],
  ['mina', '“Seven names were here. I wrote them down, and something stirred below. I scraped them away. What they did, ask the stones in the grove.”'],
  ['holst', 'Pastor Knorr. My predecessor’s predecessor. He wrote everything down, even the place where… No. That has nothing to do with it.'],
  ['mina', 'What place?'],
  ['holst', 'Look, the candle has gone out. Go to Laas, he knows the way to the grove.'] ]);

/* ---------- Bossid: pärast võitu ---------- */
d('labidamees_teab', 'labidamees', { kui: { nimi: 'Liisu', ei: ['liisu_vaba', 'liisu_raud'] }, tahtsus: 100 }, [
  ['labidamees', 'I remember all the others. The Nurme people wanted to lie side by side. The pastor’s wife got a drier spot.'],
  ['labidamees', 'Only her… I told the pastor her name. After that neither I nor the pastor had it any more.'] ],
  [{ t: 'Tell him the name: “Liisu.”', viib: 'labidamees_vaba' }, { t: 'Leave the name in the iron of the spade and take the iron for yourself.', viib: 'labidamees_raud' }]);
d('labidamees_vaba', 'labidamees', { alam: 1, tegu: { lipp: 'liisu_vaba', anna: { mark: 'koidu' } } }, [
  ['mina', 'Liisu.'],
  ['labidamees', 'Liisu. Yes. She never came at the first call.'],
  ['jutustaja', 'He goes up the stairs. He leaves the spade behind, with the mark of Koidu farm on its handle. By the small grave someone smooths the soil once more and then falls silent.'] ]);
d('labidamees_raud', 'labidamees', { alam: 1, tegu: { lipp: 'liisu_raud', anna: { tooraine: { taevas: 1 } } } }, [
  ['jutustaja', 'You tell the name to the spade. The iron grows warm for a moment and then stays heavier than it was before.'],
  ['labidamees', 'Is she in there now?'],
  ['mina', 'The name is.'],
  ['labidamees', 'Then carry it carefully. She is six.'] ]);
d('labidamees_eitea', 'labidamees', { kui: { eiNimi: 'Liisu' }, tahtsus: 90 }, [
  ['labidamees', 'You don’t know either.'],
  ['mina', 'No.'],
  ['labidamees', 'Never mind. The pastor doesn’t know either. I’ll keep digging until someone comes who does.'] ]);
d('ussikuningas_teab', 'ussikuningas', { kui: { nimi: 'Piimasuu', ei: ['piimasuu_vaba', 'piimasuu_raud'] }, tahtsus: 100 }, [
  ['ussikuningas', 'Mai came every evening. Then she grew up and did not come any more. I washed the bowl myself.'],
  ['jutustaja', 'The crown is in your hand. The snake does not look at it. He looks at the bowl.'] ],
  [{ t: 'Give the name back: “Piimasuu. Sleep now.”', viib: 'ussikuningas_vaba' }, { t: 'Leave the name in the crown and take its power for yourself.', viib: 'ussikuningas_raud' }]);
d('ussikuningas_vaba', 'ussikuningas', { alam: 1, tegu: { lipp: 'piimasuu_vaba', anna: { mark: 'karja' } } }, [
  ['mina', 'Piimasuu. Sleep now.'],
  ['ussikuningas', 'Keep the crown. It is heavy, and I have never understood what it is good for. Leave the bowl here.'],
  ['jutustaja', 'With his nose he pushes a slanted wooden cross towards you, the mark of Karja farm. Then he curls up like a small snake under a stone. Far away in the village, Tõnis stops shivering.'] ]);
d('ussikuningas_raud', 'ussikuningas', { alam: 1, tegu: { lipp: 'piimasuu_raud', anna: { tooraine: { taevas: 1 } } } }, [
  ['jutustaja', 'You tell the name to the crown. The crown grows warm. Something long and slow moves inside it.'],
  ['ussikuningas', 'It is tight in here.'],
  ['jutustaja', 'The skin is still there, but there is no one in it any more. Far away in the village, Tõnis stops shivering.'] ]);
d('ussikuningas_eitea', 'ussikuningas', { kui: { eiNimi: 'Piimasuu' }, tahtsus: 90 }, [
  ['ussikuningas', 'What did Mai call me?'],
  ['mina', 'I don’t know.'],
  ['ussikuningas', 'Then she is really gone now. Take the crown. I have no one to wear it for.'],
  ['jutustaja', 'The poison sinks back into the ground. Far away in the village, Tõnis stops shivering.'] ]);
d('suurtamm_teab', 'suurtamm', { kui: { nimi: 'Maret', ei: ['maret_vaba', 'maret_raud'] }, tahtsus: 100 }, [
  ['suurtamm', 'They wrote about me: witch. I planted trees and watered them.'],
  ['suurtamm', 'There was a child in the court. She looked at me and told the truth. I wanted to tell her not to be afraid. I was not allowed.'] ],
  [{ t: 'Give the name back: “Maret. I will take your words to the child.”', viib: 'suurtamm_vaba' }, { t: 'Leave the name in the axe and take the iron for yourself.', viib: 'suurtamm_raud' }]);
d('suurtamm_vaba', 'suurtamm', { alam: 1, tegu: { lipp: 'maret_vaba', anna: { mark: 'pihlaka' } } }, [
  ['mina', 'Maret. I will take your words to the child.'],
  ['suurtamm', 'Tell her that she told the truth. The trees really were listening. They are listening still.'],
  ['jutustaja', 'The axes fall out of the trunk one by one, all hundred of them. On the last handle is the mark of Pihlaka farm. Then one bird sings in the grove. After a while, another.'] ]);
d('suurtamm_raud', 'suurtamm', { alam: 1, tegu: { lipp: 'maret_raud', anna: { tooraine: { taevas: 2 } } } }, [
  ['jutustaja', 'You tell the name to the axe. The blade darkens and grows heavy.'],
  ['suurtamm', 'Iron again. Always iron.'],
  ['jutustaja', 'The leaves all fall at once. It is quiet in the grove.'] ]);
d('suurtamm_eitea', 'suurtamm', { kui: { eiNimi: 'Maret' }, tahtsus: 90 }, [
  ['suurtamm', 'You don’t know what I was called either.'],
  ['mina', 'It is not in the court paper.'],
  ['suurtamm', 'Then it has turned out the way they wanted.'] ]);
d('tuhaparun_lopp', 'tuhaparun', { kui: { ei: ['reinhold_vaba', 'reinhold_raud'] }, tahtsus: 100 }, [
  ['tuhaparun', 'Excuse me. Could you tell me whose house this is?'],
  ['tuhaparun', 'It is cold here. Have I been invited? I don’t want to trouble anyone.'] ],
  [{ t: 'Tell him who he is.', viib: 'tuhaparun_vaba' }, { t: 'Say nothing and take the iron.', viib: 'tuhaparun_raud' }]);
d('tuhaparun_vaba', 'tuhaparun', { alam: 1, tegu: { lipp: 'reinhold_vaba', anna: { mark: 'tuhja' } } }, [
  ['mina', 'You are Reinhold. This is your house.'],
  ['tuhaparun', 'Reinhold. But that is a perfectly ordinary name.'],
  ['mina', 'It is.'],
  ['tuhaparun', 'What a pity. I always thought it was bigger.'],
  ['jutustaja', 'The iron goes out. For a moment the face of an old man is inside it. Then there is no one there any more, and a house mark falls to the floor, an empty square.'] ]);
d('tuhaparun_raud', 'tuhaparun', { alam: 1, tegu: { lipp: 'reinhold_raud', anna: { tooraine: { taevas: 2 } } } }, [
  ['jutustaja', 'You say nothing. He nods politely, as if you were a servant.'],
  ['tuhaparun', 'I’ll wait here. Someone is sure to come and tell me who I am.'],
  ['jutustaja', 'No one comes.'] ]);

/* ---------- Kõrvallood pärast 1. peatükki ---------- */
d('laas_solg', 'laas', { kui: { on: ['peatykk1_labi', 'laas_tuttav'] }, tahtsus: 46, yks: 1, tegu: { alusta: 'solg' } }, [
  ['laas', 'What’s that crying in your bag? Give it here. Don’t breathe.'],
  ['jutustaja', 'He holds the nameless brooch to his ear like a seashell.'],
  ['laas', 'It’s crying all right. But beautifully, like a song. Not like those up on the hill.'],
  ['mina', 'Whose was it?'],
  ['laas', 'It won’t say the name. Take it where people cry the wrong way. Let it hear them and put them right. Then bring it back.'] ]);
d('laas_solg_lopp', 'laas', { kui: { yl: 'solg', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Meelitu', lipp: 'solg_labi' } }, [
  ['mina', 'The mourners fell silent. As if someone had sung their song to the end.'],
  ['jutustaja', 'Laas puts the brooch to his ear and smiles. That does not happen often.'],
  ['laas', 'Meelitu. She taught the others to weep. Before her no one here knew how.'],
  ['laas', 'Weeping is like iron. If you stop halfway, it turns brittle.'],
  ['laas', 'On the back of the brooch is the mark of Luige farm. You did not put it there. Mourners pay when the song is right.'] ]);
d('laas_punane', 'laas', { kui: { on: ['peatykk1_labi', 'laas_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 36, yks: 1 }, [
  ['laas', 'My father taught me the colours of iron before he let me lift a hammer. White, yellow, red, black.'],
  ['laas', 'But before the black there is one more red. The last and the quietest. It had a name of its own.'],
  ['mina', 'What name?'],
  ['laas', 'The same one the sky has when the sun has already gone. Father used to say: wait until the iron is like… and point out of the door.'],
  ['jutustaja', 'He points out of the door. Outside it is grey.'],
  ['laas', 'For three years I’ve been looking for that word. Every evening I miss one blow because of it.'] ]);
d('rein_sona', 'rein', { kui: { on: ['peatykk1_labi', 'rein_tuttav'], ei: ['lopp_ytle'] }, tahtsus: 36, yks: 1 }, [
  ['rein', 'My mother always said: a Hiiumaa man works from koit…'],
  ['mina', 'From dawn?'],
  ['rein', 'From koit, yes, to the other one. The evening one. They went together like axe and handle.'],
  ['rein', 'Now there’s the handle and no axe. Or the other way round.'],
  ['rein', 'So I say a Hiiumaa man works all the time. It isn’t true, but at least all the words are there.'] ]);
d('ell_punane', 'ell', { kui: { on: ['peatykk2_labi'], ei: ['lopp_ytle'] }, tahtsus: 28, yks: 1 }, [
  ['ell', 'When I was little they called us in at night like this: come inside, the sky is already…'],
  ['ell', 'And we came. We knew what it meant. It’s getting cold and there’s porridge.'],
  ['mina', 'The sky is already what?'],
  ['ell', 'Well, red. But that red had a name, the way a cow has a name. Prettier than a cow’s.'],
  ['ell', 'In the glove I still know it. Three stitches across and that’s all.'] ]);
d('jaen_sona', 'jaen', { kui: { on: ['peatykk1_labi'], ei: ['jaen_laks'] }, tahtsus: 36, yks: 1 }, [
  ['jaen', 'In the evening I tie up the boat and say one word. It has always been done. Whoever came in from the sea said it.'],
  ['mina', 'What word?'],
  ['jaen', 'I said it for a thousand years. Now I tie up in silence.'],
  ['jaen', 'You looked to the west, said it and went indoors. It was like good night. Only not to a person.'] ]);

d('ell_mardid', 'ell', { kui: { on: ['peatykk1_labi'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'mardid' } }, [
  ['ell', 'Do you hear? Outside the gate. No bells, no song. They just stand there.'],
  ['mina', 'Who?'],
  ['ell', 'The mummers. The last time they came round was the autumn before the plague, and the whole village laughed. In the summer all eleven of them died. Now they come every evening.'],
  ['ell', 'A mummer may not step in before the first line has been sung. They have forgotten it. So have I, and that worries me.'],
  ['ell', 'Märt of Nurme was the father of the mummers. He had the words scratched inside his mask. Find that mask.'] ]);
d('mardivarav', 'jutustaja', { alam: 1 }, [
  ['mina', '“Let us in, St Martin’s mummers, mummers’ fingertips are freezing.”'],
  ['jutustaja', 'Something stirs outside the gate. Then they come in, dance around the well and scatter grain they do not have.'],
  ['jutustaja', 'Ell laughs. Rein laughs. Even Holst, a little. It lasts three breaths, and no one has heard it for two years.'],
  ['jutustaja', 'Then the mummers take off their masks and set them in a row by the gate. Behind the masks there is no one.'] ]);
d('ell_mardid_lopp', 'ell', { kui: { yl: 'mardid', etapp: 'ell' }, tahtsus: 60, tegu: { lipp: 'mardid_labi' } }, [
  ['ell', 'Eleven came in. Outside the gate I counted twelve.'],
  ['mina', 'Who was the twelfth?'],
  ['ell', 'Someone who did not know the words. It stood and listened to the others being called in. The grass in its footprints is burned.'],
  ['ell', 'Take this mask. If you ever stand outside a gate yourself, sing loudly.'] ]);
d('ell_kaksikud', 'ell', { kui: { on: ['peatykk1_labi'] }, tahtsus: 44, yks: 1, tegu: { alusta: 'kaksikud' } }, [
  ['ell', 'Look at these two gloves. The same pattern. The Saare twins, Jüri and Jaan.'],
  ['ell', 'Jaan never came back from the war. Jüri is buried here on the hill. Both names are in the book, and still these gloves unravel every night.'],
  ['mina', 'Maybe the name is wrong.'],
  ['ell', 'A name can’t be wrong. A name is… Wait. Once they both sat here and I had to guess which was which. They laughed till their bellies ached.'],
  ['ell', 'See whether anything in writing is left of them at Saare farm.'] ]);
d('saare_haud', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'On the cross it says: JÜRI. The cross is crooked. It has been set straight many times, and each time it has sunk crooked again.'],
  ['mina', 'Jaan. You are Jaan.'],
  ['jutustaja', 'The cross straightens itself. Someone sighs in the soil, as if they had finally got a boot off.'] ]);
d('ell_kaksikud_lopp', 'ell', { kui: { yl: 'kaksikud', etapp: 'ell' }, tahtsus: 60, tegu: { lipp: 'kaksikud_labi' } }, [
  ['mina', 'It was Jaan who drew the lot. It was Jüri who went to war, under his brother’s name. The one on the hill is Jaan.'],
  ['ell', 'For ten years I called him wrong. He came every time and never said anything.'],
  ['jutustaja', 'Ell swaps the gloves on the wall, left to right and right to left. The next time you look, both are whole.'],
  ['ell', 'Each of them died under the other’s name. I have no pattern for that. Their mark is two strokes. Take it and don’t part them again.'] ]);
d('holst_pruut', 'holst', { kui: { on: ['peatykk1_labi'] }, tahtsus: 40, yks: 1, tegu: { alusta: 'pruut' } }, [
  ['holst', 'In the evenings a bride stands in front of the church with a crown on her head. I expect you have seen her. Everyone has, only no one talks about it.'],
  ['holst', 'Twice I called their banns. By the third Sunday the door was shut.'],
  ['mina', 'Where is the bridegroom?'],
  ['holst', 'There is a notice in the church, it is all written there. There were many notices that summer.'],
  ['holst', 'The pulpit is still whole. If someone were to call their banns the third time. I can’t. My voice is gone.'],
  ['jutustaja', 'There is nothing wrong with his voice.'] ]);
d('kantsli_hoige', 'jutustaja', { alam: 1 }, [
  ['mina', 'For the third time of asking: Mart of Koidu and Kai of Allika. Does anyone object?'],
  ['jutustaja', 'The church is empty. No one objects.'],
  ['jutustaja', 'A shadow rises by the door. He has been waiting in here all this time, his ear against the wood.'],
  ['jutustaja', 'He was waiting inside and the bride outside. There was only a door between them.'],
  ['jutustaja', 'The door opens, though no one touches it. The bride leaves her crown on the threshold.'] ]);
d('holst_pruut_lopp', 'holst', { kui: { yl: 'pruut', etapp: 'holst' }, tahtsus: 60, tegu: { lipp: 'pruut_labi' } }, [
  ['jutustaja', 'Holst is sitting at the table. The book is open and the quill is new.'],
  ['holst', 'Mart of Koidu and Kai of Allika. Married. What day is it today?'],
  ['mina', 'No one knows that any more.'],
  ['holst', 'Then I’ll write: today.'],
  ['jutustaja', 'He writes for a long time. They are the first names in over a year.'],
  ['holst', 'Don’t tell Ell that I’m writing again. She’ll start bringing me names. … Or all right. Tell her.'] ]);
d('viiu_arst', 'viiu', { kui: { on: ['peatykk1_labi', 'viiu_tuttav'] }, tahtsus: 40, yks: 1, tegu: { alusta: 'arst' } }, [
  ['viiu', 'During the plague there was a doctor here, with a beak. For three months, I think without sleeping.'],
  ['viiu', 'He wrote everything down. Some of his patients died smiling. I want to know what medicine that was.'],
  ['mina', 'Where is he now?'],
  ['viiu', 'He was called to the manor. By then no one came back from there. Start with the hill, by the barrels of lime.'] ]);
d('viiu_arst_lopp', 'viiu', { kui: { yl: 'arst', etapp: 'viiu' }, tahtsus: 60, tegu: { lipp: 'arst_labi' } }, [
  ['mina', 'He was not a doctor. He was a ship’s cook.'],
  ['viiu', 'I know. He held a knife like a cook.'],
  ['mina', 'The prescription is this: sit down beside them, take their hand, say their name.'],
  ['jutustaja', 'Viiu writes it on a label and ties the label to an empty bottle. She puts the bottle on the shelf, among the others.'],
  ['viiu', 'There. Now we have it. Keep his beak. I would have known him without it too.'] ]);
d('jupp_syda', 'jupp', { kui: { on: ['jupp_kaasas', 'peatykk1_labi'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'syda' } }, [
  ['jupp', 'Jupp has a question. A question is not work. Jupp apologises.'],
  ['jupp', 'Holst said: a kratt has no heart. Jupp looked. In the pot there is rainwater and a frog.'],
  ['mina', 'What do you want a heart for?'],
  ['jupp', 'With a heart you wait better. Ell waits. Viiu waits. They don’t count the days.'],
  ['jupp', 'An apple has a heart. Jupp has seen it. A candle has a heart. A tree has a heart. Bring Jupp one.'] ]);
d('oun', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'Jupp puts the apple in its pot and listens.'],
  ['jupp', 'Sour. Five seeds. Does not beat.'],
  ['jupp', 'Frog ate it. Next one. Candle.'] ]);
d('kyynal', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The candle burns at the bottom of the pot. Light shines over the rim.'],
  ['jupp', 'Warm! Heart is warm! Jupp can feel it!'],
  ['jutustaja', 'The candle burns to the end. It is dark in the pot again.'],
  ['jupp', 'Heart ran out. Is that allowed?'] ]);
d('tammesyda', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The heartwood of the oak is black and heavy as iron. When Jupp puts it in the pot, it tilts to one side.'],
  ['jupp', 'Heavy heart. Stood in the tree three hundred years. That one knows how to wait.'],
  ['jupp', 'But not for whom.'],
  ['mina', 'Who are you waiting for, Jupp?'],
  ['jupp', 'Villem. Villem of Nurme. Jupp said so already.'] ]);
d('jupp_amber', 'jupp', { kui: { yl: 'syda', etapp: 'jupp' }, tahtsus: 60, tegu: { lipp: 'syda_labi' } }, [
  ['mina', 'He was already on his way back.'],
  ['jutustaja', 'Jupp takes the bucket. Turns it over. Looks under the bottom. Turns it back.'],
  ['jupp', 'Master said: I’ll bring a bucket. He did. Jupp waited right.'],
  ['jutustaja', 'It puts the bucket in the pot, next to the frog. When it rolls on, the bucket knocks against the side of the pot: clonk. Clonk. Clonk.'],
  ['jupp', 'Hear that? It beats.'],
  ['jupp', 'There was a horseshoe nail in the handle. Jupp made a ring of it. That was not work.'] ]);

/* ================= 3. peatükk: Vaikne hiis ================= */
d('laas_hiis', 'laas', { kui: { yl: 'hiis', etapp: 'laas' }, tahtsus: 100, tegu: { alusta: 'kivid' } }, [
  ['laas', 'The grove. Listen. … Can’t hear anything? That is the grove.'],
  ['laas', 'You used to hear a cuckoo from over there, two thrushes and the wind. Now it’s so quiet that I can hear where it stands.'],
  ['mina', 'Who?'],
  ['laas', 'The tree. A hundred men went to cut it down. My father made the axes. Not one was brought back.'],
  ['laas', 'There are seven stones there in a ring. Read them all, not just the last one. A stone doesn’t speak with its whole mouth.'],
  ['laas', 'And don’t talk about this where Ell can hear.'] ]);
d('ell_vaikib', 'ell', { kui: { yl: 'hiis', etapp: ['laas', 'mets', 'kohus', 'kivi', 'juured', 'suurtamm'] }, tahtsus: 30, yks: 1 }, [
  ['ell', 'To the grove? I’m not going there. I’ve got knitting to finish.'],
  ['mina', 'You have no needles in your hands.'],
  ['ell', 'Then it’s the thing I’m not knitting that isn’t finished.'] ]);
const KIVID = [{ t: 'The stones said something else too.', viib: 'ell_seitsmes' }];
d('ell_maret_vaba', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', on: ['maret_vaba'] }, tahtsus: 102 }, [
  ['ell', 'You went there.'],
  ['mina', 'The woman’s name was Maret.'],
  ['ell', 'I know. I was twelve. They asked me if she talked to trees. I said yes. I didn’t lie. That is the worst of it.'],
  ['mina', 'She asked me to tell you: you told the truth. The trees were listening.'],
  ['jutustaja', 'Ell puts her needles down. In all the time you have known her, she has never done that.'],
  ['ell', 'Fifty-nine years. … Give me some red yarn.'] ], KIVID);
d('ell_maret_raud', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', on: ['maret_raud'] }, tahtsus: 101 }, [
  ['ell', 'You went there.'],
  ['mina', 'The woman’s name was Maret.'],
  ['ell', 'I know. I was twelve and I testified against her. I didn’t lie. That is the worst of it.'],
  ['ell', 'Where is her name now?'],
  ['mina', 'In the axe.'],
  ['ell', 'Then at least it is somewhere. With me it was silent for fifty-nine years.'] ], KIVID);
d('ell_maret_eitea', 'ell', { kui: { yl: 'hiis', etapp: 'tagasi', ei: ['maret_vaba', 'maret_raud'] }, tahtsus: 100, tegu: { nimi: 'Maret' } }, [
  ['ell', 'You went there.'],
  ['mina', 'The tree asked what she was called. I did not know.'],
  ['ell', 'I knew. I was twelve and I testified against her. All these years I have known.'],
  ['ell', 'Maret. Now you have heard it. If you go back there, tell her. My legs won’t carry me that far.'] ], KIVID);
d('ell_seitsmes', 'ell', { alam: 1, tegu: { lipp: 'peatykk3_labi', alusta: 'parun' } }, [
  ['mina', 'Six went down. The seventh did not come.'],
  ['ell', 'I only knew that there were seven of them. No one knew more than that, they gave their names away, after all.'],
  ['ell', 'They put someone to sleep. Three years ago the first of my gloves began to unravel. That same spring the baron began to dig.'],
  ['mina', 'The baron is dead.'],
  ['ell', 'So they said. I knitted a glove for him. It doesn’t unravel. Someone is still reading his name, it’s everywhere, after all.'],
  ['ell', 'Ask Tõnis how to get into the house. And take this cap. The manor huntsman left it with me to mend and never came back for it. He said that with it on he began to feel sorry for the wolves.'] ]);
d('ell_kivid', 'ell', { kui: { yl: 'kivid', etapp: 'ell', ei: ['lopp_ytle'] }, tahtsus: 60, tegu: { lipp: 'kivid_labi' } }, [
  ['mina', 'On the offering stone it says that each stone gives one.'],
  ['ell', 'One what? … Wait. Look at this belt. When the story is long and the belt is short, you take only the first sign from each row.'],
  ['mina', 'And then you read them in order.'],
  ['ell', 'That way a whole tale fitted into two spans. But don’t read it to me. I’m old and I say everything out loud. Read it to the one it is meant for.'],
  ['ell', 'This stone with a hole hung over my mother’s door. Look through the hole when it seems that something is missing.'] ]);
d('ell_kivid_ytle', 'ell', { kui: { yl: 'kivid', etapp: 'ell', on: ['lopp_ytle'] }, tahtsus: 61, tegu: { lipp: 'kivid_labi' } }, [
  ['mina', 'Each stone gave one letter. The first.'],
  ['ell', 'Of course. That’s how a long story used to be knitted into a short belt: the first sign from each row. I could have told you that, but you managed by yourself.'],
  ['ell', 'This stone with a hole hung over my mother’s door. Through the hole you could see what was missing. Keep it. These days nothing is missing.'] ]);
d('laas_karjus', 'laas', { kui: { on: ['peatykk2_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'karjus' } }, [
  ['laas', 'At night a flock passes behind the village. The bells tinkle. There are no footsteps.'],
  ['laas', 'The old shepherd called his lambs by name. Now no one calls them home and they wander about.'],
  ['mina', 'What names were those?'],
  ['laas', 'People’s names. Even then it seemed strange to me.'],
  ['laas', 'He carried a stick with everything cut into it. Look in Crow Wood.'] ]);
d('karjakivi', 'jutustaja', { alam: 1 }, [
  ['mina', 'Kai. Mihkel. Ann. Little Ann. Juku. Epp. Tiit. Madli. Siim. Reet.'],
  ['jutustaja', 'Lambs come out of the mist, ten of them. Their wool is wet and their breath is warm.'],
  ['jutustaja', 'The eleventh stands at the edge of the forest. It was not called. In its place the stick says: boy without a name.'] ],
  [{ t: '“Jaagup!”', viib: 'karjakivi_lopp' }, { t: '“Laur!”', viib: 'karjakivi_lopp' }, { t: '“You come too!”', viib: 'karjakivi_lopp' }]);
d('karjakivi_lopp', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'It listens. Then it comes running. That is how you run when you have been called for the first time in your life.'],
  ['jutustaja', 'The flock goes into the forest and the bells fall silent. On the stone lies a belt that was not there before.'] ]);
d('laas_karjus_lopp', 'laas', { kui: { yl: 'karjus', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Toivelemb', lipp: 'karjus_labi' } }, [
  ['laas', 'No bells today. Where did you take them?'],
  ['mina', 'Home. Those were the names of the children who died in the winter of the famine.'],
  ['jutustaja', 'Laas says nothing. He wipes his hands on his apron, though they are clean.'],
  ['laas', 'Give me that belt. … Toivelemb. The first shepherd. He left no one behind either.'] ]);

/* ================= 4. peatükk: Mees, kes tahtis meelde jääda ================= */
d('tonis_mois', 'tonis', { kui: { yl: 'parun', etapp: 'tonis' }, tahtsus: 100, tegu: { lipp: 'tonis_moisast' } }, [
  ['tonis', 'You didn’t tell anyone what I did. Thank you.'],
  ['tonis', 'You get to the manor through the park. There are mirrors in the house. When you are alone, don’t look into them for long.'],
  ['tonis', 'The master’s name is on every door. Don’t read it aloud. He wants to be called. The more you call him, the more of him there is.'],
  ['mina', 'Then how can he be beaten?'],
  ['tonis', 'In the Ironworks there is a hall, and in the hall three plates with his name. Without them he has to remember for himself who he is.'] ]);
d('tonis_vend', 'tonis', { kui: { on: ['tonis_moisast'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'vend' } }, [
  ['tonis', 'There’s one more thing. I should have started with it.'],
  ['tonis', 'I have a brother. Juhan. He was put in the Ironworks for stealing bread. I wanted to buy him back with the crown.'],
  ['mina', 'And what happened?'],
  ['tonis', 'They brought him out. He said my name. But the voice came from the bottom of a boiler.'],
  ['tonis', 'I ran. He called after me. See if he… See if he is still calling.'] ]);
d('tonis_vend_lopp', 'tonis', { kui: { yl: 'vend', etapp: 'tonis' }, tahtsus: 60, tegu: { lipp: 'vend_labi' } }, [
  ['jutustaja', 'Tõnis reads the boiler lid. His lips move with the words. At the last line they stop.'],
  ['tonis', 'It was me who took the bread. I was wearing Juhan’s gloves, and I left them by the bread chest. He said: my gloves, I took it.'],
  ['jutustaja', 'Rein comes, puts a rusk down beside Tõnis and goes away without a word.'],
  ['jutustaja', 'Tõnis eats. For a long time, every mouthful.'],
  ['tonis', 'Keep those gloves. In the manor’s book they are the thief’s gloves. Really they are just Juhan’s.'] ]);
d('rein_vaht', 'rein', { kui: { on: ['peatykk3_labi', 'rein_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'vaht' } }, [
  ['rein', 'Siim of Rebase stands at the manor gate. He got tobacco from me and still owes me three thalers. “Tomorrow,” he said.'],
  ['rein', 'That was half a year ago. If you go through there, tell him that Hiiu Rein has not forgotten.'],
  ['mina', 'Maybe he is dead.'],
  ['rein', 'That is no excuse. Half the people here are dead and still go to work.'] ]);
d('vahtmees', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The watchman does not turn his head. Someone is breathing inside the armour, very tired. “The relief comes in the morning,” he says.'],
  ['mina', 'There will be no more mornings.'],
  ['jutustaja', '“Then I’ll wait.”'] ]);
d('koidukella_loo', 'jutustaja', { alam: 1, tegu: { lipp: 'vaht_vaba' } }, [
  ['jutustaja', 'The bell lies on the ground, tilted, but its voice is clear. It carries over the hill, over the farms and over the park.'],
  ['jutustaja', 'For a little while it is morning on the island.'] ]);
d('vahi_ryy', 'jutustaja', { alam: 1, tegu: { nimi: 'Manivald' } }, [
  ['jutustaja', 'At the gate stands the armour and there is no one in it any more. The spear is leaning against the post: the relief has come.'],
  ['jutustaja', 'Tucked in the belt, wrapped in paper, are three thalers. The paper says: FOR REIN.'],
  ['jutustaja', 'On the chest of the armour is iron older than the rest. It says: “Manivald.”'],
  ['mina', 'A single gate and a single man.'] ]);
d('rein_vaht_lopp', 'rein', { kui: { yl: 'vaht', etapp: 'rein' }, tahtsus: 60, tegu: { lipp: 'vaht_labi' } }, [
  ['jutustaja', 'Rein counts the money. One, two, three. Then he counts it again, more slowly.'],
  ['rein', 'Exactly. Wrapped in paper and everything.'],
  ['rein', 'Such an honest man. I should have just given him the tobacco. Keep the armour. I’m not putting it on, you can’t sit down in it.'],
  ['jutustaja', 'He pushes one thaler towards you. “Priit’s share,” he says. “He would have wanted two.”'] ]);
d('laas_myts', 'laas', { kui: { on: ['peatykk3_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'myts' } }, [
  ['laas', 'You have a new cap. It hums.'],
  ['laas', 'When a wolf howls, the humming gets louder. Not from fear. That is how a person hums when they see a friend.'],
  ['mina', 'The stone said: could track a wolf even in the dark.'],
  ['laas', 'Then you do it too. And look for a big boulder by the wolf cave in Crow Wood. Father said there is a picture on it.'] ]);
d('laas_myts_lopp', 'laas', { kui: { yl: 'myts', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Himot', lipp: 'myts_labi' } }, [
  ['mina', 'In the picture they walk side by side. The man’s hand is on the wolf’s back.'],
  ['laas', 'Then people told the story the wrong way round. That’s how it goes when there are many tellers and no names.'],
  ['jutustaja', 'The cap says one word. Softly, the way you call a friend.'],
  ['laas', 'Himot. Did you hear? A person doesn’t say it like that. That’s how the wolf called him.'],
  ['laas', 'A piece of stone with the mark of Kivi farm is stuck to your boot. The old man must have wanted that boulder for his wall too.'] ]);
d('holst_parun', 'holst', { kui: { yl: 'parun', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['jutustaja', 'Holst opens the last page of the book. Reads. Then looks at you.'],
  ['holst', 'This is your name.'],
  ['mina', 'Who called me?'],
  ['holst', 'The same one who calls everyone. For three years now. Ever since the baron opened the grave.'] ],
  [{ t: 'How did the baron know where the grave is?', viib: 'holst_syy' }]);
d('holst_syy', 'holst', { alam: 1, tegu: { lipp: 'peatykk4_labi', alusta: 'paike' } }, [
  ['holst', 'The church had an old chronicle. Pastor Knorr had written the place down in it too: where snow does not stay on the ground. The baron asked to see it.'],
  ['holst', 'I gave it to him. He gave the church a new roof and a brooch. I knew what he was looking for. I looked at the roof.'],
  ['jutustaja', 'This time Holst does not look away. He takes a pair of burnt gloves from between the pages and gives them to you.'],
  ['holst', 'The stone said that the seventh did not come. There is a man here who never goes further than the shore. Ask him.'] ]);
d('miina_pildid', 'miina', { kui: { yl: 'sona', etapp: 'miina', ei: ['lopp_ytle'] }, tahtsus: 60 }, [
  ['jutustaja', 'Miina lays the pictures in a row. From picture to picture the red line sinks lower. In the last one it is half under water.'],
  ['ell', 'That is not the sun that rises. It is the one that goes away.'],
  ['mina', 'What is it called?'],
  ['jutustaja', 'Miina opens her mouth. Everyone falls silent. Then she closes it and shakes her head.'],
  ['ell', 'For three days she called her mother, by name. No one answered. Ever since, she has been holding on to her words.'],
  ['jutustaja', 'Miina takes a string from around her neck. On it hangs a ring, child-sized. She puts it in your hand and points down at the ground.'] ],
  [{ t: 'Take the ring.', viib: 'miina_sormus' }]);
d('miina_sormus', 'miina', { alam: 1, tegu: { nimi: 'Unne', lipp: 'sona_labi' } }, [
  ['jutustaja', 'The ring says quietly: “Unne.” That is how a child says its name when a stranger comes to the door.'],
  ['ell', 'When you find that other word, don’t tell it to us. Tell it to the one it belongs to. No one can call themselves by name.'],
  ['jutustaja', 'Miina nods three times.'] ]);
/* Kui see lugu jäi pooleli ja Vana Päike sai oma nime tagasi, siis Miina juba räägib */
d('miina_tere_ytle', 'miina', { kui: { on: ['lopp_ytle'], ei: ['miina_tuttav'] }, tahtsus: 70, yks: 1, tegu: { lipp: 'miina_tuttav', alusta: 'sona' } }, [
  ['miina', 'Hello. I’m Miina. You’re {nimi}. I know, I was listening all the time.'],
  ['miina', 'When I didn’t talk yet, I drew five pictures and Jupp took them all over the place. Bring them back. Then I’ll give you something.'] ]);
d('miina_pildid_ytle', 'miina', { kui: { yl: 'sona', etapp: 'miina', on: ['lopp_ytle'] }, tahtsus: 61 }, [
  ['jutustaja', 'Miina lays the pictures in a row. From picture to picture the red line sinks lower. In the last one it is half under water.'],
  ['miina', 'That’s her. I drew her all the time, but no one understood. You did.'],
  ['jutustaja', 'She takes a string from around her neck. On it hangs a ring, child-sized.'] ],
  [{ t: 'Take the ring.', viib: 'miina_sormus_ytle' }]);
d('miina_sormus_ytle', 'miina', { alam: 1, tegu: { nimi: 'Unne', lipp: 'sona_labi' } }, [
  ['jutustaja', 'The ring says quietly: “Unne.” That is how a child says its name when a stranger comes to the door.'],
  ['miina', 'Hello, Unne.'] ]);

/* ================= 5. peatükk: Päikesehaud ================= */
d('jaen_seitsmes', 'jaen', { kui: { yl: 'paike', etapp: 'jaen' }, tahtsus: 100 }, [
  ['jaen', 'Yes.'],
  ['mina', 'I haven’t asked anything yet.'],
  ['jaen', 'I have known that question for a long time. The answer is “yes”.'],
  ['jaen', 'The six of them went. I was to tie up the boat. I tied it. I tied it again. Then the door was shut.'],
  ['jaen', 'Since then I don’t die. It is not a gift. It is a queue.'] ],
  [{ t: 'Why did you bring me here?', viib: 'jaen_kivid' }]);
d('jaen_kivid', 'jaen', { alam: 1 }, [
  ['jaen', 'I don’t bring anyone. It calls and I row. You are the two hundred and fourteenth.'],
  ['jaen', 'I carved the stones in the grove. I had to do something, after all. And I put one thing into them.'],
  ['mina', 'What thing?'],
  ['jaen', 'One evening I sat on the shore and understood what to call it. Everyone said that word every day. But the door was already shut.'],
  ['jaen', 'I carved it into the stones, one letter at a time, so as not to forget it. Now I no longer remember how to read them.'],
  ['jutustaja', 'He takes off his boots. His toes are white as candles.'] ],
  [{ t: 'Take the boots.', viib: 'jaen_nimi' }]);
d('jaen_nimi', 'jaen', { alam: 1, tegu: { nimi: 'Kaukomeel', lipp: 'jaen_laks', anna: { ese: 'u:kaukomeel_saapad' } } }, [
  ['jutustaja', 'The nails in the boots are sky-iron, and warm. When you take the boots in your hands, they say one word.'],
  ['mina', 'Kaukomeel.'],
  ['jaen', 'Yes. That was it. Mother used to shout it angrily. I was always somewhere else.'],
  ['jaen', 'Keep the boots. On my feet they have never got anywhere yet.'],
  ['jaen', 'I’ll come after you. This time I’ll come. Wait for me at the empty place.'] ]);
d('jaen_sulg', 'jaen', { kui: { on: ['jaen_laks'], ei: ['lopp'] }, tahtsus: 30, yks: 1 }, [
  ['jutustaja', 'Jaen stands beside the empty place, barefoot, and does not step onto it.'],
  ['jaen', 'The smallest one asked if it was dark down there. I said I’d be right there with a light.'],
  ['mina', 'And?'],
  ['jaen', 'I have the light with me. I’ve had it all along.'] ]);
d('unne_kuju', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The smallest statue is holding out its hand. In the palm is a hollow, just right for one coin.'],
  ['jutustaja', 'The hollow is full of coins. A Danish penny, the Order’s money, a Swedish öre, a Russian kopeck. Every century has been here with its own coin.'],
  ['jutustaja', 'You are not the first the boatman has sent here.'],
  ['jutustaja', 'You put your coin on top of the others. The stone hand is warm.'] ]);
d('jaen_volg', 'jaen', { kui: { yl: 'volg', etapp: 'tagasi' }, tahtsus: 60, tegu: { lipp: 'volg_labi' } }, [
  ['mina', 'There were already coins in her palm. A lot of them.'],
  ['jaen', 'Two hundred and thirteen. I gave one to everyone I brought across. All of them reached her.'],
  ['jaen', 'No one has come back to tell me that.'],
  ['mina', 'I did.'],
  ['jutustaja', 'The boatman turns one coin in his fingers for a long time before he gives it to you.'],
  ['jaen', 'The fare for the way back. I’ve never given it to anyone before. There was never any need.'] ]);
d('laas_alasi', 'laas', { kui: { on: ['peatykk4_labi', 'laas_tuttav'] }, tahtsus: 45, yks: 1, tegu: { alusta: 'alasi' } }, [
  ['jutustaja', 'Laas takes the nameless gloves in his hands and does not put them to his ear. He knows them by touch.'],
  ['laas', 'I had them on. That day. I was forging iron for the baron. The first mould was mine. I told myself that iron is iron.'],
  ['laas', 'When sky-iron turns white, there is a voice in it. Every man hears a different one. I heard my wife. Reet had been dead for two winters then.'],
  ['laas', 'I looked to see where it came from. Who wouldn’t have looked?'],
  ['laas', 'Go there and ask whose gloves these were before me. And if she is still talking, then… Just ask that.'] ]);
d('valge_raud', 'jutustaja', { alam: 1 }, [
  ['jutustaja', 'The iron is white. You put your hand in. The gloves do not burn. The iron holds your hand like a person.'],
  ['jutustaja', '“Ihalemb,” says the iron.'],
  ['jutustaja', 'Then comes another voice, tired and ordinary. That is how you call someone across a yard: “Laas, your food’s getting cold.”'] ]);
d('laas_alasi_lopp', 'laas', { kui: { yl: 'alasi', etapp: 'laas' }, tahtsus: 60, tegu: { nimi: 'Ihalemb', lipp: 'alasi_labi' } }, [
  ['mina', 'Ihalemb. The first smith.'],
  ['laas', 'A good name. … Was there nothing else?'],
  ['mina', '“Laas, your food’s getting cold.”'],
  ['jutustaja', 'Laas stands there for a long time. Then he puts out the forge, for the first time since you came here.'],
  ['laas', 'I’m going to eat.'] ]);

/* ---------- Enne viimast minekut: igaühelt paar sõna ---------- */
const ENNE = { yl: 'paike', etapp: ['sulg', 'kivid', 'tyhi', 'haud', 'vanapaike'] };
d('ell_viimane', 'ell', { kui: ENNE, tahtsus: 55, yks: 1 }, [
  ['ell', 'Wait. Tell me your name.'],
  ['mina', '{nimi}.'],
  ['ell', 'I knew it. … Say it again.'],
  ['mina', '{nimi}.'],
  ['jutustaja', 'Ell writes it in her palm with charcoal and closes her hand into a fist.'] ]);
d('laas_viimane', 'laas', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['laas', 'Your left boot isn’t clicking any more.'],
  ['mina', 'These are Jaen’s boots.'],
  ['laas', 'Then I won’t hear you when you come back. Come loudly.'] ]);
d('rein_viimane', 'rein', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['rein', 'I wanted to say something funny to you for the road.'],
  ['mina', 'Well?'],
  ['rein', 'I can’t think of anything. Come back, and I will.'] ]);
d('viiu_viimane', 'viiu', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['viiu', 'Three bottles. One for the way there, one for there, and one for the way back.'],
  ['mina', 'But what if I don’t…'],
  ['viiu', 'Three bottles. I counted them out.'] ]);
d('holst_viimane', 'holst', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jutustaja', 'Holst shows you the book. Line three hundred and thirteen is empty.'],
  ['holst', 'I’m leaving it empty. Don’t make me fill it in.'] ]);
d('tonis_viimane', 'tonis', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['tonis', 'I’m coming with you.'],
  ['mina', 'No.'],
  ['tonis', 'Good. I was hoping you would say no. I would have come.'] ]);
d('miina_viimane', 'miina', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jutustaja', 'Miina takes your hand, turns the palm up and draws a line across it with charcoal. Then she closes your fingers.'] ]);
d('jupp_viimane', 'jupp', { kui: ENNE, tahtsus: 44, yks: 1 }, [
  ['jupp', 'If you go all the way down, then who waits? Someone has to wait.'],
  ['jupp', 'Jupp waits. Jupp knows how. Jupp has practised.'] ]);

/* ---------- Viimane jutt. Kui valikuks on liideses oma vaade, võta siit read (R.lugu.lopuJutt) ---------- */
d('paike_lopp', 'vanapaike', { kui: { yl: 'paike', etapp: 'otsus' }, tahtsus: 100 }, [
  ['vanapaike', 'You came. I called many. The others ran.'],
  ['mina', 'Why did you call me?'],
  ['vanapaike', 'I was looking for my name. I tried every one I could get hold of. Yours was warm, but it did not fit me. It is yours.'],
  ['vanapaike', 'I called the stone a stone and the river a river. Every morning. No one called me, and I did not notice it until I fell.'],
  ['vanapaike', 'One word is warmer than the others. I keep it in my hand. I don’t know whose it is.'],
  ['jutustaja', 'It looks at you and waits. You have to decide.'] ],
  [{ t: 'Speak the seven names and close the grave.', tegu: { lopp: 'sulge' } }, { t: 'Give it your own name.', tegu: { lopp: 'anna' } }, { t: 'Tell it its name.', tegu: { lopp: 'ytle' } }, { t: 'I am not ready yet.' }]);
L.lopuJutt = D.paike_lopp.read;

/* ================= Esemed, mille mälestus avaneb jutuga ================= */
d('ell_paariline', 'ell', { kui: { ese: 'paariline', on: ['ell_tuttav'] }, tahtsus: 50, yks: 1 }, [
  ['ell', 'Show me. Where did you get that glove?'],
  ['mina', 'Whose is it? The other one hangs on your wall.'],
  ['ell', 'Mine. Someone has to knit mine too, and after me no one will know how. I made it in advance.'],
  ['ell', 'Then one went missing. I thought: well, you can’t go with only one glove.'],
  ['ell', 'Wear it. As long as it is on your hand, I have time.'] ]);
d('viiu_sormus', 'viiu', { kui: { ese: 'kaksantud', on: ['viiu_tuttav'] }, tahtsus: 50, yks: 1 }, [
  ['viiu', 'Where did you get that ring? Show me the inside.'],
  ['jutustaja', 'There are two names in the ring. The first is crossed out.'],
  ['viiu', 'The second is mine. The first was my sister.'],
  ['mina', 'Did Andres cross her out?'],
  ['viiu', 'She did it herself. She was already coughing, and she gave the ring back. She didn’t tell Andres why. She told me.'],
  ['viiu', 'Wear it. It’s used to being passed on.'] ]);

/* ================= Lühikesed ütlused =================
   jutud: sobivad igal ajal. jutudPeatykis: 1–5 peatükk, 6 pärast lõppu. jutudLopp: lõpu järgi (ytle, sulge, anna). Valib R.lugu.jutt(K, npc). */
L.jutud = {
  ell: ['Yarn is like talk. If you don’t hold on to the end, you don’t know where it will go.', 'The right hand knits, the left hand remembers.', 'A glove is smaller than a gravestone, but you can put it in your pocket.',
    'Whoever knows their grandmother’s name is not poor.', 'Sit down if you like. Only don’t sit on the ball of yarn.', '{nimi}. There. Today it’s still here.', 'If I say your name every time, don’t mind. It’s so that it won’t wear away.'],
  laas: ['Good iron is silent. Bad iron makes excuses.', 'Don’t stand in the doorway. It changes the wind and I miss.', 'A hammer has two voices. One is the blow, the other is what’s left after it.',
    'A knife can hear when it’s being made for bread. Then it turns out calm.', 'Where did you get that? No, don’t say. Let it tell me itself.', 'Rein walks softly when he wants to borrow something.'],
  rein: ['In Hiiumaa the wind is so strong that a dog’s bark arrives before the dog.', 'Take something. If you don’t, I’ll start to think you have money.', 'Two Hiiumaa men met. Neither said anything, because words cost. It was a very good conversation.',
    'Say something. Anything. When it’s quiet, I start listening.', 'This thing is hardly used. The previous owner didn’t have time.', 'A pig in a poke is more honest than open goods. Open goods lie to your face.'],
  holst: ['The weather is ordinary. That much I can say for certain.', 'You wanted to ask something. I have already answered the previous question.', 'There are three candles. There used to be more. There used to be more of everything.',
    'I preached for thirty years. People listened best when I fell silent.', 'If you go to the hill, then… no. Or then again, yes. No.', 'People think the pastor knows. The pastor thinks the book knows. But the book is empty.'],
  viiu: ['Drink water. Before you ask, drink water.', 'If it hurts, it’s still there.', 'I have three medicines for you. Two are bitter. The third is sleep.', 'Don’t breathe like that. Breathe like a human being.', 'The wound is clean. You are not.', 'No one is brave on an empty stomach. Only stupid.'],
  jaen: ['You again. I said the same to the last one.', 'The sea is always the same. It’s the shore that moves.', 'Everyone asks how old I am. Better ask how old the boat is. The boat is younger.', 'I once rowed a king across. He groaned all the way.',
    'On the third day everyone asks where they actually are. You are right on time.', 'The rope is tied. I checked. I’ll check again.'],
  miina: ['Miina shows you her charcoal. Then she shows you that it has run out. Then she takes another piece.', 'Miina draws your boots. Next to the left one she makes little lines: it clicks.', 'Miina puts her hands over your ears and then takes them away. She wants to know whether you can hear.',
    'Miina counts on her fingers: Ell, Laas, Viiu, Rein, Holst, Jupp. Then she points at you and raises one more finger.', 'Miina runs around the well and stops exactly where she started.', 'Miina wipes the line away with her sleeve and makes a new one. Exactly the same.'],
  tonis: ['I… it’s nothing. You go ahead.', 'Is there anything to carry? I can carry.', 'At the manor they called me “you there”. In the village they call me Tõnis. I’m not used to it yet.', 'Don’t praise me. I don’t know where to look then.',
    'Grandmother said that shame is like a fur coat. Heavy at first, and later you can’t do without it.', 'I chopped Viiu’s wood. Then I chopped Ell’s wood. Now there is no more wood.'],
  jupp: ['Work?', 'Jupp counted the stones. All there. Work is done. New work?', 'Broom sweeps. Pot boils. Wheel rolls. Jupp is three men.', 'There is a frog in the pot. Frog does not work. Jupp talks to it.',
    'Jupp picked up money. Money gives no work. Money just shines.', 'Rein said: rest. Jupp rested. How long does resting take? Jupp is done.'],
  kylamees: ['I left thirteen apples on the tree. They’re for the birds. When the birds come back.', 'The village is small but whole. That’s what I said about Nurme too.', 'It’s my turn to watch the fire at night. The fire watches back.', 'I put the plough away in the shed. Who goes ploughing without a morning?',
    'If you find something at one of the farms, take it. Only leave the threshold alone. The threshold is the home.', 'Tühja farm? I don’t remember. They were buried in our soil, that I do remember. No one has said sorry.'],
  kylanaine: ['The well has two buckets. One is my dowry, from Allika. The well there didn’t run dry even in the famine.', 'I still set three extra plates on the table. By morning the food is cold, and that’s a good sign.', 'Ell knitted me gloves. I asked why so early. She said these ones are only for my hands.', 'Don’t whistle. In the time of souls that brings someone who knows the tune.',
    'My niece was going to be married. The bread was already rising.', 'Miina eats well. Only she thanks me with a bow, like a grown-up.'],
  kylamees2: ['There are no fish. The net is whole. The sea is silent.', 'In the old days you looked to the west in the evening and knew whether to go to sea tomorrow. Now there’s nothing there to look at.', 'Toomas of Mere borrowed a knife from me. I’ll bring it back, he said. Good lad.', 'The seals leave first. Then the gulls. Then those who have sense.',
    'Jaen brought my father across when Father was a little boy. Jaen was just the same then.', 'If a boat comes back to shore by itself, don’t fall on your knees before it. Ask who let it loose.']
};
L.jutudPeatykis = {
  ell: { 1: ['At night more of them unravel than I can manage by day.', 'I knitted gloves for the Nurme people for three days. Then the blue yarn ran out.'], 2: ['The snakes won’t come near the yarn. They think it’s a relative.', 'There’s brown water coming from the well today. Good for dyeing yarn, not for drinking.'],
    3: ['I don’t talk about the grove. Let’s talk about cabbages.', 'When I was little I had a lot of ribbons. I tied them all.'], 4: ['The baron’s glove doesn’t unravel. The worst yarn, and it holds the best.', 'I’m using a lot of red yarn now. Don’t ask what for.'],
    5: ['I put water on the fire three times today. The pot was already full.', 'What were you called now… no, don’t say. I do know. I know.'], 6: ['There’s yarn and there’s time. Now I don’t know what to knit.'] },
  laas: { 1: ['You can hear a spade from the hill. Every night, steadily. He’s a good worker.', 'Your weapon is young. It hasn’t lost anyone yet.'], 2: ['Something rustles in the well. There are more of them in there than there are of us here.', 'The bog is breathing heavily today.'],
    3: ['From the forest I hear nothing. That’s worse than something.', 'My father made those hundred axes. After that he only made spoons.'], 4: ['A hammer is beating over at the manor. The water ran out long ago, but it beats.', 'If you go to the Ironworks, don’t look into the white iron. I did.'],
    5: ['Down there they’re calling me today too. I strike louder, then I don’t hear it.', 'Have you eaten? … Never mind. I just asked.'], 6: ['Listen. Wind. Just wind.', 'The hammer is light today.'] },
  rein: { 1: ['When you come back from the hill, knock three times. I don’t open for two.', 'It was a very quiet night. I talked to myself, and even I didn’t answer.'], 2: ['The snakes go a long way round my goods. I don’t know whether to be offended.', 'Today I’m selling high boots. Especially dear by the well.'],
    3: ['There are good trees in the forest. Only no one goes to fetch them.', 'When the birds fall silent, a Hiiumaa man talks. Someone has to.'], 4: ['I once sold the baron a mirror. He brought it back and said it was wrong.', 'The manor paid in silver. There was always one and the same face on the silver.'],
    5: ['If you see anything good down there, ask the price.', 'I was called last night. Three times. I answered that I’m not at home.'], 6: ['The boat went out and didn’t come back! Do you understand? It didn’t come back!', 'Tomorrow I’m going home. Tomorrow! We have a word like that again.'] },
  holst: { 1: ['The gravedigger was a good man. He always asked how tall.', 'The church is still on the hill, I suppose. I haven’t looked lately.'], 2: ['I’m reading the first page. You can read scraped places for a very long time.', 'Snakes are God’s creatures too. I’m saying this from here, from behind the door.'],
    3: ['The grove is a heathen thing. I went there once. It was beautiful.', 'Knorr wrote everything down. Sometimes that is a sin too.'], 4: ['The church roof is watertight. A very good roof.', 'The baron came to church at Christmas. He read the grave slabs, not the book.'],
    5: ['I look at that empty line and it looks at me.', 'If you talk to it, ask… ask whether it heard us.'], 6: ['I wrote ten names today. My hand hurts. It’s a good pain.', 'The book is in the church again. Or rather, the church is around the book again.'] },
  viiu: { 1: ['Rein came by. There’s nothing wrong with him. He wanted to talk.', 'The swelling goes down if you don’t argue with it.'], 2: ['Boil the well water. Twice. I picked the snakes out.', 'Tõnis is asleep. His hand is not.'],
    3: ['Tõnis is already eating by himself. He apologises before every spoonful.', 'I used to gather herbs in the grove. Now there’s nothing there that would want to help.'], 4: ['The manor people have no pulse. Iron doesn’t need one.', 'If they offer you food there, don’t take it. The name on the plate stays on your tongue.'],
    5: ['Holst was called last night. I held his hand until it passed.', 'They say it’s warm down there. A fever is warm too.'], 6: ['There’s no one to treat today. I don’t know what to do with my hands.', 'I slept the whole night. I had forgotten how long a night is.'] },
  jaen: { 1: ['The path to the village used to run somewhere else. Before that, somewhere else again.', 'Do you still have the coin? Good. Some have traded it for bread.'], 2: ['I remember that bell being cast. The copper was red and everyone fell silent.', 'The bog used to be a lake. Before the lake it was a bay. I rowed straight through there.'],
    3: ['I won’t go to the grove. There are stones there. I know how many.', 'Seven is a bad number. Six will do.'], 4: ['The baron wasn’t the first to dig. He was the first who didn’t stop.', 'Ask when you ask. I’ve had the answer ready for a long time.'],
    5: ['My toes are cold. That’s how it is when you are really going somewhere.', 'I stand here. I’m not going anywhere any more. You may come and look.'], 6: ['I know who you are. I don’t remember your name, but I remember you.', 'Now there are two of us who gave our names away. Sit in the middle.'] },
  miina: { 1: ['Miina imitates Ell: head to one side, fingers knitting. Very exactly.', 'Miina points towards the hill and shakes her head.'], 2: ['Miina draws a snake by the well. She gives the snake a smile.', 'Miina takes Tõnis some water. She puts the mug down and takes three steps back.'],
    3: ['Miina draws a bird with its beak open. Then she draws a line through the beak.', 'Miina ties a ribbon to your sleeve. With a bow.'], 4: ['Miina draws a house with many windows. In one window she puts a man and then wipes out his face.', 'Miina holds her fist tightly shut. When she opens it, there is nothing in it. She nods importantly.'],
    5: ['Miina takes your hand and does not let go for a while.', 'Miina looks out to sea. Then she looks at you as if you were the one who is late.'], 6: ['Miina is drawing. The line is still red.', 'Miina gives you a piece of charcoal. Now it is your turn.'] },
  tonis: { 1: ['I don’t know anything. Ask someone else.'], 2: ['My hand itches. Viiu says that’s good. I say it’s a punishment.', 'The snakes don’t look at me. I don’t look at them either.'],
    3: ['I took a bowl of milk to the edge of the bog. I didn’t stay to wait.', 'The well is clean now. I was the last to drink.'], 4: ['At the manor I polished spoons. The master’s name was on every spoon. In them your face was upside down.', 'At night I hear the hammer. It beats as if it were calling someone with two syllables.'],
    5: ['Is there someone alone down there? Then I understand.', 'Viiu is teaching me herbs. I put a label on every one so as not to make a mistake.'], 6: ['I brought fish. Who needs some? Everyone?', 'Last night I knocked three times. Like a living person.'] },
  jupp: { 1: ['The hill is full of holes. Jupp can fill them in. Not allowed? Jupp won’t.', 'Miina waited in Jupp’s place. Miina waited well.'], 2: ['There are snakes in the well. Jupp lifted one out. Snake lifted Jupp in.', 'Bog eats wheels. Jupp has one wheel. Jupp is careful.'],
    3: ['There are many trees in the forest. Jupp can stack them all. No? One?', 'The tree looked at Jupp’s broom. Broom is wood too. Broom went quiet.'], 4: ['Jupp’s relatives are in the Ironworks. They do not say hello.', 'Iron kratt has fire inside. No one told it what for.'],
    5: ['It’s warm down there. Frog likes it. Jupp does not.', 'Jupp is not afraid. Pot shakes by itself.'], 6: ['No work today. Jupp sits. Jupp tries. … How much longer?', 'Frog left the pot. Jupp left the lid open. Maybe it will come back.'] },
  kylamees: { 1: ['If the dog barks at night, all is well. If the dog goes quiet, we bar the door.'], 2: ['The cow won’t come to the well. She stands and looks as if I had put those snakes in there.'],
    3: ['I only took wood from the edge of the forest. I said thank you to the stump. Just in case.'], 4: ['My brother went to dig for the baron. He came back and asked politely whose house this was.'], 5: ['I counted my family today. Everyone was home. Then I counted again and said the names too.'], 6: ['I put the seed corn out in the sun. I just watched it being there.'] },
  kylanaine: { 1: ['Wash your hands when you come from the hill. And your boots. And don’t talk at table about what you saw.'], 2: ['A snake came up in the bucket and looked me in the eye. I screamed, it didn’t.'],
    3: ['Every spring my grandmother took a ribbon to the grove. She told the pastor she was going to pick mushrooms. In spring!'], 4: ['When the manor’s wagons go by, I close the shutter. There are no horses in front. They go by anyway.'],
    5: ['I baked more bread today. For your journey, and for those down there too. Someone has to feed them as well.'], 6: ['I still set three plates. Habit. But now I set a fourth one too, for you.'] },
  kylamees2: { 1: ['The Hope came ashore by herself, sails up. I hailed her. They looked back from the deck, but no one waved.'], 2: ['We used to tie up the boats by the evening bell. Now we tie them up when we remember.'],
    3: ['I don’t care for the forest. At sea at least you can see where the wave is coming from.'], 4: ['The baron ordered me to paint his name on my boat. I did. The next week the boat sank.'],
    5: ['The sea is completely smooth today. It’s that smooth when it’s listening.'], 6: ['I went to sea. Caught three flounders, and came back when I felt like it.'] }
};
L.jutudLopp = {
  ytle: {
    miina: ['“Hello,” says Miina. “Hello. Hello. Hello.” She likes that word.', '“She was different today,” says Miina. “Yesterday she was pinker.”', '“My mother’s name was Ann,” says Miina. “I say it every evening. Out loud.”',
      '“We had Linnu farm,” says Miina. “There was a bird inside the square. Now it’s back.”', '“Why is a stone a stone? Why is Rein Rein?” Miina has saved up a whole year of questions.'],
    ell: ['Only one glove unravelled today, the one without a label. I didn’t knit it again. It’s not needed any more.', 'You’re still here. That’s good. Sit down.'], laas: ['In the evenings Miina describes the sky to me. I know that colour. It’s the one I was looking for.'],
    rein: ['The axe and the handle are together again. I say that word many times a day and charge nothing.'], holst: ['I wrote that word in the book. On the first page, under the seven lines.'],
    viiu: ['Yesterday evening my apron was red. I didn’t wash it out.'], tonis: ['In the evening I stood for an hour and looked at the sky. No one sent me to work. I didn’t either.'], jupp: ['In the evening there is work: look. Jupp looks. Tomorrow does it again.'],
    kylamees: ['In the evening we all went out in front of the door. No one said let’s go. Everyone just went.'], kylanaine: ['Three plates stayed clean today, for the first time. I washed them all the same.'], kylamees2: ['I looked to the west in the evening and knew that tomorrow will be fine. It’s as simple as that.'] },
  sulge: {
    ell: ['One glove was left without a name. Three stitches. I won’t throw it away.', 'Tonight not one unravelled. I woke up anyway and counted them.'], kylamees2: ['The rope was tied with three knots. Whoever ties like that isn’t planning to come back.'], miina: ['Miina draws the line. Then she waits, as if the line were supposed to say something.'],
    holst: ['The morning bell rings again. In the evening I stand under the rope and don’t know what I am waiting for.'], laas: ['Iron is still red before it’s black, and still without a name. So be it. I miss one blow and go to bed.'], viiu: ['Now only the wind calls at night. Everyone sleeps. That’s a medicine too.'] },
  anna: {
    ell: ['Sit down, stranger. You have familiar hands.', 'I have one glove too many. I don’t know whose. I’m keeping it.'], viiu: ['Show me your hand. These wounds were bound by me. Strange. I don’t remember you.'], rein: ['You never got your joke with the goods. Or did you? I have a feeling you did.'],
    laas: ['The left boot is clicking. … I knew someone whose boot clicked.'], jupp: ['Jupp remembers. Jupp has it all written down: whoever has a track has a name. Can’t find the name. The track is there.'], holst: ['Ah. A new face. That’s good. … Have I said that to you already?'],
    tonis: ['Have we… No. Excuse me. I have a feeling that I owe you something.'], miina: ['Miina looks at you for a long time. Then she draws a line in your palm with charcoal, in exactly the same place as before.'], kylanaine: ['Sit down and eat. We always have one extra plate. It’s for whoever comes.'] }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
