// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Seaduseelnõude teekond algatajast tulemuseni: neli juga paekaldalt alla, iga tilk on üks eelnõu. Fail algatajad.json (tooriistad/avaandmed/parlament.py): [koosseis, algus, [[seaduseks, tagasi lükatud, tagasi võetud või tagastatud, langes välja, liideti teise eelnõuga, pooleli] iga algataja kohta], muid algatajaid]
let R, i, kes = '', L, riba, moodu, MX;
const ROOMA = { 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII', 13: 'XIII', 14: 'XIV', 15: 'XV', 16: 'XVI', 17: 'XVII' }, KES = ['Government', 'Committees', 'Parliamentary groups', 'MPs'], KELLE = ['the government', 'committees', 'parliamentary groups', 'MPs'];
const SAI = ['Became law', 'Rejected', 'Withdrawn', 'Lapsed', 'Merged', 'In progress'], PIKK = ['Became law', 'Rejected', 'Withdrawn or returned', 'Lapsed or removed', 'Merged with another bill', 'In progress'], VARV = ['#ffc266', '#7f92e6', '#b493e0', '#5fb7c0', '#e58fb0', '#c9d1ec'], summa = V => V.reduce((a, b) => a + b, 0), kokku = (q, k) => k === '' ? SAI.map((_, j) => summa(q[2].map(V => V[j]))) : q[2][k], nuud = () => i === R.length - 1;
/** Sajast eelnõust sai seaduseks; pooleli olevaid ei arvesta. */
const sajast = V => { const n = summa(V) - V[5]; return n ? Math.round(V[0] / n * 100) : 0; }, y = q => q[1].slice(0, 4);
/** Pealkiri ja alapealkiri koosseisu `v` kohta. */
function tekstid(v) {
  const q = R[v], V = kokku(q, kes), n = summa(V), nuud = () => v === R.length - 1; return [`${nf(V[0])} of ${nf(n)} bills ${kes === '' ? `in the ${ROOMA[q[0]]}\u00a0Riigikogu` : `from ${KELLE[kes]}`} ${nuud() ? 'have become law' : 'became law'}`, `${ROOMA[q[0]]} Riigikogu, ${nuud() ? `since ${y(q)}` : `${y(q)}–${y(R[v + 1])}`}.${kes === '' ? ` The government initiated ${nf(q[2][0][0])} of them.` : ''} Each drop is one bill.`];
}
function naita() {
  const q = R[i], V = kokku(q, kes); [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(i);
  sisuks(`${valik('v', [['', 'All'], ...KES.map((t, k) => [k, t])], kes, 'Who introduced it')}<h2>Whose bills become law? <small>Became law, out of 100 bills${nuud() ? ', not counting those in progress' : ''}</small></h2>${tulbaread(q[2].map((V, k) => [sajast(V), KES[k], `${sajast(V)}`, k]), 'k', kes === '' ? -1 : +kes)}
    <h2>What happened to the bills? <small>${kes === '' ? 'All sponsors' : KES[kes]}, number of bills</small></h2>${faktid(PIKK.map((t, j) => [`<em style="--c:${VARV[j]}"></em>${t}`, nf(V[j]), V[j]]).filter(r => r[2]))}<p class="mut">The data do not say why some bills become law less often than others. To pass, a bill usually needs more MPs voting for than against.${q[3] ? ` The picture leaves out ${q[3]} ${q[3] === 1 ? 'bill' : 'bills'} introduced by the President or without a recorded initiator.` : ''}${nuud() ? ' The current Riigikogu cannot be compared directly with earlier ones, because pending bills lapse when its term ends.' : V[2] || kes !== '' ? '' : ' The data for this Riigikogu do not list withdrawn bills separately.'}</p>`);
  L?.nimi(`Four streams run down a limestone cliff; each drop is one bill. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
const nait = {}, TILK = Array.from({ length: 1400 }, (_, k) => [(k * .61803) % 1, (k * .754877) % 1, .7 + (k * 7 % 10) / 16]), pehme = u => u * u * (3 - 2 * u);
/** Joad: iga algataja ja tulemuse vahel lint, mille laius on eelnõude arv. Mõõt on kõigil koosseisudel sama. */
function joad(q, m) {
  const r = vaba(), V = q[2].map((A, k) => A.map((v, j) => { const x = lahene(nait, `${k}.${j}`, v, .14); if (Math.abs(x - v) > .3) L.uuesti(); return x; })), vahe = m ? 12 : 34, w = r.w - (m ? 8 : 60), s = (w - vahe * 4) / MX, x0 = r.x + r.w / 2, ya = r.y + (m ? 44 : 84), yb = r.y + r.h - (m ? 50 : 92), P = [];
  // Üleval jagub laius nii, et igal algatajal on oma koht; all on iga tulemus oma tiigis
  const A = V.map(summa), osad = A.map(a => Math.max(a * s, m ? 4 : 8)), koht = (O, v) => { const k = summa(O) + v * (O.length - 1); let x = x0 - k / 2; return O.map(o => { const a = x; x += o + v; return a; }); }, laiUl = (w - summa(osad)) / 3.6, U = koht(osad, Math.min(laiUl, m ? 48 : 130)), B = SAI.map((_, j) => summa(V.map(a => a[j]))), all = B.map(b => b * s), sees = B.map((b, j) => b > .5 ? j : -1).filter(j => j >= 0), D = koht(sees.map(j => all[j]), Math.min((w - summa(all)) / (sees.length - .4), m ? 40 : 110)), ua = [...U], da = {}; sees.forEach((j, n) => { da[j] = D[n]; });
  const alg = { ...da }; for (let k = 0; k < 4; k++) for (const j of sees) { const l = V[k][j] * s; if (l < .15) continue; P.push({ k, j, a: ua[k], b: da[j], l, n: Math.round(V[k][j]) }); ua[k] += l; da[j] += l; }
  return { P, U, osad, A, B, all, sees, alg, ya, yb, s };
}
const lint = (p, ya, yb) => { const h = (yb - ya) * .5; c.beginPath(); c.moveTo(p.a, ya); c.bezierCurveTo(p.a, ya + h, p.b, yb - h, p.b, yb); c.lineTo(p.b + p.l, yb); c.bezierCurveTo(p.b + p.l, yb - h, p.a + p.l, ya + h, p.a + p.l, ya); c.closePath(); };
let KALLAS;
function kallas(m, ya, yb) {      // paekalda kihid
  const voti = [W, H, ya | 0, yb | 0].join(); if (KALLAS?.voti !== voti) { const f = juhus(33), K = []; for (let v = ya - (m ? 6 : 12); v < yb + 4;) { const h = (m ? 8 : 15) + f() * (m ? 9 : 17); K.push([v, h, f(), f()]); v += h; } KALLAS = { voti, K }; }
  for (const [v, h, a, b] of KALLAS.K) { c.fillStyle = segu('#332c5e', '#5a4a72', a); c.fillRect(0, v, W, h); c.fillStyle = 'rgba(255,240,220,.07)'; c.fillRect(0, v, W, 1.2); c.fillStyle = 'rgba(8,10,34,.35)'; c.fillRect(0, v + h - 1.4, W, 1.4); for (let x = b * 90 - 40; x < W; x += 60 + a * 90) c.fillRect(x, v, 1.3, h); }
};
function joonista(t) {
  const m = MOB(); taevas(t, ['#0a0e2b', '#1b1f50', '#3a3270']); if (!R) return; const { P, U, osad, B, all, sees, alg, ya, yb } = joad(R[i], m), k = m ? 12 : 17, on = p => kes === '' || p.k === +kes, vesi = yb; kallas(m, ya, yb);
  c.fillStyle = '#141a45'; c.fillRect(0, yb, W, H - yb); taida('#4a6b52', () => { c.moveTo(0, ya - (m ? 4 : 8)); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, ya - (m ? 5 : 10) - Math.abs(Math.sin(x * .31)) * (m ? 2 : 4)); c.lineTo(W, ya + 2); c.lineTo(0, ya + 2); });
  for (const j of sees) hele(alg[j] + all[j] / 2, yb + 4, Math.max(all[j] * .7, m ? 24 : 50), VARV[j], .28);
  for (const p of P) { const g = c.createLinearGradient(0, ya, 0, yb); g.addColorStop(0, '#dfe9ff'); g.addColorStop(.35, VARV[p.j]); g.addColorStop(1, VARV[p.j]); lint(p, ya - 2, yb); c.globalAlpha = on(p) ? .5 : .12; c.fillStyle = g; c.fill(); } c.globalAlpha = 1;
  let u = 0; const sr = m ? 1.25 : 2.1; for (const p of P) { const h = (yb - ya) * .5, a = on(p) ? .95 : .16; c.fillStyle = segu(VARV[p.j], '#ffffff', .55); c.globalAlpha = a; c.beginPath(); for (let n = 0; n < p.n; n++, u++) { const T = TILK[u % 1400], f = (T[1] + t / 5200 * T[2]) % 1, e = f, g = 1 - e, x = g * g * g * p.a + 3 * g * g * e * p.a + 3 * g * e * e * p.b + e * e * e * p.b + (n + .5) / p.n * p.l, yy = g * g * g * ya + 3 * g * g * e * (ya + h) + 3 * g * e * e * (yb - h) + e * e * e * yb; c.moveTo(x + sr, yy); c.arc(x, yy, sr, 0, 7); } c.fill(); } c.globalAlpha = 1;
  // Tiigid
  for (const j of sees) { const l = Math.max(all[j], 3) + (m ? 8 : 18), x = alg[j] + all[j] / 2; c.fillStyle = VARV[j]; c.beginPath(); c.ellipse(x, yb + 1, l / 2, m ? 4 : 8, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(x, yb, l * .36, m ? 1.4 : 3, 0, 0, 7); c.fill(); }
  const lk = kes === '' ? null : +kes, rida = (O, w) => { for (let n = 0; n < 40; n++) for (let j = 1; j < O.length; j++) { const d = O[j - 1].x + (O[j - 1].w + O[j].w) / 2 + w - O[j].x; if (d > 0) { O[j - 1].x -= d / 2; O[j].x += d / 2; } } const r = vaba(); for (let j = 0; j < O.length; j++) O[j].x = Math.max(O[j].x, j ? O[j - 1].x + (O[j - 1].w + O[j].w) / 2 + w : r.x + O[j].w / 2 - 4); for (let j = O.length - 1; j >= 0; j--) O[j].x = Math.min(O[j].x, j < O.length - 1 ? O[j + 1].x - (O[j + 1].w + O[j].w) / 2 - w : r.x + r.w - O[j].w / 2 + 4); return O; };
  const k2 = m ? 18 : 30, V = R[i][2]; for (const o of rida(KES.map((s, j) => ({ s, n: nf(summa(V[j])), x: U[j] + osad[j] / 2, w: laius(s, k, 700), j })), m ? 8 : 16)) { const a = lk === null || lk === o.j; silt(o.n, o.x, ya - (m ? 26 : 48), { k: k2, p: 800, v: a ? '#fff' : '#9aa5d6' }); silt(o.s, o.x, ya - (m ? 11 : 24), { k, p: 700, v: a ? '#dfe9ff' : '#9aa5d6' }); }
  const N = kokku(R[i], kes); for (const o of rida(sees.map(j => ({ s: SAI[j].split(' '), n: nf(N[j]), x: alg[j] + all[j] / 2, w: m ? Math.max(...SAI[j].split(' ').map(s => laius(s, k, 700))) : laius(SAI[j], 16, 600), j })), m ? 7 : 28)) { silt(o.n, o.x, yb + (m ? 21 : 38), { k: k2, p: 800, v: segu(VARV[o.j], '#ffffff', .3) }); if (m) o.s.forEach((s, n) => silt(s, o.x, yb + 34 + n * 13, { k, p: 600, v: '#dfe6f5' })); else silt(o.s.join(' '), o.x, yb + 60, { k: 16, p: 600, v: '#dfe6f5' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading bills …</p>'; let a; try { a = await andmed('algatajad'); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.length - 1; MX = Math.max(...R.map(q => summa(q[2].map(summa)))); L = lava(joonista, { klops: (x, yy) => { const { U, osad } = joad(R[i], MOB()), O = U.map((u, k) => [Math.max(0, u - x, x - u - osad[k]), k]).sort((a, b) => a[0] - b[0])[0]; const r = vaba(); if (yy < r.y + r.h * .55 && O[0] < 30) { kes = +kes === O[1] && kes !== '' ? '' : O[1]; moodu(); naita(); } } });
  riba = ajariba({ min: 0, max: i, v: i, nimi: 'Riigikogu', tekst: v => `${y(R[v])}, ${ROOMA[R[v][0]]}\u00a0Riigikogu`, margid: R.map((q, j) => [j, y(q)]), mangi: 1, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; const v = b.dataset.v ?? b.dataset.k; kes = v === '' ? '' : b.dataset.k !== undefined && +v === kes ? '' : +v; moodu(); naita(); }; naita(); moodu = pysikorgus(() => R.map((_, v) => tekstid(v)));
})();
