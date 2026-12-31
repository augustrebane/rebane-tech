// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui vanalt ja mis kuus abiellutakse. Fail pulmad.json (tooriistad/avaandmed/rahvas.py), rida on [aasta, abiellus paare, lahutas paare, pruudi ja peigmehe keskmine vanus, [abielud 12 kuu kaupa]]
let P, j, vaade = 'vanus', L, riba; const nait = {}, LILL = 50;      // LILL: mitu paari on üks lill
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], LUHI = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'Sept', 'October', 'Nov', 'Dec'];
const KUUS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], suur = s => s[0].toUpperCase() + s.slice(1);
function naita() {
  const [y, n, lahku, pruut, peig, M] = P[j], [y0, , , e0, p0] = P[0], mx = M.indexOf(Math.max(...M)), mn = M.indexOf(Math.min(...M));
  if (vaade === 'vanus') {
    $('pealkiri').textContent = `In ${y} the average bride was ${k1(pruut)} years old and the groom ${k1(peig)}`;
    $('alapealkiri').textContent = `This is the average age at first marriage. ${j ? `In ${y0} the bride was ${k1(e0)} and the groom ${k1(p0)}.` : 'Drag the slider to see how the age has changed.'}`;
  } else { $('pealkiri').textContent = `${KUUS[mx]} had the most weddings in ${y}`; $('alapealkiri').textContent = `${nf(M[mx])} couples married in ${KUUS[mx]} and the fewest, ${nf(M[mn])}, in ${KUUS[mn]}. Each flower stands for ${LILL} couples.`; }
  sisuks(`${valik('v', [['vanus', 'Age'], ['kuu', 'Month']], vaade, 'What to show')}<h2>Marriages and divorces in ${y}</h2>${faktid([['Married', `${nf(n)} couples`], ['Divorced', `${nf(lahku)} couples`], ...(vaade === 'vanus' ? [['Most weddings', KUUS[mx]]] : [['Average age of the bride', `${k1(pruut)} years`], ['Average age of the groom', `${k1(peig)} years`]])])}`);
  L?.nimi(`${vaade === 'vanus' ? 'A bride and a groom stand on a line of age.' : 'Twelve wreaths of flowers, one for each month.'} ${$('pealkiri').textContent}.`); L?.uuesti();
}
const paar = {
  pruut(x, y, h) {
    taida('#fff8ee', () => { c.moveTo(x - h * .07, y - h * .64); c.quadraticCurveTo(x - h * .09, y - h * .4, x - h * .3, y); c.lineTo(x + h * .24, y); c.quadraticCurveTo(x + h * .1, y - h * .4, x + h * .07, y - h * .64); });
    taida('rgba(255,255,255,.5)', () => { c.moveTo(x - h * .02, y - h * .95); c.quadraticCurveTo(x - h * .3, y - h * .6, x - h * .38, y - h * .02); c.lineTo(x - h * .2, y - h * .02); c.quadraticCurveTo(x - h * .16, y - h * .6, x + h * .04, y - h * .94); });
    ketas(x, y - h * .79, h * .115, '#f2c7a5'); taida('#7a4a2c', () => { c.arc(x, y - h * .81, h * .12, 3, 6.6); c.quadraticCurveTo(x + h * .03, y - h * .88, x - h * .12, y - h * .76); }); ketas(x + h * .13, y - h * .44, h * .065, '#ff8d7a'); ketas(x + h * .1, y - h * .48, h * .045, '#ffd08a'); ketas(x + h * .17, y - h * .48, h * .045, '#fff');
  },
  peig(x, y, h) {
    kast(x - h * .13, y - h * .66, h * .26, h * .38, h * .06, '#4a55a8'); c.fillStyle = '#39438c'; c.fillRect(x - h * .115, y - h * .32, h * .105, h * .32); c.fillRect(x + h * .01, y - h * .32, h * .105, h * .32); taida('#fff', () => { c.moveTo(x - h * .05, y - h * .66); c.lineTo(x + h * .05, y - h * .66); c.lineTo(x, y - h * .46); });
    taida('#e0621c', () => { c.moveTo(x - h * .05, y - h * .64); c.lineTo(x + h * .05, y - h * .585); c.lineTo(x + h * .05, y - h * .64); c.lineTo(x - h * .05, y - h * .585); }); ketas(x, y - h * .79, h * .115, '#f2c7a5'); taida('#4b3324', () => c.arc(x, y - h * .82, h * .12, 3.2, 6.2));
  }
};
/** Elutee: pruut ja peigmees seisavad oma vanuse kohal, esimese aasta paar on tuhm. */
function elutee(t, r, m) {
  const [y0, , , e0, p0] = P[0], [y, , , e, p] = P[j], a = lahene(nait, 'e', e), b = lahene(nait, 'p', p), gy = r.y + r.h - (m ? 44 : 90), x0 = r.x + (m ? 14 : 50), w = r.w - (m ? 28 : 100), px = u => x0 + (u - 20) / 14 * w, h = Math.min(r.h * .52, w * .5, m ? 170 : 380);
  const kett = u => r.y + (m ? 16 : 40) + Math.sin(u * Math.PI * 3) ** 2 * (m ? 20 : 44), kx = u => r.x - 10 + (r.w + 20) * u; kriips('rgba(255,236,200,.35)', 1.2, () => { for (let i = 0; i <= 60; i++) c.lineTo(kx(i / 60), kett(i / 60)); });
  for (let i = 1; i < 24; i++) { const x = kx(i / 24), q = kett(i / 24) + (m ? 5 : 9); hele(x, q, m ? 13 : 24, '#ffd08a', .35 + .2 * Math.sin(t / 600 + i)); ketas(x, q, m ? 2.4 : 4, '#ffe6b0'); }
  const g = c.createLinearGradient(0, gy - 10, 0, H); g.addColorStop(0, '#46336f'); g.addColorStop(1, '#241f52'); c.fillStyle = g; c.beginPath(); c.ellipse(r.x + r.w / 2, gy + H * .5, r.w * 1.2, H * .5 + 8, 0, 0, 7); c.fill();
  for (let u = 20; u <= 34; u++) { const s = u % 2 === 0; kriips(s ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.28)', s ? 2 : 1.2, () => { c.moveTo(px(u), gy); c.lineTo(px(u), gy + (s ? m ? 8 : 14 : m ? 5 : 8)); }); if (s) kiri(u, px(u), gy + (m ? 22 : 36), m ? 12.5 : 18, '#d9defa'); } kiri('age in years', x0 + w / 2, gy + (m ? 38 : 64), m ? 12.5 : 17, '#c3b8e6', 500);
  if (y !== y0) { c.globalAlpha = .3; paar.pruut(px(e0), gy, h * .62); paar.peig(px(p0), gy, h * .62); c.globalAlpha = 1; silt(`${y0}`, px((e0 + p0) / 2), gy - h * .62 - (m ? 2 : 4), { k: m ? 12 : 17, v: '#c3b8e6', s: '#2b2560' }); }
  paar.peig(px(b), gy, h); paar.pruut(px(a), gy, h * .96); const k = m ? 17 : 30; silt(k1(e), px(a) - (m ? 6 : 10), gy - h * .96 - (m ? 3 : 6), { k, p: 800, v: '#ffd0b8', s: '#241f52' }); silt(k1(p), px(b) + (m ? 8 : 14), gy - h - (m ? 3 : 6), { k, p: 800, v: '#bccbff', s: '#241f52' });
  if (rahulik.matches && Math.abs(a - e) + Math.abs(b - p) > .02) L.uuesti();
}
const lill = (x, y, r, v) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566 + x; ketas(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .52, v); } ketas(x, y, r * .36, '#ffe9a8'); };
/** Kaksteist pärga, iga lill on 50 paari. */
function parjad(t, r, m) {
  const M = P[j][5], mx = M.indexOf(Math.max(...M)), [n, q] = !m && r.w > r.h * 2 ? [6, 2] : [4, 3], cw = r.w / n, ch = r.h / q, R = Math.min(cw, ch) * .36, V = ['#ff9a5c', '#f7b7c9', '#fff2dc', '#c9a4ec'];
  M.forEach((v, i) => {
    const x = r.x + cw * (i % n + .5), y = r.y + ch * ((i / n | 0) + .47), on = i === mx, rr = R * .8, lilli = Math.round(v / LILL), g = juhus(i + 7); kriips(on ? '#6fa56c' : '#486b62', m ? 2 : 4, () => c.arc(x, y, rr, 0, 7));
    for (let k = 0; k < lilli; k++) { const a = k / lilli * 6.283 - 1.57 + Math.sin(t / 1800 + i) * .02, z = rr + (g() - .5) * R * .26; lill(x + Math.cos(a) * z, y + Math.sin(a) * z, R * .165 * (.9 + g() * .3), on ? V[k % 3] : segu(V[k % 4], '#3a3270', .28)); }
    kiri(nf(v), x, y + (m ? 6 : 9), m ? 15.5 : 26, on ? '#ffd0a6' : '#fff', 800); kiri((m ? LUHI : KUUD)[i], x, y + R + (m ? 19 : 30), m ? 12.5 : 18, on ? '#ffd0a6' : '#d9defa', on ? 800 : 600);
  });
}
function joonista(t) { taevas(t, ['#0f1238', '#2b2560', '#6a4276']); if (P) (vaade === 'vanus' ? elutee : parjad)(t, vaba(), MOB()); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { d = await andmed('pulmad'); } catch (e) { return viga($('info'), e); }
  P = d.read; const A0 = P[0][0], A1 = P.at(-1)[0]; j = P.length - 1; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 1990, 2010, A1].map(v => [v, `${v}`]), mangi: 6, muutus: v => { j = v - A0; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { vaade = b.dataset.v; naita(); } }; naita();
})();
