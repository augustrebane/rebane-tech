// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
const R = 5000, ruudud = {}; let loend, O, K, m, kodu, lahedal = [], margid = [], jrk = 0, G;
const ruuduTeed = (i, j) => { const k = `${i}-${j}`; return loend.has(k) ? ruudud[k] ??= hangi(`teed/${k}.json`).catch(e => { delete ruudud[k]; throw e; }) : []; };
const kaugus = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return [Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy), t]; };
const pikkus = p => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
/** Teevõrk kahe koha ümber; kodu ja kool seotakse lähima tee lähima punktiga. */
async function vork(a, b) {
  const x0 = Math.floor((Math.min(a.x, b.x) - 1200) / R), x1 = Math.floor((Math.max(a.x, b.x) + 1200) / R), y0 = Math.floor((Math.min(a.y, b.y) - 1200) / R), y1 = Math.floor((Math.max(a.y, b.y) + 1200) / R), P = [];
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) P.push(ruuduTeed(i, j));
  const g = { id: new Map(), adj: [], E: [], n: 0 };
  g.solm = p => { const k = p[0] * 1e7 + p[1]; let i = g.id.get(k); if (i === undefined) { i = g.n++; g.id.set(k, i); g.adj.push([]); } return i; };
  g.lisa = (p, mnt) => { const e = g.E.length, u = g.solm(p[0]), v = g.solm(p[p.length - 1]); g.E.push({ u, v, p, l: Math.max(1, pikkus(p)), mnt, n: 0 }); g.adj[u].push(e); g.adj[v].push(e); };
  for (const T of await Promise.all(P)) for (const r of T) { const p = [[r[1], r[2]]]; for (let i = 3; i < r.length; i += 2) { const q = p[p.length - 1]; p.push([q[0] + r[i], q[1] + r[i + 1]]); } g.lisa(p, r[0]); }
  const seo = k => {
    let h = [1e9]; g.E.forEach((e, i) => { for (let s = 1; s < e.p.length; s++) { const [d, t] = kaugus(k.x, k.y, e.p[s - 1], e.p[s]); if (d < h[0]) h = [d, i, s, t]; } });
    if (h[0] > 1500) return null; const [d, i, s, t] = h, e = g.E[i], q = [0, 1].map(z => Math.round(e.p[s - 1][z] + t * (e.p[s][z] - e.p[s - 1][z])));
    g.lisa([...e.p.slice(0, s), q], e.mnt); g.lisa([q, ...e.p.slice(s)], e.mnt); return { i: g.solm(q), d };
  };
  g.s = seo(a); g.t = seo(b); return g;
}
const loetud = () => O.filter(p => p[4] & 3 && (!$('kell').checked || p[3] >= 7 && p[3] < 17));
function loeOnnetused(g) {
  const C = new Map(), S = 60; for (const e of g.E) { e.n = 0; for (let i = 1; i < e.p.length; i++) { const a = e.p[i - 1], b = e.p[i]; for (let x = Math.floor((Math.min(a[0], b[0]) - 25) / S); x <= Math.floor((Math.max(a[0], b[0]) + 25) / S); x++) for (let y = Math.floor((Math.min(a[1], b[1]) - 25) / S); y <= Math.floor((Math.max(a[1], b[1]) + 25) / S); y++) { const k = x * 1e6 + y; let s = C.get(k); if (!s) C.set(k, s = []); s.push([e, a, b]); } } }
  for (const p of loetud()) { const n = new Set(); for (const [e, a, b] of C.get(Math.floor(p[0] / S) * 1e6 + Math.floor(p[1] / S)) || []) if (!n.has(e) && kaugus(p[0], p[1], a, b)[0] <= 25) { n.add(e); e.n++; } }
}
/** Dijkstra; `rahu` lisab õnnetuspaigale 60 m ja maanteele kahekordse pikkuse. */
function tee(g, rahu) {
  const s = g.s.i, t = g.t.i, D = new Float64Array(g.n).fill(Infinity), P = new Int32Array(g.n).fill(-1), H = [[0, s]]; D[s] = 0;
  while (H.length) {
    const [d, u] = H[0], z = H.pop(); if (H.length) { H[0] = z; for (let i = 0; ;) { let j = 2 * i + 1; if (j >= H.length) break; if (j + 1 < H.length && H[j + 1][0] < H[j][0]) j++; if (H[i][0] <= H[j][0]) break; [H[i], H[j]] = [H[j], H[i]]; i = j; } }
    if (d > D[u]) continue; if (u === t) break;
    for (const i of g.adj[u]) { const e = g.E[i], v = e.u === u ? e.v : e.u, c = d + e.l + (rahu ? 60 * e.n + e.l * e.mnt : 0); if (c < D[v]) { D[v] = c; P[v] = i; H.push([c, v]); for (let a = H.length - 1; a;) { const b = (a - 1) >> 1; if (H[b][0] <= H[a][0]) break; [H[a], H[b]] = [H[b], H[a]]; a = b; } } }
  }
  if (D[t] === Infinity) return null; const L = []; let u = t, l = 0, mnt = 0;
  while (u !== s) { const e = g.E[P[u]]; L.unshift(e.v === u ? e.p : [...e.p].reverse()); l += e.l; mnt += e.mnt * e.l; u = e.v === u ? e.u : e.v; }
  const j = L.flat().filter((p, i, A) => !i || p[0] !== A[i - 1][0] || p[1] !== A[i - 1][1]);
  return { j, l, mnt, o: loetud().filter(p => { for (let i = 1; i < j.length; i++) if (kaugus(p[0], p[1], j[i - 1], j[i])[0] <= 25) return true; return false; }) };
}
async function arvuta(lend = true) {
  const k = lahedal[$('kool').value], nr = ++jrk; $('info').innerHTML = '<p class="ootab">Finding routes …</p>'; let g;
  try { g = await vork(kodu, k); } catch (e) { if (nr === jrk) viga($('info'), e); return; } if (nr !== jrk) return;
  if (!g.s || !g.t) { $('info').innerHTML = '<p>No road was found near the home or the school.</p>'; return; }
  loeOnnetused(g); const a = tee(g), b = tee(g, true);
  if (!a || g.s.i === g.t.i) { $('info').innerHTML = `<p>${a ? 'The school is right next to home.' : 'No walking route was found between these places. Pick another school.'}</p>`; if (m) kaardile(null, null, k, lend); return; }
  const sama = b.o.length >= a.o.length && b.mnt > a.mnt - 100, min = l => Math.max(1, Math.round(l / 75)), oo = n => n ? `${nf(n)} ${n === 1 ? 'accident' : 'accidents'} along the route` : 'No accidents recorded along the route', vahe = Math.round((b.l - a.l) / 10) * 10, om = a.o.length - b.o.length, mm = a.mnt - b.mnt;
  const kast = (v, n, r) => `<div class="fakt"><p><span class="voti ${v}"></span>${n}</p><b>${vm(r.l)}, about ${min(r.l)} min</b><p>${oo(r.o.length)}.${r.mnt > 100 ? ` On main roads: ${vm(r.mnt)}.` : ''}</p></div>`;
  const kohad = []; for (const p of a.o) { const c = kohad.find(c => Math.hypot(c.x - p[0], c.y - p[1]) < 45); if (c) c.n++; else kohad.push({ x: p[0], y: p[1], n: 1 }); } kohad.sort((p, q) => q.n - p.n);
  $('pealkiri').textContent = sama ? 'The shortest route is also the calmest' : 'Calmer route: ' + [om > 0 ? `${om} fewer ${om === 1 ? 'accident' : 'accidents'}` : `${vm(mm)} less on main roads`, vahe < 20 ? 'almost the same length' : `${vm(vahe)} longer`].join(', '); $('alapealkiri').textContent = `${kodu.t} → ${k.n}`;
  $('info').innerHTML = kast(sama ? 'ainus' : 'punktiir', sama ? 'Way to school' : 'Shortest route', a) + (sama ? '' : kast('rahulik', 'Calmer route', b)) + (kohad.length ? `<div class="fakt"><p><strong>Look at these places together with your child</strong></p><div class="kiibid">${kohad.slice(0, 4).map((c, i) => `<button type="button" data-x="${c.x}" data-y="${c.y}">Place ${i + 1}: ${c.n} ${c.n === 1 ? 'accident' : 'accidents'}</button>`).join('')}</div><p class="mut">Red dots on the map are accidents; the pale ones are away from the route.</p></div>` : '');
  G = [a, sama ? null : b, k]; if (m) kaardile(...G, lend);
}
function kaardile(a, b, k, lend) {
  allikas(m, 'teed', FC([...(b ? [joon(b.j, { r: 1 })] : []), ...(a ? [joon(a.j, { r: 0, yksi: b ? 0 : 1 })] : [])]));
  const peal = new Set([...(a?.o || []), ...(b?.o || [])]); allikas(m, 'onn', FC(loetud().filter(p => peal.has(p) || Math.hypot(p[0] - kodu.x, p[1] - kodu.y) < 2500 || Math.hypot(p[0] - k.x, p[1] - k.y) < 1500).sort((p, q) => peal.has(p) - peal.has(q)).map(p => punkt(p[0], p[1], { s: +peal.has(p), t: `${p[4] & 1 ? 'Pedestrian' : 'Cyclist'}, ${p[2]}, at ${p[3]}${p[4] & 8 ? ', a minor was involved' : ''}${p[5] ? ', fatal' : ''}` }))));
  margid.forEach(z => z.remove()); margid = [...lahedal.map((z, i) => z !== k && z.d < 4000 && mark(m, z.x, z.y, { ikoon: 'kool', varv: '#5f676d', nimi: z.n, vajuta: () => { $('kool').value = i; arvuta(); } })).filter(Boolean), mark(m, k.x, k.y, { ikoon: 'kool', varv: '#0a4fa8', nimi: k.n }), mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true })];
  legend(m, [['kodu', '#f2701c', 'Home'], ['kool', '#0a4fa8', 'Chosen school'], margid.length > 2 && ['kool', '#5f676d', 'Other schools, tap to choose'], a && (b ? ['tapid', '#17181a', 'Shortest route'] : ['joon', '#17181a', 'Way to school']), b && ['joon', '#0a7d5a', 'Calmer route'], peal.size && ['punkt', '#c8102e', 'Accident along the route'], ['punkt vaike', '#e58795', 'Accident away from the route']]);
  if (lend) { const P = [...(a?.j || []), ...(b?.j || []), [kodu.x, kodu.y], [k.x, k.y]].map(p => LEST.ll(...p)), X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([[Math.min(...X), Math.min(...Y)], [Math.max(...X), Math.max(...Y)]], { padding: varu(44, true), maxZoom: 16, duration: rahulik.matches ? 0 : 700 }); }
}
function uusKodu(a) {
  kodu = a; onKoht(a); ajalukku(kohaAadress(a)); lahedal = K.map(k => ({ n: k[5] ? k[0] + ' (grades 10–12)' : k[0], g: k[5], x: k[3], y: k[4], d: Math.hypot(k[3] - a.x, k[4] - a.y) })).sort((p, q) => p.d - q.d).filter((k, i) => k.d < 6000 && i < 15);
  $('valikud').hidden = !lahedal.length; $('pealkiri').textContent = a.t; $('alapealkiri').textContent = '';
  if (!lahedal.length) { ++jrk; G = null; $('info').innerHTML = '<div class="rohk"><p style="margin:0">There is no school within 6 km, so no walking route is calculated here. Try another address.</p></div>'; if (m) { margid.forEach(z => z.remove()); margid = [mark(m, a.x, a.y, { ikoon: 'kodu', varv: '#f2701c', nimi: a.t, valitud: true })]; allikas(m, 'teed', FC([])); allikas(m, 'onn', FC([])); lenda(m, a.x, a.y, 12); } return; }
  $('kool').innerHTML = lahedal.map((k, i) => `<option value="${i}">${esc(k.n)}, ${vm(k.d)}</option>`).join(''); $('kool').value = Math.max(0, lahedal.findIndex(k => !k.g)); $('linnakaart').hidden = !/, Tallinn\b/.test(a.t); arvuta();
}
(async () => {
  let o, k, l; try { [o, k, l] = await Promise.all([andmed('onnetus'), andmed('kool'), hangi('teed/loend.json')]); } catch (e) { return viga($('info'), e); }
  O = o.read; K = k.read; loend = new Set(l); $('seis').textContent = `Accidents since ${o.alates}, until ${kp(o.kuni)}.`;
  const tyhi = algvaade(), algusesse = () => { kodu = G = null; ++jrk; $('valikud').hidden = true; margid.forEach(z => z.remove()); margid = []; tyhi(m); $('info').innerHTML = TUTVUSTUS; if (m) for (const i of ['teed', 'onn']) allikas(m, i, FC([])); };
  const TUTVUSTUS = '<div class="rohk"><p>We find the 15 nearest schools within 6 km and compare the shortest route with one that has had fewer accidents.</p><p style="margin-bottom:6px">Try for example:</p><div class="kiibid" style="margin:0"><button type="button">Videviku tn 34, Tallinn</button><button type="button">Aardla tn 10, Tartu</button><button type="button">Tallinna mnt 20, Rapla</button></div></div>';
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, a => { leheKoht(1); uusKodu(a); }, algusesse);
  const siit = (lon, lat) => kaardilt(lon, lat, a => { kirjuta(a.t); uusKodu(a); });
  $('kool').onchange = () => arvuta(); $('kell').onchange = () => { if (kodu) arvuta(false); };
  const algus = decodeURIComponent(location.hash.slice(1)).split('|');
  if (+algus[1] && +algus[2]) { kirjuta(algus[0]); uusKodu({ t: algus[0], x: +algus[1], y: +algus[2] }); }
  else $('info').innerHTML = TUTVUSTUS;
  meenuta(k => { kirjuta(k.t); uusKodu(k); });
  $('info').onclick = async e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { lenda(m, +b.dataset.x, +b.dataset.y, 17); return leheKoht(1); } try { const a = (await aadressid(b.textContent))[0]; kirjuta(a.t); jataKoht(a); uusKodu(a); } catch { teade('Address search is not responding.'); } };
  m = await avaKaart({ asukoht: siit });
  allikas(m, 'teed', FC([])); allikas(m, 'onn', FC([])); const kuju = { 'line-cap': 'round', 'line-join': 'round' };
  // Kaugelt vaadates on kaardil kõik koolid, kodu lähedal ainult valitud koolid
  allikas(m, 'koolid', FC(K.map(k => punkt(k[3], k[4])))); m.addLayer({ id: 'koolid', type: 'circle', source: 'koolid', maxzoom: 10.5, paint: { 'circle-color': '#e8a800', 'circle-radius': tapiraadius(K.length), 'circle-stroke-color': '#17181a', 'circle-stroke-width': 1, 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 9.8, 1, 10.5, 0], 'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 9.8, .8, 10.5, 0] } });
  m.addLayer({ id: 'teed-serv', type: 'line', source: 'teed', layout: kuju, paint: { 'line-color': '#fff', 'line-width': 11 } });
  m.addLayer({ id: 'rahulik', type: 'line', source: 'teed', filter: ['==', ['get', 'r'], 1], layout: kuju, paint: { 'line-color': '#0a7d5a', 'line-width': 6 } });
  m.addLayer({ id: 'lyhim', type: 'line', source: 'teed', filter: ['all', ['==', ['get', 'r'], 0], ['==', ['get', 'yksi'], 0]], layout: kuju, paint: { 'line-color': '#17181a', 'line-width': 5, 'line-dasharray': [.1, 1.800] } });
  m.addLayer({ id: 'ainus', type: 'line', source: 'teed', filter: ['==', ['get', 'yksi'], 1], layout: kuju, paint: { 'line-color': '#17181a', 'line-width': 6 } });
  m.addLayer({ id: 'onn', type: 'circle', source: 'onn', paint: { 'circle-radius': ['case', ['==', ['get', 's'], 1], 7.5, 4], 'circle-color': '#c8102e', 'circle-opacity': ['case', ['==', ['get', 's'], 1], 1, .45], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['case', ['==', ['get', 's'], 1], 2, 1] } });
  osutab(m, 'onn'); m.on('click', e => { const f = vajutatud(m, e.point, ['onn']); if (f) hypikaken(m, f.geometry.coordinates, f.properties.t); else siit(e.lngLat.lng, e.lngLat.lat); });
  if (!G) legend(m, [['punkt', '#e8a800', 'School']]); if (G) kaardile(...G, true); else if (!kodu) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
