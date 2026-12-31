// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui paljud kannavad pimedas helkurit: küsitluse vastused iga kahe aasta kohta. Fail helkur.json (tooriistad/avaandmed/tervishoid.py)
let T, A0, A1, ryhm = 'Mehed ja naised', aasta, riba, L;
const KES = { 'Mehed ja naised': 'people', Mehed: 'men', Naised: 'women' }, VASTUS = [['Almost always', '#ffe9a8'], ['Sometimes', '#8fa2d8'], ['Never', '#56629c'], ['Do not go out in the dark', '#ffffff00']], kriips = s => s.replace('-', '–'), osad = a => sajaks(T[ryhm].find(q => q[0] === a).slice(1));
function naita() {
  const n = osad(aasta), e = osad(A0), vanus = /\d/.test(ryhm) ? kriips(ryhm) : '16–64';
  $('pealkiri').textContent = `${n[0]} in 100 ${KES[ryhm] || 'people'} almost always wear a reflector in the dark`; $('alapealkiri').textContent = `This is what people aged ${vanus} said in ${aasta}.${aasta === A0 ? '' : ` In ${A0} it was ${e[0]} in 100.`}`;
  sisuks(`<h2>How often do people wear a reflector in the dark?</h2>${faktid(VASTUS.map(([t, v], i) => [`<i style="--v:${v}"></i>${t}`, `${n[i]} in 100`]))}${valik('r', Object.keys(T).map(k => [k, k === 'Mehed ja naised' ? 'All' : { Mehed: 'Men', Naised: 'Women' }[k] || kriips(k)]), ryhm, 'Who answered')}<h2>How many people almost always wear a reflector?</h2><div id="graafik"></div>`);
  aastagraaf($('graafik'), { algus: A0, samm: 2, V: T[ryhm].map(q => q[1]), esile: aasta, nimi: 'Almost always wear a reflector', loe: v => `${komaga(v)}%`, vali: a => riba.sea(a) }); L?.nimi(`A hundred people on a dark road, ${aasta}: ${VASTUS.map(([t], i) => `${t.toLowerCase()} ${n[i]}`).join(', ')}.`); L?.uuesti();
}
const JOPE = ['#7f8fd0', '#c98a7a', '#6fa8a0', '#b59ad0', '#c9b27a', '#8a9ab8'];
function joonista(t) {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#060922'); G.addColorStop(.55, '#0f1740'); G.addColorStop(1, '#0a0f2c'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.globalAlpha = .45; for (const [x, y, q] of TAHED) { c.beginPath(); c.arc(x * W, y * (r.y + r.h * .22), q * .8, 0, 7); c.fill(); } c.globalAlpha = 1;
  const y0 = r.y + r.h * .2; c.fillStyle = '#101a48'; c.beginPath(); c.moveTo(0, H); for (let i = 0, x = 0; x < W + 30; i++, x += m ? 15 : 30) { const h = (m ? 22 : 58) * (.5 + .5 * (i * .618 % 1)); c.lineTo(x, y0 + 4); c.lineTo(x + (m ? 7 : 15), y0 - h); c.lineTo(x + (m ? 14 : 28), y0 + 4); } c.lineTo(W + 40, H); c.fill();
  // Autotuled liiguvad üle inimeste edasi-tagasi
  const x0 = r.x + r.w / 2, bx = r.x + r.w * (.08 + .84 * (rahulik.matches ? .5 : .5 - .5 * Math.cos(t / 2600))), by = r.y + r.h * .62, G2 = c.createLinearGradient(0, y0, 0, H); G2.addColorStop(0, '#131b45'); G2.addColorStop(1, '#1c2553'); c.fillStyle = G2; c.fillRect(0, y0 + 3, W, H);
  const K = c.createRadialGradient(0, 0, 0, 0, 0, r.w * .34); K.addColorStop(0, 'rgba(255,240,196,.34)'); K.addColorStop(.55, 'rgba(210,205,205,.13)'); K.addColorStop(1, 'rgba(120,130,190,0)'); c.save(); c.translate(bx, by); c.scale(1, r.h * .52 / (r.w * .34)); c.fillStyle = K; c.beginPath(); c.arc(0, 0, r.w * .34, 0, 7); c.fill(); c.restore(); if (!T) return;
  const n = osad(aasta), y9 = r.y + r.h * .985, yA = r.y + r.h * (m ? .3 : .33); for (let rida = 0; rida < 5; rida++) {
    const f = rida / 4, w = r.w * (.82 + .17 * f) / 20.4, h0 = Math.min(w * (m ? 3 : 2.9), (y9 - yA) / 4 * (m ? 1.02 : .94)) * (.86 + .14 * f), y = yA + (y9 - yA) * (f * .94 + f * f * .06);
    for (let k = 0; k < 20; k++) {
      const i = rida * 20 + k, q = SADA[i], o = q < n[0] ? 0 : q < n[0] + n[1] ? 1 : q < n[0] + n[1] + n[2] ? 2 : 3, z = TERAD[i], x = x0 + (k - 9.5 + (rida % 2 ? .24 : -.24) + (z[0] - .5) * .22) * w, h = h0 * (.86 + .18 * z[1]), v = piir(0, 1, 1.12 - Math.hypot((x - bx) / (r.w * .34), (y - h * .5 - by) / (r.h * .52)));
      if (o === 3) { c.globalAlpha = .55; c.strokeStyle = '#8794d6'; c.lineWidth = 1.3; c.setLineDash([2, 3]); c.beginPath(); c.arc(x, y - h * .88, h * .085, 0, 7); c.stroke(); c.beginPath(); c.roundRect(x - h * .13, y - h * .76, h * .26, h * .44, h * .08); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; continue; }
      const tume = segu('#0b1033', '#3d4676', v * .75); c.fillStyle = tume; c.fillRect(x - h * .085, y - h * .36, h * .072, h * .35); c.fillRect(x + h * .013, y - h * .36, h * .072, h * .35); c.fillStyle = segu('#121943', JOPE[i % 6], .1 + v * .5); c.beginPath(); c.moveTo(x - h * .07, y - h * .78); c.quadraticCurveTo(x - h * .15, y - h * .76, x - h * .155, y - h * .3); c.lineTo(x + h * .155, y - h * .3); c.quadraticCurveTo(x + h * .15, y - h * .76, x + h * .07, y - h * .78); c.fill();
      c.fillStyle = segu('#1a2150', '#e8c4a4', .08 + v * .62); c.beginPath(); c.arc(x, y - h * .87, h * .08, 0, 7); c.fill(); c.fillStyle = tume; c.beginPath(); c.arc(x, y - h * .885, h * .086, Math.PI * .98, Math.PI * 2.02); c.fill(); if (o > 1) continue;
      const hx = x + h * .135, hy = y - h * .22, R = h * (o ? .034 : .058); c.strokeStyle = 'rgba(230,236,255,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(hx - h * .02, y - h * .34); c.lineTo(hx, hy - R); c.stroke(); if (!o) hele(hx, hy, h * (.15 + .15 * v), '#ffe9a8', .4 + .45 * v); c.globalAlpha = o ? .55 + .35 * v : .85 + .15 * v; c.fillStyle = o ? '#a9b8ea' : '#fff8d8'; c.beginPath(); c.moveTo(hx, hy - R * 1.35); c.lineTo(hx + R, hy); c.lineTo(hx, hy + R * 1.35); c.lineTo(hx - R, hy); c.fill(); c.globalAlpha = 1;
    }
  }
  silt(aasta, x0, r.y + (m ? 22 : 52), { k: m ? 26 : 46, p: 800, s: '#060922' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('helkur'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); const Q = T[ryhm]; A0 = Q[0][0]; aasta = A1 = Q.at(-1)[0]; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, samm: 2, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2000, 2010, A1].map(v => [v, `${v}`]), mangi: 4, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { ryhm = b.dataset.r; naita(); } };
})();
