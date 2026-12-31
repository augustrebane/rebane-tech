// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pärandi kohad: punktid tulevad ühest failist, nimed ja lood 20 km ruutude kaupa alles siis, kui neid vaja on.
let K, N = 0, X, Y, T, S, algused, m, siin, valitud, nool, koduMark, nimed, ryhm = '', nimekiri = 8, jrk = 0, kirjuta = () => {}; const ruudud = {}, LUGU = '#7b2d52', LOOTA = '#b98aa0', LOODUS = '#2f6b3a';
const SEIS = ['', 'Well preserved', 'Mostly preserved', 'Partly preserved', 'Little is left', 'Only traces can be seen', 'Destroyed, no traces left'];
const liik = i => K.liigid[T[i]][0], rm = i => K.liigid[T[i]][1], loodus = i => rm(i) === K.ryhmad.length - 1;
const ruut20 = i => { let a = 0, b = algused.length - 1; while (a < b) { const k = (a + b + 1) >> 1; if (algused[k][1] <= i) a = k; else b = k - 1; } return algused[a]; };
const laeRuut = r => ruudud[r] ??= hangi(`lood/${r}.json`).catch(e => { delete ruudud[r]; throw e; });
/** Ühe koha andmed: [id, nimi, küla ja vald, seisund, lugu, märkused]. */
const andmed1 = async i => { const [r, a] = ruut20(i); const d = (await laeRuut(r))[i - a]; return d?.[2] ? Object.assign([...d], { 2: d[2].replace(/Tallinna linn(?=,|$)/, 'Tallinn').replace(/ linn(?=,|$)/g, '').replace(/ (küla|alevik|alev|linnaosa|vald)(?=,|$)/g, (x, k) => ({ küla: ' village', alevik: ' small town', alev: ' town', linnaosa: ' district', vald: ' municipality' })[k]) }) : d; };
const sobib = i => ryhm === '' || (ryhm === 'lugu' ? S[i] & 1 : rm(i) === +ryhm);
const kaugus = (i, k) => Math.hypot(X[i] - k.x, Y[i] - k.y);
const kohad = L => `<ul class="kohad">${L.map(([i, d, k]) => `<li><button type="button" data-i="${i}"><b>${esc(d[1])}</b><small>${esc(liik(i))}</small><u>${vm(k)}</u></button></li>`).join('')}</ul>`;
/** Lähimad kohad; looga ja looduse kohad ees, ülejäänud ainult siis, kui neid on vähe. */
async function lahimad(k, n, v = -1) {
  const L = []; let kokku = 0, lugusid = 0;
  for (let i = 0; i < N; i++) if (i !== v && sobib(i)) { const d = kaugus(i, k); if (d < 3000) { kokku++; if (S[i] & 1) lugusid++; } if (d < 30000) L.push([d + (S[i] & 1 || loodus(i) ? 0 : 6000), d, i]); }
  L.sort((a, b) => a[0] - b[0]); const read = await Promise.all(L.slice(0, n).map(async ([, d, i]) => [i, await andmed1(i), d])); return { kokku, lugusid, read: read.sort((a, b) => a[2] - b[2]), veel: L.length > n };
}
async function umbrus(k, lend = true) {
  siin = k; valitud = null; nool?.remove(); nool = null; const nr = ++jrk; $('pealkiri').textContent = k.t; $('valik').hidden = false; $('info').innerHTML = '<p class="ootab">Loading …</p>'; if (k.x) ajalukku(kohaAadress(k));
  if (m) { koduMark?.remove(); koduMark = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) lenda(m, k.x, k.y, 13); }
  let r; try { r = await lahimad(k, nimekiri); } catch (e) { if (nr === jrk) viga($('info'), e); return; } if (nr !== jrk) return;
  $('alapealkiri').textContent = r.kokku ? `Within 3 km: ${nf(r.kokku)} ${r.kokku === 1 ? 'place' : 'places'}.${r.lugusid && ryhm !== 'lugu' ? ` ${nf(r.lugusid)} of them have a story.` : ''}` : 'There is no such place within 3 km.';
  $('esiosa').innerHTML = tagasiNool('All places', ' data-k="algus"'); $('info').innerHTML = (r.read.length ? `<h2>Nearest places</h2>${kohad(r.read)}` : '<p>There is no such place within 30 km.</p>') + `${r.veel ? '<button type="button" class="nupp vaikne veelnupp" data-k="veel">Show more</button>' : ''}<div class="lingid">${siia(k, ['vanad:1935', 'fotod'])}</div>`;
  if (nimekiri === 8) document.querySelector('.sisu').scrollTop = 0;
}
async function vali(i, { lend = true } = {}) {
  valitud = i; const nr = ++jrk, k = { x: X[i], y: Y[i] }; leheKoht(1); $('info').innerHTML = '<p class="ootab">Loading …</p>';
  let d, r; try { d = await andmed1(i); if (nr !== jrk) return; ajalukku(`#${ruut20(i)[0]}.${d[0]}`); r = await lahimad(k, 5, i); } catch (e) { if (nr === jrk) viga($('info'), e); return; } if (nr !== jrk) return;
  $('valik').hidden = true; $('esiosa').innerHTML = ''; $('pealkiri').textContent = d[1]; $('alapealkiri').textContent = [liik(i), d[2]].filter(Boolean).join('. '); const [lon, lat] = LEST.ll(k.x, k.y);
  $('info').innerHTML = tagasiNool(siin ? siin.t : 'All places', ' data-k="tagasi"')
    + (d[4] ? `<p class="lugu" lang="et">${esc(d[4])}</p>` : '') + (d[5] ? `<div class="rohk"><p style="margin:0">${d[4] ? '<strong>On site:</strong> ' : ''}<span lang="et">${esc(d[5])}</span></p></div>` : '') + (!d[4] && !d[5] ? `<p>${loodus(i) ? 'It is under state protection.' : 'No story has been written down about this place.'}</p>` : '')
    + (d[3] ? `<p>${SEIS[d[3]]}.</p>` : '') + `<div class="lingid"><a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lon.toFixed(6)}" target="_blank" rel="noopener">${NOOL}Directions</a>${siia({ t: d[1], x: k.x, y: k.y }, ['vanad:1935'])}</div>`
    + `<h2>Other places nearby</h2>${kohad(r.read)}<div class="kiibid"><button type="button" data-k="juhu">Random story</button></div>`;
  document.querySelector('.sisu').scrollTop = 0; margi(d[1], lend);
}
function margi(nimi, lend) { if (!m || valitud === null) return; nool?.remove(); nool = mark(m, X[valitud], Y[valitud], { ikoon: 'parand', varv: '#f2701c', nimi, valitud: true }); if (lend) lenda(m, X[valitud], Y[valitud], Math.max(14, m.getZoom())); }
/** Juhuslik pikem lugu kogu Eestist. */
async function juhu() { for (let k = 0; k < 6; k++) { const [r, a] = algused[Math.floor(Math.random() * algused.length)], d = await laeRuut(r), L = d.map((q, i) => [q, a + i]).filter(([q, i]) => q[4].length > 160 && q[3] < 6 && (ryhm === '' || sobib(i))); if (L.length) return vali(L[Math.floor(Math.random() * L.length)][1]); } teade('This group has few long stories. Try again.'); }
async function otsiKohta(q) {
  const n = lame(q); nimed ??= hangi('nimed.json').then(L => L.map(lame)).catch(e => { nimed = null; throw e; });
  const [A, L] = await Promise.all([aadressid(q).catch(() => null), nimed]), V = []; if (n.length > 2) for (let i = 0; i < N; i++) { const k = L[i].indexOf(n); if (k >= 0) V.push([(k ? L[i][k - 1] === ' ' ? 1 : 2 : 0) + (S[i] & 1 ? 0 : .5) + L[i].length / 100, i]); }
  V.sort((a, b) => a[0] - b[0]); const P = await Promise.all(V.slice(0, 6).map(async ([, i]) => { const d = await andmed1(i); return { t: d[1], pikk: [liik(i), d[2]].filter(Boolean).join(', '), i }; }));
  if (!A && !P.length) throw Error('otsing'); const taht = /\d/.test(q) ? 0 : 1; return [...(taht ? [] : (A || []).slice(0, 6)), ...P.slice(0, taht ? 5 : 3), ...(taht ? (A || []).slice(0, 5) : [])];
}
const punktid = () => { const F = []; for (let i = 0; i < N; i++) if (sobib(i)) F.push(punkt(X[i], Y[i], { i, l: loodus(i) ? 2 : S[i] & 1 })); return FC(F); };
/** Lähivaates tulevad punktide juurde nimed. */
async function nimesildid() {
  if (m.getZoom() < 13) return allikas(m, 'nimed', FC([])); const b = m.getBounds(), [x0, y0] = LEST.xy(b.getWest(), b.getSouth()), [x1, y1] = LEST.xy(b.getEast(), b.getNorth()), L = [];
  for (let i = 0; i < N; i++) if (X[i] > x0 && X[i] < x1 && Y[i] > y0 && Y[i] < y1 && sobib(i) && i !== valitud) L.push(i);
  try { allikas(m, 'nimed', FC(await Promise.all(L.slice(0, 250).map(async i => punkt(X[i], Y[i], { n: (await andmed1(i))[1], j: S[i] & 1 ? 0 : 1 }))))); } catch { /* nimed on lisa, punktid jäävad */ }
}

(async () => {
  let siitOk; const siitP = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => siitP.then(f => f(...c)) }); kaartP.catch(() => {}); // kaart ei oota andmeid
  $('info').innerHTML = '<p class="ootab">Loading places …</p>'; try { let E; [K, E] = await Promise.all([hangi('kaart.json'), hangi('liigid.en.json')]); K.ryhmad = K.ryhmad.map(r => E[r] || r); K.liigid = K.liigid.map(([n, r]) => [E[n] || n, r]); } catch (e) { return viga($('info'), e); }
  algused = []; for (const [r, p] of Object.entries(K.p)) { algused.push([r, N]); N += p.length / 4; } X = new Int32Array(N); Y = new Int32Array(N); T = new Uint8Array(N); S = new Uint8Array(N);
  for (const [r, a] of algused) { const [cx, cy] = r.split('-').map(v => v * K.ruut), p = K.p[r]; for (let j = 0, i = a; j < p.length; j += 4, i++) { X[i] = cx + p[j]; Y[i] = cy + p[j + 1]; T[i] = p[j + 2]; S[i] = p[j + 3]; } } K.p = null;
  const arv = K.ryhmad.map(() => 0); let lugusid = 0; for (let i = 0; i < N; i++) { arv[rm(i)]++; if (S[i] & 1) lugusid++; }
  $('seis').textContent = `Data as of ${kp(K.seis)}.`; $('ryhm').innerHTML = `<option value="">All (${nf(N)})</option><option value="lugu">Only places with a story (${nf(lugusid)})</option>` + K.ryhmad.map((r, i) => `<option value="${i}">${r} (${nf(arv[i])})</option>`).join('');
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">Old farms, mills, inns, sacred stones, ancient trees and the bunkers of the Forest Brothers. ${nf(lugusid)} places have a story written down.</p></div><div class="kiibid"><button type="button" data-k="juhu">Random story</button></div>`;
  const algusse = algvaade(), algusesse = () => { siin = valitud = null; ++jrk; nimekiri = 8; koduMark?.remove(); nool?.remove(); nool = null; $('valik').hidden = false; $('esiosa').innerHTML = ''; algusse(m); }, lingist = h => { if (!/^\d+-\d+\.-?\d+$/.test(h)) return false; const [r, id] = h.split('.'), a = algused.find(x => x[0] === r); if (a) laeRuut(r).then(L => { const j = L.findIndex(d => d[0] === +id); if (j >= 0) vali(a[1] + j); }).catch(e => viga($('info'), e)); return !!a; };
  kirjuta = otsing($('otsi'), $('vasted'), otsiKohta, k => { leheKoht(1); nimekiri = 8; if (k.i !== undefined) { siin = null; koduMark?.remove(); vali(k.i); } else umbrus(k); }, algusesse);
  $('esiosa').onclick = $('info').onclick = e => { const b = e.target.closest('[data-i], [data-k]'); if (!b) return; if (b.dataset.i) vali(+b.dataset.i); else if (b.dataset.k === 'juhu') { siin = null; koduMark?.remove(); kirjuta(''); juhu().catch(() => teade('The story could not be loaded. Try again.')); } else if (b.dataset.k === 'veel') { nimekiri += 12; umbrus(siin, false); } else if (b.dataset.k === 'tagasi' && siin) umbrus(siin); else { kirjuta(''); ajalukku(location.pathname); algusesse(); } };
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); nimekiri = 8; umbrus(k); });
  $('ryhm').onchange = () => { ryhm = $('ryhm').value; nimekiri = 8; if (m) { m.getSource('kohad').setData(punktid()); nimesildid(); } if (siin) umbrus(siin, false); };
  ajalugu.taasta = lingist; const h = decodeURIComponent(location.hash.slice(1)), q = h.split('|');
  if (+q[1] && +q[2]) { const k = { t: q[0] || q[3] || 'Place on the map', x: +q[1], y: +q[2] }; kirjuta(k.t); umbrus(k); } // varem oli nimi lingi lõpus
  else lingist(h);
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  siitOk(siit); m = await kaartP;
  m.addSource('kohad', { type: 'geojson', cluster: true, clusterRadius: 58, clusterMaxZoom: 11, data: punktid() }); allikas(m, 'nimed', FC([]));
  const vaba = ['!', ['has', 'point_count']];
  m.addLayer({ id: 'hulk', type: 'circle', source: 'kohad', filter: ['has', 'point_count'], paint: { 'circle-color': LUGU, 'circle-radius': ['step', ['get', 'point_count'], 18, 100, 22, 1000, 27], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
  m.addLayer({ id: 'hulk-arv', type: 'symbol', source: 'kohad', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
  m.addLayer({ id: 'kohad', type: 'circle', source: 'kohad', filter: vaba, layout: { 'circle-sort-key': ['get', 'l'] }, paint: { 'circle-color': ['match', ['get', 'l'], 0, LOOTA, 2, LOODUS, LUGU], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 11, ['match', ['get', 'l'], 0, 5, 7], 15, ['match', ['get', 'l'], 0, 8, 11]], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'kohad-nimi', type: 'symbol', source: 'nimed', minzoom: 13, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 9, 'symbol-sort-key': ['get', 'j'] }, paint: { 'text-color': '#4f1a33', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt suur', LUGU, 'Several places together, tap to zoom in'], ['punkt', LUGU, 'Place with a story'], ['punkt vaike', LOOTA, 'Place without a story'], ['punkt', LOODUS, 'Protected tree, stone or spring'], ['parand', '#f2701c', 'Chosen place']]);
  for (const l of ['hulk', 'kohad']) osutab(m, l);
  m.on('click', async e => {
    const f = vajutatud(m, e.point, ['kohad', 'hulk']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat);
    if (f.layer.id === 'kohad') return vali(f.properties.i, { lend: false }); m.easeTo({ center: f.geometry.coordinates, zoom: await m.getSource('kohad').getClusterExpansionZoom(f.properties.cluster_id) + .3, padding: varu(), duration: rahulik.matches ? 0 : 500 });
  });
  m.on('moveend', nimesildid); if (valitud !== null && valitud !== undefined) margi($('pealkiri').textContent, true); else if (siin) umbrus(siin); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
