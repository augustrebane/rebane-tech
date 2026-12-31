/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm-asustus.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: asustus ja viimistlus. Kambad mõttega kohtades, eliidid ja nimega koletised, loo asjad (R.lugu.paigutus), viimane kontroll
   ning ala andmed teistele (LEPING.md, jaotis 6). Siin on ka M.tee, M.pakid ja M.seeme. */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
const F = Math.floor, H = Math.hypot;

/* ---------- Koletised alade kaupa: [kaal, liik] ---------- */
M.LIIGID = {
  rand: [[4, 'rott'], [3, 'kodukaija'], [3, 'kaaren'], [1.5, 'uppunu']],
  talud: [[4, 'kodukaija'], [3, 'rott'], [2.5, 'marukoer'], [2.5, 'kondine'], [2, 'kaaren']],
  katkumagi: [[3.5, 'kodukaija'], [3.5, 'kondine'], [1.8, 'leinaja'], [2, 'kaaren'], [2, 'rott']],
  krypt: [[3, 'kodukaija'], [3, 'kondine'], [2, 'leinaja'], [2, 'rott']],
  krypt2: [[4, 'kondine'], [3, 'kodukaija'], [2.5, 'leinaja'], [1.5, 'rott']],
  raba: [[3, 'uppunu'], [2.5, 'virvatuli'], [3, 'rastik'], [2, 'mudakoll'], [1, 'kaaren']],
  uppunud: [[4, 'uppunu'], [2.5, 'nakk'], [2, 'rastik'], [2, 'virvatuli'], [1, 'mudakoll']],
  ussipesa: [[5, 'rastik'], [2.5, 'mudakoll'], [1.5, 'uppunu'], [1, 'virvatuli']],
  mets: [[3.5, 'libahunt'], [3, 'koerakoon'], [2, 'luupainaja'], [1.5, 'mesikapp'], [1.2, 'tuulispask'], [1, 'kaaren']],
  hiis: [[3, 'kannukoll'], [2.5, 'luupainaja'], [2.5, 'tuulispask'], [1.5, 'libahunt'], [1.2, 'leinaja']],
  juured: [[4, 'kannukoll'], [2.5, 'luupainaja'], [1.5, 'mudakoll'], [1.5, 'tuulispask']],
  park: [[3, 'koerakoon'], [3, 'laskur'], [2, 'marukoer'], [2, 'kubjas'], [1.2, 'peegelneid']],
  mois: [[3, 'peegelneid'], [3, 'laskur'], [2, 'kubjas'], [1.5, 'luupainaja']],
  rauakoda: [[4, 'raudkratt'], [3, 'soekoll'], [2.5, 'kubjas'], [1.2, 'laskur']],
  kaevandus: [[3, 'soekoll'], [2.5, 'rauauss'], [2, 'kild'], [2.5, 'nimetu'], [1.5, 'raudkratt']],
  sulg: [[3, 'sulevaht'], [4, 'nimetu'], [2.5, 'kild']],
  haud: [[4, 'nimetu'], [3, 'kild'], [2, 'sulevaht'], [1.5, 'rauauss']],
  laev: [[3, 'uppunu'], [3, 'rott']], kelder: [[3, 'rott'], [3, 'kodukaija']], roosaar: [[3, 'nakk'], [3, 'uppunu'], [2, 'rastik']], veski: [[3, 'uppunu'], [2, 'mudakoll'], [2, 'rott']],
  hundikoobas: [[4, 'libahunt'], [2, 'marukoer']], kabel: [[2.5, 'leinaja'], [3, 'kondine'], [1.5, 'luupainaja']], viinakook: [[3, 'koerakoon'], [2, 'kubjas'], [2, 'laskur']], saht: [[3, 'rauauss'], [3, 'nimetu'], [2, 'kild']]
};
/* Seob tabelid kokku; failide järjekord võib olla suvaline ja kutsuda võib mitu korda. Teise saare paik lisab end ise oma naabrite loendisse: nii tuleb sadam Koidu küla naabriks alles siis, kui ta olemas on. */
(M.seo = () => { if (!M.alad) return; for (const a in M.LIIGID) if (M.alad[a]) M.alad[a].liigid = M.LIIGID[a].map(q => q[1]); for (const a in M.alad) if (M.alad[a].saar > 1 || M.alad[a].talv) for (const b of M.alad[a].naabrid || []) { const N = M.alad[b] && (M.alad[b].naabrid || (M.alad[b].naabrid = [])); if (N && !N.includes(a)) N.push(a); }
  // paadisilla teepikkused Koidu külas (R.yl.TEED); oma alade read lisab teine saar ise
  const T = R.yl && R.yl.TEED; if (T && T.kyla && M.alad.sadam) Object.assign(T.kyla, { 'rand sadam': 33, 'talud sadam': 69, 'raba sadam': 58, 'sadam *': 27, 'sadam @': 39 }); })();
/* Kamba kuju: mitu, kes tuleb kaasa [liik, tõenäosus, mitu], mis meeles nad on */
M.KAMBAD = {
  kodukaija: { n: [4, 7], kaasa: [['kondine', .35, [1, 2]]], meel: ['seisab', 'sööb', 'rändab'] }, kondine: { n: [3, 5], kaasa: [['kodukaija', .5, [2, 3]]], meel: ['valvab', 'seisab'] },
  rott: { n: [5, 8], meel: ['sööb', 'sööb', 'seisab'] }, kaaren: { n: [3, 6], meel: ['sööb', 'seisab'] }, leinaja: { n: [1, 1], kaasa: [['kodukaija', 1, [3, 5]]], meel: ['seisab'] }, marukoer: { n: [3, 5], meel: ['magab', 'rändab', 'sööb'] },
  uppunu: { n: [3, 6], meel: ['varitseb', 'varitseb', 'seisab'] }, nakk: { n: [1, 2], kaasa: [['uppunu', .8, [2, 4]]], meel: ['seisab'] }, virvatuli: { n: [3, 5], meel: ['rändab', 'seisab'] }, rastik: { n: [4, 7], meel: ['varitseb', 'magab'] }, mudakoll: { n: [1, 2], kaasa: [['rastik', .5, [2, 4]]], meel: ['varitseb', 'seisab'] },
  libahunt: { n: [3, 5], meel: ['sööb', 'rändab', 'magab'] }, luupainaja: { n: [2, 4], meel: ['varitseb'] }, kannukoll: { n: [2, 4], meel: ['varitseb', 'seisab'] }, tuulispask: { n: [2, 3], meel: ['seisab', 'rändab'] }, mesikapp: { n: [1, 2], meel: ['magab', 'sööb'] },
  koerakoon: { n: [4, 6], meel: ['valvab', 'sööb', 'rändab'] }, laskur: { n: [3, 4], kaasa: [['kondine', .5, [2, 3]]], meel: ['valvab'] }, kubjas: { n: [1, 1], kaasa: [['laskur', .6, [2, 3]], ['kodukaija', .7, [3, 4]]], meel: ['valvab'] },
  raudkratt: { n: [2, 4], meel: ['valvab', 'seisab'] }, peegelneid: { n: [2, 3], meel: ['seisab'] }, nimetu: { n: [6, 9], meel: ['seisab', 'rändab'] }, soekoll: { n: [3, 5], meel: ['seisab', 'magab'] }, rauauss: { n: [1, 2], kaasa: [['soekoll', .5, [2, 3]]], meel: ['varitseb'] }, kild: { n: [3, 5], meel: ['seisab', 'rändab'] }, sulevaht: { n: [2, 3], kaasa: [['nimetu', .5, [3, 5]]], meel: ['valvab'] }
};
/* Kui suured on kambad: esimesel alal on kangelasel ainult algvarustus, seal käivad koletised kahe-kolmekaupa (kehtib raskusel 0) */
M.KAMBA_SUURUS = { rand: .5, laev: .65, talud: .68, kelder: .7, katkumagi: .7, krypt: .75, krypt2: .85, raba: .7, roosaar: .75, uppunud: .8, veski: .8, ussipesa: .65, mets: .85, hundikoobas: .85, hiis: .9, kabel: .85, juured: .85, park: .9, viinakook: .9, mois: .95, rauakoda: .8, kaevandus: .85, saht: .9, sulg: .85, haud: .85 };
/* Kari (1.48): kambad on suuremad, aga iga vastane eraldi nõrgem. Kordaja k ütleb, mitu korda rohkem neid on; koletise kirjes on väli kari = k ja sim.js jagab selle järgi elu, kogemuse ja saagi (kokku tuleb alalt sama palju kogemust).
   Hülgerannas õpitakse alles lööma, seal kari ei kasva. Bossi alal on see väiksem, et jõudu jääks bossile. Mandril kari ei kasva: sealsed vastased on juba üksi tugevad ja keskmine kütt jäi suurema karjaga Maakuninga juures kinni (30.12.2026: surmi 12, 1.21-ga 8, ilma 2). */
M.KARI = { alad: { rand: 1, laev: 1.2, mets: 1.3 }, algus: 1.35, muu: 1.6, boss: 1.2, mere: 1.3, mander: 1, piir: 14, kampu: 1.3, vahe: .88 };
M.kari = id => { const D = M.alad[id] || {}, q = M.KARI; return q.alad[id] || (M.saar(id) > 2 ? q.mander : M.saar(id) > 1 || D.talv ? q.mere : D.boss ? q.boss : D.peatykk <= 1 ? q.algus : q.muu); };
/* Varuks nimega koletised, kui R.lugu.nimegaKoletised ei anna alale kedagi */
M.NIMEGA = {
  laev: { nimi: 'Helmsman Hollow', t: 'uppunu', koht: 'kapten' }, kelder: { nimi: 'The Cellar Rat', t: 'rott', koht: 'tagakelder' }, roosaar: { nimi: 'Reed Leenu', t: 'nakk', koht: 'laulukivi' }, veski: { nimi: 'The Floury One', t: 'mudakoll', koht: 'luus' },
  hundikoobas: { nimi: 'Old Grey', t: 'libahunt', koht: 'sygavik' }, kabel: { nimi: 'The Chapel Mourner', t: 'leinaja', koht: 'kong' }, viinakook: { nimi: 'Cauldron Kaarel', t: 'kubjas', koht: 'ahi' }, saht: { nimi: 'The Deep', t: 'rauauss', koht: 'pohi' }
};
M.koletis = t => (R.koletised && R.koletised[t]) || {};
const suundKuhu = (x1, y1, x2, y2) => R.geo.suund8(Math.atan2(y2 - y1, x2 - x1));

const A = M.Ehitaja.prototype;
/* Kas olend mahub siia: vaba ruut, ei ole põiki asja sees, naabrid enamasti vabad */
A.olendRuum = function (x, y, U, r) { const i = this.i(x, y); if (i < 0 || this.tokk[i] || (U && !U[i])) return false; if (r > .5) { for (const [u, v] of M._abi.N4) { const j = this.i(x + u * r, y + v * r); if (j < 0 || this.tokk[j]) return false; } } return !this.obj.some(o => Math.abs(o.x - x) < .7 && Math.abs(o.y - y) < .7) && !this.olendid.some(o => H(o.x - x, o.y - y) < .55 + r); };
/* Ruudu serva peale ei panda kedagi: ümardamine ja peegeldus viiksid ta naaberruutu */
const ruudus = v => { const f = F(v), r = Math.round((v - f) * 100) / 100; return f + (r < .05 ? .05 : r > .95 ? .95 : r); };
A.olend = function (t, x, y, o) { const q = Object.assign({ t, x: ruudus(x), y: ruudus(y), grupp: 0, eliit: 0, nimi: '' }, o || {}); this.olendid.push(q); return q; };
/* Üks kamp koha ümber. K = { x, y, r, meel, valve, n, liik } */
A.kamp = function (K, liik, U, o) {
  o = o || {}; const T = M.KAMBAD[liik] || { n: [3, 5], meel: ['seisab'] }, rnd = this.rnd, nn = K.n || T.n, L = [], SB = this.saabumine(), hulk = o.esimene || !R.reeglid.hulgaKari ? 1 : R.reeglid.hulgaKari(this.o.hulk || 1), kari = o.esimene ? 1 : M.kari(this.id) * hulk, piir = o.esimene ? (this.o.raskus ? 6 : 4) : Math.min(M.KARI.piir, Math.round(9 * kari)), algaja = !this.o.raskus && (this.id === 'rand' || this.id === 'laev'), suur = kari * (this.o.raskus ? 1 : (M.KAMBA_SUURUS[this.id] || 1) * (algaja ? Math.min(1, .55 + H(K.x - this.algus.x, K.y - this.algus.y) / 130) : 1)), oma = algaja ? (M.LIIGID[this.id] || []).map(q => q[1]) : null; let n = rnd.t(nn[0], nn[1]); if (n > 1) n = Math.max(2, Math.round(n * suur)); if (o.lisa && !o.esimene) n += o.lisa; n = Math.min(n, piir);
  for (let k = 0; k < n; k++) L.push(liik); for (const q of T.kaasa || []) if ((!oma || oma.includes(q[0])) && rnd() < q[1]) { const m = Math.max(1, Math.round(rnd.t(q[2][0], q[2][1]) * suur)); for (let k = 0; k < m && L.length < piir; k++) L.push(q[0]); }
  const meel = K.meel ? (Array.isArray(K.meel) ? rnd.vali(K.meel) : K.meel) : rnd.vali(T.meel), g = ++this.grupp, R0 = K.r || 3, pandud = [], siht = K.valve || null; let rada = null;
  if (meel === 'rändab') { rada = this.ring(K.x, K.y, U); if (!rada) rada = [[K.x, K.y]]; }
  L.forEach((t, k) => {
    const r = M.koletis(t).r || .4; let x = 0, y = 0, ok = false;
    for (let q = 0; q < 26 && !ok; q++) {
      let a, d; if (meel === 'sööb') { a = k / L.length * R.TAU + rnd() * .7; d = 1.1 + q * .12 + rnd() * .6; } else if (meel === 'valvab' && siht) { const b = Math.atan2(K.y - siht[1], K.x - siht[0]); a = b + Math.PI + (k - (L.length - 1) / 2) * .5; d = 1 + rnd() * R0 * .7 + q * .1; } else { a = rnd() * R.TAU; d = R0 * Math.sqrt(rnd()) * (.7 + q * .05); }
      x = K.x + Math.cos(a) * d; y = K.y + Math.sin(a) * d; ok = H(x - SB.x, y - SB.y) > 8.6 && H(x - this.algus.x, y - this.algus.y) > 7.6 && this.olendRuum(x, y, U, r);
    }
    if (!ok) return; const vaata = meel === 'sööb' ? suundKuhu(x, y, K.x, K.y) : meel === 'valvab' && siht ? suundKuhu(K.x, K.y, siht[0], siht[1]) : rnd.t(0, 7);
    const e = this.olend(t, x, y, { grupp: g, suund: vaata, meel }); if (rada) e.rada = rada; if (kari > 1) e.kari = Math.round(kari * 1000) / 1000; if (hulk > 1) e.hulk = Math.round(hulk * 100) / 100; pandud.push(e);
  });
  if (pandud.length && o.eliit) { delete pandud[0].kari; delete pandud[0].hulk; this.eliidiks(pandud[0], o.eliit); }
  return pandud;
};
/* Eliidil on hüüdnimi (R.lugu.hyydnimi): „Mats Luukõht", „Tuhahammas" */
A.eliidiks = function (e, aste) { e.eliit = aste; if (!e.nimi && R.lugu && R.lugu.hyydnimi) e.nimi = R.lugu.hyydnimi(e.t, this.rnd) || ''; return e; };
/* Kuhu kangelane jõuab: teekivi või muu koht, uks, kust ta tuleb, või ala algus */
A.saabumine = function () { const o = this.o, k = o.koht && (typeof o.koht === 'object' ? o.koht : this.kohad[o.koht]); if (k) return k; const v = o.kust && this.valjad.find(q => (q.ala === o.kust || q.id === o.kust) && q.tulek); return v ? v.tulek : this.algus; };
/* Mitu meetrit on punktist igasse ruutu kõndida; kuhu ei pääse, seal 1e9 */
A.kond = function (x, y) {
  const w = this.w, h = this.h, T = this.tokk, d = new Float32Array(this.n).fill(1e9), Q = [], jrk = new Uint8Array(this.n), s = this.i(x, y); if (s < 0) return d; d[s] = 0; Q.push(s);
  for (let k = 0; k < Q.length; k++) { const i = Q[k], a = i % w, b = (i - a) / w, c = d[i]; jrk[i] = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const X = a + u, Y = b + v, j = Y * w + X; if ((!u && !v) || X < 0 || Y < 0 || X >= w || Y >= h || T[j] || (u && v && (T[b * w + X] || T[Y * w + a]))) continue; const z = c + (u && v ? 1.4142 : 1); if (z < d[j] - .01) { d[j] = z; if (!jrk[j]) { jrk[j] = 1; Q.push(j); } } } }
  return d;
};
/* Väike ring kõndimiseks: kolm või neli punkti lähedal, kuhu pääseb */
A.ring = function (x, y, U) { const P = []; for (let k = 0; k < 14 && P.length < 4; k++) { const a = this.rnd() * R.TAU, d = 4 + this.rnd() * 6, u = x + Math.cos(a) * d, v = y + Math.sin(a) * d, i = this.i(u, v); if (i >= 0 && U[i] && !this.tokk[i]) P.push([F(u) + .5, F(v) + .5]); } return P.length > 1 ? P : null; };

/* Kõik kambad. o: { arv: [a, b], vahe, eliite: [a, b], ring, liigid, lisa }
   Alguse rahu: saabumiskoha lähedal ei ole kedagi, esimeses ringis (ring = kõnnimaa meetrites, väljas ka 22 m linnulennult) ootab ainult üks väike tavaline kamp; eliidid on kaugemal. */
A.kambad = function (U, o) {
  o = Object.assign({ arv: [9, 13], vahe: 9.5, eliite: [1, 3] }, o || {}); if (M.kari(this.id) > M.KARI.boss && o.arv[1] > 5) { o.arv = o.arv.map(n => Math.round(n * M.KARI.kampu)); o.vahe *= M.KARI.vahe; } const rnd = this.rnd, L = o.liigid || M.LIIGID[this.id] || [[1, 'kodukaija']], siht = rnd.t(o.arv[0], o.arv[1]), valitud = [], vaike = o.arv[1] <= 5, sees = !!this.def.sees, SB = this.saabumine(), DK = this.kond(SB.x, SB.y), kd = q => DK[this.i(q.x, q.y)];
  const ring = o.ring || (vaike ? 16 : sees ? 30 : 34), lahim = vaike ? [8.6, 11] : sees ? [10, 14] : [14, 16], muu = vaike ? 7.6 : sees ? 9.5 : 12, sisse = [this.algus].concat(this.valjad.filter(v => v.tulek).map(v => v.tulek)).filter(v => H(v.x - SB.x, v.y - SB.y) > 1); let ringis = 0;
  const esik = (x, y) => DK[this.i(x, y)] <= ring || (!sees && H(x - SB.x, y - SB.y) < 22);
  const sobib = (x, y, vahe) => { const k = DK[this.i(x, y)]; return H(x - SB.x, y - SB.y) > lahim[0] && k > lahim[1] && (!ringis || !esik(x, y)) && sisse.every(s => H(s.x - x, s.y - y) > muu) && valitud.every(q => H(q.x - x, q.y - y) > vahe); }, vota = q => { if (esik(q.x, q.y)) { ringis++; q = Object.assign({}, q, { esimene: 1 }); } valitud.push(q); };
  const NK = this.olendid.filter(e => e.eliit === 3 || e.boss), nimegaLigi = (x, y) => NK.some(e => H(e.x - x, e.y - y) < (e.boss ? 11 : vaike ? 6.5 : 8.5));
  const koh = rnd.sega(this.kambakohad.slice()).map(q => ({ q, k: q.kaal * (.55 + rnd() * .9) })).sort((a, b) => b.k - a.k);
  for (const { q } of koh) { if (valitud.length >= siht && q.kaal < 3) break; const i = this.i(q.x, q.y); if (i < 0) continue; if (!this.juures(U, q.x, q.y, 2) || nimegaLigi(q.x, q.y)) continue; if (sobib(q.x, q.y, q.kaal >= 3 ? o.vahe * .85 : o.vahe)) vota(q); }
  for (let k = 0; k < 1800 && valitud.length < (k < 900 ? siht : o.arv[0]); k++) { const i = F(rnd() * this.n); if (!U[i] || this.tokk[i] || (this.teeK[i] < 2.2 && !sees)) continue; const x = i % this.w + .5, y = F(i / this.w) + .5; if ((this.rahu && this.rahu(x, y)) || nimegaLigi(x, y)) continue; let v = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const j = this.i(x + a, y + b); if (j >= 0 && !this.tokk[j]) v++; } if (v < 17) continue; if (sobib(x, y, k < 400 ? o.vahe + 2 : k < 900 ? o.vahe : Math.max(6, o.vahe * (1.5 - k / 1800)))) vota({ x, y, r: 3, kaal: 1, vaba: 1 }); }
  // liigid: iga kasutatud liik muutub harvemaks, et ala ei oleks ühe näoga
  const kaal = {}; for (const [k, t] of L) kaal[t] = k; const eliite = rnd.t(o.eliite[0], o.eliite[1]) + (this.o.raskus || 0), ej = rnd.sega(valitud.map((q, k) => k).filter(k => !valitud[k].esimene && kd(valitud[k]) > ring + 3 && H(valitud[k].x - SB.x, valitud[k].y - SB.y) > (vaike ? 12 : 27))).slice(0, eliite);
  const kaugus = q => H(q.x - this.algus.x, q.y - this.algus.y), mx = Math.max(1, ...valitud.map(kaugus));
  valitud.forEach((q, k) => {
    let t = q.liik ? (Array.isArray(q.liik) ? rnd.vali(q.liik) : q.liik) : rnd.kaal(L.map(z => [Math.max(.05, kaal[z[1]]) * (kaugus(q) / mx < .35 && z[2] ? .2 : 1), z[1]]));
    if (k === valitud.length - 1 && !q.liik && !vaike && !this.olendid.some(z => z.t === L[0][1])) t = L[0][1];      // ala peamine koletis on alati olemas: ülesanne võib just teda siit otsima saata
    if (kaal[t] !== undefined) kaal[t] *= .55; const e = ej.indexOf(k); this.kamp(q, t, U, { eliit: e < 0 ? 0 : e === 0 && eliite > 1 ? 2 : 1, lisa: (this.o.raskus || 0) + (o.lisa || 0), esimene: q.esimene });
  });
  return valitud.length;
};
/* Nimega koletis seisab mujal kui loos kirjas: rehi on küla väravast 20 m kaugusel, seemnevilja vargal on koht külvatud põllul */
M.NIMEGA_KOHT = { salveisand: 'hirmutis' };
/* Nimega koletised: loost või varunimekirjast. Kohal võib olla _vaht = [x, y]: täpne seisukoht toa kaugemas otsas. */
A.nimega = function (U) {
  const L = [], lug = R.lugu && R.lugu.nimegaKoletised; if (lug) for (const id in lug) if (lug[id] && lug[id].ala === this.id) L.push(Object.assign({ id }, lug[id])); if (!L.length && M.NIMEGA[this.id]) L.push(Object.assign({ id: this.id }, M.NIMEGA[this.id]));
  for (const q of L) {
    if (!q.t || (q.t === (this.def.boss || '-')) || (this.def.talv && !M.koletis(q.t).kunst)) continue;      // talv: härmatanu tuleb 9. peatüki osas 4
    const k = this.kohad[M.NIMEGA_KOHT[q.id]] || this.kohad[q.koht] || this.kohad.saladus || this.kohad.lopp || this.algus, z = k._vaht || [k.x, k.y], b = this.leia(z[0], z[1], .4, 7, k.vesi ? null : U, { r: 1.5 }) || { x: z[0], y: z[1] }, kaas = q.kaaslased || (M.KAMBAD[q.t] || {}).n || [2, 4], g = ++this.grupp;
    this.olend(q.t, b.x, b.y, { eliit: 3, nimi: q.nimi || '', nid: q.id, grupp: g, meel: 'valvab', suund: suundKuhu(b.x, b.y, this.algus.x, this.algus.y), annab: q.annab || (k.annab || undefined) });
    const n = Math.min(4, Math.max(1, this.rnd.t(1, Math.max(2, Math.round(kaas[1] / 2))))); for (let j = 0; j < n; j++) for (let p = 0; p < 20; p++) { const a = this.rnd() * R.TAU, d = 1.4 + this.rnd() * 2, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d; if (H(x - this.algus.x, y - this.algus.y) > 7.6 && this.olendRuum(x, y, k.vesi ? null : U, .4)) { this.olend(q.kaasa || q.t, x, y, { grupp: g, meel: 'valvab', suund: this.rnd.t(0, 7) }); break; } }
  }
};

/* ---------- Loo asjad ----------
   R.lugu.paigutus: kiri või kasutatav asi kindlas kohas. Kõigepealt otsitakse seadeldisest asja, mis on selleks mõeldud (tunnus) või on samasugune
   (nukk haual, surnukäru, kell); see jääb alati näha ja saab ainult oma teo (pysiv). Muidu pannakse uus. Ühel kohal võib olla mitu loo asja (rym):
   näha on see, mille tingimus kehtib. R.yl hoiab seisu pärast muutusi õigena (M.looSeis). */
const kehtib = (kui, K) => { if (!kui) return true; const L = R.lugu; return L && L.sobib ? !!L.sobib(K, kui) : true; };
M.kehtib = kehtib;
A.looAsjad = function (U) {
  const LG = R.lugu || {}, P = Array.isArray(LG.paigutus) ? LG.paigutus : [], K = this.o.K; let teeNr = 0; const seal = {};
  for (const q of P) {
    if (!q || q.ala !== this.id || q.valja || (q.hiljem && !kehtib(q.kui, K))) continue; const nimi = String(q.koht || 'tee').replace(/^kyla:/, '');      // valja: jutt väljapääsu juures (R.yl.lahkub), kaardil teda ei ole; hiljem: enne tingimust ei ole asja kaardil üldse
    if (q.ise) { const v = this.kohad[nimi] || this.algus; (this.ise = this.ise || []).push({ id: q.id, x: v.x, y: v.y, r: q.r || Math.min(6, Math.max(3, (v.r || 4) * .8)) }); continue; }      // jutt, mis avaneb ise, kui kangelane kohale jõuab (R.yl)
    let k = this.kohad[nimi]; if (!k && nimi === 'boss') k = this.kohad.lopp; const teel = !k || nimi === 'tee'; if (teel) { const T = this.teeKohad || (this.teeKohad = this.teeAared(U)); k = T.length ? T[(teeNr++) % T.length] : this.algus; }
    const vesi = k.vesi ? 1 : 0, UU = vesi ? null : U; if (q.npc) { this.looNpc(q.npc, q.nihe ? { x: k.x + q.nihe[0], y: k.y + q.nihe[1] } : k, UU, q); continue; }      // nihe: Jaen seisab teisel pool ust, et seitsmes koht jääks vabaks
    const p = R.ASJAD[q.p] ? q.p : 'silt', d = R.ASJAD[p], tunnus = q.kiri || q.id, voti = nimi + '/' + p, vana = !teel && q.kui ? seal[voti] : null; let o = null, b = null;
    const jaga = v => { const z = this.objekt({ id: q.id, p, x: v.x, y: v.y, olek: v.olek }); for (const m of ['v', 's', 'm', 'peegel', 'ruudud', 'pysiv', 'toas']) if (v[m]) z[m] = v[m]; if (q.kuju && !z.pysiv) delete z.ruudud; z.rym = v.rym = v.rym || v.id; return z; };
    for (const a of this.asjad) if (a._t === tunnus && a.p === p) { b = a; break; }
    if (q.tapselt) { o = this.objekt({ id: q.id, p, x: k.x, y: k.y, olek: q.olek || '' }); if (d.v > 1) o.v = q.v || 1; }      // täpselt selles kohas, kellelegi ette ei jää (latern lävel)
    if (!o && !b && vana && vana.silt0 === q.silt) o = jaga(vana);
    if (!b && !o && !teel) { let bd = (k.r || 4) + 3.2; for (const a of this.asjad) if (a.p === p && !a._t && !this.tagaLigi(a.x, a.y)) { const e = H(a.x - k.x, a.y - k.y); if (e < bd) { bd = e; b = a; } } }
    if (b) { this.asjad.splice(this.asjad.indexOf(b), 1); o = this.objekt({ id: q.id, p, x: b.x, y: b.y, olek: b.olek || '', pysiv: 1 }); for (const m of ['v', 's', 'm', 'peegel', 'toas']) if (b[m]) o[m] = b[m]; if (b._r && b._k) o.ruudud = b._r.slice(); o._nr = b._nr; }
    if (!o && vana) o = jaga(vana);
    if (!o) {
      const suur = d.a && (d.a[0] > 1.3 || d.a[1] > 1.3), tapne = nimi === 'algus' ? 2.4 : teel ? .2 : suur ? 1.4 : .7, c = this.leia(k.x, k.y, tapne, (k.r || 4) + 5, UU, { r: teel ? .4 : suur ? 2.2 : 1.4, kitsas: 1 });
      if (c) { const n0 = this.obj.length; o = this.kasutatav(p, c.x, c.y, { id: q.id, olek: q.olek, s: q.s, v: q.v, m: q.m, peegel: q.peegel, otsi: suur ? 4 : 1.4, peal: d.r === 0 && !d.a ? 1 : 0 }); if (o && this.obj.length > n0 && o.ruudud && UU && !this.juures(this.ulatus(this.algus.x, this.algus.y), o.x, o.y, suur ? 2 : 1)) for (const i of o.ruudud) this.tokk[i] = 0; }
      if (!o) { const z = c || k; o = this.objekt({ id: q.id, p, x: Math.round(z.x * 100) / 100, y: Math.round(z.y * 100) / 100, olek: q.olek || (d.o ? d.o[0] : '') }); if (d.v > 1) o.v = 1; if (d.s) o.s = 'x'; }
    }
    if (!teel) seal[voti] = o; o.lugu = 1; o.tegu = o.tegu0 = q.tegu || 'loe'; o.silt = o.silt0 = q.silt || ''; if (q.kiri) o.kiri = q.kiri; if (vesi) o.vesi = 1; for (const z of ['kui', 'dialoog', 'asi', 'kordub', 'annab', 'lipp', 'tekst', 'kuju', 'kodu', 'kell']) if (q[z] !== undefined) o[z] = q[z]; if (q.kuju) { if (o.ruudud) for (const i of o.ruudud) this.tokk[i] = 0; delete o.ruudud; o.tegu = o.tegu0 = 'kuju'; }      // õlgkuju kantakse minema: maad ta kinni ei hoia
    o.andmed = Object.assign({}, q.andmed, q.kiri ? { kiri: q.kiri } : null, q.dialoog ? { dialoog: q.dialoog } : null);
  }
  const V = M.looSeis(this.obj, K), naha = new Set(); for (const o of this.obj) { const v = V[o.id]; if (!v) continue; o.tegu = v.tegu; o.silt = v.silt; if (v.naha) naha.add(o.rym || o.id); else o.peidus = 1; } for (const o of this.obj) if (o.peidus && o.ruudud && !naha.has(o.rym || o.id)) for (const i of o.ruudud) this.tokk[i] = 0;
};
/* Milline loo asi on praegu näha ja mida sellega teha saab: { id: { naha, tegu, silt } } */
M.looSeis = (obj, K) => {
  const kas = (K && K.edu && K.edu.kasutatud) || {}, Y = {}, V = {}; for (const o of obj) if (o.lugu) { const r = o.rym || o.id; (Y[r] = Y[r] || []).push(o); }
  for (const r in Y) {
    let b = null, bk = -1; for (const o of Y[r]) { const on = kehtib(o.kui, K) && !((o.tegu0 === 'kasuta' || o.kuju) && !o.kordub && kas[o.id]), t = !on ? -1 : !o.kui ? 0 : o.kui.yl ? 2 : 1; if (t > bk) { bk = t; b = o; } }
    const pilt = b || Y[r].find(o => o.pysiv); for (const o of Y[r]) V[o.id] = { naha: o === pilt, tegu: o === b ? o.tegu0 : '', silt: o === b ? o.silt0 : '' };
  }
  return V;
};
/* Tegelane kohas; kui ta on siin juba käsitsi pandud, jääb käsitsi valitud koht */
A.looNpc = function (id, k, U, q) {
  let z = this.npc.find(n => n.id === id); if (this.npcKindel && z) return; if (!z) { const b = this.leia(k.x, k.y, .6, 7, U, { r: 1.6, kitsas: 1 }) || k; z = { id, x: b.x, y: b.y, suund: q.suund === undefined ? 7 : q.suund }; this.npc.push(z); }
  if (q.kui) z.kui = q.kui; if (!kehtib(z.kui, this.o.K)) z.peidus = 1; else delete z.peidus;
};
/* Kohad tee ääres, ühtlaselt üle ala */
A.teeAared = function (U) {
  const L = []; for (const t of this.teed) { if (!t.pea) continue; for (let k = 16; k < t.P.length - 14; k += 13) { const b = this.leia(t.P[k][0], t.P[k][1], 1.6, 5, U, { r: 2.4 }); if (b) L.push(b); } } if (L.length < 4) for (let k = 0; k < 400 && L.length < 8; k++) { const i = F(this.rnd() * this.n); if (U[i] && !this.tokk[i] && !this.omanik[i]) { const x = i % this.w + .5, y = F(i / this.w) + .5; if (L.every(q => H(q.x - x, q.y - y) > 8) && H(x - this.algus.x, y - this.algus.y) > 6) L.push({ x, y }); } } return L;
};

/* ---------- Maa väljapääsu taga ----------
   taga[ruut] = väljapääsu järjekorranumber + 1: kõik, kuhu teed mööda saab ainult väljapääsust mööda minnes. Seal vahetub maailm kogu tee laiuses (sim.js, _kohad).
   Kedagi ega midagi sinna ei panda: kangelane lahkuks enne, kui kohale jõuab. */
A.valjaTaga = function () {
  const w = this.w, T = new Uint8Array(this.n); this.valjad.forEach((v, nr) => {
    if (!v.teel || !v.tulek) return; const l = H(v.x - v.tulek.x, v.y - v.tulek.y) || 1, a = (v.x - v.tulek.x) / l, b = (v.y - v.tulek.y) / l, s = this.i(v.x, v.y); if (s < 0) return;
    const sobib = i => { const x = i % w + .5 - v.x, y = F(i / w) + .5 - v.y, e = x * a + y * b; return e > -.8 && e < 24 && Math.abs(y * a - x * b) < 9; }, Q = [s]; T[s] = nr + 1;
    while (Q.length) { const i = Q.pop(), x = i % w; for (const j of [x < w - 1 ? i + 1 : -1, x ? i - 1 : -1, i + w, i - w]) if (j >= 0 && j < this.n && !T[j] && !this.tokk[j] && sobib(j)) { T[j] = nr + 1; Q.push(j); } }
  }); return (this.taga = T);
};

/* Kas asi on väljapääsu taga või selle serval */
A.tagaLigi = function (x, y) { const T = this.taga; if (T) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const i = this.i(x + u, y + v); if (i >= 0 && T[i]) return true; } return false; };

/* ---------- Viimistlus ---------- */
/* Kontrollib, et kõikjale pääseb (vajadusel teeb tee lahti), paneb loo asjad ja koletised, annab ala andmed */
A.lopeta = function (o) {
  o = o || {}; if (this.o.talveks) this.o.talveks(this, o); const kinni = this.valjad.filter(v => v.kui && !kehtib(v.kui, this.o.K)); if (kinni.length) { this.valjad = this.valjad.filter(v => !kinni.includes(v)); this.ootel = kinni; }      // väljapääs, mille tingimus veel ei kehti, ei ilmu; R.yl.uuenda lisab ta siis, kui kehtib
  for (let i = 0; i < this.n; i++) if (this.vesi[i] && !this.tokk[i]) this.tokk[i] = 3;
  const a = this.algus; let U = this.ulatus(a.x, a.y);
  for (const v of this.valjad) if (this.kohad[v.ala] && !this.kohad['uks_' + v.ala]) this.kohad['uks_' + v.ala] = { x: this.kohad[v.ala].x, y: this.kohad[v.ala].y, r: 1.5 };
  const kindlasti = (x, y, vesi, d) => { if (vesi) return true; if (this.juures(U, x, y, d === undefined ? 1 : d)) return true; const ok = this.ava(U, x, y); U = this.ulatus(a.x, a.y); return ok; };
  this.vead = []; const kont = () => { for (const v of this.valjad.concat(kinni)) if (!kindlasti(v.x, v.y, v.vesi)) this.vead.push('väljapääs ' + v.id); for (const k in this.kohad) { const q = this.kohad[k]; if (!kindlasti(q.x, q.y, q.vesi, 2)) this.vead.push('koht ' + k); } for (const q of this.obj) if (!kindlasti(q.x, q.y, q.vesi, q.ruudud && q.ruudud.length > 2 ? 2 : 1)) this.vead.push('objekt ' + q.id); for (const q of this.npc) if (!kindlasti(q.x, q.y)) this.vead.push('tegelane ' + q.id); };
  kont(); this.vead = []; this.U = U; if (o.enne) o.enne(U); const siin = U => { const T = this.valjaTaga(), V = U.slice(); for (let i = 0; i < this.n; i++) if (T[i]) V[i] = 0; return V; }; { const r = this.rnd; this.rnd = R.juhus(R.rasi(this.id + '/' + this.o.seeme + '/lugu')); this.looAsjad(siin(U)); this.rnd = r; } U = this.ulatus(a.x, a.y); kont();
  if (o.rahu) { const B = o.rahu; this.rahu = (x, y) => x > B.x0 - 2 && x < B.x1 + 2 && y > B.y0 - 2 && y < B.y1 + 2; }
  if (!this.def.rahulik && o.kambad !== 0) { const V = siin(U); this.nimega(V); if (o.boss) o.boss(V); this.kambad(V, o.kambad); } if (o.parast) o.parast(this);
  // tühjad taskud, kuhu ei pääse, on kinni (saared vee taga jäävad)
  const V = this.ulatus(a.x, a.y, [0, 3]); for (let i = 0; i < this.n; i++) if (!this.tokk[i] && !V[i]) this.tokk[i] = this.sees ? 1 : 2;
  this.valjaTaga();
  // nimega kohad annavad märku, kui kangelane esimest korda kohale jõuab
  for (const k in this.kohad) { const q = this.kohad[k]; if (q.t) this.paastikud.push({ id: 'koht_' + k, x: q.x, y: q.y, r: Math.min(6, Math.max(3, q.r * .8)), lipp: 'koht_' + this.id + '_' + k }); }
  return this.andmed(o);
};
A.andmed = function (o) {
  const D = this.def, r = this.o.raskus || 0, puhas = q => { const v = {}; for (const k in q) if (k[0] !== '_' && q[k] !== undefined) v[k] = q[k]; return v; };
  const ala = { id: this.id, nimi: D.nimi, seeme: this.o.seeme, w: this.w, h: this.h, tase: M.tase(this.id, r, this.o), sees: this.sees = D.sees ? 1 : 0, pinnad: this.pinnad, pind: this.pind, tokk: this.tokk, taga: this.taga, seinad: this.seinad, sein: this.sein, seinaH: (o && o.seinaH) || 2.6,
    asjad: this.asjad.map(puhas), obj: this.obj.map(puhas), olendid: this.olendid.map(puhas), npc: this.npc.map(puhas), valgused: this.valgused, algus: { x: this.algus.x, y: this.algus.y }, kohad: {}, valjad: this.valjad.map(puhas), paastikud: this.paastikud, ilm: M.ilm(this.id, this.o), muusika: (M.HELI[this.id] || {}).muusika || this.id, taustaheli: (M.HELI[this.id] || {}).taust || (D.sees ? 'koobas' : 'tuul'), teed: this.teed.map(t => ({ pea: t.pea, P: t.P.filter((q, k) => k % 4 === 0 || k === t.P.length - 1).map(q => [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10]) })) };
  if (this.o.hulk > 1) ala.hulk = this.o.hulk; if (this.majad) ala.majad = this.majad; if (this.jaljed) ala.jaljed = this.jaljed; if (this.ootel) ala.valjadOotel = this.ootel.map(puhas); if (this.ise) ala.ise = this.ise;
  for (const k in this.kohad) ala.kohad[k] = puhas(this.kohad[k]); if (this.vead.length) ala.vead = this.vead; if (this.korrus) ala.korrus = this.korrus; if (o && o.uputus) ala.uputus = 1;
  const K = this.o.K, tk = K && K.edu && Array.isArray(K.edu.teekivid) && K.edu.teekivid.includes(this.id); if (tk) for (const b of ala.obj) if (b.p === 'teekivi') b.olek = 'sees';
  if (M.touseb(this.id) && D.boss) for (const q of ala.olendid) if (q.t === D.boss && !q.tase) q.tase = M.tasemed(this.o.K, this.id, r)[1];      // teisel saarel on bossi tase ala ülemine
  for (const n of ala.npc) { const k = ((R.lugu && R.lugu.tegelased) || {})[n.id]; if (k && k.kunst && !n.kunst) n.kunst = k.kunst; }
  if (this.peegelda) M.peegelda(ala); for (const v of ala.valjad.concat(ala.valjadOotel || [])) if (v.tulek) { v.sx = v.tulek.x; v.sy = v.tulek.y; } return ala;
};
/* Ala peegelpilt ekraanil (vasak–parem): x' = h − y, y' = w − x. Majade ja seinte nähtav külg jääb vaataja poole. */
M.peegelda = ala => {
  const { w, h } = ala, X = (x, y) => [Math.round((h - y) * 100) / 100, Math.round((w - x) * 100) / 100], ri = i => { const x = i % w, y = (i - x) / w; return (w - 1 - x) * h + (h - 1 - y); }, arr = a => { const b = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) b[ri(i)] = a[i]; return b; }, sk = k => (k === undefined ? undefined : (14 - k) % 8);
  const P = q => { const [x, y] = X(q.x, q.y); q.x = x; q.y = y; return q; }, asi = q => { P(q); if (q.s) q.s = q.s === 'x' ? 'y' : 'x'; else { if (q.peegel) delete q.peegel; else q.peegel = 1; } if (q.ruudud) q.ruudud = q.ruudud.map(ri); return q; };
  ala.pind = arr(ala.pind); ala.tokk = arr(ala.tokk); ala.sein = arr(ala.sein); if (ala.taga) ala.taga = arr(ala.taga); ala.asjad.forEach(asi); ala.obj.forEach(asi); ala.olendid.forEach(q => { P(q); q.suund = sk(q.suund); }); const rajad = new Set(); ala.olendid.forEach(q => { if (q.rada && !rajad.has(q.rada)) { rajad.add(q.rada); q.rada.forEach(p => { const z = X(p[0], p[1]); p[0] = z[0]; p[1] = z[1]; }); } }); ala.npc.forEach(q => { P(q); q.suund = sk(q.suund); });
  ala.valgused.forEach(P); P(ala.algus); for (const k in ala.kohad) P(ala.kohad[k]); ala.valjad.concat(ala.valjadOotel || []).forEach(v => { P(v); if (v.tulek) P(v.tulek); }); (ala.ise || []).forEach(P); ala.paastikud.forEach(P); ala.teed.forEach(t => { t.P = t.P.map(p => X(p[0], p[1])); }); ala.w = h; ala.h = w; ala.peegel = 1;
  if (ala.jaljed) for (const q of ala.jaljed) { const z = X(q[0], q[1]); q[0] = z[0]; q[1] = z[1]; q[2] = Math.atan2(-Math.cos(q[2]), -Math.sin(q[2])); q[4] = -q[4]; }
  if (ala.ilm && ala.ilm.suund) { const s = ala.ilm.suund; ala.ilm.suund = [-s[1], -s[0], s[2]]; }
  return ala;
};

/* ---------- Tase ja seeme ---------- */
/* Raskus 0: 1–38 nagu nimekirjas; raskus 1: 38–50; raskus 2: 50–62 (sama järjekord, tihedam vahe). Teisel saarel tuleb arv funktsioonist M.tasemed (tõuseb kangelasega kaasa). */
M.tase = (id, raskus, o) => { const D = M.alad[id]; if (M.touseb(id)) { const q = M.tasemed(o && o.K, id, raskus || 0); return Math.floor((q[0] + q[1]) / 2); } if (id === 'kaev') return 38 + (raskus || 0) * 12 + Math.floor(((o && o.korrus) || 1) * .8); const t = (D.tase[0] + D.tase[1]) / 2; return raskus ? Math.round(38 + (raskus - 1) * 12 + (t / 38) * 12) : Math.floor(t); };
/* Välialad jäävad kangelasele samaks, koopad ja majad tehakse iga kord uuesti */
M.seeme = (K, id, kord) => M.alad[id].alus ? M.seeme(K, M.alad[id].alus, kord) : R.rasi((K && K.id || 'k') + ':' + id + ':' + M.raskus(K, id) + (M.alad[id].sees ? ':' + (kord === undefined ? Math.floor(Math.random() * 1e9) : kord) : ''));
/* Peamine: ala andmed. o = { seeme, raskus, K, korrus (Põhjatu kaev), kord (mitmes külastus: välialal vahetuvad koletised ja kirstud, maastik jääb) } */
M.EHITA = M.EHITA || {};
/* M.teeb: ala, mida praegu ehitatakse. Loo tingimus kui.saar loeb seda, sest kangelane ise on alles eelmises paigas */
M.tee = (id, o) => { const enne = M.teeb; M.teeb = id; try { return teeAla(id, o); } finally { M.teeb = enne; } };
const teeAla = (id, o) => {
  o = Object.assign({}, o || {}); if (!M.alad[id] || !M.EHITA[id]) throw new Error('ala ei ole: ' + id); if (o.seeme === undefined || o.seeme === null) o.seeme = M.seeme(o.K, id, o.kord); if (o.raskus === undefined) o.raskus = M.raskus(o.K, id); if (o.kord === undefined && o.K && o.K.edu && o.K.edu.kord) o.kord = o.K.edu.kord[id] || 0;
  let parim = null, viga = null; for (let k = 0; k < 5; k++) {
    const rnd = R.juhus(R.rasi((M.alad[id].alus || id) + '/' + o.seeme + '/' + k)); let ala; try { ala = M.EHITA[id](rnd, Object.assign({}, o, { katse: k })); if (!ala) continue; } catch (e) { viga = e; if (M.range) throw e; continue; }
    if (!ala.vead) return ala; if (!parim || ala.vead.length < parim.vead.length) parim = ala;
  }
  if (!parim) throw viga || new Error('ala ei õnnestunud: ' + id); return parim;
};
/* Asustuse juhuslikkus: maastik tuleb seemnest, koletised ja kirstud vahetuvad külastusega */
A.asusta = function () { const k = this.o.kord; if (k) this.rnd = R.juhus(R.rasi(this.id + '/' + this.o.seeme + '/asustus/' + k)); };

/* ---------- Kunstipakid ---------- */
/* Milliseid pakke ala vajab: asjad, koletised, tegelased (pinnad ja seinad laeb mootor ise). ala = valmis ala, siis täpne; muidu ülempiir. */
M.PAKID = { kyla: ['yhis', 'kyla', 'palkmaja', 'kodu', 'rand', 'talud'], rand: ['yhis', 'rand', 'talud', 'kyla'], talud: ['yhis', 'talud', 'kyla'], katkumagi: ['yhis', 'katku', 'talud', 'kirik'], krypt: ['yhis', 'kirik'], krypt2: ['yhis', 'kirik', 'katku'], raba: ['yhis', 'raba', 'rand', 'ussi'], uppunud: ['yhis', 'raba', 'kyla', 'rand'], ussipesa: ['yhis', 'ussi', 'raba'], mets: ['yhis', 'mets', 'talud', 'kyla'], hiis: ['yhis', 'mets', 'katku'], juured: ['yhis', 'juured', 'ussi'], park: ['yhis', 'park', 'mets'], mois: ['yhis', 'mois'], rauakoda: ['yhis', 'rauakoda', 'mois', 'kaevandus'], kaevandus: ['yhis', 'kaevandus', 'rauakoda'], sulg: ['yhis', 'sulg', 'kaevandus'], haud: ['yhis', 'haud', 'sulg', 'kaevandus'], kaev: ['yhis', 'kirik', 'ussi', 'kaevandus', 'sulg'], laev: ['yhis', 'rand'], kelder: ['yhis', 'kyla'], roosaar: ['yhis', 'raba', 'rand', 'katku'], veski: ['yhis', 'rauakoda', 'kyla'], hundikoobas: ['yhis', 'ussi', 'mets'], kabel: ['yhis', 'kirik'], viinakook: ['yhis', 'rauakoda', 'kyla'], saht: ['yhis', 'kaevandus'] };
/* Tegelase kunstipakk: n_<id>, kui loos (tegelased[id].kunst) või ala kirjes ei ole teist. n = tegelase id või ala.npc kirje */
M.npcPakk = n => { const id = n && typeof n === 'object' ? n.id : n; return (n && n.kunst) || ((((R.lugu && R.lugu.tegelased) || {})[id] || {}).kunst) || 'n_' + id; };
const PAAS = ['paas', 'valgerohi', 'klibu', 'savi'];      // pinnad, mis on pakis pinnad3
M.pakid = (id, ala) => {
  const v = []; const pane = p => { if (p && !v.includes(p)) v.push(p); }; pane('yhis'); for (const p of ['pinnad1', 'pinnad2', 'seinad1', 'seinad2'].concat(M.saar(id) === 2 || (ala && (ala.pinnad.some(p => PAAS.includes(p)) || ala.seinad.includes('paesein'))) ? ['pinnad3', 'seinad3'] : []).concat(M.TUHK4 && M.TUHK4.includes(id) ? ['pinnad4', 'seinad4'] : []).concat(((ala && ala.pinnad) || []).includes('jaa') ? ['pinnad5'] : [])) pane(p);      // teise saare maa ja sein ainult seal, kus neid vaja on
  if (ala) { for (const L of [ala.asjad, ala.obj]) for (const a of L) pane((R.ASJAD[a.p] || {}).pakk); } else for (const p of M.PAKID[id] || []) pane(p);
  const boss = (M.alad[id] || {}).boss, liigid = new Set(ala ? ala.olendid.map(e => e.t) : []); if (!ala || boss) { for (const q of M.LIIGID[id] || []) liigid.add(q[1]); if (boss) liigid.add(boss); } if (ala) for (const q of ala.obj) for (const t of (q.andmed && q.andmed.valja) || []) liigid.add(t);
  for (const t of liigid) { const k = M.koletis(t); pane(k.kunst || t); for (const l of k.lisakunst || []) pane(l); } if (ala) for (const n of ala.npc) { pane(M.npcPakk(n)); if (n.kunst2) pane(n.kunst2); } return v;
};

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
