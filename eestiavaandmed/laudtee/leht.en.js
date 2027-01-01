// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Laudtee: kõnnid mööda laudteed ja iga silt näitab, kus üks laudtee lõpeb. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py), pikkused RMK kirjeldustest
let A, R, v = 22, riba, L; const seis = {}, pikkus = k => k < 1 ? `${nf(k * 1000)}\u00a0m` : rajakm(k), MAX = 50;
// Puud ja laukad raja kõrval: [sügavus, külg, laius, kas puu, kõrgus]
const RABA = (() => { const j = seeme(77); return Array.from({ length: 46 }, () => [j() * 4, (j() < .5 ? -1 : 1) * (1.5 + j() * 7), .5 + j() * 1.3, j() < .56, .5 + j() * .8]); })();
function naita() {
  const d = v / 10, P = A.filter(q => q.k > d + 1e-9), q = R.find(q => q.k >= d - 1e-9) || R.at(-1), n = P.length; $('pealkiri').textContent = d >= 5 ? `The longest boardwalk is ${rajakm(5)} long` : d ? `${n} ${jagu(n, 'trail has a boardwalk', 'trails have a boardwalk')} longer than ${pikkus(d)}` : `How long is a bog boardwalk?`; $('alapealkiri').textContent = 'Keep walking. Each sign shows where one boardwalk ends.';
  sisuks(`<h2>Next sign</h2>${faktid(q.n.slice(0, 1).map(u => [`${u.n}, ${esc(u.kus)}`, pikkus(q.k)]))}${metsalink('matk', `|||${q.n[0].rada}`, 'See the trail on the map')}<h2>All boardwalks <small>Length of the boardwalk on each trail</small></h2>${tulbaread(A.map((u, j) => [u.k, u.n, pikkus(u.k), j]), 'i', q.k === d ? A.indexOf(q.n[0]) : -1)}`);
  L?.nimi(`A boardwalk across a bog. You have walked ${rajakm(d)}. Next sign: ${q.n.map(u => u.n).join(' and ')}, ${pikkus(q.k)}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(), siht = v / 10, d = lahene(seis, 'd', siht, .14), hy = r.y + r.h * (m ? .3 : .34), cx = r.x + r.w * .5, F = (H * (m ? .9 : 1.05) - hy) * .62, koht = (x, z) => [cx + x * F * .42 / z, hy + F / z]; if (Math.abs(d - siht) > .002) L.uuesti(); else seis.d = siht;
  taevas(t, ['#0b0f2d', '#2b2a62', '#7a5378']); hele(cx + r.w * .28, hy - r.h * .06, m ? 70 : 170, '#ffb27a', .5); metsariba(hy + 3, m ? 20 : 44, '#171d4c', 9, c, 0, W, .3); const g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#4a3f5f'); g.addColorStop(.4, '#3b3c55'); g.addColorStop(1, '#23284a'); c.fillStyle = g; c.fillRect(0, hy, W, H - hy);
  const P = []; for (const q of RABA) for (const k of [0, 1, 2]) { const z = ((q[0] - d * 1.9) % 4 + 4) % 4 + .35 + k * 4; if (z < 11) P.push([z, q]); } P.sort((a, b) => b[0] - a[0]);
  for (const [z, [, px, lai1, puu]] of P) if (!puu) { const [x, y] = koht(px, z), w = lai1 * F * .5 / z; if (z < .5) c.globalAlpha = (z - .35) / .15; c.fillStyle = '#7f8fd0'; c.beginPath(); c.ellipse(x, y, w, w * .2, 0, 0, 7); c.fill(); c.fillStyle = '#b9a6cf'; c.beginPath(); c.ellipse(x + w * .1, y - w * .03, w * .7, w * .1, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
  // Laudtee ise
  c.fillStyle = '#6d5646'; c.beginPath(); [[-.62, .3], [.62, .3], [.62, 14], [-.62, 14]].forEach((q, i) => i ? c.lineTo(...koht(...q)) : c.moveTo(...koht(...q))); c.fill(); for (let i = 0; i < 150; i++) { const z = .3 + ((i * .085 - d * 6.3) % 12.75 + 12.75) % 12.75; if (z > 9) continue; const [x0, y0] = koht(-.58, z), [x1] = koht(.58, z), [, y2] = koht(0, z + .062); c.fillStyle = segu('#d2ad86', '#7a6a78', Math.min(1, z / 7)); c.fillRect(x0, y2, x1 - x0, Math.max(.6, y0 - y2)); }
  const S = R.map((q, i) => [.62 + (q.k - d) * 2.6, q, i]).filter(q => q[1].k >= d - .02); for (const [z, q] of P) if (q[3]) S.push([z, q, -1]); S.sort((a, b) => b[0] - a[0]);
  // Sildid paneme paika lähemast alates; kaugem silt tõuseb nii kõrgele, et lähemat ei kata
  const M = new Map(), B = []; for (const [z, q, i] of [...S].reverse()) {
    if (i < 0) continue; const s = i % 2 ? 1 : -1, [x, y] = koht(s * .82, z), k = Math.min(m ? 13 : 25, F * (m ? .19 : .13) / z); if (k < (m ? 6.5 : 9)) continue; const w = Math.max(...q.n.map(u => laius(u.n, k, 700)), laius(pikkus(q.k), k * 1.25, 800)) + k * 1.3, h = k * (1.75 + q.n.length * 1.25), a = s > 0 ? Math.min(x - k * .5, r.x + r.w - w) : Math.max(x + k * .5 - w, r.x); let b = Math.min(y - F * .86 / z - h * .5, r.y + r.h - h - 8);
    for (let g = 0; g < 9; g++) { const o = B.find(o => a < o[2] + 4 && a + w > o[0] - 4 && b < o[3] + 4 && b + h > o[1] - 4); if (!o) break; b = o[1] - h - 6; } if (b < r.y - 4) continue; B.push([a, b, a + w, b + h]); M.set(q, { x, y, k, w, h, a, b });
  }
  for (const [z, q, i] of S) {
    if (i < 0) { const [x, y] = koht(q[1], z); if (z < .6) c.globalAlpha = Math.max(0, (z - .35) / .25); kuusk(x, y, q[4] * F * .5 / z, '#1f2b52'); c.globalAlpha = 1; continue; } const e = M.get(q); if (!e) continue; const { x, y, k, w, h, a, b } = e;
    ruutkast(x - k * .16, b + h * .5, k * .32, y - b - h * .5, 1, '#8a6a50'); ruutkast(a, b, w, h, k * .4, '#e9d3b4'); c.strokeStyle = '#8a6a50'; c.lineWidth = k * .09; c.stroke(); silt(pikkus(q.k), a + w / 2, b + k * 1.35, { k: k * 1.25, p: 800, v: '#a8430a', l: 0 }); q.n.forEach((u, j) => silt(u.n, a + w / 2, b + k * (2.55 + j * 1.22), { k, v: '#33234a', l: 0 }));
  }
}
metsaleht(async () => (await metsaandmed('metsafaktid'))[0], D => {
  A = D.laudteed.map(([nr, n, k, kus, rada]) => ({ nr, n, k, kus, rada })).sort((a, b) => b.k - a.k); R = []; for (const u of [...A].reverse()) { const q = R.at(-1); if (q?.k === u.k) q.n.push(u); else R.push({ k: u.k, n: [u] }); }
  L = lava(joonista, { elav: false }); riba = ajariba({ min: 0, max: MAX, v, nimi: 'How many kilometres you have walked', tekst: x => rajakm(x / 10), silt: x => rajakm(x / 10), margid: [0, 1, 2, 3, 4, 5].map(k => [k * 10, `${k} km`]), mangi: 3.5, muutus: x => { v = x; naita(); } }); naita();
}, { nupp: d => { if (d.i) riba.sea(Math.round(A[+d.i].k * 10)); } });
