// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Millest Eestis elektrit tehakse: kümme korrust kümne aknaga, iga aken on 1%. Fail vool.json (tooriistad/avaandmed/energia.py), rida on [aasta, kokku, põlevkivi, põlevkivigaas, puit, päike, tuul, vesi, muu, import miinus eksport], GWh
let R, i, riba, L, valitud = null; const nait = {};
const VOOL = [['Oil shale', '#e9793a'], ['Oil shale gas', '#b5482f'], ['Wood', '#7fc36a'], ['Solar', '#ffd84f'], ['Wind', '#8ed4ff'], ['Hydro', '#5a86ff'], ['Other', '#b7abdc']];
/** Osa kogusest täisprotsendina. */
const osana = (v, k) => v / k < .005 ? 'under 1%' : `${Math.round(v / k * 100)}%`;
function naita() {
  const [y, kokku, polev, gaas, ...M] = R[i], taastuv = M[0] + M[1] + M[2] + M[3], sisse = R[i][9], enim = R.reduce((a, b) => b[1] > a[1] ? b : a), z = v => osana(v, kokku);
  $('pealkiri').textContent = polev > taastuv ? `${z(polev)} of the electricity generated in Estonia in ${y} came from oil shale` : `${z(taastuv)} of the electricity generated in Estonia in ${y} came from wood, wind, sun and water`;
  $('alapealkiri').textContent = `Estonia generated ${nf(kokku)} GWh of electricity in total. ${polev > taastuv ? `Wood, wind, sun and water together provided ${z(taastuv)}, and oil shale gas from the shale oil plants ${z(gaas)}.` : `Oil shale provided ${z(polev)} and oil shale gas from the shale oil plants ${z(gaas)}.`}`;
  sisuks(`<h2>What was the electricity made from? <small>Share of all electricity generated in Estonia, ${y}</small></h2>${tulbaread(VOOL.map(([n, v], k) => [R[i][k + 2], tapiga(v, n), z(R[i][k + 2]), k]).filter(q => q[0]), 'g', valitud ?? -1)}<h2>How much electricity was generated? <small>In ${y}</small></h2>${faktid([['Generated in Estonia', `${nf(kokku)} GWh`], [sisse > 0 ? 'Came from abroad' : 'Went abroad', `${nf(Math.abs(sisse))} GWh`], [`Most generated since ${R[0][0]}, in ${enim[0]}`, `${nf(enim[1])} GWh`]])}`);
  L?.nimi(`A ten-storey building with ten windows on each floor. Each window is 1% of the electricity generated in Estonia. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista(t) {
  const r = ala(), T = sekund(t), y0 = r.b - (r.m ? 14 : 26); taevas(t, ['#070b28', '#171b4a', '#3d3a72']); if (!R) return;
  hele(r.cx, r.y + r.h * .62, Math.max(r.w, r.h) * .62, '#6a5bb0', .35); kunkad(y0 - r.h * .1, r.h * .03, 170, 1, '#141843');
  if (!r.m || r.w > 330) { const e = r.m ? 46 : 120; tuulik(r.x + r.w * (r.m ? .07 : .06), y0 - r.h * .06, e, T * .9, '#5d67a6'); tuulik(r.x + r.w * (r.m ? .94 : .955), y0 - r.h * .08, e * .86, T * .8 + 1, '#5d67a6'); }
  kunkad(y0 - r.h * .035, r.h * .014, 120, 2, '#0e1236'); kunkad(y0, 3, 90, 0, '#0a0d2a');
  // Maja
  const h = Math.min(r.h * (r.m ? .9 : .88), r.w * 1.02), w = h * (r.m ? .98 : .9), x = r.cx - w / 2, y = y0 - h, pd = w * .055, aw = (w - pd * 2) / 10, ah = (h - pd * 2.7) / 10;
  kast(x - w * .012, y - h * .012, w * 1.024, h * .03, 3, '#3a3f78'); c.fillStyle = yleminek(x, y, x + w, y + h, '#2b2f63', '#1d214e'); c.fillRect(x, y, w, h); c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(x + w * .94, y, w * .06, h);
  jooneks('#4b5193', 2, () => { c.moveTo(x + w * .2, y - h * .01); c.lineTo(x + w * .2, y - h * .07); c.moveTo(x + w * .17, y - h * .05); c.lineTo(x + w * .23, y - h * .05); });
  // Aknad täituvad alt üles
  let s = 0; const P = sajaks(R[i].slice(2, 9)).map((v, k) => lahene(nait, k, s += v, .14));
  for (let n = 0; n < 100; n++) {
    const k = n % 10, ax = x + pd + k * aw + aw * .14, ay = y + pd + (9 - (n / 10 | 0)) * ah + ah * .12, ww = aw * .72, hh = ah * .7; let g = P.findIndex(v => n + .5 < v); if (g < 0) g = 6; const on = valitud === null || valitud === g, v = VOOL[g][1], q = n * 37 % 11;
    if (on) hele(ax + ww / 2, ay + hh / 2, aw * .95, v, .32); c.globalAlpha = on ? 1 : .16; kast(ax, ay, ww, hh, 2, yleminek(ax, ay, ax, ay + hh, segu(v, '#ffffff', .42), v)); c.globalAlpha = 1; c.fillStyle = 'rgba(20,22,60,.55)'; c.fillRect(ax + ww / 2 - .7, ay, 1.4, hh); c.fillRect(ax, ay + hh * .36, ww, 1.2);
    if (q === 3 && on) kuj('rgba(35,25,60,.5)', () => { c.moveTo(ax + ww * .2, ay + hh); c.arc(ax + ww * .34, ay + hh * .72, ww * .14, 3.1, 6.3); c.lineTo(ax + ww * .48, ay + hh); }); if (q === 7 && on) { c.fillStyle = 'rgba(60,30,40,.25)'; c.fillRect(ax, ay, ww * .22, hh); c.fillRect(ax + ww * .78, ay, ww * .22, hh); }
  }
  const dw = w * .1; kast(r.cx - dw / 2, y0 - pd * 1.45, dw, pd * 1.45, [3, 3, 0, 0], '#0d1034'); kast(r.cx - dw / 2 + 2, y0 - pd * 1.45 + 3, dw / 2 - 3, pd * 1.45 - 3, 1, '#ffd9a0'); kast(r.cx + 1, y0 - pd * 1.45 + 3, dw / 2 - 3, pd * 1.45 - 3, 1, '#ffd9a0');
  const sx = x + w + (r.x + r.w - x - w) / 2; if (r.m) silt(`${R[i][0]}`, r.x + r.w - 4, r.y + 24, { k: 24, p: 800, j: 'right' }); else { silt(`${R[i][0]}`, sx, r.y + r.h * .2, { k: 46, p: 800 }); silt('1 window = 1%', sx, r.y + r.h * .2 + 28, { k: 15, p: 600, v: '#c3cdea' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('vool'); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.length - 1; const [A0, A1] = [R[0][0], R[i][0]]; L = lava(joonista);
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { valitud = valitud === +b.dataset.g ? null : +b.dataset.g; naita(); } };
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2005, 2010, 2015, 2020, A1].map(y => [y, `${y}`]), mangi: 2.4, muutus: v => { i = v - A0; naita(); } }); naita();
})();
