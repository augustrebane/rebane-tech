// Valitsemissektori kulud valdkondade kaupa, sada eurot kümnes purgis. Fail riigiraha.json (tooriistad/avaandmed/raha.py)
let T, KOKKU, A0, A1, aasta, vald = '10', riba, L;
// Valdkonna number: [nimi, nimi purgi all, nimi telefonis, { osa number: nimi }]
const VALD = {
  '10': ['Pensionid ja toetused', 'Pensionid, toetused', 'Pensionid', { '10.1': 'Haigus ja puue', '10.2': 'Vanadus', '10.3': 'Toitja kaotus', '10.4': 'Pere ja lapsed', '10.5': 'Töötus' }],
  '07': ['Tervishoid', 'Tervis', 'Tervis', { '07.1': 'Ravimid ja abivahendid', '07.2': 'Ravi väljaspool haiglat', '07.3': 'Haiglad' }],
  '09': ['Haridus', 'Haridus', 'Haridus', { '09.1': 'Lasteaed ja algkool', '09.2': 'Põhikool ja keskharidus', '09.4': 'Kõrgharidus' }],
  '04': ['Teed ja majandus', 'Teed, majandus', 'Teed', { '04.2': 'Põllumajandus, mets ja kala', '04.3': 'Kütus ja energia', '04.5': 'Transport ja teed' }],
  '02': ['Riigikaitse', 'Riigikaitse', 'Kaitse', { '02.1': 'Sõjaline riigikaitse', '02.3': 'Sõjaline välisabi' }],
  '01': ['Riigi juhtimine', 'Juhtimine', 'Juhtimine', { '01.1': 'Riigikogu, valitsus ja ametid', '01.3': 'Üldised teenused', '01.4': 'Alusuuringud', '01.7': 'Riigivõla intressid' }],
  '03': ['Politsei ja päästjad', 'Turvalisus', 'Politsei', { '03.1': 'Politsei', '03.2': 'Päästjad', '03.3': 'Kohtud', '03.4': 'Vanglad' }],
  '08': ['Kultuur ja sport', 'Kultuur, sport', 'Kultuur', { '08.1': 'Sport ja vaba aeg', '08.2': 'Kultuur', '08.3': 'Rahvusringhääling ja kirjastamine' }],
  '05': ['Keskkond', 'Keskkond', 'Keskkond', { '05.1': 'Jäätmed', '05.2': 'Reovesi', '05.4': 'Looduskaitse' }],
  '06': ['Elamud ja tänavavalgus', 'Elamud', 'Elamud', { '06.1': 'Elamud', '06.3': 'Veevarustus', '06.4': 'Tänavavalgustus' }]
}, V = ['10', '07', '09', '04', '02', '01', '03', '08', '05', '06'];
const sajast = k => (T[k]?.[aasta - A0] || 0) / KOKKU[aasta - A0] * 100, euro = v => Number(v).toLocaleString('et-EE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €'; let F;
function naita() {
  F = sajaks(V.map(sajast)); const n = F[V.indexOf(vald)], [nimi, , , osad] = VALD[vald]; $('pealkiri').textContent = `${nimi}: ${n} ${n === 1 ? 'euro' : 'eurot'} sajast`; $('alapealkiri').textContent = `Nii palju kulus selleks ${aasta}. aastal igast sajast riigi eurost. Kokku kulutati ${k1(KOKKU[aasta - A0] / 1000)} miljardit eurot.`;
  const D = Object.keys(osad).map(k => [sajast(k), osad[k]]), muu = sajast(vald) - D.reduce((s, q) => s + q[0], 0); D.sort((a, b) => b[0] - a[0]); if (muu > .005) D.push([muu, 'Muu']);
  sisuks(`<h2>Kuhu läks sada eurot ${aasta}. aastal?</h2><p class="mut">Vali rida või vajuta purgile.</p>${tulbaread(V.map((k, i) => [sajast(k), VALD[k][0], `${F[i]} €`, k]).sort((a, b) => b[0] - a[0]), 'k', vald)}<h2>${nimi} täpsemalt</h2>${faktid(D.map(([v, a]) => [a, euro(v)]))}<p class="mut">Eurot igast sajast riigi eurost ${aasta}. aastal.</p>`);
  L?.nimi(`Kümme purki müntidega, ${aasta}. aasta. ${V.map((k, i) => `${VALD[k][0]}: ${F[i]} €`).join(', ')}.`); L?.uuesti();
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
    silt(`${F[i]} €`, x, yb - jh + (m ? 19 : 1.2 * ka), { k: m ? 17 : ka, p: 800, v: on ? '#ffe0c4' : '#fff', s: '#2a2354' }); silt(VALD[k][m ? 2 : 1], x, yb + (m ? 18 : 22 + ka / 3), { k: m ? Math.min(13, w * .19) : Math.min(24, w * .097), p: on ? 800 : 600, v: on ? '#ffd3b3' : '#dfe3fb', s: '#2a2354', l: 3 });
  });
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('riigiraha'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); KOKKU = a.kokku; A0 = a.algus; aasta = A1 = A0 + KOKKU.length - 1; F = sajaks(V.map(sajast)); const mis = (x, y) => KOHAD.find(q => x > q[0] && x < q[2] && y > q[1] && y < q[3])?.[4], sea = k => { vald = k; naita(); };
  L = lava(joonista, { elav: false, klops: (x, y) => { const k = mis(x, y); if (k) sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Aasta', tekst: v => `${v}`, margid: [A0, 2005, 2015, A1].map(v => [v, `${v}`]), mangi: 3, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) sea(b.dataset.k); };
})();
