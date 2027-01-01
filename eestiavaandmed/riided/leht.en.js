// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pesunöör: ühe inimese aasta uued riided. Fail riided.json (tooriistad/avaandmed/pood.py)
let D, T, A0, A1, aasta, valitud = '', riba, L, KOHAD = [];
// Riided ruudus -1..1; ülemine serv y = -1 on nööri peal
const PILT = {
  tsark(v) { hulk(v, [-.98, -.62], [-.5, -1], [.5, -1], [.98, -.62], [.74, -.2], [.56, -.34], [.56, .95], [-.56, .95], [-.56, -.34], [-.74, -.2]); ovaal(0, -1, .24, .16, 'rgba(0,0,0,.28)'); hulk('rgba(255,255,255,.14)', [-.56, -.34], [-.3, -1], [-.14, -1], [-.3, .95], [-.56, .95]); },
  kampsun(v) { hulk(v, [-.72, -1], [.72, -1], [1, .5], [.72, .56], [.5, -.3], [.52, .9], [-.52, .9], [-.5, -.3], [-.72, .56], [-1, .5]); rk(-.54, .74, 1.08, .2, .06, 'rgba(0,0,0,.2)'); for (let y = -.2; y < .6; y += .26) for (let x = -.36; x < .4; x += .24) hulk('rgba(255,255,255,.5)', [x, y], [x + .08, y + .09], [x, y + .18], [x - .08, y + .09]); ovaal(0, -1, .26, .15, 'rgba(0,0,0,.28)'); },
  jope(v) { rk(-.78, -.9, .34, 1.6, .16, v); rk(.44, -.9, .34, 1.6, .16, v); rk(-.56, -1, 1.12, 1.96, .14, v); for (const y of [-.5, -.1, .3, .7]) viiv('rgba(0,0,0,.24)', .05, [-.56, y], [.56, y]); viiv('#f3f6ff', .07, [0, -.95], [0, .9]); rk(-.32, -1, .64, .2, .1, 'rgba(0,0,0,.25)'); },
  pyksid(v) { hulk(v, [-.56, -1], [.56, -1], [.68, .98], [.14, .98], [0, -.34], [-.14, .98], [-.68, .98]); rk(-.57, -1, 1.14, .15, .03, 'rgba(0,0,0,.22)'); viiv('rgba(255,255,255,.28)', .04, [-.42, -.72], [-.52, .9]); viiv('rgba(255,255,255,.28)', .04, [.42, -.72], [.52, .9]); rk(-.44, -.74, .26, .07, .03, 'rgba(255,255,255,.3)'); rk(.18, -.74, .26, .07, .03, 'rgba(255,255,255,.3)'); },
  kleit(v) { hulk(v, [-.4, -1], [-.22, -1], [-.14, -.7], [.14, -.7], [.22, -1], [.4, -1], [.34, -.2], [.86, .96], [-.86, .96], [-.34, -.2]); rk(-.37, -.28, .74, .14, .04, 'rgba(0,0,0,.25)'); for (const [x, y] of [[-.4, .6], [0, .36], [.4, .6], [-.14, .76], [.2, .1], [-.2, .1]]) ovaal(x, y, .07, .07, 'rgba(255,255,255,.6)'); },
  aluspyks(v) { laik(v, () => { c.moveTo(-.86, -1); c.lineTo(.86, -1); c.lineTo(.84, -.3); c.quadraticCurveTo(.3, -.2, .2, .36); c.lineTo(-.2, .36); c.quadraticCurveTo(-.3, -.2, -.84, -.3); }); rk(-.87, -1, 1.74, .18, .05, 'rgba(255,255,255,.45)'); },
  sokid(v) { for (const [x, q] of [[.16, .8], [-.3, 1]]) { c.globalAlpha *= q; laik(v, () => { c.moveTo(x - .28, -1); c.lineTo(x + .2, -1); c.lineTo(x + .2, .2); c.bezierCurveTo(x + .2, .5, x + .7, .5, x + .7, .76); c.bezierCurveTo(x + .7, .96, x + .4, .96, x + .2, .9); c.bezierCurveTo(x - .2, .8, x - .28, .5, x - .28, .2); }); rk(x - .28, -1, .48, .16, .03, 'rgba(255,255,255,.55)'); rk(x - .28, -.66, .48, .1, 0, 'rgba(255,255,255,.35)'); c.globalAlpha /= q; } },
  kindad(v) { for (const s of [-1, 1]) { c.save(); c.translate(s * .42, 0); laik(v, () => { c.moveTo(-.26, -1); c.lineTo(.26, -1); c.lineTo(.3, -.5); c.lineTo(.34, .5); c.bezierCurveTo(.34, .95, -.34, .95, -.34, .5); c.lineTo(-.3, -.5); }); ovaal(-s * .36, -.06, .13, .32, v); rk(-.28, -1, .56, .3, .04, 'rgba(255,255,255,.5)'); rk(-.3, -.1, .6, .1, 0, 'rgba(255,255,255,.35)'); c.restore(); } },
  jalats(v) { for (const [x, y] of [[-.1, -.3], [0, .1]]) { laik(v, () => { c.moveTo(x - .84, y - .05); c.lineTo(x - .3, y - .12); c.bezierCurveTo(x, y + .18, x + .9, y + .16, x + .94, y + .62); c.lineTo(x - .88, y + .62); }); rk(x - .9, y + .56, 1.86, .18, .08, '#f4f7ff'); viiv('#f4f7ff', .06, [x - .12, y + .04], [x - .02, y + .24]); viiv('#f4f7ff', .06, [x + .08, y + .12], [x + .16, y + .3]); } }
};
// Kood → [nimi, mida toodi, ühik on paar, värvid]
const ASI = { tsark: ['T-shirts', 'T-shirts', 0, ['#ff8a5c', '#5fa8ef', '#ffd25e', '#f6f8ff', '#7ccf9a']], kampsun: ['Jumpers', 'Jumpers', 0, ['#c2506b', '#3f7f8f', '#8a63c9']], jope: ['Jackets and coats', 'Jackets and coats', 0, ['#e0702c', '#3c62a8']], pyksid: ['Trousers', 'Trousers', 0, ['#3f6bb0', '#55617d', '#6d8fd0', '#8a6a4c', '#3a4a70']], kleit: ['Dresses', 'Dresses', 0, ['#e2567c', '#7a5bd0']], aluspyks: ['Underpants', 'Underpants', 0, ['#f3a7b8', '#9ec7f2', '#ffe09a', '#b7e0c2']], sokid: ['Socks and tights', 'Socks and tights', 1, ['#e0574c', '#4f8fe0', '#f0b53a', '#58b07e', '#9a6fd6']], kindad: ['Gloves', 'Gloves', 1, ['#e8853c', '#5a78c8', '#c95a76', '#4f9a8a']], jalats: ['Shoes', 'Shoes', 1, ['#b0704a', '#3f5f9f', '#c9434a', '#4a5168', '#6f9a5c']] };
const KOOD = Object.keys(ASI), tk = (k, a = aasta) => k ? T[k][a - A0] : KOOD.reduce((s, q) => s + T[q][a - A0], 0), arv = v => v >= 10 ? nf(Math.round(v)) : komaga(v), loe = (k, v) => `${arv(v)} ${k && ASI[k][2] ? 'pairs' : 'items'}`;
function naita() {
  const k = valitud, n = k ? ASI[k][0] : 'All clothes together';
  $('pealkiri').textContent = k ? `Estonia imported ${arv(tk(k))} ${ASI[k][2] ? 'pairs of ' : ''}${ASI[k][0].toLowerCase()} per person in\u00a0${aasta}` : `Estonia imported ${arv(tk(''))} new items of clothing per person in\u00a0${aasta}`; $('alapealkiri').textContent = k ? `In ${A0} it was ${loe(k, tk(k, A0))}.` : 'On the line are one person’s new clothes and shoes for a year.';
  sisuks(`<h2>All the clothes <small>Per person in ${aasta}</small></h2><p class="mut">Choose here or on the line.</p>${tulbaread(KOOD.map(q => [tk(q), ASI[q][0], loe(q, tk(q)), q]).sort((a, b) => b[0] - a[0]), 'k', valitud)}
<h2>${n} <small>Per person a year</small></h2><div id="graaf"></div>${k ? '<div class="kiibid"><button type="button" data-k="">Show all the clothes together</button></div>' : ''}
<h2>More figures <small>${A1}</small></h2>${faktid([...(k ? [[`${n}, all of Estonia`, `${komaga(D.read.find(q => q[0] === k)[2] / 1e6)} million ${ASI[k][2] ? 'pairs' : 'items'}`]] : [['All clothes, all of Estonia', `${nf(Math.round(KOOD.reduce((s, q) => s + D.read.find(z => z[0] === q)[2], 0) / 1e6))} million`]]), ['People per new umbrella', nf(Math.round(1 / T.vihmavari.at(-1)))]])}`);
  aastagraaf($('graaf'), { algus: A0, V: Array.from({ length: A1 - A0 + 1 }, (_, i) => tk(k, A0 + i)), nimi: 'Per person by year', loe: v => loe(k, v), esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A clothesline, ${aasta}, amount per person. ${KOOD.map(q => `${ASI[q][0]}: ${loe(q, tk(q))}`).join('; ')}`); L?.uuesti();
}
const heledus = {}, arvud = {};
function joonista(t) {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#4f95d8'); G.addColorStop(.62, '#a9d4f2'); G.addColorStop(1, '#d9eefb'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w * .86, r.y + r.h * .08, Math.min(r.w, r.h) * .5, '#fff3c4', .9);
  for (const [x, y, s] of [[.16, .14, 1], [.62, .07, .8], [.9, .4, .9]]) { const k = Math.min(W, 900) * .09 * s, X = ((x + t / 9e5) % 1.2 - .1) * W; c.globalAlpha = .75; for (const [a, b, q] of [[-1, .1, .6], [-.3, -.3, .8], [.5, -.1, .7], [1.1, .15, .5]]) ovaal(X + a * k, y * H + b * k, q * k, q * k * .62, '#fff'); c.globalAlpha = 1; }
  const maa = r.y + r.h - (m ? 8 : 16); laik('#78b65c', () => { c.moveTo(0, H); c.lineTo(0, maa - 24); c.quadraticCurveTo(W * .4, maa - 52, W, maa - 18); c.lineTo(W, H); }); laik('#5e9f49', () => { c.moveTo(0, H); c.lineTo(0, maa + 2); c.quadraticCurveTo(W * .6, maa - 22, W, maa + 4); c.lineTo(W, H); });
  const lai1 = Math.min(r.w - (m ? 8 : 40), r.h * 1.75), x0 = r.x + (r.w - lai1) / 2, w = lai1 / 3, sk = Math.min(m ? 14 : 22, r.h * .045), hh = (r.h - (m ? 6 : 14)) / 3; let liigub = false; KOHAD = [];
  for (const x of [x0 - (m ? 3 : 14), x0 + lai1 + (m ? 3 : 14)]) { kast(x - 3, r.y - 2, 6, r.h + 6, 3, '#8a6244'); kast(x - 9, r.y + 2, 18, 5, 2, '#a87a56'); }
  for (let y = 0; y < 3; y++) { const ny = r.y + hh * y + 7; c.strokeStyle = '#f5f8ff'; c.lineWidth = m ? 1.6 : 2.4; if (y < 3) { c.beginPath(); c.moveTo(x0 - 3, ny); c.quadraticCurveTo(x0 + lai1 / 2, ny + (m ? 7 : 14), x0 + lai1 + 3, ny); c.stroke(); } }
  KOOD.forEach((k, i) => {
    const X = i % 3, Y = i / 3 | 0, cx = x0 + w * (X + .5), y0 = r.y + hh * Y + 7, sh = sk * 2.3, [h, e] = esileTosta(heledus, k, valitud), v = lahene(arvud, k, tk(k), .18), N = Math.max(1, Math.ceil(v - .04)), kor = hh - sh - 14; if (e || Math.abs(v - tk(k)) > .01) liigub = true; else arvud[k] = tk(k); KOHAD.push([k, x0 + w * X, y0 - 6, w, hh]);
    const s = Math.min(kor / 2, w * .3), samm = N > 1 ? Math.min(s * 1.75, (w * .94 - 2 * s) / (N - 1)) : 0; c.globalAlpha = .28 + .72 * h; if (valitud === k) hele(cx, y0 + kor / 2, w * .6, '#fff6cf', .8);
    for (let j = 0; j < N; j++) {
      const q = Math.min(1, v - j), x = cx + (j - (N - 1) / 2) * samm, u = (x - x0) / lai1, ny = y0 + 4 * u * (1 - u) * (m ? 3.5 : 7), a = k === 'jalats' ? 0 : Math.sin(t / 900 + x / 60) * .035; if (q < .06) continue;
      c.save(); c.translate(x, k === 'jalats' ? y0 + kor - s * .9 : ny); c.rotate(a); c.scale(s * Math.sqrt(q), s * Math.sqrt(q)); if (k !== 'jalats') c.translate(0, 1); PILT[k](ASI[k][3][j % ASI[k][3].length]); if (k !== 'jalats') { rk(-.3, -1.14, .1, .3, .03, '#d9a566'); rk(.22, -1.14, .1, .3, .03, '#d9a566'); } c.restore();
    }
    c.globalAlpha = .55 + .45 * h; hinnasilt(cx, y0 + kor + 3, ASI[k][0], loe(k, tk(k)), sk, { on: valitud === k, w: w - 6 }); c.globalAlpha = 1;
  });
  if (liigub) L.uuesti();
}
const vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('riided'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); A0 = D.algus; A1 = aasta = A0 + D.read[0][1].length - 1; L = puutlava(joonista, (x, y) => kastis(KOHAD, x, y), vali, { elav: true });
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2016, 2020, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita(); ajalugu.lisa.t = [() => valitud, v => { valitud = ASI[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) vali(b.dataset.k || valitud); };
})();
