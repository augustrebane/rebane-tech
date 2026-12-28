// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kodu ümbrus: ühistranspordi liinid (vaheleht „Transport“) ja majade vanus kaardil (vaheleht „Maja ja hind“). Mõlemad andmed laeb alles siis, kui vaheleht avatakse
/* ---- Liinid ---- */
const LIINID = { t: ['Tram', '#d24610', '#ff8a5c'], k: ['Trolleybus', '#0064d7', '#6fa8ff'], b: ['Bus', '#1c7c54', '#4fbf8b'], r: ['Train', '#2f3a40', '#c9d4d9'], l: ['Ship', '#0b6e84', '#5cc4d8'] };
let LI = null, liin = null, liine = 8; const jooned = new Map(), summad = v => { let s = 0; return v.map(d => s += d); }, liinOn = r => liin && r.liinid?.find(g => g.k === liin.k), kell = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`;
/** Kõik liinid korraga mällu; iga liin on teekond ühest otsast teise. */
const laeLiinid = async () => { if (LI) return LI; const d = await andmed('liinid'), P = []; for (let i = 0; i < d.peatused.length; i += 3) P.push(d.peatused.slice(i, i + 3)); return LI = { paev: d.paev, nimed: d.nimed, P, L: d.liinid.map(([nr, liik, siht, v, p, m, j]) => ({ nr, liik, siht, v, p: summad(p), m, j })) }; };
/** Liinid, millele saab kuni 1 km kauguselt peale. Kui nii lähedal ühtegi ei ole, siis lähima peatuse liinid. */
function kohaLiinid(a) {
  const D = LI.P.map(([x, y]) => Math.hypot(x - a.x, y - a.y)), vali = R => { const G = new Map(); for (const l of LI.L) {
    let k = -1; for (let i = 0; i < l.p.length - 1; i++) if (D[l.p[i]] <= R && (k < 0 || D[l.p[i]] < D[l.p[k]])) k = i; if (k < 0) continue; // viimasest peatusest enam edasi ei saa
    const v = l.nr + '|' + l.liik, g = G.get(v) || { k: v, nr: l.nr, liik: l.liik, S: new Map() }, s = g.S.get(l.siht) || { siht: l.siht, V: [] }, m = summad(l.m); s.V.push({ l, k, m, d: D[l.p[k]], t: summad(l.v).map(t => t + m[k]) }); g.S.set(l.siht, s); G.set(v, g);
  } return G; }; let G = vali(1000); if (!G.size) G = vali(Math.min(12000, Math.min(...D) + 60));
  return [...G.values()].map(g => { const S = [...g.S.values()].map(s => { s.V.sort((p, q) => q.t.length - p.t.length || p.d - q.d); return { ...s, ...s.V[0], t: s.V.flatMap(v => v.t).sort((p, q) => p - q) }; }).sort((p, q) => q.t.length - p.t.length); return { ...g, S, n: Math.max(...S.map(s => s.t.length)), d: Math.min(...S.map(s => s.d)) }; }).sort((p, q) => q.n - p.n || p.d - q.d);
}
/** Kui tihti päeval sõidab: kella 7–19 keskmine vahe, harvem liin väljumiste arvuga. */
const tihedus = t => { const P = t.filter(m => m >= 420 && m < 1140).length; return P >= 13 ? [`${Math.max(1, Math.round(720 / P))} min`, 'between departures'] : [nf(t.length), t.length === 1 ? 'departure a day' : 'departures a day']; };
const liiniMark = g => `<i class="liin" style="--c:${LIINID[g.liik][1]};--o:${LIINID[g.liik][2]}" aria-label="${LIINID[g.liik][0]} ${esc(g.nr)}">${esc(g.nr)}</i>`;
const liiniPeatus = s => LI.nimed[LI.P[s.l.p[s.k]][2]];
function liinideOsa(r) {
  if (r.liinid === null) return '<h2>Lines</h2><p class="mut">Could not load the lines right now.</p>'; if (!r.liinid) return '<h2>Lines</h2><p class="mut">Loading lines …</p>'; if (!r.liinid.length) return ''; const L = r.liinid;
  return `<h2>Lines and where they go</h2><ul class="kohad liinid">${L.slice(0, liine).map(g => { const [a, b] = tihedus(g.S[0].t); return `<li><button type="button" data-liin="${esc(g.k)}">${liiniMark(g)}<span>${g.S.slice(0, 2).map(s => `<b>→ ${esc(s.siht)}</b>`).join('')}<small>${esc(liiniPeatus(g.S[0]))}, ${vm(g.d)}</small></span><u><strong>${a}</strong>${b}</u></button></li>`; }).join('')}</ul>${L.length > liine ? `<button type="button" class="nupp vaikne laius" data-liine>Show more, ${mitu(L.length, 'liin', 'liini')} in total</button>` : ''}`;
}
/** Üks liin: millal sõidab ja kuhu jõuab. */
function liiniVaade(r) {
  const g = liinOn(r), s = g.S[Math.min(liin.s, g.S.length - 1)], [a, b] = tihedus(s.t), P = s.l.p.slice(s.k).map((p, i) => [LI.nimed[LI.P[p][2]], s.m[s.k + i] - s.m[s.k]]), peidus = P.length > 14 && !liin.koik;
  return `<button type="button" class="tagasi" data-liinid><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>All lines</button><h2 class="liinipea">${liiniMark(g)}<span>→ ${esc(s.siht)}</span></h2>${g.S.length > 1 ? `<div class="kiibid" role="group" aria-label="Direction">${g.S.slice(0, 5).map((q, i) => `<button type="button" data-siht="${i}" aria-pressed="${q === s}">${esc(q.siht)}</button>`).join('')}</div>` : ''}`
    + vastus(`${a} ${b}`, `From ${esc(liiniPeatus(s))}, ${vm(s.d)}${jalgsi(s.d)}. On weekdays the first is at ${kell(s.t[0])} and the last at ${kell(s.t.at(-1))}, ${nf(s.t.length)} in total.`)
    + `<h2>Where it takes you</h2><ol class="teekond" style="--c:${LIINID[g.liik][1]};--o:${LIINID[g.liik][2]}">${P.map(([n, m], i) => peidus && i > 10 && i < P.length - 1 ? '' : `<li data-p="${i}"><b>${esc(n)}</b><u>${i ? `${m} min` : 'here'}</u></li>`).join('')}</ol>${peidus ? '<button type="button" class="nupp vaikne laius" data-koikpeatused>Show all stops</button>' : ''}<p class="mut">Timetable of an ordinary weekday, ${kp(LI.paev)}. Some departures may take a slightly different route.</p>`;
}
/** Liini joon kaardil. Kui joonefaili ei saa või see on teisest päevast, ühendame peatused. */
async function liiniJoon(l) {
  const [f, i] = l.j; if (!jooned.has(f)) jooned.set(f, andmed('liinijoon-' + f).then(d => d.paev === LI.paev ? d.jooned : null, () => null)); const J = (await jooned.get(f))?.[i]; if (!J) return l.p.map(p => LI.P[p].slice(0, 2));
  const R = []; let x = 0, y = 0; for (let k = 0; k < J.length; k += 2) R.push([x += J[k], y += J[k + 1]]); return R;
}
let liiniJrk = 0;
async function liinidKaardile(r, lend) {
  const nr = ++liiniJrk; if (!m) return; if (jagu !== 'transport' || !r.liinid) { allikas(m, 'liin', FC([])); allikas(m, 'liinipeatus', FC([])); return; }
  const g = liinOn(r), T = g ? [[g, g.S[Math.min(liin.s, g.S.length - 1)]]] : r.liinid.slice(0, liine).flatMap(q => q.S.slice(0, 1).map(s => [q, s])).reverse(), J = await Promise.all(T.map(([, s]) => liiniJoon(s.l))); if (nr !== liiniJrk || r !== nyyd) return;
  allikas(m, 'liin', FC(T.map(([q], i) => joon(J[i], { k: q.k, v: LIINID[q.liik][1], nr: q.nr, uks: g ? 1 : 0 })))); if (!g) return allikas(m, 'liinipeatus', FC([]));
  const s = T[0][1], P = s.l.p.map(p => LI.P[p]); allikas(m, 'liinipeatus', FC(P.map(([x, y, n], i) => punkt(x, y, { v: LIINID[g.liik][1], t: LI.nimed[n], nr: i - s.k, ots: i === P.length - 1 || i === s.k ? 1 : 0, enne: i < s.k ? 1 : 0 }))));
  if (lend) { const Q = P.slice(s.k), X = [siin.x, ...Q.map(p => p[0])], Y = [siin.y, ...Q.map(p => p[1])]; m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(lai.matches ? 60 : 24, true), maxZoom: 15, duration: rahulik.matches ? 0 : 700 }); }
}
async function liinid(r) { if (r.liinid !== undefined || r.laebLiine) return; r.laebLiine = true; try { await laeLiinid(); r.liinid = kohaLiinid(r.a); } catch (e) { console.warn(e); r.liinid = null; } if (r === nyyd && jagu === 'transport') { joonista(); kaart(false); } }
function avaLiin(k, s = 0) { liin = k ? { k, s } : null; joonista(true); kaart(!k); if (k) { leheKoht(1); liinidKaardile(nyyd, true); } }

/* ---- Majade vanus ---- */
/** Viis ajajärku kaheksast hinnareast: [esimene rida, viimane rida, nimi, värv]. Vanem on heledam ja soojem, uuem tumedam ja sinisem. */
const AJAD = [[0, 0, 'Before 1940', '#eeb02a'], [1, 1, '1940–1970', '#e2623d'], [2, 2, '1971–1990', '#b0308a'], [3, 4, '1991–2010', '#6a42b8'], [5, 7, 'After 2010', '#1f2f6b']], ajaVarv = j => AJAD.find(a => j <= a[1])[3];
async function vanused(r) {
  if (r.majad !== undefined || r.laebMaju) return; r.laebMaju = true; const { x, y } = r.a, R = 1000;
  try {
    await laeTaide();
    const F = await wfs(HOONED, [...LEST.ll(x - R, y - R), ...LEST.ll(x + R, y + R)], { propertyName: 'ehr_gid,esmane_kasutus,taisaadress,kaos_nimetus_peamine,kaos_kood_peamine,max_korruste_arv,shape', count: 6000 }, 25000);
    r.majad = F.map(f => { const p = f.properties, a = +p.esmane_kasutus, o = (p.taisaadress || '').split(', '), K = f.geometry && (f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates[0])[0]; if (!K || !/^11/.test(p.kaos_kood_peamine || '') || !(a > 1200 && a <= AASTA_NYYD) || taideAasta(a, o)) return null;
      const [mx, my] = LEST.xy(K.reduce((s, c) => s + c[0], 0) / K.length, K.reduce((s, c) => s + c[1], 0) / K.length), d = Math.hypot(mx - x, my - y), j = vanus(a); return d > R ? null : { kood: parseInt(p.ehr_gid), n: o.at(-1), a, j: j < 0 ? 7 : j, liik: liigiNimi(p.kaos_nimetus_peamine), k: +p.max_korruste_arv || 0, x: mx, y: my, d, g: f.geometry }; }).filter(Boolean);
  } catch (e) { console.warn(e); r.majad = null; } if (r === nyyd && jagu === 'maja') { joonista(); kaart(false); }
}
const majaTekst = (z, r) => { const h = r.hind?.korter?.v[z.j]; return `${z.n}: ${z.a}. ${z.liik}${z.k > 1 ? `, ${nf(z.k)} storeys` : ''}.${h ? ` In a building of this age a flat costs ${nf(h)} € per square metre here.` : ''}`; };
/** Asumi keskpunkt ja korteri hind; ainult Tallinnas ja Tartus. */
const asumid = () => P.map(([n, k, v]) => { const Q = []; let x = 0, y = 0; for (let i = 0; i < v.length; i += 2) Q.push([x += v[i], y += v[i + 1]]); let s = 0, cx = 0, cy = 0; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const q = Q[j][0] * Q[i][1] - Q[i][0] * Q[j][1]; s += q; cx += (Q[j][0] + Q[i][0]) * q; cy += (Q[j][1] + Q[i][1]) * q; } return { n, h: (D?.asum[k] || D?.kov[k])?.[1], Q, x: cx / 3 / s, y: cy / 3 / s }; }).filter(a => a.h);
function majadKaardile(r) {
  const on = jagu === 'maja', M = on && r.majad || [], A = on && D && asumOn(r.a) ? asumid() : [], E = on && r.ehitus && !r.ehitus.viga ? r.ehitus : null;
  allikas(m, 'vanus', FC(M.map((z, i) => ({ type: 'Feature', properties: { i, v: ajaVarv(z.j) }, geometry: z.g }))));
  allikas(m, 'asumijoon', FC(A.map(a => joon([...a.Q, a.Q[0]])))); allikas(m, 'asuminimi', FC(A.map(a => punkt(a.x, a.y, { t: `${a.n}\n${nf(a.h)} €/m²` }))));
  allikas(m, 'tuleb', FC(E ? [...E.men.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 2, t: `Plan in progress: ${z.n}. ${z.s}.` } })), ...[...E.plaanis, ...E.pooleli].flatMap(z => z.G.map(g => ({ type: 'Feature', geometry: g, properties: { o: kohaViit(z), l: z.pool ? 1 : 0, t: ehitusTekst(z) } }))), ...E.plaanis.filter(z => z.praegu).map(z => ({ type: 'Feature', geometry: z.praegu.g, properties: { o: kohaViit(z), l: 3, v: praeguVarv(z.praegu), t: ehitusTekst(z) } }))] : []));
}
const praeguVarv = p => { const j = p.a ? vanus(p.a) : -1; return p.a ? ajaVarv(j < 0 ? 7 : j) : '#8d94a8'; }, ehitusTekst = z => `${z.pool ? 'Under construction' : 'New building planned'}: ${z.n}. ${z.s}.${z.praegu ? ` ${suurelt(praeguTekst(z.praegu))}.` : ''}`, ehitusRida = z => esc(z.s) + (z.praegu ? `<br>${esc(suurelt(praeguTekst(z.praegu)))}` : '');
/** Paneeli osa: mida siin praegu ehitatakse, mis tuleb ja mis sai just valmis. */
function ehitusOsa(r) {
  const E = r.ehitus, nupp = '<button type="button" class="nupp vaikne laius" data-jagu="tulevik">All building sites and plans</button>'; if (!E) return '<h2>What is being built here</h2><p class="mut">Checking the Building Register …</p>'; if (E.viga) return '<h2>What is being built here</h2><p class="mut">Building data is not responding right now.</p>' + nupp;
  const uued = (r.majad || []).filter(z => z.a >= AASTA_NYYD - 3).sort((p, q) => q.a - p.a || q.k - p.k || p.d - q.d).filter((z, i, L) => L.findIndex(q => q.n === z.n) === i), T = esilega([...E.pooleli.slice(0, 4), ...E.plaanis.slice(0, Math.max(2, 6 - Math.min(4, E.pooleli.length)))], [...E.pooleli, ...E.plaanis]), n = E.pooleli.length, p = E.plaanis.length;
  return `<h2>What is being built here</h2><p>${n && p ? `Within 1 km: ${nf(n)} under construction, ${nf(p)} planned.` : n ? `Within 1 km: ${nf(n)} under construction.` : p ? `Within 1 km: ${nf(p)} planned.` : 'The register shows no new buildings coming within 1 km.'}${E.veel ? ' Looking for more …' : ''}</p>`
    + (T.length ? `<ul class="kohad">${T.map(z => kirje(z, ehitusRida(z), z.pool ? '<strong class="pool">Under construction</strong>' : '<strong class="plaan">Planned</strong>')).join('')}</ul>` : '') + (E.men.length ? loend('Plans in progress', E.men, 3, '', z => kirje(z, esc(z.s))) : '') + (uued.length ? loend('Recently completed', uued, 3, '', z => kirje(z, esc(z.liik), `<strong>${z.a}</strong>`)) : '') + nupp;
}
/** Kaardikihid, mis lisatakse üks kord kaardi avamisel. */
function lisaKihid(m) {
  for (const i of ['vanus', 'asumijoon', 'asuminimi', 'tuleb', 'liin', 'liinipeatus']) allikas(m, i, FC([])); const Z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], ALL = nimedeAlla(m), valge = { 'text-halo-color': '#fff', 'text-halo-width': 2 };
  m.addLayer({ id: 'asumijoon', type: 'line', source: 'asumijoon', paint: { 'line-color': '#2b3566', 'line-width': 1, 'line-opacity': .35 } }, ALL);
  m.addLayer({ id: 'vanus', type: 'fill', source: 'vanus', paint: { 'fill-color': ['get', 'v'], 'fill-opacity': .95 } }, ALL);
  m.addLayer({ id: 'tuleb', type: 'fill', source: 'tuleb', paint: { 'fill-color': ['match', ['get', 'l'], 2, '#0b7f8c', 3, ['get', 'v'], '#12a86b'], 'fill-opacity': ['match', ['get', 'l'], 1, .9, 3, .95, 0, .05, .08] } }, ALL);
  m.addLayer({ id: 'tuleb-serv', type: 'line', source: 'tuleb', filter: ['==', ['get', 'l'], 1], paint: { 'line-color': '#0a6b45', 'line-width': Z(13, 1.2, 17, 2.5) } }, ALL);
  /* Plaanis maja on ainult katkendlik piirjoon, sest seda veel ei ole; valge joon all, et see paistaks ka vana maja peal */
  m.addLayer({ id: 'plaan-aar', type: 'line', source: 'tuleb', filter: ['==', ['get', 'l'], 0], paint: { 'line-color': '#fff', 'line-width': Z(13, 2.4, 17, 5.5) } }, ALL); m.addLayer({ id: 'plaan-serv', type: 'line', source: 'tuleb', filter: ['==', ['get', 'l'], 0], paint: { 'line-color': '#0a7a4e', 'line-width': Z(13, 1.4, 17, 3), 'line-dasharray': [2.2, 1.3] } }, ALL); m.addLayer({ id: 'tuleb-men', type: 'line', source: 'tuleb', filter: ['==', ['get', 'l'], 2], paint: { 'line-color': '#0b7f8c', 'line-width': 2, 'line-dasharray': [2, 1.6] } }, ALL);
  m.addLayer({ id: 'liin-aar', type: 'line', source: 'liin', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': ['case', ['==', ['get', 'uks'], 1], 9, 5], 'line-opacity': .9 } }, ALL); m.addLayer({ id: 'liin', type: 'line', source: 'liin', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'v'], 'line-width': ['case', ['==', ['get', 'uks'], 1], 5, 2.5] } }, ALL);
  m.addLayer({ id: 'liin-nr', type: 'symbol', source: 'liin', filter: ['==', ['get', 'uks'], 0], layout: { 'symbol-placement': 'line', 'symbol-spacing': 220, 'text-field': ['get', 'nr'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-rotation-alignment': 'viewport' }, paint: { 'text-color': ['get', 'v'], ...valge, 'text-halo-width': 3 } });
  m.addLayer({ id: 'liinipeatus', type: 'circle', source: 'liinipeatus', paint: { 'circle-radius': Z(10, ['case', ['==', ['get', 'ots'], 1], 5, 2], 14, ['case', ['==', ['get', 'ots'], 1], 7, 4.5]), 'circle-color': '#fff', 'circle-stroke-color': ['get', 'v'], 'circle-stroke-width': 2.5, 'circle-opacity': ['case', ['==', ['get', 'enne'], 1], .6, 1] } });
  m.addLayer({ id: 'liinipeatus-nimi', type: 'symbol', source: 'liinipeatus', filter: ['any', ['==', ['get', 'ots'], 1], ['==', ['get', 'enne'], 0]], layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': .9, 'symbol-sort-key': ['-', 0, ['get', 'ots']], 'text-optional': true }, paint: { 'text-color': '#1b2454', ...valge } });
  m.addLayer({ id: 'asuminimi', type: 'symbol', source: 'asuminimi', minzoom: 10.5, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': Z(11, 11, 14, 14), 'text-padding': 6 }, paint: { 'text-color': '#1b2454', ...valge } }); for (const i of ['vanus', 'tuleb', 'liin', 'liinipeatus']) osutab(m, i);
}
/** Vajutus nendel kihtidel; vastab tõene, kui siin oli midagi. */
function kihiVajutus(m, e) {
  const r = sormega.matches ? 14 : 6, L = m.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['liinipeatus', 'liin'] }), p = L.find(f => f.layer.id === 'liinipeatus'), l = L.find(f => f.layer.id === 'liin'); if (p) { hypikaken(m, p.geometry.coordinates, p.properties.t); const n = p.properties.nr; if (n >= 0) { if (!$('info').querySelector(`[data-p="${n}"]`)) liin.koik = true; esile({ peatusNr: n }); } return true; } if (l && !l.properties.uks) { avaLiin(l.properties.k); return true; } if (l) return true;
  const Q = m.queryRenderedFeatures(e.point, { layers: ['tuleb', 'vanus'] }), t = Q.filter(f => f.layer.id === 'tuleb').sort((p, q) => (p.properties.l === 2) - (q.properties.l === 2))[0], v = Q.find(f => f.layer.id === 'vanus'), f = t && t.properties.l < 2 ? t : v || t; if (!f) return false; hypikaken(m, e.lngLat, f === v ? majaTekst(nyyd.majad[v.properties.i], nyyd) : f.properties.t); esile(f === v ? nyyd.majad[v.properties.i] : KOHAD[f.properties.o]); return true;
}

/* ---- Valitud koha lisaandmed: ehitusregistrist luba, algus ja materjalid, planeeringult eesmärk ja dokumendid ---- */
const LIIGINIMI = /^(korter(ela|maja|hoo)|üksikelamu|ela(mu|muhoone)$|eramu|parkimismaja$|lasteaed$|kool$|hoone$)/i, read = L => { const R = L.filter(r => r[1]); return R.length ? `<dl>${R.map(([n, v]) => `<div><dt>${n}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''; };
const lingiks = (u, t) => `<a class="nupp vaikne" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;
let katkised; const lingidKatki = () => katkised ??= hangi('../tulevik/katki.json', 8000).catch(() => ({ lehed: [], viited: [] }));
async function lahemalt(z) {
  if (z.kysitud) return; z.kysitud = true;
  if (z.kood) {
    const [M, P] = await Promise.allSettled([ehrMaja(z.kood), z.G ? ehrPaberid(z.kood) : null]), h = M.value, p = P.value || {}, on = d => d && 'granted ' + kp(d);
    if (h) { const algus = h.algus || p.algus, R = read([['Name', !LIIGINIMI.test(h.nimi) && !/^(Eramu|Suvila)/.test(h.n) && h.nimi],
      ...(z.G ? [['Permit requested', p.taotlus && kp(p.taotlus)], ['Building permit', on(p.luba) || (p.taotlus && !z.pool && 'not in the register yet')], ['Building notice', !p.luba && !p.taotlus && p.teatis && kp(p.teatis)], [algus > new Date().toISOString().slice(0, 10) ? 'Work starts' : 'Work started', algus ? kp(algus) : p.luba && 'no notice in the register'], ['Occupancy permit', on(p.kasutus) || (p.kasutada && 'requested ' + kp(p.kasutada))]] : [['Size', h.m2 && nf(h.m2) + ' m²']]),
      ['Flats', h.korterid > 1 && nf(h.korterid)], ['Height', h.h > 0 && nf(h.h, 1) + ' m'], ['Floors below ground', h.maaAll > 0 && nf(h.maaAll)], ['Structure', h.kandev], ['Outer wall', h.sein], ['Heating', h.kyte], ['Energy class', h.mark]]);
      z.lugu = (R || '<p class="mut">The register says nothing more.</p>') + (z.G && p.luba && !p.kasutus && p.luba < `${AASTA_NYYD - 2}-12-31` ? '<p class="mut">The permit is old and there is no occupancy permit in the register. In reality the work may already be under way or finished.</p>' : '') + lingiks(ehrLink(z.kood), 'See the Building Register'); }
    else z.lugu = '<p class="mut">The register is not responding right now.</p>' + lingiks(ehrLink(z.kood), 'See the Building Register');
    if (h && P.status === 'fulfilled') z.valmis = true;
  } else {
    const K = await lingidKatki(), t = (z.e || '').replace(/\s+/g, ' ').trim(), pikk = t.length >= 254, u = z.u && !K.lehed.includes(new URL(z.u).host) && !K.viited.includes(z.u) ? z.u : '';
    z.lugu = (t ? `<p>${esc(pikk ? t.slice(0, 320).replace(/\s+\S*$/, '') + ' …' : t)}</p>` : '<p class="mut">The register does not state a purpose.</p>') + (u ? lingiks(u, 'See the plan documents') : ''); z.valmis = true;
  }
  z.kysitud = false; if (esil !== z) { if (!z.valmis) z.lugu = ''; return; } margista(true); if (!z.valmis) z.lugu = ''; // kui register ei vastanud, küsib järgmisel korral uuesti
}
