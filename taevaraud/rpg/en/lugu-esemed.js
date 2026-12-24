/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu-esemed.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: esemete lood (R.lugu.esemed, .komplektid, .talud).
   Iga nimega ese räägib kolmes osas: esimene uudistab, teine süveneb, kolmas murrab südame või üllatab.
   Teise ja kolmanda osa avab tegu failist loot-nimega.js (teod); siin on see iga eseme kommentaaris, sest kolmas osa vastab teole.
   Osa lugusid jätkub mitmes esemes: väravakang, kirikuukse laud ja andmata pruudikroon räägivad ühest ja samast uksest.
   Talude vihjed vastavad sidemetele failis loot-andmed.js (väli miks). */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const E = L.esemed = {};

/* ================= Koodid ja vikatid ================= */
E.viimanerehi = [ // rehering · kaksteist vastast kümne sekundiga
  'When the farmwife came to the barn in the morning, the grain was threshed and winnowed. The barn-man sat with the flail across his knees, and he was cold.',
  'The woman who washed the dead said the man had been dead since evening.',
  'The neighbours had heard a steady thudding all night. There was bread for everyone that winter except the one who had threshed it.'];
E.naljakoot = [ // ilma joogita · boss viimase eluga
  'In the famine winter empty straw was threshed with this flail. The neighbours were meant to hear that here there was still something to thresh.',
  'The neighbours heard. They made the same sound in their own barn.',
  'In spring both set out at once to help the other and met in the middle of the road. Each had the last crust under their arm.'];
E.varavakang = [ // krüptis · pihta saamata
  'The church door was held shut with this bar. The sick were inside, the village was outside.',
  'For three nights one man stood with his back to the door. He let no one relieve him.',
  'On the third night there was soft knocking from inside, twice and then once more. That was how his son always knocked.'];
E.kuuniitja = [ // kupjad · viisteist vastast kaheksa sekundiga
  'Six days a week he mowed the manor’s hay. His own he mowed when the moon rose.',
  'In the morning the overseer saw tracks in the dew and asked who had not slept that night. The whole village yawned.',
  'In his last summer the village mowed his hay in a single night. By then he was lying in a fever and thought it was rain.'];
E.naabrivikat = [ // kuluta taalreid · eliidid
  'Borrowed for one day. That day has not ended yet.',
  'On the handle there are two house marks, the second cut over the first. Whoever cut it never slept well again.',
  'When he took the scythe back at last, there was no one left to give it to. He mowed the yard and set the scythe beside the door.'];

/* ================= Kirved ja mõõgad ================= */
E.esimenekirves = [ // täppislöögid · Suur Tamm võidetud
  'A hundred men stood in the grove and looked at the ground. Then the axe was given to one of them and he was told: you first.',
  'He struck with all his strength, so that no one would see how little he wanted to.',
  'Under the tree were his sister’s ashes. The blow went so deep that he could put his mouth to the crack and say he was sorry.'];
E.joululihunik = [ // loomad · mesikäpad
  'The village butcher sharpened his axe all through Advent. By Christmas the axe and the pig were ready, only the butcher was gone.',
  'The pig’s name was Christmas. That way you could ask every day whether Christmas had eaten yet.',
  'The pig still lives in the forest. Bears keep away from it, because it walks up to everyone and waits to be scratched behind the ear.'];
E.nekrutimook = [ // koolnud musketärid · Rebase märk
  'In the war the man had no name, he had a number. Eighteen. It is stamped into the hilt.',
  'When Mart of Tammiku got home, he stood outside the door for two days. He was waiting for his mother to call him by name. His mother had died in August.',
  'On the third day his brother’s wife, Leenu of Rebase, found him there. “Mart, come and eat,” said Leenu. Then he came.'];
E.auvolg = [ // põiked · Tuhaparun võidetud
  'The baron won eleven duels with this sword. His opponents got ten thalers beforehand and bandages afterwards.',
  'The twelfth man did not take the money. At the tenth pace he turned round and went home, for a son had been born to him a week before.',
  'The baron forgot his father and his wife. The man who turned round he remembered to the end.'];

/* ================= Kilbid ================= */
E.kirikulaud = [ // tõrjed · kaksteist kirja loetud
  'A piece of the church door. On the outside it is smooth. On the inside it is not.',
  'On the first night there was scratching. On the second night there was pounding. On the third night there was writing.',
  'Whoever has read many letters can read scratches too. It says here: FATHER, DON’T OPEN IT.'];
E.pajakaas = [ // joogid · raudkratid
  'There was one whole pot in the village, and twenty families. The lid went ahead and clattered: that was how people knew the soup was coming.',
  'Everyone put in what they had. In the last week that was water and one swede, which was boiled for five days.',
  'The pot was taken to the Ironworks and cast into a kratt. In the evenings that kratt clangs itself on the chest and waits for someone to come with a bowl.'];
E.paadipohi = [ // külm · Mere märk
  'Three men went to sea in the third boat. What came back was the bottom of the boat with one man on it.',
  'It was the father. He had tied his sons to himself with a rope. The knots were whole.',
  'The rope had been cut, at the sons’ end. Toomas had a borrowed knife with him.'];

/* ================= Vibud, ammud, püssid, nuga ================= */
E.hundiema = [ // kaksiknool · libahundid
  'The string is wolf sinew. There were three cubs in the den, and the hunter left them there, because he could not bring himself to do more.',
  'At night the string began to sound by itself. Then the cubs came under the window and sat there quietly.',
  'The hunter brought them meat for three winters. When he fell ill himself, they carried it to him.'];
E.leinavibu = [ // koolnud · hüüa bossi nimepidi
  'One arrow was shot over every fresh grave, so that the soul would know which way to go.',
  'In the plague summer the arrows ran out in the third week. After that only the string was drawn.',
  'The archer said the name of the dead each time. An arrow is wood and can miss. A name does not.'];
E.tuulekasi = [ // kaugelt · tuulispasad
  'The hunter went out into the open to ask the wind. The bow was found on a fence, its string still trembling.',
  'He could shoot so far that he had to ride after the arrow on horseback. After his last arrow he went on foot.',
  'If you hit the whirl, sometimes an old glove falls out of it. They all belong to the same man, and they are all warm.'];
E.kellameheamb = [ // uimastus · uppunud külas
  'The bolts are cast from a shard of the church bell. Every one of them remembers how to call people together.',
  'The bell-ringer made the crossbow when the bell fell silent. He still wanted to tell someone something.',
  'He shot one bolt into the water above the drowned village. Down below there was a single chime, very clear, and for a moment all the windows turned white.'];
E.kolmemehe = [ // eliidid · bossid
  'The crossbow has three pairs of handles. Two pairs are tied shut with rags.',
  'The third man learned to draw it alone. It cost him a whole winter and one shoulder.',
  'Before every shot he still asked: “Ready, Peet? Ready, Laur?” And waited before he let fly.'];
E.viimanerootslane = [ // põiked · kakskümmend kirja loetud
  'The soldier was left behind by his regiment. The first word he learned here was “bread”.',
  'The second was “thank you”. The third was “don’t shoot”.',
  'When his own people finally came for him and asked where he was from, he answered in our language: “From here.”'];
E.hobenoobi = [ // taalrid · peegelneiud
  'When the bullets ran out, coat buttons were fired. The coat had sixteen of them, all silver.',
  'The owner was a precise man and worked out the price of every shot. In the end it was cheaper to run.',
  'The sixteenth button he did not fire. His wife had sewn it on, with white thread and a little crooked.'];
E.rebasehammas = [ // püünised · Tammiku märk
  'The wedding knife of Leenu of Rebase. The wedding bread was cut with it for three days.',
  'When the conscripts’ cart was coming, Leenu dug three holes in the road at night and cut the horse’s harness. The cart was half a day late.',
  'In that half day Hans had time to cut the Tammiku mark into the handle of the knife. Leenu did not tell him that it was upside down.'];

/* ================= Saud ja sirbid ================= */
E.pihlakakepp = [ // piksenool · hiies
  'The court took everything from the family: the cow, the plough, the spoons. The staff was left in the corner, because the judge took it for a broomstick.',
  'There is a notch on the staff for each member of the family. The darkest is the daughter’s. Lightning struck there once, and the daughter only laughed.',
  'In the grove the dry staff fills with berries. Some bird takes one and does not sing. But it takes it.'];
E.rehetuli = [ // süüta · viisteist vastast kümne sekundiga
  'One spark jumped from the end of a splint into the straw. By morning all that was left of the farm was the stove and that same spark.',
  'The farmwife carried the spark to the neighbour’s in a pot. The neighbour asked if she really wanted that in a hearth again. “Where else would I get fire?” said the farmwife.',
  'All the stoves now burning in Koidu village have been lit from that spark.'];
E.raastaalune = [ // jääta · pihta saamata
  'Someone stood under the eaves all winter and did not knock. His face stayed in the icicles.',
  'The farmwife saw him from the window every day. She thought the man was waiting for someone else.',
  'In spring, when the icicles melted, a quiet voice was heard from under the eaves. All winter he had been practising how to say “hello”.'];
E.karjusekepp = [ // koerad ja hundid · Karja märk
  'The shepherd knew the name of every sheep. If he said one wrong, no one came.',
  'He did not strike the wolf. He read it the names of the sheep, and the wolf could not eat anyone it already knew.',
  'In the famine winter eleven children died in the village. In spring eleven lambs were born, and the shepherd did not have to think up new names.'];
E.kolmussi = [ // rästikud · Ussikuningas võidetud
  'A witch boiled the staff with three vipers, so that the staff would become wise. The vipers got the staff.',
  'The fourth viper came to see what had become of the others. It sat beside the pot until morning.',
  'The fourth was the smallest. It became king, because there was no one else left.'];
E.kuusirp = [ // ravi · virvatuled
  'The healer gathered herbs only at night. By day the sick would have seen that it was common nettle.',
  'The nettle helped. It also helped that someone had stayed up all night for them.',
  'Once she lost her way in the bog. The will-o’-the-wisps brought her home, for among them were three she had not been able to heal.'];
E.ammaemand = [ // tasemed · nelisada hinge teele
  'Four hundred navel cords were cut with this sickle. The midwife told the child its name before it had time to cry.',
  'Whoever got muddled later in life came to her and asked who they were. The midwife never had to think.',
  'In the plague summer she walked those four hundred roads again. She told everyone their name as they left, too.'];

/* ================= Raamatud ja laternad ================= */
E.veeraamat = [ // uppunud · viissada oskust
  'The prayer book was under water for nine weeks. The ink ran and set itself in new rows.',
  'The old prayers began with the word “give”. The new ones begin with the word “take”.',
  'One page stayed dry. On it is a child’s hand: please make the pastor speak briefly today.'];
E.mustraamat = [ // needmine · eliidid
  'The writer’s name has been scratched off the cover. The scratcher left his own name there.',
  'In the book there are seventy curses, and beside each is written what it cost the writer. The price of the first was a tooth.',
  'The price of the last was a name. The scratcher and the writer were the same man.'];
E.laevalatern = [ // kirstud · näkid
  'The ship went down with its lantern burning. For three nights the fishermen saw a light on the seabed.',
  'The lantern-keeper stayed on the ship. Someone had to hold the light until the others got into the boats.',
  'On the fourth night he blew out the lantern himself. His wife was standing on the shore and would not have gone home otherwise.'];
E.virvalatern = [ // virvatuled · neli tuhat sammu
  'A child caught a will-o’-the-wisp in a lantern and promised to let it go as soon as he had shown it to Mother.',
  'It was a long way home. The child asked where the little light came from. It said that it had once gone to fetch fire for its mother and lost its way.',
  'Mother looked at the little light for a long time. “Look, Juku,” she said then, “you did bring the fire after all.”'];

/* ================= Peakatted ================= */
E.pruudikroon = [ // pihta saamata · abielu side
  'The bride got as far as the church door. The door was shut, and a man with a bar stood in front of it.',
  'They stood there side by side for three days. The man said nothing and the bride did not ask. Each had someone behind the door.',
  'It was the same person. The man’s son, the bride’s bridegroom.'];
E.kolmetalve = [ // külm · kolm taset
  'For three winters this cap did not come off. The first winter it could not, the second winter he did not dare, the third winter the man no longer remembered that it was there.',
  'It was warm under the cap. Three mice lived there, and the man talked to them.',
  'In spring the cap was found in a willow bush, full of hay. The man was gone, but he had made a bed for the mice.'];
E.katkunokk = [ // rotid · mürgita
  'The beak is full of herbs that did not help. At the very bottom are pepper and bay leaf.',
  'The sick said the doctor smelled of onions. That was how they knew he had come, even when their eyes could no longer see.',
  'He did not know the name of a single disease. The names of the sick he knew, every one.'];
E.mardimask = [ // taalrid · ehmata
  'The mask laughs. The wearers changed, but the laugh beneath it was the same every year.',
  'Every farm gave something: apples, sausages, a kopeck. The last sack was never shared out and still stands full.',
  'A mummer has to give people a fright, so that evil leaves the house. That year everyone laughed so hard that no one noticed whether it left.'];
E.hundinahk = [ // loomad · muutu hundiks
  'The master of Hundi farm put it on as a joke. No one laughed.',
  'At night the neighbours heard howling, and in the morning they counted their sheep. The sheep were always all there.',
  'He ran through the village to see whether anyone would know him. Only his dog did.'];
E.ussikroon = [ // viisteist kirja loetud · hüüa Ussikuningat nimepidi
  'Whoever wears the crown can read the old writing and hear what the snakes think of them.',
  'The old writing has no word for “king”. It says “the one who waits by the bowl”.',
  'Scratched inside the crown in a child’s hand: BELONGS TO PIIMASUU. IF FOUND, BRING BACK.'];

/* ================= Rüüd ================= */
E.surisark = [ // koolnud · sure selles
  'A burial shirt was sewn in good time, and by yourself. On this one the name was never sewn, and the needle is still in it.',
  'The dead look at the place for the name and nod. They think you just ran out of time.',
  'Now you know. Whoever sewed it left the name off on purpose: once it was finished, that would be that.'];
E.vahtmeister = [ // kolmsada hoopi · neljakümnes musketär
  'There were forty men in the watch. The sergeant stood on when there were thirty, when there were ten and when there was one.',
  'The armour has three hundred dents. There is not one on the back.',
  'Every evening he held roll-call. He called out all forty names and each time answered himself: “Present.”'];
E.pahupidi = [ // metsas · halvad mõjud heaks
  'If you lose your way in the forest, turn your coat inside out. Then the forest does not recognise you and lets you go. This man did.',
  'The forest let him go. At home his wife shut the door: she does not let strangers in.',
  'He sat down on the step, turned the coat right side out and knocked again. His wife had known him at once. She only wanted him to notice it himself.'];
E.hirmutis = [ // kaarnad · löö paigalt
  'The farmer gave the scarecrow his Sunday coat and went for the doctor.',
  'The ravens sat on the scarecrow’s shoulders and watched the road. They were waiting too.',
  'In autumn the field had been harvested and the sheaves were on the drying rack. The scarecrow stood in the same place. The back of the coat was wet with sweat.'];
E.tuhakuub = [ // põlemine · Rauakojas
  'The ironworks boy slept in front of the furnace, because everywhere else was cold. The coat learned to bear fire before he did.',
  'The fire did not touch him. Every evening he gave it a piece of his bread.',
  'When it was his turn to go into the mould, all the furnaces went out at once. In the dark he got away through a window.'];

/* ================= Kindad ================= */
E.paariline = [ // räägi Elliga · kolm vägevat sõrmust
  'One glove, for the left hand. The right one hangs on Ell’s wall, and the pattern is the same.',
  'At the wrist it says: ELL. She knitted her own gloves in advance, because after her no one will know how.',
  'At the ring finger a wider place was left. Ell waited thirty years for that ring and then knitted the place shut.'];
E.seitsmestytar = [ // seitse vastast seitsme sekundiga · Kadaka märk
  'Six sisters got gloves before her. Hers she knitted from everyone else’s yarn ends.',
  'That is why every finger is a different colour. When she danced, you could see from afar whose hand it was.',
  'In the plague summer the sisters put their own gloves on those for whom there was no shroud. The youngest one’s pair was left over. There was no one left to put them on her.'];
E.vargakapp = [ // kirstud · täppislöögid
  'In the manor’s book it says: Juhan, thief. Gloves as evidence.',
  'In the palm of the glove is a silver thaler. Juhan was saving them to buy himself and his brother free. The manor said the money was the manor’s anyway.',
  'The gloves were found by the bread chest. It was his brother who took the bread. He was cold, and Juhan had lent him his gloves.'];
E.jaasormed = [ // jääta · näkid
  'The man went on sitting by the hole in the ice even when it had frozen over. The line was still in his hand.',
  'There were four mouths to feed at home, and he had not caught a single fish. He did not want to go and say so.',
  'In spring, when the ice went, there was a pike on the line, longer than a man. The nix had hung it there.'];

/* ================= Saapad ================= */
E.viimanesonum = [ // viis tuhat sammu · kaheksa paika
  'The boy ran from farm to farm shouting that the plague was coming. Doors were shut. On him too.',
  'In the leg of the boot is a letter he was given at the first farm. He did not read it, because it was not for him.',
  'The letter says: “Whoever lets this boy in gets my horse.”'];
E.yleveekaija = [ // kolmsada sammu vee peal · mudakollid
  'The bog-keeper crossed water as if it were his own yard. When asked how, he answered: “Quickly.”',
  'The bog owed him something. He had once pulled out a cow that the bog did not want either.',
  'One evening he stopped in the middle of the water and looked at the sky. No more was needed.'];
E.kolmood = [ // põiked · keerised
  'They said the plague does not come to those who dance. At the swing they danced for three nights. On the third night only one was dancing.',
  'The fiddler left on the very first night. She still heard the tune.',
  'She never did fall ill. She just did not know how to stop when no one claps any more.'];
E.raudkannad = [ // neli tuhat sammu · sulata viisteist eset
  'The smith’s first piece of work. One is heavier than the other. Which one, your back will tell you in the evening.',
  'The master said no one would get far in them. The boy wore them for three years, so that the master would not be right.',
  'Laas has melted down all the work of his youth. Three times he stood before these with the tongs in his hand, and put them back.'];

/* ================= Vööd ================= */
E.naljavoo = [ // ilma joogita · boss ilma joogita
  'There are nine extra holes in the belt. The first were made with an awl, neatly in a row. The last was made with a nail.',
  'Each hole is one month. The ninth was August.',
  'When the new bread came, the belt was let out again. One hole every evening, solemnly, and the whole family watched.'];
E.poolikvoo = [ // seitse paika · koo kolm kirja ümber
  'The weaver put the belt down and went to see who was knocking. The yarn ran out of the door after her.',
  'Whoever follows the yarn comes to the bog, the grove and the hill. The weaver went to visit those she had forgotten.',
  'The last three rows are no longer in her hand. They are yours, and the belt accepts them.'];
E.kellanoor = [ // uimastus · nimetud
  'The bell-ringer pulled the rope until the water came to his knees. Then to his waist. Then he tied the rope around himself, so as not to let go.',
  'The bell made no sound. He thought he had gone deaf and pulled harder.',
  'Two children woke up all the same. They said later that someone had tugged their toes.'];
E.ussinahkne = [ // aja nahka · rästikud
  'A woman found a snake’s skin in the bog and left her wedding scarf in its place. The bog does not give, the bog trades.',
  'Every spring a new skin was waiting for her, neatly rolled up. Every spring she left something of hers there.',
  'In the end she had nothing more to give. That spring her wedding scarf was inside the skin, clean and folded.'];

/* ================= Sõled ================= */
E.koidusolg = [ // oskused · Koidu märk
  'At the village’s last wedding it was on the bride’s breast. They danced for three days, and no one knew it was the last.',
  'The brooch has been worn by twenty-three brides. Each time they were told: wear it lightly.',
  'The names of the brides are scratched on the back of the brooch. The last is Viiu. After her, room has been left.'];
E.pisarasolg = [ // ravi · leinajad
  'Everyone gave what mourning silver they had: a ring, a spoon, a button. The smith melted them together into a single tear.',
  'One woman brought tin. The smith said nothing and put that in to melt too.',
  'The tin left a dark spot in the silver. Mourners always find it, and then they fall silent.'];
E.paadimeheraha = [ // taalrid · osta end surmast välja
  'On one side is a boat. The other side is smooth, as if it had been held in a fist too many times.',
  'Those who did not pay were left on the shore. All the living are in debt.',
  'You paid and stayed here after all. The boatman looked at the coin, then at you, and said the boat was full today.'];
E.silmakivi = [ // täppislöögid · luupainajad
  'A stone with a hole hung above the door. The nightmare was supposed to go out through the hole and not come back.',
  'Grandmother looked at everyone through the stone before she let them in. To some she said: come back tomorrow, when you are yourself.',
  'Through the stone you can see that the nightmare is small. It sits on your chest because it is warm there.'];

/* ================= Sõrmused ================= */
E.kaksantud = [ // räägi Viiuga · kaks sellist sõrmust
  'There are two names in the ring. The first is crossed out, very straight.',
  'The first was Viiu’s sister. She was already coughing, gave the ring back and told her bridegroom that she did not love him.',
  'Viiu told her husband the truth only on the wedding night. Andres already knew. He had seen the handkerchief.'];
E.hobunael = [ // head leiud · kirstud
  'Forged from a single horseshoe nail. The nail came out of the shoe, and that is why the horse began to limp.',
  'That is why the man was late from the fair. That is why he missed the boat that went down that evening.',
  'At home the horse got two loaves of bread and had no idea what for.'];
E.jarvejaa = [ // jääta · külm
  'The ring was found inside the lake ice. The finger was still in it.',
  'There were two people’s tracks on the ice. One came from this shore, the other from that. They met in the middle of the lake.',
  'The ice was still thin. They had not agreed which of them would come to the other, and both set out.'];
E.verevend = [ // eliidid · bossid
  'Two friends bought the ring together. They took turns wearing it: one on even days, the other on odd.',
  'Both had the same wound in their palm. When one stayed under the water, the other’s old wound opened.',
  'One came back. On odd days he never put the ring on.'];
E.tuhasormus = [ // süüta · Tühjades taludes
  'The farm burned for three hours and cooled for three days. The ring has not cooled to this day.',
  'The farmwife sifted the ashes and found it on the first day. Then she went on sifting. She did not say what else she was looking for.',
  'On the fourth day she found the wheels of a toy horse. She put them beside the ring on the windowsill that was no longer there.'];
E.tyhinimi = [ // eliidid · Tühja märk
  'Inside the ring there is a place for a name. It is empty and a little cold.',
  'Every name you cut into it is gone by morning. The ring is not evil. It just never gets full.',
  'The farm they call Tühja, Empty, once had a name. When the last person said it, only one child heard. The child does not speak.'];

/* ================= Seitse: esimene osa nimeta, teises ärkab vägi, kolmandas on nimi ================= */
E.himot_myts = [ // loomad · kakskümmend kirja loetud
  'An old hunting cap. When a wolf howls somewhere, it grows warm.',
  'In the forest the cap always knows the way, but it leads you round about. First it wants to see that the others are all right.',
  'The hunter went down first, and bareheaded. He left the cap with the wolf for safekeeping. Himot.'];
E.manivald_ryy = [ // nelisada hoopi · boss viimase eluga
  'The armour fits anyone. It lets no one sit down.',
  'On the chest there are seven places for seven marks. One is empty. Someone promised to bring it later.',
  'He held the gate so long that in the end he had to choose which side to stay on. He chose the inside, because it was dark there and the others were afraid. Manivald.'];
E.ihalemb_kindad = [ // sulata · karasta
  'In the palm is the print of glowing iron. These have held something that people do not talk about.',
  'He forged seven things in one night. For each he asked the owner to say their name, and then he struck.',
  'His own name he forged last. After that he no longer knew whose gloves these were, and put them on all the same. Ihalemb.'];
E.kaukomeel_saapad = [ // kaksteist paika · kaheksa tuhat sammu
  'The soles are not worn. These boots have sat in a boat for a thousand years.',
  'When you stop, the toes turn towards the sea by themselves. The heels remember a door.',
  'Mother called him in to eat across the whole shore. He never heard, because in his thoughts he was already on the other side. Kaukomeel.'];
E.toivelemb_voo = [ // kolm taset · nimetud
  'There are seven knots in the belt. The shepherd used them to count whether everyone was there.',
  'Six knots are hard. The seventh is loose, as if the hand that tied it had paused there.',
  'Down in the dark he counted six. Then he pulled the seventh knot tight too and said: “He’ll come.” Toivelemb.'];
E.meelitu_solg = [ // leinajad · kümme peremärki
  'When someone weeps, the brooch begins to hum. Not along with them, but leading.',
  'Before her, people sat silent beside the dead and did not know what to do. She opened her mouth and showed them.',
  'Before going down she mourned everyone, herself too. Afterwards there would have been no one to do it. Only at the boatman did she fall silent. Meelitu.'];
E.unne_sormus = [ // luupainajad · hüüa kaks bossi nimepidi
  'So small that it fits only the tip of a little finger. In the baron’s list it says: worthless.',
  'Inside the ring there is a dried blossom. Someone put it there so that it would be summer down below too.',
  'The old ones argued about whether a child could be taken along. “Then who will remind you of your names when you start to be afraid?” asked the girl. Unne.'];
/* Pärandus järgmistele kangelastele pärast lõppu „anna" */
E.kellegi_mantel = E.kellegimantel = [
  'Someone wore this. In the village they remember the cloak, but not the person.',
  'In the pocket there is a crust of bread and a coin. Whoever wore it meant to come back.',
  'Inside the lining there is a place for a name. The thread is still there, the name has been given away. Every morning that place grows warm.'];

/* ================= Pärandid ================= */
L.komplektid = {
  seitse: { nimi: 'The Seven', lugu: 'Seven people spoke their names into iron and gave the iron away. After that all anyone knew was that there were seven of them. Each thing is waiting for someone to ask.' },
  tammikuvennad: { nimi: 'The Tammiku Brothers', lugu: 'Mart, Jaak and Hans were taken on the same morning. Their mother gave each the same bread and stood in the road until the cart was out of sight. Then she went in and put four bowls on the table, as always.' },
  kadakatytred: { nimi: 'The Kadaka Daughters', lugu: 'Seven sisters knitted around one table and tossed the ball of yarn from hand to hand. When one of them married, the ball was thrown across the empty place. In the end the youngest was throwing it to herself.' },
  meremehed: { nimi: 'The Men of Mere', lugu: 'The father and two sons went in one boat, because of the three boats only one was at home and whole. On the shore waited the mother, Mari of Kadaka and the Luige singer. The singing could be heard until morning.' },
  veskimolder: { nimi: 'The Veski Miller', lugu: 'The miller took a handful from every sack and said it was dust. When the village went under water, he put all his money on one pan of the scales and a child’s shoe on the other. The shoe was heavier.' },
  luigelaulja: { nimi: 'The Luige Singer', lugu: 'Mall of Luige could not read. No one knew, because she sang every book aloud. The only letter from Peep of Toome she sang for three winters, and every time it was a little longer.' },
  hundiperemees: { nimi: 'The Master of Hundi', lugu: 'For ten years they called him a wolf, and then he went into the forest to see whether they were right. Every Saturday his wife brought him a clean shirt. He never put one on. He never threw one away.' },
  kirikuteener: { nimi: 'The Servant of the Church', lugu: 'The sexton promised that the eternal flame would not go out. When the door was shut from the outside, he stayed with the sick. The oil ran out on the fifth day. The flame is still burning.' },
  jahiselts: { nimi: 'The Baron’s Hunting Club', lugu: 'The club had thirteen members, and every hunt is written in the book: elk, wild boar, eagle. Of one hunt it says only: “Ran on two legs.”' }
};

/* ================= Talud ja peremärgid ================= */
L.talud = {
  tammiku: { lugu: 'Three brothers, Mart, Jaak and Hans, were conscripted on the same morning. Hans had then been married to Leenu of Rebase for three days. The flour at the mill was never paid for.',
    vihje: 'Tammiku and Rebase are tied by a wedding that lasted three days. In the Veski book there is a debt under the Tammiku names. And three Tammiku marks together are three brothers.' },
  rebase: { lugu: 'Leenu married into Tammiku and was left there alone. The Kadaka daughters taught her to knit, but her pattern always went wrong at the thumb. The Rebase dogs were the best on the island, and once that was a disgrace.',
    vihje: 'Tammiku is Leenu’s second home. Kadaka is an old friendship. Hundi does not forgive Rebase for the dogs.' },
  allika: { lugu: 'The well did not run dry even in the famine, and everyone who came with a bucket got water. Nurme came with a carter and promised to pay in autumn. The farmwife was keeping the starter for her daughter’s wedding bread.',
    vihje: 'The master of Koidu took a wife from Allika and got a bucket as dowry. Water was traded for honey with Männi, and no one kept count. Nurme is still in debt.' },
  sepa: { lugu: 'The farm of Laas’s grandfather. This is where people first heard iron say a name. The younger son brought a wife from Pihlaka when others were already looking away.',
    vihje: 'A smith does not fear fire, and he married a Pihlaka daughter. The men of Mere owe Sepa for an anchor. The Sepa hammer still rings in Koidu, where the same family lives.' },
  karja: { lugu: 'Punik the cow was missing for two days, and they argued about it for sixty-five years. The cow herself took no part in the argument. The wall for the animals was built by the old man of Kivi, from Karja’s own field stones.',
    vihje: 'Next to the Hundi mark the Karja mark turns fiery: there is still one cow to settle. Kivi built the wall for Karja out of friendship.' },
  hundi: { lugu: 'There was blood on the doorstep, and no one asked for more proof. The master was called a wolf for so long that he went into the forest to check. In church he sat in the same pew with the Pihlaka people, because they were not let in anywhere else.',
    vihje: 'Hundi feuds with Karja over one cow, and with Rebase over dogs. Beside Pihlaka a place is kept for Hundi.' },
  nurme: { lugu: 'The richest farm on the island. The master knew how to count and counted everything, the neighbours’ fields too. In the plague it was the first to stand empty.',
    vihje: 'Veski weighed Nurme’s grain wrong, and Nurme knew it. On the complaint against Pihlaka Nurme drew three crosses. Nurme still owes Allika for water.' },
  kadaka: { lugu: 'Seven daughters and fourteen gloves. The eldest went to Männi, Mari was engaged to Toomas of Mere, Elts danced at the swing for three nights. There was not one left over.',
    vihje: 'Mari knitted wedding gloves for Toomas of Mere. The eldest sister went to Männi and took her gloves along. Leenu of Rebase learned to knit here. Three Kadaka marks together are sisters around one table.' },
  mere: { lugu: 'The father, Toomas and Ado put out ahead of the storm in the third boat. The anchor had been taken from Sepa on credit. The anchor came back.',
    vihje: 'The Kadaka wedding gloves stayed on the oar, fingers around the wood. Mere owes Sepa for an anchor. Luige sang for them on the shore. Three Mere marks together are three men in one boat.' },
  veski: { lugu: 'Tooma the miller got the weight wrong for thirty years, and always in the same direction. He closed the river by order of the manor and then went to bed.',
    vihje: 'The master of Nurme counted the sacks and does not forgive. The names of the Tammiku brothers are still in the book of debts.' },
  kivi: { lugu: 'The old man built walls for fifty years: for the cattle, for the twins across their yard, and in the end around himself. He did not make a gate.',
    vihje: 'Kivi built a wall for Karja’s animals as a friend. The Saare twins are cross with him about the wall they asked for themselves. The Toome boy took Kivi’s travel money with him.' },
  pihlaka: { lugu: 'This is where the keeper of the grove came from, who was burned in 1652. There were three crosses on the complaint, drawn by one hand. Pihlaka’s field lay next to Nurme’s.',
    vihje: 'The younger son of Sepa took a wife from here and did not ask the others. Hundi sat in the same church pew as Pihlaka. Next to the Nurme mark the Pihlaka mark catches fire.' },
  toome: { lugu: 'Peep left on the conscripts’ cart together with Hans of Tammiku and wrote one letter. The old man of Kivi had given him money for the journey. Later came word that one of the two men was dead, but the ink had run.',
    vihje: 'Peep’s letter came to Luige, and they still sing it there. Toome owes Kivi for the journey. When Tammiku, Rebase and Toome meet, one thing is always asked: which of them?' },
  saare: { lugu: 'Jüri and Jaan were so alike that their mother put a dot of charcoal on one’s nose. Then she forgot whose. When they quarrelled, the yard was split in two with a wall, but both went to eat in the same kitchen.',
    vihje: 'Two Saare marks side by side are twins and need no one else. They are still grumbling about Kivi’s wall.' },
  luige: { lugu: 'Mall of Luige sang at weddings, at funerals, and on the shore when the boats were out. She could not read. She knew the letter from the son of Toome by heart.',
    vihje: 'Toome’s letter and Luige’s voice go together. Luige sang the men of Mere home, even on the night when they did not come any more.' },
  koidu: { lugu: 'The only farm where fires are lit in the evening. It has become a whole village. The farmwife came from Allika, the smith from Sepa, and the people of Tühja are buried in Koidu’s soil too.',
    vihje: 'A wedding and a bucket tie Koidu to Allika. The Sepa hammer is at home here. Koidu still owes Tühja an apology.' },
  manni: { lugu: 'During the plague the Männi family lived up in a tree. The hives were left below, and the bees waited. In autumn Kaarel came down to ask for bread.',
    vihje: 'The eldest daughter of Kadaka married into Männi and always wore gloves at the hives. With Allika honey was traded for water.' },
  tuhja: { lugu: 'The mark is an empty square. There used to be something inside it, but no one remembers what. By the well a child sometimes draws an empty square and looks at it for a long time.',
    vihje: 'Koidu owes Tühja something, but no longer knows what for. Three empty squares side by side say more than one. Without words.' }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
