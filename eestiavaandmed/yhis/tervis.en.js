// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tervise lehtede ühised osad: aastate graafik, read tulbaga ja maakondade kaart
/** Maakondade nimed sellisena, nagu neid lehel näidatakse. */
const MAAKOND = { Harju: 'Harju County', Hiiu: 'Hiiu County', 'Ida-Viru': 'Ida-Viru County', 'Jõgeva': 'Jõgeva County', 'Järva': 'Järva County', 'Lääne': 'Lääne County', 'Lääne-Viru': 'Lääne-Viru County', 'Põlva': 'Põlva County', 'Pärnu': 'Pärnu County', Rapla: 'Rapla County', Saare: 'Saare County', Tartu: 'Tartu County', Valga: 'Valga County', Viljandi: 'Viljandi County', 'Võru': 'Võru County' };
const komaga = v => nf(Math.round(v * 10) / 10, 1);
/** Tulp iga aasta kohta. Sõrme või hiirega üle libistades näitab rida graafiku kohal selle aasta arvu. `loe(v)`: arv koos ühikuga; `esile`: aasta, mis on alguses valitud. */
function aastagraaf(el, { algus, V, nimi, loe, esile = algus + V.length - 1, vali }) {
  const mx = Math.max(...V, 1), n = V.length, w = 320 / n, a1 = algus + n - 1, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), rida = i => `<b>${algus + i}</b> ${V[i] === null ? 'no data' : loe(V[i])}`;
  svg.setAttribute('viewBox', '0 0 320 98'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', nimi);
  svg.innerHTML = V.map((v, i) => { const h = v ? Math.max(2, v / mx * 78) : 0; return `<g tabindex="${algus + i === esile ? 0 : -1}" role="img" aria-label="${algus + i}: ${V[i] === null ? 'no data' : loe(V[i])}" data-i="${i}"><rect class="pind" x="${i * w}" y="0" width="${w}" height="80"/><rect class="tulp" x="${i * w + w * .13}" y="${80 - h}" width="${w * .74}" height="${h}" rx="${Math.min(2.5, w * .3)}"/></g>`; }).join('') + `<text x="0" y="95">${algus}</text><text x="320" y="95" text-anchor="end">${a1}</text>`;
  const loeb = document.createElement('p'); loeb.className = 'loeb'; const naita = i => { loeb.innerHTML = rida(i); for (const g of svg.querySelectorAll('g')) g.classList.toggle('sees', +g.dataset.i === i); };
  el.classList.add('aastagraaf'); el.replaceChildren(loeb, svg); naita(esile - algus); libista(svg, g => naita(g ? +g.dataset.i : esile - algus)); if (vali) svg.addEventListener('click', e => { const g = e.target.closest('g'); if (g) vali(algus + +g.dataset.i); });
}
/** Vajutatavad read tulbaga: [väärtus, nimi, tekst, tunnus]. */
const tulbaread = (L, voti, on) => { const mx = Math.max(...L.map(r => r[0])) || 1; return `<ul class="maakonnad jaamad tervisread">${L.map(([v, n, t, i]) => `<li><button type="button" data-${voti}="${i}"${on === undefined ? '' : ` aria-pressed="${on === i}"`}><span>${n}</span><i style="--p:${v / mx * 100}%"></i><b>${t}</b></button></li>`).join('')}</ul>`; };
/** Faktid ridadena: [nimi, väärtus]. */
const faktid = L => `<ul class="faktid">${L.map(([a, b]) => `<li><span>${a}</span><b>${b}</b></li>`).join('')}</ul>`;

/* ---- Maakondade kaart ---- */
let MKD; const laeMaakonnad = async () => { MKD = await hangi('../yhis/maakonnad.json'); };
/** Värvid kahe otsa vahel: `u` on 0–1. */
const segu = (a, b, u) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
const aste = (S, u) => { u = Math.min(1, Math.max(0, u)) * (S.length - 1); const i = Math.min(S.length - 2, u | 0); return segu(S[i], S[i + 1], u - i); };
const mkKoht = i => [360000 + MKD.kesk[i][0] * 100, 6370000 + MKD.kesk[i][1] * 100];
/** Lisab kihid; `kihid.varv(L)` saab iga maakonna kohta [värv, tekst], `kihid.on(i)` joonistab valitud maakonna ümber serva. */
function maakonnakaart(m, { tekst = '#fff', aar = 'rgba(9,14,44,.9)', serv = 'rgba(9,13,38,.75)', valitud = '#fff', kate = .82 } = {}) {
  const N = nimedeAlla(m), kujud = MKD.k.map(K => ({ type: 'MultiPolygon', coordinates: K.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push(LEST.ll(360000 + (x += q[i]) * 100, 6370000 + (y += q[i + 1]) * 100)); r.push(r[0]); return [r]; }) }));
  allikas(m, 'mk', FC([])); allikas(m, 'mkon', FC([])); allikas(m, 'mknimi', FC([]));
  m.addLayer({ id: 'mk', type: 'fill', source: 'mk', paint: { 'fill-color': ['get', 'v'], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 8, kate, 11, .3] } }, N); m.addLayer({ id: 'mkserv', type: 'line', source: 'mk', paint: { 'line-color': serv, 'line-width': 1.4 } }, N); m.addLayer({ id: 'mkon', type: 'line', source: 'mkon', layout: { 'line-join': 'round' }, paint: { 'line-color': valitud, 'line-width': 3.5 } }, N);
  m.addLayer({ id: 'mknimi', type: 'symbol', source: 'mknimi', layout: { 'text-field': ['step', ['zoom'], ['get', 't'], 6.6, ['format', ['get', 't'], {}, '\n', {}, ['get', 'n'], { 'font-scale': .62 }]], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 5.5, 12, 7, 19, 9, 24], 'text-allow-overlap': true, 'text-line-height': 1.1 }, paint: { 'text-color': tekst, 'text-halo-color': aar, 'text-halo-width': 1.6 } });
  for (const l of m.getStyle().layers) if (/^label_/.test(l.id)) m.setLayerZoomRange(l.id, Math.max(l.minzoom ?? 0, 7.6), l.maxzoom ?? 24); osutab(m, 'mk');      // linnade nimed tulevad siis, kui maakonna arv neid enam ei kata
  return { varv: L => { allikas(m, 'mk', FC(kujud.map((g, i) => ({ type: 'Feature', properties: { i, v: L[i][0] }, geometry: g })))); allikas(m, 'mknimi', FC(MKD.mk.map((n, i) => punkt(...mkKoht(i), { t: L[i][1], n: MAAKOND[n] })))); }, on: i => allikas(m, 'mkon', FC(i >= 0 ? [{ type: 'Feature', properties: {}, geometry: kujud[i] }] : [])) };
}
/** Mis maakonnas punkt on: piiride järgi, mere kohal lähim keskkoht. */
const mkNumber = k => {
  const X = (k.x - 360000) / 100, Y = (k.y - 6370000) / 100, sees = q => { let x, y, on = false; const P = []; for (let i = 0, a = 0, b = 0; i < q.length; i += 2) P.push([a += q[i], b += q[i + 1]]); [x, y] = P.at(-1); for (const [a, b] of P) { if ((b > Y) !== (y > Y) && X < (x - a) * (Y - b) / (y - b) + a) on = !on; x = a; y = b; } return on; };
  const n = MKD.k.findIndex(K => K.some(sees)); return n >= 0 ? n : MKD.kesk.map((_, i) => [Math.hypot(mkKoht(i)[0] - k.x, mkKoht(i)[1] - k.y), i]).sort((a, b) => a[0] - b[0])[0][1];
};
