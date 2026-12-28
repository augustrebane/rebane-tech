/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2-esemed.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare nimega esemete lood, pärandi ja talude lood.
   Paariline on lugu-esemed.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Iga nimega ese räägib kolmes osas. Esimese osa saab leides, 2. ja 3. osa avab tegu (väli teod failis loot2.js; numbreid võrdleb kavandiga f6-lugu.js).
   Pillimehe münt ja Kirstunael on alati kullatud: raud mäletab, kuld mitte. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const E = L.esemed = L.esemed || {}, e = (id, ...osad) => { E[id] = osad; };

e('isamehemook',
  'First over the threshold went the sword, then the bridal couple, then everyone else. That way it is safe.',
  'The cross stayed. No evil came in. The guests could not get out either.',
  'The speech had three sentences. The third began with “in closing”. It sounded so sad that he started again from the beginning.');
e('tuhakirves',
  'On a wedding night someone guards the hearth, so that no bad neighbour carries off the ash. The luck would go with it.',
  'The guard waited for the thief with his axe across his knees. No thief came. Nor did any ash.',
  'In the end the neighbour came himself. He brought the guard some soup and sat down beside him, and now the two of them keep watch together.');
e('randlind',
  'Birds of passage fly at night. There is no night here, so they fly in circles and never arrive.',
  'The hunter shot one arrow ahead of the flock, to show it the way. The arrow came back.',
  'He never once shot at a bird. He had come a long way himself.');
e('varjunuga',
  'The knife was sharpened three times over. The shadow would not give.',
  'Home was in sight, three hundred steps away. His shadow allowed him two hundred and ninety.',
  'His wife moved the table outside, across the gap. Now they eat together every day, he on one side of the line and she on the other.');
e('sirvilaud',
  'Every morning the watchman cut one notch. Then he no longer knew when it was morning.',
  'He began to count the times he slept. There were none. Then he counted the times he would have liked to.',
  'On the back of the board a place has been planed smooth for one more notch. Beside it is written: FOR WHEN EVENING COMES.');
e('igihalg',
  'The log went into the oven on the morning of the wedding. The bread was soon done. The log was not.',
  'Their hands had long been warm, but no one left the stove: after all, something was still burning.',
  'Whoever took the log out at last expected it to burn. It was as warm as a hand.');
e('panematatanu',
  'The wife’s bonnet is put on the bride’s head, and then the wedding is over. Six times it was taken off its peg and put back.',
  'The bride said she was stepping out for a moment to get her breath. No one was surprised. Everyone there was breathing hard.',
  'Inside the bonnet the bride’s mother has sewn four words. Only someone who puts it on can see them: ONLY IF YOU WANT.');
e('kaosolg',
  'The brooch goes to whoever can count the calls to the end.',
  'One stopped at a hundred, because he knew no more numbers. Another at three hundred, because he wanted no more.',
  'The third waited until the cuckoo paused for breath, and then said: thank you, that will do for me.');
e('peiukuub',
  'The coat was made for one evening. One sleeve is bent around someone who is not there.',
  'From the empty space the bridegroom could tell how tall the bride is, where her hand is and when she laughs.',
  'When the pipes fell silent, the bridegroom bowed to the empty space, as one does after a dance. His arm stayed up a little longer.');
e('pillimehemynt', 'Gold remembers no one.');
/* 7. peatükk */
e('lopetamatakaar',
  'His wife put the soup on when he went off to mow. The soup is still on.',
  'With every swath he went a little further. He can still see home, but no longer smell the soup.',
  'In the end his wife came herself, bowl in hand. They ate standing up. Then she said: give it here, I’ll mow now.');
e('koiemeheamb',
  'The rope was shot from quay to ship on the end of an arrow. That way nobody had to jump.',
  'The last ship took the rope and then dropped it. The rope man is still holding his end.',
  'In his sleep he pulls the rope towards him. At the other end someone pulls back. Neither gives way, and both are smiling.');
e('unesirp',
  'Sleeping herbs are cut at night, or they do not work. There was no night. They were cut anyway.',
  'In three years the herbs did make one person yawn. It turned out he was bored.',
  'The last bunch hangs at the mouth of the cave. People who pass it speak more quietly and do not know why.');
e('rusikas',
  'The glove was knitted as one of a pair. The other is still straight and as good as new.',
  'For three years this hand went everywhere and did nothing. Nothing tires a hand more.',
  'When the fist opened, the glove stayed closed. Leave it, said Kreet, someone has to go on holding.');
e('lopmatulong',
  'Kreet knitted the jumper for Villu over three winters. It was meant to come undone in one evening.',
  'More thread came out than there was in the jumper. Kreet was not surprised. There was always more to Villu than met the eye, too.',
  'There is a knot at the other end of the thread. Kreet knows that, and unravels slowly, just in case.');
e('kirstunael', 'Gold remembers no one.');
/* 8. peatükk */
e('aknaluuk',
  'It took forty nails. The room went dark, but only behind the shutter.',
  'The nail holes threw forty dots on the wall. The child counted them all every time before closing its eyes.',
  'In the end the shutter was torn down. The light came in as before. The child asked where the stars had gone.');
e('ohtupauk',
  'One shot from the quay every evening. When they heard it, people put water on to boil and called the children.',
  'The last time, the gunner stayed to wait for it to get dark. The finger is on the trigger. The finger is stiff.',
  'In the end the gun went off by accident. The whole village looked at the door at once, and someone put the water on.');
e('pimelatern',
  'Truuta used to carry it when she put children to bed. She opened the shutter and the room went quiet.',
  'For three years she kept the lantern under her bed and told no one. People steal what there is too little of.',
  'There is nothing inside. Truuta knew that. In front of the children she still opened the shutter very carefully.');
e('seisjasaapad',
  'The boots were made for a long road. The road ended half a step in.',
  'The soles are worn at the front and new at the back. The heels have not touched the ground for three years.',
  'The owner came for them, looked at them and walked home barefoot. Bare feet know the way home.');

/* ================= Pärand ================= */
L.komplektid = Object.assign(L.komplektid || {}, {
  pulmarong: { nimi: 'The Uustalu Wedding Party', lugu: 'First came the piper, then the bridal couple, then everyone whose shoes were whole. On the first round they sang, on the second they counted steps. Then the bride stepped out for a moment, and someone said: one more round until she’s back.' },
  ohtutoojad: { nimi: 'Bringers of Evening', lugu: 'They put out the lights in the evening. No one thanked them for the dark.' }
});

/* ================= Talud ja peremärgid ================= */
L.talud = Object.assign(L.talud || {}, {
  uustalu: { lugu: 'The first master built the house and forgot the threshold. By the time anyone noticed, the family was already inside, and no one wanted to go out again because of it. So the mark became a door without a threshold. Getting in there has always been easy.',
    vihje: 'Hilja of Lepa was to marry into this farm, and a place was left above the door for the mark of hers. The place is still empty.' },
  lepa: { lugu: 'The mark has three dots. Grandfather said they are the three alders by the stream that gave the farm its name. Grandmother said that is how its people end their sentences: they talk fast, and the last word never comes.',
    vihje: 'Lepa is tied to Uustalu by a wedding that began in May 1708. Yes has been said. The rest has not.' },
  panga: { lugu: 'The farm stands on the edge of a limestone cliff, with steps leading down. Grandfather cut the first, Father the second, Aadam the third. Each of them left one step for the next.',
    vihje: 'What ties Panga to the smith’s farm is the end of the quay, where two boys pushed each other into the water. Turn and turn about, for thirty years.' }
});
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
