// Eesti saared: meresaared keskkonnaregistrist (olemas, kadunud ja kokku kasvanud), järvede ja jõgede saared OpenStreetMapist (sisesaared.json, neil on veekogu v)
const VARV = ['#1b7f5c', '#c2410c', '#6b5b95', '#1f6fb5'], SILT = ['Saar', 'Kadunud saar', 'Teise saarega kokku kasvanud', 'Mandriga kokku kasvanud'];
let D, m, valitud, kodu, koht0, koduMark, nool, jrk = 0, kirjuta = () => {};
const nimi = s => s.n || (s.r ? 'Nimetu saar' : SILT[s.o] === 'Saar' ? 'Nimetu saar' : 'Nimetu ' + SILT[s.o].toLocaleLowerCase('et'));
const pind = h => h >= 100 ? nf(h / 100, h < 1000 ? 1 : 0) + ' km²' : h >= 1 ? nf(h, 1) + ' ha' : nf(Math.max(1, Math.round(h * 1000) * 10)) + ' m²';
/** Võrdlus, mida on lihtne ette kujutada: jalgpalliväljak on 105 × 68 m. */
const vordlus = h => { const v = h / .714; return h >= 300 ? '' : v >= 1.5 ? `umbes ${nf(Math.round(v))} jalgpalliväljakut` : v >= .7 ? 'umbes üks jalgpalliväljak' : v >= .3 ? 'umbes pool jalgpalliväljakut' : h >= .04 ? 'umbes nagu suurem koduaed' : h >= .015 ? 'umbes nagu tenniseväljak' : ''; };
const alusta1 = () => { const E = D.filter(s => !s.o && !s.sise), S = D.filter(s => s.sise), K = D.filter(s => s.o === 1); $('info').innerHTML = `<div class="fakt"><b>${nf(E.length)}</b><p>meresaart ja laidu on Eesti keskkonnaregistris. Nimi on neist ${nf(E.filter(s => s.n).length)}-l.</p></div><div class="fakt"><b>${nf(S.length)}</b><p>saart on kaardil järvedes, jõgedes ja veehoidlates. Nimeta tiikide saared ja alla 100 m² suurused nimeta saared jäid välja.</p></div><div class="fakt"><b>${nf(K.length)}</b><p>kadunud saart on kaardil. Keskkonnaregistri järgi neid enam ei ole. Registris on kadunud saari rohkem, siin on need, mille asukoht on teada.</p></div><div class="kiibid" id="naited"><button type="button" data-k="juhu">Juhuslik saar</button>${[['Suurim nimetu', E.filter(s => !s.n)[0]], ['Põhjapoolseim', E.reduce((a, b) => b.y > a.y ? b : a)], ['Väikseim nimega', E.filter(s => s.n && s.h).at(-1)], ['Kihnu', D.find(s => s.n === 'Kihnu saar')], ['Naissaar', D.find(s => s.n === 'Naissaar')], ['Piirissaar', S.find(s => s.n === 'Piirissaar')]].filter(r => r[1]).map(([t, s]) => `<button type="button" data-i="${s.i}">${t}</button>`).join('')}</div>`; };
const lahimad = (k, n, v) => D.filter(s => !s.o && s !== v).map(s => [Math.hypot(s.x - k.x, s.y - k.y), s]).sort((a, b) => a[0] - b[0]).slice(0, n);
const kohad = L => `<ul class="kohad">${L.map(([d, s]) => `<li><button type="button" data-i="${s.i}"><b>${esc(nimi(s))}</b><small>${[s.h && pind(s.h), s.v, s.k].filter(Boolean).map(esc).join(', ')}</small><u>${vm(d)}</u></button></li>`).join('')}</ul>`;
function naita(s, lend = true) {
  valitud = s; kodu = null; const nr = ++jrk; ajalukku('#' + s.i); $('pealkiri').textContent = nimi(s); $('alapealkiri').textContent = [s.r && 'rühm: ' + s.r, s.m && 'ka ' + s.m, s.v, s.k].filter(Boolean).join(', ');
  const v = s.h && vordlus(s.h), koht = s.o ? 0 : D.filter(z => !z.o && !z.sise === !s.sise && z.h > s.h).length + 1;
  $('info').innerHTML = tagasiNool(koht0?.t || 'Kõik saared') + (s.o ? `<div class="rohk"><p style="margin:0"><strong>${['', 'Registri järgi seda saart enam ei ole.', 'See saar on teise saarega kokku kasvanud.', 'See saar on mandriga kokku kasvanud.'][s.o]}</strong></p></div>` : '')
    + (s.t ? `<p class="lugu" lang="et">${esc(s.t)}</p>` : '') + (s.h ? `<div class="fakt"><b>${pind(s.h)}</b><p>${s.o ? 'oli saare suurus registris' : koht === 1 ? s.sise ? 'See on suurim saar Eesti järvedes ja jõgedes.' : 'See on Eesti suurim meresaar.' : s.sise ? `Järvede ja jõgede saarte seas suuruselt ${nf(koht)}.` : `Eesti meresaarte seas suuruselt ${nf(koht)}.`}${v ? (s.o ? ', ' : ' See on ') + v + '.' : s.o ? '.' : ''}</p></div>` : '')
    + (s.g && !(s.h > 5000) ? `<div class="fakt"><b>${nf(s.g, 1)} m</b><p>üle merepinna on saare kõrgeim koht.</p></div>` : '') + (!s.t && !s.o && !s.sise ? '<p class="mut">Selle saare kohta registris kirjeldust ei ole.</p>' : '') + `<h2>Lähimad saared</h2>${kohad(lahimad(s, 5, s))}`;
  document.querySelector('.sisu').scrollTop = 0; margi(lend); if (s.sise) { if (m) allikas(m, 'piir', joonista(s)); } else if (!s.o && s.h < 5000) piir(s, nr); else if (m) allikas(m, 'piir', FC([]));
}
/** Järve või jõe saare piirjoon on meie enda failis: muutused meetrites eelmisest punktist. */
const joonista = s => { let { x, y } = s; const P = []; for (let i = 0; i < s.p.length; i += 2) P.push(LEST.ll(x += s.p[i], y += s.p[i + 1])); return FC([{ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [[...P, P[0]]] } }]); };
/** Saare enda piirjoon registrist; suurtel saartel on see liiga raske ja põhikaardilt niigi näha. */
async function piir(s, nr) {
  try {
    const g = await hangi('https://gsavalik.envir.ee/geoserver/eelis/ows?' + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', typeNames: 'eelis:saared', outputFormat: 'application/json', srsName: 'EPSG:4326', propertyName: 'shape', cql_filter: `kr_kood='SAA${String(s.i).padStart(7, '0')}'` }), 9000);
    if (nr === jrk && m) allikas(m, 'piir', g);
  } catch { /* piirjoon on lisa, leht töötab ka ilma */ }
}
function margi(lend) {
  if (!m) return; koduMark?.remove(); koduMark = kodu ? mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }) : null; nool?.remove(); nool = null; if (!valitud) return;
  nool = mark(m, valitud.x, valitud.y, { ikoon: 'saar', varv: '#f2701c', nimi: nimi(valitud), valitud: true }); if (lend) { const suur = Math.log2(40000 / Math.max(60, Math.sqrt((valitud.h || .1) * 1e4))) + 8.4; lenda(m, valitud.x, valitud.y, Math.max(8, Math.min(15.5, suur))); }
}
/** Aadressi juures näitab lähimaid saari nimekirjana ja kaardil. */
function umbrus(k) {
  kodu = koht0 = k; valitud = null; ++jrk; ajalukku('#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); const koik = lahimad(k, D.length), N = koik.filter(([, s]) => s.n).slice(0, 6), L = koik.slice(0, 5), nimega = N[0]; $('pealkiri').textContent = k.t;
  $('alapealkiri').textContent = nimega ? `Lähim nimega saar: ${nimega[1].n}, ${vm(nimega[0])}.` : 'Lähimad saared.'; $('info').innerHTML = `${tagasiNool('Kõik saared')}<h2>Lähimad nimega saared</h2>${kohad(N)}${L.some(([, s]) => !s.n) ? `<h2>Kõik lähimad saared</h2>${kohad(L)}` : ''}`; document.querySelector('.sisu').scrollTop = 0; margi(false); if (!m) return; allikas(m, 'piir', FC([]));
  const P = [[k.x, k.y], ...N.slice(0, 3).map(([, s]) => [s.x, s.y])], X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(50), maxZoom: 13.5, duration: rahulik.matches ? 0 : 700 });
}
(async () => {
  try { const [A, B] = await Promise.all([hangi('saared.json'), hangi('sisesaared.json')]); D = A.map(([i, x, y, h, n, r, mu, g, k, t, o]) => ({ i, x, y, h, n, r, m: mu, g, k: k.replace(/^(.+ linn), \1$/, '$1'), t, o })).concat(B.map(([i, x, y, h, n, v, k, p]) => ({ i, x, y, h, n, v, k, p, sise: true, r: '', m: '', t: '', o: 0 }))); } catch (e) { return viga($('info'), e); } alusta1();
  const otsi = async q => { const n = lame(q), O = D.filter(s => lame(`${s.n} ${s.m} ${s.r} ${s.v || ''}`).includes(n)).sort((a, b) => lame(b.n).startsWith(n) - lame(a.n).startsWith(n) || a.o - b.o || (b.h || 0) - (a.h || 0)).slice(0, 6).map(s => ({ t: nimi(s), pikk: [s.r, s.o && SILT[s.o], s.v, s.k].filter(Boolean).join(', '), s })); return [...O, ...(await aadressid(q).catch(e => { if (!O.length) throw e; return []; })).slice(0, 5)]; };
  const algusse = algvaade(), algusesse = () => { kodu = valitud = null; ++jrk; margi(); if (m) allikas(m, 'piir', FC([])); algusse(m); }, saar = i => { const s = D.find(s => s.i === +i); if (s) { kirjuta(nimi(s)); naita(s); } return s; };
  kirjuta = otsing($('otsi'), $('vasted'), otsi, k => { leheKoht(1); if (k.s) { koht0 = null; naita(k.s); } else umbrus(k); }, algusesse); ajalugu.taasta = h => /^\d+$/.test(h) && saar(h);
  const juhu = () => { const L = D.filter(s => s.t && s.n); return L[Math.floor(Math.random() * L.length)]; };
  $('info').onclick = e => { const b = e.target.closest('[data-i], [data-k], .tagasi'); if (!b) return; if (b.matches('.tagasi')) { if (koht0 && valitud) { kirjuta(koht0.t); return umbrus(koht0); } kirjuta(''); ajalukku(location.pathname); return algusesse(); } const s = b.dataset.k ? juhu() : D.find(s => s.i === +b.dataset.i); jataKoht(); kirjuta(nimi(s)); naita(s); };
  const h = decodeURIComponent(location.hash.slice(1)).split('|'); if (+h[1] && +h[2]) { kirjuta(h[0]); umbrus({ t: h[0], x: +h[1], y: +h[2] }); } else if (h[0]) saar(h[0]);
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); umbrus(k); });
  m = await avaKaart({ asukoht: siit }); allikas(m, 'piir', FC([])); allikas(m, 'saared', FC(D.map(s => punkt(s.x, s.y, { i: s.i, o: s.sise ? 3 : Math.min(s.o, 2), n: s.n, h: s.h || .1 }))));
  m.addLayer({ id: 'piir', type: 'fill', source: 'piir', paint: { 'fill-color': '#1b7f5c', 'fill-opacity': .28 } }); m.addLayer({ id: 'piir-joon', type: 'line', source: 'piir', paint: { 'line-color': '#0d5a3f', 'line-width': 2.5 } });
  const r = (a, b) => ['+', a, ['*', b, ['ln', ['+', 1, ['get', 'h']]]]];
  m.addLayer({ id: 'saared', type: 'circle', source: 'saared', layout: { 'circle-sort-key': ['get', 'h'] }, paint: { 'circle-color': ['match', ['get', 'o'], 0, VARV[0], 1, VARV[1], 3, VARV[3], VARV[2]], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, r(2, .55), 10, r(4, .8), 14, 8], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, .6, 10, 1.6] } });
  m.addLayer({ id: 'saared-nimi', type: 'symbol', source: 'saared', minzoom: 9, filter: ['!=', ['get', 'n'], ''], layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 9, 'symbol-sort-key': ['-', 0, ['get', 'h']] }, paint: { 'text-color': '#0d5a3f', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt', VARV[0], 'Meresaar: mida suurem ring, seda suurem saar'], ['punkt', VARV[3], 'Järve või jõe saar'], ['punkt', VARV[1], 'Kadunud saar'], ['punkt', VARV[2], 'Mandri või teise saarega kokku kasvanud'], ['saar', '#f2701c', 'Valitud saar'], ['kodu', '#f2701c', 'Sinu valitud koht']]);
  osutab(m, 'saared'); m.on('click', e => { const f = vajutatud(m, e.point, ['saared']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); const s = D.find(s => s.i === f.properties.i); jataKoht(); kirjuta(nimi(s)); leheKoht(1); naita(s); });
  if (valitud) naita(valitud); else if (kodu) umbrus(kodu); else m.fitBounds([[21.7, 57.6], [28.1, 59.9]], { padding: varu(10), duration: 0 });
})();
