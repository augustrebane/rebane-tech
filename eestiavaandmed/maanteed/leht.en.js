// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sõidukeid tunnis maanteede loendurites: sambad joonistame ise kaardi peale. Fail maanteed.json (tooriistad/avaandmed/liiklus.py)
let m, S, K, aasta, paev = 0, h = 16, jaam = null, siin = null, koduM, riba, louend, g, kaader = 0, algsuum = 6, kirjuta = () => {};
const PAEVAD = [['0', 'Weekday', 'On weekdays'], ['1', 'Saturday', 'On Saturdays'], ['2', 'Sunday', 'On Sundays']], VARV = ['#5a6be0', '#a06fe0', '#ff9a5c', '#ffe2a8'], KORGUS = [], LINNANI = 8;
const LINNAD = [['Tallinn', 24.75, 59.43], ['Tartu', 26.72, 58.375], ['Pärnu', 24.5, 58.385], ['Narva', 28.18, 59.375], ['Kuressaare', 22.49, 58.25], ['Viljandi', 25.59, 58.36], ['Rakvere', 26.36, 59.345], ['Võru', 27.02, 57.84], ['Haapsalu', 23.54, 58.94]];
const kell = t => `${t}:00–\u2060${t + 1}:00`, soidukit = n => n === 1 ? '1 vehicle' : `${nf(n)} vehicles`, TEE = t => t.replace('Tallinna ringtee', 'Tallinn ring road').replace('Viljandi tee', 'Viljandi road'), T = s => s.t[paev], TUNNID = Array.from({ length: 24 }, (_, t) => kell(t)), ules = () => { document.querySelector('.sisu').scrollTop = 0; }, kaugus = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function naita() {
  const [, , mil] = PAEVAD[paev], V = K[paev], vaikne = V.indexOf(Math.min(...V)), tipp = V.indexOf(Math.max(...V)), korda = V[h] / V[vaikne], L = []; for (const s of S.slice().sort((a, b) => T(b)[h] - T(a)[h])) if (L.length < 5 && !L.some(q => kaugus(q, s) < 11000)) L.push(s);
  if (jaam) { $('pealkiri').textContent = `${jaam.n}: ${soidukit(T(jaam)[h])} an hour`; $('alapealkiri').textContent = `${mil}, ${kell(h)}, both directions together. Road no. ${jaam.nr}, ${TEE(jaam.tee)}.`; }
  else { $('pealkiri').textContent = h === vaikne ? `The quietest hour is ${kell(h)}` : korda < 2 ? `The roads are quiet at ${kell(h)}` : `${korda < 3 ? komaga(korda) : Math.round(korda)} times as many cars at ${kell(h)} as in the quietest hour`; $('alapealkiri').textContent = korda < 2 ? `${mil}. The busiest hour is ${kell(tipp)}.` : `${mil}. The quietest hour is ${kell(vaikne)}, the busiest ${kell(tipp)}.`; }
  sisuks(`${jaam ? tagasiNool('All of Estonia') : ''}${valik('p', PAEVAD, paev, 'Day')}<h2>Traffic by hour <small>${jaam ? 'Vehicles per hour' : 'Vehicles per hour, all counters together'}</small></h2><div id="tunnid"></div>${jaam ? `${faktid([['Whole day in total', soidukit(T(jaam).reduce((a, b) => a + b))], ...(siin ? [['Distance from your chosen place', vm(kaugus(siin, jaam))]] : [])])}` : `<h2>Busiest places <small>Vehicles per hour, ${kell(h)}</small></h2>${tulbaread(L.map(s => [T(s)[h], esc(s.n), nf(T(s)[h]), S.indexOf(s)]), 's')}<p class="mut">Each name is a road counter. Where counters are close together, only the busiest is listed. Tap a name or a column.</p>`}${siin ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['oopaev', 'bussiga', 'kodu', 'koolitee'])}</div>` : ''}`);
  aastagraaf($('tunnid'), { V: jaam ? T(jaam) : V, sildid: TUNNID, esile: h, nimi: 'Vehicles each hour', loe: soidukit, vali: t => riba.sea(t) }); varsti();
}
/* ---- Joonis ---- */
const varsti = () => { kaader ||= requestAnimationFrame(() => { kaader = 0; joonista(); }); }, suurus = () => { const d = Math.min(2, devicePixelRatio); louend.width = louend.clientWidth * d; louend.height = louend.clientHeight * d; joonista(); };
/** Sammas algab loenduri kohast; kõrgus on sõidukite arv, värv näitab, kui lähedal on see koht oma kõige kiiremale tunnile. */
function joonista() {
  if (!g) return; const d = Math.min(2, devicePixelRatio), w = louend.clientWidth, mob = !lai.matches, suum = Math.min(1.9, 2 ** ((m.getZoom() - algsuum) * .45)), k = (mob ? .024 : .05) * suum, lj = (mob ? 2.6 : 5) * Math.sqrt(suum); let liigub = false; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, louend.clientHeight); g.lineCap = 'round';
  for (const s of S) {
    const siht = T(s)[h], v = lahene(KORGUS, s.i, siht, .16), p = m.project(s.ll), x = p.x, y = p.y; liigub ||= Math.abs(v - siht) > .6; s.p = [x, y, v * k]; if (x < -40 || x > w + 40) continue;
    const u = v / s.mx, vv = aste(VARV, u), r = (mob ? 7 : 13) * Math.sqrt(suum) + Math.sqrt(v) * (mob ? .12 : .26), on = s === jaam, G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, vv); G.addColorStop(1, vv + '00'); g.globalAlpha = .55; g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    const V = g.createLinearGradient(0, y, 0, y - v * k - 1); V.addColorStop(0, vv); V.addColorStop(1, '#ffffff'); g.globalAlpha = jaam && !on ? .55 : .94; g.strokeStyle = on ? '#ff9a5c' : V; g.lineWidth = on ? lj * 1.6 : lj; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - Math.max(.5, v * k)); g.stroke(); g.globalAlpha = 1;
  }
  const kiri = (t, x, y, k, v = '#fff', p = 800) => { g.font = `${p} ${k}px Bricolage, system-ui, sans-serif`; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = '#0b0f2d'; g.strokeText(t, x, y); g.fillStyle = v; g.fillText(t, x, y); };
  if (m.getZoom() < LINNANI) for (const [n, lo, la] of mob ? LINNAD.slice(0, 5) : LINNAD) { const p = m.project([lo, la]), k = mob ? 12 : 15; g.font = `600 ${k}px Bricolage, system-ui, sans-serif`; kiri(n, p.x - g.measureText(n).width / 2, p.y + k * 1.7, k, '#dfe6fb', 600); } // linnade nimed sammaste peal, kaardi enda nimed tulevad suurendades
  if (jaam) { const [x, y, kk] = jaam.p, t = `${jaam.n}: ${nf(T(jaam)[h])}`, k = mob ? 15 : 18; g.font = `800 ${k}px Bricolage, system-ui, sans-serif`; const l = g.measureText(t).width, a = mob ? 10 : leht.getBoundingClientRect().right + 12; kiri(t, Math.min(w - l - (mob ? 62 : 70), Math.max(a, x - l / 2)), y - kk - 12, k); }
  else kiri(`${h}:00`, mob ? 18 : leht.getBoundingClientRect().right + 36, mob ? document.querySelector('.otsi').getBoundingClientRect().bottom + 34 : 70, mob ? 24 : 44);
  if (liigub) varsti();
}
/** Loendur, mille sambale või jalale vajutati. */
const vajutati = p => { const r = sormega.matches ? 20 : 11; let b = null, dd = r; for (const s of S) { if (!s.p) continue; const [x, y, kk] = s.p, d = Math.hypot(p.x - x, p.y - Math.min(y, Math.max(y - kk, p.y))); if (d < dd) { dd = d; b = s; } } return b; };
function valiJaam(s, raami) { jaam = s; leheKoht(1); naita(); ules(); if (raami && m) { if (siin) mahutaKohad(m, [[siin.x, siin.y], [s.x, s.y]], { maxZoom: 10.5, padding: varu(90) }); else lenda(m, s.x, s.y, Math.max(8, m.getZoom())); } }
function vali(k) { siin = k; ajalukku(kohaAadress(k)); koduM?.remove(); koduM = m ? mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }) : null; valiJaam(S.reduce((a, b) => kaugus(b, k) < kaugus(a, k) ? b : a), true); }
const eesti = kestus => m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: { ...varu(10), top: 150 }, duration: kestus });
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('maanteed'); } catch (e) { return viga($('info'), e); }
  S = a.read.map(([n, nr, tee, lon, lat, ...t]) => { const [x, y] = LEST.xy(lon, lat); return { n, nr, tee, x, y, ll: [lon, lat], t, mx: Math.max(...t[0], ...t[1], ...t[2], 1) }; }).sort((p, q) => p.y < q.y ? 1 : -1); S.forEach((s, i) => { s.i = i; }); K = [0, 1, 2].map(p => TUNNID.map((_, t) => S.reduce((s, q) => s + q.t[p][t], 0)));
  aasta = a.aasta; $('aeg').textContent = `${kp(`${aasta}-01-01`)}–${kp(a.kuni)}`;
  riba = ajariba({ min: 0, max: 23, v: h, nimi: 'Time', tekst: kell, margid: [[0, '0:00'], [6, '6:00'], [12, '12:00'], [18, '18:00'], [23, '23:00']].filter(r => innerWidth > 359 || r[0] % 12 !== 6), mangi: 2, muutus: v => { h = v; naita(); } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { siin = jaam = null; koduM?.remove(); koduM = null; naita(); ules(); eesti(rahulik.matches ? 0 : 700); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.p) { paev = +b.dataset.p; naita(); } else if (b.dataset.s) valiJaam(S[b.dataset.s], true); };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; jaam = S.reduce((p, q) => kaugus(q, link) < kaugus(p, link) ? q : p); } naita(); if (!link) meenuta(k => { kirjuta(k.t); vali(k); });
  m = await kaartP; siitOk(); reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); for (const l of m.getStyle().layers) if (/^label_/.test(l.id)) m.setLayerZoomRange(l.id, Math.max(l.minzoom ?? 0, LINNANI), l.maxzoom ?? 24); eesti(0); algsuum = m.getZoom();
  louend = Object.assign(document.createElement('canvas'), { className: 'helbed', ariaHidden: 'true' }); $('kaart').append(louend); g = louend.getContext('2d'); m.on('resize', suurus); suurus(); m.on('move', varsti); document.fonts.load('800 20px Bricolage').then(varsti, () => {});
  legend(m, [['punkt', VARV[3], 'Heaviest traffic for this place'], ['punkt', VARV[2], 'Medium traffic'], ['punkt', VARV[0], 'Few cars']]); if (siin) { koduM = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }); valiJaam(jaam, true); }
  m.on('click', e => { const s = vajutati(e.point); if (s) { if (siin) { siin = null; koduM?.remove(); koduM = null; kirjuta(''); ajalukku(location.pathname); } valiJaam(s); } else siit(e.lngLat.lng, e.lngLat.lat); }); if (!sormega.matches) m.on('mousemove', e => { m.getCanvas().style.cursor = vajutati(e.point) ? 'pointer' : ''; });
})();
