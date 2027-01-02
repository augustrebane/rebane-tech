// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui kaugele jõuab ühistranspordiga valitud ajaga: otsing üle terve sõiduplaani käib külastaja seadmes (yhis/soiduplaan.js)
const VARV = [[30, '#ffe6bd'], [60, '#ffad5c'], [90, '#f0703f'], [120, '#c04f86']], KUNI = 120, KOND = 1.25 / 80, UMBER = 2, AJAD = [480, 720, 1020, 1260];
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
/** Peatuse nimi koos linnaga, kui nimest endast ei ole aru saada, kus see on. */
const kohanimi = p => { const [x, y, n] = S.P[p], l = LINNAD.find(q => Math.hypot(q[1] - x, q[2] - y) < 4000); return l && !n.includes(l[0]) ? `${n} (${l[0]})` : n; };
const kmt = x => vm(x * 1000), kohake = () => siin || { t: 'Tartu', x: LINNAD[1][1], y: LINNAD[1][2], naide: true };
const ajaread = () => `<h2>When do you leave home?</h2><div class="kiibid" role="group" aria-label="Time">${AJAD.map(t => `<button type="button" data-t="${t}" aria-pressed="${t === algus}">${kell(t)}</button>`).join('')}</div>`;
/** Oma linnas on sihtkoht linna keskpaik, mitte linn ise. */
const linnanimi = (l, k) => Math.hypot(l[1] - k.x, l[2] - k.y) < 9000 && ['Tallinn', 'Tartu', 'Pärnu', 'Narva'].includes(l[0]) ? `${l[0]} city centre` : l[0];
const linnaread = () => { const R = tulemus, L = LINNAD.map(l => [linnaAeg(R, l), l]).filter(r => r[0] && Math.hypot(r[1][1] - R.k.x, r[1][2] - R.k.y) > 3000).sort((a, b) => a[0][0] - b[0][0]), sees = L.filter(r => r[0][0] <= lubatud), read = (sees.length ? sees : L.slice(0, 1)).map(([[t, p], l]) => `<li><button type="button" data-p="${p}"><b>${linnanimi(l, R.k)}</b><small>${kmt(Math.hypot(l[1] - R.k.x, l[2] - R.k.y) / 1000)} in a straight line</small><u>${t} min</u></button></li>`).join('');
  return `<p class="mut">Press a coloured area on the map to see how to get there.</p><h2>${sees.length ? `Towns you can reach in ${lubatud} minutes` : 'The town you can reach fastest'}</h2>${read ? `<ul class="kohad">${read}</ul>` : `<p>At this time you cannot reach any other town from here in two hours.</p>`}`; };
function vordleLinnu() {
  const V = vordlus[algus] ??= LINNAD.slice(0, 10).map(l => { const R = otsiTeed({ x: l[1], y: l[2] }, algus); return [l[0], [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120].map(x => kaugeim(R, x)?.km || 0)]; }), L = V.map(([n, K], i) => [n, K[lubatud / 5 - 3], i]).sort((a, b) => b[1] - a[1]), mx = L[0][1] || 1;
  return `<h2>How far can you get from other towns?</h2><p class="mut">The same ${lubatud} minutes and the same start time. The distance is in a straight line.</p><ul class="maakonnad jaamad">${L.map(([n, d, i]) => `<li><button type="button" data-l="${i}"><span>${n}</span><i style="--p:${d / mx * 100}%"></i><b>${d ? kmt(d) : '–'}</b></button></li>`).join('')}</ul>`;
}
let vahe = 0;
function paneel(kohe = true) {
  const R = tulemus, k = R.k, f = kaugeim(R, lubatud), hulk = R.T.reduce((n, r) => n + (r.min <= lubatud), 0); delete leht.dataset.olek;
  $('pealkiri').textContent = f ? `In ${lubatud} minutes you can get up to ${kmt(f.km)} away` : `You cannot get anywhere from here in ${lubatud} minutes`; $('alapealkiri').textContent = f ? `${k.naide ? 'Example: you leave Tartu bus station' : 'You leave'} at ${kell(algus)}. The farthest stop is ${kohanimi(f.p)}.` : hulk ? 'There is a stop nearby, but nothing leaves from it at this time.' : 'There is no stop within 1 km.';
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
/* ---- Ajatsoonid ---- */
const RUUT = 200, JALGSI = 1000;      // ruudu külg ja kõige pikem kõnd peatusest, meetrites
/** Mitu minutit kulub iga ruudu nurka jõudmiseks: peatusesse ja sealt jalgsi kuni kilomeeter. Esimesed 300 m ei loe, muidu kaoks viimane peatus kaardilt. */
function ajavork(R) {
  const P = R.T.map(r => [S.P[r.p][0], S.P[r.p][1], R.A[r.p] - R.t0]); P.push([R.k.x, R.k.y, 0]); let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  x0 -= JALGSI + RUUT * 2; y0 -= JALGSI + RUUT * 2; const w = Math.ceil((x1 + JALGSI - x0) / RUUT) + 3, h = Math.ceil((y1 + JALGSI - y0) / RUUT) + 3, V = new Float32Array(w * h).fill(999), n = Math.ceil(JALGSI / RUUT);
  for (const [x, y, t] of P) { const a = Math.round((x - x0) / RUUT), b = Math.round((y - y0) / RUUT); for (let j = b - n; j <= b + n; j++) for (let i = a - n; i <= a + n; i++) { const d = Math.hypot(x0 + i * RUUT - x, y0 + j * RUUT - y), q = t + (d > JALGSI ? 999 : Math.max(0, d - 300) * KOND); if (q < V[j * w + i]) V[j * w + i] = q; } } return { V, w, h, x0, y0 };
}
/** Ala, kuhu jõuab kuni `t` minutiga: rõngad, välimised koos oma aukudega. */
function tsoon({ V, w, h, x0, y0 }, t) {
  const J = new Map(), v = i => Math.min(V[i], t + 14) - t - 1e-3, px = (i, j) => { const a = v(j * w + i), b = v(j * w + i + 1); return [i + a / (a - b), j]; }, py = (i, j) => { const a = v(j * w + i), b = v((j + 1) * w + i); return [i, j + a / (a - b)]; };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const A = v(j * w + i) < 0, B = v(j * w + i + 1) < 0, C = v((j + 1) * w + i + 1) < 0, D = v((j + 1) * w + i) < 0, k = A + B * 2 + C * 4 + D * 8; if (!k || k === 15) continue;
    const a = () => [`h${i},${j}`, px(i, j)], p = () => [`v${i + 1},${j}`, py(i + 1, j)], y = () => [`h${i},${j + 1}`, px(i, j + 1)], o = () => [`v${i},${j}`, py(i, j)];
    for (const [s, e] of { 1: [[a, o]], 2: [[p, a]], 3: [[p, o]], 4: [[y, p]], 5: [[a, o], [y, p]], 6: [[y, a]], 7: [[y, o]], 8: [[o, y]], 9: [[a, y]], 10: [[p, a], [o, y]], 11: [[p, y]], 12: [[o, p]], 13: [[a, p]], 14: [[o, a]] }[k]) { const [n, q] = s(), [l] = e(); J.set(n, [l, q]); }
  }
  const V2 = [], AUK = []; for (const algus2 of [...J.keys()]) { if (!J.has(algus2)) continue; const R = []; let n = algus2, S2 = 0; while (J.has(n)) { const [l, q] = J.get(n); J.delete(n); R.push(q); n = l; } if (R.length < 3) continue; for (let i = 0; i < R.length; i++) { const [a, b] = R[i], [d, e] = R[(i + 1) % R.length]; S2 += a * e - d * b; } (S2 > 0 ? V2 : AUK).push([R, Math.abs(S2)]); }
  const sees = ([x, y], R) => { let on = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > y !== R[j][1] > y && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) on = !on; return on; }, K = V2.sort((a, b) => a[1] - b[1]).map(r => [r]); for (const r of AUK) K.find(q => q[0][1] > r[1] && sees(r[0][0], q[0][0]))?.push(r);
  const siledaks = R => R.flatMap(([a, b], i) => { const [d, e] = R[(i + 1) % R.length]; return [[a * .75 + d * .25, b * .75 + e * .25], [a * .25 + d * .75, b * .25 + e * .75]]; });
  return K.map(q => q.map(([R]) => (R = siledaks(R), [...R, R[0]]).map(([a, b]) => LEST.ll(x0 + a * RUUT, y0 + b * RUUT))));
}
const tsoonid = () => { const W = tulemus.vork ??= ajavork(tulemus), T = [...VARV.map(v => v[0]).filter(t => t < lubatud), lubatud]; return FC(T.reverse().map(t => ({ type: 'Feature', properties: { m: t }, geometry: { type: 'MultiPolygon', coordinates: tsoon(W, t) } }))); };
/** Pikad vahed, kus buss või rong vahepeal ei peatu: muidu jääks osa alast kaardil teistest lahku. */
const sammud = R => R.T.filter(r => R.E[r.p][0] === 'soit').map(r => { const [, , s, , i] = R.E[r.p], l = S.L[U.SOIT[s][0]], a = S.P[l.p[i - 1]], b = S.P[r.p]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1100 && joon([[a[0], a[1]], [b[0], b[1]]], { m: r.min }); }).filter(Boolean);
/* ---- Kaart ---- */
const filter = () => ['<=', ['get', 'm'], lubatud];
function joonistaTee() {
  if (!m) return; const f = valitudP < 0 && kaugeim(tulemus, lubatud), p = valitudP >= 0 ? valitudP : f ? f.p : -1; sihtM?.remove(); sihtM = null; const k = tulemus.k, O = p >= 0 ? osad(tulemus, p) : [];
  allikas(m, 'tee', FC(O.map(o => joon(o.liik === 'jala' ? [o.kust < 0 ? [k.x, k.y] : S.P[o.kust], S.P[o.kuhu]].map(q => [q[0], q[1]]) : o.P.map(q => [S.P[q][0], S.P[q][1]]), { jala: o.liik === 'jala' }))));
  allikas(m, 'siht', FC(p < 0 ? [] : [punkt(S.P[p][0], S.P[p][1], { t: valitudP >= 0 ? S.P[p][2] : `Farthest: ${kohanimi(p)}` })])); if (valitudP >= 0) mahutaKohad(m, [[k.x, k.y], ...O.flatMap(o => (o.P || [o.kuhu]).map(q => [S.P[q][0], S.P[q][1]]))], { maxZoom: 13 });
}
function kaardile(raami) {
  if (!m) return; const k = tulemus.k; allikas(m, 'tsoonid', tsoonid()); allikas(m, 'vork', FC(sammud(tulemus))); allikas(m, 'linnad', FC(LINNAD.map(l => [linnaAeg(tulemus, l), l]).filter(r => r[0] && Math.hypot(r[1][1] - k.x, r[1][2] - k.y) > 3000).map(([[t], l]) => punkt(l[1], l[2], { t: `${linnanimi(l, k)}\n${t} min`, m: t, j: LINNAD.indexOf(l) })))); allikas(m, 'peatused', FC(tulemus.T.map(r => punkt(S.P[r.p][0], S.P[r.p][1], { p: r.p, m: r.min })))); koduM?.remove(); koduM = mark(m, k.x, k.y, { ikoon: k.naide ? 'buss' : 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); joonistaTee();
  if (raami) raamiks();
}
/** Kogu ala, kuhu valitud ajaga jõuab, mahub ekraanile. */
const raamiks = () => { const k = tulemus.k, L = tulemus.T.filter(r => r.min <= lubatud).map(r => [S.P[r.p][0], S.P[r.p][1]]); mahutaKohad(m, L.length > 3 ? [...L, [k.x, k.y]] : [[k.x - 4000, k.y - 4000], [k.x + 4000, k.y + 4000]], { maxZoom: 12, padding: { ...varu(56), top: varu(56).top + 36 } }); };
const tsooniks = () => allikas(m, 'tsoonid', tsoonid());
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), px = km => ['interpolate', ['exponential', 2], ['zoom'], 6, km * .795, 11, km * 25.4], varv = ['step', ['get', 'm'], VARV[0][1], ...VARV.slice(0, -1).flatMap(([a], i) => [a + 1, VARV[i + 1][1]])];
  for (const i of ['tsoonid', 'vork', 'linnad', 'peatused', 'tee', 'siht']) allikas(m, i, FC([])); const suum = (...z) => ['interpolate', ['linear'], ['zoom'], ...z];
  m.addLayer({ id: 'vork', type: 'line', source: 'vork', filter: filter(), layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['-', ['get', 'm']] }, paint: { 'line-color': varv, 'line-width': suum(7, 1.2, 10, 2, 13, 3), 'line-opacity': .75 } }, N);
  m.addLayer({ id: 'tsoonid', type: 'fill', source: 'tsoonid', paint: { 'fill-color': varv, 'fill-opacity': suum(7, .9, 11, .76, 14, .34), 'fill-antialias': false } }, N); m.addLayer({ id: 'tsooniserv', type: 'line', source: 'tsoonid', minzoom: 10, layout: { 'line-join': 'round' }, paint: { 'line-color': varv, 'line-width': 1.5, 'line-opacity': suum(10, 0, 11.5, .9) } }, N);
  // Kaugelt vaadates on iga peatus täpp: ka see, kuhu jõuad viimasel minutil ja kust edasi kõndida enam ei jõua
  m.addLayer({ id: 'otsad', type: 'circle', source: 'peatused', maxzoom: 11, filter: filter(), layout: { 'circle-sort-key': ['-', ['get', 'm']] }, paint: { 'circle-color': varv, 'circle-radius': suum(7, 2.2, 11, 4) } }, N);
  m.addLayer({ id: 'peatused', type: 'circle', source: 'peatused', minzoom: 11, filter: filter(), layout: { 'circle-sort-key': ['-', ['get', 'm']] }, paint: { 'circle-color': varv, 'circle-radius': suum(11, 2.6, 13, 7), 'circle-stroke-color': '#10163a', 'circle-stroke-width': suum(11, .8, 12, 1.6), 'circle-opacity': suum(11, 0, 11.6, 1), 'circle-stroke-opacity': suum(11, 0, 11.6, 1) } }, N);
  m.addLayer({ id: 'tee', type: 'line', source: 'tee', filter: ['!', ['get', 'jala']], layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': suum(7, 2, 11, 4) } }); m.addLayer({ id: 'teejala', type: 'line', source: 'tee', filter: ['get', 'jala'], paint: { 'line-color': '#fff', 'line-width': 2, 'line-opacity': .85, 'line-dasharray': [1.5, 2] } });
  m.addLayer({ id: 'siht', type: 'circle', source: 'siht', paint: { 'circle-radius': 7, 'circle-color': '#ffb27d', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } }); m.addLayer({ id: 'siht-nimi', type: 'symbol', source: 'siht', layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 15, 'text-variable-anchor': ['bottom', 'top', 'left', 'right'], 'text-radial-offset': .9, 'text-allow-overlap': true }, paint: { 'text-color': '#fff', 'text-halo-color': '#10163a', 'text-halo-width': 2 } });
  m.addLayer({ id: 'linnad', type: 'symbol', source: 'linnad', filter: filter(), layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': suum(6, 12, 9, 15), 'text-line-height': 1.1, 'symbol-sort-key': ['get', 'j'] }, paint: { 'text-color': '#fff', 'text-halo-color': '#10163a', 'text-halo-width': 2.2 } }, 'siht');
  legend(m, [...VARV.map(([a, v], i) => ['punkt', v, i ? `${VARV[i - 1][0] + 1}–${a} minutes` : `Up to ${a} minutes`])]); osutab(m, 'peatused');
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading the timetable …</p>'; try { S = await laePlaan(); valmista(); } catch (e) { return viga($('info'), e); } $('seis').textContent = kp(S.paev);
  riba = ajariba({ min: 15, max: KUNI, samm: 5, v: lubatud, nimi: 'How many minutes you have', tekst: v => `${v} minutes`, margid: [[15, '15 min'], [60, '60 min'], [120, '120 min']], muutus: v => { if (v === lubatud) return; lubatud = v; valitudP = -1; paneel(false); if (m) { for (const i of ['vork', 'linnad', 'peatused', 'otsad']) m.setFilter(i, filter()); cancelAnimationFrame(tsooniks.k); tsooniks.k = requestAnimationFrame(tsooniks); joonistaTee(); clearTimeout(raamiks.k); raamiks.k = setTimeout(raamiks, 450); } } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { siin = null; arvuta(); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  { const tunnus = p => `${Math.round(S.P[p][0])}-${Math.round(S.P[p][1])}`; ajalugu.lisa.p = [() => valitudP >= 0 ? tunnus(valitudP) : '', v => { if (!tulemus) return false; const r = tulemus.T.find(z => tunnus(z.p) === v); if (r) peatus(r.p); }]; }
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { t, l, p } = b.dataset; if (b.classList.contains('tagasi')) { if (valitudP >= 0) { valitudP = -1; paneel(); kaardile(true); } else { kirjuta(''); ajalukku(location.pathname); algusesse(); } } else if (t) { algus = +t; arvuta(false); } else if (p) peatus(+p); else if (l) { const k = { t: LINNAD[l][0], x: LINNAD[l][1], y: LINNAD[l][2] }; kirjuta(k.t); vali(k); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; } arvuta(false); if (!link) meenuta(k => { kirjuta(k.t); vali(k); });
  m = await kaartP; siitOk(); joonista(); kaardile(true); m.on('click', e => { const f = vajutatud(m, e.point, ['siht', 'peatused']); if (f) f.properties.p !== undefined ? peatus(f.properties.p) : peatus(kaugeim(tulemus, lubatud)?.p ?? valitudP); else { const [x, y] = LEST.xy(e.lngLat.lng, e.lngLat.lat), b = tulemus.T.reduce((q, r) => { const d = r.min <= lubatud ? Math.hypot(S.P[r.p][0] - x, S.P[r.p][1] - y) : 1e9; return d < q[1] ? [r.p, d] : q; }, [-1, JALGSI]); if (b[0] >= 0) peatus(b[0]); else siit(e.lngLat.lng, e.lngLat.lat); } });
})();
