// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui palju elektrit annaksid 10 päikesepaneeli: maja, mille katust saab kallutada ja keerata. Fail paikesepaneel.json (tooriistad/avaandmed/energia.py): [koht, [aasta kokku kalde ja suuna järgi], [kuud kalde ja suuna järgi]], kWh 1 kW kohta
let R, D, riba, L, koht_ = 0, suund = 180, kalle = 40; const nait = {}, KW = 4, OTS = { 0: 'Flat', 90: 'Upright' }, RAD = Math.PI / 180;
const ILM = [['North', 'north'], ['North-east', 'north-east'], ['East', 'east'], ['South-east', 'south-east'], ['South', 'south'], ['South-west', 'south-west'], ['West', 'west'], ['North-west', 'north-west']], NURK = ['north', 'east', 'south', 'west'], LINNAS = { Tartu: 'Tartu', Tallinn: 'Tallinn', Kuressaare: 'Kuressaare', 'Pärnu': 'Pärnu', Narva: 'Narva', 'Võru': 'Võru' };
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const aastas = (k = kalle, s = suund) => R[koht_][1][k / 5][s / 45] * KW, umbes = (v, u) => nf(Math.round(v / u) * u);
function naita() {
  const [n, A, M] = R[koht_], e = aastas(), parim = Math.max(...A.flat()) * KW, K = M[kalle / 5][suund / 45].map(v => v * KW), p = Math.round(e / parim * 100), a = K.indexOf(Math.max(...K)), b = K.indexOf(Math.min(...K)), kuus = v => v < 20 ? 'under 20 kWh' : `about ${umbes(v, 10)} kWh`;
  $('pealkiri').textContent = `10 solar panels in ${LINNAS[n]} would give about ${umbes(e, 50)} kWh of electricity a year`;
  $('alapealkiri').textContent = `${kalle === 0 ? 'The roof is flat, so the direction does not matter.' : kalle === 90 ? `The panels are upright on a wall and face ${ILM[suund / 45][1]}.` : `The roof slope is ${kalle}° and the panels face ${ILM[suund / 45][1]}.`} ${p > 98 ? 'This is almost the best position here.' : `This gives ${p}% of what you would get in the best position here: a 40° slope facing south.`}`;
  sisuks(`<h2>Which way do the panels face?</h2>${valik('s', ILM.map((q, k) => [k * 45, q[0]]), suund, 'Which way do the panels face?', true)}<h2>Where is the house?</h2>${valik('k', R.map((q, k) => [k, q[0]]), koht_, 'Where is the house?', true)}<h2>Electricity month by month</h2><div id="kuud"></div>${faktid([[`Best month: ${KUUD[a]}`, kuus(K[a])], [`Worst month: ${KUUD[b]}`, kuus(K[b])], ['1 kW of panels in the best position gives', `about ${umbes(parim / KW, 10)} kWh a year`]])}<p class="mut">The figures are an estimate and our own calculation, the average of ${D.algus}–${D.kuni}.</p>`);
  aastagraaf($('kuud'), { V: K, sildid: KUUD, esile: a, nimi: 'Electricity month by month', loe: kuus });
  L?.nimi(`A house with 10 solar panels on the roof. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}
/** Lühimat teed pidi uue nurgani. */
const keera = (k, v) => lahene(nait, k, nait[k] == null ? v : nait[k] + ((v - nait[k] + 540) % 360 + 360) % 360 - 180, .14);
function joonista(t) {
  const r = ala(), T = sekund(t); c.fillStyle = yleminek(0, 0, 0, H, '#16346f', '#4479b8', '#a9cbe2', '#f3d3a6'); c.fillRect(0, 0, W, H);
  for (const [x, y, z] of [[.2, .16, 1], [.82, .22, .8], [.55, .09, .6]]) { const g = ((x + T * .0016) % 1.2 - .1) * r.w + r.x; c.globalAlpha = .32; for (const [a, b, q] of [[0, 0, 1], [.8, .12, .75], [-.8, .14, .7]]) ell(g + a * r.w * .07 * z, r.y + y * r.h + b * r.h * .05, r.w * .075 * z * q, r.h * .022 * z * q + 3, '#fff'); c.globalAlpha = 1; }
  if (!R) return;
  const a = keera('a', suund), k = lahene(nait, 'k', kalle, .14) * RAD, ca = keera('c', 146 + (suund - 180) * .75) * RAD, el = 17 * RAD, s = Math.min(r.w * .45, r.h * (r.m ? .78 : .66)), cx = r.cx, cy = Math.min(r.b - s * Math.sin(el) * 1.02 - (r.m ? 24 : 44), r.y + r.h * .76);
  // Vaatame maja poole suunast ca; P annab pildi koha ja sügavuse punktile, mis on (ida, põhi, üles)
  const sn = Math.sin(ca), cs = Math.cos(ca), P = (e, n, u) => { const d = -(e * sn + n * cs); return [cx + (-e * cs + n * sn) * s, cy - (u * Math.cos(el) + d * Math.sin(el)) * s, d]; }, joonelt = L => () => L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]));
  // Maa ja ilmakaared
  c.fillStyle = yleminek(0, cy - s * .5, 0, r.b, '#41664f', '#1d3a38'); c.beginPath(); c.ellipse(cx, cy, s, s * Math.sin(el), 0, 0, 7); c.fill(); jooneks('rgba(255,255,255,.35)', 1.4, () => c.ellipse(cx, cy, s, s * Math.sin(el), 0, 0, 7));
  for (const g of [0, 90]) jooneks('rgba(255,255,255,.13)', 1, joonelt([P(Math.sin(g * RAD), Math.cos(g * RAD), 0), P(-Math.sin(g * RAD), -Math.cos(g * RAD), 0)]));
  // Päikese tee: juuni, märts ja september, detsember
  const la = 58.6 * RAD, taevas_ = (dk, h) => { const d = dk * RAD, w = h * RAD; return [-Math.cos(d) * Math.sin(w), Math.cos(la) * Math.sin(d) - Math.sin(la) * Math.cos(d) * Math.cos(w), Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(w)].map(v => v * 1.06); }, KAAR = [[23.44, 'June', '#ffe08a'], [0, 'March and September', '#ffc27a'], [-23.44, 'December', '#ff9f8a']], loojub = dk => Math.acos(piir(-1, 1, -Math.tan(la) * Math.tan(dk * RAD))) / RAD;
  const paike = ees => {
    for (const [dk, , v] of KAAR) { const H0 = loojub(dk); c.setLineDash([3, 6]); jooneks(v, 1.8, () => { let on = 0; for (let h = -H0; h <= H0 + .1; h += 3) { const p = P(...taevas_(dk, h)); if (p[2] < 0 !== ees) { on = 0; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = 1; } }); c.setLineDash([]); }
    const H0 = loojub(23.44), p = P(...taevas_(23.44, -H0 + (T / 16 + .42) % 1 * 2 * H0)); if (p[2] < 0 !== ees) return; hele(p[0], p[1], s * .34, '#ffe9a8', .75); ketas(p[0], p[1], s * .052, '#fff4cf');
  }; paike(false);
  // Maja: külgkuju u (ettepoole) ja z (üles), paneelid on esikatusel
  const fe = Math.sin(a * RAD), fn = Math.cos(a * RAD), Lp = .54, h0 = .18, B = .18, wd = .42, dx = Lp * Math.cos(k), hz = Lp * Math.sin(k), u0 = (dx + B) / 2, Z = [[u0, 0], [u0, h0], [u0 - dx, h0 + hz], [u0 - dx - B, h0 + hz * .62], [u0 - dx - B, 0]], pt = (u, v, z) => P(fe * u + fn * v, fn * u - fe * v, z);
  ell(cx, cy + 2, s * .56, s * .56 * Math.sin(el), 'rgba(5,15,25,.3)');
  const tahk = (V, v) => kuj(v, joonelt(V)), vahel = (A, B, u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], ees = (A, B, C) => (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0, F = [];
  Z.forEach((z, i) => { const n = Z[(i + 1) % 5]; if (i < 4) F.push([i, [pt(z[0], -wd, z[1]), pt(z[0], wd, z[1]), pt(n[0], wd, n[1]), pt(n[0], -wd, n[1])]]); }); F.push([5, [...Z].reverse().map(z => pt(z[0], wd, z[1]))], [6, Z.map(z => pt(z[0], -wd, z[1]))]);
  for (const [i, q] of F.filter(([, q]) => ees(...q)).map(([i, q]) => [i, q, q.reduce((m, p) => m + p[2], 0) / q.length]).sort((x, y) => y[2] - x[2])) {
    tahk(q, ['#f0dcbc', '#14255e', '#7a4238', '#d2b995', , '#dcc6a4', '#dcc6a4'][i]); const G = (u, v) => vahel(vahel(q[0], q[1], u), vahel(q[3], q[2], u), v);
    if (i === 0) for (const m of [.12, .42, .72]) tahk([G(m, .25), G(m + .16, .25), G(m + .16, .8), G(m, .8)], '#ffcf7a');
    if (i !== 1) continue; const e = aastas() / (R[koht_][1][8][4] * KW), v = segu('#22346e', '#4f8fff', piir(0, 1, e * e));
    for (let m = 0; m < 5; m++) for (let n = 0; n < 2; n++) { const g = [G(m / 5 + .012, n / 2 + .03), G((m + 1) / 5 - .012, n / 2 + .03), G((m + 1) / 5 - .012, (n + 1) / 2 - .03), G(m / 5 + .012, (n + 1) / 2 - .03)]; tahk(g, v); for (const w of [1 / 3, 2 / 3]) jooneks('rgba(200,225,255,.4)', .8, joonelt([vahel(g[0], g[1], w), vahel(g[3], g[2], w)])); }
    if (!T) continue; const w = T * .22 % 1.6 - .3; c.save(); c.beginPath(); joonelt(q)(); c.closePath(); c.clip(); tahk([G(w, 0), G(w + .12, 0), G(w + .02, 1), G(w - .1, 1)], 'rgba(255,240,200,.3)'); c.restore();
  }
  paike(true); const kk = r.m ? 12 : 15; NURK.forEach((n, i) => { const p = P(Math.sin(i * 90 * RAD) * 1.1, Math.cos(i * 90 * RAD) * 1.1, 0); silt(n, piir(r.x + 18, r.x + r.w - 18, p[0]), p[1] + 6, { k: kk, v: '#e8eefc' }); });
  KAAR.forEach(([dk, n, v], i) => { if (r.m && i === 1) return; const p = P(...taevas_(dk, 0)), k = r.m ? 12 : 14, l = laius(n, k, 650) / 2 + 2; silt(n, piir(r.x + l, r.x + r.w - l, p[0]), p[1] - 9, { k, p: 650, v }); });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('paikesepaneel'); } catch (e) { return viga($('info'), e); }
  R = D.read; L = lava(joonista); $('info').onclick = e => { const b = e.target.closest('[data-s], [data-k]'); if (!b) return; if (b.dataset.s) suund = +b.dataset.s; else koht_ = +b.dataset.k; naita(); };
  riba = ajariba({ min: 0, max: 90, samm: 5, v: kalle, nimi: 'Roof slope in degrees', tekst: v => `${v} degrees`, silt: v => OTS[v] || `${v}°`, margid: [0, 90].map(v => [v, OTS[v]]), muutus: v => { kalle = v; naita(); } }); naita();
})();
