'use strict';
/* Taevaraud, teise saare siseruumid: Õllekelder.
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

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
