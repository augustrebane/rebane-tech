// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lähim erakorralise meditsiini osakond ehk EMO. Haiglad ja patsientide arvud on failis emo.json, asulate asukohad failis asulad.json (tooriistad/avaandmed/tervishoid.py)
let m, E, ASULAD, siin, haigla, koduM, aasta, kirjuta = () => {};
const NAITED = [['Otepää', 646885, 6437793], ['Mustvee', 669439, 6526888], ['Paldiski', 505647, 6579842], ['Ikla', 524361, 6415756], ['Ruhnu', 455038, 6406863]], LASTE = 'Tallinna Lastehaigla';
const kaugus = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), jarjest = k => E.filter(h => h.emo).map(h => [kaugus(h, k), h]).sort((a, b) => a[0] - b[0]), nr = h => E.indexOf(h);
const kiire = '<p class="kiire"><b>112</b><span>If a life is in danger, call right away. If it is not urgent, the family doctor advice line 1220 can help.</span></p>';
const read = L => `<ul class="kohad">${L.map(([d, h]) => `<li><button type="button" data-h="${nr(h)}"><b>${esc(h.n)}</b><small>${nf(h.kokku)} emergency patients in ${aasta}</small><u>${vm(d)}</u></button></li>`).join('')}</ul>`;
const ules = () => { document.querySelector('.sisu').scrollTop = 0; };
function naitaAlgust() {
  siin = haigla = null; koduM?.remove(); koduM = null; $('pealkiri').textContent = 'Where is the nearest emergency department?'; $('alapealkiri').textContent = 'Type an address or tap the map.';
  $('info').innerHTML = `${kiire}<h2>See an example</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>Where are there most patients?</h2><p class="mut">Emergency patients in ${aasta}.</p>${tulbaread(E.filter(h => h.emo).map(h => [h.kokku, esc(h.n), nf(h.kokku), nr(h)]), 'h')}`; ules(); kaardile();
}
function naita(k, raami = true) {
  siin = k; haigla = null; const L = jarjest(k), [d, h] = L[0], muu = E.filter(z => !z.emo && z.n !== LASTE).map(z => [kaugus(z, k), z]).find(z => z[0] < d), laste = E.find(z => z.n === LASTE), dl = laste && kaugus(laste, k);
  $('pealkiri').textContent = `The nearest emergency department is ${vm(d)} away`; $('alapealkiri').textContent = `${h.n}. The distance is as the crow flies; by road it is longer.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}${kiire}<h2>Nearest emergency departments</h2>${read(L.slice(0, 3))}${muu ? `<p>Even closer, ${vm(muu[0])} away, is ${esc(muu[1].n)}. It takes urgent patients, but is not an emergency department.</p>` : ''}${dl < 9e4 ? `<h2>If a child needs help</h2>${read([[dl, laste]])}` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['apteegid', 'bussiga', 'kodu', 'synnitus'])}</div>`; ules(); kaardile(raami);
}
function naitaHaiglat(h) {
  haigla = h; leheKoht(1); $('pealkiri').textContent = h.n; $('alapealkiri').textContent = h.emo ? 'Emergency department (EMO).' : h.n === LASTE ? 'Urgent care for children.' : 'Takes urgent patients, but is not an emergency department.';
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All of Estonia')}${kiire}${faktid([[`Emergency patients, ${aasta}`, nf(h.kokku)], ['Average per day', nf(h.kokku / 365)], ['Admitted to hospital', `${nf(h.sisse)} or ${Math.round(h.sisse / h.kokku * 100)}%`], ...(siin ? [['Distance as the crow flies', vm(kaugus(h, siin))]] : [])])}`; ules(); kaardile(); if (m) mahutaKohad(m, siin ? [[siin.x, siin.y], [h.x, h.y]] : [[h.x - 25000, h.y - 18000], [h.x + 25000, h.y + 18000]], { maxZoom: 12, padding: varu(70) });
}
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }
/* ---- Kaart ---- */
function kaardile(raami) {
  if (!m) return; const on = haigla || siin && jarjest(siin)[0][1]; m.setFilter('kiiredon', ['==', ['get', 'i'], on ? nr(on) : -1]);
  allikas(m, 'haiglad', FC(E.map((h, i) => punkt(h.x, h.y, { i, n: h.n, v: h.kokku, emo: !!h.emo, on: h === on })))); allikas(m, 'tee', FC(siin && on ? [joon([[siin.x, siin.y], [on.x, on.y]])] : []));
  koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null;
  if (raami && siin) mahutaKohad(m, [[siin.x, siin.y], ...jarjest(siin).slice(0, 2).map(r => [r[1].x, r[1].y])], { maxZoom: 12.5, padding: varu(70) });
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], J = E.map(() => []);
  // Iga asula juurest kiir lähima EMO-ni: nii on näha, milline ala on ühe haigla lähedal
  for (let i = 0, x = 0, y = 0; i < ASULAD.length; i += 2) { x += ASULAD[i]; y += ASULAD[i + 1]; const k = { x: x * 100, y: 6370000 + y * 100 }, h = jarjest(k)[0][1]; J[nr(h)].push([LEST.ll(k.x, k.y), LEST.ll(h.x, h.y)]); }
  allikas(m, 'kiired', FC(J.map((L, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'MultiLineString', coordinates: L } })))); for (const i of ['tee', 'haiglad']) allikas(m, i, FC([]));
  m.addLayer({ id: 'kiired', type: 'line', source: 'kiired', paint: { 'line-color': '#8ea3e6', 'line-width': z(6, .7, 10, 1.6), 'line-opacity': z(6, .34, 11, .16) } }, N); m.addLayer({ id: 'kiiredon', type: 'line', source: 'kiired', filter: ['==', ['get', 'i'], -1], paint: { 'line-color': '#ff9a5c', 'line-width': z(6, .9, 10, 2), 'line-opacity': z(6, .6, 11, .3) } }, N);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 3, 'line-dasharray': [.1, 2.2] } });
  const r = k => ['+', k * 6, ['*', k * .032, ['sqrt', ['get', 'v']]]]; m.addLayer({ id: 'haiglad', type: 'circle', source: 'haiglad', layout: { 'circle-sort-key': ['case', ['get', 'on'], 1, 0] }, paint: { 'circle-radius': z(6, r(1), 9, r(1.35), 12, r(1.7)), 'circle-color': ['case', ['get', 'on'], '#ff9a5c', ['get', 'emo'], '#f3f6ff', '#8ea3e6'], 'circle-stroke-color': '#10163a', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'rist', type: 'symbol', source: 'haiglad', layout: { 'text-field': '+', 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 17, 9, 24, 12, 30), 'text-allow-overlap': true, 'text-ignore-placement': true, 'text-offset': [0, -.06] }, paint: { 'text-color': '#33418f' } });
  m.addLayer({ id: 'haigla-nimi', type: 'symbol', source: 'haiglad', layout: { 'text-field': ['step', ['zoom'], ['case', ['get', 'on'], ['get', 'n'], ''], 7.8, ['get', 'n']], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 13, 9, 15), 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 1.25, 'symbol-sort-key': ['case', ['get', 'on'], 0, 1] }, paint: { 'text-color': ['case', ['get', 'on'], '#ffd6b8', '#fff'], 'text-halo-color': '#10163a', 'text-halo-width': 1.8 } });
  legend(m, [['punkt', '#f3f6ff', 'Emergency department; bigger circle, more patients'], ['punkt', '#8ea3e6', 'Other urgent care'], ['joon ohuke', '#8ea3e6', 'Line from a settlement to its nearest one']]); osutab(m, 'haiglad');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading hospitals …</p>'; let a; try { [a, ASULAD] = await Promise.all([andmed('emo'), hangi('asulad.json')]); } catch (e) { return viga($('info'), e); }
  aasta = a.kuni; E = a.read.map(([n, x, y, emo, kokku, sisse]) => ({ n, x, y, emo, kokku, sisse }));
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { naitaAlgust(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { n, h } = b.dataset; if (b.classList.contains('tagasi')) { if (haigla) return siin ? naita(siin) : algusesse(); kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (h) naitaHaiglat(E[h]); else if (n) { const k = { t: NAITED[n][0], x: NAITED[n][1], y: NAITED[n][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['haiglad']); if (f) naitaHaiglat(E[f.properties.i]); else siit(e.lngLat.lng, e.lngLat.lat); });
})();
