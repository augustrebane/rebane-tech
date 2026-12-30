'use strict';
/* Taevaraud: kangelase välimus kantavate esemete järgi.
   Peakate on omaette kiht (pakk p_<klass>_<liik>), rüü kuju valib kehapaki (k_<klass>_1…3), relv ja vasaku käe ese on kihid nagu enne.
   Keha, peakatte ja relva pakkides on igal pikslil osa number; siin otsustatakse, mis värvi, läike ja kumaga iga osa on. Värvid loeb kunst/valimus.js eseme enda pildilt.
   R.valimus.tee(K) → { peakate: 'myts' | null, ryy: { v: tunnus, osad: { nr: { v: [r, g, b], t, a, l, ls, k: [r, g, b, praod] } } } }
     v sihtvärv (lineaarne), t kui palju värvime (0…1), a kui palju jätame alles kirja toone, l läige, ls kui palju läiget muudame, k kuma (praod 1: hõõgub voltides ja pragudes).
   Osad: 1 rüü, 2 rüü teine riie, 3 käelabad, 4 käsivarrekaitsmed, 5 saapad, 6 vöö, 7 sõlg, 8–9 peakate, 10–11 relv (metall; puit ja nahk), 12–13 vasak käsi, 14 püksid, 15 põlev klaas. */
(function (G) {
const R = G.RPG = G.RPG || {}, V = R.valimus = {};
V.PEA = { pea1: 'myts', pea2: 'laki', pea3: 'kaabu', pea4: 'kybar', pea5: 'visiir', pea6: 'laki' };
V.PEA_ERI = { pruudikroon: 'kroon', ussikroon: 'kroon', katkunokk: 'nokk', mardimask: 'mask', hundinahk: 'hunt', luige_tanu: 'tanu', himot_myts: 'laki', tammiku_myts: 'myts', panematatanu: 'tanu', pulma_kaabu: 'kaabu', oleparg: 'kroon' };
/* Relva teine või kolmas kuju (pakk r_<klass>_<liik>2 või 3), kui ikoonil on teistsugune ese kui tavalisel */
V.RELVAKUJU = { koot4: 2, varavakang: 2, veski_koot: 2, vikat3: 2, oda1: 2, oda2: 2, leivalabidas: 3, vaadipohi: 4, kirves3: 2, kirves4: 2, kilp2: 2, pajakaas: 2, paadipohi: 2, kilp4: 3, kirikulaud: 3, vibu4: 2, karjusekepp: 2, kiriku_sau: 2, raastaalune: 2, sau3: 3, sau4: 3, kolmussi: 3, rehetuli: 3,
  koot5: 2, kirves5: 2, tuhakirves: 2, vibu5: 2, randlind: 2, uksepuu: 2, rajalopp: 2, sau5: 3, igihalg: 3, piirikivi: 2 };
V.kuju = e => (e && (V.RELVAKUJU[ikoon(e)] || (!e.u && !e.tk && V.RELVAKUJU[e.b]))) || '';
const LAIGE = { ryy4: .30, ryy5: .72, ryy6: .80, kindad2: .22, kindad3: .40, kindad4: .82, saapad2: .34, saapad3: .32, saapad4: .80, voo3: .25, voo4: .75, pea4: .82, pea5: .86, ussikroon: .85, pruudikroon: .45, katkunokk: .35, jahi_saapad: .5, vahtmeister: .75, manivald_ryy: .8, pea6: .82, kindad5: .12, saapad5: .42, voo5: .28, peiukuub: .08, pulma_kaabu: .10, pulma_kingad: .32, ellisall: .05 };
/* Helendavad esemed: [r, g, b, tugevus, praod] ja mis osad (m metall või põhiosa, t teine osa, puudub = mõlemad) */
const TULI = [1, .30, .05], JAA = [.30, .62, 1], VALK = [1, .78, .20], MYRK = [.38, .90, .16], HING = [.58, .36, 1], KUU = [.62, .74, 1];
const KUMA = {
  viimanerehi: [TULI, .75, 1, 't'], rehetuli: [TULI, .8, 0], tuhakuub: [TULI, .45, 1], ihalemb_kindad: [TULI, .8, 1], koidusolg: [[1, .72, .30], .8, 0], kiriku_latern: [[1, .20, .06], .4, 0],
  kuuniitja: [KUU, .55, 0, 'm'], kuusirp: [KUU, .40, 0, 'm'], auvolg: [VALK, .60, 0, 'm'], raastaalune: [JAA, .45, 0], jaasormed: [JAA, .30, 0], yleveekaija: [JAA, .28, 0], kolmetalve: [JAA, .16, 0], paadipohi: [JAA, .14, 0], silmakivi: [[.30, .85, .95], .8, 0], virvalatern: [[.25, .62, 1], .7, 0], laevalatern: [[.35, 1, .62], .35, 0], ussikroon: [[.9, .55, .12], .14, 0],
  latern4: [[1, .72, .30], .75, 0], igihalg: [[1, .58, .20], .80, 0], tuhakirves: [TULI, .55, 0, 'm'], varjunuga: [[.30, .32, .85], .35, 0, 't'],
  uksepuu: [JAA, .16, 0, 'm'], salgukepp: [JAA, .30, 0, 't']
};
const ELEM = { tuliK: TULI, kylmK: JAA, pikneK: VALK, myrkK: MYRK, hingK: HING };
/* Paljas nahk ja tühjad pesad */
const NAHK = { sulane: [.215, .117, .076], kytt: [.252, .148, .104], noid: [.208, .126, .091] }, LINA = [.150, .128, .096], RATT = [.130, .112, .084];
const korda = (c, k) => [c[0] * k, c[1] * k, c[2] * k], sega = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], hele = c => c[0] * .2126 + c[1] * .7152 + c[2] * .0722;
/* Väga tume ese ei tohi pimedas kaduda ja väga hele ei tohi tule ääres valgeks põleda */
const piir = (c, a, b) => { const l = Math.max(hele(c), 1e-4), k = R.piira(l, a, b) / l, m = k > 1 ? Math.min(.6, .14 + (1 - 1 / k) * .5) : .14; return korda(sega(c, [l, l, l], m), k); };      // tumeda värvi heledamaks tõstmine ei tohi seda kirkaks teha
const ikoon = e => (R.loot && R.loot.ikoon ? R.loot.ikoon(e) : e.u || e.tk || e.b);
/* Eseme värvid: { p põhi, t teine, l läige, k kuma põhiosal, kt kuma teisel osal } */
V.varvid = e => {
  const id = ikoon(e), q = (R.VALIMUS || {})[id] || (R.VALIMUS || {})[e.b] || [180, 150, 110, 90, 70, 50], o = { id, p: [q[0] / 1000, q[1] / 1000, q[2] / 1000], t: [q[3] / 1000, q[4] / 1000, q[5] / 1000], l: LAIGE[id] || LAIGE[e.b] || .04, k: null, kt: null }, h = e.tundmatu ? 0 : e.h || 0;
  const kk = !e.tundmatu && KUMA[id]; if (kk) { const c = korda(kk[0], kk[1]).concat(kk[2]); if (kk[3] !== 't') o.k = c; if (kk[3] !== 'm') o.kt = c; }
  if (!kk && !e.tundmatu) { let par = null, pv = 0; for (const m of (e.om || []).concat(e.imp || [])) if (m && ELEM[m[0]]) { const v = (m[1] + (m[2] || m[1])) / 2; if (v > pv) { pv = v; par = ELEM[m[0]]; } } if (par) o.elem = korda(par, h >= 3 ? .95 : h === 2 ? .75 : .50).concat(0); }
  if (h === 5) { o.p = sega(o.p, [.030, .026, .028], .62); o.t = sega(o.t, [.045, .034, .030], .45); o.l = Math.max(o.l, .45); o.k = korda(TULI, .62).concat(1); }                                    // taevaraud: must, praod hõõguvad
  return o;
};
V.tee = K => {
  const W = (K && K.varustus) || {}, o = {}, t = [], osa = (nr, v, tug, a, l, ls, k) => { o[nr] = { v, t: tug, a: a || 0, l: l || 0, ls: ls || 0, k: k || null }; }, Q = p => { const e = W[p]; if (!e) { t.push('-'); return null; } const q = V.varvid(e); t.push(q.id + (e.h === 5 ? '*' : '') + (q.elem ? q.elem.map(x => Math.round(x * 9)).join('') : '') + (e.tundmatu ? '?' : '')); return q; };
  const keha = Q('keha'), kasi = Q('kasi'), jalg = Q('jalg'), voo = Q('voo'), solg = Q('solg'), pea = Q('pea'), relv = Q('relv'), vasak = Q('vasak'), k1 = keha ? piir(keha.p, .030, .30) : LINA, k2 = keha ? piir(sega(korda(k1, .60), keha.t, .50), .022, .26) : korda(LINA, .62);
  osa(1, k1, keha ? 1 : .85, .35, keha ? keha.l : 0, keha ? .85 : .6, keha && keha.k); osa(2, k2, keha ? .92 : .75, .30, keha ? keha.l * .5 : 0, keha ? .5 : .4, keha && keha.kt);
  if (kasi) { osa(3, piir(kasi.p, .028, .32), 1, .15, kasi.l, 1, kasi.k); osa(4, piir(kasi.t, .024, .28), .9, .2, kasi.l, .8, kasi.kt); } else { osa(3, NAHK[K.klass] || NAHK.sulane, 1, .5, .10, 1); osa(4, korda(k2, .9), .8, .2, 0, .3); }
  osa(14, piir(sega(korda(k1, .40), [.055, .047, .038], .45), .018, .11), .85, .15, 0, .3);                       // püksid: rüü tume toon
  if (jalg) osa(5, piir(jalg.p, .026, .32), 1, .22, jalg.l, .9, jalg.k); else osa(5, RATT, .92, .15, 0, .9);
  if (voo) osa(6, piir(voo.p, .028, .32), 1, .55, voo.l, .6, voo.k); else osa(6, korda(k1, .72), .95, .05, 0, .9);
  if (solg) osa(7, piir(hele(solg.p) > hele(solg.t) ? solg.p : solg.t, .22, .62), 1, .2, .95, 1, solg.k); else osa(7, korda(k1, .95), 1, 0, keha ? keha.l : 0, 1);
  if (pea) { osa(8, piir(pea.p, .026, .42), 1, .30, pea.l, .9, pea.k); osa(9, piir(pea.t, .024, .42), 1, .30, pea.l * .4, .6, pea.kt); }
  for (const [q, n] of [[relv, 10], [vasak, 12]]) if (q) { osa(n, piir(q.p, .040, .46), .85, .25, 0, 0, q.k || q.elem); osa(n + 1, piir(q.t, .026, .36), .90, .35, 0, 0, q.kt || (q.elem ? korda(q.elem, .35).concat(0) : null)); }
  o[15] = { v: [1, 1, 1], t: 0, a: 0, l: 0, ls: 0, k: [2.6, 1.5, .55, 0] }; for (const q of [relv, vasak]) if (q && (q.elem || KUMA[q.id])) o[15].k = korda(q.elem ? korda(q.elem, 1 / Math.max(...q.elem)) : KUMA[q.id][0], 2.6).concat(0);      // saua merevaik, laterna klaas ja raamatu kiri võtavad eseme kuma värvi
  const P = W.pea; return { peakate: P ? V.PEA_ERI[ikoon(P)] || V.PEA[P.b] || 'myts' : null, ryy: { v: K.klass + '|' + t.join('|'), osad: o } };
};
})(typeof window !== 'undefined' ? window : globalThis);
