// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Igapäevased suitsetajad küsitluse järgi iga kahe aasta kohta. Fail suits.json (tooriistad/avaandmed/tervishoid.py)
let T, A0, A1, ryhm = 'Mehed ja naised', aasta, riba, L;
const RYHMAD = [['Mehed ja naised', 'All', 'people'], ['M\u0065hed', 'Men', 'men'], ['N\u0061ised', 'Women', 'women']], pros = v => `${komaga(v)}%`, rida = a => T[ryhm].find(q => q[0] === a), tipp = () => T[ryhm].reduce((a, b) => b[1] > a[1] ? b : a), mitu = () => T[ryhm].length;
function naita() {
  const q = rida(aasta), mx = tipp(), kes = RYHMAD.find(r => r[0] === ryhm)[2]; $('pealkiri').textContent = `${pros(q[1])} of ${kes} smoked every day`; $('alapealkiri').textContent = `This is what people aged 16–64 said in ${aasta}. ${mx[0] === aasta ? 'It is the highest share since 1990.' : `The highest share was in ${mx[0]}: ${pros(mx[1])}.`}`;
  sisuks(`${valik('r', RYHMAD, ryhm, 'Who answered')}<h2>Answers in ${aasta}</h2>${seisuread([['Smokes every day', q[1], 1], ['Smokes sometimes', q[2]], ['Has quit', q[3]], ['Has never smoked', q[4]]].map(([n, v, on]) => [v, n, pros(v), on]))}<p class="mut">Tap a chimney in the picture to see that year’s answers.</p>`);
  L?.nimi(`Chimneys and smoke, ${A0}–${A1}. In ${aasta}, ${pros(q[1])} of ${kes} smoked every day.`); L?.uuesti();
}
const S = []; function kohad() { const r = vaba(), n = mitu(), w = r.w / n; return { r, w, y0: r.y + r.h * (MOB() ? .86 : .84), X: Array.from({ length: n }, (_, i) => r.x + w * (i + .5)) }; }
function joonista(t) {
  const m = MOB(); if (!T) return taevas(t, ['#1a2350', '#5d4a7d', '#f0a06c'], false); const { r, w, y0, X } = kohad(), G = c.createLinearGradient(0, 0, 0, y0); G.addColorStop(0, '#1a2350'); G.addColorStop(.6, '#5d4a7d'); G.addColorStop(1, '#f0a06c'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w * .82, y0 - 6, r.h * .5, '#ffd9a0', .55);
  c.fillStyle = 'rgba(40,34,82,.75)'; c.beginPath(); c.moveTo(0, H); for (let i = 0, x = 0; x < W + 60; i++, x += m ? 26 : 62) { const h = (m ? 16 : 46) * (.5 + i * .618 % 1); c.lineTo(x, y0 - h); c.lineTo(x + (m ? 13 : 31), y0 - h - (m ? 8 : 22)); c.lineTo(x + (m ? 26 : 62), y0 - h); } c.lineTo(W + 60, H); c.fill();
  const kh = m ? 22 : 54, korgus = r.h * (m ? .6 : .62), f = t / 1300; T[ryhm].forEach((q, i) => {
    const on = q[0] === aasta, x = X[i], hh = lahene(S, i, q[1] / 50 * korgus), y = y0 - kh, kx = u => x + Math.sin(u * 5 - f + i) * w * .13 * u + u * u * w * .2, ra = u => w * (.15 + .24 * Math.sqrt(u) + .045 * u * Math.sin(u * hh / (w * .55) * 2.2 - f * 1.6 + i * 2)), ots = on ? '#ffdcb4' : '#cfc8e2', V = c.createLinearGradient(0, y, 0, y - hh - w * .4); V.addColorStop(0, on ? '#fff6e8' : '#e6e1f0'); V.addColorStop(.75, ots); V.addColorStop(1, segu(ots, '#6a5688', .35));
    c.globalAlpha = on ? .97 : .55; c.fillStyle = V; c.beginPath(); c.moveTo(kx(0) - ra(0), y); for (let u = 0; u <= 1.001; u += .04) c.lineTo(kx(u) - ra(u), y - u * hh); c.arc(kx(1), y - hh, ra(1), Math.PI, Math.PI * 2); for (let u = 1; u >= -.001; u -= .04) c.lineTo(kx(u) + ra(u), y - u * hh); c.closePath(); c.fill(); c.globalAlpha = 1;
    const b = w * .46; c.fillStyle = on ? '#e0621c' : '#7a3a3f'; c.fillRect(x - b / 2, y, b, kh + 4); c.fillStyle = on ? '#ff9a5c' : '#94504f'; c.fillRect(x - b * .64, y - (m ? 4 : 8), b * 1.28, m ? 5 : 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + b * .12, y, b * .38, kh);
  });
  c.fillStyle = '#1d1f48'; c.fillRect(0, y0, W, H); c.fillStyle = '#272a5c'; for (let i = 0; i < X.length; i += 2) { const x = X[i] - w * .5; c.beginPath(); c.moveTo(x - w * .1, y0 + 2); c.lineTo(x + w, y0 - (m ? 9 : 24)); c.lineTo(x + w * 2.1, y0 + 2); c.fill(); }
  const mx = tipp(), n = mitu(); T[ryhm].forEach((q, i) => {
    const on = q[0] === aasta, x = X[i], lahedal = Math.abs(q[0] - aasta) <= (m ? 6 : 2); if (on || !lahedal && (i === 0 || !m && q === mx)) silt(pros(q[1]), piir(r.x + 22, r.x + r.w - (m ? 22 : 34), x + w * .2), y0 - kh - S[i] - w * .5 - (m ? 4 : 8), { k: on ? m ? 18 : 30 : m ? 13 : 20, p: 800, v: on ? '#fff' : '#e9def2', s: 'rgba(30,28,72,.75)' });
    if (on || !lahedal && (i === 0 || i === n - 1 || !m && i % 5 === 0 && i < n - 2)) silt(q[0], piir(r.x + 14, r.x + r.w - 14, x), y0 + (m ? 22 : 34), { k: m ? 13 : 17, p: on ? 800 : 600, v: on ? '#ffcfae' : '#d5d3ea', s: '#1d1f48' });
  });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('suits'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read); const Q = T[ryhm]; A0 = Q[0][0]; aasta = A1 = Q.at(-1)[0]; const mis = (x, y) => { const K = kohad(), i = Math.floor((x - K.r.x) / K.w); return y > K.r.y && y < K.r.y + K.r.h ? T[ryhm][i] : null; };
  L = lava(joonista, { klops: (x, y) => { const q = mis(x, y); if (q) riba.sea(q[0]); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A0, max: A1, samm: 2, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2000, 2010, A1].map(v => [v, `${v}`]), mangi: 4, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { ryhm = b.dataset.r; naita(); } };
})();
