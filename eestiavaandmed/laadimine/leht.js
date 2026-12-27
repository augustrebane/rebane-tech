// Elektriauto laadijad: OpenStreetMap ja Tesla ametlikud andmed, hinnad võrkude avalikest hinnakirjadest
const VARV = ['#6b757b', '#9dbd36', '#5b8010', '#263b02'], TASE = ['Võimsus ei ole teada', 'Tavaline, kuni 22 kW', 'Kiire, 23–149 kW', 'Ülikiire, 150 kW ja rohkem'], KAUGE = 15000;
let D, A, B, m, valitud, kodu, koduMark, nool, kirjuta = () => {}, kiirus = 0, vork = '', kogus = 30;
/** Pistik ilma võimsuseta: tavaline Type 2 annab kuni 22 kW, teiste kohta ei tea. */
const kwOn = r => r.kw || (r.p.length && r.p.every(p => p[0] === 'Type 2') ? 22 : 0), taseOn = w => w ? w < 23 ? 1 : w < 150 ? 2 : 3 : 0, tase = r => taseOn(kwOn(r));
const nimi = r => r.v || 'Võrk ei ole teada', sent = x => nf(x * 100, 1), eur = x => x.toLocaleString('et-EE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/** Hind selles jaamas: { a: odavaim, b: kalleim, k: registreerimata kasutajale } eurot kWh kohta. Kui võimsust ei tea, siis kogu hinnakirja vahemik. */
function hind(r, kw = kwOn(r)) {
  if (r.h && (r.v === 'Tesla' || !kw || kw > 50)) return { a: r.h[0], b: r.h[1] };
  const H = A.hinnad[r.v]; if (!H) return null; const R = kw ? [H.r.find(x => kw <= x[0])] : H.r;
  return { a: Math.min(...R.map(x => x[1])), b: Math.max(...R.map(x => x[2])), k: Math.max(...R.map(x => x[3])) };
}
/** Kalleim hind on 0, kui võrk ütleb avalikult ainult öise hinna. */
const vahemik = (h, f) => !h.b ? `öösel ${f(h.a)}` : h.a === h.b ? f(h.a) : `${f(h.a)}–${f(h.b)}`;
const hinnaTekst = h => h ? `${vahemik(h, sent)} senti` : 'Hinda vaata äpist', summa = h => `${vahemik(h, x => eur(x * kogus))} €`;
const sobib = r => (!kiirus || tase(r) >= kiirus) && (!vork || r.v === vork), kaugus = (k, r) => Math.hypot(r.xy[0] - k.x, r.xy[1] - k.y);
const punktid = () => FC(D.map((r, i) => sobib(r) && punkt(...r.xy, { i, o: tase(r), n: r.v, h: hind(r) ? hinnaTekst(hind(r)) : '' })).filter(Boolean));
/** Loendi rida: paremal hind, all kaugus, võimsus ja aadress. */
const kirje = (d, r) => { const h = hind(r); return `<li><button type="button" data-i="${D.indexOf(r)}"><b>${esc(nimi(r))}</b><small>${vm(d)}${kwOn(r) ? `, ${kwOn(r)} kW` : ''}${r.a ? `<br>${esc(r.a)}` : ''}</small><u>${h ? `<strong>${h.b ? vahemik(h, sent) : sent(h.a)}</strong>${h.b ? 'senti' : 'senti öösel'}` : 'hind äpis'}</u></button></li>`; };
const kohad = (L, selgita = true) => `<ul class="kohad">${L.map(q => kirje(...q)).join('')}</ul>${selgita ? '<p class="mut">Hind on ühe kilovatt-tunni eest.</p>' : ''}`, lahimad = (k, n, v) => D.filter(r => r !== v && sobib(r)).map(r => [kaugus(k, r), r]).sort((a, b) => a[0] - b[0]).slice(0, n);
const kogused = () => `<div class="kiibid" id="kogused" role="group" aria-label="Kui palju laed">${[15, 30, 50].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === kogus}">${n} kWh</button>`).join('')}</div><p class="mut">${kogus} kWh viib auto umbes ${nf(Math.round(kogus / .2 / 10) * 10)} km kaugusele, kui see võtab 20 kWh saja kilomeetri kohta.</p>`;

/** Odavaim järjestikune aeg börsil, kui kodus laeb 11 kW laadija. */
function kodus() {
  if (!B) return ''; const t = Date.now() / 1000, L = B.read.flatMap(([, t0, v]) => v.map((h, i) => [t0 + i * 900, h])).filter(([a]) => a + 900 > t), n = Math.ceil(kogus / 11 * 4); if (L.length < n) return '';
  let s = L.slice(0, n).reduce((a, r) => a + r[1], 0), hea = [s, 0]; for (let i = n; i < L.length; i++) { s += L[i][1] - L[i - n][1]; if (s < hea[0] - 1e-6) hea = [s, i - n + 1]; }
  const Z = { timeZone: 'Europe/Tallinn' }, kell = x => new Date(x * 1000).toLocaleTimeString('et-EE', { ...Z, hour: '2-digit', minute: '2-digit' }), paev = x => new Date(x * 1000).toLocaleDateString('sv-SE', Z), a = L[hea[1]][0], x = Math.max(0, hea[0] / n / 1000 * 1.24 * kogus), millal = paev(a) === paev(t) ? 'täna' : 'homme';
  return `<h2>Kodus laadides</h2>${kogused()}<div class="rohk"><p style="margin:0"><strong>Odavaim aeg on ${millal} ${kell(a)}–${kell(a + n * 900)}.</strong> Siis maksab ${kogus} kWh börsihinnaga ${x < .01 ? 'alla ühe sendi' : `umbes ${eur(x)} €`}.</p></div><p class="mut">Arvestasime 11 kW laadijaga ja käibemaksuga. Juurde tulevad võrgutasu, muud tasud ja müüja lisatasu. <a href="../elekter/">Vaata elektri hinda</a></p>`;
}
/** Võrkude hinnad kõrvuti, odavam ees. */
function vordlus() {
  const V = Object.keys(A.hinnad), R = V.map(v => [v, ...[22, 50, 150].map(w => D.some(r => r.v === v) ? hind({ v, p: [] }, w) : null)]), T = D.filter(r => r.v === 'Tesla' && r.h); if (T.length) R.push(['Tesla', null, null, { a: Math.min(...T.map(r => r.h[0])), b: Math.max(...T.map(r => r.h[1])) }]);
  if (A.hinnad.Neste) R.find(r => r[0] === 'Neste')[1] = null; const jrk = r => { const h = r.slice(1).filter(Boolean).at(-1); return h.b || 9; };
  return `<h2>Mis maksab kilovatt-tund?</h2><div class="rohk keri"><table class="hinnad"><thead><tr><th scope="col">Senti</th><th scope="col">22 kW</th><th scope="col">50 kW</th><th scope="col">150 kW</th></tr></thead><tbody>${R.sort((a, b) => jrk(a) - jrk(b)).map(([v, ...H]) => `<tr><th scope="row">${esc(v)}</th>${H.map(h => `<td>${h ? h.b ? vahemik(h, sent) : `${sent(h.a)}<small>öösel</small>` : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mut">Hind sõltub kellaajast ja kohast. Öösel on enamasti odavam. Ilma kontota võib laadimine olla kallim. Teiste võrkude hinda näeb nende äpis.</p>`;
}
function naita(r, lend = true) {
  valitud = r; const h = hind(r), ll = LEST.ll(...r.xy), H = A.hinnad[r.v], k = { x: r.xy[0], y: r.xy[1] }; history.replaceState(null, '', `#${r.xy.join('-')}`);
  $('pealkiri').textContent = nimi(r); $('alapealkiri').textContent = [r.a, r.n && `${r.n} ${r.n === 1 ? 'laadimiskoht' : 'laadimiskohta'}`].filter(Boolean).join('. ');
  $('info').innerHTML = `<button type="button" class="tagasi" id="tagasi"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${kodu ? esc(kodu.t) : 'Kõik laadijad'}</button><div class="rohk">${h ? `<p style="margin:0"><strong class="suurarv">${summa(h)}</strong><br>maksab siin ${kogus} kWh.${h.k ? ` Ilma kontota ${eur(h.k * kogus)} €.` : ''}</p>` : `<p style="margin:0">${r.v ? 'Selle võrgu hinda meil ei ole. Vaata seda võrgu äpist.' : 'Me ei tea, kelle laadija see on. Hind ja äpp on kirjas laadija peal.'}</p>`}</div>${h ? kogused() : ''}`
    + (r.k ? '<p><strong>Ainult klientidele.</strong> Selle laadija kasutamiseks pead olema koha klient.</p>' : '')
    + (r.p.length ? `<h2>Pistikud</h2><div class="rohk keri"><table class="hinnad"><tbody>${r.p.map(([n, w]) => `<tr><th scope="row">${n}</th><td>${w ? w + ' kW' : '–'}</td><td>${h ? hinnaTekst(hind(r, w || (n === 'Type 2' ? 22 : 0))) : ''}</td></tr>`).join('')}</tbody></table></div>` : r.kw ? `<p>Võimsus kuni ${r.kw} kW.</p>` : '<p class="mut">Pistikuid ja võimsust ei ole kaardil kirjas.</p>')
    + `<div class="lingid"><a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${ll[1].toFixed(6)},${ll[0].toFixed(6)}" target="_blank" rel="noopener">${NOOL}Juhata kohale</a></div>`
    + (r.v === 'Tesla' ? `<p class="mut">Hind on Tesla ametlikest andmetest, ${kp(A.seis)}.</p>` : H && h ? `<p class="mut">Hind on võrgu <a href="${H.url}" target="_blank" rel="noopener">hinnakirjast</a>, vaatasime ${kp(H.seis)}.</p>` : '') + `<h2>Teised lähedal</h2>${kohad(lahimad(k, 4, r))}`;
  $('valik').hidden = true; document.querySelector('.sisu').scrollTop = 0; margi(lend);
}
function margi(lend) {
  if (!m) return; koduMark?.remove(); koduMark = kodu ? mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }) : null; nool?.remove(); nool = null; if (!valitud) return;
  nool = mark(m, ...valitud.xy, { ikoon: 'laadija', varv: '#f2701c', nimi: nimi(valitud), valitud: true }); if (lend) lenda(m, ...valitud.xy, Math.max(13.5, m.getZoom()));
}
/** Aadressi juures: lähimad laadijad, nende seast odavaim, ja kodus laadimine. */
function umbrus(k, vaade = true) {
  kodu = k; valitud = null; history.replaceState(null, '', '#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|'))); const L = lahimad(k, 6), O = D.filter(r => sobib(r) && hind(r)?.b && kwOn(r) && kaugus(k, r) < KAUGE).map(r => [kaugus(k, r), r]).sort((a, b) => hind(a[1]).b - hind(b[1]).b || a[0] - b[0])[0];
  $('pealkiri').textContent = k.t; $('alapealkiri').textContent = L.length ? `Lähim laadija on ${vm(L[0][0])} kaugusel.` : 'Sellise valikuga laadijaid ei ole.'; $('valik').hidden = false;
  $('info').innerHTML = (L.length ? `<h2>Lähimad laadijad</h2>${kohad(L)}` : '') + (O && O[1] !== L[0][1] ? `<h2>Odavaim kuni 15 km kaugusel</h2>${kohad([O], false)}` : '') + kodus() + vordlus(); document.querySelector('.sisu').scrollTop = 0; margi(false); if (!m || !vaade) return;
  const P = [[k.x, k.y], ...L.slice(0, 4).map(([, r]) => r.xy)], X = P.map(p => p[0]), Y = P.map(p => p[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(50), maxZoom: 14.5, duration: rahulik.matches ? 0 : 700 });
}
function algus() {
  valitud = null; $('pealkiri').textContent = 'Kus autot laadida?'; $('alapealkiri').textContent = 'Vajuta laadijale või kirjuta aadress.'; $('valik').hidden = false; const n = D.filter(sobib).length;
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">${n ? `Kaardil on ${nf(n)} ${n === 1 ? 'laadimiskoht' : 'laadimiskohta'}.${kiirus || vork ? '' : ` Vähemalt ${nf(D.filter(r => tase(r) > 1).length)} neist on kiired.`}` : 'Sellise valikuga laadijaid ei ole.'}</p></div>${vordlus()}${kodus()}`; margi(false);
}
const uuesti = () => valitud ? naita(valitud, false) : kodu ? umbrus(kodu, false) : algus();
function valikud() {
  $('kiirus').innerHTML = [[0, 'Kõik'], [2, 'Kiired'], [3, 'Ülikiired']].map(([n, t]) => `<button type="button" data-k="${n}" aria-pressed="${n === kiirus}">${t}</button>`).join('');
  const L = Object.entries(Object.groupBy ? Object.groupBy(D, r => r.v) : D.reduce((o, r) => ((o[r.v] ||= []).push(r), o), {})).filter(([v, R]) => v && R.length > 1).sort((a, b) => b[1].length - a[1].length);
  $('vork').innerHTML = `<option value="">Kõik võrgud</option>${L.map(([v, R]) => `<option value="${esc(v)}">${esc(v)} (${R.length})</option>`).join('')}`;
  const muutus = () => { for (const b of $('kiirus').children) b.setAttribute('aria-pressed', +b.dataset.k === kiirus); if (m?.getSource('laadijad')) allikas(m, 'laadijad', punktid()); if (kodu) umbrus(kodu); else algus(); };
  $('kiirus').onclick = e => { if (e.target.dataset.k) { kiirus = +e.target.dataset.k; muutus(); } }; $('vork').onchange = e => { vork = e.target.value; muutus(); };
}
(async () => {
  try { [A, B] = await Promise.all([andmed('laadimine'), andmed('elekter').catch(() => null)]); } catch (e) { return viga($('info'), e); } D = A.read;
  $('seis').textContent = `Andmed uuendatud ${kp(A.seis)}.`; $('hinnalehed').innerHTML = Object.entries(A.hinnad).map(([v, h]) => `<a href="${h.url}" target="_blank" rel="noopener">${esc(v)}</a>`).join(', '); valikud(); algus();
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); umbrus(k); }); $('otsi').parentNode.querySelector('.tyhjaks').addEventListener('click', () => { kodu = null; algus(); });
  $('info').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) return naita(D[+b.dataset.i]); if (b.id === 'tagasi') { if (kodu) return umbrus(kodu); history.replaceState(null, '', location.pathname); return algus(); }
    if (b.dataset.n) { kogus = +b.dataset.n; const s = document.querySelector('.sisu'), y = s.scrollTop; uuesti(); s.scrollTop = y; document.querySelector(`#kogused [data-n="${kogus}"]`)?.focus({ preventScroll: true }); }
  };
  const h = decodeURIComponent(location.hash.slice(1)).split('|'); if (+h[1] && +h[2]) { kirjuta(h[0]); umbrus({ t: h[0], x: +h[1], y: +h[2] }); } else { const r = D.find(r => r.xy.join('-') === h[0]); if (r) naita(r); }
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); umbrus(k); });
  m = await avaKaart({ asukoht: siit }); allikas(m, 'laadijad', punktid());
  m.addLayer({ id: 'laadijad', type: 'circle', source: 'laadijad', layout: { 'circle-sort-key': ['get', 'o'] }, paint: { 'circle-color': ['match', ['get', 'o'], 1, VARV[1], 2, VARV[2], 3, VARV[3], VARV[0]], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, ['+', 3.5, ['*', .9, ['get', 'o']]], 12, ['+', 7, ['*', 1.6, ['get', 'o']]]], 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.8 } });
  m.addLayer({ id: 'laadijad-nimi', type: 'symbol', source: 'laadijad', minzoom: 11, layout: { 'text-field': ['case', ['==', ['get', 'h'], ''], ['get', 'n'], ['format', ['get', 'n'], { 'font-scale': .92 }, '\n', {}, ['get', 'h'], { 'font-scale': 1.08 }]], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-offset': [0, .95], 'text-anchor': 'top', 'text-max-width': 9 }, paint: { 'text-color': '#33480a', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt', VARV[3], TASE[3]], ['punkt', VARV[2], TASE[2]], ['punkt', VARV[1], TASE[1]], ['punkt vaike', VARV[0], TASE[0]], ['laadija', '#f2701c', 'Valitud laadija'], ['kodu', '#f2701c', 'Sinu valitud koht']]);
  osutab(m, 'laadijad'); m.on('click', e => { const f = vajutatud(m, e.point, ['laadijad']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); leheKoht(1); naita(D[f.properties.i]); });
  if (valitud) margi(true); else if (kodu) umbrus(kodu); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
