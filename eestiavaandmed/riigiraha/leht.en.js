// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Valitsemissektori kulud valdkondade kaupa, sada eurot kümnes purgis. Fail riigiraha.json (tooriistad/avaandmed/raha.py)
let T, KOKKU, A0, A1, aasta, vald = '10', riba, L;
// Valdkonna number: [nimi, nimi purgi all, nimi telefonis, { osa number: nimi }]
const VALD = {
  '10': ['Pensions and benefits', 'Pensions, benefits', 'Pensions', { '10.1': 'Sickness and disability', '10.2': 'Old age', '10.3': 'Survivors’ pensions', '10.4': 'Family and children', '10.5': 'Unemployment' }],
  '07': ['Health care', 'Health', 'Health', { '07.1': 'Medicines and medical aids', '07.2': 'Care outside hospital', '07.3': 'Hospitals' }],
  '09': ['Education', 'Education', 'Education', { '09.1': 'Kindergarten and primary school', '09.2': 'Secondary education', '09.4': 'Higher education' }],
  '04': ['Roads and economy', 'Roads, economy', 'Roads', { '04.2': 'Farming, forests and fish', '04.3': 'Fuel and energy', '04.5': 'Transport and roads' }],
  '02': ['Defence', 'Defence', 'Defence', { '02.1': 'Military defence', '02.3': 'Military aid abroad' }],
  '01': ['Running the state', 'Government', 'State', { '01.1': 'Parliament, government and agencies', '01.3': 'General services', '01.4': 'Basic research', '01.7': 'Interest on public debt' }],
  '03': ['Police and rescue', 'Safety', 'Police', { '03.1': 'Police', '03.2': 'Rescue service', '03.3': 'Courts', '03.4': 'Prisons' }],
  '08': ['Culture and sport', 'Culture, sport', 'Culture', { '08.1': 'Sport and leisure', '08.2': 'Culture', '08.3': 'Public broadcasting and publishing' }],
  '05': ['Environment', 'Environment', 'Nature', { '05.1': 'Waste', '05.2': 'Waste water', '05.4': 'Nature conservation' }],
  '06': ['Housing and street lights', 'Housing', 'Housing', { '06.1': 'Housing', '06.3': 'Water supply', '06.4': 'Street lighting' }]
}, V = ['10', '07', '09', '04', '02', '01', '03', '08', '05', '06'];
const sajast = k => (T[k]?.[aasta - A0] || 0) / KOKKU[aasta - A0] * 100, euro = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/^-?/, s => s + '€'); let F;
function naita() {
  F = sajaks(V.map(sajast)); const n = F[V.indexOf(vald)], [nimi, , , osad] = VALD[vald]; $('pealkiri').textContent = `${nimi}: ${n} ${n === 1 ? 'euro' : 'euros'} out of every hundred`; $('alapealkiri').textContent = `That is how much of every hundred euros of public money was spent on this in ${aasta}. Total spending was ${k1(KOKKU[aasta - A0] / 1000)} billion euros.`;
  const D = Object.keys(osad).map(k => [sajast(k), osad[k]]), muu = sajast(vald) - D.reduce((s, q) => s + q[0], 0); D.sort((a, b) => b[0] - a[0]); if (muu > .005) D.push([muu, 'Other']);
  sisuks(`<h2>Where do a hundred euros go? <small>Euros out of every hundred in ${aasta}</small></h2><p class="mut">Choose a row or tap a jar.</p>${tulbaread(V.map((k, i) => [sajast(k), VALD[k][0], `€${F[i]}`, k]).sort((a, b) => b[0] - a[0]), 'k', vald)}<h2>${nimi} in detail</h2>${faktid(D.map(([v, a]) => [a, euro(v)]))}<p class="mut">Euros out of every hundred euros of public money, ${aasta}.</p>`);
  L?.nimi(`Ten jars with coins, ${aasta}. ${V.map((k, i) => `${VALD[k][0]}: €${F[i]}`).join(', ')}.`); L?.uuesti();
}
const M = []; let KOHAD = [];
function joonista() {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#151a42'); G.addColorStop(.7, '#33295f'); G.addColorStop(1, '#46305e'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, r.y + r.h * .4, r.w * .62, '#ffb56b', .16);
  const rh = r.h / 2, w = r.w / 5, jw = Math.min(w * .8, rh * .62), jh = rh * (m ? .66 : .7), ka = piir(30, 46, jw * .2); let liigub = false; KOHAD = [];
  V.forEach((k, i) => {
    const x = r.x + w * (i % 5 + .5), yb = r.y + rh * ((i / 5 | 0) + 1) - rh * (m ? .17 : .15), on = k === vald, n = lahene(M, i, F[i], .1), u = [jw * .14, jw * .14, jw * .2, jw * .2]; if (Math.abs(n - F[i]) > .05) liigub = true; KOHAD.push([x - w / 2, yb - jh - rh * .12, x + w / 2, yb + rh * .16, k]);
    if (on) hele(x, yb - jh / 2, jw * 1.05, '#ff9a5c', .42); kast(x - jw * .62, yb + jh * .02, jw * 1.24, m ? 3 : 6, 3, '#7d574f'); kast(x - jw / 2, yb - jh, jw, jh, u, 'rgba(190,214,255,.12)');
    const cw = jw * .9 / 4, ch = Math.min(cw * .62, jh * .9 / 10.4), v = on ? '#ffb469' : '#e9c66e'; for (let j = 0; j < Math.round(n); j++) {
      const ro = j / 4 | 0, sx = x - jw * .45 + cw * (j % 4 + .5) + (ro % 2 ? cw * .07 : -cw * .07), sy = yb - jh * .04 - ch * (ro + .5), munt = (y, a, b) => { c.beginPath(); c.ellipse(sx, y, a, b, 0, 0, 7); };
      c.fillStyle = segu(v, '#5a3410', .5); munt(sy + ch * .2, cw * .47, ch * .44); c.fill(); c.fillStyle = v; munt(sy - ch * .06, cw * .47, ch * .42); c.fill(); c.strokeStyle = 'rgba(255,250,225,.7)'; c.lineWidth = m ? .6 : 1.2; munt(sy - ch * .06, cw * .32, ch * .27); c.stroke();
    }
    c.strokeStyle = on ? 'rgba(255,220,190,.95)' : 'rgba(205,222,255,.55)'; c.lineWidth = m ? 1.4 : 2.4; c.beginPath(); c.roundRect(x - jw / 2, yb - jh, jw, jh, u); c.stroke(); kast(x - jw * .46, yb - jh - (m ? 5 : 10), jw * .92, m ? 7 : 14, 3, on ? '#c86a35' : '#6d6aa8');
    c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineCap = 'round'; c.lineWidth = m ? 1.6 : 3.4; c.beginPath(); c.moveTo(x - jw * .37, yb - jh * .86); c.lineTo(x - jw * .37, yb - jh * .62); c.stroke();
    silt(`€${F[i]}`, x, yb - jh + (m ? 19 : 1.2 * ka), { k: m ? 17 : ka, p: 800, v: on ? '#ffe0c4' : '#fff', s: '#2a2354' }); silt(VALD[k][m ? 2 : 1], x, yb + (m ? 18 : 22 + ka / 3), { k: m ? Math.min(13, w * .19) : Math.min(24, w * .097), p: on ? 800 : 600, v: on ? '#ffd3b3' : '#dfe3fb', s: '#2a2354', l: 3 });
  });
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('riigiraha'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); KOKKU = a.kokku; A0 = a.algus; aasta = A1 = A0 + KOKKU.length - 1; F = sajaks(V.map(sajast)); const mis = (x, y) => KOHAD.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3])?.[4], sea = k => { vald = k; naita(); };
  L = lava(joonista, { elav: false, klops: (x, y) => { const k = mis(x, y); if (k) sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2005, 2015, A1].map(v => [v, `${v}`]), mangi: 3, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) sea(b.dataset.k); };
})();
