// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahvuspargid kõrvuti: kuus parki ühes mõõtkavas. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py): piirid Keskkonnaportaalist, kohad RMK andmetest
let P, mis = 'a', on, L, KOHAD = []; const seis = {}, MERI = ['Lahemaa', 'Matsalu', 'Vilsandi'], ruutkm = v => `${nf(v)}\u00a0km²`;
// Tunnus → [nupp, arv pildil, 1: väiksem arv enne, pealkiri]
const NAIT = { a: ['Area', q => ruutkm(q.a), -1, q => `${q.n} covers ${ruutkm(q.a)}`], r: ['Trails', q => `${q.r} ${jagu(q.r, 'trail', 'trails')}`, -1, q => `${q.n} has ${q.r} RMK ${jagu(q.r, 'trail', 'trails')}`], l: ['Campfires', q => `${q.l} ${jagu(q.l, 'site', 'sites')}`, -1, q => `${q.n} has ${q.l} campfire ${jagu(q.l, 'site', 'sites')}`], y: ['Age', q => `since ${q.y}`, 1, q => `${q.n} has been a national park since ${q.y}`] };
const jark = () => [...P.keys()].sort((a, b) => (P[a][mis] - P[b][mis]) * NAIT[mis][2]);
function naita() {
  const q = P[on]; $('pealkiri').textContent = NAIT[mis][3](q); $('alapealkiri').textContent = 'Estonia has six national parks. Here they are side by side at the same scale.';
  sisuks(`${valik('m', Object.entries(NAIT).map(([k, v]) => [k, v[0]]), mis, 'What to compare?')}<h2>${q.n} National Park</h2>${faktid([[MERI.includes(q.n) ? 'Area including sea' : 'Area', ruutkm(q.a)], ['National park since', q.y], ['RMK (State Forest) trails', q.r], ['Total length of trails', rajakm(q.km)], ['Campfire sites and campsites', q.l], ['Forest huts and houses', q.m], ['Lookout towers', q.t]])}<h2>All six parks <small>${NAIT[mis][0]}</small></h2>${mis === 'y' ? `<div class="kiibid">${jark().map(j => `<button type="button" data-i="${j}" aria-pressed="${j === on}">${P[j].n}, ${P[j].y}</button>`).join('')}</div>` : tulbaread(jark().map(j => [P[j][mis], P[j].n, NAIT[mis][1](P[j]), j]), 'i', on)}`);
  L?.nimi(`The shapes of six national parks at the same scale. ${jark().map(j => `${P[j].n}: ${NAIT[mis][1](P[j])}`).join('; ')}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(), J = jark(), dw = r.w / 3, dh = (r.h + (m ? 8 : 0)) / 2, all = m ? 36 : 66, mw = Math.max(...P.map(q => q.b[2] - q.b[0])), mh = Math.max(...P.map(q => q.b[3] - q.b[1])), s = Math.min((dw - (m ? 8 : 26)) / mw, (dh - all - (m ? 6 : 20)) / mh); taevas(t, ['#0b0f2d', '#232356', '#51407a']); KOHAD = []; let liigub = false;
  P.forEach((q, i) => {
    const p = J.indexOf(i), o = seis[i] ||= {}, sx = r.x + dw * (p % 3 + .5), sy = r.y + dh * ((p / 3 | 0) + .5), x = lahene(o, 'x', sx, .14), y = lahene(o, 'y', sy, .14), cy = y - all / 2 + 2, mx = (q.b[0] + q.b[2]) / 2, my = (q.b[1] + q.b[3]) / 2, v = i === on; if (Math.abs(x - sx) + Math.abs(y - sy) > .5) liigub = true; KOHAD[i] = [x, y, dw, dh];
    c.beginPath(); for (const K of q.K) { K.forEach(([a, b], j) => j ? c.lineTo(x + (a - mx) * s, cy + (b - my) * s) : c.moveTo(x + (a - mx) * s, cy + (b - my) * s)); c.closePath(); } if (v) { c.shadowColor = METSORANZ; c.shadowBlur = m ? 14 : 30; } c.fillStyle = v ? '#e0762f' : '#5470b8'; c.fill('evenodd'); c.shadowBlur = 0; c.strokeStyle = v ? '#ffd0a6' : '#a9bdf5'; c.lineWidth = m ? .8 : 1.4; c.stroke();
    const ly = y + dh / 2 - all + (m ? 12 : 20), k = m ? 13 : 21; silt(q.n, x, ly, { k, v: '#eef2ff' }); silt(NAIT[mis][1](q), x, ly + (m ? 16 : 28), { k, p: 800, v: v ? '#ffd0a6' : '#c3cdea' });
  }); if (liigub) L.uuesti();
  if (!m) { const w = 200 * s, y = r.y + 4; c.strokeStyle = '#dfe6f5'; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x + r.w - w, y); c.lineTo(r.x + r.w, y); c.stroke(); silt('20 km', r.x + r.w - w - 10, y + 5, { k: 15, p: 600, j: 'right', v: '#dfe6f5' }); }
}
const kus = (x, y) => KOHAD.findIndex(q => Math.abs(q[0] - x) < q[2] / 2 && Math.abs(q[1] - y) < q[3] / 2);
metsaleht(async () => (await metsaandmed('metsafaktid'))[0], D => {
  P = D.pargid.map(([n, a, y, r, l, te, ma, to, km, K]) => { const Q = K.map(q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([x += q[i], y += q[i + 1]]); return o; }), X = Q.flat().map(p => p[0]), Y = Q.flat().map(p => p[1]); return { n, a, y, r, l: l + te, m: ma, t: to, km, K: Q, b: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }; }); on = jark()[0];
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = kus(x, y); if (i >= 0) { on = i; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(kus(e.clientX, e.clientY) >= 0)); naita(); ajalugu.lisa.t = [() => P[on].n, v => { const i = P.findIndex(q => q.n === v); if (i >= 0) { on = i; naita(); } }];
}, { nupp: d => { if (d.m) { mis = d.m; on = jark()[0]; naita(); } else if (d.i) { on = +d.i; naita(); } } });
