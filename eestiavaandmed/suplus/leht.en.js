// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Supluskohad: Terviseameti andmed. Värv näitab viimast proovi, klass kogu hooaega.
const VARV = { 1: '#1874b5', 0: '#d9481f', '-1': '#6b757b' }, SILT = { 1: 'Latest sample met the requirements', 0: 'Latest sample did not meet the requirements', '-1': 'No samples' };
let D, A, I, m, valitud, kodu, koduMark, nool, kirjuta = () => {};
const SIIN = 10000; // kaugema jaama temperatuuri ei näita selle ranna omana
const olek = r => r.p.length ? r.p[0][3] : -1, asu = r => [...new Set(r.a.split(', '))].filter(s => s !== r.n).join(', '), koma = s => esc(String(s).replace('.', ',')) || '–';
const punktid = () => FC(D.filter(r => r.xy).map(r => punkt(...r.xy, { i: r.i, o: olek(r), n: r.n, t: (v => v && v[0] < SIIN ? kraad(v[1].t) : '')(vesi(r)) })));
const kohad = L => `<ul class="kohad">${L.map(([d, r]) => `<li><button type="button" data-i="${r.i}"><b>${esc(liiginimi(r.n))}</b><small>${SILT[olek(r)]}${r.p.length ? ', ' + kp(r.p[0][0]) : ''}${(v => v ? `<br>Water ${v[0] < SIIN ? 'now' : vm(v[0]) + ' away'} ${kraad(v[1].t)}` : '')(vesi(r))}</small><u>${vm(d)}</u></button></li>`).join('')}</ul>`;
/** Lähim jaam, mis mõõdab sama veekogu (meri, sama järv või jõgi), ja lähim tuulejaam. Üle nelja tunni vanu andmeid ei näita. */
const TUUL = ['North wind', 'North-east wind', 'East wind', 'South-east wind', 'South wind', 'South-west wind', 'West wind', 'North-west wind'], kraad = t => `${nf(Math.abs(t) < .05 ? 0 : t, 1).replace('-', '−')} °C`;
const jaam = (r, sobib, piir) => I && r.xy && I.read.filter(sobib).map(j => [Math.hypot(r.xy[0] - j.xy[0], r.xy[1] - j.xy[1]), j]).filter(([d]) => d < piir).sort((a, b) => a[0] - b[0])[0];
const vesi = r => jaam(r, j => j.v && (r.l === 'meri' ? j.v === 'meri' : j.v !== 'meri' && lame(r.v).startsWith(lame(j.v)) && (j.v !== 'Pärnu' || r.l === 'jõgi')), 45000);
function praegu(r) {
  const V = vesi(r), T = jaam(r, j => j.u !== undefined, 60000); if (!I || !V && !T) return '';
  const kus = ([d, j]) => `<small>${esc(j.n)}, ${vm(d)}</small>`, kell = new Date(I.aeg * 1000).toLocaleTimeString('en-GB', { timeZone: 'Europe/Tallinn', hour: 'numeric', minute: '2-digit' });
  return `<h2>Water and wind now</h2><div class="praegu">${V ? `<div class="rohk"><b>${kraad(V[1].t)}</b><span>${r.l === 'meri' ? 'Sea water' : 'Water temperature'}</span>${kus(V)}</div>` : ''}${T ? `<div class="rohk"><b>${T[1].k === undefined || !T[1].u ? '' : `<svg viewBox="0 0 24 24" aria-hidden="true" style="rotate:${T[1].k + 180}deg"><path d="M12 2.500l6.500 18-6.500-4-6.500 4z"/></svg>`}${nf(T[1].u)} m/s</b><span>${T[1].k === undefined || !T[1].u ? 'Wind' : TUUL[Math.round(T[1].k / 45) % 8]}${T[1].p > T[1].u ? `, gusts ${nf(T[1].p)}` : ''}</span>${kus(T)}</div>` : ''}</div><p class="mut">${V ? '' : 'The temperature of this water is not measured. '}Data from the nearest station at ${kell}. It may differ at the beach.</p>`;
}
/** Alguses ja kaardil: kui soe on praegu merevesi. */
function meri() {
  const M = I ? I.read.filter(j => j.v === 'meri').sort((a, b) => a.t - b.t) : []; if (M.length < 3) return ''; const a = M[0], b = M.at(-1);
  return `<h2>Sea water now</h2><div class="rohk"><p style="margin:0"><strong>${a.t === b.t ? kraad(a.t) : `${kraad(a.t).replace(' °C', '')} to ${kraad(b.t)}`}.</strong> The warmest is ${esc(b.n)}, the coldest is ${esc(a.n)}.</p></div>`;
}
const lahimad = (k, n, v) => D.filter(r => r.xy && r !== v).map(r => [Math.hypot(r.xy[0] - k.x, r.xy[1] - k.y), r]).sort((a, b) => a[0] - b[0]).slice(0, n);
function klass(r) {
  const [a, t] = r.k.split(' - '); if (!t) return ''; const s = t.toLocaleLowerCase('et');
  return s.startsWith('ei ole') ? `<p>Rating for the ${a} season: not enough samples yet.</p>` : `<p><strong>Water quality ${a}: ${{ 'väga hea': 'excellent', 'hea': 'good', 'piisav': 'sufficient', 'halb': 'poor' }[s] || esc(s)}.</strong> This rating covers several seasons.</p>`;
}
function naita(r, lend = true) {
  valitud = r; const o = olek(r), k = r.xy && { x: r.xy[0], y: r.xy[1] }, ll = k && LEST.ll(k.x, k.y); ajalukku('#' + r.i); if (o < 0) delete $('leht').dataset.olek; else $('leht').dataset.olek = o ? 'korras' : 'viga';
  $('pealkiri').textContent = liiginimi(r.n); $('alapealkiri').textContent = [r.v !== r.n && r.v, asu(r)].filter(Boolean).join('. '); const talv = r.p.length && Date.now() - Date.parse(r.p[0][0]) > 75 * 864e5;
  $('info').innerHTML = `${tagasiNool(kodu ? kodu.t : 'All swimming spots')}<div class="rohk"><p style="margin:0">${o < 0 ? 'There are no samples from this place for the last two years. The water may be clean, but it has not been checked.' : `<strong>The latest sample on ${kp(r.p[0][0])} ${o ? 'met the requirements' : 'did not meet the requirements'}.</strong>${talv ? ' New samples are taken in the swimming season, June to August.' : ''}`}</p></div>${klass(r)}${praegu(r)}`
    + (r.p.length ? `<h2>Samples</h2><div class="rohk keri proovid"><table><thead><tr><th scope="col">Date</th><th scope="col">E. coli</th><th scope="col">Entero&shy;cocci</th></tr></thead><tbody>${r.p.map(p => `<tr${p[3] ? '' : ' class="halb"'}><th scope="row">${kp(p[0])}${p[3] ? '' : '<br><small>failed</small>'}</th><td>${koma(p[1])}</td><td>${koma(p[2])}</td></tr>`).join('')}</tbody></table></div><p class="mut">Bacteria per 100 ml of water. The limit is 1,000 for E. coli and 100 for enterococci.</p>` : '')
    + (ll && !r.u ? `<div class="lingid"><a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${ll[1].toFixed(6)},${ll[0].toFixed(6)}" target="_blank" rel="noopener">${NOOL}Directions</a></div>` : r.u ? '<p class="mut">The data has no exact location; the map shows the centre of the settlement.</p>' : '') + (k ? `<h2>Others nearby</h2>${kohad(lahimad(k, 4, r))}` : '');
  document.querySelector('.sisu').scrollTop = 0; margi(lend);
}
function margi(lend) {
  if (!m) return; koduMark?.remove(); koduMark = kodu ? mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }) : null; nool?.remove(); nool = null; if (!valitud?.xy) return; const [x, y] = valitud.xy;
  nool = mark(m, x, y, { ikoon: 'suplus', varv: '#f2701c', nimi: valitud.n, valitud: true }); if (lend) lenda(m, x, y, Math.max(12.5, m.getZoom()));
}
/** Aadressi juures näitab lähimaid kohti nimekirjana ja kaardil. */
function umbrus(k) {
  kodu = k; valitud = null; ajalukku('#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); delete $('leht').dataset.olek; const L = lahimad(k, 8), hea = L.find(([, r]) => olek(r) === 1); $('pealkiri').textContent = k.t; $('alapealkiri').textContent = hea ? `Nearest place where the latest sample met the requirements: ${hea[1].n}, ${vm(hea[0])}.` : 'Nearest swimming spots.';
  $('info').innerHTML = `${tagasiNool('All swimming spots')}<h2>Nearest swimming spots</h2>${kohad(L)}`; document.querySelector('.sisu').scrollTop = 0; margi(false); if (!m) return;
  const P = [[k.x, k.y], ...L.slice(0, 3).map(([, r]) => r.xy)], X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(50), maxZoom: 13.5, duration: rahulik.matches ? 0 : 700 });
}
(async () => {
  try { [A, I] = await Promise.all([andmed('suplus'), andmed('rannailm').catch(() => null)]); } catch (e) { return viga($('info'), e); } if (I && Date.now() / 1000 - I.aeg > 4 * 3600) I = null; D = A.read; const korras = D.filter(r => olek(r) === 1).length, viga1 = D.filter(r => olek(r) === 0);
  $('seis').textContent = `The latest sample was taken on ${kp(A.kuni)}. Data as of ${kp(A.seis)}.`;
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">The map shows ${nf(D.length)} swimming spots. The latest sample met the requirements at ${nf(korras)}${viga1.length ? ` and did not at ${nf(viga1.length)}` : ''}. ${nf(D.length - korras - viga1.length)} places have no samples from the last two years.</p></div>${meri()}`;
  const otsi = async q => { const n = lame(q), O = D.filter(r => lame(`${r.n} ${r.v}`).includes(n)).sort((a, b) => lame(b.n).startsWith(n) - lame(a.n).startsWith(n)).slice(0, 5).map(r => ({ t: r.n, pikk: [r.v !== r.n && r.v, asu(r)].filter(Boolean).join(', '), r })); return [...O, ...(await aadressid(q).catch(e => { if (!O.length) throw e; return []; })).slice(0, 6)]; };
  const algusse = algvaade(), algusesse = () => { kodu = valitud = null; margi(); algusse(m); }, rand = i => { const r = D.find(r => r.i === +i); if (r) { if (!kodu) kirjuta(r.n); naita(r); } return r; };
  kirjuta = otsing($('otsi'), $('vasted'), otsi, k => { leheKoht(1); if (k.r) { kodu = null; naita(k.r); } else umbrus(k); }, algusesse); ajalugu.taasta = h => /^\d+$/.test(h) && rand(h);
  $('info').onclick = e => { const b = e.target.closest('[data-i], .tagasi'); if (!b) return; if (b.dataset.i) naita(D.find(r => r.i === +b.dataset.i)); else if (kodu && valitud) umbrus(kodu); else { kirjuta(''); ajalukku(location.pathname); algusesse(); } };
  const h = decodeURIComponent(location.hash.slice(1)).split('|'); if (+h[1] && +h[2]) { kirjuta(h[0]); umbrus({ t: h[0], x: +h[1], y: +h[2] }); } else if (h[0]) rand(h[0]);
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); umbrus(k); });
  m = await avaKaart({ asukoht: siit }); allikas(m, 'rannad', punktid());
  m.addLayer({ id: 'rannad', type: 'circle', source: 'rannad', layout: { 'circle-sort-key': ['match', ['get', 'o'], 0, 2, 1, 1, 0] }, paint: { 'circle-color': ['match', ['get', 'o'], 0, VARV[0], 1, VARV[1], VARV[-1]], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, ['match', ['get', 'o'], -1, 4, 6], 11, ['match', ['get', 'o'], -1, 8, 11]], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'rannad-nimi', type: 'symbol', source: 'rannad', minzoom: 9, layout: { 'text-field': ['step', ['zoom'], ['get', 'n'], 11, ['case', ['==', ['get', 't'], ''], ['get', 'n'], ['concat', ['get', 'n'], '\n', ['get', 't']]]], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 9 }, paint: { 'text-color': '#0f4c78', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt', VARV[1], SILT[1]], ['punkt', VARV[0], SILT[0]], ['punkt vaike', VARV[-1], 'No samples in the last two years'], ['suplus', '#f2701c', 'Chosen swimming spot'], ['kodu', '#f2701c', 'Your chosen place']]);
  osutab(m, 'rannad'); m.on('click', e => { const f = vajutatud(m, e.point, ['rannad']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); const r = D.find(r => r.i === f.properties.i); kodu = null; kirjuta(r.n); leheKoht(1); naita(r); });
  if (valitud) margi(true); else if (kodu) umbrus(kodu); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
