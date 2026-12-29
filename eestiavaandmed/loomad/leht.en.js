// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Loomade vaatlused GBIF-ist; eestikeelsed nimed ja vabad pildid failist liigid.json
const G = 'https://api.gbif.org/v1/occurrence/search?', AASTAD = '2000,2099', REBANE = 5219243, R = 2000;
const RYHM = { l: 'Birds', i: 'Mammals', p: 'Insects', a: 'Spiders', k: 'Fish', r: 'Frogs and snakes', m: 'Others' }, KUUD = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const TUNTUD = ['Vulpes vulpes', 'Ursus arctos', 'Canis lupus', 'Lynx lynx', 'Alces alces', 'Castor fiber', 'Halichoerus grypus', 'Ciconia ciconia', 'Cygnus cygnus', 'Erinaceus europaeus'];
let S, m, kodu, koduMark, L = [], ryhm = '', mitu = 12, liik = null, jrk = 0, kirjuta = () => {}; const koik = {};
const hulk = async q => { const r = await fetch(G + new URLSearchParams({ country: 'EE', year: AASTAD, limit: 0, ...q }), { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(r.status); return r.json(); };
/** Kõik ühe koha liigid; GBIF annab neid kuni tuhat korraga. */
const liigid = async q => { let L = [], C; do { C = (await hulk({ kingdomKey: 1, ...q, facet: 'speciesKey', facetLimit: 1000, facetOffset: L.length })).facets[0]?.counts || []; L = [...L, ...C]; } while (C.length === 1000 && L.length < 5000); return L; };
const siin = () => { const [lon, lat] = LEST.ll(kodu.x, kodu.y); return { geoDistance: `${lat.toFixed(3)},${lon.toFixed(3)},${R}m` }; };
const pilt = (s, suurus) => s.f ? `<img src="https://inaturalist-open-data.s3.amazonaws.com/photos/${s.f.replace('.', `/${suurus}.`)}" alt="" loading="lazy" width="${suurus === 'square' ? 75 : 500}" height="${suurus === 'square' ? 75 : 375}">` : `<i class="pildita"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON.kapp}</svg></i>`;
const korda = n => n === 1 ? 'once' : nf(n) + ' times', liike = n => `${nf(n)} ${n === 1 ? 'species' : 'species'}`;
const rida = (s, n) => `<li><button type="button" data-s="${s.k}">${pilt(s, 'square')}<span><b>${esc(s.n || s.l)}</b><small>${n ? 'seen ' + korda(n) : esc(s.l)}</small></span></button></li>`;
/** Kui loom on valitud, on kaardil tema vaatlused punktidena; muidu kuusnurgad, mis on seda tumedamad, mida rohkem on seal loomi nähtud. */
function kiht(k) {
  if (!m) return; const tee = (id, liigid, muu = '') => { const t = [`https://api.gbif.org/v2/map/occurrence/density/{z}/{x}/{y}.mvt?srs=EPSG:3857&country=EE&year=${AASTAD}&taxonKey=${liigid}${muu}`], s = m.getSource(id); if (s) s.setTiles(t); else m.addSource(id, { type: 'vector', tiles: t, maxzoom: 14 }); };
  if (k) tee('liik', k); else tee('koik', 1, '&bin=hex&hexPerTile=24');
  if (k && !m.getLayer('liik')) m.addLayer({ id: 'liik', type: 'circle', source: 'liik', 'source-layer': 'occurrence', paint: { 'circle-color': '#e0621c', 'circle-opacity': .8, 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, .3, 11, 1.2], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, ['min', 6, ['+', 1.8, ['*', .5, ['ln', ['get', 'total']]]]], 12, ['min', 13, ['+', 4, ['ln', ['get', 'total']]]]] } }, nimedeAlla(m));
  if (!k && !m.getLayer('koik')) m.addLayer({ id: 'koik', type: 'fill', source: 'koik', 'source-layer': 'occurrence', paint: { 'fill-color': '#e0621c', 'fill-opacity': ['min', .52, ['+', .05, ['*', .062, ['ln', ['get', 'total']]]]], 'fill-outline-color': 'rgba(255,255,255,.35)' } }, nimedeAlla(m));
  for (const [id, on] of [['liik', !!k], ['koik', !k]]) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none');
  legend(m, [k ? ['punkt', '#e0621c', 'Seen here; a bigger dot means more sightings'] : ['kuusnurk', '#e0621c', 'Darker: more animals seen here'], kodu && ['ring', '#b8480f', 'Two kilometres from the chosen place'], kodu && ['kodu', '#f2701c', 'Chosen place']]);
}
function loend() {
  const O = L.filter(r => !ryhm || r[0].r === ryhm), mituR = r => L.filter(x => x[0].r === r).length;
  $('loend').innerHTML = `<div class="kiibid" id="ryhmad" role="group" aria-label="Group">${['', ...Object.keys(RYHM)].filter(r => !r || mituR(r)).map(r => `<button type="button" data-r="${r}" aria-pressed="${r === ryhm}">${r ? `${RYHM[r]} ${mituR(r)}` : 'All'}</button>`).join('')}</div><ul class="liigid">${O.slice(0, mitu).map(([s, n]) => rida(s, n)).join('')}</ul>` + (O.length > mitu ? `<button type="button" class="nupp vaikne" data-veel>Show more (${nf(O.length - mitu)})</button>` : '');
}
async function vali(k) {
  const nr = ++jrk; kodu = k; liik = null; ryhm = ''; mitu = 12; ajalukku('#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); margi(true); kiht(); $('pealkiri').textContent = k.t; $('alapealkiri').textContent = 'Finding out who has been seen here …'; $('info').innerHTML = '<p class="ootab">Loading sightings …</p>'; document.querySelector('.sisu').scrollTop = 0;
  try {
    const v = koik[k.x + '|' + k.y] ??= liigid(siin()).catch(e => { delete koik[k.x + '|' + k.y]; throw e; }), d = await v; if (nr !== jrk) return;
    const C = d.filter(c => +c.name !== 2436436); L = C.map(c => [S[c.name], c.count]).filter(r => r[0]?.n); const reb = L.find(r => r[0].k === REBANE);
    $('alapealkiri').textContent = C.length ? `Within two kilometres: ${liike(C.length)} of animals, birds and insects seen.` : 'No sightings are recorded within two kilometres.';
    $('info').innerHTML = `<div class="rohk rebane"><img src="/favicon.svg" width="44" height="44" alt=""><p>${reb ? `<strong>A fox has been seen here ${korda(reb[1])}.</strong>` : '<strong>No fox has been recorded here.</strong> That does not mean it never visits.'}</p></div>${L.length ? `<h2>Who is seen here?</h2>${L.length < C.length ? `<p class="mut">The list shows ${nf(L.length)} species that have an English or Estonian name.</p>` : ''}<div id="loend"></div>` : ''}`; $('info').insertAdjacentHTML('beforeend', `<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['fotod', 'vanad', 'parand', 'suplus'])}</div>`); if (L.length) loend();
  } catch (e) { console.error(e); if (nr === jrk) { $('alapealkiri').textContent = ''; $('info').innerHTML = '<p>Sightings could not be loaded. Please try again soon.</p><button type="button" class="nupp vaikne" data-uuesti>Try again</button>'; } }
}
/** Üks liik: suur pilt, kui palju ja mis kuul teda nähakse. Kaardile jäävad ainult tema vaatlused. */
async function naita(s) {
  const nr = ++jrk; liik = s; kiht(s.k); $('pealkiri').textContent = s.n || s.l; $('alapealkiri').textContent = s.n ? s.l : ''; if (!kodu) ajalukku('#' + s.k);
  $('info').innerHTML = `${tagasiNool(kodu ? kodu.t : 'All animals', ' data-tagasi')}${s.f ? `<figure class="suur">${pilt(s, 'medium')}<figcaption>Photo: ${esc(s.a || 'author unknown')}, ${s.c}, iNaturalist</figcaption></figure>` : ''}<div id="arvud"><p>Loading sightings …</p></div>`; document.querySelector('.sisu').scrollTop = 0;
  if (!kodu && m) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 });
  try {
    const [E, K] = await Promise.all([hulk({ speciesKey: s.k, facet: 'month', facetLimit: 12 }), kodu ? hulk({ speciesKey: s.k, ...siin(), facet: 'year', facetLimit: 60 }) : null]); if (nr !== jrk) return;
    const kuu = Array(12).fill(0); for (const c of E.facets[0]?.counts || []) kuu[c.name - 1] = c.count; const max = Math.max(...kuu, 1), viimane = K && Math.max(0, ...(K.facets[0]?.counts || []).map(c => +c.name));
    $('arvud').innerHTML = (K ? `<div class="fakt"><b>${nf(K.count)}</b><p>${K.count === 1 ? 'sighting' : 'sightings'} near your place${viimane ? `, the last one in ${viimane}` : ''}.</p></div>` : '') + `<div class="fakt"><b>${nf(E.count)}</b><p>${E.count === 1 ? 'sighting' : 'sightings'} in all of Estonia since 2000. The map shows where.</p></div>`
      + (E.count > 11 ? `<h2>When is it seen?</h2><ol class="kuud">${kuu.map((n, i) => `<li title="${KUUD[i]}: ${nf(n)}"><span>${nf(n)}</span><s style="height:${Math.max(2, n / max * 84)}px"></s><small>${KUUD[i]}</small></li>`).join('')}</ol><p class="mut">Sightings by month in all of Estonia.</p>` : '');
  } catch (e) { console.error(e); if (nr === jrk) $('arvud').innerHTML = '<p>Sightings could not be loaded. Please try again soon.</p>'; }
}
function margi(lend) { if (!m) return; koduMark?.remove(); koduMark = kodu ? mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }) : null; allikas(m, 'ring', FC(kodu ? [ring(kodu.x, kodu.y, R)] : [])); if (kodu && lend) lenda(m, kodu.x, kodu.y, lai.matches ? 13 : 12); }
(async () => {
  try { const [D, E] = await Promise.all([hangi('liigid.json'), hangi('nimed.en.json')]); S = Object.fromEntries(Object.entries(D).map(([k, [n, l, r, f, a, c]]) => [k, { k: +k, n: E[k] || '', e: n, l, r, f, a, c }])); } catch (e) { return viga($('info'), e); } const N = Object.values(S), T = TUNTUD.map(l => N.find(s => s.l === l)).filter(Boolean);
  $('info').innerHTML = `<h2>Pick an animal and see where to meet it</h2><ul class="liigid">${T.map(s => rida(s)).join('')}</ul>`;
  const otsi = async q => { const n = lame(q), O = N.filter(s => s.n && lame(s.n).includes(n) || s.e && lame(s.e).startsWith(n) || s.l.toLowerCase().startsWith(n)).sort((a, b) => lame(b.n).startsWith(n) - lame(a.n).startsWith(n)).slice(0, 5).map(s => ({ t: s.n || s.l, pikk: s.n ? s.l : '', s })); return [...O, ...(await aadressid(q).catch(e => { if (!O.length) throw e; return []; })).slice(0, 6)]; };
  const algusse = algvaade(), algusesse = () => { kodu = liik = null; ++jrk; if (m) { margi(); kiht(REBANE); } algusse(m); };
  kirjuta = otsing($('otsi'), $('vasted'), otsi, k => { leheKoht(1); if (k.s) { kodu = null; margi(); naita(k.s); } else vali(k); }, algusesse); ajalugu.taasta = h => { const s = S[h]; if (s) { kodu = null; margi(); kirjuta(s.n || s.l); naita(s); } return s; };
  $('info').onclick = e => { const b = e.target.closest('[data-s], [data-r], [data-veel], [data-tagasi], [data-uuesti]'); if (!b) return; if (b.dataset.s) naita(S[b.dataset.s]); else if (b.dataset.r !== undefined) { ryhm = b.dataset.r; mitu = 12; loend(); $('ryhmad').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); } else if (b.dataset.veel !== undefined) { mitu += 24; loend(); } else if (kodu) vali(kodu); else { kirjuta(''); ajalukku(location.pathname); algusesse(); } };
  const h = decodeURIComponent(location.hash.slice(1)).split('|'); if (+h[1] && +h[2]) { kirjuta(h[0]); vali({ t: h[0], x: +h[1], y: +h[2] }); } else if (S[h[0]]) naita(S[h[0]]);
  meenuta(k => { kirjuta(k.t); vali(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  m = await avaKaart({ asukoht: siit }); kiht(liik ? liik.k : kodu ? 0 : REBANE); allikas(m, 'ring', FC([])); m.addLayer({ id: 'ring', type: 'line', source: 'ring', paint: { 'line-color': '#b8480f', 'line-width': 2, 'line-dasharray': [2, 1.5] } });
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat)); if (kodu) margi(true); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
