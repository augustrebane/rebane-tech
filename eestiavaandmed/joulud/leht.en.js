// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lumi jõululaupäeval: lume paksus ilmajaamades iga aasta 24. detsembril (Keskkonnaagentuur). Fail joulud.json tuleb iga nädal (tooriistad/avaandmed/uuenda.py)
let m, J, A0, A1, aasta, riba, siin, koduM, lumiC, varskemaks, kirjuta = () => {};
const LINNAD = [['Tallinn', 542000, 6588700], ['Tartu', 659300, 6474000], ['Pärnu', 529800, 6472000], ['Narva', 737700, 6587500], ['Viljandi', 593600, 6470500], ['Kuressaare', 411200, 6457900], ['Võru', 675900, 6414700], ['Haapsalu', 473500, 6533300]];
const lund = (j, a) => j.V[a - A0] ?? null, valge = (j, a) => lund(j, a) >= 1, moodetud = j => j.V.filter(v => v !== null).length, valgeid = (j, a = A0, b = A1) => { let n = 0; for (let y = a; y <= b; y++) n += valge(j, y); return n; };
const cm = v => `${v}\u00a0cm`, kaugus = (j, k) => Math.hypot(j.x - k.x, j.y - k.y);
/* ---- Lumi kaardil: iga punkti lumi on lähemate ilmajaamade järgi, seega jaamade vahel meie arvutus ---- */
const LW = 1332, LH = 913, VW = 111, VH = 76; let lumiPilt, KAAL;
const merkY = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }, laius = y => (2 * Math.atan(Math.exp((.5 - y) * 2 * Math.PI)) - Math.PI / 2) * 180 / Math.PI;
function kaalud() {
  const [[l0, t0], , [l1, t1]] = RELJEEF, y0 = merkY(t0), y1 = merkY(t1); KAAL = new Float32Array(VW * VH * J.length);
  for (let r = 0; r < VH; r++) for (let c = 0; c < VW; c++) { const [x, y] = LEST.xy(l0 + (l1 - l0) * (c + .5) / VW, laius(y0 + (y1 - y0) * (r + .5) / VH)); J.forEach((j, n) => { KAAL[(r * VW + c) * J.length + n] = 1 / (Math.hypot(j.x - x, j.y - y) / 1000 + 4) ** 2.6; }); }
}
const vaike = document.createElement('canvas'); vaike.width = VW; vaike.height = VH;
/** `a` võib olla kahe aasta vahel: siis läheb üks lumi sujuvalt teiseks. */
function lumele(a) {
  if (!lumiC || !lumiPilt) return; const k = vaike.getContext('2d'), I = k.createImageData(VW, VH), a0 = Math.floor(a), f = a - a0, on = J.map(j => [a0, Math.min(A1, a0 + 1)].map(y => lund(j, y) === null ? -1 : +valge(j, y)));
  for (let p = 0; p < VW * VH; p++) { const S = [0, 0], W = [0, 0]; for (let n = 0; n < J.length; n++) { const w = KAAL[p * J.length + n]; for (const i of [0, 1]) if (on[n][i] >= 0) { W[i] += w; S[i] += w * on[n][i]; } } const s = S[0] / W[0] * (1 - f) + S[1] / W[1] * f, u = Math.min(1, Math.max(0, (s - .3) / .4)); I.data[p * 4 + 3] = 255 * u * u * (3 - 2 * u); }
  k.putImageData(I, 0, 0); const g = lumiC.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'high'; g.drawImage(vaike, 0, 0, LW, LH); g.globalCompositeOperation = 'source-in'; g.drawImage(lumiPilt, 0, 0, LW, LH); varskemaks?.();
}
let sulab = 0, praegu;
function libiseb(kuhu) { cancelAnimationFrame(sulab); if (rahulik.matches || praegu === undefined || Math.abs(kuhu - praegu) !== 1) { praegu = kuhu; return lumele(kuhu); } const a = praegu, t0 = performance.now(), samm = t => { const u = Math.min(1, (t - t0) / 380); praegu = a + (kuhu - a) * u; lumele(praegu); if (u < 1) sulab = requestAnimationFrame(samm); else praegu = kuhu; }; sulab = requestAnimationFrame(samm); }
/* ---- Leht ---- */
const lahim = k => J.map(j => [kaugus(j, k), j]).sort((a, b) => a[0] - b[0]), jaamaAsukoht = j => ({ t: j.n, x: j.x, y: j.y });
/** Kokkuvõte ühe aasta kohta kogu Eestis. */
function aastaLause(a) {
  const L = J.filter(j => lund(j, a) !== null), V = L.filter(j => valge(j, a)), P = [...V].sort((p, q) => lund(q, a) - lund(p, a))[0];
  return V.length ? `On Christmas Eve ${a} there was snow at ${V.length === L.length ? `all ${L.length} weather stations` : `${V.length} of ${L.length} weather stations`}. It was deepest at ${P.n}: ${cm(lund(P, a))}.` : `On Christmas Eve ${a} there was no snow at any weather station.`;
}
const loend = () => { const L = J.map(j => [valgeid(j) / moodetud(j), j]).sort((a, b) => b[0] - a[0]); return `<ul class="maakonnad jaamad">${L.map(([o, j]) => `<li><button type="button" data-j="${J.indexOf(j)}"><span>${esc(j.n)}</span><i style="--p:${o * 100}%"></i><b>${valgeid(j)} / ${moodetud(j)}</b></button></li>`).join('')}</ul>`; };
const linnad = () => `<div class="kiibid">${LINNAD.map(([n], i) => `<button type="button" data-l="${i}">${n}</button>`).join('')}</div>`;
function naitaAlgust() {
  siin = null; koduM?.remove(); koduM = null; $('pealkiri').textContent = 'How often is Christmas white?'; $('alapealkiri').textContent = aastaLause(aasta);
  $('info').innerHTML = `<h2>See your town</h2>${linnad()}<h2>In how many years was Christmas white? <small>White Christmases / years measured, ${A0}–${A1}</small></h2><p class="mut">Tap a weather station to see each year.</p>${loend()}`; document.querySelector('.sisu').scrollTop = 0; jaamad();
}
function naita(k, raami = true) {
  siin = k; const [[d, j]] = lahim(k), n = valgeid(j), M = moodetud(j), pool = A0 + Math.ceil((A1 - A0 + 1) / 2) - 1, viimane = [...Array(A1 - A0 + 1)].map((_, i) => A1 - i).find(a => valge(j, a)), mx = Math.max(...j.V.filter(v => v !== null)), mxA = A0 + j.V.lastIndexOf(mx), tais = M === A1 - A0 + 1;
  $('pealkiri').textContent = `Christmas was white in ${n} of ${M} years`; $('alapealkiri').textContent = d < 1500 ? `Measured at the ${j.n} weather station, ${A0}–${A1}.` : `Measured ${A0}–${A1} at the nearest weather station, ${j.n}, ${vm(d)} away.`;
  $('info').innerHTML = `${tagasiNool('All of Estonia')}<p id="aastalause"></p><div class="aastad" role="group" aria-label="Years">${j.V.map((v, i) => `<button type="button" data-a="${A0 + i}" class="${v === null ? 'pole' : v >= 1 ? 'valge' : ''}" aria-label="${A0 + i}: ${v === null ? 'not measured' : cm(v) + ' of snow'}"><b>${A0 + i}</b><small>${v === null ? '–' : cm(v)}</small></button>`).join('')}</div>
    <p class="mut">White square: at least 1 cm of snow. Green square: no snow.${tais ? '' : ' Dash: snow was not measured that year.'}</p>
    <ul class="faktid">${viimane ? `<li><span>Last white Christmas</span><b>${viimane}</b></li>` : ''}${mx ? `<li><span>Deepest Christmas snow, in ${mxA}</span><b>${cm(mx)}</b></li>` : ''}${tais ? `<li><span>White Christmases ${A0}–${pool}</span><b>${valgeid(j, A0, pool)} of ${pool - A0 + 1} years</b></li><li><span>White Christmases ${pool + 1}–${A1}</span><b>${valgeid(j, pool + 1, A1)} of ${A1 - pool} years</b></li>` : ''}</ul>
    <h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['kodu', 'paike', 'oo', 'virmalised', 'vaade', 'loomad'])}</div>`; document.querySelector('.sisu').scrollTop = 0; aastaks();
  if (m) { koduM?.remove(); koduM = k.jaam ? null : mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); jaamad(); if (raami) mahutaKohad(m, [[k.x, k.y], [j.x, j.y], [k.x - 45000, k.y - 30000], [k.x + 45000, k.y + 30000]], { maxZoom: 8.6 }); }
}
function aastaks() {
  if (!siin) return void ($('alapealkiri').textContent = aastaLause(aasta)); const j = lahim(siin)[0][1], v = lund(j, aasta), e = $('aastalause'); if (!e) return;
  e.textContent = v === null ? `In ${aasta} snow was not measured at this station.` : v >= 1 ? `On Christmas Eve ${aasta} there was ${cm(v)} of snow.` : `On Christmas Eve ${aasta} there was no snow.`; for (const b of $('info').querySelectorAll('[data-a]')) b.setAttribute('aria-pressed', +b.dataset.a === aasta);
}
function vali(k) { const j = J.find(z => z.n === k.t && kaugus(z, k) < 50); ajalukku(kohaAadress(k)); leheKoht(1); naita(j ? { ...k, jaam: true } : k); }
/* ---- Kaart ---- */
function jaamad() { if (!m) return; const oma = siin && lahim(siin)[0][1]; allikas(m, 'jaamad', FC(J.filter(j => lund(j, aasta) !== null).map(j => punkt(j.x, j.y, { i: J.indexOf(j), n: j.n, v: lund(j, aasta) || j === oma ? cm(lund(j, aasta)) : '', on: j === oma, valge: valge(j, aasta) })))); allikas(m, 'side', FC(oma && kaugus(oma, siin) > 1500 ? [joon([[siin.x, siin.y], [oma.x, oma.y]])] : [])); }
/** Mõned aeglased helbed kaardi kohal, kui valitud aastal oli kuskil lund. */
function helbed() {
  if (rahulik.matches) return; const c = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' }), g = c.getContext('2d'), H = Array.from({ length: lai.matches ? 60 : 28 }, (_, i) => [Math.random(), Math.random(), .8 + (i % 5) * .45]); c.className = 'helbed'; $('kaart').append(c); let nahtav = 0, w, h, d;
  const suurus = () => { d = Math.min(2, devicePixelRatio); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; }; suurus(); addEventListener('resize', suurus); let eel = performance.now();
  const samm = t => { requestAnimationFrame(samm); if (document.hidden) return; const dt = Math.min(.05, (t - eel) / 1000), siht = J.some(j => valge(j, aasta)) ? 1 : 0; eel = t; nahtav += (siht - nahtav) * dt * 2; if (nahtav < .01 && !siht) { if (nahtav) { g.clearRect(0, 0, c.width, c.height); nahtav = 0; } return; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.globalAlpha = .85 * nahtav; for (const q of H) { q[1] += dt * (.012 + q[2] * .012); if (q[1] > 1) { q[1] -= 1.03; q[0] = Math.random(); } g.beginPath(); g.arc(q[0] * w + Math.sin(t / 1700 + q[2] * 9) * 12, q[1] * h, q[2], 0, 7); g.fill(); } }; requestAnimationFrame(samm);
}
function joonista() {
  reljeef(m, 'muru.webp', { id: 'muru', kuni: [9, 10.8] }); const S = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a]; kaalud(); lumiC = document.createElement('canvas'); lumiC.width = LW; lumiC.height = LH;
  m.addSource('lumi', { type: 'canvas', canvas: lumiC, coordinates: RELJEEF, animate: false }); m.addLayer({ id: 'lumi', type: 'raster', source: 'lumi', maxzoom: 10.9, paint: { 'raster-opacity': z(9, 1, 10.8, 0), 'raster-fade-duration': 0 } }, S);
  varskemaks = () => { const s = m.getSource('lumi'); s.play(); m.once('render', () => s.pause()); m.triggerRepaint(); }; const p = new Image(); p.onload = () => { lumiPilt = p; praegu = undefined; libiseb(aasta); }; p.src = 'lumi.webp';
  allikas(m, 'side', FC([])); m.addLayer({ id: 'side', type: 'line', source: 'side', paint: { 'line-color': '#1b2350', 'line-width': 2, 'line-dasharray': [1.5, 1.5] } }); jaamad();
  m.addLayer({ id: 'jaamad', type: 'circle', source: 'jaamad', paint: { 'circle-radius': ['case', ['get', 'on'], 9, 6.5], 'circle-color': ['case', ['get', 'valge'], '#fff', '#5d7440'], 'circle-stroke-color': ['case', ['get', 'on'], '#d6540f', '#1b2350'], 'circle-stroke-width': ['case', ['get', 'on'], 4, 2] } });
  m.addLayer({ id: 'jaamad-nimi', type: 'symbol', source: 'jaamad', layout: { 'text-field': ['step', ['zoom'], ['get', 'v'], 6.7, ['concat', ['get', 'n'], '\n', ['get', 'v']]], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 12, 9, 15), 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': .8, 'text-padding': 1, 'symbol-sort-key': ['case', ['get', 'on'], 0, 1] }, paint: { 'text-color': '#1b2350', 'text-halo-color': 'rgba(255,255,255,.95)', 'text-halo-width': 1.8 } });
  legend(m, [['punkt lumine', '#fff', 'Weather station, at least 1 cm of snow'], ['punkt', '#5d7440', 'Weather station, no snow']]); osutab(m, 'jaamad'); helbed();
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading snow data …</p>'; let a; try { a = await andmed('joulud'); } catch (e) { return viga($('info'), e); }
  [A0, A1] = a.aastad; J = a.read.map(([n, x, y, V]) => ({ n, x, y, V })); aasta = A1; const kumnendid = [A0, 2000, 2010, 2020, A1].filter((y, i, L) => !i || i === L.length - 1 || A1 - y > 7);
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: kumnendid.map(y => [y, `${y}`]), mangi: 1.4, muutus: v => { aasta = v; aastaks(); jaamad(); libiseb(v); } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, naitaAlgust);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { l, j, a } = b.dataset; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); naitaAlgust(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); } else if (a) riba.sea(+a); else if (l || j) { const k = l ? { t: LINNAD[l][0], x: LINNAD[l][1], y: LINNAD[l][2] } : jaamaAsukoht(J[j]); kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(J.some(z => z.n === link.t && kaugus(z, link) < 50) ? { ...link, jaam: true } : link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); m.on('click', e => { const f = vajutatud(m, e.point, ['jaamad']); if (f) { const k = jaamaAsukoht(J[f.properties.i]); kirjuta(k.t); vali(k); } else siit(e.lngLat.lng, e.lngLat.lat); });
  if (siin) naita(siin); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
