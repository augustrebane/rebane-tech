/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm2-sees.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare siseruumid: Õllekelder ja Öökoobas.
   Paariline on maailm-sees.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Nähtavad seinad on toa tagumised (+y ja −x pool), nagu esimese saare majades. Maa all on öö: varju reeglit siin ei ole. */
(function (G) {
const R = G.RPG = G.RPG || {}, M = R.maailm = R.maailm || {}, X = M.EHITA = M.EHITA || {}, H = Math.hypot;

/* Rida ühesuguseid asju piki seina; puudu = tõenäosus, et koht on tühi */
const reas = (E, p, x0, y0, x1, y1, vahe, o) => { o = o || {}; const n = Math.max(1, Math.round(H(x1 - x0, y1 - y0) / vahe)); for (let k = 0; k <= n; k++) if (E.rnd() >= (o.puudu || 0)) E.asi(Array.isArray(p) ? E.rnd.vali(p) : p, x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, Object.assign({}, o.asi)); };

/* ===================================================================== Õllekelder =====================================================================
   Paekivist kelder Uustalu mätta all. Esikust saab kahte pidi saali: otse uksest või läbi vaaditoa. Saalis seisab neliteist meest kahes reas, kruusid üleval, näoga pika laua poole,
   mille ees isamees kõnet peab. Vahekäik on tühi: tagumise rea juurest saab tulla tagasi, enne kui eesmine ümber pöörab. */
X.ollekelder = (rnd, o) => {
  const { sees, tuba, uks, seinad, seinal, kyynlad, trepp, rada } = M._v, S = M.S, E = sees('ollekelder', 36, 30, rnd, Object.assign({}, o, { peegel: 0 }), 'savi', 'paesein'), A = tuba(E, 4, 5, 12, 13), V = tuba(E, 4, 17, 12, 26), L = tuba(E, 16, 5, 32, 25); let T;
  uks(E, 12, 7, 16, 10, 'savi'); uks(E, 8, 13, 11, 17, 'savi'); uks(E, 12, 20, 16, 23, 'savi'); seinad(E, 2); { const p = E.P('tellis'); E.kast(L.x0, 18, L.x1, L.y1, (i, x, y) => { if (E.myra(x, y, .3, 3) + (y - 18) * .06 > .52) E.pind[i] = p; }); }
  // Esik: trepp õue, tühjad tünnid ootavad järgmist lugu
  trepp(E, 'uustalu', 5.4, A.y1 - .6, 1, 0, -1, { v: [1, .82, .54] }); E.algus = { x: E.kohad.uustalu.x, y: E.kohad.uustalu.y }; rada(E, 5.4, 9.8, 12, 8.5, 1.6); rada(E, 6, 9.8, 9.5, 13, 1.6); reas(E, 'tynn', 4.6, 5.6, 10.6, 5.6, 1.05, { puudu: .1 }); E.asi('korv', 11.3, 11.9); E.asi('kast', 11.4, 5.7); seinal(E, A, 'l', 'seinakyynal', 3.6);
  // Vaaditoas on vaadid kolmes reas ja ei ükski tühi. Kõige taga nurgas on see, mida peideti
  E.koht('vaadid', V.cx, V.cy - .4, 4.4); rada(E, 9.5, 17, 9.5, 21.5, 1.6); rada(E, 9.5, 21.5, 12, 21.5, 1.6); reas(E, 'tynn', 4.6, 17.7, 4.6, 22.6, 1.02, { asi: { m: 1.2 } }); reas(E, 'tynn', 5.9, 18.2, 5.9, 21.8, 1.1, { puudu: .15 }); reas(E, 'tynn', 7.4, 25.4, 11.4, 25.4, 1.02, { asi: { m: 1.2 } }); reas(E, 'tynn', 8.4, 24.2, 11.4, 24.2, 1.1, { puudu: .3 }); S.peidik(E, 5.4, 24.2, 0, { v: [1, .76, .36] }); seinal(E, V, 'n', 'seinakyynal', 3.2); seinal(E, V, 'l', 'seinakyynal', 6.6); E.varvi(8.4, 23, 1.4, .9, 'muda', { kare: .2, teel: 1 }); E.kambakoht(8.2, 20.6, { liik: 'rott', meel: 'sööb', r: 1.8, kaal: 4 });
  // Saal: laud tagaseina ees, küünlad kahel pool, vaadid seinte ääres. Keskel on ainult mehed
  rada(E, 16, 8.5, 24, 8.5, 2); rada(E, 24, 8, 24, 19, 2); rada(E, 16, 21.5, 19, 19.4, 1.6); T = E.raam(24, 21, 0); T.koht('laud', 0, -.6, 5)._vaht = [24, 20.2]; for (const u of [-3.2, 1, 5.2]) T.asi('pulmalaud', u, 2, { otsi: 0, tapne: 1, jouga: 0, v: u === 1 ? 2 : 1 }); T.asi('kyynlajalg', -6.4, 1.6, { otsi: 0 }); T.asi('kyynlajalg', 7.6, 1, { otsi: 0 }); T.valgus(0, .4, { r: 7, v: [1, .72, .38], h: 2, vir: .1 });
  reas(E, 'tynn', 31.4, 6, 31.4, 13, 1.05, { puudu: .1 }); reas(E, 'tynn', 30.2, 6.6, 30.2, 9, 1.1, { puudu: .3 }); reas(E, ['tynn', 'kast'], 17, 5.6, 21, 5.6, 1.1, { puudu: .25 }); E.kraam(31, 19.8, ['tynn', 'korv'], .9); E.kirst(30.8, 16.4, { otsi: 2 }); kyynlad(E, L, 5); E.kohad.saladus = { x: 7, y: 23, r: 3 }; E.kohad.lopp = { x: 24, y: 20, r: 5 }; E.kambakoht(28, 7.4, { liik: 'rott', r: 1.6, kaal: 1.4 });
  const rahvas = () => {      // täpselt neliteist külalist, ükskõik kui palju kaaslasi nimega koletis endaga tooks
    const I = E.olendid.find(e => e.eliit === 3), g = I ? I.grupp : ++E.grupp; E.olendid = E.olendid.filter(e => e === I || !I || e.grupp !== g); if (I) { I.x = 24; I.y = 20.2; I.suund = 6; } const taga = ++E.grupp;
    for (const [y, y2, gr] of [[10.8, 12.5, taga], [15.6, 17.3, g]]) for (let k = 0; k < 7; k++) { const x = k === 6 ? (gr === g ? 26.9 : 21.1) : [18.8, 20.5, 22.2, 25.8, 27.5, 29.2][k]; E.olend('pulmaline', x + rnd.v(-.18, .18), (k === 6 ? y2 : y) + rnd.v(-.2, .2), { grupp: gr, meel: 'sööb', suund: 2 }); }
  };
  return Object.assign(E.lopeta({ kambad: { arv: [1, 2], vahe: 6, eliite: [0, 0] }, boss: rahvas, rahu: L, seinaH: 2.7 }), {});
};

/* ===================================================================== Öökoobas =====================================================================
   Üks suur saal ümber Tähejärve. Trepp Linnupangalt tuleb all vasakul; ring ümber järve on lai ja vaba. Järve kaldal ja saali vasaku seina ääres magavad reas inimesed (asjad, lüüa ei saa). Kõrval on hällid (paremal), köiemehe ase (vasakul üleval),
   sirge tagaseinaga saal söepildiga ja kitsa käigu taga kasukate nurk. Laternad on kustus, iga üks süttib puudutusest; ainult esimene, trepi juures, põleb. */
const JARV = { x: 45, y: 42, rx: 14, ry: 10.5 }, SAAL = { rx: 27, ry: 21.5 };
X.ookoobas = (rnd, o) => {
  const { sees, tuba, seinad, seinal, trepp, rada, koobas, lomp, laigud, hajus, servas } = M._v, S = M.S, V2 = M._v2, TAU = R.TAU, E = sees('ookoobas', 88, 80, rnd, Object.assign({}, o, { peegel: 0 }), 'koobas', 'koopasein'), J = JARV, j = v => v + rnd.v(-1.2, 1.2); let T, q;
  const ring = (w, d) => [J.x + Math.cos(w) * (J.rx + d), J.y + Math.sin(w) * (J.ry + d)];
  E.laik(J.x, J.y, SAAL.rx, SAAL.ry, .10, i => { E.lahti[i] = 1; }); const N = [[12, 13, 6, 5.4], [25, 29, 5, 5], [74, j(28), 6.6, 6], [16, j(61), 6.4, 6], [77, j(59), 5.2, 4.6], [65, 53, 3, 3], [66, 33, 3, 3], [26, 55, 3, 3]];
  koobas(E, N, [[0, 1, 5], [6, 2, 5], [7, 3, 4.6], [5, 4, 2.2]], { kare: .3, looge: 1.4 }); const P = tuba(E, 37, 60, 55, 69, { id: 'pilt' });
  lomp(E, J.x, J.y, J.rx, J.ry, 'rabavesi'); seinad(E, 3); laigud(E, [['sammal', .12, .62, 3]]);
  // vaba tee: trepist ringini ja ring ümber järve, 6 m kaldast; harud kohtadeni
  let v = ring(0, 5.8); for (let k = 1; k <= 36; k++) { const z = ring(k / 36 * TAU, 5.8); rada(E, v[0], v[1], z[0], z[1], 2.2); v = z; } const K = ring(Math.PI * 1.22, 5.8); rada(E, 12, 13.5, 25, 28, 2); rada(E, 25, 28, K[0], K[1], 2);
  for (const [a, b] of [[ring(-.42, 5.8), N[2]], [ring(Math.PI * .8, 5.8), N[3]], [ring(Math.PI * .5, 5.8), [46, 65]], [ring(.5, 5.8), N[4]]]) rada(E, a[0], a[1], b[0], b[1], 1.6);
  trepp(E, 'linnupank', 9.6, 17.4, 1, 0, -1, { v: [1, .82, .56] }); E.algus = { x: E.kohad.linnupank.x, y: E.kohad.linnupank.y }; S.teekivi(E, 15.4, 15.4, 0); T = E.raam(12, 11, 0); T.asi('kingarida', 2.4, 1.6, { v: 1, teel: 1 }); T.asi('kivi', -4.4, 0, { m: .8 });
  // Magajad: kaks rida ümber järve ja kaks rida saali vasaku seina ääres, pead ühtepidi. Neljas kohas on kaldale vaba pääs
  const vabad = [], lai = (x, y) => vabad.some(z => H(z[0] - x, z[1] - y) < z[2]); let nr = 0; for (const w of [-.8, .75, Math.PI * .5, Math.PI * 1.32]) { const z = ring(w, 1.6); vabad.push([z[0], z[1], 2.6]); }
  const mees = ring(Math.PI, 2.9); mees[0] = Math.floor(mees[0]) + .5; mees[1] = Math.floor(mees[1]) + .5; vabad.push([mees[0], mees[1] - .9, 2.1]);
  const magab = (x, y, lapsed) => { if (lai(x, y)) return; const a = E.asi('magaja', x, y, { v: lapsed && rnd() < .7 ? 3 : nr % 9 === 8 ? 3 : 1 + (nr % 2), peegel: 0, m: rnd.v(.95, 1.05), sirge: 1 }); if (a) nr++; return a; };
  for (const [d, samm] of [[1.4, 1.5], [2.9, 1.6]]) { const l = TAU * (J.rx + J.ry + d * 2) / 2, n = Math.round(l / samm); for (let k = 0; k < n; k++) { const z = ring((k + (d > 2 ? .5 : 0)) / n * TAU, d); magab(z[0], z[1], z[0] > 58); } }
  for (const d of [1.7, 3.2]) for (let w = Math.PI * .86; w < Math.PI * 1.16; w += .062) { const x = J.x + Math.cos(w) * (SAAL.rx - d), y = J.y + Math.sin(w) * (SAAL.ry - d); if (rnd() > .1) magab(x, y); }
  E.koht('read', J.x - J.rx - 6, J.y, 6); q = E.asi('magaja', mees[0], mees[1], { v: 1, tapne: 1, jouga: 1, tunnus: 'ebba_mees' }); if (o.K && o.K.edu && o.K.edu.lipud && o.K.edu.lipud.uni_labi) E.asi('magaja', mees[0], mees[1] - 1.9, { v: 2, tapne: 1, jouga: 1, tunnus: 'ebba_magab' });
  E.koht('jarv', ...ring(-.8, 2.2), 5); q = ring(Math.PI * 1.13, 9); E.proovi('magaja', q[0], q[1], { v: 4 }, 2, 8);
  // Hällid
  q = N[2]; E.koht('hallid', q[0], q[1], 5); T = E.raam(Math.round(q[0]), Math.round(q[1]), 0); for (const [u, w, n] of [[-3, 3, 1], [-.6, 3.6, 2], [1.8, 3, 1], [3.8, 1.2, 2], [-4, .8, 2], [2.4, .6, 1]]) T.asi('lapsehall', u, w, { v: n, otsi: .8 }); T.asi('korv', -2, -3.2); T.valgus(0, 2, { r: 5, v: [.62, .56, .72], h: 1.6, vir: .03 });
  // Köiemehe ase: ta seisab, tema kõrval on asi, millel ta ei maga
  q = N[3]; E.koht('koiemees', q[0], q[1], 4.6); T = E.raam(Math.round(q[0]), Math.round(q[1]), 0); T.asi('kasukakuhi', -2.4, 2.2, { v: 2, otsi: 1 }); T.asi('kivi', 2.8, 2.6); T.asi('kast', -3.6, .2); V2.tegelane(E, 'koiemees', q[0] + .3, q[1] + .8, 7, { kunst: 'unetu' }); T.valgus(-1.6, 3.2, { r: 6, v: [.40, .48, .72], h: 2.6, vir: .02 });      // mitte tema selja taga: valge särk läks lähedases sinises valguses laiguliseks
  // Pilt sirgel tagaseinal
  E.koht('pilt', 46, 66.4, 4.4); if (!seinal(E, P, 'n', 'seinapilt', 9, { tunnus: 'seinapilt' })) E.asi('seinapilt', 46, P.y1 - .15, { s: 'x', tapne: 1, jouga: 1, tunnus: 'seinapilt' }); E.asi('kyynlajalg', 43.4, 68.2, { tapne: 1, m: .8 }); E.asi('kast', 49.6, 68, {}); E.asi('kivi', 39, 67.4, {}); E.valgus(46, 67, { r: 5, v: [1, .74, .42], h: 1.6, vir: .1 });
  // Kasukate nurk kitsa käigu taga
  q = N[4]; { const z = E.koht('kasukad', q[0], q[1], 4); z._vaht = [q[0], q[1] - .6]; } T = E.raam(Math.round(q[0]), Math.round(q[1]), 0); S.peidik(E, T.x, T.y + 2, 0, { v: [.84, .72, 1] }); for (const [u, w, n] of [[-3, 2, 1], [2.4, 2, 2], [3, -1, 1]]) T.asi('kasukakuhi', u, w, { v: n, otsi: .8 }); E.valgus(q[0], q[1], { r: 4, v: [.5, .46, .7], h: 1.4, vir: .03 }); E.kohad.saladus = { x: q[0], y: q[1], r: 4 };
  // Laternad: üks trepi juures põleb, ülejäänud ootavad. Kaugus on nii suur, et ühe juurest näeb järgmist
  const lamp = (x, y, sees) => { const z = E.kasutatav('koopalatern', x, y, { id: 'koopalatern' + (++lampe), tegu: sees ? '' : 'kasuta', silt: 'Lantern', olek: sees ? 'sees' : 'kustus', labi: 1, otsi: 1.6 }); if (z) { z.tegu = sees ? '' : 'kasuta'; z.silt = 'Lantern'; } return z; }; let lampe = 0;
  lamp(15, 9.6, 1); for (let k = 0; k < 7; k++) { const z = ring(Math.PI * 1.32 + k / 7 * TAU, 7.6); lamp(z[0], z[1]); } lamp(N[2][0] - 2, N[2][1] - 2.6); lamp(N[3][0] + 2.6, N[3][1] - 1.6);
  // Valgus: järv kumab ise, ülejäänu on nii hämar, et latern loeb
  for (const u of [-6.5, 6.5]) E.valgus(J.x + u, J.y, { r: 13, v: [.26, .33, .58], h: 5, vir: .02 }); for (let k = 0; k < 6; k++) { const z = ring(k / 6 * TAU + .3, 7); E.valgus(z[0], z[1], { r: 6.5, v: [.26, .33, .56], h: 2.4, vir: 0 }); }
  for (const [w, l] of [[.12, ['kasukakoi']], [1.62, ['uneskondija']], [.62, ['luupainaja']], [1.86, ['kasukakoi', 'luupainaja']], [1.36, ['uneskondija', 'kasukakoi']], [.86, ['luupainaja', 'uneskondija']]]) { const z = ring(w * Math.PI, 6); E.kambakoht(z[0], z[1], { liik: l, r: 2.4, kaal: 2.6 }); } E.kambakoht(46, 63.4, { liik: 'uneskondija', r: 2.4, kaal: 2.4 }); E.kambakoht(N[2][0], N[2][1] - 1, { liik: 'kasukakoi', r: 2.4, kaal: 2.4 });
  E.kirst(N[2][0] + 4, N[2][1] - 2, { otsi: 2 }); E.kirst(52.6, 67, { otsi: 1.6 }); E.kirst(N[3][0] - 3, N[3][1] - 2.6, { otsi: 2 }); E.kohad.lopp = { x: N[3][0], y: N[3][1], r: 4 };
  servas(E, [[4, 'tilgakivi', .8, 1.3], [2, 'kivi', .8, 1.2]], .26); hajus(E, 'kivi', 8); hajus(E, 'kuma_seen', 5);
  for (const n of E.npc) { const b = E.i(n.x, n.y); if (E.omanik[b] === -1) E.omanik[b] = 0; }
  const ala = V2.valmisSees(E, E.lopeta({ kambad: { arv: [8, 10], vahe: 9 }, seinaH: 2.8 })); ala.tahed = { x: J.x, y: J.y, rx: J.rx, ry: J.ry, n: magamas(o.K) }; ala.lavastus = koopas(ala); return ala;
};
/* Mitu inimest on kangelane magama pannud (iga langenu, kes on liigilt unetu): iga täht on üks neist */
const magamas = K => { const t = (K && K.edu && K.edu.tapetud) || {}, KO = R.koletised || {}; let n = 0; for (const k in t) if (KO[k] && KO[k].liik === 'unetu') n += +t[k] || 0; return Math.min(300, n); };
/* Laternad süttivad puudutusest (sündmus objekt/kasuta). Koos mängides saab teine sellest teate sama teed mööda nagu avatud uksest: seal on olek hetkeks „lahti“ ja siin saab sellest „sees“ */
const koopas = ala => (S, dt) => {
  M._v2.tegelased(S, ala); const L = S._laternad || (S._laternad = S.obj.filter(b => b.p === 'koopalatern'));
  for (const e of S.synd) if (e.k === 'objekt' && e.tegu === 'kasuta' && e.p === 'koopalatern') { const b = L.find(z => z.id === e.id); if (b && b.olek === 'kustus') { if (S.syytaLatern) S.syytaLatern(b); else b.olek = 'sees'; b.tegu = ''; } }
  for (const b of L) if (b.olek === 'lahti' || b.olek === 'sees' && b.tegu) { b.olek = 'sees'; b.tegu = ''; }
  if (S.samme % 10) return; ala.tahed.n = magamas(S.K); const k = S.olendid.find(q => q.npc === 'koiemees'); if (k && k.anim && k.anim.n !== 'uni') k.anim.n = 'uni';
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
