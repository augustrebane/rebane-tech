// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tarbijahinnad: mitu asja saab nüüd sama raha eest, millega varem sai sada. Fail tarbijahind.json (tooriistad/avaandmed/raha.py)
let T, A0, A1, KUU, ryhm, aasta, riba, L;
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// [nimi, esemed riiulil]
const RYHM = { Kokku: ['Everything', [piim, maja, kanister, sark, oun, pirn, raamat, leib, telefon, pudel]], 'Toit ja mittealkohoolsed joogid': ['Food', [piim, leib, oun, juust, purk]], 'Alkohoolsed joogid ja tubakas': ['Alcohol and tobacco', [pudel]], 'Riietus ja jalatsid': ['Clothes and shoes', [sark, king]], Eluase: ['Home and heating', [maja, pirn]], Majapidamine: ['Household goods', [tool, pott]], Tervishoid: ['Health', [ravim]], Transport: ['Transport', [kanister, ratas, pilet]], 'Info ja side': ['Phone and computer', [telefon]], 'Vaba aeg': ['Leisure', [pall, raamat, pilet]], 'Toitlustus ja majutus': ['Eating out', [tass, kahvel]] };
const kasv = g => T[g].at(-1) / T[g][aasta - A0], saab = () => Math.round(100 / kasv(ryhm)), eur = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const kord = k => Number(k).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), muutus = k => k >= 1.95 ? `${kord(k)} times as high as` : k >= 1.005 ? `${nf((k - 1) * 100)}% higher than` : k > .995 ? 'the same as' : `${nf((1 - k) * 100)}% lower than`;
function naita() {
  const k = kasv(ryhm), n = saab(), nimi = RYHM[ryhm][0]; $('pealkiri').textContent = ryhm ? `${nimi}: prices are ${muutus(k)} in ${aasta}` : `Prices are ${muutus(k)} in ${aasta}`; $('alapealkiri').textContent = `Money that bought 100 things then now buys ${n}. What cost 10 euros now costs ${eur(10 * k)} euros.`;
  sisuks(`<h2>How have prices changed? <small>How many times the ${aasta} price</small></h2><p class="mut">Choose a row and look at the shelf.</p>${tulbaread(Object.keys(RYHM).filter(g => T[g]).map(g => [kasv(g), RYHM[g][0], kord(kasv(g)), g]).sort((a, b) => (b[3] === 'Kokku') - (a[3] === 'Kokku') || b[0] - a[0]), 'g', ryhm)}<p class="mut">1.0 means that prices are the same as then. A smaller number means that they have fallen.${n > 100 ? ' The shelf only holds a hundred things, the rest are not shown.' : ''}</p><p class="mut">${nimi}: we compare prices from ${KUUD[KUU - 1]} ${aasta} to ${KUUD[KUU - 1]} ${A1}.</p>`);
  L?.nimi(`A shelf with a hundred places. ${nimi}: money that bought a hundred things in ${aasta} now buys ${n}.`); L?.uuesti();
}
const K = [], NX = 13, NY = Math.ceil(100 / NX);
function joonista() {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#2a2356'); G.addColorStop(1, '#4a3365'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, r.y + r.h * .3, r.w * .7, '#ffcf9e', .16);
  const hh = r.h / NY, w = r.w / NX, s = Math.min(w * .4, hh * .36), E = RYHM[ryhm][1], n = T ? saab() : 0, ux = m ? 6 : 14, uy = m ? 4 : 10; let liigub = false; kast(r.x - ux, r.y - uy, r.w + 2 * ux, r.h + 2 * uy, m ? 10 : 18, 'rgba(20,16,52,.55)');
  for (let y = 0; y < NY; y++) { const yy = r.y + hh * (y + 1) - hh * .1; kast(r.x - ux, yy, r.w + 2 * ux, hh * .085, 2, '#8a5f58'); kast(r.x - ux, yy + hh * .085, r.w + 2 * ux, hh * .05, 0, 'rgba(0,0,0,.28)'); }
  for (let i = 0; i < 100; i++) {
    const x = i % NX, y = i / NX | 0, cx = r.x + w * (x + .5) + (y === NY - 1 ? (NX - (100 - NX * (NY - 1))) * w / 2 : 0), cy = r.y + hh * (y + 1) - hh * .1 - s, on = +(SADA[i] < n), k = lahene(K, i, on, .14); if (Math.abs(k - on) > .01) liigub = true; else K[i] = on;
    c.save(); c.translate(cx, cy); c.scale(s, s); if (k < .98) { c.globalAlpha = (1 - k) * .9; c.strokeStyle = 'rgba(230,220,255,.26)'; c.lineWidth = (m ? 1 : 1.5) / s; c.setLineDash([.18, .16]); c.beginPath(); c.roundRect(-.66, -.7, 1.32, 1.7, .2); c.stroke(); c.setLineDash([]); }
    if (k > .02) { c.globalAlpha = Math.min(1, k * 1.2); const z = .7 + .3 * k; c.translate(0, 1 - z); c.scale(z, z); E[(i * 7 + y * 3) % E.length](); } c.restore();
  }
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('tarbijahind'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); ryhm = a.read[0][0]; KUU = a.kuu; A0 = a.algus; A1 = A0 + T.Kokku.length - 1; aasta = Math.max(A0, 2000);
  L = lava(joonista, { elav: false }); riba = ajariba({ min: A0, max: A1 - 1, v: aasta, nimi: 'Year to compare with', tekst: v => `${v}`, margid: [A0, 2008, 2016, A1 - 1].map(v => [v, `${v}`]), mangi: 3, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { ryhm = b.dataset.g; naita(); } };
})();
