// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kevade viimane öökülm ilmajaamades. Fail ookylm.json (tooriistad/avaandmed/loodusandmed.py); päevad on loetud 1. aprillist
let J, A0, A1, on, paev = 44, riba, L, TAPID = []; const nait = {}, ESIMENE = 14, VIIMANE = 80, NUPUD = ['Harku', 'Tõravere', 'Pärnu', 'Võru', 'Jõgeva', 'Kihnu'];
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUUL = { 3: 'April', 4: 'May', 5: 'June' };
const pv = d => new Date(Date.UTC(2025, 3, 1 + d)), kuup = d => `${pv(d).getUTCDate()}\u00a0${KUUD[pv(d).getUTCMonth()]}`, kuupL = d => `${pv(d).getUTCDate()}\u00a0${KUUL[pv(d).getUTCMonth()]}`, millal = d => d === null ? 'no data' : d < 0 ? 'before April' : kuup(d), mediaan = V => { const S = V.filter(v => v !== null).sort((a, b) => a - b), n = S.length; return n % 2 ? S[n >> 1] : (S[n / 2 - 1] + S[n / 2]) / 2; };
/** Kui suurel osal aastatest tuli öökülma päeval d või hiljem. */
const osa = (j, d) => j.V.filter(v => v >= d).length / j.V.length;
function naita() {
  const n = on.V.length, k = on.V.filter(v => v >= paev).length, hi = Math.max(...on.V), pool = (A1 - A0 + 1) / 2 | 0; $('pealkiri').textContent = k ? `${on.n} had frost on or after ${kuupL(paev)} in ${k} of ${n} years` : `${on.n} has had no frost on or after ${kuupL(paev)}`; $('alapealkiri').textContent = `Springs ${A0}–${A1}. The bigger the snowflake, the more often frost still comes.`;
  sisuks(`${valik('j', [...new Set([...NUPUD, on.n])].filter(q => J.some(j => j.n === q)).map(q => [q, q]), on.n, 'Place', 1)}<h2>Last frost: ${on.n}</h2>${faktid([[`Usual date, ${A0}–${A0 + pool - 1}`, kuup(mediaan(on.L.slice(0, pool)))], [`Usual date, ${A0 + pool}–${A1}`, kuup(mediaan(on.L.slice(pool)))], [`In ${A1}`, millal(on.L.at(-1))], ['Latest of all', `${kuup(hi)} ${A0 + on.L.lastIndexOf(hi)}`]])}<p class="mut">Tap another station in the picture to see its springs.</p>`);
  L?.nimi(`Map of Estonia: how often frost comes on or after ${kuupL(paev)}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const VARV = ['#3f9d63', '#79c58d', '#a9d8d8', '#c9e4ff', '#f2f9ff'], KM = [58, 111];      // kraad ida ja põhja suunas kilomeetrites
/** Ühtlane täpivõrk Eesti kohale; iga täpp teab nelja lähimat jaama. */
function teeTapid() {
  const s = document.createElement('canvas'); s.width = 400; s.height = 280; const k = s.getContext('2d', { willReadFrequently: true }); for (const K of MKD.k) for (const q of K) { let x = 0, y = 0; k.beginPath(); for (let i = 0; i < q.length; i += 2) { x += q[i]; y += q[i + 1]; k.lineTo(x / 10, 280 - y / 10); } k.fill(); } const P = k.getImageData(0, 0, 400, 280).data; let n = 0;
  for (let y = 1.5; y < 279; y += 3.1) for (let x = (n++ % 2) * 1.8; x < 399; x += 3.6) { const a = x + (Math.sin(x * 12.9 + y * 78.2) * 43758.5 % 1) * .9, b = y + (Math.sin(x * 39.3 + y * 11.1) * 24634.6 % 1) * .9; if (P[((b | 0) * 400 + (a | 0)) * 4 + 3] < 128) continue; const [lo, la] = LEST.ll(360000 + a * 1000, 6370000 + (280 - b) * 1000); TAPID.push([lo, la, J.map((j, i) => [i, 1 / (((j.lo - lo) * KM[0]) ** 2 + ((j.la - la) * KM[1]) ** 2 + 9)]).sort((p, q) => q[1] - p[1]).slice(0, 4)]); }
}
function helves(x, y, R, v, w) { c.strokeStyle = v; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, p = Math.cos(a) * R, q = Math.sin(a) * R; c.moveTo(x, y); c.lineTo(x + p, y + q); for (const s of [-.75, .75]) { c.moveTo(x + p * .55, y + q * .55); c.lineTo(x + p * .55 + Math.cos(a + s) * R * .34, y + q * .55 + Math.sin(a + s) * R * .34); } } c.stroke(); }
function idu(x, y, R) { c.strokeStyle = '#5fc27c'; c.lineWidth = R * .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y + R * .8); c.quadraticCurveTo(x + R * .05, y, x, y - R * .2); c.stroke(); c.fillStyle = '#8fe3a0'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y - R * .15); c.quadraticCurveTo(x + s * R * .2, y - R * .95, x + s * R, y - R * .75); c.quadraticCurveTo(x + s * R * .85, y - R * .05, x, y - R * .15); c.fill(); } }
function joonista() {
  joonistaPind(); if (!J) return; const m = MOB(), d = lahene(nait, 'd', paev, .2), a = Math.floor(d), f = d - a, R = J.map(j => osa(j, a) * (1 - f) + osa(j, a + 1) * f), k = m ? 15 : W > 1500 ? 24 : 20; if (Math.abs(d - paev) > .02) L.uuesti(); else nait.d = paev;
  const r0 = piir(1.2, 4.4 * SUUM.z, PIND.s * (m ? .03 : .0185)); for (let n = 0; n < TAPID.length; n += m ? 2 : 1) { const [lo, la, N] = TAPID[n]; let s = 0, w = 0; for (const [i, q] of N) { s += R[i] * q; w += q; } s /= w; const [x, y] = punktiks(lo, la); c.globalAlpha = .72 + .24 * Math.min(1, s * 1.6); c.fillStyle = aste(VARV, Math.pow(s, .62)); c.beginPath(); c.arc(x, y, r0 * (.82 + .36 * Math.min(1, s * 1.4)), 0, 7); c.fill(); } c.globalAlpha = 1; KATE = [];
  // Valitud jaam on esimene, siis need, kus öökülma on rohkem
  const JRK = [...J.keys()].sort((p, q) => (J[q] === on) - (J[p] === on) || R[q] - R[p]), protsent = v => v > 0 && v < .01 ? 'under 1%' : `${Math.round(v * 100)}%`, S0 = m ? 6.5 : 11;
  for (const i of JRK) {
    const j = J[i], [x, y] = punktiks(j.lo, j.la), see = j === on, S = S0 * (see ? 1.5 : 1), kulm = R[i] > .04; j.xy = [x, y]; if (see) hoia(j.n, x, y); if (see) { const w = laius(`${j.n} 100%`, k, 800); mahub(servas(x, w / 2 + 6), y - S - 8, w, k + 2); }
    if (!mahub(x, y + S, S * 2, S * 2) && !see && m) continue; hele(x, y, S * 2.6, '#0b1140', kulm ? .75 : .7); if (kulm) helves(x, y, S * (.62 + .5 * R[i]), see ? '#ffb27d' : '#fff', (m ? 1.4 : 2.1) * (see ? 1.25 : 1)); else idu(x, y, S);
    if (see) { const t = `${j.n} ${protsent(R[i])}`, w = laius(t, k, 800) / 2 + 6; silt(t, servas(x, w), y - S - 8, { k, p: 800, v: '#ffd0ae' }); } else pisisilt(m ? protsent(R[i]) : `${j.n} ${protsent(R[i])}`, x, y + S + (m ? 17 : W > 1500 ? 23 : 21), { k: m ? 12 : W > 1500 ? 17 : 15, l: m ? 3 : 6, s: '#0b1038', v: kulm ? '#e6f1ff' : '#b9f0c4' });
  }
  if (!m) silt(kuup(paev), W - 34, H - 34, { k: 40, p: 800, j: 'right', l: 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('ookylm'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  A0 = a.algus; A1 = +a.kuni; J = a.read.map(([n, lo, la, K]) => ({ n, lo, la, L: K, V: K.filter(v => v !== null) })); on = J.find(j => j.n === 'Tõravere') || J[0]; teeTapid();
  const lahim = (x, y) => J.filter(j => j.xy).map(j => [Math.hypot(j.xy[0] - x, j.xy[1] - y), j]).sort((p, q) => p[0] - q[0])[0]; L = lava(joonista, { elav: false, klops: (x, y) => { const q = lahim(x, y); if (q?.[0] < 60) { on = q[1]; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(lahim(e.clientX, e.clientY)?.[0] < 40)); laePind(L.uuesti);
  riba = ajariba({ min: ESIMENE, max: VIIMANE, v: paev, nimi: 'Date', tekst: kuup, margid: [[14, '15 Apr'], [44, '15 May'], [75, '15 Jun']], mangi: 12, muutus: v => { paev = v; naita(); } }); naita();
  ajalugu.lisa.j = [() => on.n, n => { const j = J.find(j => j.n === n); if (j) { on = j; naita(); } }]; $('info').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { on = J.find(j => j.n === b.dataset.j); naita(); } };
})();
