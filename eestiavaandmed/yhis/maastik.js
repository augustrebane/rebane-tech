// Maapinna kõrgused ja vaateväli brauseris: paanid Mapterhornist (kõrgus = R·256 + G + B/256 − 32768)
const mercX = lo => (lo + 180) / 360, mercY = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2, mercLo = x => x * 360 - 180, mercLa = y => Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180 / Math.PI;
const paanimalu = new Map();
const korguspaan = (z, x, y) => { const k = `${z}/${x}/${y}`; if (!paanimalu.has(k)) { if (paanimalu.size > 80) paanimalu.delete(paanimalu.keys().next().value); paanimalu.set(k, (async () => {
  const r = await fetch(`https://tiles.mapterhorn.com/${k}.webp`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(r.status);
  const b = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); const d = g.getImageData(0, 0, 512, 512).data, H = new Float32Array(262144);
  for (let i = 0; i < 262144; i++) H[i] = d[4 * i] * 256 + d[4 * i + 1] + d[4 * i + 2] / 256 - 32768;
  for (let i = 1; i < 262143; i++) if (Math.abs(H[i] - H[i - 1]) > 90 && Math.abs(H[i] - H[i + 1]) > 90) H[i] = H[i - 1]; // pildikaitsega brauser võib üksiku arvu rikkuda
  return H; })().catch(e => { paanimalu.delete(k); throw e; })); } return paanimalu.get(k); };
/** Kõrguste ruudustik n × n ümber koha; `kylg` on ruudu külg meetrites. Ruudustik on kaardi (Mercatori) järgi, nii et pilt sobib otse kaardile. */
async function korgusvork(lon, lat, kylg, n) {
  const maailm = 40075016.686 * Math.cos(lat * Math.PI / 180), w = kylg / maailm, X = mercX(lon) - w / 2, Y = mercY(lat) - w / 2, z = Math.max(5, Math.min(14, Math.round(Math.log2(n / w / 512)))), N = 2 ** z, P = new Map(), too = [];
  for (let x = Math.floor(X * N); x <= Math.floor((X + w) * N); x++) for (let y = Math.floor(Y * N); y <= Math.floor((Y + w) * N); y++) too.push(korguspaan(z, x, y).then(h => P.set(x * 65536 + y, h)));
  await Promise.all(too); const H = new Float32Array(n * n), v = (px, py) => P.get((px >> 9) * 65536 + (py >> 9))?.[(py & 511) * 512 + (px & 511)] ?? 0;
  for (let j = 0; j < n; j++) { const fy = (Y + w * (j + .5) / n) * N * 512 - .5, y0 = Math.floor(fy), b = fy - y0; for (let i = 0; i < n; i++) { const fx = (X + w * (i + .5) / n) * N * 512 - .5, x0 = Math.floor(fx), a = fx - x0; H[j * n + i] = (v(x0, y0) * (1 - a) + v(x0 + 1, y0) * a) * (1 - b) + (v(x0, y0 + 1) * (1 - a) + v(x0 + 1, y0 + 1) * a) * b; } }
  return { H, n, samm: kylg / n, X, Y, w, nurgad: [[mercLo(X), mercLa(Y)], [mercLo(X + w), mercLa(Y)], [mercLo(X + w), mercLa(Y + w)], [mercLo(X), mercLa(Y + w)]], ruut: (lo, la) => [Math.floor((mercX(lo) - X) / w * n), Math.floor((mercY(la) - Y) / w * n)], ll: (i, j) => [mercLo(X + w * (i + .5) / n), mercLa(Y + w * (j + .5) / n)] };
}
/** Kõrguste joonisel näitab sõrm või hiir ühte kohta: `tekst(i)` annab sildi, `n` on punktide arv. */
function joonisel(e, n, tekst, lase = () => {}) {
  const u = e.querySelector('u'), o = e.querySelector('output'), ara = () => { u.hidden = o.hidden = true; lase(); };
  const liigu = ev => { const r = e.getBoundingClientRect(), f = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); u.hidden = o.hidden = false; u.style.left = o.style.left = f * 100 + '%'; o.style.translate = `${-f * 100}% 0`; o.textContent = tekst(Math.round(f * (n - 1))); };
  e.addEventListener('pointerdown', liigu); e.addEventListener('pointermove', liigu); e.addEventListener('pointerleave', ara); e.addEventListener('pointercancel', ara);
}
/** Mis on ruudustiku kohast (ci, cj) näha. `silm`: silma kõrgus maapinnast, `katted`: mets ja majad meetrites (võib puududa). Maa kumerus ja valguse murdumine on arvestatud. */
function vaatevali({ H, n, samm }, ci, cj, silm, katted) {
  const nah = new Uint8Array(n * n), S = H[cj * n + ci] + silm, R = Math.max(ci, cj, n - ci, n - cj) * 1.42; let kaugus = 0, kaugI = -1; nah[cj * n + ci] = 1;
  for (let k = 0, K = Math.ceil(R * 6.3); k < K; k++) { const t = k / K * 2 * Math.PI, dx = Math.cos(t), dy = Math.sin(t); let mx = -9;
    for (let r = 1; r < R; r++) { const i = Math.round(ci + dx * r), j = Math.round(cj + dy * r); if (i < 0 || j < 0 || i >= n || j >= n) break; const q = j * n + i, d = r * samm, h = H[q] - d * d * .87 / 12742000 - S, kate = r > 2 && katted ? katted[q] : 0; if ((h + Math.max(1.7, kate)) / d >= mx) { nah[q] = 1; if (d > kaugus) { kaugus = d; kaugI = q; } } const p = (h + kate) / d; if (p > mx) mx = p; } }
  return { nah, kaugus, kaugeim: kaugI < 0 ? null : [kaugI % n, Math.floor(kaugI / n)] };
}
/** Ruudustikust pilt kaardile: `varv(i)` annab [r, g, b, a] või tühja. Kiht jääb kohanimede alla. */
function vorgupilt(m, id, vork, varv, labi = .7, alla) {
  const { n } = vork, vana = m.getSource(id), c = vana ? vana.getCanvas() : document.createElement('canvas'); if (c.width !== n) c.width = c.height = n; const g = c.getContext('2d'), I = g.createImageData(n, n); for (let i = 0; i < n * n; i++) { const v = varv(i); if (v) I.data.set(v, i * 4); } g.putImageData(I, 0, 0);
  if (vana) { vana.setCoordinates(vork.nurgad); vana.play(); setTimeout(() => vana.pause(), 300); m.setLayoutProperty(id, 'visibility', 'visible'); } else { m.addSource(id, { type: 'canvas', canvas: c, animate: false, coordinates: vork.nurgad }); m.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': labi, 'raster-fade-duration': 0 } }, alla || m.getStyle().layers.find(l => l.type === 'symbol')?.id); }
}
/** Päikese kõrgus ja suund kraadides (suund põhjast päripäeva). */
function paike(aeg, la, lo) {
  const R = Math.PI / 180, n = (aeg - Date.UTC(2000, 0, 1, 12)) / 864e5, L = (280.46 + .9856474 * n) * R, g = (357.528 + .9856003 * n) * R, l = L + (1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R, e = 23.439 * R, d = Math.asin(Math.sin(e) * Math.sin(l)), H = ((18.697374558 + 24.06570982441908 * n) * 15 + lo) * R - Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)); la *= R;
  return { korgus: Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H)) / R, suund: (Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(la) - Math.sin(la) * Math.cos(H)) / R + 360) % 360 };
}
const WFS = 'https://gsavalik.envir.ee/geoserver/ows?', wfs = async (kiht, b, lisa = {}, ms = 30000) => (await hangi(WFS + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json', srsName: 'EPSG:4326', typeNames: kiht, bbox: b.map(v => v.toFixed(5)).join() + ',EPSG:4326', count: 20000, ...lisa }), ms)).features;
