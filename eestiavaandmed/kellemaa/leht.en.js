// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kelle maa: riigi, valla, linna või eraisiku oma. Kogu Eesti kohta on maa.json ja riigimaa.webp (tooriistad/avaandmed/maaomand.py), lähedal küsib leht maatükid Maa- ja Ruumiameti katastrist. Omanike nimesid andmetes ei ole
let m, D, siin, vald, koduM, on, nihe = 0, kirjuta = () => {};
const WFS = 'https://gsavalik.envir.ee/geoserver/kataster/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=kataster:ky_kehtiv&outputFormat=application/json&propertyName=geom,tunnus,ov_nimi,siht1,siht2,pindala,maks_hind,omvorm&bbox=';
const VARV = ['#7db2ff', '#ffce63', '#8f97c4', '#c99bff'], NIMI = ['State land', 'Municipal land', 'Private land', 'Other owner'], RUUT = 1000, RAADIUS = 500, KAST = [[21.70, 59.75], [28.25, 59.75], [28.25, 57.50], [21.70, 57.50]];
const LIIK = { Riigiomand: 0, Munitsipaalomand: 1, Eraomand: 2, 'Kinnistamata eraomand': 2 }, liik = t => LIIK[t.omvorm] ?? 3, linn = n => n === 'Tallinn' || n.endsWith(' linn');
const SIHT = { MAATULUNDUSMAA: 'Farm and forest land', KAITSEALUNE_MAA: 'Protected land', ELAMUMAA: 'Residential land', TRANSPORDIMAA: 'Land for roads and streets', TOOTMISMAA: 'Industrial land', TURBATOOSTUSMAA: 'Land for peat extraction', ULDKASUTATAV_MAA: 'Land for public use', RIIGIKAITSEMAA: 'National defence land', MAETOOSTUSMAA: 'Mining land', VEEKOGUDE_MAA: 'Land under water bodies', UHISKONDLIKE_EHITISTE_MAA: 'Land for public buildings', ARIMAA: 'Commercial land', JAATMEHOIDLA_MAA: 'Waste storage land', SOTSIAALMAA: 'Land for social use' };
const NAITED = [['Tartu Town Hall Square', 659218, 6474296], ['Käsmu', 608221, 6608903], ['Otepää', 646885, 6437793], ['Freedom Square, Tallinn', 542400, 6588900]];
const RAAM = [[21.8, 57.5], [28.2, 59.7]], ules = () => { document.querySelector('.sisu').scrollTop = 0; }, osa = v => v > 0 && v < 1 ? 'under 1%' : `${Math.round(v)}%`, summa = L => L.reduce((a, b) => a + b, 0);
/** Neli rida: kui suur osa maast kellele kuulub. `L` on suurused liikide kaupa. */
const jaotus = (L, vesi = 0) => { const S = summa(L) + vesi || 1; return `<ul class="maakonnad jaamad tervisread seisab">${[[2, L[2]], [0, L[0]], [1, L[1]], [3, L[3]], [4, vesi]].filter(([i, v]) => i < 3 || v / S > .004).sort((a, b) => a[0] === 4 ? 1 : b[0] === 4 ? -1 : b[1] - a[1]).map(([i, v]) => `<li><span>${i === 4 ? 'Water or no plot' : NIMI[i]}</span><i style="--p:${v / S * 100}%;--vt:${i === 4 ? '#3d6f9e' : VARV[i]}"></i><b>${osa(v / S * 100)}</b></li>`).join('')}</ul>`; };
const suurus = v => v < 1e4 ? `${nf(v)} m²` : `${(v / 1e4).toLocaleString('en-GB', { maximumFractionDigits: v < 1e6 ? 1 : 0 })} ha`, valjakuid = v => { const n = v / 7140; return n < 1.5 ? '' : `, about ${nf(n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10)} football pitches`; };

/* ---- Maatükid allikast, kilomeetriste ruutudena ---- */
const TYKID = new Map(), RUUDUD = new Map(); let jarg = Promise.resolve(), toos = 0; const ootel = [];
/** Korraga neli päringut. Allikas vastab umbes iga kolmas kord veaga, seepärast proovime kohe uuesti, kokku kuni üheksa korda. */
const kysi = async b => { if (toos >= 4) await new Promise(r => ootel.push(r)); toos++; try { for (let i = 0; ; i++) try { const r = await fetch(`${WFS}${b.join()},EPSG:3301`, { signal: AbortSignal.timeout(20000) }); return (await r.json()).features; } catch (e) { if (i > 7) throw e; await new Promise(r => setTimeout(r, 120 * (i + 1))); } } finally { toos--; ootel.shift()?.(); } };
function kilomeeter(i, j) {
  const v = `${i}|${j}`; if (!RUUDUD.has(v)) RUUDUD.set(v, kysi([i * RUUT, j * RUUT, (i + 1) * RUUT, (j + 1) * RUUT]).then(L => { for (const f of L) if (f.geometry && !TYKID.has(f.properties.tunnus)) { const g = f.geometry, P = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates), X = P.flatMap(p => p[0].map(q => q[0])), Y = P.flatMap(p => p[0].map(q => q[1])); TYKID.set(f.properties.tunnus, { ...f.properties, P, k: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }); } }).catch(e => { RUUDUD.delete(v); throw e; }));
  return RUUDUD.get(v);
}
const kastis = (a, b, c, d) => { const L = []; for (let i = Math.floor(a / RUUT); i <= Math.floor(c / RUUT); i++) for (let j = Math.floor(b / RUUT); j <= Math.floor(d / RUUT); j++) L.push([i, j]); return L; };
const sees = (t, x, y) => { if (x < t.k[0] || x > t.k[2] || y < t.k[1] || y > t.k[3]) return false; let s = false; for (const p of t.P) for (const R of p) for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > y !== R[j][1] > y && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) s = !s; return s; };
const tykk = (x, y) => { for (const t of TYKID.values()) if (sees(t, x, y)) return t; };
/** Kui suur osa maast kuni 500 m kaugusel kellele kuulub: joonistame maatükid väikesele pildile ja loeme värvid kokku. */
function ymbrus(x, y) {
  const n = 250, k = n / RAADIUS / 2, C = document.createElement('canvas'); C.width = C.height = n; const q = C.getContext('2d', { willReadFrequently: true }), V = ['#ff0000', '#00ff00', '#0000ff', '#ff00ff']; for (const t of TYKID.values()) { if (t.k[0] > x + RAADIUS || t.k[2] < x - RAADIUS || t.k[1] > y + RAADIUS || t.k[3] < y - RAADIUS) continue; q.fillStyle = V[liik(t)]; for (const p of t.P) { q.beginPath(); for (const R of p) { R.forEach(([a, b], i) => q[i ? 'lineTo' : 'moveTo']((a - x + RAADIUS) * k, (y + RAADIUS - b) * k)); q.closePath(); } q.fill('evenodd'); } }
  const A = q.getImageData(0, 0, n, n).data, L = [0, 0, 0, 0]; let vesi = 0; for (let j = 0, i = 0; j < n; j++) for (let a = 0; a < n; a++, i += 4) { if (Math.hypot(a + .5 - n / 2, j + .5 - n / 2) > n / 2) continue; const r = A[i] > 127, g = A[i + 1] > 127, b = A[i + 2] > 127; if (A[i + 3] < 128 || !r && !g && !b) vesi++; else L[g ? 1 : r && b ? 3 : r ? 0 : 2]++; } return [L, vesi];
}

/* ---- Leht ---- */
const kogu = () => Object.values(D.ov).reduce((s, L) => s.map((v, i) => v + L[i]), [0, 0, 0, 0]), osad = n => { const L = D.ov[n], S = summa(L); return L.map(v => v / S * 100); };
function naitaAlgust() {
  siin = vald = on = null; $('pealkiri').textContent = 'Whose land are you standing on?'; $('alapealkiri').textContent = 'Type an address or tap the map.'; const L = Object.keys(D.ov).map(n => [osad(n)[0], n]).sort((a, b) => b[0] - a[0]);
  $('info').innerHTML = `<h2>See an example</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>Who owns Estonia’s land?</h2>${jaotus(kogu())}<h2>Where does the state own the most? <small>Share of the municipality’s land</small></h2>${tulbaread(L.slice(0, 5).map(([v, n]) => [v, n, osa(v), n]), 'v', undefined, 100)}<h2>Where does it own the least?</h2>${tulbaread(L.slice(-5).reverse().map(([v, n]) => [v, n, osa(v), n]), 'v', undefined, 100)}`; ules(); kaardile();
}
/** Vald või linn: kellele selle maa kuulub. */
function naitaValda(n) {
  vald = n; siin = on = null; leheKoht(1); const P = osad(n); $('pealkiri').textContent = `${n}: the state owns ${osa(P[0])} of the land`; $('alapealkiri').textContent = `The Estonian average is ${osa(kogu()[0] / summa(kogu()) * 100)}.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}<h2>Who owns the land?</h2>${jaotus(D.ov[n])}<p class="mut">Zoom in to see single plots. Tap a plot to see who owns it.</p>`; ules(); kaardile(true);
}
const PEALKIRI = t => [`This is state land`, linn(t.ov_nimi) ? 'This land belongs to the city' : 'This land belongs to the municipality', 'This is private land', { Segaomand: 'This land has several owners', 'Omandi ulatus selgitamisel': 'The owner of this land is still being determined' }[t.omvorm] || (t.omvorm ? 'This land belongs to a public institution' : 'The data does not say who owns this land')][liik(t)];
/** Kas siin tohib käia: keskkonnaseadustiku üldosa seadus, paragrahvid 32–36. */
const TOHIB = t => t.siht1 === 'ELAMUMAA' && liik(t) === 2 ? 'You may be in someone’s yard only with the owner’s permission.' : t.siht1 === 'RIIGIKAITSEMAA' ? 'Access to national defence land may be forbidden. Look out for signs.' : liik(t) === 2 ? 'You may walk here unless the owner has fenced the land or put up a sign. In the yard of a building you need the owner’s permission.' : 'You may usually walk here. In some places it is still forbidden, such as parts of nature reserves or the yard of a building. Look out for signs.';
const KORJA = t => t.siht1 === 'ELAMUMAA' || t.siht1 === 'RIIGIKAITSEMAA' || !['MAATULUNDUSMAA', 'KAITSEALUNE_MAA'].includes(t.siht1) ? '' : ' You may pick berries and mushrooms unless the owner has forbidden it.';
async function naita(k, raami = true) {
  const nr = ++nihe; siin = k; vald = on = null; $('pealkiri').textContent = 'Checking whose land this is …'; $('alapealkiri').textContent = k.t; $('info').innerHTML = `${tagasiNool('All of Estonia')}<p class="ootab">Loading plots …</p>`; ules(); kaardile(raami);
  try { await kilomeeter(Math.floor(k.x / RUUT), Math.floor(k.y / RUUT)); } catch { if (nr === nihe) { $('pealkiri').textContent = 'Could not load the plots'; $('info').innerHTML = `${tagasiNool('All of Estonia')}<p>The Land and Spatial Development Board’s database is not responding right now. Try again soon.</p><button type="button" class="nupp" data-uuesti>Try again</button>`; } return; }
  if (nr !== nihe) return; const t = on = tykk(k.x, k.y);
  if (t) { $('pealkiri').textContent = PEALKIRI(t); $('alapealkiri').textContent = `${SIHT[t.siht1] || 'Land without a set purpose'}, the plot is ${suurus(t.pindala)}${valjakuid(t.pindala)}.`; } else { $('pealkiri').textContent = 'There is no plot here'; $('alapealkiri').textContent = 'This is water or another area that is not in the cadastre.'; }
  const n = t?.ov_nimi, sisu = ym => `${tagasiNool('All of Estonia')}${t ? `<h2>May I walk here?</h2><p>${TOHIB(t)}${KORJA(t)}</p>` : ''}<h2>Who owns the land around here? <small>Within 500 m</small></h2>${ym}${t ? `<h2>About this plot</h2>${faktid([['Purpose', SIHT[t.siht1] || 'Not set'], ['Size', suurus(t.pindala)], ...(+t.maks_hind ? [['Taxable value', `${nf(+t.maks_hind)} €`]] : []), ['Cadastral number', t.tunnus]])}<p class="mut">The taxable value is the state’s estimate used for land tax. It is not a sale price.</p>` : ''}${n && D.ov[n] ? `<h2>${esc(n)} <small>Who owns the land</small></h2>${jaotus(D.ov[n])}` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['kodu', 'majad', 'vanad', 'maasees'])}</div>`;
  $('info').innerHTML = sisu('<p class="ootab">Counting the plots around here …</p>'); ules(); tykid(); const hoia = () => document.querySelector('.sisu').scrollTop;
  try { await Promise.all(kastis(k.x - RAADIUS, k.y - RAADIUS, k.x + RAADIUS, k.y + RAADIUS).map(r => kilomeeter(...r))); } catch { if (nr === nihe) { $('info').innerHTML = sisu('<p class="mut">Could not load the plots around here right now.</p>'); } return; }
  if (nr !== nihe) return; const y = hoia(); $('info').innerHTML = sisu(jaotus(...ymbrus(k.x, k.y))); document.querySelector('.sisu').scrollTop = y; tykid();
}
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }

/* ---- Kaart ---- */
/** Maatükid kaardile. Lähedal küsime allikast kõik nähtavad ruudud. */
const LL = new WeakMap(), kuju = t => { if (!LL.has(t)) LL.set(t, t.P.map(p => p.map(R => R.map(q => LEST.ll(...q))))); return LL.get(t); }, tykiks = t => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: kuju(t) }, properties: { i: liik(t) } });
function tykid() {
  if (!m) return; const L = []; if (m.getZoom() > 12.7) { const b = m.getBounds(), P = [[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()], [b.getWest(), b.getNorth()], [b.getEast(), b.getSouth()]].map(q => LEST.xy(...q)), X = P.map(p => p[0]), Y = P.map(p => p[1]), [a, c, d, e] = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; for (const t of TYKID.values()) if (t.k[0] < d && t.k[2] > a && t.k[1] < e && t.k[3] > c) L.push(tykiks(t)); }
  allikas(m, 'tykid', FC(L)); allikas(m, 'on', FC(on ? [tykiks(on)] : []));
}
let kysin = 0; async function lahedal() {
  if (!m || m.getZoom() < 12.8) return tykid(); const nr = ++kysin, b = m.getBounds(), P = [[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()], [b.getWest(), b.getNorth()], [b.getEast(), b.getSouth()]].map(q => LEST.xy(...q)), X = P.map(p => p[0]), Y = P.map(p => p[1]), [x, y] = LEST.xy(m.getCenter().lng, m.getCenter().lat);
  const L = kastis(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)).map(([i, j]) => [i, j, Math.hypot((i + .5) * RUUT - x, (j + .5) * RUUT - y)]).sort((a, c) => a[2] - c[2]).slice(0, 36); tykid(); let aeg = 0; const naeb = () => { if (nr === kysin && !aeg) aeg = setTimeout(() => { aeg = 0; tykid(); }, 250); }; await Promise.all(L.map(([i, j]) => kilomeeter(i, j).then(naeb).catch(() => {})));
}
let PIIRID; const vallaPiir = async n => { PIIRID ??= hangi('../rahvastik/piirid.json'); const K = (await PIIRID).k[n]; return K && K.map(q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([36e4 + (x += q[i]) * 100, 637e4 + (y += q[i + 1]) * 100]); return [...o, o[0]]; }); };
async function kaardile(raami) {
  if (!m) return; koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null; tykid(); allikas(m, 'vald', FC([])); const n = vald;
  if (siin && raami) mahutaKohad(m, [[siin.x - 420, siin.y - 420], [siin.x + 420, siin.y + 420]], { maxZoom: 15.4, padding: varu(20, true) });
  if (n) { let K; try { K = await vallaPiir(n); } catch { return; } if (K && vald === n) { allikas(m, 'vald', FC(K.map(R => joon(R)))); if (raami) mahutaKohad(m, K.flat(), { padding: varu(30, true) }); } }
}
function joonista() {
  const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a]; reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); m.addSource('riigimaa', { type: 'image', url: 'riigimaa.webp', coordinates: KAST });
  m.addLayer({ id: 'riigimaa', type: 'raster', source: 'riigimaa', maxzoom: 13.7, paint: { 'raster-opacity': z(6, .78, 11, .62, 12.6, .5, 13.6, 0), 'raster-fade-duration': 0 } }, N);
  for (const i of ['tykid', 'on', 'vald']) allikas(m, i, FC([]));
  m.addLayer({ id: 'tykid', type: 'fill', source: 'tykid', minzoom: 12.9, paint: { 'fill-color': ['match', ['get', 'i'], 0, VARV[0], 1, VARV[1], 3, VARV[3], VARV[2]], 'fill-opacity': z(12.9, 0, 13.6, ['match', ['get', 'i'], 2, .07, .5]) } }, N);
  m.addLayer({ id: 'servad', type: 'line', source: 'tykid', minzoom: 12.9, paint: { 'line-color': ['match', ['get', 'i'], 0, VARV[0], 1, VARV[1], 3, VARV[3], '#c9cff0'], 'line-width': z(13, .4, 16, 1.2), 'line-opacity': z(12.9, 0, 13.6, .6) } }, N);
  m.addLayer({ id: 'vald', type: 'line', source: 'vald', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 2.4 } }, N);
  m.addLayer({ id: 'on-pind', type: 'fill', source: 'on', paint: { 'fill-color': '#fff', 'fill-opacity': .2 } }, N); m.addLayer({ id: 'on', type: 'line', source: 'on', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 3 } }, N);
  legend(m, [['ruut', VARV[0], NIMI[0]], ['ruut', VARV[1], NIMI[1]], ['ruut', '#3a4272', NIMI[2]], ['ruut', VARV[3], 'Other owner']]);
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await hangi('maa.json'); } catch (e) { return viga($('info'), e); }
  $('seis').textContent = kp(D.seis); const kohaks = k => { if (k) { kirjuta(k.t); vali(k); } }, siit = (lon, lat) => kaardilt(lon, lat, kohaks), algusesse = () => { nihe++; naitaAlgust(); m?.fitBounds(RAAM, { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  ajalugu.lisa.v = [() => vald, n => { if (n) naitaValda(n); }]; $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { n, v } = b.dataset; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if ('uuesti' in b.dataset) naita(siin, false); else if (v) naitaValda(v); else if (n) { const [t, x, y] = NAITED[n]; kohaks({ t, x, y }); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds(RAAM, { padding: varu(10), duration: 0 }); kaardile(true); m.on('moveend', lahedal); lahedal(); m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
})();
