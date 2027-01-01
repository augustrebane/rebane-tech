// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuidas Eesti ööpäeva jooksul liigub: iga täpp on üks väljumine tööpäeva sõiduplaanis (yhis/soiduplaan.js). Täpid joonistame ise kaardi peale, muidu ei jõuaks telefon järele
const VARV = ['#ffd68f', '#ff8a45', '#ffffff'], RYHM = { b: 0, t: 0, k: 0, r: 1, l: 2 }, SABA = 4, KOLMIK = [['buses, trams', 'bus, tram'], ['trains', 'train'], ['ferries', 'ferry']];
let m, S, B, KOHAD, ARV, VIIS, t = 420, riba, siin, valitud = null, koduM, louend, g, kaader = 0, NAHA = [], kirjuta = () => {}, tipp, vaikne;
/* ---- Andmed ---- */
function valmista() {
  B = []; for (const l of S.L) { l.r = RYHM[l.liik] ?? 0; const kestus = l.m.at(-1); for (const v of l.v) B.push({ l, a: v, b: v + kestus }); }
  KOHAD = S.P.map(([x, y]) => { const [lo, la] = LEST.ll(x, y), s = Math.sin(la * Math.PI / 180); return [lo / 360 + .5, .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)]; });
  VIIS = Array.from({ length: 288 }, () => []); ARV = [0, 1, 2].map(() => new Uint16Array(1440)); // sõidud viie minuti kaupa; mitu on teel igal minutil
  for (const b of B) { for (let k = Math.floor(b.a / 5); k <= Math.floor(b.b / 5); k++) { const L = VIIS[k % 288]; if (L.at(-1) !== b) L.push(b); } for (let i = b.a; i < b.b; i++) ARV[b.l.r][i % 1440]++; }
  const K = i => ARV[0][i] + ARV[1][i] + ARV[2][i]; tipp = 0; vaikne = 0; for (let i = 0; i < 1440; i += 5) { if (K(i) > K(tipp)) tipp = i; if (K(i) < K(vaikne)) vaikne = i; }
}
const teel = i => ARV.reduce((s, a) => s + a[i % 1440], 0), hulk = n => `${nf(n)} ${n === 1 ? 'vehicle' : 'vehicles'}`;
/** Sõiduki koht hetkel `s`: peatuste vahel ühtlaselt edasi. Annab maailma ruudustiku punkti ja peatuse järjekorranumbri. */
function asend(b, s) { const M = b.l.m, x = Math.min(b.b - b.a, Math.max(0, s - b.a)); let i = 1; while (i < M.length - 1 && M[i] < x) i++; const f = (x - M[i - 1]) / (M[i] - M[i - 1] || 1), p = KOHAD[b.l.p[i - 1]], q = KOHAD[b.l.p[i]], u = Math.min(1, Math.max(0, f)); return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, i]; }
const nihe = b => b.a <= t && t < b.b ? t : b.a <= t + 1440 && t + 1440 < b.b ? t + 1440 : null;
/* ---- Joonis ---- */
const suurus = () => { const d = Math.min(2, devicePixelRatio), w = louend.clientWidth, h = louend.clientHeight; louend.width = w * d; louend.height = h * d; joonista(); }, varsti = () => { kaader ||= requestAnimationFrame(() => { kaader = 0; joonista(); }); };
function joonista() {
  if (!g) return; const d = Math.min(2, devicePixelRatio), w = louend.clientWidth, h = louend.clientHeight, z = m.getZoom(), k0 = m.project([20, 60]), k1 = m.project([30, 60]), k2 = m.project([20, 55]), my = la => { const s = Math.sin(la * Math.PI / 180); return .5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); }, x0 = 20 / 360 + .5, y0 = my(60), dx = 10 / 360, dy = my(55) - y0, ax = (k1.x - k0.x) / dx, ay = (k1.y - k0.y) / dx, bx = (k2.x - k0.x) / dy, by = (k2.y - k0.y) / dy, X = q => k0.x + (q[0] - x0) * ax + (q[1] - y0) * bx, Y = q => k0.y + (q[0] - x0) * ay + (q[1] - y0) * by;
  const R = [[], [], []]; NAHA = []; for (const b of VIIS[Math.floor(t / 5) % 288]) { const s = nihe(b); if (s === null) continue; const q = asend(b, s), x = X(q), y = Y(q); if (x < -60 || y < -60 || x > w + 60 || y > h + 60) continue; const e = asend(b, s - SABA), r = [x, y, X(e), Y(e), b]; R[b.l.r].push(r); NAHA.push(r); }
  const suur = Math.min(2.6, Math.max(.8, .8 + (z - 6) * .28)); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = 'round';
  for (const k of [0, 1, 2]) { const j = k ? 1.7 : 1, L = R[k]; if (!L.length) continue; g.strokeStyle = g.fillStyle = VARV[k]; g.globalAlpha = .34; g.lineWidth = 2 * j * suur; g.beginPath(); for (const q of L) { g.moveTo(q[2], q[3]); g.lineTo(q[0], q[1]); } g.stroke(); g.globalAlpha = .17; g.beginPath(); for (const q of L) { g.moveTo(q[0] + 5.4 * j * suur, q[1]); g.arc(q[0], q[1], 5.4 * j * suur, 0, 7); } g.fill(); g.globalAlpha = 1; g.beginPath(); for (const q of L) { g.moveTo(q[0] + 2 * j * suur, q[1]); g.arc(q[0], q[1], 2 * j * suur, 0, 7); } g.fill(); }
  const v = valitud && NAHA.find(q => q[4] === valitud); if (v) { g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(v[0], v[1], 11, 0, 7); g.stroke(); }
}
/* ---- Leht ---- */
/** Kolm arvu: mitu bussi, rongi ja laeva on praegusel hetkel teel. Need on ühtlasi värvide seletus. */
const kolmik = () => `<div class="kolm vormid">${KOLMIK.map(([mitu, uks], i) => { const n = ARV[i][Math.floor(t) % 1440]; return `<div><b data-n="${i}">${nf(n)}</b><span><i style="background:${VARV[i]}"></i><em data-s="${i}">${n === 1 ? uks : mitu}</em></span></div>`; }).join('')}</div>`;
const ajanupud = () => { const p = new Intl.DateTimeFormat('et', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()), v = q => +p.find(r => r.type === q).value, nyyd = v('hour') * 60 + v('minute'); return `<h2>Choose a time</h2><div class="kiibid" data-read><button type="button" data-t="${nyyd}">Now ${kell(nyyd)}</button><button type="button" data-t="${tipp}">Busiest ${kell(tipp)}</button><button type="button" data-t="${vaikne}">Quietest ${kell(vaikne)}</button></div>`; };
function paevast() { const P = B.reduce((a, b) => b.b - b.a > a.b - a.a ? b : a), k = P.b - P.a; return `<h2>A working day in numbers</h2><ul class="faktid"><li><span>Departures in total</span><b>${nf(B.length)}</b></li><li><span>Most on the move, at ${kell(tipp)}</span><b>${hulk(teel(tipp))}</b></li><li><span>Fewest on the move, at ${kell(vaikne)}</span><b>${hulk(teel(vaikne))}</b></li><li><span>Longest trip: ${LIIK[P.l.liik].toLowerCase()} ${esc(P.l.nr)}, ${esc(S.P[P.l.p[0]][2])} → ${esc(S.P[P.l.p.at(-1)][2])}</span><b>${Math.floor(k / 60)} h ${k % 60} min</b></li></ul>`; }
/** Järgmised väljumised kuni 1 km kauguselt, kellaajast `t` edasi. */
function valjumised(k) {
  const D = new Map(); S.P.forEach(([x, y], i) => { const d = Math.hypot(x - k.x, y - k.y); if (d <= 1000) D.set(i, d); }); if (!D.size) return '<p>There is no stop within 1 km.</p>';
  const L = new Map(), nyyd = Math.floor(t); for (const b of B) { let i = -1; for (let j = 0; j < b.l.p.length - 1; j++) { const d = D.get(b.l.p[j]); if (d !== undefined && (i < 0 || d < D.get(b.l.p[i]))) i = j; } if (i < 0) continue; const aeg = (b.a + b.l.m[i]) % 1440, ootab = aeg - nyyd, v = b.l.nr + '|' + b.l.siht; if (ootab >= 0 && (!L.has(v) || ootab < L.get(v)[0])) L.set(v, [ootab, aeg, b, b.l.p[i]]); }
  const R = [...L.values()].sort((a, b) => a[0] - b[0]).slice(0, 8); return R.length ? `<ul class="kohad">${R.map(([o, aeg, b, p]) => `<li><button type="button" data-b="${B.indexOf(b)}"><b>${LIIK[b.l.liik]} ${esc(b.l.nr)} → ${esc(b.l.siht)}</b><small>${esc(S.P[p][2])}, ${vm(D.get(p))}</small><u>${kell(aeg)}</u></button></li>`).join('')}</ul>` : '<p>Nothing leaves from here after this time.</p>';
}
function pealkiri() {
  if (valitud) { const s = nihe(valitud), b = valitud; if (s === null) return; const [, , i] = asend(b, s); $('alapealkiri').textContent = `${kell(t)}. The next stop is ${S.P[b.l.p[i]][2]} at ${kell(b.a + b.l.m[i])}.`; for (const [n, li] of [...$('info').querySelectorAll('.teekond li')].entries()) { if (n === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }; return; }
  const n = Math.floor(t) % 1440; $('pealkiri').textContent = `${hulk(teel(n))} on the move at ${kell(t)}`; for (const e of $('info').querySelectorAll('[data-n]')) { const v = ARV[e.dataset.n][n]; e.textContent = nf(v); $('info').querySelector(`[data-s="${e.dataset.n}"]`).textContent = KOLMIK[e.dataset.n][v === 1 ? 1 : 0]; }
}
function paneel() {
  valitud = null; $('alapealkiri').textContent = 'Each dot on the map is one bus, tram, train or ferry from the timetable for one working day.';
  $('info').innerHTML = `${siin ? tagasiNool('All of Estonia') : ''}${kolmik()}${ajanupud()}${siin ? `<h2 id="valjub">Next departures nearby</h2><div id="valjumised"></div><h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['bussiga', 'kodu', 'koolitee', 'tulevik', 'majad', 'paike'])}</div>` : `<p class="mut">Tap a dot to see where it is going. Type an address to see the nearest departures.</p>${paevast()}`}`; pealkiri(); lahedalt(true); teele();
}
let viimati = 0; function lahedalt(kohe) { if (!siin || valitud || !$('valjumised')) return; const nyyd = performance.now(); if (!kohe && nyyd - viimati < 600) return; viimati = nyyd; $('valjub').textContent = `Nearest departures after ${kell(t)}`; $('valjumised').innerHTML = valjumised(siin); }
/** Valitud sõit: kõik peatused kellaaegadega. */
function soit(b, raami) {
  riba.peata(); valitud = b; leheKoht(1); const p = b.l.p; if (nihe(b) === null) riba.sea(Math.min(1439, (b.a % 1440) + .01)); $('pealkiri').textContent = `${LIIK[b.l.liik]} ${b.l.nr} → ${b.l.siht}`;
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All vehicles')}<ol class="teekond" style="--c:#8a5a10;--o:#ffd68f">${p.map((q, i) => `<li><b>${esc(S.P[q][2])}</b><u>${kell(b.a + b.l.m[i])}</u></li>`).join('')}</ol><p class="mut">Times are from the timetable for one working day (${kp(S.paev)}). The position on the map is calculated, the real ${LIIK[b.l.liik].toLowerCase()} may be elsewhere.</p>`; document.querySelector('.sisu').scrollTop = 0; pealkiri(); teele(); if (raami && m) mahutaKohad(m, p.map(q => [S.P[q][0], S.P[q][1]]), { maxZoom: 13 }); varsti();
}
function teele() { if (m) allikas(m, 'tee', FC(valitud ? [joon(valitud.l.p.map(q => [S.P[q][0], S.P[q][1]]))] : [])); }
function vali(k) { siin = k; ajalukku(kohaAadress(k)); leheKoht(1); riba.peata(); paneel(); document.querySelector('.sisu').scrollTop = 0; if (m) { koduM?.remove(); koduM = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); lenda(m, k.x, k.y, 12.5); } }
/** Mitu sõidukit on teel igal kellaajal: väike kuju liuguri kohal, möödunud osa on oranž. */
function kuju() {
  const mx = teel(tipp), d = 'M0 40' + Array.from({ length: 145 }, (_, i) => `L${i / 144 * 300} ${(40 - teel(Math.min(1439, i * 10)) / mx * 36).toFixed(1)}`).join('') + 'V40Z'; const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', '0 0 300 40'); e.setAttribute('preserveAspectRatio', 'none'); e.setAttribute('aria-hidden', 'true'); e.setAttribute('class', 'kuju'); e.innerHTML = `<defs><clipPath id="moodas"><rect width="0" height="40"/></clipPath></defs><path d="${d}"/><path class="on" d="${d}" clip-path="url(#moodas)"/>`; $('ajad').querySelector('.rada').prepend(e); return e.querySelector('rect');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading the timetable …</p>'; try { S = await laePlaan(); valmista(); } catch (e) { return viga($('info'), e); } $('seis').textContent = kp(S.paev); let moodas;
  riba = ajariba({ min: 0, max: 1439, samm: .2, v: t, nimi: 'Time', tekst: v => kell(v), margid: [[0, '0:00'], [360, '6:00'], [720, '12:00'], [1080, '18:00'], [1439, '24:00']].filter(r => innerWidth > 359 || r[0] % 720 !== 360), mangi: 9, muutus: v => { t = v; moodas?.setAttribute('width', v / 1439 * 300); pealkiri(); lahedalt(); varsti(); } }); moodas = kuju(); moodas.setAttribute('width', t / 1439 * 300);
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { siin = null; koduM?.remove(); koduM = null; paneel(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { b: n } = b.dataset; if (b.classList.contains('tagasi')) { if (valitud) { paneel(); varsti(); if (siin) lenda(m, siin.x, siin.y, 12.5); } else { kirjuta(''); ajalukku(location.pathname); algusesse(); } } else if (b.dataset.t) riba.sea(+b.dataset.t); else if (n) { riba.sea(Math.min(1439, B[n].a % 1440 + .01)); t = Math.min(1439, B[n].a % 1440 + .01); soit(B[n], true); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; } paneel(); if (!link) meenuta(k => { kirjuta(k.t); vali(k); });
  m = await kaartP; siitOk(); reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); allikas(m, 'tee', FC([])); m.addLayer({ id: 'tee', type: 'line', source: 'tee', layout: { 'line-join': 'round' }, paint: { 'line-color': '#ffd68f', 'line-width': 3, 'line-opacity': .6 } }, nimedeAlla(m)); teele();
  louend = Object.assign(document.createElement('canvas'), { className: 'helbed', ariaHidden: 'true' }); $('kaart').append(louend); g = louend.getContext('2d'); addEventListener('resize', suurus); m.on('resize', suurus); suurus(); m.on('move', varsti);
  legend(m, [['punkt', VARV[0], 'Bus or tram'], ['punkt', VARV[1], 'Train'], ['punkt', VARV[2], 'Ferry']]);
  if (siin) { koduM = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }); lenda(m, siin.x, siin.y, 12.5); } else { m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); if (!rahulik.matches && !document.hidden) riba.mangi(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) riba.peata(); });
  const lahim = p => { const r = sormega.matches ? 22 : 12; let b = null, dd = r * r; for (const q of NAHA) { const d = (q[0] - p.x) ** 2 + (q[1] - p.y) ** 2; if (d < dd) { dd = d; b = q[4]; } } return b; };
  m.on('click', e => { const b = lahim(e.point); if (b) soit(b); else siit(e.lngLat.lng, e.lngLat.lat); }); if (!sormega.matches) m.on('mousemove', e => { m.getCanvas().style.cursor = lahim(e.point) ? 'pointer' : ''; });
})();
