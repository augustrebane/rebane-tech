// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti üldlaulupeod: esinejad laulukaare all. Fail laulupeod.json (tooriistad/avaandmed/kultuur.py), rida on [aasta, 1 kui Tartus, koore ja orkestreid, esinejaid]
let P, KAHTLASED, j, riba, L, T; const KUJU = 50, nait = {};      // KUJU: mitu esinejat on üks kuju
const kahtlane = i => KAHTLASED.includes(P[i][0]);
function naita() {
  const [y, tartus, q, n] = P[j], e = P[0], kah = kahtlane(j), korda = n / e[3], suurimad = P.filter((_, i) => !kahtlane(i)).sort((a, b) => b[3] - a[3]).slice(0, 4);
  $('pealkiri').textContent = `${nf(n)} people performed at the ${y} festival${kah ? ', if the figure is right' : ''}`;
  $('alapealkiri').textContent = `The ${j + 1}${[, 'st', 'nd', 'rd'][(j + 1) % 100 > 10 && (j + 1) % 100 < 14 ? 0 : (j + 1) % 10] || 'th'} song festival was held in ${tartus ? 'Tartu' : 'Tallinn'}. ${j ? `The first one, in ${e[0]}, had ${nf(e[3])} performers${korda < 2 ? `, ${nf(Math.abs(n - e[3]))} ${n > e[3] ? 'fewer' : 'more'} than this one` : `; this one had ${nf(korda)} times as many`}.` : `There have been ${P.length} national song festivals so far.`}${kah ? ' The song festival foundation warns that this year’s figure may be inflated for propaganda.' : ''}`;
  sisuks(`<h2>How many performers have the festivals had?</h2><div id="peod"></div><h2>The ${y} festival</h2>${faktid([['Choirs and orchestras', nf(q)], ['Average size', `${nf(n / q)} people`]])}<h2>When were there the most performers?</h2>${faktid(suurimad.map(l => [`${l[0]}`, nf(l[3])]))}<p class="mut">Each figure in the picture stands for ${KUJU} performers. The faded bars are ${KAHTLASED.slice(0, -1).join(', ')} and ${KAHTLASED.at(-1)}, whose figures may be too high.</p>`);
  aastagraaf($('peod'), { V: P.map(l => l[3]), sildid: P.map(l => l[0]), esile: j, nimi: 'Performers at every festival', loe: v => `${nf(v)} performers`, vali: i => riba.sea(i) }); $('peod').querySelectorAll('svg g').forEach((g, i) => g.classList.toggle('kahtlane', kahtlane(i)));
  L?.nimi(`The arch of the song festival stage with ${nf(n / KUJU)} figures under it. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Kohad laululaval: read altpoolt üles, lava täitub alt keskelt. Rida: [x, y, suurus, mitmes rida, kaugus dirigendist]. */
function kohad(cx, y0, R, ky, m) {
  const tunnus = [cx, y0, R, ky].map(v => v.toFixed(1)).join(); if (T?.tunnus === tunnus) return T; const O = [], kx = R * .93;
  for (let i = 0, u; (u = .1 + i * .058) <= .9; i++) { const y = y0 - ky * u * .94, w = kx * Math.sqrt(1 - (u * .99) ** 2) * .97, s = R * (m ? .0345 : .0355) * (1.05 - u * .3), n = Math.floor(w * 2 / (s * 1.02)); for (let k = 0; k < n; k++) O.push([cx - w + (k + .5) * w * 2 / n, y, s, i, Math.hypot((k + .5 - n / 2) * w * 2 / n / R, (y - y0) / ky * .93)]); }
  return T = { tunnus, O: O.sort((a, b) => a[4] - b[4]) };
}
const RIIDED = ['#f7f1e4', '#e36b5c', '#f7f1e4', '#7fb2ec', '#e9c46a', '#f7f1e4', '#63b7a4'], ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
function dirigent(x, y, s, t) {
  const a = .6 + Math.sin(t / 380) * .5; c.strokeStyle = '#fff'; c.lineWidth = Math.max(1.2, s * .16); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y - s * .75); c.lineTo(x - s * .7, y - s * (.8 + a * .5)); c.moveTo(x, y - s * .75); c.lineTo(x + s * .7, y - s * (1.4 - a * .5)); c.stroke(); c.lineCap = 'butt';
  c.fillStyle = '#fff'; c.fillRect(x - s * .2, y - s * .95, s * .4, s * .95); ketas(x, y - s * 1.2, s * .24, '#ffd9b8');
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#1a1f56', '#3f3672', '#8a5a86', '#e08a5e']); if (!P) return; const n = lahene(nait, 'n', P[j][3] / KUJU, .09), cx = r.x + r.w / 2, R = Math.min(r.w * .5, r.h * (m ? .98 : .9)), ky = Math.min(R * (m ? .9 : 1.12), r.h * (m ? .9 : .8)), y0 = r.y + r.h - (m ? 6 : 26);
  hele(cx, y0, R * 1.25, '#ffd9a0', .55); c.fillStyle = '#262a5c'; c.beginPath(); c.moveTo(cx - R * 1.6, y0); c.quadraticCurveTo(cx - R * .8, y0 - ky * .12, cx, y0 - ky * .1); c.quadraticCurveTo(cx + R * .8, y0 - ky * .12, cx + R * 1.6, y0); c.fill();
  // Laululava kaar
  const kaar = (a, b, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(cx, y0, a, b, 0, Math.PI, 0); c.fill(); }; kaar(R, ky, '#f1e6d2'); kaar(R * .965, ky * .95, '#4a3f7c'); c.strokeStyle = 'rgba(255,226,189,.2)'; c.lineWidth = m ? 1 : 2; for (let i = 1; i < 9; i++) { const a = Math.PI * (1 + i / 9); c.beginPath(); c.moveTo(cx, y0); c.lineTo(cx + Math.cos(a) * R * .965, y0 + Math.sin(a) * ky * .95); c.stroke(); }
  // Lauljad, tagumised enne
  for (const [x0, y, s, , ] of kohad(cx, y0, R, ky, m).O.slice(0, Math.round(n)).sort((a, b) => b[3] - a[3])) { const x = x0 + Math.sin(t / 900 + x0 / R * 3) * s * (t ? .09 : 0); c.fillStyle = RIIDED[Math.abs(Math.sin(x0 * 12.9 + y * 78.2)) * 6.99 | 0]; c.beginPath(); c.ellipse(x, y, s * .47, s * .62, 0, Math.PI, 0); c.fill(); ketas(x, y - s * .78, s * .27, '#ffd9b8'); }
  c.fillStyle = '#171b45'; c.fillRect(0, y0, W, H - y0); c.fillStyle = '#e0621c'; c.fillRect(cx - R * .035, y0 - R * .05, R * .07, R * .05); dirigent(cx, y0 - R * .05, R * .045, t);
  const x = r.x + (m ? 4 : 20); silt(`${P[j][0]}`, x, r.y + (m ? 22 : 52), { k: m ? 24 : 48, p: 800, j: 'left', s: '#2a2a63' }); if (kahtlane(j)) silt('the figure may be too high', x, r.y + (m ? 38 : 80), { k: m ? 12 : 18, j: 'left', s: '#2a2a63' });
  if (rahulik.matches && Math.abs(n - P[j][3] / KUJU) > .5) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('laulupeod'); } catch (e) { return viga($('info'), e); }
  P = a.read; KAHTLASED = a.kahtlased; j = P.length - 1; L = lava(joonista); const margid = [1869, 1910, 1969].map(y => P.findIndex(l => l[0] === y)).concat(j);
  riba = ajariba({ min: 0, max: j, v: j, nimi: 'Song festival', tekst: v => `${P[v][0]}`, margid: margid.map(i => [i, `${P[i][0]}`]), mangi: 2, muutus: v => { j = v; naita(); } }); naita();
})();
