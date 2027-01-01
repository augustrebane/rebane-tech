// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui kaugele jõuab ühistranspordiga valitud ajaga: otsing üle terve sõiduplaani käib külastaja seadmes (yhis/soiduplaan.js)
const VARV = [[15, '#fff0dc'], [30, '#ffc48a'], [60, '#ff8f4a'], [90, '#c65a34'], [120, '#8a4663']], KUNI = 120, KOND = 1.25 / 80, UMBER = 2, AJAD = [480, 720, 1020, 1260];
/** Linna peatus, kust käib kõige rohkem busse või ronge. */
const LINNAD = [['Tallinn', 543890, 6587911], ['Tartu', 659801, 6474085], ['Pärnu', 529530, 6471869], ['Narva', 738508, 6588726], ['Viljandi', 593572, 6470986], ['Rakvere', 634503, 6581118], ['Võru', 678279, 6416097], ['Kuressaare', 411543, 6458103], ['Haapsalu', 473117, 6533362], ['Paide', 589648, 6528409], ['Jõhvi', 694266, 6584930], ['Valga', 622091, 6405520], ['Rapla', 545688, 6541460], ['Põlva', 679613, 6438618], ['Jõgeva', 638869, 6514576], ['Kärdla', 427990, 6540968], ['Elva', 642259, 6456291], ['Otepää', 647369, 6438086], ['Keila', 523733, 6574298], ['Tapa', 611791, 6571331], ['Türi', 582298, 6519235], ['Põltsamaa', 614987, 6503282], ['Sillamäe', 714301, 6589717], ['Kiviõli', 668613, 6583155], ['Paldiski', 503466, 6578450], ['Mustvee', 669918, 6526877], ['Räpina', 703844, 6445139], ['Tõrva', 613647, 6430585], ['Antsla', 650506, 6412474], ['Kunda', 642846, 6598562], ['Loksa', 597452, 6605968], ['Lihula', 490445, 6505459], ['Kilingi-Nõmme', 556021, 6445718], ['Karksi-Nuia', 591280, 6441476], ['Abja-Paluoja', 579966, 6443641], ['Võhma', 590449, 6500041], ['Suure-Jaani', 585344, 6489472], ['Kehra', 575826, 6578100], ['Tamsalu', 620725, 6559902], ['Kallaste', 683392, 6506890]];
let m, S, U, VORK, lubatud = 60, algus = 480, siin, tulemus, valitudP = -1, koduM, sihtM, riba, vordlus = {}, kirjuta = () => {};
/* ---- Sõiduplaan ajas järjest ---- */
/** Iga peatusevahe on üks samm [sõit, kust, kuhu, välja, kohal]; sammud on väljumise järjekorras. */
function valmista() {
  let n = 0; for (const l of S.L) n += l.v.length * (l.p.length - 1); const T = new Uint16Array(n), SOIT = [], arv = new Uint32Array(1801), R = [];
  for (const [li, l] of S.L.entries()) for (const v of l.v) { SOIT.push([li, v]); for (let i = 0; i < l.p.length - 1; i++) if (v + l.m[i] < 1800) arv[v + l.m[i] + 1]++; }
  for (let i = 1; i <= 1800; i++) arv[i] += arv[i - 1]; const sees = arv[1800], jrk = new Uint32Array(sees), osa = new Uint8Array(sees), koht = arv.slice();
  SOIT.forEach(([li, v], s) => { const l = S.L[li]; for (let i = 0; i < l.p.length - 1; i++) { const t = v + l.m[i]; if (t < 1800) { const k = koht[t]++; jrk[k] = s; osa[k] = i; } } });
  U = { SOIT, algab: arv, jrk, osa }; VORK = new Map(); S.P.forEach(([x, y], i) => { const v = `${Math.floor(x / 500)},${Math.floor(y / 500)}`; (VORK.get(v) ?? VORK.set(v, []).get(v)).push(i); });
}
const lahedal = (x, y, r) => { const L = [], a = Math.floor(x / 500), b = Math.floor(y / 500), k = Math.ceil(r / 500); for (let i = -k; i <= k; i++) for (let j = -k; j <= k; j++) for (const p of VORK.get(`${a + i},${b + j}`) || []) { const d = Math.hypot(S.P[p][0] - x, S.P[p][1] - y); if (d <= r) L.push([p, d]); } return L; };
const naabrid = [], jala = p => naabrid[p] ??= lahedal(S.P[p][0], S.P[p][1], 400).filter(r => r[0] !== p);
/** Varaseim kohalejõudmine igasse peatusse. `E[p]`: kust tuldi, [liik, peatus, sõit, mitmes peatus peale, mitmes maha]. */
function otsiTeed(k, t0) {
  const N = S.P.length, A = new Float32Array(N).fill(1e9), E = [], peal = new Map(), lopp = t0 + KUNI;
  for (const [p, d] of lahedal(k.x, k.y, 1000)) { A[p] = t0 + d * KOND; E[p] = ['algus', -1, d]; }
  for (let c = U.algab[t0], C = U.algab[Math.min(1800, lopp + 1)]; c < C; c++) {
    const s = U.jrk[c], i = U.osa[c], [li, v] = U.SOIT[s], l = S.L[li], a = l.p[i], b = l.p[i + 1], valja = v + l.m[i], kohal = v + l.m[i + 1]; let q = peal.get(s);
    if (q === undefined) { if (A[a] + (E[a]?.[0] === 'soit' ? UMBER : 0) > valja) continue; peal.set(s, q = i); }
    if (kohal > lopp || kohal >= A[b]) continue; A[b] = kohal; E[b] = ['soit', l.p[q], s, q, i + 1];
    for (const [z, d] of jala(b)) { const t = kohal + d * KOND; if (t < A[z] && t <= lopp) { A[z] = t; E[z] = ['jala', b, d]; } }
  }
  const T = []; for (let p = 0; p < N; p++) if (A[p] <= lopp) T.push({ p, min: Math.max(1, Math.ceil(A[p] - t0)), km: Math.hypot(S.P[p][0] - k.x, S.P[p][1] - k.y) / 1000 }); return { A, E, T, t0, k };
}
/** Teekond algusest peatusse: osad järjekorras. */
function osad(R, p) { const L = []; for (let i = 0; p >= 0 && i < 40; i++) { const [liik, kust, a, b, c] = R.E[p]; if (liik === 'soit') { const [li, v] = U.SOIT[a], l = S.L[li]; L.unshift({ liik, l, kust, kuhu: p, valja: v + l.m[b], kohal: v + l.m[c], P: l.p.slice(b, c + 1) }); } else L.unshift({ liik: 'jala', d: a, kust, kuhu: p }); p = kust; } return L; }
const kaugeim = (R, max) => R.T.reduce((b, r) => r.min <= max && r.km > (b?.km || 0) && R.E[r.p][0] !== 'algus' ? r : b, null);
const linnaAeg = (R, l) => { let b = null; for (const [p] of lahedal(l[1], l[2], 700)) if (R.A[p] < 1e9 && (!b || R.A[p] < R.A[b])) b = p; return b === null ? null : [Math.max(1, Math.ceil(R.A[b] - R.t0)), b]; };
/* ---- Leht ---- */
const kmt = x => vm(x * 1000), kohake = () => siin || { t: 'Tartu', x: LINNAD[1][1], y: LINNAD[1][2], naide: true };
const ajaread = () => `<h2>When do you leave home?</h2><div class="kiibid" role="group" aria-label="Time">${AJAD.map(t => `<button type="button" data-t="${t}" aria-pressed="${t === algus}">${kell(t)}</button>`).join('')}</div>`;
const linnaread = () => { const R = tulemus, L = LINNAD.map(l => [linnaAeg(R, l), l]).filter(r => r[0] && Math.hypot(r[1][1] - R.k.x, r[1][2] - R.k.y) > 3000).sort((a, b) => a[0][0] - b[0][0]), sees = L.filter(r => r[0][0] <= lubatud), read = (sees.length ? sees : L.slice(0, 1)).map(([[t, p], l]) => `<li><button type="button" data-p="${p}"><b>${l[0]}</b><small>${kmt(Math.hypot(l[1] - R.k.x, l[2] - R.k.y) / 1000)} in a straight line</small><u>${t} min</u></button></li>`).join('');
  return `<h2>${sees.length ? `Towns you can reach in ${lubatud} minutes` : 'The town you can reach fastest'}</h2>${read ? `<ul class="kohad">${read}</ul>` : `<p>At this time you cannot reach any other town from here in two hours.</p>`}`; };
function vordleLinnu() {
  const V = vordlus[algus] ??= LINNAD.slice(0, 10).map(l => { const R = otsiTeed({ x: l[1], y: l[2] }, algus); return [l[0], [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120].map(x => kaugeim(R, x)?.km || 0)]; }), L = V.map(([n, K], i) => [n, K[lubatud / 5 - 3], i]).sort((a, b) => b[1] - a[1]), mx = L[0][1] || 1;
  return `<h2>How far can you get from other towns?</h2><p class="mut">The same ${lubatud} minutes and the same start time. The distance is in a straight line.</p><ul class="maakonnad jaamad">${L.map(([n, d, i]) => `<li><button type="button" data-l="${i}"><span>${n}</span><i style="--p:${d / mx * 100}%"></i><b>${d ? kmt(d) : '–'}</b></button></li>`).join('')}</ul>`;
}
let vahe = 0;
function paneel(kohe = true) {
  const R = tulemus, k = R.k, f = kaugeim(R, lubatud), hulk = R.T.reduce((n, r) => n + (r.min <= lubatud), 0); delete leht.dataset.olek;
  $('pealkiri').textContent = f ? `In ${lubatud} minutes you can get up to ${kmt(f.km)} away` : `You cannot get anywhere from here in ${lubatud} minutes`; $('alapealkiri').textContent = f ? `${k.naide ? 'Example: you leave Tartu bus station' : 'You leave'} at ${kell(algus)}. The farthest stop is ${S.P[f.p][2]}.` : hulk ? 'There is a stop nearby, but nothing leaves from it at this time.' : 'There is no stop within 1 km.';
  clearTimeout(vahe); const sisu = () => { const y = document.querySelector('.sisu').scrollTop; $('info').innerHTML = `${siin ? tagasiNool('Back to start') : `<h2>Choose a town or type your address</h2><div class="kiibid">${LINNAD.slice(0, 8).map(([n], i) => `<button type="button" data-l="${i}" aria-pressed="${k.t === n}">${n}</button>`).join('')}</div>`}${ajaread()}${f ? linnaread() : ''}${siin ? '' : vordleLinnu()}${siin ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(k, ['oopaev', 'kodu', 'koolitee', 'tulevik', 'matk', 'loomad'])}</div>` : ''}`; document.querySelector('.sisu').scrollTop = y; };
  if (kohe) sisu(); else vahe = setTimeout(sisu, 160);
}
function arvuta(raami = true) { tulemus = otsiTeed(kohake(), algus); valitudP = -1; paneel(); kaardile(raami); }
function vali(k) { siin = k; ajalukku(kohaAadress(k)); leheKoht(1); arvuta(); document.querySelector('.sisu').scrollTop = 0; }
/** Kuidas sellesse peatusse jõuab. */
function peatus(p) {
  const R = tulemus, r = R.T.find(z => z.p === p); if (!r) return; valitudP = p; leheKoht(1); $('pealkiri').textContent = `${S.P[p][2]}: ${r.min} ${r.min === 1 ? 'minute' : 'minutes'}`; $('alapealkiri').textContent = `${kmt(r.km)} in a straight line. You leave at ${kell(algus)} and arrive at ${kell(Math.ceil(R.A[p]))}.`;
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'Tartu')}<h2>How to get there</h2><ol class="soiduread">${osad(R, p).filter(o => o.liik !== 'jala' || o.d > 30).map(o => o.liik === 'jala' ? `<li class="jala"><b>Walk ${vm(o.d * 1.25)}</b><small>${Math.max(1, Math.round(o.d * KOND))} min, to the stop ${esc(S.P[o.kuhu][2])}</small></li>` : `<li><b>${LIIK[o.l.liik]} ${esc(o.l.nr)}</b><small>${kell(o.valja)}–${kell(o.kohal)}, ${esc(S.P[o.kust][2])} → ${esc(S.P[o.kuhu][2])}</small></li>`).join('')}</ol><p class="mut">This is our own calculation from the timetable for one working day (${kp(S.paev)}). Check the timetable before you travel.</p><div class="lingid">${siia({ t: S.P[p][2], x: S.P[p][0], y: S.P[p][1] }, ['kodu', 'matk', 'parand', 'suplus'])}</div>`; document.querySelector('.sisu').scrollTop = 0; joonistaTee();
}
/* ---- Kaart ---- */
const filter = () => ['<=', ['get', 'm'], lubatud];
function joonistaTee() {
  if (!m) return; const f = valitudP < 0 && kaugeim(tulemus, lubatud), p = valitudP >= 0 ? valitudP : f ? f.p : -1; sihtM?.remove(); sihtM = null; const k = tulemus.k, O = valitudP >= 0 ? osad(tulemus, p) : [];
  allikas(m, 'tee', FC(p < 0 ? [] : valitudP >= 0 ? O.map(o => joon(o.liik === 'jala' ? [o.kust < 0 ? [k.x, k.y] : S.P[o.kust], S.P[o.kuhu]].map(q => [q[0], q[1]]) : o.P.map(q => [S.P[q][0], S.P[q][1]]), { jala: o.liik === 'jala' })) : [joon([[k.x, k.y], [S.P[p][0], S.P[p][1]]], { jala: true })]));
  allikas(m, 'siht', FC(p < 0 ? [] : [punkt(S.P[p][0], S.P[p][1], { t: S.P[p][2] })])); if (valitudP >= 0) mahutaKohad(m, [[k.x, k.y], ...O.flatMap(o => (o.P || [o.kuhu]).map(q => [S.P[q][0], S.P[q][1]]))], { maxZoom: 13 });
}
function kaardile(raami) {
  if (!m) return; const k = tulemus.k; allikas(m, 'peatused', FC(tulemus.T.map(r => punkt(S.P[r.p][0], S.P[r.p][1], { p: r.p, m: r.min })))); koduM?.remove(); koduM = mark(m, k.x, k.y, { ikoon: k.naide ? 'buss' : 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); joonistaTee();
  if (raami) { const L = tulemus.T.filter(r => r.min <= Math.max(60, lubatud)).map(r => [S.P[r.p][0], S.P[r.p][1]]); mahutaKohad(m, L.length > 3 ? [...L, [k.x, k.y]] : [[k.x - 4000, k.y - 4000], [k.x + 4000, k.y + 4000]], { maxZoom: 12, padding: varu(64) }); }
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), px = km => ['interpolate', ['exponential', 2], ['zoom'], 6, km * .795, 11, km * 25.4], varv = ['step', ['get', 'm'], VARV[0][1], ...VARV.slice(0, -1).flatMap(([a], i) => [a + 1, VARV[i + 1][1]])];
  for (const i of ['peatused', 'tee', 'siht']) allikas(m, i, FC([]));
  m.addLayer({ id: 'kuma', type: 'circle', source: 'peatused', maxzoom: 11.5, filter: filter(), layout: { 'circle-sort-key': ['-', ['get', 'm']] }, paint: { 'circle-color': varv, 'circle-radius': px(3.2), 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 9, .16, 11.4, 0], 'circle-blur': .5 } }, N);
  m.addLayer({ id: 'peatused', type: 'circle', source: 'peatused', filter: filter(), layout: { 'circle-sort-key': ['-', ['get', 'm']] }, paint: { 'circle-color': varv, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 1.8, 8, 3.2, 10, 5, 13, 8], 'circle-stroke-color': 'rgba(9,13,38,.7)', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 9, 0, 11, 1.5] } }, N);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', filter: ['!', ['get', 'jala']], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 4 } }); m.addLayer({ id: 'teejala', type: 'line', source: 'tee', filter: ['get', 'jala'], paint: { 'line-color': '#fff', 'line-width': 2, 'line-opacity': .85, 'line-dasharray': [1.5, 2] } });
  m.addLayer({ id: 'siht', type: 'circle', source: 'siht', paint: { 'circle-radius': 7, 'circle-color': '#ffb27d', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } }); m.addLayer({ id: 'siht-nimi', type: 'symbol', source: 'siht', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 15, 'text-variable-anchor': ['bottom', 'top', 'left', 'right'], 'text-radial-offset': .9, 'text-allow-overlap': true }, paint: { 'text-color': '#fff', 'text-halo-color': '#10163a', 'text-halo-width': 2 } });
  legend(m, [...VARV.map(([a, v], i) => ['punkt', v, i ? `${VARV[i - 1][0] + 1}–${a} minutes` : `Up to ${a} minutes`])]); osutab(m, 'peatused');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading the timetable …</p>'; try { S = await laePlaan(); valmista(); } catch (e) { return viga($('info'), e); } $('seis').textContent = kp(S.paev);
  riba = ajariba({ min: 15, max: KUNI, samm: 5, v: lubatud, nimi: 'How many minutes you have', tekst: v => `${v} minutes`, margid: [[15, '15 min'], [60, '60 min'], [120, '120 min']], muutus: v => { if (v === lubatud) return; lubatud = v; valitudP = -1; paneel(false); if (m) { for (const i of ['kuma', 'peatused']) m.setFilter(i, filter()); joonistaTee(); } } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { siin = null; arvuta(); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  { const tunnus = p => `${Math.round(S.P[p][0])}-${Math.round(S.P[p][1])}`; ajalugu.lisa.p = [() => valitudP >= 0 ? tunnus(valitudP) : '', v => { if (!tulemus) return false; const r = tulemus.T.find(z => tunnus(z.p) === v); if (r) peatus(r.p); }]; }
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { t, l, p } = b.dataset; if (b.classList.contains('tagasi')) { if (valitudP >= 0) { valitudP = -1; paneel(); kaardile(true); } else { kirjuta(''); ajalukku(location.pathname); algusesse(); } } else if (t) { algus = +t; arvuta(false); } else if (p) peatus(+p); else if (l) { const k = { t: LINNAD[l][0], x: LINNAD[l][1], y: LINNAD[l][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; } arvuta(false); if (!link) meenuta(k => { kirjuta(k.t); vali(k); });
  m = await kaartP; siitOk(); joonista(); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['siht', 'peatused']); if (f) f.properties.p !== undefined ? peatus(f.properties.p) : peatus(kaugeim(tulemus, lubatud)?.p ?? valitudP); else siit(e.lngLat.lng, e.lngLat.lat); });
})();
