// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Fotod õhust: loendid on lehe enda failides, pildid tulevad otse Fotolaost
const F = 'https://fotoladu.maaruum.ee/', VANA = '#8a5a2b', UUS = '#1f6feb', NAITED = [['Tartu', 659300, 6474800], ['Tallinn', 542200, 6588700], ['Pärnu', 529700, 6471800], ['Narva', 737600, 6588300], ['Kuressaare', 411400, 6457600], ['Käsmu', 608900, 6608400]];
let V, m, suum, kodu, koduMark, loetelu = [], vaade = [], nr = 0, jrk = 0, kirjuta = () => {};
const kuupaev = f => f.d ? kp(f.d) : String(f.a), kohanimi = t => t.replace(/^(Koht kaardil|Place on the map), /, '');
const vanad = () => FC(V.map((f, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'Point', coordinates: [f.lon, f.lat] } })));
/** Värvilised kaldfotod, umbes üks ruutkilomeetri kohta. Loend on ruutudeks jagatud, laeme ainult vaadatava koha ümbruse. */
let R, kaardil = []; const RUUDUD = {}, fotoruut = n => RUUDUD[n] ??= hangi(`uued/${n}.json`).then(D => D.f.map(([id, lon, lat, d, k, f]) => { const [x, y] = LEST.xy(lon, lat), kaust = D.k[k], tee = kaust.endsWith('/') ? `${kaust}${d.slice(0, 7)}/${d.slice(8)}` : `${kaust}/${d.slice(0, 7)}`; return { id, a: +d.slice(0, 4), d, lon, lat, x, y, u: 1, z: kaust === 'img/own' ? '' : `${F}read_tiles.php?${d}-${f}`, t: `${F}data/${tee}/thumbs/${d}-${f}.jpg`, p: `${F}data/${tee}/hd/${d}-${f}.jpg` }; })).catch(e => { delete RUUDUD[n]; throw e; });
async function uued(laas, louna, ida, pohi) {
  const S = await (R ??= hangi('uued/ruudud.json').then(L => new Set(L)).catch(e => { R = null; throw e; })), L = [], n = (v, s) => Math.floor(v / s + 1e-9);
  for (let i = n(laas, .4); i <= n(ida, .4); i++) for (let j = n(louna, .2); j <= n(pohi, .2); j++) if (S.has(`${i}-${j}`)) L.push(fotoruut(`${i}-${j}`)); return (await Promise.all(L)).flat();
}
/** Fotod koha ümber; kui lähedal on neid vähe, vaatame kaugemale. */
async function uuedKohal(k) { const [lo, la] = LEST.ll(k.x, k.y); let O = []; for (const v of [.03, .2, .6]) { O = (await uued(lo - 2 * v, la - v, lo + 2 * v, la + v)).map(kaugus(k)).sort((a, b) => a.k - b.k); if (O.filter(f => f.k < 1500).length > 5 || v > .1 && O.length > 5) break; } return O; }
const kaugus = k => f => ({ ...f, k: Math.hypot(f.x - k.x, f.y - k.y) });
/** Igast aastast kõige lähem foto. */
const aastati = L => Object.values(L.reduce((o, f) => { if (!o[f.a] || f.k < o[f.a].k) o[f.a] = f; return o; }, {})).sort((a, b) => a.a - b.a);
const pildid = (L, algus) => `<ul class="pildid">${L.map((f, i) => `<li${f.u ? ' class="varviline"' : ''}><button type="button" data-f="${algus + i}"><img src="${f.t}" alt="" loading="lazy" width="100" height="100"><b>${f.a}</b><small>${vm(f.k)} away</small></button></li>`).join('')}</ul>`;
async function vali(k) {
  const mitu = ++jrk; kodu = k; if (!k.naide) ajalukku('#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); margi(true);
  $('pealkiri').textContent = k.naide ? 'What does your home look like from the air?' : k.t; $('alapealkiri').textContent = k.naide ? `For example ${k.t}. Type your own address.` : 'Tap a photo to enlarge it and zoom in.';
  const O = V.map(kaugus(k)).sort((a, b) => a.k - b.k), lahi = aastati(O.filter(f => f.k < 1800)).slice(-12), L = lahi.length ? lahi : aastati(O.slice(0, 3));
  const plokk = T => { loetelu = [...L, ...T]; $('info').innerHTML = (k.naide ? `<div class="kiibid" id="naited">${NAITED.map(([t], i) => `<button type="button" data-n="${i}" aria-pressed="${t === k.t}">${t}</button>`).join('')}</div>` : '') + `<h2>Old photos <small>Before 1993</small></h2>${lahi.length ? '' : `<p>There is no old photo of this place. The nearest is ${vm(O[0].k)} away.</p>`}${pildid(L, 0)}<h2>Colour photos</h2>` + (T.length ? pildid(T, L.length) : '<p id="uusi">Looking for newer photos …</p>') + `<div class="lingid"><a class="peamine" href="${F}?zlevel=16,${LEST.ll(k.x, k.y).map(v => v.toFixed(5)).join(',')}" target="_blank" rel="noopener"><i><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON.foto}</svg></i>All photos of this place in Fotoladu</a>${siia(k, ['vanad'])}</div>`; };
  plokk([]); document.querySelector('.sisu').scrollTop = 0;
  try {
    const O = await uuedKohal(k); if (mitu !== jrk) return; const T = O.filter(f => f.k < 1500), P = (T.length < 6 ? O.slice(0, 6) : T.slice(0, 18)).sort((a, b) => a.d < b.d ? -1 : 1), s = document.querySelector('.sisu').scrollTop; plokk(P); document.querySelector('.sisu').scrollTop = s;
  } catch (e) { console.error(e); if (mitu === jrk) $('uusi').textContent = 'Newer photos could not be loaded. Please try again soon.'; }
}
function margi(lend) { if (!m || !kodu) return; koduMark?.remove(); koduMark = mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }); if (lend) lenda(m, kodu.x, kodu.y, 14); }
/** Foto suurelt: nooled liiguvad ajas edasi, sõrmega saab lükata, lähemale saab suumida (suum.js). */
function ava(L, i) {
  vaade = L; nr = i; const f = L[i], d = $('vaade'), p = $('v-pilt'); p.removeAttribute('src'); $('v-laeb').hidden = false; $('v-laeb').textContent = 'Loading the photo …'; suum.uus(f.z); p.onload = () => { $('v-laeb').hidden = true; suum.valmis(); }; p.onerror = () => { $('v-laeb').textContent = 'This photo could not be loaded.'; }; p.src = f.p; p.alt = `Aerial photo, ${kuupaev(f)}`;
  $('v-pealkiri').textContent = kuupaev(f); $('v-info').innerHTML = `${f.k === undefined ? '' : `${f.u ? 'Taken' : 'The centre of the photo is'} ${vm(f.k)} away. `}${esc(f.al || 'Land and Spatial Development Board')}. <a href="${F}${f.u ? 'foto' : 'arhiiv'}=${f.id}" target="_blank" rel="noopener">Open in Fotoladu</a>`;
  for (const b of d.querySelectorAll('[data-v="-1"], [data-v="1"]')) { b.hidden = L.length < 2; b.disabled = !L[i + +b.dataset.v]; } if (!d.open) { d.showModal(); history.pushState({ vaataja: 1 }, '', location.href); }
}
(async () => {
  let D; try { D = await hangi('vanad.json'); } catch (e) { return viga($('info'), e); }
  V = D.f.map(([id, lon, lat, a, k, f, al]) => { const [x, y] = LEST.xy(lon, lat), tee = `${F}data/archive/arhiiv/${D.k[k]}/`; return { id, lon, lat, x, y, a, al: D.a[al], z: `${F}read_tiles_arhiiv.php?${D.k[k]}/tile/${f.replace(/\.jpg$/, '')}`, t: `${tee}thumbs/${f}`, p: `${tee}hd/${f}` }; }); $('seis').textContent = 'December 2026';
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, () => vali(naide(0))); const naide = i => ({ t: NAITED[i][0], x: NAITED[i][1], y: NAITED[i][2], naide: true });
  $('info').onclick = e => { const b = e.target.closest('[data-f], [data-n]'); if (!b) return; if (b.dataset.n) vali(naide(+b.dataset.n)); else ava(loetelu, +b.dataset.f); };
  const d = $('vaade'), samm = s => { if (vaade[nr + s]) ava(vaade, nr + s); }; d.addEventListener('click', e => { const v = e.target.closest('[data-v]')?.dataset.v, z = e.target.closest('[data-s]')?.dataset.s; if (z) return suum.juurde(z > 0 ? 1.8 : 1 / 1.8); if (v === '0' || e.target === d) d.close(); else if (v) samm(+v); }); addEventListener('keydown', e => { if (!d.open || e.ctrlKey || e.metaKey || e.altKey) return; const n = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[e.key]; if (n) { e.preventDefault(); if (!suum.nihuta(...n) && n[0]) samm(n[0] < 0 ? 1 : -1); } else if (e.key === '+' || e.key === '=') suum.juurde(1.5); else if (e.key === '-') suum.juurde(1 / 1.5); else if (e.key === '0') suum.tervik(); });
  suum = suumija(d, $('v-pilt'), $('v-laud'), samm, z => { d.querySelector('[data-s="1"]').disabled = z.s >= z.max * .995; d.querySelector('[data-s="-1"]').disabled = z.s <= 1.001; });
  const h = decodeURIComponent(location.hash.slice(1)).split('|'); if (+h[1] && +h[2]) { kirjuta(h[0]); vali({ t: h[0], x: +h[1], y: +h[2] }); } meenuta(k => { kirjuta(k.t); vali(k); }); if (!kodu) vali(naide(0));
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  m = await avaKaart({ asukoht: siit }); allikas(m, 'vanad', vanad()); allikas(m, 'uued', FC([]));
  // Lähemal on kaardi asemel õhufoto, tänavate nimed jäävad peale
  m.addSource('foto', { type: 'raster', scheme: 'tms', tileSize: 256, minzoom: 9, maxzoom: 18, bounds: [21, 57.4, 28.4, 59.9], tiles: ['https://tiles.maaamet.ee/tm/tms/1.0.0/foto@GMC/{z}/{x}/{y}.jpg'] }); m.addLayer({ id: 'foto', type: 'raster', source: 'foto', minzoom: 9.5, paint: { 'raster-opacity': ['interpolate', ['linear'], ['zoom'], 9.5, 0, 11, 1] } }, nimedeAlla(m));
  for (const l of m.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field']) { m.setPaintProperty(l.id, 'text-color', ['step', ['zoom'], '#3a4650', 10.4, '#fff']); m.setPaintProperty(l.id, 'text-halo-color', ['step', ['zoom'], '#fff', 10.4, 'rgba(8,14,34,.8)']); m.setPaintProperty(l.id, 'text-halo-width', 1.6); }
  m.addLayer({ id: 'vanad', type: 'circle', source: 'vanad', paint: { 'circle-color': VANA, 'circle-opacity': .85, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 2.5, 11, 5, 14, 9], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, .4, 12, 2] } }, nimedeAlla(m));
  m.addLayer({ id: 'uued', type: 'circle', source: 'uued', minzoom: 10, paint: { 'circle-color': UUS, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 3, 14, 9], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 10, .6, 12, 2] } }, nimedeAlla(m));
  legend(m, [['punkt', VANA, 'Old photo, 1939–1992'], ['punkt', UUS, 'Colour photo, since 2006'], ['kodu', '#f2701c', 'Chosen place']]);
  for (const k of ['vanad', 'uued']) osutab(m, k); let sulgus = 0; d.addEventListener('close', () => { sulgus = Date.now(); if (history.state?.vaataja) history.back(); }); addEventListener('popstate', () => { if (d.open && !history.state?.vaataja) d.close(); });
  m.on('click', async e => { if (Date.now() - sulgus < 300) return; const f = vajutatud(m, e.point, ['uued', 'vanad']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); const L = f.layer.id === 'uued' ? kaardil : V, v = L[f.properties.i], R = aastati(L.map(kaugus(v)).filter(z => z.k < 900 && (z.a !== v.a || z.id === v.id))).map(z => z.id === v.id ? { ...z, k: undefined } : z); ava(R, R.findIndex(z => z.id === v.id)); });
  const taida = async () => { if (m.getZoom() < 9.6) return; const b = m.getBounds(); try { kaardil = await uued(b.getWest(), b.getSouth(), b.getEast(), b.getNorth()); } catch { return; } allikas(m, 'uued', FC(kaardil.map((f, i) => ({ type: 'Feature', properties: { i }, geometry: { type: 'Point', coordinates: [f.lon, f.lat] } })))); };
  m.on('moveend', taida); margi(true); taida();
})();
