// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kadunud raudteed: jooned OpenStreetMapist, pärandkultuuri kaardilt, Maa-ametist ja vanadelt topokaartidelt (tooriistad/avaandmed/ajalugu.py ja raudteeaastad.py), jaamad Wikidatast, lood pärandkultuuri kaardilt (yhis/kohad.js teeb kaardi ja otsingu, yhis/rong.js rongi)
const ALGUS_AASTA = 1870, NYYD = new Date().getFullYear(), SEISUD = ['', 'Well preserved', 'Mostly preserved', 'Partly preserved', 'Little remains', 'Only traces remain', 'Destroyed, no traces visible'];
let LIINID = [], TANA = [], RAJAD = [], valik = null, aasta = NYYD, riba = null, soit = null, rong = null, vanal = true, SILDID = [];
/** Liini a aastad, km pikkus, w Vikipeedia artikkel, o osad [avati, suleti, kuhu osa ulatub, osa nimi], v viimane rong. Aastad, kuupäevad ja pikkused on Vikipeediast ja Wikidatast. Mida seal ei ole, jääb ütlemata. */
const LUGU = {
  'Rapla–Virtsu': { a: '1931–1968', km: 96, w: 'Rapla–Virtsu raudtee', o: [[1931, 1968]], v: ['25 May 1968', 'The last passenger train left Virtsu at 21:06.'] },
  'Türi–Paide–Tamsalu': { a: '1901–1972', km: 61, w: 'Türi–Paide–Tamsalu raudtee', o: [[1901, 1972, [589662, 6528253], 'Türi–Paide'], [1918, 1972, null, 'Paide–Tamsalu']] },
  'Sonda–Mustvee': { a: '1926–1972', km: 63, w: 'Sonda–Mustvee raudteeliin', o: [[1926, 1972, [663693, 6541849], 'Sonda–Avinurme'], [1926, 1968, null, 'Avinurme–Mustvee']] },
  'Sonda–Aseri': { a: 'until 1997', km: 14, w: 'Sonda–Aseri raudteelõik', o: [[1905, 1997]] },   // „rajati 1900. aastate algul“, täpset aastat Vikipeedias ei ole
  'Riisselja–Orajõe': { a: '1923–1975', km: 49, w: 'Riisselja–Orajõe raudtee', o: [[1923, 1975]], v: ['30 September 1975', 'The railway from Riisselja to Ikla was closed.'] },
  'Viluvere–Vändra': { a: '1928–1969', km: 10, w: 'Viluvere–Vändra raudtee', o: [[1928, 1969]], v: ['15 August 1969', 'The Vändra railway was closed.'] },
  'Pärnu–Mõisaküla': { a: '1896 to about 2001', km: 49, w: 'Pärnu–Mõisaküla raudteelõik', o: [[1896, 2001]], v: ['31 January 1996', 'The last passenger train ran to Mõisaküla. Goods trains went on until about 2001.'] },
  'Mõisaküla–Viljandi': { a: '1897–1973', km: 46, w: 'Laatre–Viljandi raudtee', o: [[1897, 1973]], v: ['3 June 1973', 'The last passenger train ran here.'] },
  'Valga–Mõniste': { a: '1903–1970', km: 45, w: 'Valga–Mõniste kitsarööpmeline raudtee', o: [[1903, 1970]], lopp: 'Latvian border', v: ['2 June 1970', 'The trains stopped and the rails were lifted.'] },
  'Turba–Haapsalu–Rohuküla': { a: '1905–2004', km: 53, w: 'Keila–Haapsalu raudteelõik', o: [[1905, 2004]], v: ['22 September 1995', 'The last passenger train left Tallinn for Haapsalu. The rails were lifted in 2004.'] },
  'Liiva–Vääna': { a: '1913–1959', km: 22, w: 'Liiva–Vääna raudtee', o: [[1913, 1971, [537852, 6582968], 'Liiva–Nõmme-Väike'], [1913, 1959, null, 'Nõmme-Väike–Vääna']], v: ['1 June 1959', 'Passenger trains between Nõmme and Vääna ended.'] },
  'Lelle–Pärnu': { a: '1928–2018', km: 70, w: 'Lelle–Pärnu raudteelõik', o: [[1928, 2018]], v: ['December 2018', 'Passenger trains to Pärnu ended.'] },
};
/** Kaugelt vaates on kaardil ainult koht, kuhu rong enam ei sõida: [liin, nimi, x, y, kus on tekst punkti suhtes]. */
const SIHID = [['Turba–Haapsalu–Rohuküla', 'Haapsalu', 473300, 6532900, 'right'], ['Rapla–Virtsu', 'Virtsu', 472131, 6492419, 'right'], ['Lelle–Pärnu', 'Pärnu', 530600, 6471600, 'right'], ['Riisselja–Orajõe', 'Ikla', 521817, 6415135, 'top'], ['Sonda–Mustvee', 'Mustvee', 669787, 6527109, 'left'], ['Türi–Paide–Tamsalu', 'Paide', 589662, 6528253, 'left'], ['Pärnu–Mõisaküla', 'Mõisaküla', 570114, 6439602, 'top'], ['Valga–Mõniste', 'Mõniste', 651313, 6384975, 'left'], ['Sonda–Aseri', 'Aseri', 661915, 6593798, 'bottom'], ['Viluvere–Vändra', 'Vändra', 560072, 6501247, 'left'], ['Liiva–Vääna', 'Vääna', 523487, 6584344, 'right']];
const liiniNimi = l => l.n ? `${l.n} railway` : 'Other former railway', punktidXY = a => { const P = [[a[0], a[1]]]; for (let i = 2; i < a.length; i += 2) P.push([P.at(-1)[0] + a[i], P.at(-1)[1] + a[i + 1]]); return P; };
/** Lähim joon kohale: [kaugus, liin]. */
function lahimLiin(k) {
  let v = [1e9]; for (const l of LIINID) for (const P of l.P) for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], dx = P[i][0] - ax, dy = P[i][1] - ay, t = Math.max(0, Math.min(1, ((k.x - ax) * dx + (k.y - ay) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(k.x - ax - t * dx, k.y - ay - t * dy); if (d < v[0]) v = [d, l]; } return v;
}
/** Punkt joone keskel, sinna läheb kaardil liini nimi; kolmas ütleb, kas joon on seal rohkem rõhtne. */
const keskpaik = t => { const s = t.pikk / 2, [x, y] = t.koht(s), a = t.koht(Math.max(0, s - 4000)), b = t.koht(Math.min(t.pikk, s + 4000)); return [x, y, Math.abs(b[0] - a[0]) > 1.6 * Math.abs(b[1] - a[1])]; };
/** Liini päris jooned ja vahed (täpset joont me ei tea) ühes reas, nime esimesest jaamast viimaseni (failis on järjekord vastupidi): [[punktid, kas vahe]]. */
function reas(l) {
  const J = [...l.P.map(p => [p, 0]), ...l.V.map(p => [p, 1])], lahus = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), R = []; let i = J.findIndex(([p]) => !J.some(([q]) => q !== p && lahus(q.at(-1), p[0]) < 30)); if (i < 0) i = 0;
  for (R.push(...J.splice(i, 1)); J.length; R.push(...J.splice(i, 1))) { const ots = R.at(-1)[0].at(-1); i = J.reduce((b, [p], j) => lahus(p[0], ots) < lahus(J[b][0][0], ots) ? j : b, 0); } return R.reverse().map(([p, v]) => [p.slice().reverse(), v]);
}
/** Nimega raudteed, pikim ees. */
const nimega = () => LIINID.filter(l => l.n).sort((a, b) => LUGU[b.n].km - LUGU[a.n].km);
const liiniRead = L => `<ul class="kohad">${L.map(l => `<li><button type="button" data-l="${LIINID.indexOf(l)}"><b>${l.n}</b><small>${LUGU[l.n].a}</small><u>${LUGU[l.n].km} km</u></button></li>`).join('')}</ul>`;

/* Ajariba: raudteed kasvavad oma avamise aastal ja muutuvad sulgemise aastal oranžiks */
const kmAastal = a => RAJAD.reduce((s, r) => s + (r.a <= a && a < r.b ? r.km : 0), 0), loetelu = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`;
/** Kuidas ajariba all liini lühidalt nimetada, kui see avati (a) või suleti (b). */
const LYHIDALT = { a: { 'Keila–Turba': 'Keila–Haapsalu', 'Turba–Haapsalu–Rohuküla': 'Keila–Haapsalu' }, b: { 'Turba–Haapsalu–Rohuküla': 'Turba–Haapsalu', 'Türi–Paide–Tamsalu': 'Türi–Tamsalu' } };
/** Viimane avamine või sulgemine sel aastal või enne seda. Kui liini kõik osad suletakse korraga, ütleme liini nime. */
function syndmus(a) {
  const y = Math.max(...RAJAD.flatMap(r => [r.a, r.b]).filter(v => v <= a)), nimed = k => { const L = RAJAD.filter(r => r[k] === y); return [...new Set(L.map(r => { const O = RAJAD.filter(q => q.liin === r.liin); const n = O.every(q => q[k] === y) ? r.liin : r.nimi; return LYHIDALT[k][n] || n; }))]; }, A = nimed('a'), B = nimed('b');
  return [y, A.length ? `${loetelu(A)} opened` : '', B.length ? `${loetelu(B)} closed` : ''].filter(Boolean);
}
function aastaTekst() {
  $('alapealkiri').textContent = aasta === NYYD ? 'Ride the train or drag the year.' : `About ${nf(Math.round(kmAastal(aasta) / 10) * 10)} km of railways in total.`;
  if (aasta === NYYD) $('syndmus').textContent = 'Trains no longer run on the orange lines.'; else { const [y, ...S] = syndmus(aasta); $('syndmus').innerHTML = `<b>${y}:</b> ${S.join(', ')}`; }
}
let kasvamas = 0;
function rajadKaardile() {
  const valja = []; for (const r of RAJAD) { if (r.f <= 0) continue; const kuni = r.t0 + (r.t1 - r.t0) * r.f; for (const q of r.Q) { if (q.s >= kuni) break; let G = q.G; if (q.s + q.pikk > kuni) { const i = q.S.findIndex(s => s > kuni - q.s), f = (kuni - q.s - q.S[i - 1]) / (q.S[i] - q.S[i - 1] || 1); G = [...q.G.slice(0, i), q.G[i - 1].map((v, j) => v + (q.G[i][j] - v) * f)]; } if (G.length > 1) valja.push({ type: 'Feature', properties: { l: r.l, o: +r.o.toFixed(2), v: q.v }, geometry: { type: 'LineString', coordinates: G } }); } }
  m.getSource('rajad').setData(FC(valja));
}
function kasva() {
  if (!m?.getSource('rajad')) return; const kohe = rahulik.matches; let enne = performance.now(); cancelAnimationFrame(kasvamas);
  const samm = t => { const d = kohe ? 1 : Math.max(0, Math.min(.06, (t - enne) / 850)); enne = t; let pooleli = false; const poole = (v, siht) => { const u = v < siht ? Math.min(siht, v + d) : Math.max(siht, v - d); if (u !== siht) pooleli = true; return u; }; for (const r of RAJAD) { r.f = poole(r.f, r.a <= aasta ? 1 : 0); r.o = poole(r.o, r.b <= aasta ? 1 : 0); } rajadKaardile(); if (pooleli) kasvamas = requestAnimationFrame(samm); }; samm(enne);
}
const aastale = a => { if (aasta === a) return; aasta = a; for (const r of RAJAD) if (aasta === NYYD && r.a === Infinity) r.f = 1; kasva(); tosta(); };
/** Uus ajariba päises; vana kuulajad kaovad koos temaga. `null` peidab riba. */
function uusRiba(s) { riba?.peata(); const e = $('ajad').cloneNode(false); $('ajad').replaceWith(e); e.hidden = $('syndmus').hidden = !s; e.removeAttribute('style'); e.classList.toggle('soiduriba', !!soit); riba = s && ajariba(s); nupud(); }
const koduRiba = () => { if (soit || valik !== null || siin || valitud !== null) return; uusRiba({ min: ALGUS_AASTA, max: NYYD, v: aasta, nimi: 'Year', tekst: v => v === NYYD ? 'Today' : `${v}`, silt: v => v === NYYD ? 'Today' : `${v}`, margid: [...[1870, 1900, 1930, 1960, 1990].map(v => [v, `${v}`]), [NYYD, 'Today']], mangi: rahulik.matches ? 0 : 6, muutus: v => { aastale(v); aastaTekst(); } }); aastaTekst(); };

/* Sõit: rong läheb mööda liini, kaart tuleb järele ja all on soovi korral 1930. aastate kaart */
const jaamaNimi = s => s.replace(/\s*(laiarööp|kitsarööp|raudt|raute|teivas|jaama|jaam).*$/i, '');
function soiduks(n) {
  const l = LIINID[n], t = l.tee, J = K.map((r, i) => ({ i, r })).filter(({ r }) => r[R] === 0 && r[LISA]?.L?.includes(n)).map(({ i, r }) => ({ i, nimi: jaamaNimi(r[NIMI]), koht: t.lahim(r[X], r[Y]) })).filter(j => j.nimi && j.koht[0] < 900).map(({ i, nimi, koht }) => ({ i, nimi, s: koht[1] })).sort((a, b) => a.s - b.s), V = [], [A, B] = [l.n.split('–')[0], LUGU[l.n].lopp || l.n.split('–').at(-1)], on = n => V.some(j => j.nimi.startsWith(n));
  for (const j of J) { const e = V.at(-1); if (e && (e.nimi === j.nimi || j.s - e.s < 500)) { if (K[j.i][LISA].mh && !K[e.i][LISA].mh) e.i = j.i; } else V.push(j); }
  if (!V.length || V[0].s > 1500) V.unshift({ i: -1, nimi: A, s: 0 }); if (t.pikk - V.at(-1).s > 1500) V.push({ i: -1, nimi: B, s: t.pikk }); V[0].s = 0; V.at(-1).s = t.pikk; if (!on(A)) V[0].nimi = A; if (!on(B)) V.at(-1).nimi = B;
  const aeg = Math.max(18, Math.min(60, t.pikk / 1000 * .62)), km = Math.round(t.pikk / 100) / 10; soit = { n, t, J: V, s: 0, siht: 0, jargib: true, sees: false, suum: Math.max(10.9, Math.min(12.6, Math.log2(40660 / (t.pikk / aeg / 135)))), kaib: 0, jaam: -1 };
  uusRiba({ min: 0, max: km, samm: .1, v: 0, nimi: 'Position of the train', tekst: v => `${nf(v, 1)} km`, silt: v => v <= 0 ? V[0].nimi : v >= km ? V.at(-1).nimi : `${Math.round(v)} km`, margid: [[0, V[0].nimi], [km, V.at(-1).nimi]], mangi: rahulik.matches ? 0 : km / aeg, muutus: v => { if (!soit) return; soit.siht = v / km * t.pikk; if (!riba?.kaib()) soit.jargib = true; soida(); } });
  $('syndmus').hidden = true; rong?.sea(t, 0); m?.triggerRepaint(); if (rong && vanal) { vanaEtte(t); eelda(soit); }
}
/** Suur nupp päises ütleb alati sõnadega, mida ta teeb: avalehel valib raudtee, raudteel paneb rongi sõitma või peatab selle. */
const NUPUPILT = { rong: '<path fill-rule="evenodd" d="M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3l2 3h-2.4l-1.3-2H8.7l-1.3 2H5l2-3a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zm-.5 3v5h11V6zM8 13.2a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6zm8 0a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"/>', soida: '<path d="M7 4.5v15l12.5-7.5z"/>', peata: '<path d="M6.5 5h4v14h-4zm7 0h4v14h-4z"/>', uuesti: '<path d="M12 5V1.5L6.5 6.5 12 11.5V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z"/>' };
let nupuseis = '';
function nupud() {
  const q = soit, kaib = q && (q.ootel || riba?.kaib()), N = !q ? valik === null && !siin && valitud === null ? [['vali', 'rong', 'Ride the train']] : [] : kaib ? [['peata', 'peata', 'Stop the train']] : q.t.pikk - q.siht < 30 ? [['uuesti', 'uuesti', 'Ride again'], ['vali', 'rong', 'Another railway']] : rahulik.matches ? [['jaama', 'soida', 'To the next station']] : [['soida', 'soida', q.siht ? 'Continue the ride' : 'Ride the train']];
  const e = $('soidunupud'), seis = N.join(); if (seis === nupuseis) return; nupuseis = seis; const fookus = e.contains(document.activeElement); e.hidden = !N.length;
  e.innerHTML = N.map(([s, p, t], i) => `<button type="button" class="nupp${i ? ' vaikne' : ''}" data-s="${s}"><svg viewBox="0 0 24 24" aria-hidden="true">${NUPUPILT[p]}</svg>${t}</button>`).join(''); if (fookus) e.querySelector('button')?.focus({ preventScroll: true });
}
/** Enne sõitu läheb kaart rongi juurde, siis rong väljub. */
function soiduta(s) {
  const q = soit; if (s === 'vali') return valiRaudtee(); if (!q) return; if (s === 'peata') { q.ootel = false; riba.peata(); return nupud(); }
  if (s === 'uuesti') { q.s = q.siht = 0; riba.sea(0); if (rahulik.matches) { q.jargib = true; return nupud(); } } if (s === 'jaama') { q.jargib = true; return riba.sea((q.J.find(j => j.s > q.siht + 120) || q.J.at(-1)).s / 1000); }
  const valja = () => { q.ootel = false; q.uus = 1; q.jargib = true; riba.mangi(); nupud(); }; if (!m || !rong) return valja(); if (q.jargib && q.uus && s !== 'uuesti') return valja();
  if (!q.sees) { q.sees = true; leheKoht(0); tosta(); } q.ootel = true; nupud(); m.easeTo({ center: LEST.ll(...q.t.koht(q.s)), zoom: q.uus ? m.getZoom() : q.suum, padding: varu(0), duration: 1500 }); m.once('moveend', () => { if (soit === q && q.ootel) valja(); });
}
$('soidunupud').addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-s]'); if (b) soiduta(b.dataset.s); });
/** Raudteede loend: valitud raudteel hakkab rong kohe sõitma. */
function valiRaudtee() {
  let d = $('raudteeaken'); if (!d) {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="raudteeaken" class="vallad raudteevalik" aria-labelledby="raudteeaken-p"><div class="vallad-pea"><h2 id="raudteeaken-p" tabindex="-1">Choose a railway</h2><button type="button" class="sulge" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="vallad-keri">${liiniRead(nimega())}</div></dialog>`);
    d = $('raudteeaken'); d.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-l]'); if (!b) { if (e.target === d || e.target.closest('.sulge')) d.close(); return; } d.close(); liin(+b.dataset.l); soiduta(rahulik.matches ? 'jaama' : 'soida'); });
  }
  d.showModal(); d.querySelector('h2').focus(); d.querySelector('.vallad-keri').scrollTop = 0;
}
const jaamTekstiks = () => { nupud(); const { J, s, t, n } = soit, e = $('alapealkiri'), l = LUGU[LIINID[n].n]; if (s < 30 && !riba?.kaib()) { e.textContent = `${l.a}, ${l.km} km`; return; } const i = Math.max(0, J.findLastIndex(j => j.s <= s + 150)), uus = J[i]; if (t.pikk - s < 30) e.innerHTML = `<b>${J.at(-1).nimi}</b>, last stop`; else e.innerHTML = s - uus.s < 900 && uus.s ? `Station: <b>${uus.nimi}</b>` : `Next station: <b>${J[i + 1].nimi}</b>`; if (soit.jaam !== i) { soit.jaam = i; for (const b of document.querySelectorAll('.rongipeatused li')) b.classList.toggle('on', +b.dataset.j === i); jaamapilt(uus); } };
/** Jaama väike pilt: foto või kui vaba fotot ei ole, siis tänane vaade ülalt. */
const jaamaFoto = (r, x, y, w = 464, h = 316) => r?.[LISA]?.mh ? pisipilt(r[LISA].p, r[LISA].mh) : maapilt(x ?? r[X], y ?? r[Y], false, 500, w, h);
/** Kui rong jõuab jaama, tuleb selle pilt korraks kaardile. Järgmise jaama oma laeme juba ette. */
function jaamapilt(j) {
  const e = $('jaamapilt'), { J, t } = soit, pilt = j => { const r = K[j.i]; return [jaamaFoto(r, ...t.koht(j.s)), !r?.[LISA]?.mh]; }, edasi = J[J.indexOf(j) + 1]; clearTimeout(soit.pildiaeg); if (!soit.s) { e.classList.remove('on'); return; } if (edasi) new Image().src = pilt(edasi)[0];
  const naita = (url, ylalt) => { const p = new Image(); p.onload = () => { if (soit?.J[soit.jaam] !== j) return; e.innerHTML = `<img src="${p.src}" alt=""><b>${esc(j.nimi)}</b>${ylalt ? '<small>Today from above</small>' : ''}`; e.onclick = () => { if (j.i >= 0) vali(j.i); }; e.classList.add('on'); soit.pildiaeg = setTimeout(() => e.classList.remove('on'), 6000); }; p.onerror = () => { if (!ylalt) naita(maapilt(...t.koht(j.s), false, 500, 464, 316), true); }; p.src = url; }; naita(...pilt(j));
}
function soida() {
  const q = soit; if (!m || !rong || !q) return; if (!q.sees) { q.sees = true; leheKoht(0); tosta(); } if (q.kaib) return; let enne = performance.now(), ees = -1e9; q.kaib = 1;
  const samm = a => {
    if (soit !== q) return; const d = Math.max(0, Math.min(.1, (a - enne) / 1000)); enne = a; const vahe = q.siht - q.s, kohe = rahulik.matches || Math.abs(vahe) < 2; q.s = kohe ? q.siht : q.s + vahe * (1 - Math.exp(-d * 7)); const liigub = Math.abs(vahe) > 2; let suumib = false; rong.sea(q.t, q.s);
    const toss = rong.suits(d, liigub && !rahulik.matches); if (q.jargib) { const z = m.getZoom(), dz = q.uus === undefined ? q.suum - z : 0; suumib = Math.abs(dz) > .01; if (!suumib) q.uus = 1; m.jumpTo({ center: LEST.ll(...q.t.koht(q.s)), zoom: suumib ? z + dz * (rahulik.matches ? 1 : 1 - Math.exp(-d * 2.6)) : z, padding: varu(0) }); } else m.triggerRepaint();
    jaamTekstiks(); vanaKaart(); if (vanal && Math.abs(q.s - ees) > 120 * mpx()) { ees = q.s; eelda(q); } if (liigub || toss || suumib || riba?.kaib()) requestAnimationFrame(samm); else q.kaib = 0;
  }; requestAnimationFrame(samm);
}
/** Kogu liini jäme vana kaart tuleb kõige enne: selle peal saab sõit alata ka siis, kui teravamad ruudud alles laevad. */
const vanaEtte = t => { for (let s = 0; s <= t.pikk + 8000; s += 8000) { const [x, y] = t.koht(Math.min(s, t.pikk)); for (const [a, b] of [[0, 0], [-16e3, 0], [16e3, 0], [0, -12e3], [0, 12e3]]) vanaRuut(...LEST.ll(x + a, y + b), VANAALUS); } };
/** Küsib vana kaardi ruudud ette, et rong ei sõidaks tühja kohta. */
const mpx = (z = soit?.uus ? m.getZoom() : soit?.suum ?? 11) => 40660 / 2 ** z;
function eelda({ t, s, uus, suum }) { const z = vanaSuum(uus ? m.getZoom() : suum), mp = mpx(), a = (innerWidth - (lai.matches ? leht.offsetWidth : 0)) / 2 * mp, b = innerHeight / (lai.matches ? 2 : 3) * mp; for (const e of [0, 260 * mp, 520 * mp]) { const [x, y] = t.koht(Math.min(t.pikk, s + e)); for (const [i, j] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) vanaRuut(...LEST.ll(x + i * a, y + j * b), z); } }
function lopetaSoit() { if (!soit) return; clearTimeout(soit.pildiaeg); soit = null; $('jaamapilt').classList.remove('on'); rong?.peida(); vanaKaart(); }
const lahku = () => { lopetaSoit(); uusRiba(null); aastale(NYYD); };
/** 1930. aastate kaart on nähtav ainult sõidu ajal. Lähedalt on tänased kohanimed peidus, sest vanal kaardil on omad; kaugelt neid lugeda ei saa, siis on tänased nimed jälle ees. */
let vanaOn = false, vanaAlates = 0, vanaKohal = false, omadNimed = true; function vanaKaart() {
  if (!m?.getLayer('vana')) return; const on = !!soit?.sees && vanal, ootab = on && !vanaKohal && !(vanaKohal = vanaOn && performance.now() - vanaAlates > 250 && m.isSourceLoaded('vana-alus')), nimed = !on || ootab || m.getZoom() < 9.7; if (nimed !== omadNimed) { omadNimed = nimed; for (const k of SILDID) m.setLayoutProperty(k, 'visibility', nimed ? 'visible' : 'none'); } if (on === vanaOn) return; vanaOn = on; vanaAlates = performance.now(); vanaKohal = false; for (const k of ['vana-alus', 'vana']) m.setLayoutProperty(k, 'visibility', on ? 'visible' : 'none'); document.body.classList.toggle('vanal', on); tosta();
}

function liin(n) {
  const l = LIINID[n], { a, km, w, v } = LUGU[l.n], nr = ++jrk; leheKoht(1); lopetaSoit(); $('valik').hidden = true; valitud = null; nool?.remove(); koduMark?.remove(); pealkiri(liiniNimi(l), `${a}, ${km} km`); ajalukku('#' + encodeURIComponent(l.n)); valik = n; aastale(NYYD); tosta(); document.body.classList.add('koht-lahti'); soiduks(n);
  const lyhike = i => jaamaNimi(K[i][NIMI]) || nimi(K[i]), kus = new Map(K.map((r, i) => i).filter(i => K[i][LISA]?.L?.includes(n)).map(i => [i, l.tee.lahim(K[i][X], K[i][Y])[1]])), J = []; read.innerHTML = '';
  for (const i of [...kus.keys()].sort((a, b) => kus.get(a) - kus.get(b))) { const e = J.findIndex(j => lyhike(j) === lyhike(i) && Math.abs(kus.get(j) - kus.get(i)) < 900); if (e < 0) J.push(i); else if (K[i][LISA].mh && !K[J[e]][LISA].mh) J[e] = i; }   // sama jaama teine hoone ei ole uus peatus
  $('info').innerHTML = `${tagasiNool(siin ? siin.t : 'All railways', ' data-l="koik"')}${v ? fakt('rong', '#c2500f', v[0], v[1]) : ''}<h2>Map during the ride</h2><div class="kiibid" role="group" aria-label="Map during the ride"><button type="button" data-l="vana" aria-pressed="${vanal}">1930s map</button><button type="button" data-l="uus" aria-pressed="${!vanal}">Map of today</button></div><div id="viki"><p class="mut">Loading the story …</p></div>${J.length ? `<h2>Stations</h2><ol class="rongipeatused">${J.map(i => `<li data-j="${soit.J.findLastIndex(j => j.s <= kus.get(i) + 600)}"><button type="button" data-i="${i}"><b>${esc(lyhike(i))}</b><small>${esc(asukoht(K[i][KUS]))}</small><u>${nf(kus.get(i) / 1000)} km</u><span data-kaob><img src="${jaamaFoto(K[i], undefined, undefined, 176, 132)}" alt="" width="88" height="66" loading="lazy"></span></button></li>`).join('')}</ol>` : ''}`;
  viki(w).then(h => { if (nr === jrk) $('viki').innerHTML = h; }, () => { if (nr === jrk) $('viki').innerHTML = '<p class="mut">The story could not be loaded right now.</p>'; });
  liinile(); document.querySelector('.sisu').scrollTop = 0;
}
const liinile = () => { if (valik === null) return false; if (m) mahutaKohad(m, LIINID[valik].P.flat(), { padding: varu(24, true), maxZoom: 14 }); return true; };
/** Harul, millel on pärandkaardil oma lugu, on tunnuseks -1 - koha number: vajutus avab loo. */
const ots = (i, k) => { const n = k ? K.findIndex(r => r[X] === k[0] && r[Y] === k[1]) : -1; return n >= 0 ? -1 - n : i; };
const KADUNUD = '#c04a10', OLEMAS = '#2b3352', HARU = '#cf9b7d';
/** Värvid ja nähtavus selle järgi, mis liin on valitud, mis aasta on ees ja kas all on vana kaart. */
const tosta = () => {
  if (!m?.getLayer('rada')) return; const tana = aasta === NYYD ? 1 : 0, muu = vanaOn ? .25 : 1;
  m.setPaintProperty('rada', 'line-color', valik === null ? ['interpolate', ['linear'], ['get', 'o'], 0, OLEMAS, 1, KADUNUD] : ['case', ['==', ['get', 'l'], valik], '#e0500f', ['<', ['get', 'l'], 0], '#8b93ab', '#d9ad97']); m.setPaintProperty('rada', 'line-opacity', valik === null ? 1 : ['case', ['==', ['get', 'l'], valik], vanaOn ? .6 : 1, muu]);
  m.setPaintProperty('liiprid', 'line-opacity', valik === null ? ['-', 1, ['get', 'o']] : 0); m.setPaintProperty('vahe', 'line-color', valik === null ? KADUNUD : ['case', ['==', ['get', 'l'], valik], '#e0500f', '#d9ad97']);
  m.setPaintProperty('serv', 'line-opacity', vanaOn ? .35 : .95); for (const k of ['praegu', 'haru', 'haru-serv', 'haru-vahe']) m.setPaintProperty(k, 'line-opacity', tana * muu); for (const k of ['kohad', 'kohad-nimi']) if (m.getLayer(k)) m.setLayoutProperty(k, 'visibility', tana && !(vanaOn && k !== 'kohad') ? 'visible' : 'none');
  for (const k of ['liininimi', 'sihtnimi']) { m.setFilter(k, ['<=', ['get', 'a'], aasta]); m.setPaintProperty(k, 'text-color', ['case', ['<=', ['get', 'b'], aasta], '#8f3508', OLEMAS]); m.setPaintProperty(k, 'text-opacity', valik === null ? 1 : soit?.sees ? 0 : ['case', ['==', ['get', 'l'], valik], 1, .35]); } m.getSource('kohad')?.setData(punktid());
};
const algusLoend = () => `<h2>Closed railways</h2>${liiniRead(nimega())}`;
const LEHT = {
  ikoon: 'rong', varv: '#54492f', nimetus: ['railway site', 'railway sites'], raadius: 10, siia: ['vanad:1935', 'parand', 'moisad', 'vabadussoda'], juhu: 'Random story', yhes: true,
  ryhmad: [['Stations and stops', 'Station', '#5c2206'], ['Water towers', 'Water tower', '#14708f'], ['Bridges and embankments', 'Bridge or embankment', '#b0760f'], ['Other railway remains', 'Railway remains', '#6c7a89']], legendEes: [['joon', OLEMAS, 'Trains run'], ['joon', KADUNUD, 'Lost railway'], ['joon ohuke', HARU, 'Lost branch: industry, forest, army'], ['joon ohuke', '#8b93ab', 'Other tracks today']], kihid: ['sihtnimi', 'liininimi', 'vajutus'], esil: r => valik !== null && r[LISA]?.L?.includes(valik), nimedAlates: 9.5,
  enne: async () => {
    const d = await hangi('jooned.json'); LIINID = d.l.map(l => ({ n: l.n, km: l.km, P: l.j.map(punktidXY), V: l.v.map(punktidXY), k: l.k, w: l.w, p: l.p, q: l.q })); TANA = d.t.map(punktidXY);
    const rada = (l, liin, nimi, a, b, km, t0, t1, Q) => RAJAD.push({ l, liin, nimi, a, b, km, t0, t1, Q, f: 1, o: b <= NYYD ? 1 : 0 }), jupid = (R, algus = 0) => R.map(([p, v]) => { const t = teekond(p), q = { s: algus, pikk: t.pikk, S: t.S, v, G: p.map(c => LEST.ll(...c)) }; algus += t.pikk; return q; });
    d.T.forEach(r => { const P = punktidXY(r.p), Q = jupid([[P, 0]]); rada(-1, r.n, r.n, r.a, Infinity, r.km, 0, Q[0].pikk, Q); });
    LIINID.forEach((l, i) => { if (!l.n) return; const R = reas(l); l.tee = teekond(R.flatMap(([p], j) => j ? p.slice(1) : p)); const { o, km } = LUGU[l.n]; let t0 = 0; for (const [a, b, kuni, nimi = l.n] of o) { const t1 = kuni ? l.tee.lahim(...kuni)[1] : l.tee.pikk, Q = loika(jupid(R), t0, t1); rada(i, l.n, nimi, a, b, km * (t1 - t0) / l.tee.pikk, t0, t1, Q); t0 = t1; } });
  },
  algus: () => `In the 1960s narrow-gauge trains still ran to Virtsu, Mustvee, Paide and Ikla. The map shows more than ${nf(Math.floor(LIINID.reduce((s, l) => s + l.km, 0) / 100) * 100)} km of lost railways.`, algusLisa: () => { queueMicrotask(koduRiba); return algusLoend(); },
  juures: k => { const [d, l] = lahimLiin(k); return fakt('rong', '#8a3b12', vm(d), l.n ? `The ${liiniNimi(l)} (${LUGU[l.n].a}) once ran this far away.` : 'A smaller railway once ran this far away: a branch line, or one for industry or the army.') + (l.n ? `<div class="kiibid"><button type="button" data-l="${LIINID.indexOf(l)}">See this railway</button></div>` : ''); },
  /** Koha pildid: vabad fotod, siis sama koht 1930. aastate kaardil ja täna ülalt. Autor ja litsents on andmetes, et pilt ei peaks Commonsi teenust ootama. */
  vaated: (r, d) => [...(d.F || []).map(([f, h, w, k, autor, luba, y]) => { const lai = [960, 500, 330].find(v => v < w) || 330, suur = [1920, 1280].find(v => v < w) || lai; return { url: pisipilt(f, h, lai), suur: pisipilt(f, h, suur), w: lai, h: Math.round(lai * k / w), silt: y[0] === '~' ? `Around ${y.slice(1)}` : y.endsWith('s') ? `${y.slice(0, 4)}s` : y, all: `Photo: ${autor ? esc(autor) : 'author unknown'}, Wikimedia Commons, ${luba || 'public domain'}` }; }),
    { url: maapilt(r[X], r[Y], true), silt: '1930s map', all: 'Map: Land and Spatial Development Board, 1935–1939' }, { url: maapilt(r[X], r[Y], false), silt: 'Today from above', all: 'Orthophoto: Land and Spatial Development Board' }].map(x => x.h ? x : { ...x, suur: x.url, w: 960, h: 720, keskel: 1 }),
  koht: (r, d) => (d.t ? `<p class="lugu" lang="et">${esc(d.t)}</p>` : '') + (d.o ? `<div class="rohk"><p style="margin:0">${d.t ? '<strong>On site:</strong> ' : ''}<span lang="et">${esc(d.o)}</span></p></div>` : '') + (d.s ? `<p>${SEISUD[d.s]}.</p>` : '') + (d.L ? `<div class="kiibid">${d.L.map(i => `<button type="button" data-l="${i}">${liiniNimi(LIINID[i])}</button>`).join('')}</div>` : ''),
  vaatele: liinile, lingist: h => { const n = h ? LIINID.findIndex(l => l.n === h && LUGU[l.n]) : -1; if (n >= 0) liin(n); return n >= 0; }, lahkus: lahku, hoiab: () => !!soit?.sees,
  esmalt: e => { if (!soit || !rong?.tabab(e.point)) return false; soiduta(soit.ootel || riba.kaib() ? 'peata' : soit.t.pikk - soit.siht < 30 ? 'uuesti' : rahulik.matches ? 'jaama' : 'soida'); return true; },
  klikk: n => {
    if (n === 'vana' || n === 'uus') { vanal = n === 'vana'; for (const b of document.querySelectorAll('[data-l="vana"], [data-l="uus"]')) b.setAttribute('aria-pressed', (b.dataset.l === 'vana') === vanal); return vanaKaart(); }
    if (n < 0) return vali(-1 - n, { lend: false }); if (n !== 'koik') return liin(+n); valik = null; lopetaSoit(); tosta(); if (siin) umbrus(siin); else { avaleht(); m?.fitBounds(EESTI(), { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); }
  },
  kaardile: m => {
    SILDID = m.getStyle().layers.filter(l => l.type === 'symbol').map(l => l.id); const alla = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], kiht = (id, src, paint, muu = {}, enne = alla) => m.addLayer({ id, type: 'line', source: src, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint, ...muu }, enne), haru = v => ({ filter: ['step', ['zoom'], ['all', ['==', ['get', 'v'], v], ['==', ['get', 'n'], ''], ['>', ['get', 'p'], 2.5]], 8.5, ['all', ['==', ['get', 'v'], v], ['==', ['get', 'n'], '']]] });   // alla 2,5 km võrgud tulevad nähtavale lähemal
    allikas(m, 'tänased', FC(TANA.map(P => joon(P, {})))); allikas(m, 'rööpad', FC(LIINID.flatMap((l, i) => [...l.P.map((P, j) => joon(P, { l: ots(i, l.k?.[j]), n: l.n, v: 0, p: l.p?.[j] || 0 })), ...l.V.map((P, j) => joon(P, { l: ots(i, l.w?.[j]), n: l.n, v: 1, p: l.q?.[j] || 0 }))]))); allikas(m, 'rajad', FC([]));
    kiht('praegu', 'tänased', { 'line-color': '#8b93ab', 'line-width': z(6, 1, 10, 1.6, 14, 2.6) }); kiht('vajutus', 'rööpad', { 'line-width': 12, 'line-opacity': 0 }, { filter: ['step', ['zoom'], ['!=', ['get', 'n'], ''], 8.5, ['any', ['!=', ['get', 'n'], ''], ['<', ['get', 'l'], 0]]], layout: { 'line-cap': 'round', 'line-join': 'round', 'line-sort-key': ['case', ['!=', ['get', 'n'], ''], 1, 0] } });
    kiht('haru-serv', 'rööpad', { 'line-color': '#fff', 'line-width': z(6, 2.6, 10, 4.6, 14, 7) }, haru(0)); kiht('haru-vahe', 'rööpad', { 'line-color': HARU, 'line-width': z(6, 1.1, 10, 1.8, 14, 2.6), 'line-dasharray': [.1, 2.2] }, haru(1)); kiht('haru', 'rööpad', { 'line-color': HARU, 'line-width': z(6, 1.3, 10, 2.4, 14, 4.2) }, haru(0));
    vanaKaardiks(m, alla); const PARIS = ['==', ['get', 'v'], 0]; kiht('serv', 'rajad', { 'line-color': '#fff', 'line-width': z(5.5, 4.6, 8, 6.6, 11, 9, 14, 12) }, { filter: PARIS }); kiht('vahe', 'rajad', { 'line-width': z(6, 2, 10, 3, 14, 4.5), 'line-dasharray': [.1, 2.2] }, { filter: ['==', ['get', 'v'], 1] }); kiht('rada', 'rajad', { 'line-width': z(5.5, 2.5, 8, 3.8, 11, 5.4, 14, 7.6) }, { filter: PARIS });
    kiht('liiprid', 'rajad', { 'line-color': '#fff', 'line-width': z(5.5, .9, 8, 1.7, 11, 2.7, 14, 4), 'line-dasharray': [3.2, 3.2] }, { filter: PARIS, layout: { 'line-cap': 'butt', 'line-join': 'round' } });
    allikas(m, 'nimed', FC(LIINID.flatMap((l, i) => { if (!l.n) return []; const [x, y, r] = keskpaik(l.tee); return [punkt(x, y, { l: i, n: l.n, t: LUGU[l.n].a, a: LUGU[l.n].o[0][0], b: Math.max(...LUGU[l.n].o.map(o => o[1])), s: -l.km, r: r ? 1 : 0 })]; })));
    allikas(m, 'sihid', FC(SIHID.map(([liin, t, x, y, k], j) => { const i = LIINID.findIndex(l => l.n === liin), o = LUGU[liin].o; return punkt(x, y, { l: i, t, k, d: { left: [.6, 0], right: [-.6, 0], top: [0, .5], bottom: [0, -.5] }[k], a: o[0][0], b: Math.max(...o.map(o => o[1])), s: j }); })));
    m.addLayer({ id: 'sihtnimi', type: 'symbol', source: 'sihid', maxzoom: 6.8, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': z(5, 11, 6.8, 13.5), 'text-anchor': ['get', 'k'], 'text-offset': ['array', 'number', 2, ['get', 'd']], 'symbol-sort-key': ['get', 's'], 'text-padding': 1 }, paint: { 'text-halo-color': '#fff', 'text-halo-width': 2 } });
    m.addLayer({ id: 'liininimi', type: 'symbol', source: 'nimed', minzoom: 6.8, layout: { 'text-field': ['step', ['zoom'], ['get', 'n'], 7.6, ['format', ['get', 'n'], {}, '\n', {}, ['get', 't'], { 'font-scale': .86 }]], 'text-font': ['Noto Sans Bold'], 'text-size': z(7, 12.5, 11, 15), 'text-variable-anchor-offset': ['match', ['get', 'r'], 1, ['literal', ['top', [0, .8], 'bottom', [0, -.8]]], ['literal', ['left', [.9, 0], 'right', [-.9, 0]]]], 'text-justify': 'auto', 'text-max-width': 14, 'symbol-sort-key': ['get', 's'] }, paint: { 'text-halo-color': '#fff', 'text-halo-width': 2 } });
    rong = rongiks(m); if (soit) { rong.sea(soit.t, soit.s); if (vanal) { vanaEtte(soit.t); eelda(soit); } } for (const s of ['pointerdown', 'wheel']) m.getCanvasContainer().addEventListener(s, () => { if (soit) soit.jargib = false; }, { capture: true, passive: true }); m.on('zoom', vanaKaart); m.on('idle', vanaKaart); rajadKaardile(); kasva(); tosta();
  }, peal: m => { m.moveLayer('liininimi'); m.moveLayer('sihtnimi'); tosta(); }, valitud: r => { if (r) lahku(); if (valik !== null) { valik = null; lopetaSoit(); tosta(); } },
};
/** Joone osa kohast t0 kohani t1 (meetrites algusest). */
function loika(Q, t0, t1) { return Q.flatMap(q => { const a = Math.max(t0, q.s), b = Math.min(t1, q.s + q.pikk); if (b - a < 1) return []; if (a === q.s && b === q.s + q.pikk) return [q]; const koht = s => { const i = Math.max(1, q.S.findIndex(v => v >= s - q.s)), f = (s - q.s - q.S[i - 1]) / (q.S[i] - q.S[i - 1] || 1); return q.G[i - 1].map((v, j) => v + (q.G[i][j] - v) * f); }, sees = q.S.map((v, i) => i).filter(i => q.s + q.S[i] > a + 1 && q.s + q.S[i] < b - 1); return [{ s: a, pikk: b - a, v: q.v, S: [0, ...sees.map(i => q.s + q.S[i] - a), b - a], G: [koht(a), ...sees.map(i => q.G[i]), koht(b)] }]; }); }
