// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kadunud raudteed: jooned OpenStreetMapist, jaamad Wikidatast, lood pärandkultuuri kaardilt (yhis/kohad.js teeb kaardi ja otsingu)
let LIINID = [], valik = null; const SEISUD = ['', 'Well preserved', 'Mostly preserved', 'Partly preserved', 'Little remains', 'Only traces remain', 'Destroyed, no traces visible'];
/** Liini [aastad, pikkus km, Vikipeedia artikkel]; aastad ja pikkus on Vikipeediast ja Wikidatast. Mida seal ei ole, jääb ütlemata. */
const LUGU = { 'Rapla–Virtsu': ['1931–1968', 96, 'Rapla–Virtsu raudtee'], 'Türi–Paide–Tamsalu': ['1901–1972', 61, 'Türi–Paide–Tamsalu raudtee'], 'Sonda–Mustvee': ['1926–1972', 63, 'Sonda–Mustvee raudteeliin'], 'Sonda–Aseri': ['until 1997', 14, 'Sonda–Aseri raudteelõik'], 'Riisselja–Orajõe': ['1923–1975', 49, 'Riisselja–Orajõe raudtee'], 'Viluvere–Vändra': ['1928–1969', 10, 'Viluvere–Vändra raudtee'], 'Pärnu–Mõisaküla': ['from 1896', 49, 'Pärnu–Mõisaküla raudteelõik'], 'Mõisaküla–Viljandi': ['1897–1973', 46, 'Laatre–Viljandi raudtee'], 'Valga–Mõniste': ['1903–1970', 45, 'Valga–Mõniste kitsarööpmeline raudtee'], 'Turba–Haapsalu–Rohuküla': ['from 1905', 57, 'Keila–Haapsalu raudteelõik'], 'Liiva–Vääna': ['1913–1959', 22, 'Liiva–Vääna raudtee'], 'Lelle–Pärnu': ['1928–2018', 70, 'Lelle–Pärnu raudteelõik'] };
const liiniNimi = l => l.n ? `${l.n} railway` : 'Other former railway', punktidXY = a => { const P = [[a[0], a[1]]]; for (let i = 2; i < a.length; i += 2) P.push([P.at(-1)[0] + a[i], P.at(-1)[1] + a[i + 1]]); return P; };
/** Lähim joon kohale: [kaugus, liin]. */
function lahimLiin(k) {
  let v = [1e9]; for (const l of LIINID) for (const P of l.P) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, t = Math.max(0, Math.min(1, ((k.x - ax) * dx + (k.y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(k.x - ax - t * dx, k.y - ay - t * dy); if (d < v[0]) v = [d, l]; } return v;
}
const liiniRead = L => `<ul class="kohad">${L.map(l => `<li><button type="button" data-l="${LIINID.indexOf(l)}"><b>${l.n}</b><small>${LUGU[l.n][0]}</small><u>${LUGU[l.n][1]} km</u></button></li>`).join('')}</ul>`;
function liin(n) {
  const l = LIINID[n], [aeg, km, w] = LUGU[l.n], nr = ++jrk; leheKoht(1); $('valik').hidden = true; valitud = null; nool?.remove(); koduMark?.remove(); pealkiri(liiniNimi(l), `${aeg}, ${km} km`); history.replaceState(null, '', location.pathname); valik = n; tosta();
  const J = K.map((r, i) => i).filter(i => K[i][5]?.L?.includes(n)); $('info').innerHTML = `<button type="button" class="tagasi" data-l="koik"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All railways</button><div id="viki"><p class="mut">Loading the story …</p></div>${J.length ? `<h2>Stations</h2><ul class="kohad">${J.map(i => rida(i, nimi(K[i]), asukoht(K[i][4]), '')).join('')}</ul>` : ''}`;
  viki(w).then(h => { if (nr === jrk) $('viki').innerHTML = h; }, () => { if (nr === jrk) $('viki').innerHTML = `<p><a href="https://et.wikipedia.org/wiki/${encodeURIComponent(w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Loe Vikipeediast</a></p>`; });
  if (m) { const b = new maplibregl.LngLatBounds(); l.P.flat().forEach(p => b.extend(LEST.ll(...p))); m.fitBounds(b, { padding: varu(20), duration: rahulik.matches ? 0 : 700 }); } document.querySelector('.sisu').scrollTop = 0;
}
const tosta = () => m?.getLayer('rööbas') && m.setPaintProperty('rööbas', 'line-color', valik === null ? '#8a3b12' : ['case', ['==', ['get', 'l'], valik], '#e0500f', '#8a7a62']);
const algusLoend = () => `<h2>Closed railways</h2>${liiniRead(LIINID.filter(l => l.n))}`;
const LEHT = {
  ikoon: 'rong', varv: '#54492f', nimetus: ['railway place', 'railway places'], raadius: 10, siia: ['vanad:1935', 'parand', 'moisad', 'vabadussoda'], juhu: 'Random story', yhes: true,
  ryhmad: [['Stations and stops', 'Station', '#1f4e8c'], ['Water towers', 'Water tower', '#14708f'], ['Bridges and embankments', 'Bridge or embankment', '#b0760f'], ['Other railway remains', 'Railway remains', '#6c7a89']], legend: [['joon', '#8a3b12', 'Former railway']], kihid: ['vajutus'],
  enne: async () => { LIINID = (await hangi('jooned.json')).map(l => ({ n: l.n, km: l.km, P: l.j.map(punktidXY) })); },
  algus: () => `Narrow-gauge trains once ran to Virtsu, Mustvee, Paide and Ikla. The map shows more than ${nf(Math.floor(LIINID.reduce((s, l) => s + l.km, 0) / 100) * 100)} km of lost railways.`, algusLisa: algusLoend,
  juures: k => { const [d, l] = lahimLiin(k); return fakt('rong', '#8a3b12', vm(d), l.n ? `The ${liiniNimi(l)} (${LUGU[l.n][0]}) once ran this far away.` : 'A railway once ran this far away: for timber, peat, mining or the army.') + (l.n ? `<div class="kiibid"><button type="button" data-l="${LIINID.indexOf(l)}">See this railway</button></div>` : ''); },
  koht: (r, d) => (d.t ? `<p class="lugu">${esc(d.t)}</p>` : '') + (d.o ? `<div class="rohk"><p style="margin:0">${d.t ? '<strong>On site:</strong> ' : ''}${esc(d.o)}</p></div>` : '') + (d.s ? `<p>${SEISUD[d.s]}.</p>` : '') + (d.L ? `<div class="kiibid">${d.L.map(i => `<button type="button" data-l="${i}">${liiniNimi(LIINID[i])}</button>`).join('')}</div>` : ''),
  klikk: n => { if (n === 'koik') { valik = null; tosta(); pealkiri('Where did trains once run?', 'Tap a railway or type an address.'); $('valik').hidden = false; $('info').innerHTML = algusLoend(); } else liin(+n); },
  kaardile: m => {
    allikas(m, 'rööpad', FC(LIINID.flatMap((l, i) => l.P.map(P => joon(P, { l: i, n: l.n ? 1 : 0 })))));
    m.addLayer({ id: 'vajutus', type: 'line', source: 'rööpad', filter: ['==', ['get', 'n'], 1], paint: { 'line-width': 26, 'line-opacity': 0 } });
    m.addLayer({ id: 'rööbas', type: 'line', source: 'rööpad', layout: { 'line-cap': 'butt', 'line-join': 'round' }, paint: { 'line-color': '#8a3b12', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 2.5, 13, 6] } }, nimedeAlla(m)); m.addLayer({ id: 'liiprid', type: 'line', source: 'rööpad', paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 13, 3], 'line-dasharray': [2.4, 2.4] } }, nimedeAlla(m));
  }, valitud: () => { if (valik !== null) { valik = null; tosta(); } },
};
