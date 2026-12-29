// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lähim apteek. Apteegid on failis apteegid.json (Ravimiameti register, tooriistad/avaandmed/tervishoid.py), asulate asukohad EMO lehe failis asulad.json
let m, A, ASULAD, siin, apteek, koduM, kirjuta = () => {};
const NAITED = [['Käsmu', 608221, 6608903], ['Mustvee', 669439, 6526888], ['Ikla', 524361, 6415756], ['Ruhnu', 455038, 6406863], ['Otepää', 646885, 6437793]];
// Asula kaugus lähimast apteegist, meetrites: [piir, värv, tekst]
const KLASS = [[5e3, '#7df0b2', 'up to 5 km'], [1e4, '#cfe37a', '5–10 km'], [2e4, '#ffb35c', '10–20 km'], [1 / 0, '#ff6f61', 'over 20 km']], klass = d => KLASS.findIndex(r => d < r[0]);
const kaugus = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), jarjest = k => A.filter(a => a !== k).map(a => [kaugus(a, k), a]).sort((a, b) => a[0] - b[0]), nr = a => A.indexOf(a), ules = () => { document.querySelector('.sisu').scrollTop = 0; };
/** Vaba ruum kaardi servades: kodu märk vajab ülal ja nimi all rohkem kohta, arvutis katab nurka märkide selgitus. */
const ruum = () => { const v = varu(70, true); return { ...v, top: v.top + 34 }; };
const ilma = t => t.replace(/ (linn|alevik|alev|k\u00fcla)$/, ''), nimi = a => a.haru ? `Branch pharmacy, ${ilma(a.asula)}` : a.n, asub = a => a.haru ? a.n : ilma(a.asula), read = L => `<ul class="kohad">${L.map(([d, a]) => `<li><button type="button" data-a="${nr(a)}"><b>${esc(nimi(a))}</b><small>${esc(asub(a))}</small><u>${vm(d)}</u></button></li>`).join('')}</ul>`;
function naitaAlgust() {
  siin = apteek = null; koduM?.remove(); koduM = null; $('pealkiri').textContent = 'Where is the nearest pharmacy?'; $('alapealkiri').textContent = 'Type an address or tap the map.'; const L = KLASS.map((k, i) => ASULAD.filter(a => a.i === i).length), mx = Math.max(...L);
  $('info').innerHTML = `<h2>See an example</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>How far is a pharmacy from Estonia’s settlements?</h2><p class="mut">The number of settlements this far from the nearest pharmacy. A settlement is a village, small town or town.</p><ul class="maakonnad jaamad tervisread seisab">${KLASS.map(([, v, t], i) => `<li><span>${t}</span><i style="--p:${L[i] / mx * 100}%;--vt:${v}"></i><b>${nf(L[i])}</b></li>`).join('')}</ul>`; ules(); kaardile();
}
function naita(k, raami = true) {
  siin = k; apteek = null; const L = jarjest(k), [d, a] = L[0]; $('pealkiri').textContent = `The nearest pharmacy is ${vm(d)} away`; $('alapealkiri').textContent = `${nimi(a)}. The distance is as the crow flies; by road it is longer.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}<h2>Nearest pharmacies</h2>${read(L.slice(0, 4))}<p class="mut">Check the pharmacy’s website before you go to see if it is open.</p><h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['emo', 'bussiga', 'kodu', 'synnitus'])}</div>`; ules(); kaardile(raami);
}
function naitaApteeki(a) {
  apteek = a; leheKoht(1); const [d, b] = jarjest(a)[0]; $('pealkiri').textContent = nimi(a); $('alapealkiri').textContent = asub(a);
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All of Estonia')}${siin ? faktid([['Distance as the crow flies', vm(kaugus(a, siin))]]) : ''}<h2>Next pharmacy from here</h2>${read([[d, b]])}`; ules(); kaardile(); if (m) mahutaKohad(m, siin ? [[siin.x, siin.y], [a.x, a.y]] : [[a.x, a.y], [b.x, b.y]], { maxZoom: 14, padding: ruum() });
}
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }
/* ---- Kaart ---- */
function kaardile(raami) {
  if (!m) return; const on = apteek || siin && jarjest(siin)[0][1];
  allikas(m, 'apteegid', FC(A.map((a, i) => punkt(a.x, a.y, { i, n: a.haru ? 'Branch pharmacy' : a.n, on: a === on })))); allikas(m, 'tee', FC(siin && on ? [joon([[siin.x, siin.y], [on.x, on.y]])] : []));
  koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null;
  if (raami && siin) mahutaKohad(m, [[siin.x, siin.y], ...jarjest(siin).slice(0, 2).map(r => [r[1].x, r[1].y])], { maxZoom: 14.5, padding: ruum() });
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a]; for (const i of ['tee', 'apteegid']) allikas(m, i, FC([])); allikas(m, 'asulad', FC(ASULAD.map(a => punkt(a.x, a.y, { i: a.i }))));
  m.addLayer({ id: 'asulad', type: 'circle', source: 'asulad', layout: { 'circle-sort-key': ['get', 'i'] }, paint: { 'circle-radius': z(6, 1.7, 8, 3, 11, 6, 14, 10), 'circle-color': ['match', ['get', 'i'], ...KLASS.flatMap((k, i) => i < 3 ? [i, k[1]] : []), KLASS[3][1]], 'circle-opacity': z(6, .8, 11, .7, 14, .35) } }, N);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 3, 'line-dasharray': [.1, 2.2] } });
  m.addLayer({ id: 'apteegid', type: 'circle', source: 'apteegid', layout: { 'circle-sort-key': ['case', ['get', 'on'], 1, 0] }, paint: { 'circle-radius': z(6, ['case', ['get', 'on'], 10, 4.2], 9, ['case', ['get', 'on'], 13, 7], 13, ['case', ['get', 'on'], 16, 12]), 'circle-color': ['case', ['get', 'on'], '#ff9a5c', '#0f7f56'], 'circle-stroke-color': '#fff', 'circle-stroke-width': z(6, .9, 10, 2) } });
  m.addLayer({ id: 'rist', type: 'symbol', source: 'apteegid', layout: { 'text-field': '+', 'text-font': ['Noto Sans Bold'], 'text-size': z(6, ['case', ['get', 'on'], 21, 11], 9, ['case', ['get', 'on'], 26, 17], 13, ['case', ['get', 'on'], 31, 25]), 'text-allow-overlap': true, 'text-ignore-placement': true, 'text-offset': [0, -.06] }, paint: { 'text-color': '#fff' } });
  m.addLayer({ id: 'apteegi-nimi', type: 'symbol', source: 'apteegid', layout: { 'text-field': ['step', ['zoom'], ['case', ['get', 'on'], ['get', 'n'], ''], 10.5, ['get', 'n']], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 13, 12, 14), 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': 1.3, 'text-max-width': 9, 'symbol-sort-key': ['case', ['get', 'on'], 0, 1] }, paint: { 'text-color': ['case', ['get', 'on'], '#ffd6b8', '#fff'], 'text-halo-color': '#10163a', 'text-halo-width': 1.8 } });
  legend(m, [['punkt', '#0f7f56', 'Pharmacy'], ['punkt', KLASS[0][1], 'Settlement up to 5 km from a pharmacy'], ['punkt', KLASS[1][1], '5–10 km'], ['punkt', KLASS[2][1], '10–20 km'], ['punkt', KLASS[3][1], 'over 20 km']]); osutab(m, 'apteegid');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading pharmacies …</p>'; let a, d; try { [a, d] = await Promise.all([andmed('apteegid'), hangi('../emo/asulad.json')]); } catch (e) { return viga($('info'), e); }
  A = a.read.map(([n, x, y, asula, haru]) => ({ n, x, y, asula, haru })); ASULAD = []; for (let i = 0, x = 0, y = 0; i < d.length; i += 2) { const k = { x: (x += d[i]) * 100, y: 6370000 + (y += d[i + 1]) * 100 }; let b = 1 / 0; for (const p of A) b = Math.min(b, kaugus(p, k)); k.i = klass(b); ASULAD.push(k); }
  $('seis').textContent = kp(a.kuni); const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { naitaAlgust(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { n, a: i } = b.dataset; if (b.classList.contains('tagasi')) { if (apteek) return siin ? naita(siin) : algusesse(); kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (i) naitaApteeki(A[i]); else if (n) { const k = { t: NAITED[n][0], x: NAITED[n][1], y: NAITED[n][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['apteegid']); if (f) naitaApteeki(A[f.properties.i]); else siit(e.lngLat.lng, e.lngLat.lat); });
})();
