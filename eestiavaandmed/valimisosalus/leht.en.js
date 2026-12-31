// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Osalus Riigikogu valimistel aastast 1992: saja aknaga maja, aken põleb iga valija eest, kes käis hääletamas. Fail valimisosalus.json (tooriistad/avaandmed/valimine.py), rida on [aasta, valijaid nimekirjas, hääletajaid, kandidaate, kehtetuid sedeleid %]
let D, R, i, L, riba; const nait = {}, osalus = q => q[2] / q[1] * 100, tekstid = j => [`${Math.round(osalus(R[j]))} in 100 eligible voters voted`, `That was in the ${R[j][0]} parliamentary election. The exact turnout was ${kymnendik(osalus(R[j]))}% of the voters on the list.`];
function naita() {
  const [y, v, h, k, z] = R[i]; [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(i);
  sisuks(`<h2>The ${y} election</h2>${faktid([['Voters on the list', nf(v)], ['Voted', nf(h)], ['Did not vote', nf(v - h)], ['Candidates per seat', kymnendik(k / 101)], ['Invalid ballots in 100', kymnendik(z)]])}<h2>Turnout over time <small>People who voted, per 100 eligible voters</small></h2>${tulbaread(R.map((q, j) => [osalus(q), String(q[0]), kymnendik(osalus(q)), j]), 'i', i)}<p class="mut">Since 2023, the list has included all voters living abroad. Before that, only those who voted were counted. Newer years therefore cannot be compared directly with earlier ones.</p>${D.esialgne ? `<p class="mut">The ${R.at(-1)[0]} figures are provisional until the election result is confirmed.</p>` : ''}`);
  L?.nimi(`A building at night with 100 windows, ${Math.round(osalus(R[i]))} of them lit. ${$('pealkiri').textContent}, ${y}.`); L?.uuesti();
}

/* Joonis */
function joonista(t) {
  const m = MOB(), r = vaba(), n = Math.round(osalus(R[i])); taevas(t, ['#0a0e2b', '#1c2153', '#3f376e']); const h = Math.min(r.h * (m ? .99 : .97), r.w * (m ? 1.24 : 1.1)), w = h * (m ? .86 : .88), x = r.x + r.w / 2 - w / 2, b = r.y + r.h - (m ? 4 : 16), y = b - h, k = h * .105, uks = h * .1, serv = w * .06;
  for (const [a, d, e] of [[-.62, .5, .46], [1.1, .5, .58], [-1.05, .42, .62], [1.62, .44, .4]]) kast(x + a * w, b - h * e, w * d, h * e + 20, 4, '#171c4a'); kast(-10, b - 2, W + 20, H, 0, '#141842'); hele(x + w / 2, b - h * .45, h * .75, '#ffc27a', .13 + .06 * n / 100);
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#5a4a7a'); g.addColorStop(1, '#443a69'); kast(x, y + k, w, h - k, m ? 3 : 5, g); kast(x - w * .02, y + k - h * .012, w * 1.04, h * .022, 2, '#7d6a9e');
  // Aastaarv katusel
  for (const a of [.33, .67]) kast(x + w * a, y + k * .73, 2.4, k * .24, 0, '#8c7bb0'); kast(x + w * .27, y, w * .46, k * .82, m ? 6 : 10, '#12163f'); c.strokeStyle = 'rgba(255,208,166,.6)'; c.lineWidth = 1.4; c.stroke(); kiri(String(R[i][0]), x + w / 2, y + k * .64, k * .62, '#ffd0a6', 800);
  const aw = (w - serv * 2) / 10, ah = (h - k - uks - h * .035) / 10;
  SADA.forEach((q, j) => {
    const siht = j < n ? 1 : 0, u = lahene(nait, 'a' + j, siht, .05 + .1 * ((j * 37) % 10) / 10), X = x + serv + (q % 10) * aw + aw * .17, Y = y + k + h * .035 + (q / 10 | 0) * ah + ah * .12, l = aw * .66, z = ah * .72; if (Math.abs(u - siht) > .01) L.uuesti(); if (u > .4) hele(X + l / 2, Y + z / 2, l * 1.05, '#ffc27a', .175 * u * u);
    kast(X - 1, Y - 1, l + 2, z + 2, 2, '#2c2752'); kast(X, Y, l, z, 1.5, segu('#232a5e', ['#ffd98a', '#ffcf78', '#ffe3a6'][j % 3], u)); c.fillStyle = segu('#2c2752', '#a8733a', u); c.fillRect(X + l / 2 - .6, Y, 1.2, z); c.fillRect(X, Y + z * .42, l, 1.2); if (u > .6 && j % 7 === 2) { ketas(X + l * .28, Y + z * .62, l * .13, 'rgba(90,50,40,.75)'); c.fillRect(X + l * .12, Y + z * .74, l * .32, z * .26); }
  });
  kast(x + w * .43, b - uks * .86, w * .14, uks * .86, 3, '#ffcf8a'); for (const a of [.443, .507]) kast(x + w * a, b - uks * .78, w * .05, uks * .78, 1, '#6b4a5a'); kast(x + w * .39, b - uks * .98, w * .22, uks * .12, 2, '#8c7bb0');
  if (!m && x + w + 190 < W) { const X = x + w + 36; silt(String(n), X, y + h * .34, { k: 84, p: 800, v: '#ffd98a', j: 'left', s: '#141842' }); silt('in 100 voted', X, y + h * .34 + 34, { k: 20, p: 600, j: 'left', s: '#141842' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('valimisosalus'); } catch (e) { return viga($('info'), e); }
  R = D.read; i = R.length - 1; L = lava(joonista); riba = ajariba({ min: 0, max: i, v: i, nimi: 'Election year', tekst: v => String(R[v][0]), margid: R.map((q, j) => [j, String(q[0])]), mangi: .9, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) riba.sea(+b.dataset.i); }; naita(); pysikorgus(() => R.map((_, j) => tekstid(j)));
})();
