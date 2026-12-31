// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kus Eesti lapsed sünnivad: sündide arv haiglate ja aastate kaupa. Fail synnitus.json tuleb sünniregistrist (tooriistad/avaandmed/tervishoid.py)
let m, S, A0, A1, KOKKU, KODUS, aasta, riba, siin, haigla, koduM, kirjuta = () => {};
const kaugus = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), arv = (s, a = aasta) => s.V[a - A0], lahti = (a = aasta) => S.filter(s => arv(s, a) >= 10), nr = s => S.indexOf(s), viimane = s => A0 + s.V.findLastIndex(v => v >= 10), esimene = s => A0 + s.V.findIndex(v => v >= 10);
const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, lapsi = v => `${nf(v)} ${v === 1 ? 'baby' : 'babies'}`;
const loend = () => { const L = [...lahti()].sort((a, b) => arv(b) - arv(a)); return `<h2>Where were the most babies born? <small>In ${aasta}</small></h2>${tulbaread(L.map(s => [arv(s), esc(s.n), nf(arv(s)), nr(s)]), 'h')}`; };
// Haigla, mis pärast viimast andmeaastat plaanilisi sünnitusi enam vastu ei võta (ERR, 16.7.2026)
const PIIRATUD = { 'Hiiumaa Haigla': 'Since 1 July 2026, Hiiumaa Hospital handles only emergency births.' };
const lahimad = k => lahti(A1).filter(s => !PIIRATUD[s.n]).map(s => [kaugus(s, k), s]).sort((a, b) => a[0] - b[0]);
function pealkiri() {
  if (haigla) return; const n = lahti().length, kokku = KOKKU[aasta - A0], kodus = KODUS[aasta - A0];
  if (siin) { const [d, h] = lahimad(siin)[0]; $('pealkiri').textContent = `The nearest maternity hospital is ${vm(d)} away`; $('alapealkiri').textContent = `${h.n}. The distance is as the crow flies; by road it is longer.`; return; }
  $('pealkiri').textContent = 'Where are Estonia’s babies born?'; $('alapealkiri').textContent = `In ${aasta}, ${lapsi(kokku)} were born in Estonia. It was possible to give birth in ${n} hospitals.${kodus ? ` In planned home births, ${lapsi(kodus)} were born.` : ''}`;
}
function sisu() {
  if (haigla) return; const L = siin && lahimad(siin).slice(0, 3);
  $('info').innerHTML = siin ? `${tagasiNool('All of Estonia')}<h2>Nearest maternity hospitals</h2><ul class="kohad">${L.map(([d, s]) => `<li><button type="button" data-h="${nr(s)}"><b>${esc(s.n)}</b><small>${lapsi(arv(s, A1))} born there in ${A1}</small><u>${vm(d)}</u></button></li>`).join('')}</ul><h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['emo', 'kodu', 'bussiga', 'koolitee'])}</div>` : `${loend()}<h2>Births in Estonia per year</h2><div id="graafik"></div>`;
  if (!siin) aastagraaf($('graafik'), { algus: A0, V: KOKKU, nimi: 'Births in Estonia per year', loe: lapsi, esile: aasta, vali: a => riba.sea(a) });
}
function naitaAlgust() { siin = haigla = null; koduM?.remove(); koduM = null; pealkiri(); sisu(); ules(); kaardile(); }
function naita(k) { siin = k; haigla = null; if (aasta !== A1) riba.sea(A1); pealkiri(); sisu(); ules(); kaardile(); if (m) mahutaKohad(m, [[k.x, k.y], ...lahimad(k).slice(0, 2).map(r => [r[1].x, r[1].y])], { maxZoom: 12, padding: varu(70) }); }
function naitaHaiglat(s) {
  haigla = s; leheKoht(1); const v = viimane(s), e = esimene(s), mx = Math.max(...s.V); $('pealkiri').textContent = s.n;
  $('alapealkiri').textContent = v === A1 ? `${lapsi(arv(s, A1))} were born here in ${A1}.` : `The last year with at least 10 births here was ${v}.`;
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All hospitals')}${PIIRATUD[s.n] ? `<p>${PIIRATUD[s.n]}</p>` : ''}<h2>Babies born here by year</h2><div id="graafik"></div>${faktid([['Most in one year', `${lapsi(mx)} (${A0 + s.V.indexOf(mx)})`], ...(e > A0 ? [['First year babies were born here', e]] : []), ...(siin ? [['Distance as the crow flies', vm(kaugus(s, siin))]] : [])])}`;
  aastagraaf($('graafik'), { algus: A0, V: s.V, nimi: `Births per year: ${s.n}`, loe: lapsi, esile: v, vali: a => riba.sea(a) }); ules(); kaardile(); if (m) mahutaKohad(m, siin ? [[siin.x, siin.y], [s.x, s.y]] : [[s.x - 60000, s.y - 45000], [s.x + 60000, s.y + 45000]], { maxZoom: 10, padding: varu(70) });
}
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }
/* ---- Kaart ---- */
function kaardile() {
  if (!m) return; const on = haigla || siin && lahimad(siin)[0][1];
  allikas(m, 'haiglad', FC(S.filter(s => arv(s) >= 10 || viimane(s) < aasta).map(s => { const v = arv(s), kinni = v < 10; return punkt(s.x, s.y, { i: nr(s), n: s.n, v: kinni ? 0 : v, t: kinni ? '' : nf(v), all: kinni ? `until ${viimane(s)}` : s.n, kinni, on: s === on }); })));
  allikas(m, 'tee', FC(siin && on ? [joon([[siin.x, siin.y], [on.x, on.y]])] : [])); koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null;
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], r = (k, p = 0) => ['+', 5 * k + p, ['*', .42 * k, ['sqrt', ['get', 'v']]]], lahtine = ['!', ['get', 'kinni']]; for (const i of ['haiglad', 'tee']) allikas(m, i, FC([]));
  m.addLayer({ id: 'kuma', type: 'circle', source: 'haiglad', filter: lahtine, paint: { 'circle-radius': z(5.5, r(1.3, 6), 9, r(2.4, 12)), 'circle-color': '#ffb347', 'circle-blur': 1, 'circle-opacity': .6 } }, N);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 3, 'line-dasharray': [.1, 2.2] } });
  m.addLayer({ id: 'haiglad', type: 'circle', source: 'haiglad', layout: { 'circle-sort-key': ['-', 0, ['get', 'v']] }, paint: { 'circle-radius': z(5.5, r(.62), 9, r(1.2)), 'circle-color': ['case', ['get', 'kinni'], 'rgba(16,22,58,.55)', '#ffd9a0'], 'circle-stroke-color': ['case', ['get', 'on'], '#fff', ['get', 'kinni'], '#9fb0ea', '#7a3b00'], 'circle-stroke-width': ['case', ['get', 'on'], 4, 2] } });
  m.addLayer({ id: 'haigla-arv', type: 'symbol', source: 'haiglad', filter: ['all', lahtine, ['>', ['get', 'v'], 400]], layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': z(5.5, 10, 7, 13, 9, 17), 'symbol-sort-key': ['-', 0, ['get', 'v']] }, paint: { 'text-color': '#3b1c00' } });
  m.addLayer({ id: 'haigla-nimi', type: 'symbol', source: 'haiglad', layout: { 'text-field': ['step', ['zoom'], ['case', ['any', ['get', 'on'], ['get', 'kinni']], ['get', 'all'], ''], 7, ['get', 'all'], 8.2, ['case', ['get', 'kinni'], ['concat', ['get', 'n'], '\n', ['get', 'all']], ['get', 'n']]], 'text-font': ['Noto Sans Bold'], 'text-size': z(5.5, 11, 7, 13, 9, 15), 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': ['interpolate', ['linear'], ['get', 'v'], 0, .75, 3000, 2.1], 'symbol-sort-key': ['-', 0, ['get', 'v']], 'text-max-width': 8 }, paint: { 'text-color': ['case', ['get', 'kinni'], '#b9c6f2', '#fff'], 'text-halo-color': '#10163a', 'text-halo-width': 1.8 } });
  for (const l of m.getStyle().layers) if (/^label_/.test(l.id)) m.setLayerZoomRange(l.id, Math.max(l.minzoom ?? 0, 7.4), l.maxzoom ?? 24);
  legend(m, [['punkt', '#ffd9a0', 'The bigger the circle, the more births'], ['ring', '#9fb0ea', 'Babies are no longer delivered here']]); osutab(m, 'haiglad');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading births …</p>'; let a; try { a = await andmed('synnitus'); } catch (e) { return viga($('info'), e); }
  [A0, A1] = a.aastad; KOKKU = a.kokku; KODUS = a.kodus; aasta = A1; S = a.read.map(([n, x, y, V]) => ({ n, x, y, V }));
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2000, 2010, A1].map(y => [y, `${y}`]), mangi: 2.4, muutus: v => { if (aasta === v) return; aasta = v; pealkiri(); if (!siin) sisu(); kaardile(); } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { naitaAlgust(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { if (haigla && siin) return naita(siin); kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.h) naitaHaiglat(S[b.dataset.h]); };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (siin) naita(siin); else { m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); kaardile(); } m.on('click', e => { const f = vajutatud(m, e.point, ['haiglad']); if (f) naitaHaiglat(S[f.properties.i]); else siit(e.lngLat.lng, e.lngLat.lat); });
})();
