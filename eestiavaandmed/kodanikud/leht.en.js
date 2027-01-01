// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti kodanikud välisriikides maailmakaardil. Arvud failist kodanikud.json (tooriistad/avaandmed/maailm.py), riikide kujud failist ../otse/maailm.json (kümnendikkraadid)
let R, KUJU = {}, TEE = {}, KOHT = {}, j, vaade = 'maailm', riik = 'FI', V, mootu, L, riba;      // R: [aasta, kokku, {riik: inimesi}], failis on 1 kõik, kus on alla viie inimese; V: kaardi nihe ja mõõt lõuendil
const RAD = Math.PI / 180, SUUR = 900;
/** Pindalavõrdne maailmakaart (Equal Earth), keskel 15° ida. */
const maa = ([a, b]) => { const q = Math.asin(.8660254 * Math.sin(b * RAD)), u = q * q, w = u * u * u; return [(a - 15) * RAD * Math.cos(q) / (.8660254 * (1.340264 - .243318 * u + w * (.006251 + .034164 * u))), -q * (1.340264 - .081106 * u + w * (.000893 + .003796 * u))]; };
// Ringi koht seal, kus kuju keskkoht ei sobi või riik on kaardi jaoks liiga väike
const OMA = { FI: [26, 63], EE: [25.5, 58.8], SE: [15.5, 61], NO: [9.5, 61.3], RU: [60, 59], US: [-98, 39.5], CA: [-104, 56], FR: [2.5, 46.7], GB: [-1.5, 52.8], SG: [103.8, 1.3], MT: [14.4, 35.9], HK: [114.2, 22.3], MC: [7.4, 43.7], AU: [134, -25], NZ: [172, -42], CL: [-71, -33], BM: [-64.8, 32.3], AD: [1.5, 42.5], GI: [-5.4, 36.1], JE: [-2.1, 49.2], LI: [9.5, 47.1], VA: [12.45, 41.9], BH: [50.5, 26] };
const RAAM = { maailm: [[-124, 38], [176, -38], [15, 79], [15, -50]], euroopa: [[-24, 50], [50, 50], [15, 71], [15, 35]] };      // vasak, parem, ülemine ja alumine serv
const mitu = n => n < 5 ? 'under 5' : nf(n), jrk = () => Object.entries(R[j][2]).sort((a, b) => b[1] - a[1]), raadius = n => Math.sqrt(n) * (vaade === 'maailm' ? MOB() ? .095 : .17 : MOB() ? .13 : .26) + 1.6;

function naita() {
  const [y, kokku, E] = R[j], J = jrk(), Q = J.slice(0, 10), n = E[riik]; if (!Q.some(q => q[0] === riik)) Q.push([riik, n || 0]);
  $('pealkiri').textContent = riik === J[0][0] ? `Most Estonian citizens abroad live ${RIIGIS[riik]}: ${nf(n)}` : `${RIIGID[riik]}: ${n ? `${mitu(n)} Estonian citizens` : 'no Estonian citizens'}`;
  $('alapealkiri').textContent = `At the start of ${y} a total of ${nf(kokku)} Estonian citizens lived abroad. Tap a country.`;
  sisuks(`${valik('v', [['maailm', 'Whole world'], ['euroopa', 'Europe']], vaade, 'Map')}<h2>Where do most Estonian citizens abroad live? <small>Number of people on 1 January ${y}</small></h2>${tulbaread(Q.map(([k, n]) => [n, RIIGID[k], n ? mitu(n) : '0', k]), 'k', riik)}<p class="mut">Estonian citizens live in ${J.length} countries and territories. The larger the circle, the more people.</p>`);
  L.nimi(`Map: Estonian citizens abroad in ${y}. ${$('pealkiri').textContent}.`); L.uuesti();
}

/* Joonis */
const X = k => V.x + KOHT[k][0] * V.s, Y = k => V.y + KOHT[k][1] * V.s;
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0a0e2b', '#121a4d', '#1d2a6b']); if (!R) return;
  const Q = RAAM[vaade].map(maa), w = Q[1][0] - Q[0][0], h = Q[3][1] - Q[2][1], eu = vaade === 'euroopa', S = { s: eu ? Math.max(r.w / w, r.h / h * (m ? .9 : 1)) : Math.min((r.w + (m ? 14 : 0)) / w, r.h / h) }; S.x = r.x + r.w / 2 - (Q[0][0] + Q[1][0]) / 2 * S.s; S.y = r.y + r.h / 2 - (Q[2][1] + Q[3][1]) / 2 * S.s;
  if (!V || rahulik.matches || mootu !== W + 'x' + H) V = S; else for (const i in S) V[i] = Math.abs(S[i] - V[i]) < .3 ? S[i] : V[i] + (S[i] - V[i]) * .16; mootu = W + 'x' + H;
  kihis([V.x, V.y, V.s].map(v => v.toFixed(1)).join() + riik, () => { c.translate(V.x, V.y); c.scale(V.s, V.s); c.lineJoin = 'round'; for (const k in TEE) { c.fillStyle = k === 'EE' ? '#ff8a47' : k === riik ? '#8a7fd6' : '#3f4b9c'; c.fill(TEE[k]); c.lineWidth = .7 / V.s; c.strokeStyle = k === riik ? '#fff' : '#141b4e'; c.stroke(TEE[k]); } });
  const E = R[j][2], ex = X('EE'), ey = Y('EE'), J = jrk().filter(q => KOHT[q[0]]);
  J.forEach(([k, n], i) => {
    const x = X(k), y = Y(k), d = Math.hypot(x - ex, y - ey); if (d < 8) return; const on = k === riik, a = (x + ex) / 2, b = (y + ey) / 2 - d * .28; c.strokeStyle = on ? '#ffd0a6' : `rgba(255,176,120,${n > SUUR ? .5 : n > 50 ? .26 : .13})`; c.lineWidth = on ? 2.2 : n > SUUR ? 1.3 : .8; c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(a, b, x, y); c.stroke();
    if (!rahulik.matches && (on || n > SUUR)) { const u = (t / 2600 + i * .37) % 1, v = 1 - u; ketas(v * v * ex + 2 * v * u * a + u * u * x, v * v * ey + 2 * v * u * b + u * u * y, on ? 2.6 : 1.7, '#fff'); }
  });
  for (const [k, n] of J) { const x = X(k), y = Y(k), q = lahene(naita, 'r' + k, raadius(n), .2); hele(x, y, q * 1.7, '#ff9a5c', .35); ketas(x, y, q, k === riik ? '#ffc08f' : 'rgba(255,138,71,.88)'); if (q > 4 || k === riik) { c.lineWidth = 1; c.strokeStyle = '#fff'; c.stroke(); } }
  ketas(ex, ey, m ? 3.5 : 5, '#fff'); const kk = m ? 12 : 16, P = [[ex - 24, ey - 9, ex + 24, ey + 9]]; silt(RIIGID.EE, ex + (m ? 6 : 9), ey + (m ? 4 : 5), { k: kk, j: 'left', p: 800, s: '#10173f', v: '#ffd0a6' });
  for (const [k, n] of [[riik, E[riik] || 0], ...J.filter(q => q[0] !== riik)].slice(0, eu || !m ? 16 : 8)) {
    if (!KOHT[k]) continue; const x0 = X(k), y0 = Y(k); if (x0 < r.x - 20 || x0 > r.x + r.w + 20 || y0 < r.y - 10 || y0 > r.y + r.h + 10) continue;
    const on = k === riik, q = raadius(n), f = on ? kk + 2 : kk, T = on ? `${RIIGID[k]} ${n ? mitu(n) : 0}` : RIIGID[k], w = laius(T, f, on ? 800 : 700) / 2 + 3;
    for (const [a, y] of [[x0, y0 - q - 5], [x0, y0 + q + f], [x0 - q - w - 3, y0 + f * .35], [x0 + q + w + 3, y0 + f * .35]]) { const x = piir(r.x + w - 6, r.x + r.w - w + 6, a), b = [x - w, y - f * .85, x + w, y + f * .25]; if ((on || vabaKoht(P, b)) && y > r.y + f * .6) { P.push(b); silt(T, x, y, { k: f, p: on ? 800 : 700, s: '#10173f', v: on ? '#fff' : '#dfe6ff' }); break; } }
  }
}
/** Mis riik on lõuendi punktis: lähim ring, muidu kaardi kuju. */
function mis(x, y) {
  let b = 3, on; for (const [k, n] of Object.entries(R[j][2])) if (KOHT[k]) { const d = Math.hypot(X(k) - x, Y(k) - y) - raadius(n); if (d < b) { b = d; on = k; } }
  on ??= Object.keys(KUJU).find(k => kujuSees(KUJU[k], (x - V.x) / V.s, (y - V.y) / V.s)); return on === 'EE' || !RIIGID[on] ? undefined : on;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, W; try { [a, W] = await Promise.all([andmed('kodanikud'), hangi('../otse/maailm.json')]); } catch (e) { return viga($('info'), e); }
  for (const k in W) if (k !== 'AQ') {
    KUJU[k] = lahti(W[k]).map(r => { const ule = r.reduce((s, q) => s + q[0], 0) / r.length < -1650 ? 360 : 0; return r.map(([a, b]) => maa([a / 10 + ule, b / 10])); }); TEE[k] = rada(KUJU[k]);      // Tšukotka jääb teiste Venemaa osade kõrvale
    const q = KUJU[k].reduce((a, b) => b.length > a.length ? b : a), A = q.map(p => p[0]), B = q.map(p => p[1]); KOHT[k] = [(Math.min(...A) + Math.max(...A)) / 2, (Math.min(...B) + Math.max(...B)) / 2];
  }
  for (const k in OMA) KOHT[k] = maa(OMA[k]); R = a.read; j = R.length - 1; const vali = k => { riik = k; naita(); };
  L = lava(joonista, { suum: true, klops: (x, y) => { const k = mis(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!V && !!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: 0, max: j, v: j, nimi: 'Year', tekst: v => `${R[v][0]}`, margid: R.map((q, i) => [i, `${q[0]}`]), mangi: 1.1, muutus: v => { j = v; naita(); } }); naita();
  ajalugu.lisa.k = [() => riik, k => vali(k)]; $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); vaade = b.dataset.v; naita(); };
})();
