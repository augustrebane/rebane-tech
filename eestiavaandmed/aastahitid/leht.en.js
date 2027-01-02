// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Raadio 2 aastahitid: viis parimat laval nagu helitugevuse tuled, paneelis kõik kohad. Andmed: hitid.json {aasta: [[[esitaja, laul, hääled]], [välismaa samamoodi]]} (tooriistad/avaandmed/muusikavoistlus.py)
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let D; try { D = await hangi('hitid.json'); if (document.documentElement.lang === 'en') for (const h of Object.values(D).flat(2)) h[0] = h[0].replaceAll(' and ', ' and '); } catch (e) { return viga(info, e); }
  const Y = Object.keys(D).map(Number).sort((a, b) => a - b), A0 = Y[0], A1 = Y.at(-1); let y0 = A1, mis = 0, AV, hetk = 0; const TULP = [];
  const nimi = h => `“${h[1]}”`, tekst = y => { const [E, V] = D[y]; return [`The hit of ${y} was ${nimi(E[0])}`, `It was performed by ${E[0][0]}. The favourite foreign song was ${nimi(V[0])} by ${V[0][0]}.`]; };
  const JARGUD = ['#7fd8b0', '#a9dc8c', '#f0d873', '#f5ab5c', '#ef7a5f'];
  function joonista(t) {
    const m = MOB(), r = vaba(); saal(t); const mitu = piir(3, 5, Math.floor(r.h / 44)), L = D[y0][mis].slice(0, mitu), haali = L[0][2], x = r.x + (m ? 34 : 84), w = r.x + r.w - x, rida = Math.min(r.h / mitu, m ? 66 : 150), y1 = r.y + (r.h - rida * mitu) / 2, f = rahulik.matches ? 1 : piir(0, 1, (performance.now() - hetk) / 900);
    L.forEach((h, i) => {
      const y = y1 + i * rida, k = m ? i ? 15 : 18 : i ? 25 : 32, k2 = m ? 12.5 : 18, arv = h[2] ? `${nf(h[2])} votes` : '', aw = arv ? laius(arv, k2, 650) + 10 : 0; silt(`${i + 1}`, r.x + (m ? 12 : 34), y + rida * .56, { k: m ? i ? 24 : 32 : i ? 48 : 66, p: 800, v: i ? '#cdb4e6' : '#ffd58a', s: '#1b0f33' });
      const [pk] = mahutaRead(h[1], w, k, 800, 1); silt(pk, x, y + k * .95, { k, p: 800, j: 'left', s: '#1b0f33' }); silt(mahutaRead(h[0], w - aw, k2, 600, 1)[0], x, y + k * .95 + k2 * 1.25, { k: k2, p: 600, j: 'left', v: '#e3d5f3', s: '#1b0f33', l: 3 }); if (arv) silt(arv, x + w, y + k * .95 + k2 * 1.25, { k: k2, p: 650, j: 'right', v: '#ffd9a8', s: '#1b0f33', l: 3 });
      if (haali) { const siht = h[2] / haali, s = m ? 7 : 13, n = Math.floor(w / s), kiik = rahulik.matches || !f ? 0 : Math.max(0, Math.sin(t / 210 + i * 2.1) * .035 + Math.sin(t / 97 + i) * .02), on = Math.round(n * piir(0, 1, siht * f) - n * kiik * siht), by = y + k * .95 + k2 * 1.25 + (m ? 6 : 11), bh = Math.max(5, Math.min(m ? 9 : 18, rida - (by - y) - (m ? 5 : 12))); TULP[i] = on; for (let j = 0; j < n; j++) { c.fillStyle = j < on ? JARGUD[Math.min(4, j / n * 5 | 0)] : 'rgba(255,255,255,.09)'; c.fillRect(x + j * s, by, s - (m ? 2 : 4), bh); } }
    });
    if (f < 1) AV?.L.uuesti();
  }
  function loend() { const L = D[y0][mis]; sisuks(`${valik('m', [[0, 'Estonian songs'], [1, 'Foreign songs']], mis, 'Estonian or foreign songs')}<h2>Top ${L.length} of ${y0}</h2><ul class="plaadirida kohad5">${L.map((h, i) => `<li><b>${i + 1}.</b><span><strong>${esc(h[1])}</strong><small>${esc(h[0])}${h[2] ? `, ${nf(h[2])} votes` : ''}</small></span></li>`).join('')}</ul>`); }
  AV = ajalava({ min: A0, max: A1, v: A1, nimi: 'Year', tekst, silt: y => `${y}`, margid: [A0, 2000, 2010, 2020, A1].map(y => [y, `${y}`]), mangi: .55, muutus: y => { y0 = y; hetk = performance.now(); loend(); }, joonista, aadress: false }); hetk = performance.now(); loend();
  info.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { mis = +b.dataset.m; hetk = performance.now(); loend(); AV.L.uuesti(); } }); ajalugu.lisa.m = [() => mis || null, k => { mis = +k || 0; hetk = performance.now(); loend(); AV.L.uuesti(); }];
})();
