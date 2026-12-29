/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm-kyla.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: Koidu küla. Käsitsi kavandatud, ainult puud ja rohi on juhuslikud (seeme on kõigil sama, et küla oleks alati oma).
   Ekraanil: ülal majad ja mälestussein, keskel kiigeplats ja kaev, paremal sepikoda ja pood, vasakul all meri paadisillaga.
   Pärast lõppu, kus päike lahkub (M.hommik), on küla hommikuvalguses ja rahvas vaatab koos mere poole. */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
const X = M.EHITA = M.EHITA || {};

X.kyla = (rnd0, o) => {
  const S = M.S, rnd = R.juhus('koidu kyla'), W = 78, H = 74, E = new M.Ehitaja('kyla', W, H, rnd, o), hommik = o.K ? M.hommik(o.K) : ''; E.taida('muru'); E.peegelda = 0; let T, k, q;
  { const p = E.P('kulu'); for (let i = 0; i < E.n; i++) if (E.myra(i % W, Math.floor(i / W), .08, 2) > .56) E.pind[i] = p; }
  // meri vasakul all, liivane kallas
  const c = x => 17.5 + 1.8 * Math.sin(x * .16 + .6) - Math.max(0, x - 34) * .55 - Math.max(0, 7 - x) * .2, meri = E.P('meri'), liiv = E.P('liiv'); E.kallas = liiv;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, d = y + .5 - c(x) + (E.myra(x, y, .3, 1) - .5) * 1.4; if (d < 0) { E.vesi[i] = 1; E.pind[i] = meri; } else if (d < 4.5 + (E.myra(x, y, .16, 6) - .5) * 4) { E.pind[i] = liiv; if (x > 9 && x < 50) E.lahti[i] = 1; } }
  // õued ja väljak
  E.lagend(38, 38, 15, 12, { kare: .12 }); E.lagend(27, 49, 13, 8, { kare: .12 }); E.lagend(47, 52, 11, 8, { kare: .12 }); E.lagend(56, 38, 10, 9, { kare: .12 }); E.lagend(19, 34, 10, 8, { kare: .12 }); E.lagend(49, 24, 9, 7, { kare: .12 }); E.lagend(27, 26, 12, 7, { kare: .1 });
  const TE = { laius: 2.6, lahti: 7, pind: 'tee', serv: 'kulu', looge: .5, kare: 1.4 }, RA = { laius: 1.3, lahti: 5, pind: 'kulu', serv: null, looge: .5, kare: 1 };
  const A = E.rada([[0, 38], [10, 35], [22, 33], [33, 34], [38, 37]], Object.assign({ pea: 1 }, TE)), B = E.rada([[38, 37], [47, 42], [56, 47], [64, 54], [78, 60]], Object.assign({ pea: 1 }, TE)), C = E.rada([[38, 37], [45, 29], [54, 22], [64, 15], [78, 9]], Object.assign({ pea: 1 }, TE));
  E.rada([[33, 34], [28, 28], [25, 21]], RA); E.rada([[34, 37], [29, 42], [26, 43]], RA); E.rada([[40, 40], [43, 46], [44, 48]], RA);
  const vaj = (ala, P, algusest, silt) => { const z = algusest ? P : P.slice().reverse(), a = z[17], b = z[28], v = E.valja(ala, a[0], a[1], { r: 2.2, teel: 1 }); if (silt) v.silt = silt; v.tulek = { x: b[0], y: b[1] }; E.kohad[ala] = { x: b[0], y: b[1], r: 2 }; for (const p of z.slice(0, 18)) for (let u = -2; u <= 2; u++) for (let w = -2; w <= 2; w++) { const i = E.i(p[0] + u, p[1] + w); if (i >= 0) E.tee[i] = 1; } };
  vaj('rand', A, 1); vaj('talud', B, 0); vaj('raba', C, 0);
  // Küla värav Tühjade talude poole: aed kahel pool teed, siit lauldakse mardid sisse
  { let y = 57.5; while (E.tee[E.i(68, y)]) y++; E.asi('varav', 68.1, y + .1, { s: 'y', tapne: 1, tunnus: 'mardivarav' }); E.aed(68, y + 1, 68, y + 6, { p: 'aed', lagu: 0, metsa: 1 }); y = 54.5; while (E.tee[E.i(68, y)]) y--; E.aed(68, y, 68, y - 7, { p: 'aed', lagu: 0, metsa: 1 }); }
  // Kiigeplats: tallatud muld kiige all
  E.varvi(33, 41, 3.8, 2.4, 'muld', { kare: .15 }); T = E.raam(33, 41, 0); T.asi('kiik', 0, .5, { otsi: 0 }); T.koht('kiik', 0, -1, 4); T.asi('pink', -4, 2.4); T.asi('pink', 3.4, 2.6); T.asi('latern', 4.6, .6);
  // Kaev
  T = E.raam(43, 36, 0); T.koht('kaev', 0, -1.4, 3); if (hommik) { q = T.kasutatav('kaev', 0, 0, { id: 'kaev', tegu: 'mine', silt: 'The Bottomless Well', otsi: 0 }); if (q) q.andmed = { ala: 'kaev', koht: 'algus' }; } else T.asi('kaev', 0, 0, { otsi: 0 }); T.asi('korv', 1.8, .6); T.asi('korv', -1.6, -1); T.asi('pink', 3.4, -1.4, { tunnus: 'joonis_1' }); E.varvi(43, 36, 2.4, 2.2, 'munakivi', { kare: .2 });
  S.teekivi(E, 39, 31, 0);
  // Elli maja ja mälestussein: kindad on tee poole
  T = E.raam(24, 50, 0); { const M1 = E.maja('elamu', 24, 52.5, { kate: 'elamu', sees: ['elamu_taga', 'elamu_ees'], X: 4, Y: 2.5, uks: -.5, lavi: 'munakivi' }), J = { jouga: 1, labi: 1 }; M1.asi('koldeahi', 1.9, 1.96); M1.asi('teljed', -2.75, 1.45); M1.asi('voodi_tare', -2.75, -1.75); M1.asi('laud', 2.2, -.9); M1.asi('pink', 2.2, -.18, J); M1.asi('pink', 2.2, -1.66, J); M1.laual('kyynal', 1.8, -.9, .80, { v: 2 }); M1.asi('vaip', -.35, -.5, { v: 1, s: 'y' }); }      // Elli majja saab sisse: kolle, kangasteljed, seinal kindad ja Miina joonis; perenaine Tiiu on kolde juures
  T.asi('malestussein', -.5, -4.5, { otsi: 0 }); T.koht('sein', -.5, -6, 4); T.asi('pink', -3, -5.4); T.asi('korv', 1.6, -5.3, { tunnus: 'malestussein' }); T.asi('latern', 2.6, -4.6); T.asi('puuriit', 5.5, 1.5); T.aed(-8, -3, -8, 4, { p: 'aed', lagu: 0 }); T.aed(-7, -4, -4, -4, { p: 'aed', lagu: 0 }); T.kraam(5.4, -1.4, ['korv', 'korv'], 1); T.asi('ounapuu', -9, 6); T.koht('elli_maja', 0, -2.4, 3); T.koht('elli_lavi', .9, -.9, 1);
  q = T.kasutatav('kirst_suur', 3.4, -2.6, { id: 'aidakast', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 2 }); if (q) { q.andmed = { ava: 'aidakast' }; E.kohad.aidakast = { x: q.x + .6, y: q.y - 1.2, r: 1.5 }; }
  // Õpetaja elab aidakambris tagumise rehielamu kõrval
  T = E.raam(47, 55, 0); T.asi('rehielamu', .5, 2, { v: 2, otsi: 0 }); T.asi('ait', -7, .5, { otsi: 0 }); T.koht('mardituba', -6.6, -2.6, 3); T.koht('mardi_lavi', -6.5, -1.8, 1); T.asi('pink', -8.6, -1.6); T.asi('latern', -4.4, -1.8); T.asi('puuriit', 6.6, 2.4); T.asi('laud', 2.6, -2.6); T.asi('pink', 2.6, -3.8); T.aed(6, -3, 10, -3, { p: 'aed', lagu: 0 }); T.kraam(7.6, -1.4, ['kotid', 'tynn'], 1); T.asi('vanker', 11, 1.6);
  // Õunaaed tarudega
  T = E.raam(36, 53, 0); T.koht('aed', 0, 0, 4); for (const z of [[-2.5, 1.5], [1, 3], [-1.5, 5], [2, 6.5], [-4, 4.6]]) T.asi('ounapuu', z[0], z[1], { m: rnd.v(.9, 1.1) }); T.asi('taru', 1.8, .8); T.asi('taru', 3, 1.6); T.asi('korv', -.6, .4); T.aed(-6, -1, -2, -1, { p: 'aed', lagu: 0 }); T.asi('varav', .2, -.5, { s: 'x' }); T.laik(-1, 3, 4, 3, 'kulu', { hore: .4 });
  // Sepikoda: ääs hõõgub tee poole, alasi ees
  T = E.raam(60, 43, 0); T.asi('sepikoda', -.5, 1, { otsi: 0 }); T.koht('sepikoda', -1, -2.6, 4); T.koht('sepa_lavi', 1.9, -1.9, 1); T.asi('alasi', .8, -2.4); T.asi('puuriit', 3.6, 1.6); T.kraam(3.6, -1.4, ['tynn', 'kast'], 1); T.asi('ratas', -4, -.6); T.asi('ratas', -4.4, .6); T.laik(-.5, -2, 3.6, 1.8, 'tee', { kare: .2 }); T.valgus(-.6, -1, { r: 5.5, v: [1, .48, .16], h: 1, vir: .3 });
  // Pood: riidest katus tee ääres, kaup laiali
  T = E.raam(51, 27, 0); T.asi('varjualune', .5, 2, { otsi: 0 }); T.koht('pood', 0, -.6, 3.5); T.kraam(3.4, 2.6, ['tynn', 'tynn', 'kast'], 1.2); T.asi('kast', -2.4, 2.6); T.asi('kotid', -2.6, 1.2); T.asi('latern', 2.8, .2); T.asi('vanker', 5.5, 5, {}); T.asi('silt', -2.8, -.6);
  // Saun ja Viiu rohunöörid
  T = E.raam(15, 38, 0); T.asi('saun', 0, 1.5, { otsi: 0 }); T.koht('saun', .5, -1.6, 4); T.asi('puuriit', 4.2, 1.4); T.asi('kuivatus', -3, -2.6); T.asi('kuivatus', 4.4, -1.6); T.asi('tynn', -2.6, -.4); T.asi('pink', 1.6, -1.4); T.valgus(.6, -.8, { r: 3.6, v: [1, .6, .3], h: 1.2, vir: .2 });
  // Paadisild: Jaeni paat
  E.laudtee([[25, 20], [25, 10]], { enne: 'y' }); T = E.raam(25, 12, 0); T.koht('sild', 0, 0, 4); E.asi('paat', 28, 12.5, { vette: 1, peegel: 0 }); E.asi('latern', 23.5, 11.5, { vette: 1 }); E.asi('paat', 17, 18.5, {}); E.asi('vorgud', 20.5, 23.5, {}); E.asi('puunott', 28.5, 20.5, { tunnus: 'paadi_parras' }); E.asi('ankur', 32, 19.5, {}); for (let z = 0; z < 9; z++) E.asi('korkjad', rnd.v(6, 40), 0, {}); for (let z = 0; z < 26; z++) { const x = rnd.v(3, 46); if (E.myra(x, 3, .2, 17) > .5) E.asi('korkjad', x, c(x) - rnd.v(.1, 1.6), { vette: 1 }); } for (let z = 0; z < 12; z++) { const x = rnd.v(2, 60); E.asi('rannakivi', x, c(x) - rnd.v(1, 7), { vette: 1, m: rnd.v(.6, 1) }); }
  E.asi('heinakuhi', 59, 52); E.asi('heinakuhi', 62, 50.5); E.asi('kadakas', 12, 30); E.asi('rahn', 31, 27); E.asi('kivi', 46, 33);
  for (const [x, y] of [[29.5, 31], [47, 38.5], [54, 44.6], [47.5, 24.5], [12, 32.6], [61, 18.4]]) E.asi('latern', x, y, {});
  // Koju jõudmise koht: laterna all poe ja sepikoja vahel, kõrval teine aidakast (sisu on sama), et saagi saaks kohe ära panna või maha müüa
  E.kohad.koju = { x: 49.4, y: 36.4, r: 2 }; q = E.kasutatav('kirst_suur', 50.9, 38.6, { id: 'aidakast2', tegu: 'kasuta', silt: 'Stash', olek: 'kinni', otsi: 0 }); if (q) q.andmed = { ava: 'aidakast' };
  // rahvas
  const npc = (id, x, y, suund) => { const b = E.i(x, y); E.npc.push({ id, x, y, suund }); E.omanik[b] = E.omanik[b] || -1; };
  if (hommik !== 'ytle') { npc('ell', 21.5, 43.6, 7); npc('laas', 59.3, 40.6, 7); npc('rein', 51.5, 26.6, 7); npc('holst', 41.5, 51.2, 7); npc('viiu', 17.5, 35.4, 0); if (hommik !== 'sulge') npc('jaen', 25.4, 11.4, 7); npc('miina', 29.4, 41.6, 1); npc('tonis', 14.4, 35.2, 7); npc('jupp', 43.8, 32.8, 6); npc('kylamees', 45.3, 38.6, 5); npc('kylanaine', 24.55, 53.9, 0); npc('kylamees2', 29.5, 23.6, 7); }
  // punane õhtu: kogu küla seisab rannas näoga mere poole, Miina kõige ees, jalad vees
  else { E.npcKindel = 1; npc('ell', 25.5, 27.6, 6); npc('miina', 27.5, c(27.5) + .9, 6); npc('laas', 30.5, 29.4, 6); npc('rein', 34.5, 27.4, 6); npc('holst', 21.6, 28.8, 6); npc('viiu', 23.4, 25.4, 6); npc('tonis', 32.6, 25.6, 6); npc('jupp', 36.6, 30.2, 6); npc('kylamees', 19.6, 26.4, 6); npc('kylanaine', 28.6, 24.4, 6); npc('kylamees2', 38.4, 28.4, 6); }
  { const T0 = (R.lugu && R.lugu.tegelased) || {}; for (const z of E.npc) { const kui = !hommik && T0[z.id] && T0[z.id].kui; if (kui) { z.kui = kui; if (!M.kehtib(kui, o.K)) z.peidus = 1; } } }
  E.algus = { x: 37, y: 35 }; if (!E.kohad.algus) E.kohad.algus = { x: 37, y: 35, r: 3 }; E.kohad.lopp = { x: 43, y: 34, r: 3 }; E.kohad.saladus = { x: 56, y: 57, r: 3 };
  for (const z of E.npc) E.kohad['npc_' + z.id] = { x: z.x, y: z.y, r: 2 };
  const vee = (x, y) => y < c(x) + 7; E.aar({ vaba: vee, korge: [[3, 'kask', .85, 1.15], [3, 'kuusk', .8, 1.15]], kesk: [[2, 'kadakas', .8, 1.1], [2, 'poosas', 1.1, 1.4], [1, 'ounapuu', .8, 1]], madal: [[5, 'poosas', .8, 1.25], [1.2, 'kivi', .8, 1.3], [1, 'kadakas', .5, .8]], alus: [[5, 'rohi', .9, 1.3]], pind: 'kulu' });
  E.aar({ vaba: (x, y) => !vee(x, y), korge: [[1, 'rannakivi', .9, 1.3]], kesk: [[2, 'kadakas', .8, 1.1], [1, 'rannakivi', .8, 1.2]], madal: [[2, 'rannakivi', .6, 1], [2, 'poosas', .8, 1.1], [1, 'kivi', .8, 1.2]], alus: [[1, 'rohi', .8, 1.2]] });
  M._v.rohi(E, 60); for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  for (const b of E.obj) if (['tynn', 'kast', 'kotid', 'korv'].includes(b.p)) { b.tegu = ''; b.tyhi = 1; }                                            // külas ei lõhuta midagi
  E.obj = E.obj.filter(b => { if (!b.tyhi) return true; const a = { p: b.p, x: b.x, y: b.y }; for (const v of ['v', 's', 'm', 'peegel']) if (b[v]) a[v] = b[v]; E.asjad.push(a); return false; });
  if (hommik) E.asjad = E.asjad.filter(a => !['latern', 'torvik'].includes(a.p) || rnd() < .15);
  // Pärast lugu seisab silla otsas võõras paat teiselt saarelt. Pannakse kõige viimasena: küla enda juhus ei tohi nihkuda ja küla jääb samaks
  if (M.nahtav(o.K, 'sadam')) { E.asi('pulmapaat', 25, 7.6, { vette: 1, tapne: 1 }); q = E.valja('sadam', 25, 9.6, { r: 1.1, silt: M.SAARED[2].nimi, lukus: 'There is a letter in the bow of the boat. Read it.' }); q.tulek = { x: 25, y: 14 }; E.kohad.sadam = { x: 25, y: 14, r: 2 }; }
  if (M.talveKyla) M.talveKyla(E, o);      // 9. peatükk (maailm3.js): ka see tuleb viimasena
  return E.lopeta({ kambad: 0 });
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
