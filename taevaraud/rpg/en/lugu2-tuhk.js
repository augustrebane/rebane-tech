/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/lugu2-tuhk.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare 8. peatükk „Peotäis tuhka“ ja lõpp: tegelased, sammud, boss, kirjad, paigutus, jutud, kolm lõppu ja ütlused pärast lõppu.
   Paarilised on lugu2.js ja lugu2-dialoogid.js (kuju ja reeglid on seal kirjas): see fail ainult lisab kirjeid nende tabelitesse. Olendid, paigad ja sündmused on failis lugu2-koodeks.js, esemete lood failis lugu2-esemed.js.
   Kõik laused on failis rpg/MAAILM2.md („Järk 3“) sõna-sõnalt samad (võrdleb f6-lugu.js): muuda alati mõlemat. */
(function (G) {
const R = G.RPG = G.RPG || {};
const L = R.lugu = R.lugu || {};
const lisa = (t, q) => Object.assign(L[t] = L[t] || {}, q), loend = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const D = L.dialoogid = L.dialoogid || {}, d = (id, npc, o, read, valikud) => { const q = D[id] = Object.assign({ npc }, o, { read }); if (valikud) q.valikud = valikud; if (q.alam && !q.kui) q.kui = { on: ['_alam'] }; };

/* ---------- Tegelased. Koit on boss; sammude tuba (magab) ja vastus (küsib) ajal ning pärast lõppu võidetuna istub ta lävel tegelasena. Jaagup jõuab kaile, kui ta on Seisjate teel üles äratatud ---------- */
const KOIT = { voi: [{ yl: 'tuhk', etapp: ['tuba', 'vastus'] }, { on: ['lopp2'], ei: ['lopp2_kutsu'] }] };      // pärast lõppu nii kaua, kui teda ei ole veel nimepidi hüütud (boss peab enne magama jääma: maailm2-tuhk.js, bossina)
lisa('tegelased', {
  koit: { nimi: 'Koit', amet: '', vanus: 0, ala: 'lavi', koht: 'lavi', teenused: [], kui: KOIT, kirjeldus: '' },
  jaagup: { nimi: 'Jaagup', amet: 'Uku’s father', vanus: 34, ala: 'sadam', koht: 'kai', teenused: [], kunst: 'unetu', kui: { on: ['seisja7_koju'] },
    kirjeldus: 'Went to close the door and got further than anyone. Plays a willow pipe.' }
});

/* ---------- Tiitelkaart ---------- */
(L.peatykid = L.peatykid || []).push(
  { nr: 8, yl: 'tuhk', nimi: 'A Handful of Ash',
    tekst: 'In the evening a farmwife banks the embers under ash, so that there is something to blow on in the morning. There is no ash on Päevasaar. Nothing here has ever burned to the end.',
    kokkuvote: 'He meant no one any harm. He left the fire burning for someone who had not come home yet.' });

/* ---------- Ülesanded ---------- */
const PEA8 = (L.PEA || [])[8] || 55000, KORV8 = (L.KORV || [])[8] || 18000;
lisa('ylesanded', {
  tuhk: { nimi: 'A Handful of Ash', peatykk: 8, pea: 1, etapid: [
    { id: 'truuta', tekst: 'Ask Truuta to tell the bedtime story to the end.', siht: { k: 'raagi', npc: 'truuta' } },
    { id: 'tuhk', tekst: 'Ask Tiiu of Koidu for a potful of ash.', siht: { k: 'raagi', npc: 'kylanaine' } },
    { id: 'seisjad', tekst: 'Wake seven gilded people on the Standers’ Road with your shadow.', siht: { k: 'leia', asi: 'seisja', n: 7 } },
    { id: 'tellimus', tekst: 'Read the smiths’ order in the Lantern Foundry.', siht: { k: 'loe', kiri: 'tellimus' } },
    { id: 'lavi', tekst: 'Go to the Threshold.', siht: { k: 'joua', ala: 'lavi' } },
    { id: 'koit', tekst: 'Hold out at the Threshold until Koit falls asleep in your shadow. When his eyes fall shut, stand still between him and the door.', lyhi: 'Hold out at the Threshold until Koit sleeps in your shadow.', siht: { k: 'tapa', t: 'koit', n: 1 } },
    { id: 'tuba', tekst: 'Step over the threshold and look into the room.', siht: { k: 'loe', kiri: 'kaks_voodit' } },
    { id: 'vastus', tekst: 'Answer his question.', siht: { k: 'lipp', lipp: 'lopp2' } } ],
    tasu: { xp: PEA8, taaler: 6000, ese: 'u:seisjasaapad' } },
  homme: { nimi: 'Tomorrow Is His Birthday', peatykk: 8, andja: 'uku', etapid: [
    { id: 'isa', tekst: 'Wake the furthest stander on the Standers’ Road, Uku’s father.', siht: { k: 'kasuta', obj: 'seisja7' } },
    { id: 'uku', tekst: 'Talk to Uku in the harbour.', siht: { k: 'raagi', npc: 'uku' } } ],
    tasu: { xp: KORV8, tooraine: { taevas: 3 } } },
  joon: { nimi: 'The Chalk Line', peatykk: 8, andja: 'truuta', etapid: [
    { id: 'ingel', tekst: 'Ask Ingel why there is a chalk line around Truuta’s bed.', siht: { k: 'raagi', npc: 'ingel' } },
    { id: 'kreet', tekst: 'Talk to Kreet.', siht: { k: 'raagi', npc: 'kreet' } },
    { id: 'tagasi', tekst: 'Talk to Ingel again.', siht: { k: 'raagi', npc: 'ingel' } } ],
    tasu: { xp: KORV8, ese: 'u:pimelatern' } },
  varjukaup: { nimi: 'The Shadow Sells Better', peatykk: 8, andja: 'rein', etapid: [
    { id: 'vari', tekst: 'Talk to Rein’s shadow on the quay.', siht: { k: 'kasuta', obj: 'reinu_vari' } },
    { id: 'rein', tekst: 'Talk to Rein.', siht: { k: 'raagi', npc: 'rein' } } ],
    tasu: { xp: KORV8, tooraine: { taevas: 3 } } }
});

/* ---------- Boss. Viimase sõna ütleb kangelane ise (kes: 'mina'); selleks on vaja ainult tuhka potis, ja selleta Lävele ei jõua ---------- */
lisa('bossid', {
  koit: { nimi: 'Koit', kutsutakse: 'Koit', toeline: null, vihjed: [], kordus: 'lopp2',
    tekstEnne: '“Step aside, please. You are standing in the light. She can’t see the way.”',
    tekstHyyd: '“Yes, presently,” says Koit, and looks past you towards the sea.',
    tekstParast: 'He sleeps sitting up, his back against the doorpost. His hand is still on the door, as if holding it open for someone.',
    opetus: { kes: 'mina', tekst: 'His eyes are falling shut. Stand between him and the door and don’t move.' },
    sona: { kes: 'mina', kui: { on: ['tuhk_potis'] }, tekst: '“Let go,” you say. “Let me.”' },
    jargud: [
      { nimi: 'A Knock at the Door', tekst: '“I knock first. It’s only polite.”' },
      { nimi: 'Lantern Man', tekst: '“Brighter. If she is far away, it has to be brighter.”' },
      { nimi: 'Unslept', tekst: '“I’m not asleep. I’m not asleep. I’m only…”' } ],
    voitluses: ['“You’ve brought the dark in with you. Wipe your feet.”', '“Listen… No, that was the wind.”', '“The soup is hot. She’ll be here while it’s hot.”', '“I asked at every door. They all said it was no bother.”'],
    tekstEnne2: '“I dreamt that I wasn’t sleeping.”',
    voitluses2: ['“Was that the door? … No, that was the wind.”', '“Wipe your feet. The floor has been washed.”', '“A little longer.”'],
    tekstParast2: 'He turns over and sleeps on.' }
});

lisa('nimegaKoletised', {
  viimanesell: { nimi: 'The Last Apprentice', t: 'laternakratt', ala: 'laternakoda', koht: 'praak', lause: '“The master told me to wait until it cools,” he says. The mould is still hot.', tekst: 'He was on the third day of his apprenticeship. The master went to look at the mould and said: wait until it cools. The sun did not cool. He waited honestly.' },
  kaheksas: { nimi: 'The Eighth Stander', t: 'kullatu', ala: 'seisjad', koht: 'valge', lause: 'Seven went to close the door. He went to see why seven had not come back.', tekst: 'There was a list in his pocket: seven names, and a question mark after each. He had not written his own name on it. He thought he was only going for a moment.' }
});
{ const H = L.hyydnimed; if (H && H.inimesemoodi && !H.inimesemoodi.includes('kullatu')) H.inimesemoodi.push('kullatu'); }

/* ############################## Kirjad ja paigutus ############################## */
const K = L.kirjad = L.kirjad || {}, P = L.paigutus = L.paigutus || [];
const kiri = (id, nimi, o, read) => { K[id] = { nimi, tekst: read.join('\n') }; P.push({ ala: o.ala, id: 'k_' + id, p: o.p, tegu: 'loe', kiri: id, silt: o.silt || nimi, koht: o.koht }); };
kiri('tellimus', 'Order', { ala: 'laternakoda', koht: 'vorm', p: 'suurvorm', silt: 'Order fixed to the mould' }, [
  'ORDER FOR THE LANTERN FOUNDRY.',
  'ONE LANTERN. LARGE. IN GOLD, SO THAT IT DOES NOT TIRE.',
  'NO NAME NEEDED, IT IS NOT HER.',
  'SEND ACROSS THE SEA EVERY MORNING. IF ANYONE COMES TO MEET IT, SAY THE SOUP IS HOT.']);
kiri('praagid', 'List of rejects', { ala: 'laternakoda', koht: 'praak', p: 'silt', silt: 'Label beside the rejects' }, [
  'FIRST: TOO FLAT.',
  'SECOND: CAME OUT WITH A FACE. NOT ALLOWED, SHE WOULD BE FRIGHTENED.',
  'THIRD: WENT OFF BY ITSELF AND CAME BACK ALONE.',
  'FOURTH: MUTE, BUT KNOWS THE WAY. WILL DO.',
  'FIVE AND SIX ARE KEPT JUST IN CASE.']);
kiri('sormuseleht', 'Note under the stone', { ala: 'seisjad', koht: 'sormused', p: 'sormusekivi' }, [
  'JAAK HAS GONE. THE RING IS HERE.',
  'MARI HAS GONE TO SEE WHERE JAAK GOT TO.',
  'PEETER HAS GONE AFTER MARI, TOOK BREAD.',
  'FROM HERE EVERYONE WROTE THEIR OWN. LAST LINE: GOING FOR A MOMENT. JAAGUP.']);
kiri('kaks_voodit', 'Two beds', { ala: 'lavi', koht: 'voodid', p: 'supilaud' }, [
  'One bed is unmade. The other is made and the blanket is turned back at the corner, the way you do when someone will be home late.',
  'Between the beds there is a bench, and on it two bowls. One has a plate on top so that the soup won’t get cold.']);
kiri('ukse_kiri', 'Writing above the door', { ala: 'lavi', koht: 'lavi', p: 'koduuks' }, [
  'Two names are carved above the door.',
  'One is KOIT.',
  'The other has been worn smooth by a hand. There is room for three letters.']);
kiri('kolde_kiri', 'Writing above the hearth', { ala: 'lavi', koht: 'kolle', p: 'toakolle' }, [
  'FORGET SLEEP, FEED THE FIRE.',
  'That was said to the bride at a wedding when she was given charge of the hearth. For how long, no one said.']);

/* Seisjad ärkavad ainult varjus nagu päikesekell; iga asi kannab ka oma lippu (kohtade laused failis maailm2-tuhk.js). Koit küsib ise, kui toas on ringi vaadatud. Reinu vari seisab kail algusest peale, jutt tuleb kõrvallooga */
const SEISAB = 'The gold is warm and does not hear. Step towards the light, then your shadow will fall on it.';
P.push(
  { ala: 'seisjad', id: 'seisja1', koht: 'esimene', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'Stander', lipp: 'seisja1_koju', vari: SEISAB, tekst: 'The hand sinks from his eyes. “Six steps,” says the man, looking back towards home. “I didn’t get far.”' },
  { ala: 'seisjad', id: 'seisja2', koht: 'esimene', p: 'seisja', v: 2, asi: 'seisja', tegu: 'kasuta', silt: 'Stander', lipp: 'seisja2_koju', vari: SEISAB, tekst: '“The door is still open,” says the woman. “Someone else can go now.” She leaves at twice the speed she came.' },
  { ala: 'seisjad', id: 'seisja3', koht: 'leib', p: 'seisja', v: 4, asi: 'seisja', tegu: 'kasuta', silt: 'Stander', lipp: 'seisja3_koju', vari: SEISAB, tekst: 'The man feels the bread. It is soft. “I’ll be back by midday,” he says.' },
  { ala: 'seisjad', id: 'seisja4', koht: 'valge', p: 'seisja', v: 3, asi: 'seisja', tegu: 'kasuta', silt: 'Stander', lipp: 'seisja4_koju', vari: SEISAB, tekst: 'The gold crumples like paper. The old man yawns, for quite a while, and then sets off home.' },
  { ala: 'seisjad', id: 'seisja5', koht: 'koer', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'Man and dog', lipp: 'seisja5_koju', vari: SEISAB, dialoog: 'seisja_koer' },
  { ala: 'seisjad', id: 'seisja6', koht: 'valge', p: 'seisja', v: 2, asi: 'seisja', tegu: 'kasuta', silt: 'Stander', lipp: 'seisja6_koju', vari: SEISAB, tekst: '“I was only resting my eyes,” says the woman. There is a scarf over them, and she does not take it off until her back is to the light.' },
  { ala: 'seisjad', id: 'seisja7', koht: 'isa', p: 'seisja', v: 1, asi: 'seisja', tegu: 'kasuta', silt: 'The furthest stander', lipp: 'seisja7_koju', vari: SEISAB, tekst: 'The man looks at the willow pipe in his fist. “Is Uku asleep yet?” he asks, and starts walking before you can answer.' },
  { ala: 'sadam', id: 'reinu_vari', koht: 'kai', p: 'reinuvari', tegu: 'kasuta', silt: 'Rein’s shadow', dialoog: 'rein_vari', kui: { yl: 'varjukaup', etapp: 'vari' } },
  ...['sulge', 'anna'].map(v => ({ ala: 'lavi', id: 'koit_kysib_' + v, koht: 'voodid', ise: 1, dialoog: 'koit_' + v, kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_' + v] } })),
  { ala: 'lavi', id: 'koit_kysib_ytle', koht: 'voodid', ise: 1, dialoog: 'koit_punane', kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_ytle'] } },
  { ala: 'lavi', npc: 'koit', koht: 'lavi', kui: KOIT }, { ala: 'sadam', npc: 'jaagup', koht: 'kai', kui: { on: ['seisja7_koju'] } }
);

/* ################# 8. peatükk: Peotäis tuhka ja teise saare lõpp #################
   Valiku tegu lopp2 avab lõpu vaate (liides-ekraanid.js) nagu esimese saare tegu lopp. koit_ytle on AINUS koht teisel saarel, kus keelatud sõna olla võib: selle jutuni jõuab ainult see, kes on seda juba ise öelnud (lipp lopp_ytle).
   Kui tuli on maha maetud, on Truuta läinud: pooleli jäänud kriidijoone ja sünnipäeva lõpetavad jutud ingel_latern ja uku_hiljem. */
d('truuta_lopuni', 'truuta', { kui: { yl: 'tuhk', etapp: 'truuta', on: ['truuta_tuttav'] }, tahtsus: 100 }, [
  ['mina', 'Tell the story to the end.'],
  ['truuta', 'One day he didn’t come home. The fire was left burning so that he would find the way. And then…'],
  ['jutustaja', 'Truuta looks at the ceiling. In the next room the whispering stops.'],
  ['truuta', 'You go on. I am tired.'],
  ['mina', 'Then they banked the fire under the ash after all.'],
  ['truuta', 'What ash? Our fire has been burning for three years and the bottom of the bucket is clean. Ask where something has burned to the end.'] ]);
d('tiiu_tuhk', 'kylanaine', { kui: { yl: 'tuhk', etapp: 'tuhk', ei: ['halg_labi'] }, tahtsus: 100, tegu: { lipp: 'tuhk_potis' } }, [
  ['mina', 'I need a potful of ash.'],
  ['kylanaine', 'To bank embers? Take it from the top, it’s finer.'],
  ['mina', 'They haven’t put a fire to bed there for three years.'],
  ['kylanaine', 'Then they must be very tired. Bank it shallow. In the morning it’s good to have something to blow on.'] ]);
d('tiiu_pott', 'kylanaine', { kui: { yl: 'tuhk', etapp: 'tuhk', on: ['halg_labi'] }, tahtsus: 100, tegu: { lipp: 'tuhk_potis' } }, [
  ['mina', 'I need a potful of ash.'],
  ['kylanaine', 'To bank embers? Take this. From Rein’s log, the very same pot. He came asking for it back. I didn’t give it to him.'],
  ['mina', 'Four years it burned over there. Here it was done in an hour.'],
  ['kylanaine', 'Well, yes. Here it had a time to finish. Take it from the top, it’s finer.'] ]);
d('koit_sulge', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_sulge'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'You look into the room. Behind your back someone asks: “Has she come?”'],
  ['koit', 'For three years she called. Now it’s quiet. So she must be on her way.'],
  ['koit', 'The soup is hot. I haven’t eaten yet, or she would have to eat alone.'],
  ['jutustaja', 'He looks you in the eye and waits. You have to answer.'] ],
  [{ t: 'No. Let’s bank the fire under the ash.', tegu: { lopp2: 'mata' } }, { t: 'Not yet.', tegu: { lopp2: 'jata' } }, { t: 'Call her by name.', tegu: { lopp2: 'kutsu' } }, { t: 'I need to think a little longer.' }]);
d('koit_anna', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_anna'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'You look into the room. Behind your back someone asks: “Has she come?”'],
  ['koit', 'Every morning an old one walks past here, calling me by name. I asked there too. Hadn’t seen anyone.'],
  ['koit', 'I offered some soup. The old one looked at that second bowl for a long time and then walked on.'],
  ['jutustaja', 'He looks you in the eye and waits. You have to answer.'] ],
  [{ t: 'No. Let’s bank the fire under the ash.', tegu: { lopp2: 'mata' } }, { t: 'Not yet.', tegu: { lopp2: 'jata' } }, { t: 'Call her by name.', tegu: { lopp2: 'kutsu' } }, { t: 'I need to think a little longer.' }]);
d('koit_punane', 'koit', { kui: { yl: 'tuhk', etapp: 'vastus', on: ['lopp_ytle'], ei: ['lopp2'] }, tahtsus: 100 }, [
  ['jutustaja', 'You look into the room. Behind your back someone asks: “Has she come?”'],
  ['koit', 'Every evening something red goes past back there. It makes the fire look dull. I put more wood on.'],
  ['mina', 'You looked her in the eye.'],
  ['koit', 'Whose?'],
  ['jutustaja', 'He looks you in the eye and waits. You have to answer.'] ],
  [{ t: 'No. Let’s bank the fire under the ash.', tegu: { lopp2: 'mata' } }, { t: 'Not yet.', tegu: { lopp2: 'jata' } }, { t: 'Call her by name.', viib: 'koit_ytle' }, { t: 'I need to think a little longer.' }]);
d('koit_ytle', 'koit', { alam: 1 }, [
  ['mina', 'Eha.'],
  ['koit', 'Eha… So short. That could have been said across the threshold too.'] ],
  [{ t: 'Call her.', tegu: { lopp2: 'kutsu' } }]);
d('koit_veel', 'koit', { kui: { on: ['lopp2'], ei: ['lopp2_kutsu', 'lopp_ytle'] }, tahtsus: 100 }, [
  ['jutustaja', 'Koit is sitting on the threshold, his back against the doorpost. His eyes are closed, but he is listening.'],
  ['koit', 'You came back. Do you know now what she was called?'] ],
  [{ t: 'Call her by name.', tegu: { lopp2: 'kutsu' } }, { t: 'Not yet.' }]);
d('koit_veel_punane', 'koit', { kui: { on: ['lopp2', 'lopp_ytle'], ei: ['lopp2_kutsu'] }, tahtsus: 100 }, [
  ['jutustaja', 'Koit is sitting on the threshold, his back against the doorpost. His eyes are closed, but he is listening.'],
  ['koit', 'You came back. You knew something even then. I saw it.'] ],
  [{ t: 'Call her by name.', viib: 'koit_ytle' }, { t: 'Not yet.' }]);
d('charlotte_8', 'charlotte', { kui: { on: ['peatykk7_labi', 'charlotte_tuttav'], ei: ['lopp2'] }, tahtsus: 40, yks: 1 }, [
  ['charlotte', 'In May 1708 my husband went out at night with a spade over his shoulder. I asked where to. He said: to fetch gold.'],
  ['mina', 'And you?'],
  ['charlotte', 'I gave him his gloves, so that his hands would not get cold. By morning there was a white stripe in the east.'],
  ['charlotte', 'For three years I have held that these two things have nothing to do with each other.'],
  ['jutustaja', 'She wipes a line off the slate and writes the same line again.'] ]);
d('uku_8', 'uku', { kui: { on: ['peatykk7_labi', 'uku_tuttav'], ei: ['lopp2'] }, tahtsus: 39, yks: 1 }, [
  ['uku', 'When the door closes, it’ll be dark.'],
  ['mina', 'Are you afraid of the dark?'],
  ['uku', 'I don’t remember. I was still a child then.'] ]);
d('hilja_8', 'hilja', { kui: { on: ['peatykk7_labi'], ei: ['lopp2'] }, tahtsus: 40, yks: 1 }, [
  ['hilja', 'I heard you’re going there. To the door. Don’t speak right away. Stand there a bit first, so he sees you’re in no hurry.'],
  ['hilja', 'It would have been easier for me.'] ]);
d('seisja_koer', 'jutustaja', { tahtsus: 60 }, [
  ['jutustaja', 'The dog sniffs your shadow and gets up. Then the man gets up.'],
  ['jutustaja', '“I only went to have a look,” says the man. For three years the dog has been looking at him in the direction of home.'],
  ['jutustaja', 'They go. The dog in front, the man behind, and neither of them runs.'] ]);
d('uku_homme', 'uku', { kui: { on: ['peatykk7_labi', 'uku_tuttav'], ei: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'homme' } }, [
  ['uku', 'It’s my birthday tomorrow. I’ll be seven. Dad went to close the door first and promised to bring me a willow pipe.'],
  ['mina', 'When did he go?'],
  ['uku', 'Today. Everyone says it was ages ago. But today is still today.'],
  ['uku', 'He’s the furthest away. He takes really big steps.'] ]);
d('uku_homme_lopp', 'uku', { kui: { yl: 'homme', etapp: 'uku', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['jutustaja', 'A man is sitting on the edge of the quay, playing a willow pipe. It sounds like a duck.'],
  ['uku', 'He said he started back straight away.'],
  ['jaagup', 'I was meant to close the door. Didn’t get there. Came home instead.'],
  ['jutustaja', 'Uku thinks it over.'],
  ['uku', 'Somebody else can close a door. Somebody else can’t be Dad.'],
  ['uku', 'Here, have these. I found these stones when I was waiting for you. Three of them, from the sky.'] ]);
d('uku_hiljem', 'uku', { kui: { on: ['lopp2', 'uku_tuttav'], ei: ['homme_labi'] }, tahtsus: 60, tegu: { lopeta: 'homme' } }, [
  ['uku', 'I turned seven. Dad made me a pipe too, it sounds like a duck. It was you who woke him up.'],
  ['uku', 'These stones are for you. Three of them, from the sky. I kept them till my birthday.'] ]);
d('truuta_joon', 'truuta', { kui: { on: ['peatykk7_labi', 'truuta_tuttav'], ei: ['lopp2'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'joon' } }, [
  ['truuta', 'Ingel drew a chalk line around my bed. No strange shadow may cross it.'],
  ['mina', 'What for?'],
  ['truuta', 'So that evening won’t get in. It has long been evening for me. I am seventy-eight.'],
  ['truuta', 'You talk to her. She doesn’t listen to me. I am only her mother.'] ]);
d('ingel_joon', 'ingel', { kui: { yl: 'joon', etapp: 'ingel', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['mina', 'Why is there a chalk line around the bed?'],
  ['ingel', 'When evening comes, she will go. I said it myself: she won’t live until evening.'],
  ['ingel', 'Then someone knocked and asked if the light was a bother. What would you have said?'],
  ['mina', 'She is ready.'],
  ['ingel', 'I’m not. I’ll be the one sitting here alone when she goes.'] ]);
d('kreet_joon', 'kreet', { kui: { yl: 'joon', etapp: 'kreet', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['mina', 'Ingel can’t part with her mother. She’s afraid she’ll be left sitting there alone.'],
  ['jutustaja', 'Kreet looks at her open hand.'],
  ['kreet', 'I’m coming with you. My hands are free now.'] ]);
d('ingel_joon_lopp', 'ingel', { kui: { yl: 'joon', etapp: 'tagasi', ei: ['lopp2'] }, tahtsus: 60 }, [
  ['jutustaja', 'Kreet is already sitting by the bed, knitting a stocking. Truuta watches it grow.'],
  ['mina', 'Kreet is staying here.'],
  ['jutustaja', 'Ingel looks at her mother, then at Kreet. Then she rubs out the chalk line with her foot and says nothing.'],
  ['truuta', 'There. Now there’s room in here.'],
  ['truuta', 'There is a lantern under the bed. I keep a little dark in it. Take it with you, I won’t be needing it much longer.'] ]);
d('ingel_latern', 'ingel', { kui: { on: ['lopp2', 'ingel_tuttav'], ei: ['joon_labi'] }, tahtsus: 60, tegu: { lopeta: 'joon' } }, [
  ['jutustaja', 'The bed is made. There is a chalk line on the floor and Ingel is standing on it.'],
  ['ingel', 'There was a lantern under the bed. She said it’s for you. There is a little dark inside.'],
  ['ingel', 'I have some of my own now too.'] ]);
d('rein_kaup', 'rein', { kui: { saar: 2, on: ['peatykk7_labi'] }, tahtsus: 42, yks: 1, tegu: { alusta: 'varjukaup' } }, [
  ['rein', 'It isn’t stuck. It’s trading.'],
  ['mina', 'Who?'],
  ['rein', 'My shadow. Stands on the quay and says nothing. Today it has sold three things, I’ve sold one, and that one was brought back.'],
  ['rein', 'Go and ask what it wants. It won’t talk to me. It never used to either, but back then I didn’t notice.'] ]);
d('rein_vari', 'jutustaja', { kui: { yl: 'varjukaup', etapp: 'vari' }, tahtsus: 60 }, [
  ['jutustaja', 'The shadow stands on the quay with a crate in its arms. It says nothing. It holds out its hand.'],
  ['jutustaja', 'You put one thaler in its palm. The hand stays open.'],
  ['jutustaja', 'The shadow breaks something in half in the air, like bread, and points along the quay. Rein is standing there, pretending to look at the sea.'] ]);
d('rein_kaup_lopp', 'rein', { kui: { saar: 2, yl: 'varjukaup', etapp: 'rein' }, tahtsus: 60 }, [
  ['mina', 'It wants half.'],
  ['rein', 'Half! What for? … It did sell three.'],
  ['jutustaja', 'Rein counts the money into two piles. He puts one in his pocket and the other on the ground at his feet.'],
  ['rein', 'Half each. Like with Priidu.'],
  ['jutustaja', 'The shadow comes back. It walks half a step ahead of Rein now.'],
  ['rein', 'Take three stones as well. The shadow was selling. I’m giving, or we’ll be back to doing sums.'] ]);

/* ---------- Teise saare lõpud: valik jutust koit_sulge, koit_anna, koit_punane (või hiljem koit_veel). Rida: [kes, tekst, tingimus]. Lipud pärast valikut: lopp2 (väärtus on lõpu id) ja lopp2_<id>.
   Read valib R.lugu.lopuRead(K, id, osa), epiloogi R.lugu.epiloog2(K, id). „kutsu“ küsib sõna, kui lipp lopp_ytle puudub; vale on tavaline vastus, parast tuleb ainult ühe sõna peale. {nimi} on lõpus „anna“ kangelase endine nimi. ---------- */
L.lopud2 = {
  mata: {
    nimi: 'Bank the fire under the ash', valik: 'Tell him the truth.', selgitus: 'Evening comes to everyone at once. No one is asked any more.',
    read: [
      ['mina', 'No. She hasn’t come.'],
      ['mina', 'She is asleep. I closed the door myself.', { on: ['lopp_sulge'] }],
      ['koit', 'Is she warm there?', { on: ['lopp_sulge'] }],
      ['mina', 'Yes.', { on: ['lopp_sulge'] }],
      ['mina', 'The old one who walks past in the mornings is her. She doesn’t remember.', { on: ['lopp_anna'] }],
      ['koit', 'She said good morning to me.', { on: ['lopp_anna'] }],
      ['mina', 'That red is her. Your fire shines in her eyes and she can’t find the door.', { on: ['lopp_ytle'] }],
      ['koit', 'And every time I put more wood on.', { on: ['lopp_ytle'] }],
      ['koit', 'But what if she does come one day and it’s dark here?'],
      ['mina', 'Then she’ll knock.'],
      ['jutustaja', 'You hand him the pot. He banks the embers himself, a handful at a time. Over the last ember his hand stops for a little while.'],
      ['koit', 'I’ll just close my eyes for a moment.'],
      ['jutustaja', 'The cuckoo stops halfway through its call. Then a nightingale starts to sing.'] ],
    epiloog: [
      ['jutustaja', 'Evening comes to the whole island at once. At Uustalu people take off their shoes. On Wake Hill twenty coffins are lowered, and Aadam shows people where to hold.'],
      ['jutustaja', 'Truuta tells the bedtime story to the end. Uku is already asleep.'],
      ['jutustaja', 'In the morning fourteen people do not wake up, and Truuta is one of them. Everyone else wakes, even those you put to sleep.'],
      ['jutustaja', 'No one wakes Koit. People blow on the fire now, taking turns, by Lady Charlotte’s list.'],
      ['jutustaja', 'The first snow falls on Loojasaar. Some mornings come late. “It was Rein’s turn today,” people say at the well.'],
      ['jutustaja', 'One sleeps there, the other here. Between them is the sea.', { on: ['lopp_sulge'] }],
      ['jutustaja', 'Every morning {nimi} walks past that door on tiptoe, because someone is asleep inside.', { on: ['lopp_anna'] }],
      ['jutustaja', 'Every evening someone sits on the step and does not knock. She is used to waiting.', { on: ['lopp_ytle'] }],
      ['jutustaja', 'Uku’s tooth comes out. He throws it behind the stove. “Mouse, mouse, here’s a tooth of bone, give me one of iron.” He doesn’t ask for gold.'] ],
    pealkiri: 'First snow' },
  jata: {
    nimi: 'Not yet', valik: 'Don’t tell him anything.', selgitus: 'The fire stays lit. Whoever wants evening has your shadow and the boat.',
    read: [
      ['jutustaja', 'You open your mouth and close it again.'],
      ['mina', 'Not yet.'],
      ['koit', 'Well. It’s a long way.'],
      ['jutustaja', 'He puts more wood on and turns back the corner of the blanket on the other bed again.'],
      ['koit', 'The light isn’t a bother to you, is it?'],
      ['mina', 'No bother.'],
      ['jutustaja', 'Only then do you hear what you said.'] ],
    epiloog: [
      ['jutustaja', 'Whoever wants evening steps through your shadow and gets into the boat. Koit sits on the threshold and raises the fire higher so that they can see the way.'],
      ['jutustaja', 'On Loojasaar, smoke rises from three chimneys in the Empty Farms.'],
      ['jutustaja', 'Truuta sits under the apple tree in Koidu village and watches it get dark. In the morning there is one more glove on Ell’s wall.'],
      ['uku', 'He is still waiting.'],
      ['jutustaja', 'At night there is a straight white stripe in the east. It gets neither wider nor narrower.'] ],
    pealkiri: 'Not yet' },
  kutsu: {
    nimi: 'Call her by name', valik: 'Call her by name.', selgitus: 'Koit does not remember what she was called. You must know it yourself.',
    kysimus: '“I never called her by name. Now I don’t even remember it. What was she called?”', vale: '“No. That wasn’t her.”', parast: '“No. That comes after her.”', tyhi: 'He waits. It’s a long way.',
    abi: [ // pärast 3. ja 6. valet vastust
      '“It was above the door, next to my name,” he says. “Three letters. I stroked them every time I walked past, and now the place is smooth.”',
      '“In the morning there is me,” he says. “In the evening there was her. People know the word. They stood outside the door with it.”' ],
    read: [
      ['jutustaja', 'You say it. Koit repeats it.', { ei: ['lopp_ytle'] }],
      ['koit', 'So short. That could have been said across the threshold too.', { ei: ['lopp_ytle'] }],
      ['jutustaja', 'He banks the embers under the ash himself and calls across the sea, the way you call someone in to eat.'],
      ['jutustaja', 'In the east it grows dark. The cuckoo stops halfway through its call.'],
      ['jutustaja', 'Then another light comes from the west, a red one, and it is walking. On the threshold it stops.'],
      ['koit', 'Come in. No one says hello across a threshold.'],
      ['jutustaja', 'The soup is still hot.'] ],
    epiloog: [
      ['jutustaja', 'The grave opens from the inside. Seven people come out with the Old Sun, and the smallest is holding her hand. At the jetty Jaen ties up the boat. With one knot.', { on: ['lopp_sulge'] }],
      ['vanapaike', 'I kept it clean.', { on: ['lopp_anna'] }],
      ['jutustaja', 'She gives you back your name. It is still warm.', { on: ['lopp_anna'] }],
      ['ell', 'There. That’s you.', { on: ['lopp_anna'] }],
      ['jutustaja', 'Evening comes to the whole island at once. At Uustalu people take off their shoes. On Wake Hill twenty coffins are lowered, and Aadam shows people where to hold.'],
      ['jutustaja', 'Truuta tells the bedtime story to the end and falls asleep. In the morning she does not wake up.'],
      ['jutustaja', 'In the morning Koit is woken. For the first time. By name.'],
      ['jutustaja', 'The Old Sun walks low over the land herself again and calls everyone by name. The golden lantern stays on its peg.'],
      ['jutustaja', 'On the shortest night the sky stays red until morning. Then they both stand on the threshold at once.'],
      ['jutustaja', 'Uku’s tooth comes out. He throws it behind the stove. “Mouse, mouse, here’s a tooth of bone, give me one of iron.” He doesn’t ask for gold.'] ],
    pealkiri: 'Two beds' }
};
/* Epiloogi lisaread: kõrvalloo lipp ja lause; ainult lõppudes, kus õhtu tuleb */
L.epiloogiRead2 = [
  { kui: { on: ['joon_labi'] }, rida: ['jutustaja', 'Ingel held one hand and Kreet the other. The chalk on the floor can’t be seen any more.'] },
  { kui: { on: ['homme_labi'] }, rida: ['jutustaja', 'Uku turns seven. His father plays the willow pipe and everyone says it’s lovely. Uku doesn’t correct them.'] },
  { kui: { on: ['varjukaup_labi'] }, rida: ['jutustaja', 'Rein’s shadow trades at night now too. Rein sleeps and gets half.'] },
  { kui: { on: ['kott_labi'] }, rida: ['jutustaja', 'Jupp sits outside Ingel’s door, an empty sack on his knees. He is waiting for morning, to put some light in it.'] },
  { kui: { on: ['uni_labi'] }, rida: ['jutustaja', 'In the morning there are only three pairs of shoes at the mouth of the Night Cave. Their toes point into the cave, and no one turns them round.'] },
  { kui: { on: ['tund_labi'] }, rida: ['jutustaja', 'Fourteen children walk to school by the clock. There is a new chapter on the blackboard.'] } ];

/* Rea tingimus */
const kehtib = (K, r) => { const l = (K && K.edu && K.edu.lipud) || {}, k = r[2]; return !k || (loend(k.on).every(f => l[f]) && !loend(k.ei).some(f => l[f])); };
const nimega = (K, r) => [r[0], r[1].replace(/\{nimi\}/g, (K && K.edu && K.edu.antudNimi) || (K && K.nimi) || '———')];
/* Read kohe pärast valikut (osa 'read') või epiloog koos kõrvallugude jälgedega (enne viimast rida; lõpus „jata“ neid ei ole) */
L.lopuRead2 = (K, id) => L.lopud2[id].read.filter(r => kehtib(K, r)).map(r => nimega(K, r));
L.epiloog2 = (K, id) => { const e = L.lopud2[id].epiloog.filter(r => kehtib(K, r)), lisa = id === 'jata' ? [] : L.epiloogiRead2.filter(q => L.sobib(K, q.kui)).map(q => q.rida); return e.slice(0, -1).concat(lisa, e.slice(-1)).map(r => nimega(K, r)); };
/* Mida Koit vastab sõnale, mille mängija kirjutas: 'oige', 'parast' (sõna, mis tuleb pärast teda) või 'vale' */
const PARAST = ['dusk'];
L.nimeVastus2 = s => (L.nimeKontroll(s) ? 'oige' : PARAST.includes(String(s == null ? '' : s).toLowerCase().replace(/[^\p{L}]/gu, '')) ? 'parast' : 'vale');

/* ---------- Ütlused ---------- */
/* Kuni lõpuni: Jaagup on kail kohe, kui ta on üles äratatud */
lisa('jutud', { jaagup: ['Three years I stood on one leg. My legs still think I’m on my way.', 'Uku asked if the door was pretty. I didn’t get that close.'] });
/* Pärast teise saare lõppu. ohtu: lõpud mata ja kutsu; jata: tuli jäi põlema; kyla: Loojasaarel lõpu id järgi. Päevasaarel asendavad need kõik varasemad jutud */
L.jutudLopp2 = {
  ohtu: {
    charlotte: ['There is no queue any more. I have written the prices on the slate.', 'I pushed the cupboard away from the window. It turns out there is a window there.'],
    ott: ['In the evening I put the hammer down. The first evening my hand didn’t believe it.', 'A ship makes a good roof. Now you can also see where the stars come through.'],
    hilja: ['There are five belts left in the chest. Those I’m not selling.', 'I didn’t put the bonnet on. Tanel said my hair is pretty too. Said it slowly.'],
    kreet: ['The jumper is finished. Ott has two warm things now.', 'Truuta’s stocking stopped one stitch short. Let it be.'],
    ingel: ['The next room is quiet. I still listen.', 'The child sleeps, the sick sleep. I don’t know what a healer does at night.'],
    uku: ['The dark is bigger than I remembered.', 'I turned seven yesterday. I’ve got one tooth less, so altogether it’s the same.'],
    jaagup: ['In the evening I close the door. Only my own.', 'Uku says the pipe sounds like a duck. The duck has made no comment.'],
    rein: ['I sell candles now. In the evening the price is different.', 'The pillows were all brought back. Now they ask for blankets.'],
    koolmeister: ['The lesson now ends at six o’clock. In the morning they come back by themselves. I had not put that in the timetable.', 'For homework I told them to sleep. Everyone managed.'],
    tanel: ['I swept the barn. There was one night’s worth of dust.', 'I dance sometimes. Less than before, and not alone.'],
    ebba: ['In the morning everyone looks for their own shoes. Such a noise. I’m glad to listen to it.'],
    jupp: ['The work ran out. Jupp sits. Sitting is work too.', 'It’s dark in the sack now. Jupp is keeping it, in case someone needs some in the morning.'],
    koiemees: ['… let it come… I’ll catch it…', 'Rope Man is sleeping lying down. The rope is beside him, coiled up.'] },
  jata: {
    charlotte: ['The queue goes on. Those who cannot reach your shadow take the boat.', 'If someone doesn’t want to go, I say nothing. I know how it is.'],
    ott: ['The boat takes them across for the evening and brings them back by morning. I sleep at Laas’s place. We snore in time.', 'I forge nails for both sides. Over there they wear out.'],
    hilja: ['Tanel and I went to Loojasaar in the dark. We sat outside the shop. Nothing happened. It was lovely.'],
    kreet: ['I’m knitting a blanket. Half is for the light, half for the dark. It’s warmest in the middle.'],
    ingel: ['She got into the boat by herself. Put her hand in the water and said it was cool.'],
    uku: ['He is still waiting. I took his bowl back to him.', 'I’ll be seven tomorrow. Dad said we’ll sail across the sea for it, tomorrow gets there.'],
    jaagup: ['Now and then I look east. He raises his fire, I raise my cap.'],
    rein: ['The ticket there is cheap. The way back is expensive. It’s like that everywhere.'],
    koolmeister: ['The lesson ends when the boat leaves. No one is late.'],
    tanel: ['The barn is empty and light. I go and stand there sometimes. I don’t start dancing.'],
    ebba: ['Some take the boat now with their shoes in their hands. I tell them to put them on.'],
    jupp: ['There is still light left. Work that never ends! Jupp is happy.'],
    koiemees: ['… is someone coming… they’ll come…'] },
  kyla: {
    mata: {
      ell: ['Morning was late. Siim said it was Rein’s turn. Rein said it was Siim’s.'],
      laas: ['The first snow came. In front of the forge it melts before it lands.'],
      viiu: ['Snow is clean work. You can see every track.'],
      holst: ['I wrote: first snow. Last year I could not find that line.'],
      kylanaine: ['If their fire over there ever does go out, we have embers. I won’t be asking for the pot back.'] },
    jata: {
      ell: ['Truuta sat here one evening. I knitted her a glove. She didn’t want the other one.'],
      laas: ['Ott comes here to sleep. In the morning there are two hammers and one beat.'],
      viiu: ['There are many strangers and all they want is to sleep. I’ve never had such easy patients.'],
      holst: ['I write down who came off the boat. And who went back. The second line is shorter.'],
      kylanaine: ['Three chimneys in the Empty Farms are smoking. I took them a bucket and put bread on top.'] },
    kutsu: {
      ell: ['She walked past and said good morning to me. By name.'],
      laas: ['Something warm touched my face and went on across the sea. I said good evening. I think someone answered.'],
      viiu: ['No one knocked in the evening. Everyone was standing outside.'],
      holst: ['I wrote down what time it got dark. I haven’t had such a beautiful line for a long time.'],
      kylanaine: ['I still lay three plates too many. Yesterday two of them came.'] } }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
