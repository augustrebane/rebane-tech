// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lähim erakorralise meditsiini osakond ehk EMO. Haiglad ja patsientide arvud on failis emo.json (tooriistad/avaandmed/tervishoid.py)
let m, E, siin, haigla, koduM, aasta, kirjuta = () => {};
const NAITED = [['Otepää', 646885, 6437793], ['Mustvee', 669439, 6526888], ['Paldiski', 505647, 6579842], ['Ikla', 524361, 6415756], ['Ruhnu', 455038, 6406863]], LASTE = 'Tallinna Lastehaigla';
const kaugus = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), jarjest = k => E.filter(h => h.emo).map(h => [kaugus(h, k), h]).sort((a, b) => a[0] - b[0]), nr = h => E.indexOf(h);
const kiire = '<p class="kiire"><b>112</b><span>If a life is in danger, call straight away. If it is not urgent, you can get advice from the family doctor advice line on 1220.</span></p>';
const read = L => `<ul class="kohad">${L.map(([d, h]) => `<li><button type="button" data-h="${nr(h)}"><b>${esc(h.n)}</b><small>${nf(h.kokku)} emergency patients in ${aasta}</small><u>${vm(d)}</u></button></li>`).join('')}</ul>`;
const ules = () => { document.querySelector('.sisu').scrollTop = 0; };
function naitaAlgust() {
  siin = haigla = null; koduM?.remove(); koduM = null; $('pealkiri').textContent = 'Where is the nearest emergency department?'; $('alapealkiri').textContent = 'Type an address or tap the map.';
  $('info').innerHTML = `${kiire}<h2>See an example</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>Which emergency departments are busiest? <small>Emergency patients in ${aasta}</small></h2>${tulbaread(E.filter(h => h.emo).map(h => [h.kokku, esc(h.n), nf(h.kokku), nr(h)]), 'h')}<p class="mut">The list shows only emergency departments. ${E.filter(h => !h.emo && h.kokku).map(h => h.n === LASTE ? `Children are seen at ${esc(h.n)}, which had ${nf(h.kokku)} patients.` : `Emergency patients are also seen at ${esc(h.n)}: ${nf(h.kokku)} patients.`).join(' ')}</p>`; ules(); kaardile();
}
function naita(k, raami = true) {
  siin = k; haigla = null; const L = jarjest(k), [d, h] = L[0], muu = E.filter(z => !z.emo && z.n !== LASTE).map(z => [kaugus(z, k), z]).find(z => z[0] < d), laste = E.find(z => z.n === LASTE), dl = laste && kaugus(laste, k);
  $('pealkiri').textContent = `The nearest emergency department is ${vm(d)} away`; $('alapealkiri').textContent = `${h.n}. The distance is as the crow flies; by road it is longer.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}${kiire}<h2>Nearest emergency departments</h2>${read(L.slice(0, 3))}${muu ? `<p>Even closer, ${vm(muu[0])} away, is ${esc(muu[1].n)}. It takes emergency patients, but is not an emergency department.</p>` : ''}${dl < 9e4 ? `<h2>If a child needs help</h2>${read([[dl, laste]])}` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['apteegid', 'bussiga', 'kodu', 'synnitus'])}</div>`; ules(); kaardile(raami);
}
function naitaHaiglat(h) {
  haigla = h; leheKoht(1); $('pealkiri').textContent = h.n; $('alapealkiri').textContent = h.emo ? 'Emergency department (EMO).' : h.n === LASTE ? 'Emergency care for children.' : 'Takes emergency patients, but is not an emergency department.';
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All of Estonia')}${kiire}${faktid([[`Emergency patients in ${aasta}`, nf(h.kokku)], ['Average per day', nf(h.kokku / 365)], ['Admitted to hospital', `${nf(h.sisse)} or ${Math.round(h.sisse / h.kokku * 100)}%`], ...(siin ? [['Distance as the crow flies', vm(kaugus(h, siin))]] : [])])}`; ules(); kaardile(); if (m) mahutaKohad(m, siin ? [[siin.x, siin.y], [h.x, h.y]] : [[h.x - 25000, h.y - 18000], [h.x + 25000, h.y + 18000]], { maxZoom: 12, padding: varu(70) });
}
/** Kogu Eesti. Paremale jääb ruumi, muidu oleks Narva nuppude all. */
const koguEesti = duration => m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: { ...varu(10), ...(lai.matches ? { right: 90 } : { left: 4, right: 78 }) }, duration: rahulik.matches ? 0 : duration });
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }
/* ---- Kaart ---- */
/* Kogu Eesti vaates on iga EMO oma ala: seal on see EMO linnulennult lähim. Valitud koha juures on kolm lähimat EMO-t numbri ja kaugusega. */
const z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], TOONID = ['#2c3a86', '#37489c', '#24316f', '#4256ad']; let ALAD = [], PIIRID;
/** Lõikab hulknurga pooltasandiga: alles jääb osa, mis on punktile a lähemal kui punktile b. */
const loika = (P, a, b) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = b.x - a.x, ny = b.y - a.y, f = p => (p[0] - mx) * nx + (p[1] - my) * ny, R = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], u = f(p), v = f(q); if (u <= 0) R.push(p); if (u < 0 !== v < 0 && u !== v) { const t = u / (u - v); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return R; };
function alad() {
  const H = E.filter(h => h.emo), RING = PIIRID.k.flatMap(K => K.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push([360000 + (x += q[i]) * 100, 6370000 + (y += q[i + 1]) * 100]); return r; }));
  ALAD = H.map(h => { const T = []; for (const r of RING) { let P = r; for (const g of H) if (g !== h && P.length) P = loika(P, h, g); if (P.length > 2) T.push([[...P, P[0]].map(p => LEST.ll(...p))]); } return { h, T }; });
  const naaber = (a, b) => { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, d = Math.hypot(a.x - mx, a.y - my); return !H.some(q => q !== a && q !== b && Math.hypot(q.x - mx, q.y - my) < d); };      // kõrvuti alad saavad eri tooni
  for (const a of ALAD) { const K = new Set(ALAD.filter(b => b !== a && b.v !== undefined && naaber(a.h, b.h)).map(b => b.v)); a.v = [0, 1, 2, 3].find(i => !K.has(i)) ?? 0; }
}
function kaardile(raami) {
  if (!m) return; const L = siin ? jarjest(siin).slice(0, 3) : [], koht = h => L.findIndex(r => r[1] === h), on = haigla || L[0]?.[1], tel = !lai.matches;
  allikas(m, 'alad', FC(ALAD.map(a => ({ type: 'Feature', properties: { v: a.h === on ? '#d9662a' : TOONID[a.v], o: a.h === on ? .62 : siin ? .5 : .8 }, geometry: { type: 'MultiPolygon', coordinates: a.T } }))));
  allikas(m, 'haiglad', FC(E.filter(h => h.emo || h === on || !siin).map(h => { const i = koht(h), esi = h === on, tahtis = esi || i >= 0; return punkt(h.x, h.y, { i: nr(h), n: siin && !tahtis ? '' : h.n, l: h.n === LASTE ? 'Children’s hospital' : h.n.replace(/ (Keskh|Regionaalh|H)aigla$| Ülikooli Kliinikum$/, ''), y: siin && h.y > siin.y ? 1 : 0, d: i >= 0 ? vm(L[i][0]) : '', k: i >= 0 ? String(i + 1) : '+', r: esi ? 13 : i >= 0 ? 11 : h.emo && !siin ? 8 : 6, s: esi ? 9 : i >= 0 ? 8 - i : h.emo ? h.kokku / 1e5 : -1, v: esi ? '#ff9a5c' : i >= 0 || h.emo && !siin ? '#f3f6ff' : '#8ea3e6', kv: esi ? '#3a1605' : '#27327c', nv: esi ? '#ffd6b8' : '#fff' }); })));
  allikas(m, 'teed', FC((koht(on) < 0 && siin && on ? [[0, on], ...L] : L).map(([, h]) => joon([[siin.x, siin.y], [h.x, h.y]], { e: h === on }))));
  koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null;
  if (raami && siin) mahutaKohad(m, [[siin.x, siin.y], ...L.filter(r => r[0] <= Math.max(L[0][0] * 1.8, 6e3)).map(r => [r[1].x, r[1].y])], { maxZoom: 12.5, padding: { ...varu(tel ? 74 : 110, true), ...(tel ? { top: 150 } : {}) } });
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); alad(); const N = nimedeAlla(m); for (const i of ['alad', 'teed', 'haiglad']) allikas(m, i, FC([]));
  for (const l of m.getStyle().layers) if (/^label_/.test(l.id)) m.setLayerZoomRange(l.id, Math.max(l.minzoom ?? 0, 8.4), l.maxzoom ?? 24);      // haigla nimi ütleb linna enamasti juba ära
  m.addLayer({ id: 'alad', type: 'fill', source: 'alad', paint: { 'fill-color': ['get', 'v'], 'fill-opacity': z(6, ['get', 'o'], 8.5, ['*', ['get', 'o'], .75], 11.5, ['*', ['get', 'o'], .28]), 'fill-antialias': false } }, N);
  m.addLayer({ id: 'teed', type: 'line', source: 'teed', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['case', ['get', 'e'], '#ff9a5c', '#f3f6ff'], 'line-width': ['case', ['get', 'e'], 4.5, 2.2], 'line-opacity': ['case', ['get', 'e'], 1, .55] } });
  m.addLayer({ id: 'haiglad', type: 'circle', source: 'haiglad', layout: { 'circle-sort-key': ['get', 's'] }, paint: { 'circle-radius': z(6, ['get', 'r'], 10, ['*', ['get', 'r'], 1.45]), 'circle-color': ['get', 'v'], 'circle-stroke-color': '#10163a', 'circle-stroke-width': 2.5 } });
  m.addLayer({ id: 'rist', type: 'symbol', source: 'haiglad', layout: { 'text-field': ['get', 'k'], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, ['*', ['get', 'r'], 1.35], 10, ['*', ['get', 'r'], 1.9]), 'text-allow-overlap': true, 'text-ignore-placement': true, 'text-offset': [0, -.05] }, paint: { 'text-color': ['get', 'kv'] } });
  // Kaugel suumil on nimi lühike. Kodust põhja poole jääva haigla nimi läheb märgi kohale, et kodu märk seda ei kataks
  for (const y of [0, 1]) m.addLayer({ id: 'haigla-nimi' + y, type: 'symbol', source: 'haiglad', filter: ['==', ['get', 'y'], y], layout: { 'text-field': ['step', ['zoom'], ['case', ['==', ['get', 'd'], ''], ['get', 'l'], ['concat', ['get', 'n'], '\n', ['get', 'd']]], 6.9, ['format', ['get', 'n'], {}, ['case', ['==', ['get', 'd'], ''], '', '\n'], {}, ['get', 'd'], { 'font-scale': 1.15 }]], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 12.5, 10, 15.5), 'text-variable-anchor': y ? ['bottom', 'left', 'right', 'top'] : ['top', 'bottom', 'left', 'right'], 'text-radial-offset': z(6, 1.25, 10, 1.6), 'text-max-width': 9, 'text-line-height': 1.15, 'symbol-sort-key': ['-', 0, ['get', 's']] }, paint: { 'text-color': ['get', 'nv'], 'text-halo-color': '#0d1233', 'text-halo-width': 2 } });
  legend(m, [['punkt', '#ff9a5c', 'Nearest or selected department'], ['punkt', '#f3f6ff', 'Other emergency departments'], ['punkt', '#8ea3e6', 'Other emergency care'], ['ruut', '#4256ad', 'Area where this department is nearest']]); osutab(m, 'haiglad');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading hospitals …</p>'; let a; try { [a, PIIRID] = await Promise.all([andmed('emo'), hangi('../yhis/maakonnad.json')]); } catch (e) { return viga($('info'), e); }
  aasta = a.kuni; E = a.read.map(([n, x, y, emo, kokku, sisse]) => ({ n, x, y, emo, kokku, sisse }));
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { naitaAlgust(); koguEesti(700); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { n, h } = b.dataset; if (b.classList.contains('tagasi')) { if (haigla) return siin ? naita(siin) : algusesse(); kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (h) naitaHaiglat(E[h]); else if (n) { const k = { t: NAITED[n][0], x: NAITED[n][1], y: NAITED[n][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) koguEesti(0); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['haiglad']); if (f) naitaHaiglat(E[f.properties.i]); else siit(e.lngLat.lng, e.lngLat.lat); });
})();
