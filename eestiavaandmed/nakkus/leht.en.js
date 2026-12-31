// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Registreeritud nakkushaiguste juhud aastate kaupa. Mumps ja läkaköha on lehel vaktsiin. Fail nakkus.json (tooriistad/avaandmed/tervishoid.py)
let T, A0, A1, haigus = 'Scarlet fever', aasta, riba, L;
// [millesse haigestuti, värv, kas lapsi vaktsineeritakse riikliku kava järgi]
const TEAVE = { 'Scarlet fever': ['scarlet fever', '#ff7b72', 0], Chickenpox: ['chickenpox', '#c9a4ff', 0], Rubella: ['rubella', '#7fe0c4', 1], 'Hepatitis B': ['acute hepatitis B', '#ffb35c', 1] }, IK = { Punetised: 'Rubella', 'B-viirushepatiit': 'Hepatitis B', Sarlakid: 'Scarlet fever', 'Tuulerõuged': 'Chickenpox' };
const inimest = v => v === 1 ? '1 person' : `${nf(v)} people`, juhtu = v => v === 1 ? '1 case' : `${nf(v)} cases`, MAHUB = 420, yhik = () => [1, 2, 5, 10, 20, 25, 50, 100].find(u => Math.max(...T[haigus]) / u <= MAHUB) || 200;
function naita() {
  const V = T[haigus], n = V[aasta - A0], mx = Math.max(...V), u = yhik(), [kuhu, , vaktsiin] = TEAVE[haigus]; $('pealkiri').textContent = n ? `In ${aasta}, ${inimest(n)} caught ${kuhu}` : `In ${aasta}, nobody caught ${kuhu}`; $('alapealkiri').textContent = `${n ? 'These are the cases registered in Estonia.' : 'No cases were registered in Estonia.'} Of all years since ${A0}, the highest number was in ${A0 + V.indexOf(mx)}: ${nf(mx)}.`;
  sisuks(`${valik('h', Object.keys(TEAVE).filter(k => T[k]).map(k => [k, k]), haigus, 'Disease')}<h2>${haigus} by year</h2><div id="graafik"></div>${vaktsiin ? '<p>In Estonia children are vaccinated against this disease under the national schedule.</p>' : ''}<p class="mut">Each dot in the picture stands for ${juhtu(u)}.</p>`);
  aastagraaf($('graafik'), { algus: A0, V, esile: aasta, nimi: `${haigus} by year`, loe: juhtu, vali: a => riba.sea(a) }); L?.nimi(`A glass dish with dots. ${haigus}, ${aasta}: ${juhtu(n)}.`); L?.uuesti();
}
const KOHT = Array.from({ length: MAHUB }, (_, i) => { const a = i * 2.399963, q = Math.sqrt((i + .5) / MAHUB) * .9; return [Math.cos(a) * q, Math.sin(a) * q, .7 + i * .618 % 1 * .6]; }), JRK = segamini(MAHUB), TAPP = [];
function joonista(t) {
  const m = MOB(), r = vaba(), G = c.createRadialGradient(r.x + r.w / 2, r.y + r.h * .4, 20, r.x + r.w / 2, r.y + r.h * .5, Math.max(W, H) * .75); G.addColorStop(0, '#24566a'); G.addColorStop(.6, '#143048'); G.addColorStop(1, '#0b1a30'); c.fillStyle = G; c.fillRect(0, 0, W, H); const R = Math.min(r.w, r.h) * .47, x0 = r.x + r.w / 2, y0 = r.y + r.h / 2, ring = q => { c.beginPath(); c.arc(x0, y0, R * q, 0, 7); };
  c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.arc(x0 + R * .05, y0 + R * .09, R * 1.02, 0, 7); c.fill(); c.fillStyle = 'rgba(222,242,248,.3)'; ring(1); c.fill(); const K = c.createRadialGradient(x0 - R * .3, y0 - R * .35, R * .1, x0, y0, R); K.addColorStop(0, '#3f7f8d'); K.addColorStop(1, '#1f5164'); c.fillStyle = K; ring(.93); c.fill();
  if (T) { const v = TEAVE[haigus][1], arv = T[haigus][aasta - A0], n = arv ? Math.max(1, Math.round(arv / yhik())) : 0; c.save(); ring(.93); c.clip(); for (let i = 0; i < MAHUB; i++) { const s = lahene(TAPP, i, +(JRK[i] < n), .14); if (s < .02) continue; const [a, b, z] = KOHT[i], x = x0 + a * R * .95, y = y0 + b * R * .95, q = R * .034 * z * s * (1 + .05 * Math.sin(t / 500 + i)); hele(x, y, q * 2.1, v, .35 * s); c.fillStyle = v; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x - q * .3, y - q * .32, q * .32, 0, 7); c.fill(); } c.restore(); }
  c.strokeStyle = 'rgba(236,250,255,.75)'; c.lineWidth = R * .022; ring(.985); c.stroke(); c.strokeStyle = 'rgba(236,250,255,.35)'; c.lineWidth = R * .012; ring(.93); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineCap = 'round'; c.lineWidth = R * .028; c.beginPath(); c.arc(x0, y0, R * .955, Math.PI * 1.12, Math.PI * 1.36); c.stroke();
  if (!T) return; const k = m ? Math.max(20, R * .2) : R * .16; c.fillStyle = 'rgba(12,34,50,.66)'; c.beginPath(); c.roundRect(x0 - k * 1.6, y0 - k * .74, k * 3.2, k * 1.48, k * .74); c.fill(); silt(aasta, x0, y0 + k * .36, { k, p: 800, s: 'rgba(12,34,50,.3)', l: 2 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('nakkus'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read.map(([k, v]) => [IK[k] || k, v])); A0 = a.algus; aasta = A1 = +a.kuni; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [2000, 2005, 2010, 2015, 2020, A1].filter(v => innerWidth > 359 || v % 10 === 0 || v === A1).map(v => [v, `${v}`]), mangi: 3, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-h]'); if (b) { haigus = b.dataset.h; naita(); } };
})();
