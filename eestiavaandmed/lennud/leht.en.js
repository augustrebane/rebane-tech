// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tallinna lennujaama reisijad riikide kaupa iga kuu. Failid lennud.json (tooriistad/avaandmed/liiklus.py) ja euroopa.json (piirjooned Natural Earthi järgi ja iga riigi sihtpunkt)
let D, E, maa, R = [], muud = [], i, valitud = null, on, riba, L, Z, NAHA = [];
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], NIMED = { Belgia: 'Belgium', Bulgaaria: 'Bulgaria', Horvaatia: 'Croatia', 'Küpros': 'Cyprus', Taani: 'Denmark', Eesti: 'Estonia', Soome: 'Finland', Prantsusmaa: 'France', Saksamaa: 'Germany', Kreeka: 'Greece', Iirimaa: 'Ireland', Itaalia: 'Italy', 'Läti': 'Latvia', Leedu: 'Lithuania', Holland: 'Netherlands', Norra: 'Norway', Poola: 'Poland', Hispaania: 'Spain', Rootsi: 'Sweden', 'Šveits': 'Switzerland', 'Türgi': 'Türkiye', 'Muud riigid': 'Other countries' }, ingl = n => NIMED[n] || n;
const omastav = n => n === 'Netherlands' ? 'the Netherlands' : n, KAAR = {}, reisijat = n => n === null ? 'no data' : n === 1 ? '1 passenger' : `${nf(n)} passengers`;
const kuuNr = k => +D.algus.slice(5) - 1 + k, aastaNr = k => +D.algus.slice(0, 4) + Math.floor(kuuNr(k) / 12), kuu = k => `${KUU[kuuNr(k) % 12]} ${aastaNr(k)}`;
function naita() {
  const J = R.map(r => [r[0], r[1][i] || 0]).sort((a, b) => b[1] - a[1]), n = r => (r ? r[1][i] : 0) || 0; on = valitud || J[0][0]; const r = R.find(q => q[0] === on), eesti = D.read.find(q => q[0] === 'Estonia');
  $('pealkiri').textContent = valitud ? `${reisijat(n(r))} flew to or from ${omastav(on)}` : `Most passengers flew to or from ${omastav(on)}`; $('alapealkiri').textContent = `${reisijat(D.kokku[i])} went through Tallinn Airport in ${kuu(i)}, arrivals and departures together.`;
  sisuks(`<h2>Passengers, ${kuu(i)}</h2>${tulbaread(J.slice(0, 8).concat(J.slice(8).filter(q => q[0] === on)).map(([t, v]) => [v, t, nf(v), t]), 'r', on)}${faktid([['Other countries', nf(muud.reduce((s, q) => s + n(q), 0))], ...(eesti ? [['Flights within Estonia', nf(n(eesti))]] : [])])}<h2>${on}, passengers each month</h2><div id="kuud"></div><h2>All flights, passengers per year</h2><div id="aastad"></div>`);
  aastagraaf($('kuud'), { V: r[1], sildid: r[1].map((_, k) => kuu(k)), esile: i, nimi: `${on}, passengers each month`, loe: reisijat, vali: k => riba.sea(k) }); aastagraaf($('aastad'), { algus: D.aastas[0], V: D.aastas[1], nimi: 'Passengers per year', loe: reisijat }); L?.nimi(`Map of Europe with arcs from Tallinn. ${kuu(i)}, ${on}: ${reisijat(n(r))}.`); L?.uuesti();
}
/** Euroopa mahub vabasse ossa: vasakul Hispaania ja Iirimaa, all Malta. */
const raam = () => { const r = vaba(), [a, b, x, y] = MOB() ? [-272, -560, 285, -100] : [-300, -585, 330, -95], s = Math.min(r.w / (x - a), r.h / (y - b)); return { s, x: r.x + r.w / 2 - (a + x) / 2 * s, y: r.y + r.h / 2 - (b + y) / 2 * s }; }, X = v => Z.x + v * Z.s, Y = v => Z.y + v * Z.s;
const TIIB = [[1, 0], [.15, .2], [-.35, .95], [-.62, .95], [-.3, .18], [-.8, .14], [-1.05, .42], [-1.2, .42], [-1.05, 0], [-1.2, -.42], [-1.05, -.42], [-.8, -.14], [-.3, -.18], [-.62, -.95], [-.35, -.95], [.15, -.2]];
const lennuk = (x, y, s, nurk) => { c.save(); c.translate(x, y); c.rotate(nurk); c.fillStyle = '#fff'; c.beginPath(); for (const [a, b] of TIIB) c.lineTo(a * s, b * s); c.closePath(); c.fill(); c.restore(); };
function joonista(t) {
  const m = MOB(); taevas(t, ['#0a1030', '#101a48'], false); if (!D) return; Z = raam(); c.save(); c.translate(Z.x, Z.y); c.scale(Z.s, Z.s); c.fillStyle = '#2b3878'; c.fill(maa); c.strokeStyle = '#5768b8'; c.lineWidth = 1 / Z.s; c.stroke(maa); c.restore();
  const x0 = X(E.tll[0]), y0 = Y(E.tll[1]), K = R.map(r => [r[0], lahene(KAAR, r[0], r[1][i] || 0, .16), X(E.koht[r[0]][0]), Y(E.koht[r[0]][1])]).sort((a, b) => (a[0] === on) - (b[0] === on) || a[1] - b[1]); NAHA = K.filter(q => q[1] >= 20);
  for (const [n, v, x, y] of NAHA) {
    const o = n === on, d = Math.hypot(x - x0, y - y0) || 1, nx = -(y - y0) / d, ny = (x - x0) / d, ko = (nx - ny * .6 > 0 ? 1 : -1) * Math.min(d * .24, m ? 46 : 120), kx = (x + x0) / 2 + nx * ko, ky = (y + y0) / 2 + ny * ko - d * .06; c.strokeStyle = o ? '#ff9a5c' : '#9db0ff'; c.lineCap = 'round'; c.globalAlpha = o ? .95 : .42; c.lineWidth = (m ? .7 : 1.2) + Math.sqrt(v / 6e4) * (m ? 4.6 : 9); c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(kx, ky, x, y); c.stroke(); c.globalAlpha = 1;
    const lende = Math.max(1, Math.round(v / 15000)); for (let p = 0; p < lende; p++) { const e = p % 2 ? 1 : -1, u0 = ((rahulik.matches ? .35 : t / (9000 + d * 9)) + p / lende + (x - x0 + 900) * .013) % 1, u = e > 0 ? u0 : 1 - u0, w = 1 - u; lennuk(w * w * x0 + 2 * w * u * kx + u * u * x, w * w * y0 + 2 * w * u * ky + u * u * y, m ? 4.4 : 8, Math.atan2((2 * w * (ky - y0) + 2 * u * (y - ky)) * e, (2 * w * (kx - x0) + 2 * u * (x - kx)) * e)); }
    c.fillStyle = o ? '#fff' : '#cfd8ff'; c.beginPath(); c.arc(x, y, o ? m ? 4 : 7 : m ? 2.2 : 3.6, 0, 7); c.fill();
  }
  hele(x0, y0, m ? 26 : 52, '#ff9a5c', .9); c.fillStyle = '#fff'; c.beginPath(); c.arc(x0, y0, m ? 4.5 : 8, 0, 7); c.fill();
  // Nimed: enne valitud riik, siis suuremad. Kui koht all on kinni, proovime üles, paremale ja vasakule; kui kuhugi ei mahu, jääb nimi ära
  const kodu = 'Tallinn', F = [[x0 - (m ? 6 : 12), y0 - (m ? 20 : 32), x0 + laius(kodu, m ? 14 : 20, 800) + (m ? 9 : 16), y0 + (m ? 4 : 8)]], serv = m ? 4 : vaba().x - 26; for (const [n, v, x, y] of NAHA.slice().reverse()) {
    const o = n === on; if (!o && m && v < 9000) continue; const k = o ? m ? 15 : 22 : m ? 11 : 15, w = laius(n, k, o ? 800 : 600), all = [x, y + (o ? m ? 18 : 30 : m ? 13 : 20)], yles = [x, y - (m ? 7 : 11)], kylg = m ? 6 : 10;
    for (const [i, [a, b]] of (n === 'Finland' ? [[x, y0 - (m ? 25 : 37)]] : [all, yles, [x + w / 2 + kylg, y + k * .35], [x - w / 2 - kylg, y + k * .35]]).entries()) { const xx = piir(serv + w / 2, W - w / 2 - 4, a), f = [xx - w / 2 - 2, b - k, xx + w / 2 + 2, b + 3]; if (!(o && !i) && F.some(q => f[0] < q[2] && f[2] > q[0] && f[1] < q[3] && f[3] > q[1])) continue; F.push(f); silt(n, xx, b, { k, p: o ? 800 : 600, v: o ? '#ffd9bf' : '#e4eaff', s: '#1a2456', l: o ? 5 : 3 }); break; }
  }
  silt(kodu, x0 + (m ? 9 : 16), y0 - (m ? 6 : 10), { k: m ? 14 : 20, p: 800, j: 'left', s: '#1a2456' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, e; try { [a, e] = await Promise.all([andmed('lennud'), hangi('euroopa.json')]); } catch (v) { return viga($('info'), v); }
  for (const r of a.read) r[0] = ingl(r[0]); e.koht = Object.fromEntries(Object.entries(e.koht).map(([n, k]) => [ingl(n), k])); E = e; maa = new Path2D(); for (const q of e.maa) { maa.moveTo(q[0], q[1]); for (let k = 2; k < q.length; k += 2) maa.lineTo(q[k], q[k + 1]); maa.closePath(); }
  D = a; R = a.read.filter(r => e.koht[r[0]]); muud = a.read.filter(r => !e.koht[r[0]] && r[0] !== 'Estonia'); const mx = a.kokku.length - 1; i = mx; const lahim = (x, y) => { if (!Z) return null; let b = null, dd = 1600; for (const [n, , a1, b1] of NAHA) { const d = (a1 - x) ** 2 + (b1 - y) ** 2; if (d < dd) { dd = d; b = n; } } return b; };
  L = lava(joonista, { klops: (x, y) => { const n = lahim(x, y); if (n) { valitud = n === valitud ? null : n; naita(); } } }); L.C.addEventListener('pointermove', v => L.osutab(!!lahim(v.clientX, v.clientY)));
  riba = ajariba({ min: 0, max: mx, v: i, nimi: 'Month', tekst: kuu, margid: a.kokku.map((_, k) => k).filter(k => kuuNr(k) % 12 === 0).map(k => [k, `${aastaNr(k)}`]).slice(-6), mangi: 2.4, muutus: v => { i = v; naita(); } }); naita();
  $('info').onclick = v => { const b = v.target.closest('[data-r]'); if (b) { valitud = b.dataset.r === valitud ? null : b.dataset.r; naita(); } };
})();
