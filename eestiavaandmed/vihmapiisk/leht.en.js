// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuhu voolab sinu vihmapiisk: jõed ja nende järgnevus on failis joed.json (tooriistad/avaandmed/joed.py), teekonna leiab leht ise
const MERED = [['Gulf of Finland', 'the drop reaches the Gulf of Finland', 'the Gulf of Finland', '#4a97f2'], ['Väinameri Sea', 'the drop reaches the Väinameri Sea', 'the Väinameri Sea', '#3fbf86'], ['Gulf of Riga', 'the drop reaches the Gulf of Riga', 'the Gulf of Riga', '#e07fb8'], ['Baltic Sea', 'the drop reaches the open Baltic Sea', 'the open Baltic Sea', '#d9a52e'], ['Gulf of Riga', 'the drop reaches Latvia and then the Gulf of Riga', 'the Gulf of Riga through Latvia', '#e07fb8'], ['Lake Ülemiste', 'the drop reaches Lake Ülemiste, Tallinn’s drinking water', 'Lake Ülemiste', '#cfe2ff'], ['', 'the drop goes underground or stays in a lake', '', '#8089c4']];
const PAIGAD = [['Emumägi', 626100, 6533900], ['Viljandi', 593600, 6470500], ['Valga', 620300, 6406300], ['Kuressaare', 411200, 6457900]], X0 = 365000, Y1 = 6635000, RUUT = 2000;
/** Suuremate jõgede valgalade värvid: naabrid on eri värvi. */
const JOEVARV = { 'Emajõgi': '#4f9ef0', 'Pärnu jõgi': '#f0954a', 'Kasari jõgi': '#57c48c', 'Jägala jõgi': '#e07ab8', 'Võhandu jõgi': '#f2c84e', 'Koiva jõgi': '#b48df2', 'Pirita jõgi': '#f4716d', 'Purtse jõgi': '#f2a65a', 'Narva jõgi': '#6fd3d9', 'Keila jõgi': '#d3dd5a', 'Kullavere jõgi': '#9ddb78', 'Rannapungerja jõgi': '#ff95a6', 'Kunda jõgi': '#8fa8ff', 'Piusa jõgi': '#5bd2b1', 'Vihterpalu jõgi': '#dcaaff', 'Audru jõgi': '#8fd0ff' };
let JOGEDE = null, jogi = false;
let m, J, L, MAA, VORK, tee, siin, algusM, piiskM, kaader = 0, pikim, kirjuta = () => {};
/* ---- Andmed ---- */
/** Milline meri on selle rannapunkti ees. Sama jaotus on failis joed.py. */
const laht = (x, y) => x > 477500 && y > 6555000 ? 0 : x < 388500 && y < 65e5 || x < 404000 && y > 6472000 && y < 65e5 ? (x < 392500 - Math.max(0, 6455000 - y) * .35 || y > 6472000 ? 3 : 2) : x < 418000 && y >= 648e4 && y < 65e5 || x < 412000 && y >= 65e5 || y > 6538000 && x < 434000 || y > 6556000 ? 3 : y > 6494000 || x > 44e4 && y > 6486000 || x > 462000 && y > 6476000 && x < 48e4 ? 1 : 2;
/** 500 m ruut: 0 meri, 1 Peipsi, 2 Võrtsjärv, 3 ja rohkem maismaa osad. */
const maal = (x, y) => { const r = MAA[Math.floor((Y1 - y) / 500)]; let c = Math.floor((x - X0) / 500); if (!r || c < 0) return 0; for (let i = 0; i < r.length; i += 2) if ((c -= r[i + 1]) < 0) return r[i]; return 0; };
function valmista() {
  MAA = J.maa; VORK = new Map();
  L = J.L.map(([n, meri, a, v, jarv, u, km, D]) => { const P = []; let x = X0, y = Y1, s = 0; for (let i = 0; i < D.length; i += 2) { x += D[i] * 10; y -= D[i + 1] * 10; if (P.length) s += Math.hypot(D[i], D[i + 1]) * 10; P.push([x, y]); } return { n, meri, a, v, jarv, u, km, P, f: s ? km / s : .001 }; }); // f: mitu kilomeetrit on üks meeter lihtsustatud joonel
  L.forEach((l, i) => { for (let n = 1; n < l.P.length; n++) { const [a, b] = [l.P[n - 1], l.P[n]], k = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1200) || 1; let eel; for (let t = 0; t <= k; t++) { const v = `${Math.floor((a[0] + (b[0] - a[0]) * t / k) / RUUT)},${Math.floor((a[1] + (b[1] - a[1]) * t / k) / RUUT)}`; if (v === eel) continue; eel = v; if (!VORK.has(v)) VORK.set(v, []); VORK.get(v).push(i, n); } } });
}
/** Lähim koht vooluveel samal maismaa osal. */
function lahimOja(x, y, osa) {
  let b = { d: Infinity }; const cx = Math.floor(x / RUUT), cy = Math.floor(y / RUUT);
  for (let r = 0; r < 16 && b.d > (r - 1) * RUUT; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : Math.max(1, 2 * r)) {
    const V = VORK.get(`${cx + i},${cy + j}`); if (!V) continue;
    for (let k = 0; k < V.length; k += 2) { const P = L[V[k]].P, [p, q] = [P[V[k + 1] - 1], P[V[k + 1]]], dx = q[0] - p[0], dy = q[1] - p[1], t = Math.min(1, Math.max(0, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))), X = p[0] + dx * t, Y = p[1] + dy * t, d = Math.hypot(X - x, Y - y); if (d < b.d) { const o = maal(X, Y); if (o < 3 || o === osa) b = { d, i: V[k], n: V[k + 1], x: X, y: Y }; } }
  }
  return b;
}
/** Lähim mere, Peipsi või Võrtsjärve ruut. */
function lahimRand(x, y) { let b = { d: Infinity }; for (let r = 1; r < 60 && b.d > r * 500; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) { const X = x + i * 500, Y = y + j * 500, k = maal(X, Y), d = Math.hypot(i, j) * 500; if (k < 3 && d < b.d) b = { d, x: X, y: Y, k }; } return b; }
/** Jõest mereni. `R`: jõed ja järved järjekorras, `T`: punktid, `km`: pikkus. */
function allavoolu(i, n, T, R) {
  const kaidud = new Set(); let km = 0;
  while (i >= 0 && !kaidud.has(i)) {
    kaidud.add(i); const l = L[i], E = R.at(-1); let s = 0, eel = T.at(-1); if (kaidud.size > 1 || n === 0) eel = l.P[n];
    for (; n < l.P.length; n++) { const p = l.P[n]; s += Math.hypot(p[0] - eel[0], p[1] - eel[1]); eel = p; T.push(p); } s *= l.f; km += s;
    if (E?.n === l.n) E.km += s; else R.push({ n: l.n, km: s }); if (l.jarv >= 0) R.push({ n: J.jarved[l.jarv], jarv: true }); if (l.a < 0) return { km, meri: l.meri }; n = l.v; i = l.a;
  }
  return { km, meri: 6 };
}
const suurim = n => L.reduce((b, l, i) => l.n === n && (b < 0 || l.km > L[b].km) ? i : b, -1);
function teekond(x, y) {
  let osa = maal(x, y); if (osa < 3) { const O = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([i, j]) => maal(x + i * 500, y + j * 500)).filter(k => k >= 3); if (O.length && osa === 0) osa = O[0]; }
  const T = [[x, y]], R = []; let r = osa < 3 ? { d: 0, x, y, k: osa } : lahimRand(x, y); if (osa === 0) return null;
  const o = osa < 3 ? { d: Infinity } : lahimOja(x, y, osa);
  if (r.d + 300 < o.d) { if (!r.k) { T.push([r.x, r.y]); return { T, R, km: r.d / 1000, meri: laht(r.x, r.y), otse: true }; } if (r.d) T.push([r.x, r.y]); R.push({ n: r.k === 1 ? 'Lake Peipus' : 'Lake Võrtsjärv', jarv: true }); const v = allavoolu(suurim(r.k === 1 ? 'Narva jõgi' : 'Emajõgi'), 0, T, R); return { T, R, ...v }; }
  T.push([o.x, o.y]); return { T, R, oja: 1, ...allavoolu(o.i, o.n, T, R) };
}
/* ---- Kaart ---- */
const merc = ([x, y]) => { const [lo, la] = LEST.ll(x, y), s = Math.sin(la * Math.PI / 180); return [lo / 360, .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI), lo, la]; };
const PIISK = '<svg viewBox="0 0 32 44" width="32" height="44" aria-hidden="true"><path d="M16 2c5 9 13 16 13 26a13 13 0 0 1-26 0C3 18 11 11 16 2z" fill="#4a97f2" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M9.500 28a6.500 6.500 0 0 0 6.500 6.500" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></svg>';
const varvid = u => ['step', ['line-progress'], '#ffb27d', Math.min(.99999, Math.max(1e-5, u)), 'rgba(255,178,125,0)'];
function sea(u) {
  if (!tee?.M) return; const { M, D } = tee, s = D.at(-1) * u; let i = 1; while (i < D.length - 1 && D[i] < s) i++; const f = Math.min(1, Math.max(0, (s - D[i - 1]) / (D[i] - D[i - 1] || 1))), a = M[i - 1], b = M[i];
  piiskM.setLngLat([a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f]); m.setPaintProperty('tee', 'line-gradient', varvid(u)); m.setPaintProperty('teekuma', 'line-gradient', varvid(u)); m.setLayoutProperty('merenimi', 'visibility', u >= 1 ? 'visible' : 'none');
}
/** Piisk liigub mööda teed, pikem tee võtab natuke kauem. */
function voola() { cancelAnimationFrame(kaader); if (!m || !tee) return; if (rahulik.matches) return sea(1); const kestab = 1800 + Math.min(6500, tee.km * 28), t0 = performance.now() + 500, samm = t => { const u = Math.min(1, Math.max(0, (t - t0) / kestab)), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; sea(e); if (u < 1) kaader = requestAnimationFrame(samm); }; sea(0); kaader = requestAnimationFrame(samm); }
function naitaTeed(raami = true) {
  if (!m) return; algusM?.remove(); algusM = null; if (!tee) { allikas(m, 'tee', FC([]), { lineMetrics: true }); return; }
  tee.M = tee.T.map(merc); let s = 0; tee.D = tee.M.map((p, i) => i ? s += Math.hypot(p[0] - tee.M[i - 1][0], p[1] - tee.M[i - 1][1]) : 0);
  allikas(m, 'tee', { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: tee.M.map(p => [p[2], p[3]]) } }); const e = tee.T.at(-1); allikas(m, 'merenimi', FC([punkt(...e, { t: MERED[tee.meri][0] })]));
  if (siin) algusM = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true });
  piiskM ??= new maplibregl.Marker({ element: Object.assign(document.createElement('div'), { className: 'piisk', innerHTML: PIISK }), anchor: 'bottom' }).setLngLat([25, 58]).addTo(m);
  if (raami) mahutaKohad(m, tee.T, { maxZoom: 12 }); voola();
}
/** Kelle vesi see on: viimane jõgi enne merd või Peipsi järve. */
const koguja = R => { const p = R.findIndex(r => r.jarv && r.n === 'Peipsi järv'), L2 = (p > 0 ? R.slice(0, p) : R).filter(r => !r.jarv); return L2.at(-1)?.n; };
const valgaladeKaart = () => { if (!m || !JOGEDE || m.getSource('valgalad')) return; const kuju = d => { let x = 0, y = 0; const P = []; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; P.push(LEST.ll(X0 + x * 100, Y1 - y * 100)); } return [...P, P[0]]; };
  allikas(m, 'valgalad', FC(JOGEDE.V.map(([n, , , K]) => { const O = []; for (const [auk, d] of K) auk ? O.at(-1).push(kuju(d)) : O.push([kuju(d)]); return { type: 'Feature', properties: { n, v: JOEVARV[n] || '#8fa3c8' }, geometry: { type: 'MultiPolygon', coordinates: O } }; }))); allikas(m, 'valganimed', FC(JOGEDE.V.map(([n, , s, K]) => { const d = K.filter(k => !k[0]).sort((a, b) => b[1].length - a[1].length)[0][1]; let x = 0, y = 0, sx = 0, sy = 0; for (let i = 0; i < d.length; i += 2) { x += d[i]; y += d[i + 1]; sx += x; sy += y; } const k = d.length / 2; return punkt(X0 + sx / k * 100, Y1 - sy / k * 100, { t: liiginimi(n), s }); })));
  const nahtav = { 'fill-opacity': 0, 'fill-opacity-transition': { duration: rahulik.matches ? 0 : 700 } }; m.addLayer({ id: 'valgalad', type: 'fill', source: 'valgalad', paint: { 'fill-color': ['get', 'v'], ...nahtav } }, 'joed'); m.addLayer({ id: 'valgapiir', type: 'line', source: 'valgalad', layout: { 'line-join': 'round' }, paint: { 'line-color': '#0b0f2d', 'line-width': 1.6, 'line-opacity': 0 } }, 'joed');
  m.addLayer({ id: 'valganimed', type: 'symbol', source: 'valganimed', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 6, 12, 9, 16], 'symbol-sort-key': ['-', ['get', 's']], 'text-max-width': 6, visibility: 'none' }, paint: { 'text-color': '#fff', 'text-halo-color': '#0b0f2d', 'text-halo-width': 2.2 } }, 'merenimi'); };
const MERELEGEND = () => [0, 1, 2, 3].map(i => ['joon', MERED[i][3], `Flows to ${MERED[i][2]}`]), TEELEGEND = () => ['joon', '#ffb27d', 'Your drop’s route'];
/** Kaart värvitud kas mere või jõe järgi. */
async function varvi(on) {
  jogi = on; for (const b of $('varvimine').children) b.setAttribute('aria-pressed', (b.dataset.v === 'jogi') === on); ajalugu.varsti();
  if (on && !JOGEDE) try { JOGEDE = await hangi('valgalad.json'); } catch (e) { console.warn(e.message); teade('The river basins could not be loaded right now.'); return varvi(false); }
  if (tee && $('kogujad')) $('kogujad').outerHTML = vesi(); if (!m?.getLayer('joed')) return; valgaladeKaart(); if (!m.getLayer('valgalad')) return;
  m.setPaintProperty('valgalad', 'fill-opacity', jogi ? .62 : 0); m.setPaintProperty('valgapiir', 'line-opacity', jogi ? .8 : 0); m.setLayoutProperty('valganimed', 'visibility', jogi ? 'visible' : 'none'); m.setPaintProperty('joed', 'line-color', jogi ? 'rgba(255,255,255,.55)' : ['match', ['get', 'k'], ...MERED.flatMap((r, i) => [i, r[3]]), '#8089c4']);
  legend(m, jogi ? [['ruut', '#4f9ef0', 'Basin of one river'], ['joon', '#dfe6fb', 'River or stream'], TEELEGEND()] : [...MERELEGEND(), TEELEGEND()]);
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.2, 11] }); const S = nimedeAlla(m), laius = (z, a, b) => [z, ['+', a, ['*', b, ['min', 90, ['sqrt', ['get', 'u']]]]]];
  allikas(m, 'joed', FC(L.map(l => joon(l.P, { k: l.meri, u: l.u }))), { tolerance: .5 });
  m.addLayer({ id: 'joed', type: 'line', source: 'joed', layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['get', 'u'] }, paint: { 'line-color': ['match', ['get', 'k'], ...MERED.flatMap((r, i) => [i, r[3]]), '#8089c4'], 'line-opacity': ['interpolate', ['linear'], ['get', 'u'], 0, .5, 60, .8, 400, 1], 'line-width': ['interpolate', ['linear'], ['zoom'], ...laius(5.5, .35, .035), ...laius(7.5, .7, .062), ...laius(11, 1.6, .12), ...laius(15, 3, .22)] } }, S);
  allikas(m, 'tee', FC([]), { lineMetrics: true }); allikas(m, 'merenimi', FC([]));
  m.addLayer({ id: 'teepohi', type: 'line', source: 'tee', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0b0f2d', 'line-opacity': .55, 'line-width': 7 } }, S);
  m.addLayer({ id: 'teekuma', type: 'line', source: 'tee', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-gradient': varvid(0), 'line-width': 13, 'line-blur': 9, 'line-opacity': .5 } }, S);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-gradient': varvid(0), 'line-width': 4 } }, S);
  m.addLayer({ id: 'merenimi', type: 'symbol', source: 'merenimi', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Regular'], 'text-size': 15, 'text-variable-anchor': ['top', 'left', 'right', 'bottom'], 'text-radial-offset': 1.1, 'text-allow-overlap': true, visibility: 'none' }, paint: { 'text-color': '#ffd2b3', 'text-halo-color': '#0b0f2d', 'text-halo-width': 2 } });
  legend(m, [...MERELEGEND(), TEELEGEND()]); if (jogi) varvi(true);
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
}
/* ---- Leht ---- */
const kmTekst = n => n < 1 ? vm(Math.max(100, Math.round(n * 10) * 100)) : `${nf(n, n < 10 ? 1 : 0)} km`;
const nupud = () => `<div class="kiibid">${PAIGAD.map((p, i) => `<button type="button" data-paik="${i}">${p[0]}</button>`).join('')}<button type="button" data-pikim>Longest route in Estonia</button></div>`;
const osad = () => { const O = [[0, J.osa[0]], [2, J.osa[2] + J.osa[4]], [1, J.osa[1]], [3, J.osa[3]]].sort((a, b) => b[1] - a[1]); return `<h2>Where does Estonia’s water flow? <small>Share of Estonia’s land area</small></h2><div class="osad" role="img" aria-label="${O.map(([i, n]) => `${MERED[i][0]} ${nf(n)}%`).join(', ')}">${O.map(([i, n]) => `<i style="flex:${n};background:${MERED[i][3]}"></i>`).join('')}</div><ul class="osaread">${O.map(([i, n]) => `<li><i style="background:${MERED[i][3]}"></i>${MERED[i][0]}<b>${nf(n)}%</b></li>`).join('')}</ul><p class="mut">We calculated the percentages ourselves.</p>`; };
/** Paneeli osa: kui palju Eesti veest läheb igasse merre või mis jõed koguvad kõige rohkem vett. */
const vesi = () => { const n = siin && tee ? koguja(tee.R) : ''; return `<div id="kogujad">${jogi && JOGEDE ? `<h2>Which river collects water from the largest area?</h2>${n ? `<p>The first large river the water reaches from here: ${esc(liiginimi(n))}.</p>` : ''}<ul class="maakonnad jaamad joeread">${JOGEDE.V.map(([v, , s], i) => `<li><button type="button" data-valg="${i}"${v === n ? ' aria-pressed="true"' : ''}><span>${esc(liiginimi(v))}</span><i style="--p:${s / JOGEDE.V[0][2] * 100}%;--c:${JOEVARV[v] || '#8fa3c8'}"></i><b>${nf(s)} km²</b></button></li>`).join('')}</ul><p class="mut">The area a river collects its water from is called its basin. The sizes cover Estonia only and are our own calculation. Uncoloured areas belong to smaller rivers. Rivers flowing into Lake Peipus are shown separately, although their water goes on into the Narva River.</p>` : osad()}</div>`; };
function vastus(k, naidis) {
  const t = tee, [meri, lause] = MERED[t.meri], jogesid = t.R.filter(r => !r.jarv).length, K = t.R.filter((r, i) => r.jarv || r.km >= .3 || !i);
  $('pealkiri').textContent = naidis ? 'Estonia’s longest route to the sea' : k.t; $('alapealkiri').textContent = t.otse ? `The sea is right here: after ${kmTekst(t.km)} ${lause}.` : `After ${kmTekst(t.km)} ${lause}.`;
  $('info').innerHTML = `<h2>${t.otse ? 'The drop’s route' : jogesid === 1 ? 'The drop’s route along one river' : `The drop’s route along ${nf(jogesid)} rivers and streams`}</h2><ol class="teekond" style="--v:${MERED[t.meri][3]}">${K.map(r => `<li${r.jarv ? ' class="jarv"' : ''}>${esc(liiginimi(r.n))}${r.jarv ? '' : `<span>${kmTekst(r.km)}</span>`}</li>`).join('')}<li class="meri">${t.meri === 4 ? 'Latvian rivers and the Gulf of Riga' : t.meri === 6 ? 'Our data ends here' : meri}</li></ol>
    <button type="button" class="nupp" data-uuesti>Let the drop go again</button><h2>Try another place</h2>${nupud()}${vesi()}` + (naidis ? '' : `<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['kodu', 'maapind', 'vesi', 'suplus', 'maasees', 'matk'])}</div>`);
  document.querySelector('.sisu').scrollTop = 0;
}
function vali(k) {
  const t = teekond(k.x, k.y); if (!t) { teade('This place is in the sea. Tap on land.'); return false; }
  siin = k; tee = t; ajalukku(kohaAadress(k)); vastus(k); naitaTeed();
}
function naitaPikimat() { siin = null; tee = pikim; vastus(null, true); naitaTeed(); }
const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => valmis.then(() => siit(...c)), oo: true }); kaartP.catch(() => {}); // kaart ei oota andmeid
  $('info').innerHTML = '<p class="ootab">Loading rivers …</p>'; try { J = await hangi('joed.json'); } catch (e) { return viga($('info'), e); } valmista();
  const kokku = L.map(() => -1), alla = (i, sees = new Set()) => { if (kokku[i] >= 0 || sees.has(i)) return Math.max(0, kokku[i]); sees.add(i); const l = L[i]; if (l.a < 0) return kokku[i] = l.km; const a = L[l.a]; let s = 0; for (let n = l.v + 1; n < a.P.length; n++) s += Math.hypot(a.P[n][0] - a.P[n - 1][0], a.P[n][1] - a.P[n - 1][1]); return kokku[i] = l.km + alla(l.a, sees) - a.km + s * a.f; };
  const e = L.reduce((b, l, i) => alla(i) > kokku[b] ? i : b, 0); { const T = [], R = [], v = allavoolu(e, 0, T, R); pikim = { T, R, ...v }; }
  $('info').innerHTML = `<h2>Try one of these places</h2>${nupud()}${vesi()}<p class="mut">The drop on the map follows Estonia’s longest route: ${esc(liiginimi(L[e].n))}, ${kmTekst(pikim.km)} to the sea.</p>`;
  const algusse = algvaade(), algusesse = () => { siin = null; tee = pikim; algusse(m); naitaTeed(false); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, algusesse); tee = pikim;
  ajalugu.lisa.pikim = [() => !siin && $('pealkiri').textContent === 'Eesti pikim tee merre' ? 1 : '', v => { if (v) naitaPikimat(); }];
  ajalugu.lisa.v = [() => jogi ? 'jogi' : '', v => { if (jogi !== (v === 'jogi')) varvi(v === 'jogi'); }]; $('varvimine').onclick = e => { const v = e.target.dataset.v; if (v) { varvi(v === 'jogi'); if (v === 'jogi' && !siin && m) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 800 }); } };
  $('info').onclick = ev => { const d = ev.target.closest('button')?.dataset; if (!d) return; if ('uuesti' in d) { if (!lai.matches) leheKoht(1); mahutaKohad(m, tee.T, { maxZoom: 12 }); voola(); } else if (d.valg) { const P = []; for (const [auk, r] of JOGEDE.V[d.valg][3]) { if (auk) continue; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; P.push([X0 + x * 100, Y1 - y * 100]); } } leheKoht(1); mahutaKohad(m, P, { maxZoom: 11 }); } else if ('pikim' in d) { kirjuta(''); ajalukku(location.pathname); leheKoht(1); naitaPikimat(); } else if (d.paik) { const [t, x, y] = PAIGAD[d.paik]; kirjuta(t); leheKoht(1); vali({ t, x, y }); } };
  const k = lingiKoht(); if (k) { kirjuta(k.t); vali(k); } else meenuta(k => { kirjuta(k.t); return vali(k); });
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); naitaTeed(!!siin);
})();
