// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mustikale, pohlale ja jõhvikale sobiv mets valdade kaupa. Fail marjad.json (tooriistad/avaandmed/pold.py)
let A = [], L, seis, mari = 'm', viis = 'km', valitud = null;
// [nimi, mida, värv, tumedam värv, nimetav, mitu ruutkilomeetrit on üks mari, mis mets see on]
const MARI = { m: ['Bilberry', 'bilberry forest', '#4f6be0', '#26358f', 'bilberry forest', 40], p: ['Lingonberry', 'lingonberry forest', '#f0473a', '#96180f', 'lingonberry forest', 10], j: ['Cranberry', 'bog forest', '#c22a50', '#6a0f2c', 'bog forest', 10] };
const LINNAD = [['Tallinn', 542400, 6588900], ['Tartu', 660000, 6473200], ['Pärnu', 529700, 6470900], ['Narva', 736400, 6586700]];
const km = v => nf(v, v < 10 ? 1 : 0), osa = (q, k = mari) => q[k] / Math.max(.1, q.M) * 100, kus = n => n, suurt = t => t[0].toUpperCase() + t.slice(1);
/** Järjestus: osa järgi võrdleme ainult neid, kus on vähemalt 10 km² metsa, teised on lõpus. */
const jarjest = () => { const o = viis === 'osa', mis = q => o ? osa(q) : q[mari]; return [...A].sort((a, b) => o && a.M < 10 !== b.M < 10 ? (a.M < 10 ? 1 : -1) : mis(b) - mis(a)); };
const see = () => A.find(q => q.n === valitud) || jarjest()[0];
function naita() {
  const R = jarjest(), q = see(), koht = R.indexOf(q) + 1, o = viis === 'osa', kokku = A.reduce((s, a) => s + a[mari], 0), [, mida, , , mets, suurus] = MARI[mari], p = Math.round(osa(q)), seal = kus(q.n), lage = mari === 'j' ? ' Open bog, where cranberries also grow, is not included.' : '';
  $('pealkiri').textContent = o ? koht === 1 ? `${seal} has the largest share of ${mets}: ${p}%` : `${seal}: ${mets} is ${p}% of its forest` : koht === 1 ? `${seal} has the most ${mida}` : `${seal} has ${km(q[mari])} square kilometres of ${mida}`;
  $('alapealkiri').textContent = `${o ? `It has ${km(q[mari])} square kilometres of ${mida}.` : koht === 1 ? `That is ${km(q[mari])} square kilometres, ${p}% of the forest there.` : `That is ${p}% of the forest there.`} Tap your municipality on the map.`;
  const read = [...R.slice(0, 6), ...(koht > 6 ? [q] : [])];
  sisuks(`${valik('mari', Object.entries(MARI).map(([k, v]) => [k, v[0]]), mari, 'Berry')}${valik('viis', [['km', 'Square kilometres'], ['osa', 'Share of forest']], viis, 'What to compare')}<h2>${o ? `Where is the share of ${mida} largest? <small>Share of the forest there</small>` : `Where is the most ${mida}? <small>Square kilometres</small>`}</h2>${tulbaread(read.map(a => [o ? osa(a) : a[mari], esc(a.n), o ? Math.round(osa(a)) + '%' : km(a[mari]), A.indexOf(a)]), 'v', A.indexOf(q))}<h2>${esc(q.n)}</h2>${faktid([['Rank among municipalities', o && q.M < 10 ? '–' : koht], ['Bilberry forest', km(q.m) + ' km²'], ['Lingonberry forest', km(q.p) + ' km²'], ['Bog forest', km(q.j) + ' km²'], ['All forest', km(q.M) + ' km²']])}<p class="mut">Each large berry on the map is ${suurus} square kilometres of forest. It shows where the berry can grow, not how many there are. ${o ? 'The ranking covers municipalities with at least 10 square kilometres of forest. ' : ''}Forest register as of ${kp(seis)}; the totals and shares are our calculation. In place names, vald means a municipality and linn a town.</p><p class="mut">Estonia has ${nf(kokku, 0)} square kilometres of ${mida} in all.${lage}</p>`);
  L?.nimi(`Map of Estonian municipalities, each berry is ${suurus} square kilometres of forest. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Kaart ---- */
/** Marja pilt joonistatakse korra ja jäetakse meelde. */
const PILDID = new Map(); function marjapilt(k, r) {
  const D = c.canvas.width / W, voti = [k, r.toFixed(1), D].join(); let P = PILDID.get(voti); if (P) return P; const x = r + 2, [, , a, b] = MARI[k], g = (P = document.createElement('canvas')).getContext('2d'), ovaal = (p, q, u, w, n, v) => { g.fillStyle = v; g.beginPath(); g.ellipse(p, q, u, w, n, 0, 7); g.fill(); };
  P.width = P.height = Math.ceil(x * 2 * D); g.scale(D, D); const G = g.createRadialGradient(x - r * .35, x - r * .4, r * .1, x, x, r); G.addColorStop(0, k === 'm' ? '#a9bbff' : '#ffb0a0'); G.addColorStop(.35, a); G.addColorStop(1, b); ovaal(x, x, r, r, 0, G);
  if (k === 'm') { g.fillStyle = 'rgba(16,20,66,.85)'; g.beginPath(); for (let i = 0; i < 10; i++) { const u = i * Math.PI / 5 - .3, z = r * (i % 2 ? .17 : .38); g.lineTo(x + r * .2 + Math.cos(u) * z, x - r * .34 + Math.sin(u) * z * .72); } g.closePath(); g.fill(); ovaal(x - r * .48, x - r * .3, r * .13, r * .2, .7, 'rgba(235,240,255,.75)'); } else ovaal(x - r * .3, x - r * .38, r * .2, r * .13, -.6, 'rgba(255,255,255,.75)');
  if (PILDID.size > 200) PILDID.clear(); PILDID.set(voti, P); return P;
}
const punkt2 = q => [PIND.x + q.V.x * PIND.s, PIND.y + q.V.y * PIND.s], marjaR = () => Math.max(MOB() ? 4.4 : 6, 4.2 * kilomeeter());
function joonista() {
  joonistaPind(); if (!A.length) return; const m = MOB(), on = see(), R = marjaR(), yks = MARI[mari][5];
  vahele('marjad', [mari, on.n].join(), () => {
    c.fillStyle = 'rgba(11,15,45,.28)'; c.fillRect(0, 0, W, H);
    kaardil(() => { for (const q of A) { c.fillStyle = '#123a3a'; c.globalAlpha = .55; c.fill(q.V.tee); c.globalAlpha = Math.min(.8, q[mari] / Math.max(1, q.M) * (mari === 'm' ? 1.7 : 3.6)); c.fillStyle = '#3c8a5c'; c.fill(q.V.tee); c.globalAlpha = 1; c.lineWidth = px(1); c.strokeStyle = 'rgba(200,220,255,.2)'; c.stroke(q.V.tee); } c.lineJoin = 'round'; c.lineWidth = px(m ? 2 : 2.6); c.strokeStyle = '#ffb27a'; c.stroke(on.V.tee); });
    for (const q of [...A].sort((a, b) => a.V.y - b.V.y)) { const v = q[mari], n = Math.round(v / yks); if (v < yks * .1) continue; const [x, y] = punkt2(q), r = n ? R : R * Math.max(.35, Math.sqrt(v / yks)), P = marjapilt(mari, r), s = (r + 2) * 2; Array.from({ length: Math.max(1, n) }, (_, i) => { const d = R * 1.8 * Math.sqrt(n < 2 ? 0 : i + .35); return [x + Math.cos(i * KETTANURK) * d, y + Math.sin(i * KETTANURK) * d * .9]; }).sort((a, b) => a[1] - b[1]).forEach(([a, b]) => c.drawImage(P, a - s / 2, b - s / 2, s, s)); }
  });
  const [x, y] = punkt2(on), d = R * 1.8 * Math.sqrt(Math.max(1, on[mari] / yks)) + R * .6, k = m ? 13 : W > 1500 ? 21 : 17, w = laius(on.n, k, 800) / 2 + 6, sx = servas(x, w), sy = laes(y, y - d - (m ? 7 : 11), vaba().y + k); KATE = []; hoia(on.n, x, y);
  mahub(sx, sy, w * 2, k + 4); silt(on.n, sx, sy, { k, p: 800, v: '#ffd0a6', s: '#0b0f2d' });
  for (const [n, E, N] of LINNAD) { const [a, b] = lestis(E, N), s = m ? 12 : 14, u = laius(n, s) / 2 + 4; if (Math.hypot(a - x, b - y) < d + 34) continue; if (pisisilt(n, servas(a, u), b - 8, { k: s, v: '#dfe6fb', s: '#0b0f2d' })) { c.fillStyle = '#dfe6fb'; c.beginPath(); c.arc(a, b, 2.6, 0, 7); c.fill(); } }
  vallanimed(on.n);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('marjad'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  A = a.read.map(([n, M, m, p, j]) => ({ n, M, m, p, j, V: VALD.find(v => v.n === n) })); seis = a.kuni;
  const siin = (x, y) => { const v = valdSiin(x, y); return v && A.find(q => q.V === v); }; L = lava(joonista, { elav: false, klops: (x, y) => { const q = siin(x, y); if (q) { valitud = q.n; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(siin(e.clientX, e.clientY))); laePind(L.uuesti); naita();
  ajalugu.lisa.v = [() => valitud, v => { valitud = v || null; naita(); }]; $('info').onclick = e => { const b = e.target.closest('[data-mari], [data-viis], [data-v]'); if (!b) return; const { mari: k, viis: w, v } = b.dataset; if (k) { mari = k; valitud = null; } else if (w) { viis = w; valitud = null; } else valitud = A[v].n; naita(); };
})();
