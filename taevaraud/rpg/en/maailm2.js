/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm2.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare (Päevasaar) alad, nimega kohad, ilm, heli, koletised alade kaupa ja teede pikkused.
   Paariline on maailm.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Laetakse pärast faile maailm-asustus.js ja maailm-kyla.js; ehitajad on failides maailm2-sadam.js, maailm2-valjas.js, maailm2-pank.js, maailm2-tuhk.js ja maailm2-sees.js.

   Uued väljad ala andmetes (M.tee tulemus), mida teised loevad:
     ala.suurvari   Uint8Array(w · h), 1 = panga, torni või rehe suur vari: seal sul oma varju ei ole (mootor teeb maa tumedaks, R.vari.on loeb reeglit)
     ala.riba       { x, y, suund, l, w } rehealuse valgusriba: algab idaväravast (x, y), suund on see, kuhu valgus langeb. Pillimees ribast ei lahku
     ala.varjud     [{ x, y, kunst, suund, m }] varjud ilma omanikuta (suund radiaanides): keegi seisis siin esimesel õhtul. Ainult pilt
     ala.tornid     [{ x0, y0, x1, y1 }] müürist kokku pandud torn: mootor laseb ta madalaks korraga ja ainult siis, kui kangelane on ise tema taga (muidu läheksid nurgad tükkhaaval, nagu toa seinad)
     ala.lavastus   (S, dt) => {}: väike ajakava alal (ülesõit, hanerida, loo jäljed kail); sim.js kutsub seda igal sammul
     ala.linnud     { x, y, r, n } linnuparv Pesitsuskalju kohal; selle all on ümmargune suur vari
     ala.tahed      { x, y, rx, ry, n } Tähejärv: n = magama pandud inimesi, kuni 300
     ala.asjad[].vari 1 = sama pildi teine eksemplar loo asja all, ainult varju pärast (V2.valmis) */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {};
const lisa = (T, uued) => { for (const k in uued) if (!(k in T)) T[k] = uued[k]; return T; };      // olemasolevat kirjet ei muudeta kunagi

/* ---------- Alad ----------
   Väljad on kirjas failis maailm.js. Ülesõidul välja kaart ei ole: seda paika kaardil ega loendites ei näidata ja tagasi sinna ei saa.
   Tee läheb valgusele vastu: kaardil itta, ekraanil üles paremale. Linnupank, Kadakavälja neljas naaber, ja kõik tema taga ilmuvad kaardile lipuga peatykk6_labi; seni on pangatee kinni. */
const A = (nimi, lyhi, tase, kaart, naabrid, v) => Object.assign({ nimi, lyhi, saar: 2, peatykk: 6, tase, sees: 0, teekivi: 1, naabrid, kui: { on: ['lopp'] } }, kaart ? { kaart } : null, v);
const J2 = v => Object.assign({ peatykk: 7, kui: { on: ['lopp', 'peatykk6_labi'] } }, v);
const J3 = v => Object.assign({ peatykk: 8, kui: { on: ['lopp', 'peatykk7_labi'] } }, v);
lisa(M.alad = M.alad || {}, {
  ylesoit:    A('Between Night and Day', 'There is a straight line in the sea here.', [38, 38], null, [], { teekivi: 0 }),
  sadam:      A('Evening Harbour', 'The only evening on this island is in the harbour’s name.', [38, 38], [11.2, 11.6], ['kyla', 'kadakavali'], { rahulik: 1 }),
  kadakavali: A('Juniper Field', 'There are more shadows here than junipers.', [38, 39], [27.9, 13.8], ['sadam', 'uustalu', 'tuletorn', 'linnupank']),
  tuletorn:   A('Lighthouse', 'The lamp is lit when it gets dark.', [39, 40], [18.2, 11.9], ['kadakavali'], { teekivi: 0, lisa: 1 }),
  uustalu:    A('Uustalu', 'Everyone is invited. No one wants to be the first to go home.', [40, 42], [34.4, 23.1], ['kadakavali', 'ollekelder'], { boss: 'pillimees' }),
  ollekelder: A('Ale Cellar', 'Only the closing words of the speech are left.', [40, 41], [31.4, 28.8], ['uustalu'], { teekivi: 0, lisa: 1, sees: 1 }),
  linnupank:  A('Bird Cliff', 'The birds cannot settle for the night.', [42, 43], [34.9, 10.8], ['kadakavali', 'ookoobas', 'valvemagi', 'lubadus'], J2()),
  ookoobas:   A('Night Cave', 'There are stars on the ceiling. They move.', [43, 45], [35.3, 1.6], ['linnupank'], J2({ sees: 1 })),
  valvemagi:  A('Wake Hill', 'No one is buried here. Yet.', [45, 46], [40.7, 14.8], ['linnupank', 'seisjad'], J2({ boss: 'kandja' })),
  lubadus:    A('The Promise', 'The ship sails with the evening wind.', [43, 44], [42.2, 1.6], ['linnupank'], J2({ teekivi: 0, lisa: 1 })),
  seisjad:    A('The Standers’ Road', 'Each one got a little further than the last.', [46, 48], [45.9, 14.6], ['valvemagi', 'laternakoda', 'lavi'], J3()),
  laternakoda: A('Lantern Foundry', 'This is where the sun was made. The rejects are still here.', [47, 48], [43.9, 21.2], ['seisjad'], J3({ teekivi: 0, lisa: 1, sees: 1 })),
  lavi:       A('The Threshold', 'No one says hello across a threshold.', [49, 50], [50.4, 13.3], ['seisjad'], J3({ boss: 'koit', lahti: K => M.kehtib({ yl: 'tuhk', etapp: ['lavi', 'koit', 'tuba', 'vastus'] }, K) || !!(K && K.edu && K.edu.lipud && K.edu.lipud.lopp2) }))      // lahti: enne seda sammu on väljapääs kinni, kuigi paik on kaardil näha

});

/* ---------- Kohad ---------- */
lisa(M.kohad = M.kohad || {}, {
  ylesoit: {
    serv: { n: 'Edge of Day', t: 'The water here is two colours. The line between them is straight.' }
  },
  sadam: {
    kai: { n: 'Quay', t: 'The end of the quay reaches out of the shade. People queue there and look down.' },
    paat: { n: 'Wedding Boat', t: 'The oars are dripping. They dripped just like this when the boat set out in May.' },
    korts: { n: 'The Lady’s Tavern', t: 'There is a sheet over the window and a cupboard in front of the sheet. Everyone sits with their back to the cupboard.' },
    sepikoda: { n: 'Ott’s Smithy', t: 'Ott forges under an upturned ship. Nothing hangs from the biggest hook.' },
    kirst: { n: 'Hilja’s Dowry Chest', t: 'Take a belt out, and the chest is still full to the brim.' },
    ravi: { n: 'Ingel’s House', t: 'There is a chalk line on the floor. No stranger’s shadow may cross it.' },
    serv: { n: 'Edge of the Shade', t: 'The cliff’s shadow ends here. The edge is straight, and the children do not step over it.' }
  },
  kadakavali: {
    algus: { n: 'Where Day Begins', t: 'The light begins here. One foot is still cool, the other is already hot.' },
    varjud: { n: 'Masterless Shadows', t: 'There are twenty junipers here. There are thirty-one shadows.' },
    kell: { n: 'Sundial', t: 'The shadow is almost on six. It has been almost there for the fourth year.' },
    kool: { n: 'School Under the Open Sky', t: 'The homework is on the blackboard. No one has been allowed home yet.' },
    karjus: { n: 'Sheepfold', t: 'The shepherd began to count sheep so that sleep would come. He is still counting.' },
    niitja: { n: 'Unfinished Swath', t: 'The scythe swings. Behind the mower the grass is standing again.' },
    pesa: { n: 'Nest in the Juniper', t: 'A bird has sat on its eggs here for four springs. It does not know what it is doing wrong.', saladus: 1 }
  },
  tuletorn: {
    torn: { n: 'Lighthouse', t: 'The tower is solid stone inside. The keeper has nowhere to go but up.' },
    vari: { n: 'Shadow of the Tower', t: 'The longest shadow on the island. Here sit those whose own shadow is elsewhere.' }
  },
  uustalu: {
    varav: { n: 'Birch Gate', t: 'The birches were brought from the forest three years ago. The leaves are fresh.' },
    vankrid: { n: 'The Guests’ Carts', t: 'The horses are in harness. Every guest promised to leave after the next tune.' },
    laud: { n: 'Long Table', t: 'Beside every plate is a hat. That is how you keep your place when you go to dance for a moment.' },
    plats: { n: 'Dancing Ground', t: 'Everyone’s shoes are like new. No one wants to take them off and look.' },
    ait: { n: 'The Bride’s Granary', t: 'The bonnet is on its peg, the pin still in it. The bride stepped out for a moment to get her breath.' },
    kolle: { n: 'Barn Hearth', t: 'The ash keeper sits with an axe across his knees and guards the ash. There is no ash.' },
    rehi: { n: 'Threshing Floor', t: 'Light falls through the gate onto the floor. No one dances on its edge.' },
    kamber: { n: 'Room of Presents', t: 'Seven pairs of gloves, a name on every pair. All are for the daughters of one farm.', saladus: 1 }
  },
  ollekelder: {
    vaadid: { n: 'Ale Barrels', t: 'The barrels never run dry. In the first week that was thought to be luck.' },
    laud: { n: 'The Wedding Master’s Table', t: 'The wedding master rose to say his closing words. A polite person does not leave during a speech.' }
  },
  linnupank: {
    astang: { n: 'Limestone Ledge', t: 'Every layer is an old seabed. The top one is today’s.' },
    pesad: { n: 'Nesting Rock', t: 'Birds circle above the rock. Their shadows on the rock do not move.' },
    suled: { n: 'Feather Field', t: 'Feathers are falling. Not one of them has reached the ground.' },
    rong: { n: 'Funeral Procession', t: 'A coffin is lying in the road. Each bearer thinks he is waiting for the others.' },
    kingad: { n: 'Shoes at the Cave Mouth', t: 'The shoes are in a row, toes pointing out. That makes it easy to leave when you wake.' },
    auk: { n: 'Smugglers’ Hole', t: 'The barrels bear the stamps of three kingdoms. The fourth was cut from a turnip.', saladus: 1 }
  },
  ookoobas: {
    read: { n: 'Rows of Sleepers', t: 'They lie in the order they came. The last one did not even take his cap off.' },
    jarv: { n: 'Star Lake', t: 'There are stars in the lake. Above it there is no sky, only butterflies.' },
    hallid: { n: 'Cradles', t: 'The children were brought here first of all. The cradles are still rocking a little.' },
    koiemees: { n: 'The Rope Man’s Place', t: 'The rope man sleeps standing up, as he did on the quay. The rope is still in his hand.' },
    pilt: { n: 'Picture on the Wall', t: 'Two figures stand on a threshold. Neither wears a wreath.' },
    kasukad: { n: 'Coat Corner', t: 'The moths have eaten the fur coats. The buttons are laid out in a row.', saladus: 1 }
  },
  valvemagi: {
    jalam: { n: 'Resting Stone', t: 'Here the coffin is set down for a moment. Some have rested for three years.' },
    read: { n: 'Coffin Rows', t: 'There is a cap on the lid of every coffin. That tells the watcher whom he is sitting with.' },
    pingid: { n: 'Watchers’ Benches', t: 'A watcher must not fall asleep before the burial. No one has broken the rule.' },
    kohtupuu: { n: 'Court Tree', t: 'The branch was chosen and the rope was brought. Then they settled down to wait for evening.' },
    haud: { n: 'Villu’s Grave', t: 'An old man walks round the grave. The grass in his tracks still stands upright.' },
    oma: { n: 'Coffin Made in Advance', t: 'The coffin is empty and made to measure. Its owner comes to look at it now and then.', saladus: 1 }
  },
  lubadus: {
    tekk: { n: 'Deck', t: 'The sails are up. The wind promised to come in the evening.' },
    kajut: { n: 'Captain’s Table', t: 'There are two crosses on the chart: from where and to where. They are in one and the same place.' }
  },
  seisjad: {
    viit: { n: 'Signpost', t: 'The sign points towards the light. It has one word on it: CLOSED.' },
    esimene: { n: 'The first stander', t: 'He got six steps. His hand is over his eyes, as if this would pass in a moment.' },
    leib: { n: 'The third stander', t: 'He has bread under his arm. He reckoned he would be back by midday.' },
    valge: { n: 'White ground', t: 'From here on the grass has no colour. The colour stayed where there was less light.' },
    koer: { n: 'The dog', t: 'A dog sits beside a gilded man. No one has gilded the dog. It just won’t leave.' },
    isa: { n: 'The furthest stander', t: 'A willow pipe in one hand. The other is already reaching for the door.' },
    sormused: { n: 'Ring stone', t: 'Here they took off their rings. They hoped the gold would not know them then.', saladus: 1 }
  },
  laternakoda: {
    vorm: { n: 'The great mould', t: 'A whole house would fit in the mould. This is where the sun cooled.' },
    praak: { n: 'The rejects', t: 'These are the lanterns that did not turn out. All of them are lit.' }
  },
  lavi: {
    ots: { n: 'Land’s end', t: 'Your shadow here is longer than the road you came by.' },
    riit: { n: 'The woodpile', t: 'Firewood is stacked all the way to the sea. One man split all of it.' },
    rada: { n: 'Path to the sea', t: 'Someone walked here every evening to meet somebody. The tracks are all one person’s.' },
    lavi: { n: 'The Threshold', t: 'An ordinary door, like at any farm. All the light comes from there.' },
    voodid: { n: 'Two beds', t: 'A small room. Between the two beds there is space for a bench, and on the bench for a bowl of soup.' },
    kolle: { n: 'The hearth', t: 'The hearth is swept clean. There is no ash here.' },
    kuub: { n: 'Someone else’s coat', t: 'A coat hangs on the peg. It has been aired every spring.', saladus: 1 }
  }
});
/* Kohad, mille tekst looga muutub: { ala: { koht: [lipp, tekst] või loend selliseid paare, kehtib viimane sobiv } }. Paneb paika V2.valmis; Valvemäel kehtib uus tekst kohe pärast matust */
/* Paiga laadimislause pärast lippu: ala → [lipp või loend lippe, mis peavad kõik olemas olema, lause]. M.lyhi(id, K) annab õige lause (laadimine, paiga kaart, saare kaart) */
M.LYHI_HILJEM = { valvemagi: ['villu_maetud', 'One man is buried here. The earth stayed damp.'], seisjad: [[1, 2, 3, 4, 5, 6, 7].map(n => 'seisja' + n + '_koju'), 'The road is empty. In eight places the grass is still flat.'] };
M.KOHT_HILJEM = {
  sadam: { sepikoda: ['peatykk7_labi', 'Ott forges under an upturned ship. The biggest hook is in the tavern now, with a soup pot hanging from it.'] },
  linnupank: { kingad: ['uni_labi', 'The shoes are in a row, toes pointing out. One pair points towards the cave.'] },
  valvemagi: { haud: ['villu_maetud', 'The earth is damp and stays damp. No one needs to be set to watch here.'], kohtupuu: ['villu_maetud', 'The branch is still there. The rope has been unravelled and used for tow.'] },
  seisjad: { esimene: ['seisja1_koju', 'Someone went home from here. Six steps.'], leib: ['seisja3_koju', 'There are breadcrumbs on the ground. The birds don’t believe it yet.'], koer: ['seisja5_koju', 'There are two hollows in the ground. The smaller one is deeper.'], isa: ['seisja7_koju', 'The tracks lead home from here. The gaps between them are very long.'] },
  lavi: {
    voodid: [['lopp2_mata', 'Someone is asleep in one bed. The other still has its blanket turned back at the corner.'], ['lopp2_kutsu', 'Both beds are unmade.']],
    kolle: [['lopp2_mata', 'The ash is smoothed flat. Underneath it still glows.'], ['lopp2_kutsu', 'The ash is smoothed flat. Underneath it still glows.']], kuub: ['lopp2_kutsu', 'The peg is empty.']
  }
};
for (const a in M.kohad) for (const k in M.kohad[a]) M.kohad[a][k].id = k;

/* ---------- Ilm ----------
   Valgus tuleb kogu saarel ühest suunast, ülalt paremalt (V). ilm.vari = 1: selles alas on kangelasel õhtu, vari 8 × 2 m valgusest eemale.
   Ülesõit algab ööga ja läheb päevaks (M.ILM2.paev), ajakava on failis maailm2-sadam.js. */
const V = [-.38, .92, .45], P = [1.06, .80, .42], I = (taust, suund, varv, tugevus, uv, ut, sadu, toon, v) => Object.assign({ taust, suund, varv, tugevus, udu: { v: uv, tihedus: ut }, sadu, toon }, v);
M.VALGUS2 = V;
lisa(M.ILM = M.ILM || {}, {
  ylesoit:    I([.10, .12, .20], V, [.50, .60, .95], .60, [.20, .24, .34], .16, null, 'paev'),
  sadam:      I([.21, .21, .24], V, P, 1.35, [.56, .54, .52], .07, null, 'sadam', { vari: 1 }),
  kadakavali: I([.30, .27, .20], V, P, 1.35, [.76, .62, .40], .07, 'tolm', 'paev', { vari: 1 }),
  uustalu:    I([.30, .26, .18], V, [1.10, .80, .40], 1.40, [.78, .62, .38], .05, 'oied', 'paev', { vari: 1 }),
  tuletorn:   I([.30, .28, .23], V, P, 1.40, [.76, .66, .48], .12, null, 'paev', { vari: 1 }),
  ollekelder: I([.080, .064, .050], [.4, -.6, .7], [.80, .54, .30], .18, [.20, .15, .10], .06, 'tolm', 'rauakoda'),
  linnupank:  I([.32, .30, .25], V, [1.04, .84, .50], 1.45, [.80, .70, .52], .10, 'suled', 'paev', { vari: 1 }),
  valvemagi:  I([.28, .26, .21], V, [1.02, .82, .50], 1.30, [.74, .64, .46], .13, null, 'paev', { vari: 1 }),
  lubadus:    I([.31, .29, .24], V, [1.04, .84, .52], 1.30, [.80, .72, .56], .18, null, 'paev', { vari: 1 }),
  ookoobas:   I([.052, .064, .104], [.3, -.6, .8], [.34, .44, .78], .16, [.09, .12, .22], .08, null, 'oo'),
  seisjad:    I([.34, .30, .20], V, [1.14, .84, .40], 1.65, [.90, .74, .44], .15, 'tolm', 'leitse', { vari: 1 }),
  laternakoda: I([.10, .085, .055], [.38, -.92, .45], [1.05, .74, .32], .60, [.34, .25, .12], .08, 'sademed', 'leitse', { vari: 1 }),
  lavi:       I([.36, .32, .22], V, [1.20, .90, .46], 1.90, [.95, .82, .52], .10, null, 'leitse', { vari: 1 })
});
/* Alad, mille maa ja seinad on pakkides pinnad4 ja seinad4 (kuld, leitsemaa, taresein) */
M.TUHK4 = ['seisjad', 'laternakoda', 'lavi'];
/* Kuhu ülesõidu ilm jõuab, kui päeva serv on üle paadi libisenud */
M.PAEV2 = I([.30, .29, .24], V, P, 1.30, [.72, .68, .56], .08, 'oied', 'paev', { vari: 1 });
lisa(M.HELI = M.HELI || {}, {
  ylesoit: { muusika: 'rand', taust: 'meri' }, sadam: { muusika: 'sadam', taust: 'meri' }, kadakavali: { muusika: 'paev', taust: 'tuul_ohuke' }, tuletorn: { muusika: 'paev', taust: 'meri' }, uustalu: { muusika: 'pulm', taust: 'tuul_ohuke' }, ollekelder: { muusika: 'pulm', taust: 'maja' },
  linnupank: { muusika: 'paev', taust: 'meri' }, valvemagi: { muusika: 'katku', taust: 'tuul_ohuke' }, lubadus: { muusika: 'rand', taust: 'meri' }, ookoobas: { muusika: 'ookoobas', taust: 'koobas' },
  seisjad: { muusika: 'leitse', taust: 'tuul_ohuke' }, laternakoda: { muusika: 'leitse', taust: 'koobas' }, lavi: { muusika: 'leitse', taust: 'meri' }
});

/* ---------- Koletised alade kaupa ja nende kambad (kujud nagu failis maailm-asustus.js) ---------- */
lisa(M.LIIGID = M.LIIGID || {}, {
  ylesoit: [[1, 'uppunu']],
  kadakavali: [[4, 'unetu'], [2.5, 'peremeheta'], [2, 'rastik'], [1.5, 'marukoer'], [1, 'kuldkagu']],
  tuletorn: [[3, 'unetu'], [3, 'peremeheta']],
  uustalu: [[4, 'pulmaline'], [2.5, 'unetu'], [1.5, 'tuhahoidja'], [1.5, 'kuldkagu']],
  ollekelder: [[3, 'pulmaline'], [3, 'rott']],
  linnupank: [[4, 'linnuparv'], [3, 'unetu'], [1.5, 'kirstuvalvaja'], [1, 'peremeheta']],
  ookoobas: [[3, 'kasukakoi'], [3, 'luupainaja'], [2.5, 'uneskondija']],
  valvemagi: [[3.5, 'kirstuvalvaja'], [3, 'kaaren'], [2, 'unetu'], [1, 'kuldkagu']],
  lubadus: [[3, 'uppunu'], [2, 'linnuparv']],
  seisjad: [[4, 'kullatu'], [2, 'peremeheta'], [1.5, 'laternakratt'], [1, 'unetu']], laternakoda: [[3, 'laternakratt'], [3, 'raudkratt']], lavi: [[3, 'kullatu'], [2, 'laternakratt']]
});
lisa(M.KAMBAD = M.KAMBAD || {}, {
  unetu: { n: [4, 7], meel: ['seisab', 'seisab', 'rändab'] },
  pulmaline: { n: [5, 7], meel: ['seisab', 'rändab'] },
  tuhahoidja: { n: [1, 1], kaasa: [['unetu', .6, [2, 3]]], meel: ['valvab'] },
  kuldkagu: { n: [1, 1], kaasa: [['unetu', 1, [3, 5]]], meel: ['seisab'] },      // kägu üksi ei tee midagi: tema „kuku" paneb võru kellelegi teisele
  peremeheta: { n: [2, 4], meel: ['varitseb'] },
  linnuparv: { n: [2, 3], meel: ['rändab', 'seisab'] }, kirstuvalvaja: { n: [2, 3], meel: ['valvab'] }, kasukakoi: { n: [3, 5], meel: ['rändab', 'seisab'] }, uneskondija: { n: [2, 3], meel: ['rändab'] },
  kullatu: { n: [2, 4], meel: ['seisab'] }, laternakratt: { n: [1, 1], meel: ['rändab', 'valvab'] }
});
lisa(M.KAMBA_SUURUS = M.KAMBA_SUURUS || {}, { ylesoit: 1, kadakavali: .95, tuletorn: .95, uustalu: .9, ollekelder: .9, linnupank: .95, ookoobas: .9, valvemagi: .95, lubadus: .9, seisjad: .95, laternakoda: .9, lavi: .9 });
/* Varuks nimega koletised, kuni R.lugu.nimegaKoletised neid ei anna */
lisa(M.NIMEGA = M.NIMEGA || {}, {
  kadakavali: { nimi: 'Andrus the Mower', t: 'unetu', koht: 'niitja' }, tuletorn: { nimi: 'Evert the Lightkeeper', t: 'tuhahoidja', kaasa: 'unetu', kaaslased: [2, 4], koht: 'torn' }, ollekelder: { nimi: 'Wedding Master', t: 'pulmaline', koht: 'laud' },
  linnupank: { nimi: 'The Lead Bird', t: 'linnuparv', koht: 'pesad' }, valvemagi: { nimi: 'Kustas the Watcher', t: 'kirstuvalvaja', koht: 'pingid' }, lubadus: { nimi: 'Captain Presently', t: 'uppunu', koht: 'kajut' }, ookoobas: { nimi: 'The Coat Mother', t: 'kasukakoi', koht: 'kasukad' },
  seisjad: { nimi: 'The Eighth Stander', t: 'kullatu', koht: 'valge' }, laternakoda: { nimi: 'The Last Apprentice', t: 'laternakratt', koht: 'praak' }
});
/* Ülempiir pakkidest, kui ala ise ei ole veel teada (valmis ala puhul loetakse asjad ükshaaval) */
lisa(M.PAKID = M.PAKID || {}, {
  ylesoit: ['yhis', 'soit', 'paev', 'rand'], sadam: ['yhis', 'sadam', 'paemajad', 'kodu', 'paev', 'rand', 'kyla', 'talud'], kadakavali: ['yhis', 'paev', 'talud', 'mets', 'kyla', 'kirik', 'katku'],
  tuletorn: ['yhis', 'paev', 'rand', 'talud', 'kyla'], uustalu: ['yhis', 'uustalu', 'paev', 'kyla', 'talud', 'mets'], ollekelder: ['yhis', 'uustalu', 'kyla', 'kirik'],
  linnupank: ['yhis', 'pank', 'paev', 'talud', 'rand', 'kirik', 'katku', 'kyla'], ookoobas: ['yhis', 'pank', 'ussi', 'rand'], valvemagi: ['yhis', 'valvemagi', 'kirik', 'katku', 'paev', 'talud', 'kyla', 'rand'], lubadus: ['yhis', 'lubadus', 'pank', 'rand', 'sadam'],
  seisjad: ['yhis', 'seisjad', 'laternakoda', 'paev', 'talud', 'rand', 'kyla'], laternakoda: ['yhis', 'laternakoda', 'rauakoda', 'kirik'], lavi: ['yhis', 'lavi', 'seisjad', 'paev', 'rand', 'kodu', 'talud', 'kyla']
});

/* ---------- Ühised ehitusvõtted (neid kasutavad maailm2-*.js) ----------
   Peegeldust teisel saarel ei ole: valgus peab alati tulema ülalt paremalt ja tee minema valgusele vastu. */
const V2 = M._v2 = M._v2 || {}, F = Math.floor;
V2.VS = [.3818, -.9243];                                                // kuhu varjud langevad (V vastassuund maapinnal, pikkus 1)
V2.alusta = (id, w, h, rnd, o, pind, laigud) => { const E = M._v.alusta(id, w, h, rnd, Object.assign({}, o, { peegel: 0 }), pind, laigud); E.peegelda = 0; E.suurvari = new Uint8Array(E.n); E.varjud = []; return E; };
/* Müür, palksein või kaljusein: ruudud [x0, x1) × [y0, y1). V2.ava teeb sinna läbipääsu */
V2.sein = (E, x0, y0, x1, y1, nimi) => { const s = E.S(nimi); E.kast(x0, y0, x1, y1, i => { E.sein[i] = s; E.tokk[i] = 1; E.lahti[i] = E.vesi[i] = E.tee[i] = 0; E.hoitud[i] = 1; }); };
V2.ava = (E, x0, y0, x1, y1, pind) => { const p = pind ? E.P(pind) : -1; E.kast(x0, y0, x1, y1, i => { E.sein[i] = E.tokk[i] = E.vesi[i] = 0; E.lahti[i] = E.tee[i] = E.hoitud[i] = 1; if (p >= 0) E.pind[i] = p; }); };
/* Suur vari kõikjal, kus f(x, y) on tõsi (ruudu keskpunkt); k = 0 kustutab */
V2.vari = (E, f, k) => { for (let i = 0; i < E.n; i++) { const x = i % E.w; if (f(x + .5, (i - x) / E.w + .5)) E.suurvari[i] = k === 0 ? 0 : 1; } };
/* Kas punkt on ribas, mis algab lõigust (x0 … x1, y) ja läheb valguse suunas l meetrit: värava või ava valguslaik */
V2.laigus = (x, y, x0, x1, ya, l) => { const d = (ya - y) / -V2.VS[1]; return d >= 0 && d <= l && x >= x0 + d * V2.VS[0] && x <= x1 + d * V2.VS[0]; };
/* Varjud ilma omanikuta: n tükki lahtisele maale, kus parajasti midagi ei ole. o: kast { x0, y0, x1, y1 }, vahe, peale(x, y) = siia mitte */
V2.varjudeta = (E, n, o) => {
  o = o || {}; const r = E.rnd, B = o.kast || { x0: 6, y0: 6, x1: E.w - 6, y1: E.h - 6 }; for (let k = 0; k < n * 30 && n > 0; k++) {
    const x = r.v(B.x0, B.x1), y = r.v(B.y0, B.y1), i = E.i(x, y); if (i < 0 || !E.lahti[i] || E.omanik[i] || E.sein[i] || E.vesi[i] || E.suurvari[i] || (E.tee[i] && r() < .7) || (o.peale && o.peale(x, y))) continue;
    if (E.varjud.some(q => Math.hypot(q.x - x, q.y - y) < (o.vahe || 3.2))) continue; E.varjud.push(V2.vaimuvari(x, y, r)); n--;
  }
};
V2.vaimuvari = (x, y, r) => ({ x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, kunst: 'unetu', suund: Math.round(r.t(0, 7) * R.TAU / 8 * 1000) / 1000, m: Math.round(r.v(.92, 1.08) * 100) / 100 });
/* Koht, mis peab päikese käes olema: männid ja kuused, mille vari sinna ulatuks, muutuvad kadakateks. kohad: [[x, y, raadius], …]. Vari on 2,2 korda puust pikem */
V2.valgeks = (E, kohad) => {
  for (const a of E.asjad.filter(q => q.p === 'mand' || q.p === 'kuusk')) {
    const l = R.ASJAD[a.p].h * (a.m || 1) * 2.2; if (!kohad.some(([x, y, r]) => { const t = Math.max(0, Math.min(l, (x - a.x) * V2.VS[0] + (y - a.y) * V2.VS[1])); return Math.hypot(a.x + V2.VS[0] * t - x, a.y + V2.VS[1] * t - y) < r; })) continue;
    const m = .75 + (a.m || 1) * E.rnd.v(.2, .5); E.eemalda(a); E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m, peegel: E.rnd() < .5 ? 1 : 0 });
  }
};
/* Nimega koht peab näha olema: puu, mis seisab ekraanil tema ees ja katab ta kinni, läheb maha (peale pesa: see on meelega tihnikus). Kutsutakse pärast kõiki puid */
V2.vaade = (E, id, lisaks) => {
  for (const n of Object.keys(M.kohad[id]).concat(lisaks || [])) {
    const q = E.kohad[n]; if (!q || n === 'pesa') continue; for (const a of E.asjad.filter(z => z.p === 'mand' || z.p === 'kuusk' || z.p === 'oisounapuu')) {
      const h = R.ASJAD[a.p].h * (a.m || 1), d = (a.x - a.y) - (q.x - q.y); if (d < .3 || d > h * 2.45 + .4 || Math.abs(a.x + a.y - q.x - q.y) > (a.p === 'oisounapuu' ? 3.6 : 1.8 + h * .18)) continue; E.eemalda(a); if (a.p !== 'oisounapuu') E.asi('kadakas', a.x, a.y, { metsa: 1, tapne: 1, m: E.rnd.v(.6, .85) });
    }
  }
};
/* Väikesed rühmad lahtisele maale: siin ei ole sügist, seega ainult see, mis mais õitseb või alati sama nägu on */
V2.salk = (E, liik, x, y) => {
  const r = E.rnd, T = E.raam(F(x), F(y), 0); switch (liik) {
    case 'kadakad': T.asi('kadakas', .5, .5, { m: r.v(.95, 1.2) }); T.asi('kadakas', 2.1, 1.3, { m: r.v(.7, .95) }); T.asi('kadakas', -.9, 1.8, { m: r.v(.8, 1.05) }); T.hajuta('rohi', .6, -.4, 1.6, 3); break;
    case 'kadakas': T.asi('kadakas', .5, .5, { m: r.v(1, 1.3) }); T.asi('kivi', 1.5, -.4, { m: .75 }); T.hajuta('rohi', .4, -.4, 1.4, 2); break;
    case 'paas': T.laik(.5, .5, 2.6, 2.2, 'paas', { kare: .3 }); T.asi('paeplaat', .5, .5); T.asi('paeplaat', 2.4, 1.1, { m: .8 }); T.asi('kivi', -1.2, 1, { m: .7 }); T.hajuta('rohi', .4, .2, 2, 3); break;
    case 'virn': T.asi('paevirn', .5, .5); T.asi('paeplaat', 1.9, -.5, { m: .8 }); T.asi('kivi', -.9, -.3, { m: .7 }); T.hajuta('rohi', .5, -.5, 1.5, 2); break;
    case 'rahn': T.asi('rahn', .5, .5, { m: r.v(.85, 1.1) }); T.asi('kivi', 2.2, -.6); T.asi('kivi', -1.4, -1.3, { m: .8 }); T.hajuta('rohi', .4, -1.4, 1.8, 3); break;
    case 'kivid': T.asi('kivi', .5, .5, { m: 1.2 }); T.asi('kivi', 1.6, .3); T.asi('kivi', .4, -.8, { m: .75 }); T.hajuta('rohi', .6, 0, 1.5, 2); break;
    case 'mannid': T.asi('mand', .5, .5); T.asi('mand', 2.3, 1.6, { m: .9 }); T.asi('kadakas', -1.2, .4, { m: .7 }); T.hajuta('rohi', .6, -.4, 1.8, 3); break;
    case 'kuused': T.asi('kuusk', .5, .5); T.asi('kuusk', 2.4, 1.5, { m: .75 }); T.asi('kivi', 1.2, -.7, { m: .7 }); break;
    case 'oied': T.asi('oisounapuu', .5, .5, { m: r.v(.9, 1.1) }); T.hajuta('rohi', .5, -.5, 1.7, 3); break;
    case 'rannakivid': T.asi('rannakivi', .5, .5, { m: 1.1 }); T.asi('rannakivi', 2.1, .9, { m: .8 }); T.asi('kivi', .9, -.9, { m: .8 }); break;
    case 'rohi': T.hajuta('rohi', 0, 0, 2.2, 5); break;
  }
};
/* Hajutab rühmi nagu S.hajuta; o.serv = kui tihti jäetakse vahele koht, mis on äärest kaugel */
V2.hajuta = (E, L, arv, o) => {
  o = o || {}; const P = [], D = E.kaugus(i => !E.lahti[i], 12); for (let k = 0; k < arv * 16 && P.length < arv; k++) {
    const i = F(E.rnd() * E.n), x = i % E.w, y = (i - x) / E.w; if (!E.lahti[i] || E.hoitud[i] || E.omanik[i] || E.tee[i] || E.teeK[i] < (o.tee || 2.6)) continue; if (D[i] > 3 && E.rnd() < (o.serv === undefined ? .45 : o.serv)) continue; if (E.myra(x, y, .06, 31) < .34) continue;
    if (P.some(q => Math.hypot(q[0] - x, q[1] - y) < (o.vahe || 4.5))) continue; V2.salk(E, E.rnd.kaal(L), x, y); P.push([x, y]);
  }
};
/* Loopealse serv: kadakad ees, männid ja kuused taga */
V2.aar = (E, o) => E.aar(Object.assign({ korge: [[4, 'mand', .85, 1.15], [3, 'kuusk', .75, 1.1]], kesk: [[4, 'kadakas', .9, 1.3], [1, 'kuusk', .42, .6]], madal: [[4, 'kadakas', .5, .95], [1.6, 'kivi', .8, 1.4]], alus: [[5, 'rohi', .9, 1.35]], pind: 'valgerohi' }, o || {}));
/* Hanerida (ala.lavastus): rühmad käivad ringi ilma peatusteta. Rännaku kood (sim-meel.js, _randab) laseb juhil igas punktis hinge tõmmata; tantsijad seda ei tee.
   Koos mängides tuleb rada igale olendile eraldi koopiana: sama rühm saab siin jälle ühe raja, muidu oleks igaüks ise juht. */
V2.hanerida = grupid => (S, dt) => {
  if (!S._haned) { S._haned = 1; const J = {}; for (const o of S.kurjad) if (grupid.includes(o.grupp) && o.rada) { const j = J[o.grupp] || (J[o.grupp] = o.rada); o.rada = j; } }
  for (const o of S.kurjad) if (o.rada && !o.arkvel && o.ai.rp > 0 && grupid.includes(o.grupp)) o.ai.rp = 0;
};
/* Valmis ala: teise saare väljad juurde */
V2.valmis = (E, ala, lisad) => {
  V2.tekstid(ala.id, ala.kohad, E.o.K);
  if (E.suurvari.some(Boolean)) ala.suurvari = E.suurvari; if (E.varjud.length) ala.varjud = E.varjud;
  // Mootor paneb varjukaardile asjad (ala.asjad), aga mitte seda, mida saab kasutada (ala.obj). Päikesekell ilma varjuta ei ole kell: kõrged loo asjad saavad enda alla sama pildi teise eksemplari (väli vari)
  for (const b of ala.obj) if (HEIDAB.includes(b.p) && !b.peidus) { const a = { p: b.p, x: Math.round((b.x - .01) * 100) / 100, y: Math.round((b.y + .01) * 100) / 100, vari: 1 }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; ala.asjad.push(a); }
  return Object.assign(ala, lisad);
};
V2.valmisSees = (E, ala) => { V2.tekstid(ala.id, ala.kohad, E.o.K); return ala; };      // maa all: suurt varju ega varjude heitjaid ei ole
const HEIDAB = ['paikesekell', 'tahvel', 'jarjekorratahvel', 'teekivi', 'kohtupuu', 'villuhaud', 'valguskott', 'seisja', 'varn', 'koer'];
/* Koha tekst pärast lippu (M.KOHT_HILJEM). kohad = E.kohad või ala.kohad */
V2.tekstid = (id, kohad, K) => { const T = M.KOHT_HILJEM[id], l = K && K.edu && K.edu.lipud; if (T && l) for (const k in T) if (kohad[k]) for (const [lipp, tekst] of Array.isArray(T[k][0]) ? T[k] : [T[k]]) if (l[lipp]) kohad[k].t = tekst; };
/* Tegelase täpne koht: ainult siis, kui lugu ta siia toob (R.lugu.paigutus). Kas ta praegu näha on, otsustab loo tingimus */
V2.tegelane = (E, id, x, y, suund, v) => { const q = ((R.lugu && R.lugu.paigutus) || []).find(z => z.ala === E.id && z.npc === id); if (!q || (q.hiljem && !M.kehtib(q.kui, E.o.K))) return null; const n = Object.assign({ id, x, y, suund }, v), b = E.i(x, y); E.npc.push(n); E.omanik[b] = E.omanik[b] || -1; return n; };
/* Olekud, mis tulevad loost (hauaküngas, köieta puu, tühjad kotid): f(lipud, kasutatud) → { asja id või p: olek }. Kehtib kohe, sest objekti pildi vahetab mootor ise */
V2.olekud = (obj, K, f) => { const e = K && K.edu; if (!e) return; const T = f(e.lipud || {}, e.kasutatud || {}); for (const o of obj) { const v = T[o.id] || T[o.p]; if (v && o.olek !== v) o.olek = v; } };
/* Asi, mida lugu ei võtnud endale (R.lugu.paigutus), saab ikka oleku vahetada: loendist asjad loendisse obj */
V2.objektiks = (ala, p) => { for (const a of ala.asjad.filter(z => z.p === p && !z.vari)) { ala.asjad.splice(ala.asjad.indexOf(a), 1); ala.obj.push(Object.assign({ id: p + '_' + (ala.obj.length + 1), tegu: '', silt: '' }, a)); } };
/* Paeastang: kaljusein üle ala (x0 … x1), alumine serv y, paksus d, servad käivad sisse ja välja. avad: teed, mis läbivad seina; igaüks saab kitsa trepi. Tagastab treppide keskkohad */
V2.astang = (E, y, d, x0, x1, avad, o) => {
  o = o || {}; const r = E.rnd, T = [], rusu = [];
  for (const P of avad) { const q = P.filter(p => p[1] > y - 1.6 && p[1] < y + d + 1.2); if (!q.length) continue; const a = F(Math.min(...q.map(p => p[0])) - .9), b = Math.ceil(Math.max(...q.map(p => p[0])) + .9); T.push({ x0: a, x1: b, x: (a + b) / 2, y: y + d / 2 }); }
  const trepil = (a, b) => T.some(t => b > t.x0 - 2 && a < t.x1 + 2) || (o.sirge && o.sirge.some(s => b > s[0] && a < s[1]));
  V2.sein(E, x0, y, x1, y + d, 'paesein'); for (let x = x0; x < x1;) { const n = Math.min(x1 - x, r.t(4, 8)), a = r(); if (!trepil(x, x + n)) { if (a < .38) V2.sein(E, x, y - 1, x + n, y, 'paesein'); else if (a > .74) E.kast(x, y, x + n, y + 1, i => { E.sein[i] = E.tokk[i] = 0; }); if (a > .3 && a < .8) rusu.push([x + n / 2, y - (a < .38 ? 1.8 : .9)]); } x += n; }
  for (const t of T) { V2.ava(E, t.x0, y - 1, t.x1, y + d, 'klibu'); E.kast(t.x0, y - 1, t.x1, y + d, i => { E.hoitud[i] = 0; }); for (const x of [t.x0 - .8, t.x1 + .8]) E.asi('paevirn', x, y - 1.6, { metsa: 1, m: r.v(.8, 1) }); }
  for (const [x, z] of rusu) E.asi(r() < .3 ? 'paevirn' : 'kivi', x, z, { metsa: 1, m: r.v(.7, 1.1) }); return T;
};
/* Tegelase kirje väljad, mida sim.js olendile ei anna: varv (õpilased on kolme värvi) ja vait (ei räägi: järjekord, õpilased, kirstukandjad). Kutsub ala ajakava, teeb töö üks kord */
V2.tegelased = (S, ala) => { if (S._npcVali) return; S._npcVali = 1; for (const n of ala.npc) if (n.varv || n.vait) { const o = S.olendid.find(z => z.npc === n.id); if (o) { if (n.varv) o.varv = n.varv; if (n.vait) o.vait = 1; } } };

/* ---------- Otseteede read ja tabelite sidumine ----------
   M.TEED: samad arvud, mis Y.TEED tabelis (yl.js): tee pikkus paiga kaupa ühe naabri juurest teise juurde, * teekivi, @ koht, kuhu koju tulles jõutakse. Kümne kaardi keskmine; uue tabeli trükib f6-ylesanded.js teed.
   yl.js laetakse pärast seda faili ja kutsub lõpus M.seo(): siis lähevad read tema tabelisse. Sama kutse toob kampade kuju failist koletised2.js, kui see seal kirjas on. */
M.TEED = lisa(M.TEED || {}, {
  sadam: { 'kadakavali kyla': 65, 'kadakavali *': 53, 'kadakavali @': 42, 'kyla *': 19, 'kyla @': 23, '* @': 11 },
  kadakavali: { 'sadam uustalu': 88, 'sadam tuletorn': 73, 'sadam linnupank': 106, 'sadam *': 16, 'uustalu tuletorn': 98, 'uustalu linnupank': 80, 'uustalu *': 74, 'tuletorn linnupank': 79, 'tuletorn *': 64, 'linnupank *': 92 },
  uustalu: { 'kadakavali ollekelder': 66, 'kadakavali *': 16, 'ollekelder *': 55 },
  linnupank: { 'kadakavali valvemagi': 115, 'kadakavali ookoobas': 89, 'kadakavali lubadus': 134, 'kadakavali *': 47, 'valvemagi ookoobas': 89, 'valvemagi lubadus': 100, 'valvemagi *': 70, 'ookoobas lubadus': 108, 'ookoobas *': 44, 'lubadus *': 88 },
  ookoobas: { 'linnupank *': 7 },
  valvemagi: { 'linnupank seisjad': 125, 'linnupank *': 76, 'seisjad *': 51 },
  seisjad: { 'valvemagi lavi': 120, 'valvemagi laternakoda': 91, 'valvemagi *': 12, 'lavi laternakoda': 99, 'lavi *': 111, 'laternakoda *': 82 },
  lavi: { 'seisjad *': 6 }
});
const seo0 = M.seo; M.seo = () => {
  if (seo0) seo0(); const K = R.koletised2 && R.koletised2.KAMBAD; if (K) Object.assign(M.KAMBAD, K);
  const T = R.yl && R.yl.TEED; if (T) for (const a in M.TEED) T[a] = Object.assign({}, M.TEED[a], T[a]);
};
M.seo();
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
