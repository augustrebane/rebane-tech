/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm-seaded.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: seadeldised, mida kasutab mitu ala. Seadeldis = funktsioon (E, x, y, m, o): paigutab asjad ankru (x, y) ümber.
   Kohalikud teljed on Raam'i omad: vaataja on suunas (+u, −v), ekraanil üles läheb (−u, +v), paremale (+u, +v).
   Suured majad seisavad alati taga, tähtsad asjad nende ees; tee läheb eest mööda. */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
const S = M.S = M.S || {};

/* Väikesed rühmad, mis teevad maastiku ebaühtlaseks: kolm-neli asja koos, siis tükk tühja maad */
S.salk = (E, liik, x, y) => {
  const r = E.rnd, T = E.raam(Math.floor(x), Math.floor(y));
  switch (liik) {
    case 'rahn': T.asi('rahn', .5, .5, { m: r.v(.85, 1.1) }); T.asi('kivi', 2.2, -.6); T.asi('kivi', -1.4, -1.3, { m: .8 }); T.hajuta('rohi', .4, -1.4, 1.8, 3); break;
    case 'kivid': T.asi('kivi', .5, .5, { m: 1.2 }); T.asi('kivi', 1.6, .3); T.asi('kivi', .4, -.8, { m: .75 }); T.hajuta('rohi', .6, 0, 1.5, 2); break;
    case 'poosad': T.asi('poosas', .5, .5, { m: 1.15 }); T.asi('poosas', 1.7, .8); T.asi('poosas', -.6, 1.4, { m: .9 }); T.hajuta('rohi', .5, -.6, 1.6, 3); break;
    case 'poosaskivi': T.asi('poosas', .5, .5, { m: 1.1 }); T.asi('kivi', -.8, .2); T.hajuta('rohi', 0, -.6, 1.4, 2); break;
    case 'kadakad': T.asi('kadakas', .5, .5); T.asi('kadakas', 1.8, 1.4, { m: .8 }); T.asi('kivi', 1.4, -.6, { m: .8 }); T.hajuta('rohi', .6, -.4, 1.5, 3); break;
    case 'kased': T.asi('kask', .5, .5); T.asi('kask', 2.1, 1.6, { m: .85 }); T.asi('kask', -.7, 1.9, { m: 1.05 }); T.laik(.6, .8, 3.2, 3, 'lehed', { hore: .5 }); T.asi('poosas', 1.6, -.6); break;
    case 'kuused': T.asi('kuusk', .5, .5); T.asi('kuusk', 2.4, 1.5, { m: .75 }); T.hajuta('seened', .6, -.8, 1.4, 1); break;
    case 'kannud': T.asi('kand', .5, .5); T.asi('kand', 2.3, 1.2, { m: .85 }); T.hajuta('sonajalg', .8, -.2, 1.8, 3); T.hajuta('seened', .4, -.6, .8, 1); break;
    case 'tyvi': T.asi('tyvi', .5, .5); T.hajuta('sonajalg', .5, -.7, 1.9, 3); T.hajuta('seened', 1.2, -.7, .7, 1); break;
    case 'praht': T.asi('ratas', .5, .5); T.asi('kast', 1.7, .4, { m: .9 }); T.hajuta('rohi', .6, -.3, 1.3, 2); break;
    case 'luud': T.asi('luud', .4, .4); T.asi('kolju', 1.2, -.2); T.hajuta('rohi', .5, .2, 1.4, 2); break;
    case 'rohi': T.hajuta('rohi', 0, 0, 2.2, 5); break;
    case 'heinad': T.asi('heinakuhi', 0, 0); T.hajuta('rohi', 0, -1.6, 1.8, 3); break;
    case 'matas': T.hajuta('matas', 0, 0, 2.1, 4); break;
    case 'rabamannid': T.asi('rabamand', .5, .5); T.asi('rabamand', 2.1, 1.3, { m: .8 }); T.hajuta('matas', .8, -.4, 1.8, 3); break;
    case 'kuivpuud': T.asi('kuivpuu', .5, .5); T.asi('kuivpuu', 2.2, 1.7, { m: .85 }); T.hajuta('matas', .6, -.6, 1.6, 2); break;
    case 'rannakivid': T.asi('rannakivi', .5, .5, { m: 1.1 }); T.asi('rannakivi', 2.1, .9, { m: .8 }); T.asi('kivi', .9, -.9, { m: .8 }); break;
    case 'leinakased': T.asi('leinakask', .5, .5); T.asi('leinakask', 2.3, 1.4, { m: .85 }); T.hajuta('rohi', .6, -.5, 1.6, 3); break;
    case 'mannid': T.asi('mand', .5, .5); T.asi('mand', 2.2, 1.5, { m: .9 }); T.asi('mand', -.9, 2.1, { m: 1.08 }); T.hajuta('sonajalg', .6, -.4, 1.8, 3); break;
    case 'lepad': T.asi('lepp', .5, .5); T.asi('lepp', 1.8, 1.7, { m: .85 }); T.asi('lepp', -.8, 1.3, { m: 1.1 }); break;
    case 'sonajalad': T.hajuta('sonajalg', 0, 0, 2.2, 6); break;
    case 'sipelgad': T.asi('sipelgapesa', 0, 0); T.hajuta('sonajalg', .3, -.9, 1.2, 2); break;
    case 'lindid': T.asi('lindipuu', .5, .5); T.asi('kivi', 1.5, .1, { m: .8 }); T.hajuta('rohi', .5, -.3, 1.2, 2); break;
  }
};
/* Hajutab rühmi lahtisele maale: L = [[kaal, liik], …]. Hoiab eemale teest, seadeldistest ja teistest rühmadest; servas tihedam kui keskel. */
S.hajuta = (E, L, arv, o) => {
  o = o || {}; const pandud = [], D = E.kaugus(i => !E.lahti[i], 12); for (let k = 0; k < arv * 14 && pandud.length < arv; k++) {
    const i = Math.floor(E.rnd() * E.n); if (!E.lahti[i] || E.hoitud[i] || E.omanik[i] || E.tee[i] || E.teeK[i] < (o.tee || 2.6)) continue; const x = i % E.w, y = (i - x) / E.w; if (D[i] > 3 && E.rnd() < (o.serv === undefined ? .55 : o.serv)) continue; if (E.myra(x, y, .06, 31) < .36) continue;
    if (pandud.some(q => Math.hypot(q[0] - x, q[1] - y) < (o.vahe || 4.5))) continue; S.salk(E, E.rnd.kaal(L), x, y); pandud.push([x, y]);
  }
};
/* Latern tee ääres: taga pool, et valgus langeks teele */
S.latern = (E, x, y, p) => { const a = E.proovi(p || 'latern', x - 1.1, y + 1.1, {}, 1.4, 10); return a; };
/* Laternad piki teed: iga vahe meetri järel, vaheldumisi */
S.laternad = (E, P, vahe, o) => { o = o || {}; for (let k = Math.round((o.algus || 8) * 2); k < P.length - 6; k += Math.round(vahe * 2 * E.rnd.v(.85, 1.2))) { const a = P[Math.max(0, k - 2)], b = P[Math.min(P.length - 1, k + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; if (nx - ny > 0) { nx = -nx; ny = -ny; } if (E.rnd() < (o.katki || 0)) continue; const d = (o.laius || 2.6) / 2 + 1; E.proovi(o.p || 'latern', P[k][0] + nx * d, P[k][1] + ny * d, {}, 1.2, 8); } };
/* Laager: lõke, istmed, kraam */
S.laager = (E, x, y, m, o) => { o = o || {}; const T = E.raam(x, y, m); T.laik(0, 0, 3.4, 3.4, 'muld', { hore: .4 }); T.asi('lokkease', .5, .5, { sirge: 1 }); T.asi(R.ASJAD.tyvi && o.tyvi ? 'tyvi' : 'kivi', -1.5, 2.5); T.asi('kivi', 2.4, 1.6); T.kraam(-2.6, .6, ['kotid', 'kast']); return T; };
/* Kirst pimeduses, mille juurde juhib nõrk valgus */
S.peidik = (E, x, y, m, o) => { o = o || {}; const T = E.raam(x, y, m); const k = T.kirst(-.5, .5, { suur: o.suur === undefined ? 1 : o.suur, vesi: o.vesi, otsi: 2 }); T.valgus(.6, .4, { r: o.r || 3.4, v: o.v || [1, .7, .36], h: .9, vir: .2 }); return k; };
/* Teekivi platsil; koht 'teekivi' on selle ees */
S.teekivi = (E, x, y, m) => { const T = E.raam(Math.floor(x), Math.floor(y), m); let o = null; for (const r of [3, 5.5, 9]) if (!o) o = T.kasutatav('teekivi', .5, .5, { id: 'teekivi', tegu: 'kasuta', silt: 'Waystone', olek: 'kustus', otsi: r }); const k = o || { x, y }; T.asi('kivi', 2.3, 1.5, { m: .8 }); T.asi('kivi', -1.4, 1.7, { m: .7 }); E.kohad.teekivi = { x: k.x + 1.3, y: k.y - 1.3, r: 2 }; return o; };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
