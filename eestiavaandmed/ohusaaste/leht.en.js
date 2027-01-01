// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis saastab Eesti õhku: iga allika kohal on suits, mille kõrgus on tema osa. Fail ohusaaste.json (tooriistad/avaandmed/energia.py): [aine, read], rida on [aasta, kokku, energia, liiklus, kodude küte, põld ja laut, tööstus, prügi, muu], tonnides (süsihappegaas tuhandetes tonnides)
let A, i, riba, L, aine = 'pm', valitud = null, nait = {}, laeMx = {};
const AINED = [['pm', 'Fine dust', 'fine dust', 'fine dust', 1, 'Fine dust is so fine that it gets deep into the lungs.'], ['co2', 'Carbon dioxide', 'carbon dioxide', 'carbon dioxide', 1000, 'Carbon dioxide warms the climate.'], ['nh3', 'Ammonia', 'ammonia', 'ammonia', 1, 'Ammonia comes from manure and fertiliser.']];
const ALLIKAD = [['Electricity, heat and shale oil', 'Energy', 'energy production'], ['Cars, trains, ships', 'Traffic', 'cars and other traffic'], ['Home heating', 'Homes', 'home heating'], ['Farming', 'Farming', 'farming'], ['Industry and construction', 'Industry', 'industry and construction'], ['Waste and wastewater', 'Waste', 'waste and wastewater'], ['Other', 'Other', 'other sources']];
/** Seitsme rühma osad protsentides; mis rühma ei läinud, on „Muu" all. */
function osad(k = aine, n = i) { const [, kokku, ...D] = A[k][n], s = D.reduce((a, b) => a + b, 0), K = Math.max(kokku, s); D[6] += K - s; return D.map(v => v / K * 100); }
const suurim = P => P.indexOf(Math.max(...P)), osana = v => v < .5 ? 'under 1%' : `${Math.round(v)}%`, kogus = v => v >= 1e6 ? `${k1(v / 1e6)} million tonnes` : `${nf(Math.round(v / 100) * 100)} tonnes`;
function naita() {
  const q = AINED.find(q => q[0] === aine), D = A[aine], y = D[i][0], P = osad(), j = suurim(P), g = valitud, teine = (k, n) => { const P = osad(k), j = suurim(P); return [n, `${ALLIKAD[j][1]} ${Math.round(P[j])}%`]; };
  $('pealkiri').textContent = g === null ? `The largest source of Estonia’s ${q[2]} in ${y} was ${ALLIKAD[j][2]}: ${osana(P[j])}` : `In ${y}, ${osana(P[g])} of Estonia’s ${q[3]} came from ${ALLIKAD[g][2]}`;
  $('alapealkiri').textContent = `${q[5]} In total, Estonia released ${kogus(D[i][1] * q[4])} of it into the air.`;
  sisuks(`${valik('aine', AINED.map(q => [q[0], q[1]]), aine, 'Substance')}<h2>Where did the ${q[1].toLowerCase()} come from? <small>In ${y}</small></h2>${tulbaread(ALLIKAD.map((a, k) => [P[k], a[0], osana(P[k]), k]), 'g', g ?? j)}<h2>How much ${q[2]} was released into the air?</h2>${faktid([D[0], D.at(-1)].map(r => [r[0], kogus(r[1] * q[4])]))}<h2>Largest sources of other substances <small>In ${y}</small></h2>${faktid([teine('nox', 'Nitrogen oxides'), teine('ch4', 'Methane')])}`);
  L?.nimi(`Six sources of pollution with smoke above each: the taller the smoke, the larger the share. ${$('pealkiri').textContent}. ${ALLIKAD.slice(0, 6).map((a, k) => `${a[1]} ${osana(P[k])}`).join(', ')}.`); L?.uuesti();
}
/** Üks saasteallikas: x on keskkoht, y maapind, z suurus. */
function asi(k, x, y, z) {
  const a = '#e7ebf8', b = '#b8c1de', rida = (v, n, x0, samm, y1, w, h) => { c.fillStyle = v; for (let i = 0; i < n; i++) c.fillRect(x + z * (x0 + i * samm), y - z * y1, z * w, z * h); };
  if (k === 0) {
    kast(x - z * .42, y - z * .36, z * .84, z * .36, 2, '#7f8ab6'); for (const [u, h] of [[-.24, 1.02], [.12, .86]]) { kuj(a, () => { c.moveTo(x + z * (u - .075), y - z * .2); c.lineTo(x + z * (u - .05), y - z * h); c.lineTo(x + z * (u + .05), y - z * h); c.lineTo(x + z * (u + .075), y - z * .2); }); c.fillStyle = '#d95b4a'; c.fillRect(x + z * (u - .052), y - z * h + z * .05, z * .104, z * .05); c.fillRect(x + z * (u - .056), y - z * h + z * .17, z * .112, z * .05); } rida('#ffd88f', 5, -.34, .15, .24, .07, .07);
  } else if (k === 1) {
    kuj('#4d9be0', () => { c.moveTo(x - z * .42, y - z * .08); for (const [u, h] of [[-.42, .2], [-.26, .23], [-.13, .38], [.16, .38], [.29, .23], [.42, .19], [.42, .08]]) c.lineTo(x + z * u, y - z * h); });
    for (const Q of [[[-.18, .23], [-.09, .34], [0, .34], [0, .23]], [[.04, .23], [.04, .34], [.13, .34], [.21, .23]]]) kuj('#dff1ff', () => Q.forEach(([u, h], i) => i ? c.lineTo(x + z * u, y - z * h) : c.moveTo(x + z * u, y - z * h))); for (const u of [-.25, .25]) { ketas(x + z * u, y - z * .08, z * .085, '#171c3a'); ketas(x + z * u, y - z * .08, z * .038, b); }
  } else if (k === 2) {
    c.fillStyle = '#b8604a'; c.fillRect(x + z * .12, y - z * .86, z * .11, z * .3); c.fillStyle = '#f0dcbc'; c.fillRect(x - z * .31, y - z * .42, z * .62, z * .42); kuj('#8c4638', () => { c.moveTo(x - z * .4, y - z * .4); c.lineTo(x, y - z * .76); c.lineTo(x + z * .4, y - z * .4); }); c.fillStyle = '#ffcf6a'; c.fillRect(x - z * .22, y - z * .3, z * .16, z * .15); c.fillStyle = '#7a4a35'; c.fillRect(x + z * .06, y - z * .28, z * .14, z * .28);
  } else if (k === 3) {
    const l = '#f6f7fb', t = '#2b2f4d'; for (const u of [-.24, -.13, .14, .25]) { c.fillStyle = l; c.fillRect(x + z * u - z * .03, y - z * .22, z * .06, z * .22); } kast(x - z * .32, y - z * .5, z * .64, z * .32, z * .09, l); ell(x - z * .12, y - z * .4, z * .1, z * .08, t); ell(x + z * .14, y - z * .3, z * .11, z * .07, t); kast(x + z * .24, y - z * .63, z * .2, z * .24, z * .06, l); ell(x + z * .4, y - z * .45, z * .07, z * .055, '#f2b3a6'); ketas(x + z * .36, y - z * .55, z * .017, t); ell(x + z * .24, y - z * .62, z * .06, z * .03, t);
    jooneks(l, z * .025, () => { c.moveTo(x - z * .31, y - z * .46); c.quadraticCurveTo(x - z * .42, y - z * .36, x - z * .38, y - z * .2); });
  } else if (k === 4) {
    c.fillStyle = a; c.fillRect(x + z * .2, y - z * .98, z * .12, z * .7); c.fillStyle = '#8f6fc4'; c.fillRect(x + z * .2, y - z * .94, z * .12, z * .05); kuj(b, () => { c.moveTo(x - z * .42, y); for (const [u, h] of [[-.42, .44], [-.18, .32], [-.18, .44], [.06, .32], [.06, .44], [.4, .32], [.4, 0]]) c.lineTo(x + z * u, y - z * h); }); rida('#ffd88f', 4, -.33, .18, .2, .09, .08);
  } else {
    kuj('#6d5f63', () => { c.moveTo(x - z * .46, y); c.quadraticCurveTo(x - z * .2, y - z * .5, x + z * .06, y - z * .4); c.quadraticCurveTo(x + z * .3, y - z * .32, x + z * .46, y); }); const g = juhus(5); for (let n = 0; n < 16; n++) { const u = -.32 + g() * .62, h = (.36 - Math.abs(u) * .8) * (g() * .8 + .1); kast(x + z * u, y - z * h - z * .06, z * (.05 + g() * .05), z * (.03 + g() * .04), 1, ['#d8cbb7', '#7fb0d8', '#e6936f', '#8fc08a', '#c9cfe6'][n % 5]); }
  }
}
function joonista(t) {
  const r = ala(), T = sekund(t), m = r.m, n = 6, cw = r.w / n, y0 = r.b - (m ? 30 : 58), oh = Math.min(cw * (m ? 1 : .92), r.h * (m ? .21 : .3)), ruumi = !m || r.h > 225;
  // Päevane taevas ja rohelised künkad
  c.fillStyle = yleminek(0, 0, 0, y0, '#2f66b0', '#5f9ad6', '#a9d0ec', '#dcebf0'); c.fillRect(0, 0, W, H); { const R = m ? 13 : 26, a = r.x + r.w * (m ? .92 : .95), b = r.y + r.h * (m ? .16 : .1); hele(a, b, R * 3.4, '#fff6d8', .8); ketas(a, b, R, '#fff1b8'); }
  kunkad(y0 - oh * .62, r.h * .03, 170, 3, '#8fc39a'); kunkad(y0 - oh * .3, r.h * .02, 130, 1, '#6dab7e'); c.fillStyle = yleminek(0, y0 - 4, 0, H, '#4a8a62', '#2c5d4a'); c.fillRect(0, y0 - oh * .06, W, H); if (!A) return;
  // Suitsu mõõt on ühel ainel kõigil aastatel sama
  const mx = laeMx[aine] ??= Math.max(...A[aine].flatMap((_, n) => osad(aine, n).slice(0, 6))), P = osad(), esi = valitud ?? suurim(P), yb = y0 - oh * 1.04, HH = yb - r.y - (m ? ruumi ? 64 : 34 : 134), KORSTEN = [1.02, .4, .86, .66, .98, .42], NIHE = [-.24, 0, .175, 0, .26, 0];
  for (let k = 0; k < n; k++) {
    const v = lahene(nait, k, P[k], .12), x = r.x + cw * (k + .5), h = HH * v / mx, on = k === esi, hele1 = on ? '#ff8a45' : '#ffffff', vari = on ? '#d9622a' : '#b4c3dc', S = Math.min(cw * (m ? .4 : .33), r.h * .12), ya = y0 - oh * KORSTEN[k], xo = NIHE[k] * oh, xt = xo * Math.max(0, 1 - h / (oh * 1.3)), Q = [];
    // Suitsusambad algavad kõik samalt joonelt, tipu kõrgus näitab osa
    if (v >= .4) {
      for (let j = 0; j < 6; j++) { const u = (j / 6 + T * .12) % 1; Q.push([xo + Math.sin(T * .9 + j * 2 + k) * cw * .03, ya + (yb - ya) * u, S * (.2 + .18 * u)]); }
      const z = Math.min(S, Math.max(h * .5, S * .42)), N = Math.max(1, Math.round(h / (S * .62))); for (let j = 0; j < N; j++) { const u = (j + T * .35) % N / N, q = S * (.55 + .4 * u) * Math.min(1, (1 - u) * 5 + .35); if (h > S) Q.push([xo + (xt - xo) * u + Math.sin(j * 2.4 + k + T * .5) * cw * .05, yb - u * (h - z), Math.min(q, z)]); }
      for (const [a, b, e] of [[0, 1, 1], [-.5, 1.28, .72], [.5, 1.22, .7]]) Q.push([xt + a * z, yb - h + z * b + Math.sin(T * .8 + k + a * 4) * z * .03, z * e]);
    }
    for (const [a, b, e] of Q) ketas(x + a + e * .1, b + e * .12, e, vari); for (const [a, b, e] of Q) ketas(x + a - e * .05, b - e * .06, e * .86, hele1); asi(k, x, y0, Math.min(oh, cw * .94));
    const s = osana(Math.abs(v - P[k]) < .7 ? P[k] : v), ks = mahuks(s, cw * (on ? .98 : .84), on ? m ? 25 : 46 : m ? 17 : 30, 800); silt(s, x, yb - Math.max(h, S * .84) - (m ? 7 : 14), { k: ks, p: 800, v: on ? '#ffd2b0' : '#fff', s: '#16275a', l: m ? 4 : 6 }); const n_ = cw < 54 ? ALLIKAD[k][1].split(' and ')[0] : ALLIKAD[k][1]; silt(n_, x, y0 + (m ? 17 : 28), { k: Math.max(9.5, mahuks(n_, cw * .96, m ? 12 : 17)), p: on ? 800 : 700, s: '#12332c', v: on ? '#ffd2b0' : '#fff' });
  }
  if (ruumi) silt(`${AINED.find(q => q[0] === aine)[1]}, ${A[aine][i][0]}`, r.cx, r.y + (m ? 22 : r.h * .07), { k: m ? 17 : 28, p: 800, s: '#16275a' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('ohusaaste'); } catch (e) { return viga($('info'), e); }
  A = Object.fromEntries(a.read); const D = A[aine], [A0, A1] = [D[0][0], D.at(-1)[0]], valiAllikas = k => { valitud = valitud === k ? null : k; naita(); }; i = D.length - 1;
  L = lava(joonista, { klops: (x, y) => { const r = ala(), k = Math.floor((x - r.x) / (r.w / 6)); if (k >= 0 && k < 6 && y > r.y && y < r.b) valiAllikas(k); } }); L.osutab(true);
  ajalugu.lisa.g = [() => valitud, v => { if (v) valiAllikas(+v); }]; $('info').onclick = e => { const b = e.target.closest('[data-aine], [data-g]'); if (!b) return; if (b.dataset.g) return valiAllikas(+b.dataset.g); aine = b.dataset.aine; valitud = null; nait = {}; naita(); };
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2010, 2015, 2020, A1].map(y => [y, `${y}`]), mangi: 2.2, muutus: v => { i = v - A0; naita(); } }); naita();
})();
