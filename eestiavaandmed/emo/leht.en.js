// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lähim erakorralise meditsiini osakond ehk EMO. Haiglad ja patsientide arvud on failis emo.json (tooriistad/avaandmed/tervishoid.py)
let m, E, siin, haigla, koduM, aasta, teele = {}, kirjuta = () => {};
const NAITED = [['Otepää', 646885, 6437793], ['Mustvee', 669439, 6526888], ['Paldiski', 505647, 6579842], ['Ikla', 524361, 6415756], ['Ruhnu', 455038, 6406863]], LASTE = 'Tallinna Lastehaigla';
const jarjest = k => { if (teele.k !== k) teele = { k, L: Teed.jarjest(k, E.filter(h => h.emo)), muu: Teed.jarjest(k, E.filter(h => !h.emo)) }; return teele.L; }, nr = h => E.indexOf(h), siit = h => [...teele.L, ...teele.muu].find(r => r.o === h);
const TORU = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.2 3h2.4c.5 0 .9.3 1 .8l.8 3.4c.1.4 0 .8-.3 1.100L9 10.200a12.500 12.500 0 0 0 4.800 4.800l1.900-2.100c.3-.3.7-.4 1.100-.3l3.400.8c.5.1.8.5.8 1v2.400c0 1.800-1.500 3.300-3.300 3.200C10.300 19.600 4.400 13.700 4 6.300 3.900 4.500 5.400 3 7.200 3z"/></svg>', ABI = [['112', 'A life is in danger', 'Emergency number', 'Call 112 if a life is in danger'], ['1220', 'It is not urgent', 'Family doctor advice line', 'Call 1220 if it is not urgent']];
const kiire = `<button type="button" class="abinupp" aria-haspopup="dialog">${TORU}Call 112 or 1220</button>`;
/** Aken, kus saab valida, kuhu helistada. Arvutis on numbrid lihtsalt näha: seal ei ole telefoni, millega helistada. */
function helista(nupp) {
  const d = document.createElement('dialog'), tel = matchMedia('(pointer: coarse)').matches; d.className = 'tutvustus klaas varskus abiaken'; d.tabIndex = -1; d.setAttribute('aria-labelledby', 'abi-nimi');
  d.innerHTML = `<button type="button" class="sulge" aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><h2 id="abi-nimi">Who should you call?</h2><div class="abiread">${ABI.map(([n, a, b, silt]) => `${tel ? `<a href="tel:${n}" aria-label="${silt}">` : '<p>'}<i>${TORU}</i><b>${n}</b><span>${a}<small>${b}</small></span>${tel ? '</a>' : '</p>'}`).join('')}</div>`;
  document.body.append(d); d.addEventListener('close', () => { d.remove(); nupp.focus({ preventScroll: true }); }); d.addEventListener('click', e => { if (aknaTaga(d, e) || e.target.closest('.sulge')) d.close(); }); d.showModal(); d.focus();
}
const read = L => `<ul class="kohad teega">${L.map(r => `<li><button type="button" data-h="${nr(r.o)}"><b>${esc(r.o.n)}</b><small>${r.praam ? 'Includes a ferry' : `${nf(r.o.kokku)} patients in ${aasta}`}</small>${Teed.rida(r)}</button></li>`).join('')}</ul>`;
const ules = () => { document.querySelector('.sisu').scrollTop = 0; };
function naitaAlgust() {
  Teed.oota(null); siin = haigla = null; koduM?.remove(); koduM = null; $('pealkiri').textContent = 'Where is the nearest emergency department?'; $('alapealkiri').textContent = 'Type an address or tap the map.';
  $('info').innerHTML = `${kiire}<h2>See an example</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>Which emergency departments are busiest? <small>Emergency patients in ${aasta}</small></h2>${tulbaread(E.filter(h => h.emo).map(h => [h.kokku, esc(h.n), nf(h.kokku), nr(h)]), 'h')}<p class="mut">The list shows only emergency departments. ${E.filter(h => !h.emo && h.kokku).map(h => h.n === LASTE ? `Children are seen at ${esc(h.n)}, which had ${nf(h.kokku)} patients.` : `Emergency patients are also seen at ${esc(h.n)}: ${nf(h.kokku)} patients.`).join(' ')}</p>`; ules(); kaardile();
}
function naita(k, raami = true) {
  if (!Teed.valmis) return Teed.oota(() => naita(k, raami));
  siin = k; haigla = null; const L = jarjest(k), r = L[0], saab = r.min !== null, muu = teele.muu.find(z => z.o.n !== LASTE && z.min !== null && z.min < r.min), laste = teele.muu.find(z => z.o.n === LASTE);
  $('pealkiri').textContent = saab ? `The nearest emergency department is about ${Teed.aeg(r.min)} away by car` : 'You cannot drive to an emergency department from here'; $('alapealkiri').textContent = saab ? `${r.o.n}, ${Teed.km(r.m)} by road.${r.praam ? ' The route includes a ferry; waiting for it adds time.' : ''}` : `As the crow flies, the nearest is ${r.o.n}, ${vm(r.d)} away.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}${kiire}<h2>${saab ? 'Which is quickest to reach by car?' : 'Nearest emergency departments'}</h2>${read(L.slice(0, 3))}${muu ? `<p>Even closer, ${Teed.aeg(muu.min)} away, is ${esc(muu.o.n)}. It takes emergency patients, but is not an emergency department.</p>` : ''}${laste && laste.min !== null && laste.min < 90 ? `<h2>If a child needs help</h2>${read([laste])}` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['apteegid', 'bussiga', 'kodu', 'synnitus'])}</div>`; ules(); kaardile(raami);
}
function naitaHaiglat(h) {
  Teed.oota(null); haigla = h; leheKoht(1); $('pealkiri').textContent = h.n; $('alapealkiri').textContent = h.emo ? 'Emergency department (EMO).' : h.n === LASTE ? 'Emergency care for children.' : 'Takes emergency patients, but is not an emergency department.';
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All of Estonia')}${kiire}${faktid([[`Emergency patients in ${aasta}`, nf(h.kokku)], ['Average per day', nf(h.kokku / 365)], ['Admitted to hospital', `${nf(h.sisse)} or ${Math.round(h.sisse / h.kokku * 100)}%`], ...(siin ? [siit(h).min === null ? ['Distance as the crow flies', vm(siit(h).d)] : ['By car from here', `about ${Teed.aeg(siit(h).min)}, ${Teed.km(siit(h).m)}`]] : [])])}`; ules(); kaardile(); if (m) mahutaKohad(m, siin ? Teed.rada(siin, h) : [[h.x - 25000, h.y - 18000], [h.x + 25000, h.y + 18000]], { maxZoom: 12, padding: varu(70) });
}
/** Kogu Eesti. Paremale jääb ruumi, muidu oleks Narva nuppude all. */
const koguEesti = duration => m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: { ...varu(10), ...(lai.matches ? { right: 90 } : { left: 4, right: 78 }) }, duration: rahulik.matches ? 0 : duration });
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }
/* ---- Kaart ---- */
/* Kogu Eesti vaates on iga EMO oma ala: sealt jõuab autoga just sinna kõige kiiremini (alad.json, tooriistad/avaandmed/emoalad.cjs). Valitud koha juures on kolm lähimat EMO-t ja tee nendeni. */
const z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], TOONID = ['#2c3a86', '#37489c', '#24316f', '#4256ad']; let ALAD = [];
function alad(A) {
  ALAD = E.filter(h => A[h.n]).map(h => ({ h, v: A[h.n][0], T: A[h.n][1].map(K => K.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push(LEST.ll(360000 + (x += q[i]) * 100, 6370000 + (y += q[i + 1]) * 100)); r.push(r[0]); return r; })) }));
}
function kaardile(raami) {
  if (!m) return; const L = siin ? jarjest(siin).slice(0, 3) : [], koht = h => L.findIndex(r => r.o === h), on = haigla || L[0]?.o, tel = !lai.matches;
  allikas(m, 'alad', FC(ALAD.map(a => ({ type: 'Feature', properties: { v: a.h === on ? '#d9662a' : TOONID[a.v], o: a.h === on ? .62 : siin ? .5 : .8 }, geometry: { type: 'MultiPolygon', coordinates: a.T } }))));
  allikas(m, 'haiglad', FC(E.filter(h => h.emo || h === on || !siin).map(h => { const i = koht(h), esi = h === on, tahtis = esi || i >= 0; return punkt(h.x, h.y, { i: nr(h), n: siin && !tahtis ? '' : h.n, l: h.n === LASTE ? 'Children’s hospital' : h.n.replace(/ (Keskh|Regionaalh|H)aigla$| Ülikooli Kliinikum$/, ''), y: siin && h.y > siin.y ? 1 : 0, d: i >= 0 ? L[i].min === null ? vm(L[i].d) : Teed.aeg(L[i].min) : '', k: i >= 0 ? String(i + 1) : '+', r: esi ? 13 : i >= 0 ? 11 : h.emo && !siin ? 8 : 6, s: esi ? 9 : i >= 0 ? 8 - i : h.emo ? h.kokku / 1e5 : -1, v: esi ? '#ff9a5c' : i >= 0 || h.emo && !siin ? '#f3f6ff' : '#8ea3e6', kv: esi ? '#3a1605' : '#27327c', nv: esi ? '#ffd6b8' : '#fff' }); })));
  allikas(m, 'teed', FC((koht(on) < 0 && siin && on ? [{ o: on }, ...L] : L).map(r => joon(Teed.rada(siin, r.o), { e: r.o === on }))));
  koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null;
  if (raami && siin) mahutaKohad(m, [[siin.x, siin.y], ...L.filter(r => (r.min ?? r.d / 1e3) <= Math.max((L[0].min ?? L[0].d / 1e3) * 1.6, 10)).flatMap(r => Teed.rada(siin, r.o))], { maxZoom: 12.5, padding: { ...varu(tel ? 74 : 110, true), ...(tel ? { top: 150 } : {}) } });
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m); for (const i of ['alad', 'teed', 'haiglad']) allikas(m, i, FC([]));
  for (const l of m.getStyle().layers) if (/^label_/.test(l.id)) m.setLayerZoomRange(l.id, Math.max(l.minzoom ?? 0, 8.4), l.maxzoom ?? 24);      // haigla nimi ütleb linna enamasti juba ära
  m.addLayer({ id: 'alad', type: 'fill', source: 'alad', paint: { 'fill-color': ['get', 'v'], 'fill-opacity': z(6, ['get', 'o'], 8.5, ['*', ['get', 'o'], .75], 11.5, ['*', ['get', 'o'], .28]), 'fill-antialias': false } }, N);
  m.addLayer({ id: 'teed-all', type: 'line', source: 'teed', filter: ['get', 'e'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#10163a', 'line-width': 8.5, 'line-opacity': .7 } });
  m.addLayer({ id: 'teed', type: 'line', source: 'teed', layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['case', ['get', 'e'], 1, 0] }, paint: { 'line-color': ['case', ['get', 'e'], '#ff9a5c', '#f3f6ff'], 'line-width': ['case', ['get', 'e'], 5, 2.6], 'line-opacity': ['case', ['get', 'e'], 1, .6] } });
  m.addLayer({ id: 'haiglad', type: 'circle', source: 'haiglad', layout: { 'circle-sort-key': ['get', 's'] }, paint: { 'circle-radius': z(6, ['get', 'r'], 10, ['*', ['get', 'r'], 1.45]), 'circle-color': ['get', 'v'], 'circle-stroke-color': '#10163a', 'circle-stroke-width': 2.5 } });
  m.addLayer({ id: 'rist', type: 'symbol', source: 'haiglad', layout: { 'text-field': ['get', 'k'], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, ['*', ['get', 'r'], 1.35], 10, ['*', ['get', 'r'], 1.9]), 'text-allow-overlap': true, 'text-ignore-placement': true, 'text-offset': [0, -.05] }, paint: { 'text-color': ['get', 'kv'] } });
  // Kaugel suumil on nimi lühike. Kodust põhja poole jääva haigla nimi läheb märgi kohale, et kodu märk seda ei kataks
  for (const y of [0, 1]) m.addLayer({ id: 'haigla-nimi' + y, type: 'symbol', source: 'haiglad', filter: ['==', ['get', 'y'], y], layout: { 'text-field': ['step', ['zoom'], ['case', ['==', ['get', 'd'], ''], ['get', 'l'], ['concat', ['get', 'n'], '\n', ['get', 'd']]], 6.9, ['format', ['get', 'n'], {}, ['case', ['==', ['get', 'd'], ''], '', '\n'], {}, ['get', 'd'], { 'font-scale': 1.15 }]], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 12.5, 10, 15.5), 'text-variable-anchor': y ? ['bottom', 'left', 'right', 'top'] : ['top', 'bottom', 'left', 'right'], 'text-radial-offset': z(6, 1.25, 10, 1.6), 'text-max-width': 9, 'text-line-height': 1.15, 'symbol-sort-key': ['-', 0, ['get', 's']] }, paint: { 'text-color': ['get', 'nv'], 'text-halo-color': '#0d1233', 'text-halo-width': 2 } });
  legend(m, [['punkt', '#ff9a5c', 'Nearest or selected department'], ['punkt', '#f3f6ff', 'Other emergency departments'], ['punkt', '#8ea3e6', 'Other emergency care'], ['ruut', '#4256ad', 'Area from which this one is quickest to reach']]); osutab(m, 'haiglad');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => kohalt(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = kiire + '<p class="ootab">Loading hospitals …</p>'; $('info').onclick = e => { const b = e.target.closest('.abinupp'); if (b) helista(b); }; let a, A; try { [a, A] = await Promise.all([andmed('emo'), hangi('alad.json')]); } catch (e) { viga($('info'), e); $('info').insertAdjacentHTML('afterbegin', kiire); return; }
  aasta = a.kuni; E = a.read.map(([n, x, y, emo, kokku, sisse]) => ({ n, x, y, emo, kokku, sisse })); alad(A);
  const kohalt = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { naitaAlgust(); koguEesti(700); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  ajalugu.lisa.h = [() => haigla?.n, n => { const h = E.find(h => h.n === n); if (h) naitaHaiglat(h); }]; $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('abinupp')) return helista(b); const { n, h } = b.dataset; if (b.classList.contains('tagasi')) { if (haigla) return siin ? naita(siin) : algusesse(); kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (h) naitaHaiglat(E[h]); else if (n) { const k = { t: NAITED[n][0], x: NAITED[n][1], y: NAITED[n][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  Teed.lae().catch(() => {}); m = await kaartP; siitOk(); joonista(); if (!siin) koguEesti(0); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['haiglad']); if (f) naitaHaiglat(E[f.properties.i]); else kohalt(e.lngLat.lng, e.lngLat.lat); });
})();
