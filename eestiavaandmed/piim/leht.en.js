// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui palju piima annab üks lehm päevas: üks pudel on üks liiter. Fail piim.json (tooriistad/avaandmed/pold.py)
let T, MK, MKA, A0, A1, aasta, riba, L; const NAIT = {}, KILO = 1.03, paevas = kg => kg / 365 / KILO, liitrit = a => paevas(T[a][0]);
function naita() {
  const n = Math.round(liitrit(aasta)), n0 = Math.round(liitrit(A0)), AASTAD = Object.keys(T).map(Number), praegu = aasta === A1;
  $('pealkiri').textContent = `One cow ${praegu ? 'gives' : 'gave'} ${n} litres of milk a day`; $('alapealkiri').textContent = `Each bottle is one litre. This is the Estonian average for ${aasta}.${aasta === A0 ? '' : ` In ${A0} it was ${n0} litres.`}`;
  sisuks(`<h2>How much milk has one cow given over the years? <small>Per day, Estonian average</small></h2><div id="aastad"></div><h2>How many dairy cows are there in Estonia?</h2>${faktid([...new Set([A0, aasta])].map(a => [`End of ${a}`, T[a][1] ? nf(T[a][1] * 1000, 0) : 'no data']))}<h2>Where do cows give the most milk? <small>Litres per cow per day in ${MKA}</small></h2>${seisuread(MK.map(([k, v]) => [v, MAAKOND[k.replace(' maakond', '')] || k, nf(paevas(v), 0)]))}`);
  aastagraaf($('aastad'), { algus: A0, V: AASTAD.map(liitrit), nimi: 'Litres a day from one cow, by year', loe: v => nf(v, 0) + ' litres', esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A cow and milk bottles on a shelf, each bottle is one litre. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Pilt ---- */
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ovaal = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); }, kuju = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, triip = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
/** Lehm, jalad punktis (x, y); `u` on udara suurus, `saba` saba nihe. */
function lehm(x, y, s, u, saba) {
  const v = '#f7f2e7', l = '#2c2b4a', n = segu(v, '#5a4a70', .28); c.save(); c.translate(x, y); c.scale(s, s); ovaal(0, 1, 56, 6, 0, 'rgba(5,10,25,.35)');
  triip(n, 3.2, () => { c.moveTo(-46, -66); c.bezierCurveTo(-58, -60, -54, -40, -55 + saba, -30); }); ovaal(-55 + saba, -26, 3.6, 7, .1, l);
  for (const [a, b] of [[-30, 9], [28, 8]]) kast(a, -36, b, 37, 3, n); for (const [a, b] of [[-42, 9.5], [17, 8.5]]) { kast(a, -38, b, 39, 3, v); kast(a, -4, b, 5, 2, l); } for (const [a, b] of [[-30, 9], [28, 8]]) kast(a, -4, b, 5, 2, l);
  ovaal(-19, -32, 10 * u, 8.4 * u, 0, '#f5a9a5'); for (const a of [-24, -19, -14]) kast(-19 + (a + 19) * u - 1.3, -26 + 3 * (u - 1), 2.8, 5.5 * u, 1.4, '#e88f8d');
  const f = () => { c.moveTo(-47, -62); c.bezierCurveTo(-46, -76, -30, -74, -14, -72); c.bezierCurveTo(4, -70, 20, -76, 36, -74); c.lineTo(52, -86); c.lineTo(60, -66); c.bezierCurveTo(48, -58, 46, -42, 34, -36); c.bezierCurveTo(14, -28, -14, -30, -34, -34); c.bezierCurveTo(-46, -38, -48, -50, -47, -62); c.closePath(); }; kuju(v, f);
  c.save(); c.beginPath(); f(); c.clip(); ovaal(-28, -66, 15, 12, .3, l); ovaal(6, -50, 15, 12, -.4, l); ovaal(34, -72, 9, 12, .2, l); ovaal(-44, -42, 8, 9, 0, l); c.fillStyle = 'rgba(70,40,90,.13)'; c.fillRect(-60, -42, 120, 20); c.restore();
  kuju('#e9dcc0', () => { c.moveTo(52, -92); c.quadraticCurveTo(50, -101, 56, -103); c.quadraticCurveTo(55, -97, 58, -92); c.closePath(); }); ovaal(48, -88, 7, 3.6, -.5, l);
  kuju(v, () => { c.moveTo(50, -92); c.bezierCurveTo(58, -97, 66, -92, 69, -84); c.lineTo(76, -71); c.bezierCurveTo(76, -62, 64, -62, 60, -68); c.lineTo(50, -78); c.closePath(); }); kuju(l, () => { c.moveTo(50, -92); c.bezierCurveTo(56, -96, 62, -94, 64, -90); c.quadraticCurveTo(60, -80, 54, -80); c.closePath(); });
  ovaal(70, -68, 7.6, 6, .6, '#f5b7ac'); ketas(72, -69, 1.2, '#8b4a55'); ketas(63.5, -84, 1.9, '#1a1a35'); ketas(64.1, -84.6, .6, '#fff'); c.restore();
}
/** Pudel, põhi punktis (x, y); `u` on, kui täis see on (0–1). */
function pudel(x, y, w, h, u) {
  const f = () => { c.moveTo(x - w * .2, y - h); c.lineTo(x + w * .2, y - h); c.lineTo(x + w * .2, y - h * .8); c.bezierCurveTo(x + w * .22, y - h * .68, x + w * .5, y - h * .66, x + w * .5, y - h * .52); c.lineTo(x + w * .5, y - h * .05); c.quadraticCurveTo(x + w * .5, y, x + w * .42, y); c.lineTo(x - w * .42, y); c.quadraticCurveTo(x - w * .5, y, x - w * .5, y - h * .05); c.lineTo(x - w * .5, y - h * .52); c.bezierCurveTo(x - w * .5, y - h * .66, x - w * .22, y - h * .68, x - w * .2, y - h * .8); c.closePath(); };
  kuju('rgba(190,215,255,.16)', f); c.save(); c.beginPath(); f(); c.clip(); c.fillStyle = '#fdf9ef'; c.fillRect(x - w, y - h * .86 * u, w * 2, h); c.fillStyle = 'rgba(110,120,190,.22)'; c.fillRect(x + w * .24, y - h, w * .4, h); c.restore(); triip('rgba(230,240,255,.55)', 1.1, f); if (u >= 1) kast(x - w * .26, y - h * 1.05, w * .52, h * .1, 2, '#ff9a5c');
}
function joonista(t) {
  const m = MOB(), r = vaba(), s = t / 1000, x0 = m ? 0 : leht.getBoundingClientRect().right + 6, w = W - x0, G = c.createLinearGradient(0, 0, 0, r.y + r.h * .6), taha = r.y + r.h * (m ? .4 : .42), px = x0 + w * .8; for (const [u, v] of [[0, '#141a45'], [.55, '#4b3c78'], [1, '#e58a5e']]) G.addColorStop(u, v); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(px, taha - (m ? 6 : 16), m ? 90 : 210, '#ffd98a', .55); ketas(px, taha - (m ? 4 : 10), m ? 17 : 38, '#ffe9b0');
  for (const [a, v, k] of [[0, '#3b3a6a', 1], [1, '#2b4a5c', 1.7]]) kuju(v, () => { c.moveTo(0, H); for (let i = m ? 0 : -20; i <= 40; i++) c.lineTo(x0 + w * i / 40, taha + a * r.h * .035 - Math.sin(i * .16 * k + a * 2) * r.h * .045); c.lineTo(W, H); c.closePath(); });
  const maa = r.y + r.h * (m ? .53 : .55); kuju('#1f4a46', () => { c.moveTo(0, H); c.lineTo(0, maa - r.h * .07); c.quadraticCurveTo(x0 + w * .4, maa - r.h * .1, W, maa - r.h * .055); c.lineTo(W, H); c.closePath(); }); if (!T) return;
  const l = lahene(NAIT, 'l', liitrit(aasta), .14); lehm(x0 + w * (m ? .42 : .44), maa, Math.min(r.h * (m ? .47 : .5) / 108, w / 150), .78 + l / 60, Math.sin(s * 1.6) * 3);
  for (let i = 0; i < 46; i++) { const x = x0 + w * ((i * .618) % 1), y = maa - r.h * .03 + ((i * 13) % 10) / 10 * r.h * .06; triip('rgba(140,205,150,.35)', m ? 1.2 : 2, () => { c.moveTo(x - (m ? 2 : 5), y - (m ? 5 : 11)); c.lineTo(x, y); c.lineTo(x + (m ? 3 : 6), y - (m ? 6 : 13)); }); }
  // Riiul: kolm rida; kui lehm annab kunagi üle 33 liitri, tuleb igasse ritta rohkem pudeleid
  const RIDU = 3, REAS = Math.max(11, Math.ceil(liitrit(A1) / RIDU)), y1 = maa + r.h * (m ? .05 : .055), h = (r.y + r.h + (m ? 8 : 12) - y1) / RIDU, samm = (m ? W - 16 : Math.min(r.w, h * 7.6)) / REAS, xs = m ? 8 : r.x + (r.w - samm * REAS) / 2, b = Math.min(samm * .66, h * .36); c.fillStyle = '#241f45'; c.fillRect(0, y1 - r.h * .012, W, H);
  for (let j = 0; j < RIDU; j++) { const y = y1 + h * (j + 1) - h * .12; c.fillStyle = '#7a4f3a'; c.fillRect(0, y, W, h * .09); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, y + h * .09, W, 2); for (let i = 0; i < REAS; i++) { const u = piir(0, 1, l - j * REAS - i); if (u > .02) pudel(xs + samm * (i + .5), y, b, h * .76, u > .97 ? 1 : u); } }
  if (!m) silt(aasta, W - 34, r.y + 34, { k: 40, p: 800, j: 'right', l: 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('piim'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read.map(([y, kg, lehmi]) => [y, [kg, lehmi]])); MK = [...a.maakonnad].sort((p, q) => q[1] - p[1]); MKA = a.maakondade_aasta; A0 = a.algus; A1 = aasta = +a.kuni; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 1995, 2010, A1].map(v => [v, v]), mangi: 3.8, muutus: v => { aasta = v; naita(); } }); naita();
})();
