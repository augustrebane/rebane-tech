/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu4.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 10. peatükk „Peotäis õlgi“ (rpg/MAAILM4.md): sammud, jutud, kirjad, asjad, boss, nimega koletised, koodeks ja ütlused. Tegevus on mandril ja Koidu külas vastlapäeval 1712.
   Kuju ja reeglid on failis lugu.js. Tekstid on ainult siin, kavandis neid ei korrata.
   LUKK. Kõik on funktsiooni L.peatykk10() sees ja lisandub tabelitesse alles siis, kui see kutsutakse: alade fail (osa 3) kutsub selle laadimisel. Kuni kutsujat ei ole, lõpeb lugu 9. peatükiga nagu enne. Teine kutse ei tee midagi.
   ÕLGKUJU on paigutuse kirje väljaga kuju: 1 ja kodu: 'koha nimi': selle koha lapp on tema oma maa. Kui ta seal maha pannakse, saadab simulatsioon sündmuse { k: 'kuju', id } ja see loeb nagu asja kasutamine
   (siht { k: 'leia', asi, n } või { k: 'kasuta', obj }). Omal maal kuju enam õnnetust ei tee ja teda sealt ära ei tõsteta.
   KEEL. Viimase sõna ütleb ainult boss.sona. Ell räägib saarerahva kujust alles siis, kui kangelane on paika näinud; enne seda tohib teda reeta ainult see, et ta teab liiga palju. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.lugu = R.lugu || {};
L.peatykk10 = () => {
if (L.ylesanded.oled) return false;
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), D = L.dialoogid, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };
if (R.reeglid) R.reeglid.MAX_TASE = 60;      // mandril tõuseb kõrgeim tase (omanik 30.12.2026)
const PEA10 = L.PEA[10] = 92000, KORV10 = L.KORV[10] = 28000, C = L.koodeks;

/* ---------- Tiitelkaart ---------- */
L.peatykid.push({ nr: 10, yl: 'oled', nimi: 'A Handful of Straw',
  tekst: 'On Shrove Tuesday the bad luck is carried out of the house. Where it is carried to is not a thing one asks.',
  kokkuvote: 'The bad luck went from village to village until there were no more villages. Now it stands in a corner of the barn, wearing Miina’s hat.' });

/* ---------- Rannaküla rahvas ---------- */
lisa('tegelased', {
  priidik: { nimi: 'Elder Priidik', amet: 'village elder', vanus: 58, ala: 'rannakyla', koht: 'rand', teenused: ['aidakast'],
    kirjeldus: 'Looks at every newcomer’s hands first. Only then at the face.' },
  kroot: { nimi: 'Krõõt the Straw-binder', amet: 'straw-binder', vanus: 64, ala: 'rannakyla', koht: 'pood', teenused: ['pood', 'ravi'],
    kirjeldus: 'Binds baskets, hats and roofs out of straw. Used to bind other things too.' },
  aadu: { nimi: 'Aadu the Smith', amet: 'sepp', vanus: 31, ala: 'rannakyla', koht: 'sepikoda', teenused: ['sepp'],
    kirjeldus: 'Forges buttons when there is no other work. Wears two shirts in winter.' }
});

/* ---------- Ülesanded ---------- */
lisa('ylesanded', {
  oled: { nimi: 'A Handful of Straw', peatykk: 10, pea: 1, etapid: [
    { id: 'ell', tekst: 'Talk to Ell. She has seen someone on the ice.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'jaatee', tekst: 'See who is standing in the middle of the Ice Road.', siht: { k: 'kasuta', obj: 'jaa_seisja' } },
    { id: 'randa', tekst: 'Go to the mainland and talk to Priidik, elder of Shore Village.', siht: { k: 'raagi', npc: 'priidik' } },
    { id: 'kroot', tekst: 'Ask Krõõt how a figure is carried.', siht: { k: 'raagi', npc: 'kroot' } },
    { id: 'roostik', tekst: 'Find Shore Village’s figure in the Reedbeds, take it in your arms and carry it to Shore Village land.', lyhi: 'Carry the figure from the reeds to Shore Village land.', siht: { k: 'leia', asi: 'kuju_roostikust', n: 1 } },
    { id: 'piirid', tekst: 'On the meadow, take two figures each to its own village’s land.', siht: { k: 'leia', asi: 'kuju_vainult', n: 2 } },
    { id: 'kivi', tekst: 'Read what is carved on the great boundary stone.', siht: { k: 'loe', kiri: 'viimisekivi' } },
    { id: 'kuningas', tekst: 'Find the Land King in the barn. Hold out, then set his figure down in the middle of the floor.', lyhi: 'Find the Land King in the barn.', siht: { k: 'tapa', t: 'maakuningas', n: 1 } },
    { id: 'paik', tekst: 'Go back to the Ice Road and look at the figure’s back.', siht: { k: 'kasuta', obj: 'jaa_paik' } },
    { id: 'koju', tekst: 'Carry the figure across the ice towards the island.', siht: { k: 'leia', asi: 'kuju_jaalt', n: 1 } },
    { id: 'tagasi', tekst: 'Talk to Ell about the patch.', siht: { k: 'raagi', npc: 'ell' } },
    { id: 'rehi', tekst: 'Set the figure down in the barn in Koidu.', siht: { k: 'kasuta', obj: 'rehe_nurk' } } ],
    tasu: { xp: PEA10, taaler: 9000, ese: 'relv' } },
  kuub: { nimi: 'Whose Coat', peatykk: 10, andja: 'aadu', etapid: [
    { id: 'noop', tekst: 'Among the row of figures on Boundary Meadow, find a grey coat with an iron button.', lyhi: 'Find the coat with the iron button in the row of figures.', siht: { k: 'kasuta', obj: 'hall_kuub' } },
    { id: 'aadu', tekst: 'Talk to Aadu the Smith.', siht: { k: 'raagi', npc: 'aadu' } } ],
    tasu: { xp: KORV10, taaler: 3000 } },
  randkivi: { nimi: 'The Wandering Stone', peatykk: 10, andja: 'priidik', etapid: [
    { id: 'jaljed', tekst: 'On Boundary Meadow, look at the small boundary stone that moves at night.', lyhi: 'Look at the small boundary stone on the meadow.', siht: { k: 'kasuta', obj: 'vaike_kivi' } },
    { id: 'nihutaja', tekst: 'Find whoever is moving the stone.', siht: { k: 'tapa', t: 'kivinihutaja', n: 1 } },
    { id: 'priidik', tekst: 'Talk to Priidik.', siht: { k: 'raagi', npc: 'priidik' } } ],
    tasu: { xp: KORV10, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Ta ei ole kuri: igalt poolt on ta ära saadetud, alati viisakalt ja alati õhtul ---------- */
lisa('bossid', {
  maakuningas: { nimi: 'The Land King', ala: 'kuningakyyn', kutsutakse: 'The Land King', toeline: null, vihjed: [], kordus: 'peatykk10_labi',
    tekstEnne: '“I won’t be staying long. That is what I have been told everywhere.”',
    tekstHyyd: 'The hat turns towards you. Under it there is only straw.',
    tekstParast: 'He stops and begins to take off his coats, one after another. The heap grows taller than he is. Under the last coat there is a handful of straw.',
    opetus: { kes: 'mina', tekst: 'He is looking for somewhere to stay. I’ll set the figure in the middle of the barn and wait beside him.' },
    sona: { kes: 'mina', tekst: '“It stays here,” you say.' },
    jargud: [
      { nimi: 'The Row', tekst: '“There are four lands here. Whose will you take me to?”' },
      { nimi: 'The Clothes', tekst: '“This coat is from Luha. This one is from Kõnnu. I never was given one of my own.”' },
      { nimi: 'All Is Boundary', tekst: '“There are no neighbours any more. How will they be rid of me now?”' } ],
    voitluses: ['“They saw me off beautifully. The piper came with me as far as the gate.”', '“All that is bad goes away with me. Do ask where.”', '“They called me king because I had one night in every land.”', '“In the morning nobody comes to look. That is how I know I have arrived.”'],
    tekstEnne2: '“You again. Today nobody is carrying me anywhere.”',
    voitluses2: ['“I have a corner now. I keep it swept.”', '“A neighbour came by yesterday. Came empty-handed and just sat.”', '“I have coats to spare. Take one, if you are cold.”'],
    tekstParast2: 'He sweeps the straw together around him and stands where he stood before.' }
});
lisa('nimegaKoletised', {
  seitsekuube: { nimi: 'The Seven-coat Beggar', t: 'olesant', ala: 'roostik', koht: 'saar', lause: 'He is as wide as a door, but his step is light. He wears seven coats, each from a different man.', tekst: 'Seven times he went to carry the figure off, and each time he was given an old coat for the road. The eighth time there was nobody left to give one.' },
  kivinihutaja: { nimi: 'The Stone-mover', t: 'piirihoidja', ala: 'piirivainu', koht: 'vaike_kivi', lause: 'He carries a stone in his arms. Two steps one way, then two the other.', tekst: 'In life he moved the boundary one step in his own favour every night. His neighbour did the same. The stone has been in roughly the right place all along.' }
});

/* ---------- Nimega esemete lood (esemed ise tulevad osas 5: loot4.js). 1. osa saab leides, 2. ja 3. osa avab tegu ---------- */
lisa('esemed', {
  piirikivi: ['A heavy stone on a shaft. One side bears the mark of Luha, the other that of Kõnnu.',
    'Two neighbours dug it out together, and that day they were friends. They never did another piece of work together.',
    'Later each cut his own mark a little deeper than the other’s. From the two sides, the stone is nearly cut through.'],
  seitsmeskuub: ['A coat made to be worn over another coat.',
    'Each front has its own buttons and not one is missing. Whoever gave a coat away sewed its buttons tight first.',
    'All the pockets are empty. A beggar went through them, looking not for money but for a name.'],
  hyybihuige: ['A bow with a reed for its arc and bird sinew for its string. When you draw it, you hear a low voice.',
    'The shore folk thought the bittern boomed before rain. The bittern boomed so that nobody would tread on its nest.',
    'Those who lost their way in the reeds walked towards the boom, because it sounded like someone. The bird flew off and the boom remained.'],
  oleparg: ['A wreath plaited from straw. So light that you forget you are wearing it.',
    'Krõõt plaited it in one evening. For a king, he was told, and he was proud.',
    'In the morning he saw the wreath on the figure’s head, across the boundary. He stayed proud for a few more years.'] });

/* ---------- Kirjad ja asjad ---------- */
const kiri = (id, nimi, o, read) => { L.kirjad[id] = { nimi, tekst: read.join('\n') }; L.paigutus.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('viimisekivi', 'Great Boundary Stone', { ala: 'piirivainu', koht: 'suur_kivi', p: 'piirikivi' }, [
  'LUHA SIDE: CARRIED TO KÕNNU. TWENTY LINES, ONE FOR EACH YEAR.',
  'KÕNNU SIDE: CARRIED TO LUHA. TWENTY LINES, THE SAME YEARS.',
  'LAST LINE ON THE LUHA SIDE, 1711: CARRIED TO KÕNNU. NOBODY WAS HOME.',
  'ON THE KÕNNU SIDE, 1711 WAS BEGUN AND LEFT UNFINISHED.',
  'BELOW, VERY SMALL: THE LAND KING WAS LEFT IN THE BARN. THERE WAS NOBODY TO PASS HIM ON TO.']);
kiri('kyyniriided', 'Writing on the Barn Wall', { ala: 'kuningakyyn', koht: 'uks', p: 'silt' }, [
  'LET EACH VILLAGE ADD ONE GARMENT, SO THAT HE GOES WARM.',
  'SHORE VILLAGE: A HAT. LUHA: A COAT. KÕNNU: A COAT ON TOP OF THAT.',
  'THE LAST LINE READS: HIS OWN. AFTER THAT THERE IS NOTHING.']);
kiri('jaatulp', 'Spruce Branch on a Waypost', { ala: 'jaatee', koht: 'tee', p: 'silt', silt: 'Waypost on the ice' }, [
  'ROAD TO THE MAINLAND. KEEP BETWEEN THE BRANCHES.',
  'ADDED WITH A KNIFE: WHO BRINGS A THING HERE TAKES IT BACK AGAIN.',
  'WITH ANOTHER KNIFE: TAKE IT YOURSELVES.']);
const ETAPP = (...e) => ({ yl: 'oled', etapp: e });
L.paigutus.push(
  { ala: 'jaatee', id: 'jaa_seisja', koht: 'seisja', p: 'olgkuju', v: 1, tegu: 'kasuta', silt: 'The one who stands', dialoog: 'jaa_seisja', kui: ETAPP('ell', 'jaatee', 'randa', 'kroot', 'roostik', 'piirid', 'kivi', 'kuningas') },
  { ala: 'jaatee', id: 'jaa_paik', koht: 'seisja', p: 'olgkuju', tegu: 'kasuta', silt: 'The figure’s back', dialoog: 'jaa_paik', kui: ETAPP('paik') },
  { ala: 'jaatee', id: 'kuju_koidu', koht: 'seisja', p: 'olgkuju', kuju: 1, kodu: 'saarepool', kadub: 'peatykk10_labi', asi: 'kuju_jaalt', tegu: 'kasuta', silt: 'Koidu’s figure', kui: ETAPP('koju'), tekst: 'The figure is on the island side. For the first time its back is not turned to the village.' },
  { ala: 'roostik', id: 'kuju_ranna', koht: 'kuju', p: 'olgkuju', v: 2, kuju: 1, kodu: 'rannamaa', asi: 'kuju_roostikust', tegu: 'kasuta', silt: 'Shore Village’s figure', kui: ETAPP('roostik'), tekst: 'Shore Village land. Wind crosses the reeds, and this time every stalk bends the same way.' },
  { ala: 'piirivainu', id: 'kuju_luha', koht: 'kuju_luha', p: 'olgkuju', v: 3, kuju: 1, kodu: 'luhamaa', asi: 'kuju_vainult', tegu: 'kasuta', silt: 'Luha’s figure', kui: ETAPP('piirid'), tekst: 'Luha land. The figure sags a little, like someone loosening their belt at home.' },
  { ala: 'piirivainu', id: 'kuju_konnu', koht: 'kuju_konnu', p: 'olgkuju', v: 2, kuju: 1, kodu: 'konnumaa', asi: 'kuju_vainult', tegu: 'kasuta', silt: 'Kõnnu’s figure', kui: ETAPP('piirid'), tekst: 'Kõnnu land. In an empty farmhouse a door swings quietly shut. It has stood open all winter.' },
  { ala: 'piirivainu', id: 'hall_kuub', koht: 'rida', p: 'olgkuju', tegu: 'kasuta', silt: 'Figure in a grey coat', dialoog: 'hall_kuub', kui: { yl: 'kuub', etapp: 'noop' } },
  { ala: 'piirivainu', id: 'vaike_kivi', koht: 'vaike_kivi', p: 'piirikivi', tegu: 'kasuta', silt: 'Small boundary stone', dialoog: 'vaike_kivi', kui: { yl: 'randkivi', etapp: 'jaljed' } },
  { ala: 'kyla', id: 'rehe_nurk', koht: 'rehenurk', p: 'pohk', tapselt: 1, tegu: 'kasuta', silt: 'Empty corner in the barn', dialoog: 'rehe_nurk', kui: ETAPP('rehi') },
  { ala: 'kyla', id: 'rehe_kuju', koht: 'rehenurk', p: 'olgkuju', v: 4, tapselt: 1, tegu: 'kasuta', kordub: 1, silt: 'The straw man', kui: { on: ['peatykk10_labi'] }, tekst: 'He stands in the corner. Miina’s hat is pulled down over his ears, and someone has laid fresh straw at his feet.' }
);

/* ################# Jutud ################# */
d('ell_seisja', 'ell', { kui: { yl: 'oled', etapp: 'ell' }, tahtsus: 100 }, [
  ['ell', 'Someone is standing on the ice. This is the third day.'],
  ['ell', 'This time I am not waiting for somebody else to go and look. That is why I am telling you.'],
  ['mina', 'Is he coming this way?'],
  ['ell', 'No. He has his back to us.'],
  ['mina', 'You can’t see that from so far away.'],
  ['ell', 'No, you can’t. Put your gloves on.'] ]);
d('jaa_seisja', 'jutustaja', { kui: { yl: 'oled', etapp: 'jaatee' }, tahtsus: 100 }, [
  ['jutustaja', 'He is made of straw. He wears an old coat, the collar turned up and the hat pressed low. Between them there is no face.'],
  ['jutustaja', 'The feet are frozen in. Nobody freezes in that deep in three days.'],
  ['mina', 'Who put you here?'],
  ['jutustaja', 'You take hold of him from behind and pull. He does not come loose. The straw rustles, though there is no wind.'],
  ['jutustaja', 'On the mainland shore a fire is lit. They have seen you.'] ]);
d('priidik_kaed', 'priidik', { kui: { yl: 'oled', etapp: 'randa' }, tahtsus: 100 }, [
  ['priidik', 'Are you carrying anything in your arms?'],
  ['mina', 'No.'],
  ['priidik', 'Show me your hands. Turn round as well.'],
  ['jutustaja', 'Priidik walks right round you, then watches the ice for a long time to see whether anyone else is coming.'],
  ['priidik', 'Good. In the old days nobody crossed the ice empty-handed. They went back empty-handed.'] ],
  [{ t: 'There’s a straw man standing on the ice.', viib: 'priidik_kaed_2' }]);
d('priidik_kaed_2', 'priidik', { alam: 1 }, [
  ['priidik', 'He isn’t ours. Every village had one. He was made on Shrove Tuesday, dressed in somebody’s old coat and carried onto the neighbour’s land.'],
  ['mina', 'What for?'],
  ['priidik', 'All the bad that had gathered over the year went with him. Afterwards the village felt light.'],
  ['mina', 'And the neighbour?'],
  ['priidik', 'The neighbour brought his the same night. Nobody was cheated. In the morning they stood at the boundary, back to back, and everyone was content.'],
  ['priidik', 'Talk to Krõõt, she bound them. I only walked in front and carried the light.'] ]);
d('kroot_syli', 'kroot', { kui: { yl: 'oled', etapp: 'kroot' }, tahtsus: 100 }, [
  ['kroot', 'There’s straw in your sleeve. You have tried to lift someone from behind.'],
  ['mina', 'He wouldn’t come loose.'],
  ['kroot', 'From behind they never do. You carry him in your arms, one hand under the knees, like a child who fell asleep at a neighbour’s.'],
  ['kroot', 'You can’t strike while you do it. If someone comes at you, leap aside and let the figure fly. It won’t mind.'] ],
  [{ t: 'Where do I take it?', viib: 'kroot_syli_2' }]);
d('kroot_syli_2', 'kroot', { alam: 1, tegu: { lipp: 'kuju_opitud' } }, [
  ['kroot', 'Where it came from. All my life they have been carried away. Not one has been brought home yet.'],
  ['mina', 'But the bad that goes with it?'],
  ['kroot', 'Where it stands on a stranger’s land, it is bad to be. On its own land … I don’t know. Nobody has tried.'],
  ['kroot', 'Don’t use fire. It was tried once, and then it was bad to be everywhere at once.'],
  ['kroot', 'Start with the Reedbeds. Our own is in there. Priidik told people he took it to a neighbour. Nobody lives in the reeds.'] ]);
d('jaa_paik', 'jutustaja', { kui: { yl: 'oled', etapp: 'paik' }, tahtsus: 100 }, [
  ['jutustaja', 'The ice around the figure’s feet has melted. Take it in your arms and it will come with you now.'],
  ['jutustaja', 'There is a knitted patch on the back of the coat. Blue yarn, tight stitches, and the last row finished backwards so that nothing unravels.'],
  ['mina', 'Only one person finishes a row like that.'],
  ['jutustaja', 'The patch is sewn on with care, in small stitches. That is how you sew for someone who will be gone a long time.'] ]);
d('ell_paik', 'ell', { kui: { yl: 'oled', etapp: 'tagasi' }, tahtsus: 100 }, [
  ['mina', 'The patch on the figure’s back is your work.'],
  ['ell', 'It is. It’s a good patch.'],
  ['ell', 'I told you the third day. The third winter. In spring it goes out with the ice and in winter it is back, a little closer every time.'],
  ['mina', 'Why didn’t you say so at once?'],
  ['ell', 'I hoped you wouldn’t look behind him. None of the others did.'] ],
  [{ t: 'What did you send away with him?', viib: 'ell_paik_2' }]);
d('ell_paik_2', 'ell', { alam: 1 }, [
  ['ell', 'The one who was left outside the door. And that we were glad when the tracks drifted over. Everyone whispered their own thing into the figure’s collar.'],
  ['ell', 'Three men took it out onto the ice, towards the mainland. Afterwards we ate swede and everyone felt light.'],
  ['ell', 'In summer came the plague. First to the mainland, then to us. I thought about that order for quite some time.'],
  ['mina', 'Straw didn’t make the plague.'],
  ['ell', 'No. But we did send it. Bring it into the barn, there is an empty corner.'] ]);
d('rehe_nurk', 'jutustaja', { kui: { yl: 'oled', etapp: 'rehi' }, tahtsus: 100, tegu: { lipp: 'peatykk10_labi' } }, [
  ['jutustaja', 'You set the figure in the corner of the barn. It stands by itself. The whole village is at the door, waiting for something to happen.'],
  ['laas', 'Straw. I hear nothing else.'],
  ['viiu', 'I said a name into that collar. Now I know where it is. Good.'],
  ['ell', 'Whoever wants theirs back knows where it stands. There is no hurry.'],
  ['jutustaja', 'Miina comes last. She takes off her hat, looks at it and puts it on the figure’s head. Then she pulls it down over the ears, because it is cold in the barn.'] ]);

/* Kõrvallood */
d('aadu_kuub', 'aadu', { kui: { on: ['kuju_opitud'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'kuub' } }, [
  ['aadu', 'You walk the meadow. Look at the coats on the figures there.'],
  ['mina', 'What coat is it?'],
  ['aadu', 'Grey, with an iron button on the left front. I forged that when I was eleven. It came out crooked.'],
  ['aadu', 'My father’s coat. Mother said it went with him. I have begun to think he went without.'] ]);
d('hall_kuub', 'jutustaja', { kui: { yl: 'kuub', etapp: 'noop' }, tahtsus: 60 }, [
  ['jutustaja', 'The third figure in the row wears a grey coat. On the left front is an iron button, slightly crooked.'],
  ['jutustaja', 'In the pocket is bread wrapped in a cloth. Somebody thought he had a long road ahead.'] ]);
d('aadu_kuub_lopp', 'aadu', { kui: { yl: 'kuub', etapp: 'aadu' }, tahtsus: 60 }, [
  ['mina', 'The third figure is wearing the coat. There was bread in the pocket.'],
  ['aadu', 'Then the coat went before my father did. He was ill, and Mother gave the coat to the figure so that the sickness would go with it.'],
  ['aadu', 'Father sat by the window in his shirt and said he felt better already. It was February.'],
  ['mina', 'Did your mother understand?'],
  ['aadu', 'Every morning until she died she asked me if I was warm.'],
  ['jutustaja', 'Aadu goes to the meadow and comes back in the grey coat. He left his own on the figure. His father’s coat fits him. He had thought his father was a bigger man.'] ]);
d('priidik_kivi', 'priidik', { kui: { on: ['kuju_opitud'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'randkivi' } }, [
  ['priidik', 'Between Luha and Kõnnu there is a small boundary stone. In the evening I put it in the right place. In the morning it is two steps off.'],
  ['mina', 'Who moves it?'],
  ['priidik', 'Mats of Luha or Jaak of Kõnnu. They have been quarrelling over that stone for thirty years.'],
  ['mina', 'Talk to them.'],
  ['priidik', 'I would. They have both been dead more than a year.'] ]);
d('vaike_kivi', 'jutustaja', { kui: { yl: 'randkivi', etapp: 'jaljed' }, tahtsus: 60 }, [
  ['jutustaja', 'The earth around the stone is trodden smooth. One set of tracks comes from Luha and the other from Kõnnu.'],
  ['jutustaja', 'At the stone the tracks meet. Only one set goes on, and it is deep: someone is carrying something heavy.'] ]);
d('priidik_kivi_lopp', 'priidik', { kui: { yl: 'randkivi', etapp: 'priidik' }, tahtsus: 60 }, [
  ['mina', 'The stone is no longer being moved.'],
  ['priidik', 'Which one was it?'],
  ['mina', 'He didn’t say. He asked whether it was in the right place now.'],
  ['priidik', 'They never asked that while they lived. So whose land is it now?'],
  ['mina', 'They are both in it. The stone can be wherever it likes.'],
  ['jutustaja', 'Priidik thinks. Then he gives you three shards of sky-iron that have stood on his windowsill for years. He did not know whose land he had found them on.'] ]);

/* ---------- Ütlused: 10 on ka 9. peatüki järel kehtiv number (lugu3.js), read lisanduvad sinna; 11 pärast seda ---------- */
{ const T = L.jutudPeatykis = L.jutudPeatykis || {}, U = {
  ell: { 10: ['On Shrove Tuesday you sledge downhill so that the flax grows long. We have neither hill nor flax. We sledge anyway.'], 11: ['I go and knit in the barn. There is someone there who doesn’t interrupt.', 'I unpicked the patch and made a new one. The old one was a patch for sending away.'] },
  laas: { 10: ['The ice is thick today. I can hear that it isn’t talking, only breathing.'], 11: ['There is one in the barn who makes no sound. Now I know what silence sounds like when it isn’t hiding anything.'] },
  viiu: { 10: ['Shrovetide food is fatty. Nobody here will be fasting, we have done that already.'], 11: ['People go into the barn and come out with a straighter back. I am writing it down as a medicine.'] },
  holst: { 10: ['As a pastor I must say that straw figures are superstition. I have said it. That is done.'], 11: ['I once whispered something into that collar too. I took it back. It was shorter than I remembered.'] },
  rein: { 10: ['On the mainland everything is cheaper. That is why nobody gets rich there and nobody here gets there.'], 11: ['I offered the figure a hat at half price. He didn’t haggle. A dreadful customer.'] },
  kylanaine: { 10: ['Well, there is straw in every house. Not all of it gets made into a man.'], 11: ['I sweep the barn, and around him too. He doesn’t lift his feet, but neither do the others.'] },
  miina: { 11: ['Miina has sat down beside the figure. Her hat is on the figure’s head, and the figure’s hat is on hers.', 'Miina draws a line on the door, as high as the figure. Then she stands under it herself and measures with her hand how much is missing.'] },
  priidik: { 10: ['If somebody brings something over the ice, I shout. By the time I shout, it’s too late.', 'Our windows are all on one side. On the other side are the neighbours. Were.'], 11: ['I had a window put in the other wall too. There’s a draught. But you can see.', 'I used to ask what you had in your arms. Now I ask if it’s heavy.'] },
  kroot: { 10: ['Straw is good. It is empty inside, and that is why it is warm.', 'You should wear your hat the other way round. Or no, leave it. This way you look as if you hurried.'], 11: ['This year I made one figure. I put it in my own yard. A neighbour asked if he could come and look.'] },
  aadu: { 10: ['A button is small work. If the button is crooked, the whole man is crooked.', 'I forge out here in the wind. The smithy door faces the neighbour, and it was never opened.'], 11: ['I’m not cold. Thank you for asking.'] }
}; for (const id in U) { const q = T[id] = T[id] || {}; for (const p in U[id]) q[p] = (q[p] || []).concat(U[id][p]); } }

/* ---------- Koodeks ---------- */
const T3 = [1, 25, 75], o = (id, nimi, tapmisi, a, b, c) => { C.olendid[id] = { nimi, tekst: [a, b, c], tapmisi }; };
o('olesant', 'Straw-beggar', T3,
  'They go in a band, as people did on Shrove Tuesday. While one knocks, the others stand in the dark and hold something in their arms.',
  'They went to carry a figure away and found the neighbour’s house empty. They were not allowed to come back with it. They are still looking for a door that opens.',
  'Hit the one who carries: he stumbles, and the figure drops where he stood. It is a good while before the band picks it up again.');
o('piirihoidja', 'Boundary-keeper', T3,
  'A farmer standing at the edge of his land. He is not afraid of strangers, he just doesn’t let them in.',
  'When the plague came, he stood at the boundary with a stake and nobody got past him. The plague came from the well.',
  'On his own land he is hard. Knock him across the boundary or throw the figure onto his land: abroad he does not know how to stand.');
o('hyyp', 'Bittern', T3,
  'Something booms in the reeds, like someone blowing into an empty bottle. You can’t see it, because it is standing in front of you.',
  'Whoever called for the lost among the reeds, and then lost the way too, became a bittern. It calls on. Nobody calls back.',
  'Come at it from behind. When it booms, hold the figure in your arms: the wind does not carry off two as easily as one.');
o('maakuningas', 'The Land King', [0, 1, 1],
  'A figure that each village passed on to the next, and each added one garment. Nobody else has been to every land.',
  'He was never thrown out. He was sent, with a song. He understood only when there was nobody left to sing.',
  'Bring his figure to where he himself stands: then he is heavy. In the end there is no need to strike. Set the figure in the middle and stay beside it.');
Object.assign(C.paigad, {
  jaatee: { nimi: 'Ice Road', tekst: 'Branches are stuck into the ice every ten steps. In the dark people went by hand from one to the next. In the middle of the road there is a longer gap than elsewhere.' },
  rannakyla: { nimi: 'Shore Village', tekst: 'Seven houses, and all their windows face the sea. In the opposite wall of each house one patch is lighter than the rest. There used to be a window there.' },
  roostik: { nimi: 'Reedbeds', tekst: 'The reeds are taller than you, and every path ends in water. This is where they brought what they did not want found.' },
  piirivainu: { nimi: 'Boundary Meadow', tekst: 'Between two villages lies a wide meadow. Nobody mows it, because then they would have to agree whose hay it is.' },
  kuningakyyn: { nimi: 'The Land King’s Barn', tekst: 'The barn stands where four villages meet. Each took it for the others’, and nobody mended the roof.' }
});
Object.assign(C.sundmused, {
  kujuviimine: { nimi: 'The Figure Is Carried Over the Boundary', aeg: 'Shrove Tuesday, until 1711', alates: 9, kui: { voi: [{ yl: 'oled', etapp: ['kroot', 'roostik', 'piirid', 'kivi', 'kuningas', 'paik', 'koju', 'tagasi', 'rehi'] }, { on: ['peatykk10_labi'] }] }, tekst: 'Every Shrove Tuesday each village made a man of straw and carried him onto the neighbour’s land. Everyone did so, and the bad luck was always somewhere else. When the neighbours ran out, the figures were left standing on the boundaries.' },
  kujukoju: { nimi: 'The Figure Comes Home', aeg: 'February 1712', alates: 10, tekst: 'Koidu took its figure back off the ice. It was not burned and not passed on. In the barn it is now simply a man of straw with a child’s hat.' }
});
C.inimesed.maakuningas = { nimi: 'The Figure That Went Farthest', lood: [{ alates: 10, tekst: 'Nobody remembers the first village, the one where he was made. He was left in the barn in the plague year, when none of the four villages came for him. His coats came from twelve villages.' }] };
C.inimesed.priidik = { nimi: 'Elder Priidik', lood: [{ alates: 9, kui: { on: ['kuju_opitud'] }, tekst: 'Walked in front of the figure every time and carried the light. He always told people that the neighbours had received it well.' }] };
C.inimesed.kroot = { nimi: 'Krõõt the Straw-binder', lood: [{ alates: 9, kui: { on: ['kuju_opitud'] }, tekst: 'Bound thirty figures and secretly gave each one a name. On the evening they were carried off she always had a headache.' }] };
C.inimesed.aadu = { nimi: 'Aadu the Smith', lood: [{ alates: 9, kui: { on: ['kuub_labi'] }, tekst: 'His first work was a button for his father’s coat. By that button he knew the coat again, twenty years later.' }] };
return true;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
