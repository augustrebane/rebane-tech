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
const K = [], NX = 13, NY = Math.ceil(100 / NX), TYHI = (NX * NY - 100) / 2 | 0, TAUST = {}, KAUP = {};
/** Liikumatu taust eraldi lõuendil: uue joonistame siis, kui lõuend või vaba ruum on muutunud. Kuni paneeli lohistatakse, venitame vana pilti. */
function taustaks(f) {
  const s = c.canvas.width / W, r = vaba(), v = [c.canvas.width, c.canvas.height, r.x, r.y, r.w, r.h].map(Math.round).join(), t = performance.now(); if (TAUST.v !== v) {
    if (TAUST.siht !== v) { TAUST.siht = v; TAUST.t = t; clearTimeout(TAUST.aeg); TAUST.aeg = setTimeout(() => L?.uuesti(), 150); } if (MOB() && TAUST.C?.width === c.canvas.width && TAUST.C.height === c.canvas.height && t - TAUST.t < 140) { const k = r.h / TAUST.h; c.drawImage(TAUST.C, 0, r.y * (1 - k), W, H * k); return; }
    const C = TAUST.C ||= document.createElement('canvas'), lava0 = c; C.width = c.canvas.width; C.height = c.canvas.height; c = C.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); f(r); c = lava0; TAUST.v = v; TAUST.h = r.h;
  }
  c.drawImage(TAUST.C, 0, 0, W, H);
}
/** Riiuli mõõdud: kapi sisemus, riiulivahe ja ühe asja pool laiust. */
function riiul() { const m = MOB(), r = vaba(), e = m ? 7 : 20, yla = m ? 7 : piir(44, 74, r.h * .066), x = r.x + (m ? e - 6 : 0), w = r.w - (m ? 2 * e - 12 : 0), y = r.y + yla, h = r.h - yla - (m ? 4 : 10), hh = h / NY, l = w / NX; return { m, x, y, w, h, hh, l, e, laud: hh * .09, s: Math.min(l * .47, hh * .425) }; }
const varv2 = (x0, y0, x1, y1, ...V) => { const G = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
/** Hubane pood õhtul: sein, laelambid, puidust riiul valgusega iga laua all ja põrand. */
function pood() {
  const { m, x, y, w, h, hh, l, e, laud } = riiul(), p = y + h + (m ? 8 : 16), R = (a, b, q, d, v) => { c.fillStyle = v; c.fillRect(a, b, q, d); };
  R(0, 0, W, H, varv2(0, 0, 0, H, '#1d1740', '#3a2857', '#503463')); for (let a = x % 46 - 46; a < W; a += 46) { R(a, 0, 1.5, H, 'rgba(12,8,36,.28)'); R(a + 1.5, 0, 1, H, 'rgba(255,220,200,.035)'); }
  hele(x + w / 2, y - h * .02, w * .62, '#ffb978', .34);
  R(0, p, W, H - p, varv2(0, p, 0, p + 60, '#3b2436', '#1f1533')); R(0, p, W, 1.5, 'rgba(255,190,140,.22)');
  // kapi raam ja tagasein
  c.fillStyle = 'rgba(8,5,26,.5)'; c.filter = `blur(${m ? 6 : 16}px)`; c.fillRect(x - e + 4, y, w + 2 * e - 2, h + (m ? 8 : 20)); c.filter = 'none';
  kast(x - e, y - e * .5, w + 2 * e, h + e * .5 + (m ? 6 : 14), m ? 4 : 8, varv2(x - e, 0, x + w + e, 0, '#6e4234', '#9a6248', '#a86e50', '#9a6248', '#6a3f33')); R(x, y, w, h, '#2c1a3d');
  for (let i = 0; i < NY; i++) {
    const a = y + i * hh; R(x, a, w, hh, varv2(0, a, 0, a + hh, 'rgba(255,186,118,.5)', 'rgba(232,140,104,.2)', 'rgba(120,70,110,.1)', 'rgba(20,10,40,.12)'));
    for (let j = 1; j < NX; j++) R(x + j * l, a, 1, hh, 'rgba(20,10,36,.13)');
  }
  R(x, y, w * .02, h, varv2(x, 0, x + w * .02, 0, 'rgba(12,6,30,.55)', 'rgba(12,6,30,0)')); R(x + w * .98, y, w * .02, h, varv2(x + w * .98, 0, x + w, 0, 'rgba(12,6,30,0)', 'rgba(12,6,30,.55)'));
  for (let i = 1; i <= NY; i++) { const a = y + i * hh - laud; R(x, a - laud * .35, w, laud * .4, varv2(0, a - laud * .35, 0, a, 'rgba(18,8,32,0)', 'rgba(18,8,32,.35)')); R(x, a, w, laud, varv2(0, a, 0, a + laud, '#c98d66', '#9a6248', '#774736')); R(x, a, w, Math.max(1, laud * .14), '#eab98c'); if (i < NY) R(x, a + laud, w, hh * .1, varv2(0, a + laud, 0, a + laud + hh * .1, 'rgba(18,8,32,.5)', 'rgba(18,8,32,0)')); }
  // viimasel laual on üheksa kohta, kummalgi pool on suletud kapiuks
  for (const a of [x, x + w - TYHI * l]) { const b = y + (NY - 1) * hh, q = TYHI * l, u = b + hh - laud; R(a, b, q, hh - laud, varv2(0, b, 0, u, '#8a5542', '#6b4034')); for (let j = 0; j < TYHI; j++) { const d = Math.max(2, l * .07); c.strokeStyle = 'rgba(40,18,24,.6)'; c.lineWidth = m ? 1 : 2; c.beginPath(); c.roundRect(a + j * l + d, b + d, l - 2 * d, hh - laud - 2 * d, 3); c.stroke(); c.strokeStyle = 'rgba(255,205,160,.2)'; c.beginPath(); c.roundRect(a + j * l + 2.4 * d, b + 2.4 * d, l - 4.8 * d, hh - laud - 4.8 * d, 2); c.stroke(); ovaal(a + (j ? l + 2 * d : l - 2 * d), b + hh * .46, Math.max(1, l * .035), Math.max(1, l * .035), '#f0c489'); } }
  // karniis ja laelambid
  kast(x - e * 1.35, y - e * 1.1, w + e * 2.7, e * .8, m ? 2 : 5, varv2(0, y - e * 1.1, 0, y - e * .3, '#d79a70', '#8d5643')); R(x - e, y - e * .3, w + 2 * e, e * .3, 'rgba(24,10,30,.45)');
  if (m) return; const n = Math.max(3, Math.round(w / 300)), g = y - e * 1.1; for (let i = 0; i < n; i++) {
    const a = x + w * (i + .5) / n, b = g * .72, q = g * .36; R(a - 1, 0, 2, b - q * .8, '#1a1230'); hele(a, b + 4, w / n * .55, '#ffcf95', .5); c.fillStyle = varv2(a - q, 0, a + q, 0, '#a9461a', '#f08a4a', '#b64c1c'); c.beginPath(); c.moveTo(a - q * .26, b - q * .9); c.lineTo(a + q * .26, b - q * .9); c.quadraticCurveTo(a + q * .5, b - q * .4, a + q * 1.1, b); c.lineTo(a - q * 1.1, b); c.quadraticCurveTo(a - q * .5, b - q * .4, a - q * .26, b - q * .9); c.fill(); ovaal(a, b, q * .62, q * .26, '#fff2d2');
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = varv2(0, b, 0, b + h * .55, 'rgba(255,196,128,.1)', 'rgba(255,196,128,0)'); c.beginPath(); c.moveTo(a - q, b); c.lineTo(a + q, b); c.lineTo(a + w / n * .62, b + h * .55); c.lineTo(a - w / n * .62, b + h * .55); c.fill(); c.restore();
  }
}
/** Üks asi valmis pildina (suurus kuue punkti täpsusega, et paneeli lohistades ei peaks kõike uuesti joonistama): kas päris (valgus ülalt, vari taga ja all) või ainult aimatav kuju tühjal kohal. */
function kaup(f, s, on) {
  s = Math.ceil(s / 6) * 6; const D = c.canvas.width / W, v = `${f.name}${s}|${D}${on}`; if (KAUP[v]) return KAUP[v]; const lava0 = c, k = (g, t) => { const C = document.createElement('canvas'); C.width = C.height = Math.ceil(s * 2.5 * D); c = C.getContext('2d'); c.scale(s * D, s * D); c.translate(1.25, 1.25); g(); if (t) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = t(); c.fillRect(-1.3, -1.3, 2.6, 2.6); } return C; };
  const P = C => c.drawImage(C, -1.25, -1.25, 2.5, 2.5), vari = k(f, () => on ? 'rgb(16,7,30)' : 'rgb(255,206,164)'), ese = on && k(f, () => varv2(-.7, -1, .5, 1, 'rgba(255,244,220,.34)', 'rgba(255,244,220,0)', 'rgba(40,14,50,.3)'));
  KAUP[v] = k(() => { if (on) { ovaal(.06, 1, .92, .09, 'rgba(16,7,30,.45)'); c.globalAlpha = .26; c.translate(.1, .02); P(vari); c.translate(-.1, -.02); c.globalAlpha = 1; P(ese); } else { c.globalAlpha = .13; P(vari); } }); c = lava0; return KAUP[v];
}
function joonista() {
  taustaks(pood); const { x, y, hh, l, laud, s } = riiul(), E = RYHM[ryhm][1], n = T ? saab() : 0; let liigub = false;
  for (let i = 0; i < 100; i++) {
    const a = i % NX, b = i / NX | 0, cx = x + l * (a + .5 + (b === NY - 1 ? TYHI : 0)), cy = y + hh * (b + 1) - laud - s * .99, on = +(SADA[i] < n), k = lahene(K, i, on, .14), f = E[(i * 7 + b * 3) % E.length]; if (Math.abs(k - on) > .01) liigub = true; else K[i] = on;
    if (k < .98) { c.globalAlpha = 1 - k; c.drawImage(kaup(f, s, 0), cx - s * 1.25, cy - s * 1.25, s * 2.5, s * 2.5); } if (k > .02) { const z = s * (.75 + .25 * k); c.globalAlpha = Math.min(1, k * 1.2); c.drawImage(kaup(f, s, 1), cx - z * 1.25, cy + s - z * 2.25 - (1 - k) * hh * .22, z * 2.5, z * 2.5); } c.globalAlpha = 1;
  }
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('tarbijahind'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); ryhm = a.read[0][0]; KUU = a.kuu; A0 = a.algus; A1 = A0 + T.Kokku.length - 1; aasta = Math.max(A0, 2000);
  L = lava(joonista, { elav: false }); riba = ajariba({ min: A0, max: A1 - 1, v: aasta, nimi: 'Year to compare with', tekst: v => `${v}`, margid: [A0, 2008, 2016, A1 - 1].map(v => [v, `${v}`]), mangi: 3, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { ryhm = b.dataset.g; naita(); } };
})();
