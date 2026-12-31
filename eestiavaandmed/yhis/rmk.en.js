// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// RMK kohad teema „Metsa minek" lehtedele: andmed/rmk.json (tooriistad/avaandmed/rmk.py), ühe koha kirjeldus ja raja joon kaardil. Kaardi ja otsingu teeb yhis/kohad.js
const RMK_EN = document.documentElement.lang === 'en', RMK_LIIK = ['Hiking trail', 'Nature trail', 'Cycling trail', 'Water trail', 'Campfire site', 'Campsite', 'Forest cabin', 'Forest house', 'Observation tower', 'Rest area', 'Visitor centre', 'Sight'];
let rmkPaevad = [];
const RMK_TANA = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10), RMK_TEADE = ['Closed', 'Partly closed', 'Warning', 'Visitor centre notice'];
/** Praegu kehtivad RMK teated koha numbri järgi. */
const rmkTeated = async () => { const T = await andmed('metsateated'), M = new Map(); for (const t of T.read) if (t[4] >= RMK_TANA) for (const nr of t[5]) (M.get(nr) || M.set(nr, []).get(nr)).push(t); for (const L of M.values()) L.sort((a, b) => a[1] - b[1]); return M; };
const rmkTeateKast = t => `<div class="fakt teatekast t${t[1]}"><b>${RMK_TEADE[t[1]]}</b><p>${RMK_EN ? t[3] ? esc(t[3]) : `<span lang="et">${esc(t[2])}</span> <small>(in Estonian)</small>` : esc(t[2])}</p><p class="mut">Notice valid until ${kp(t[4])}.</p></div>`;
/** Read failile kohad.js: `ryhm(liik, omadused, number)` annab rühma või -1, kui koht sellele lehele ei kuulu. Koha enda andmed on real kohal [5].o. */
async function rmkKohad(ryhm) {
  const [d, en, T] = await Promise.all([andmed('rmk'), RMK_EN ? andmed('rmk_en').catch(() => null) : null, rmkTeated().catch(() => new Map())]), E = new Map(en?.read); if (d.buss) rmkPaevad = [0, 3, 4].map(n => { const t = new Date(`${d.buss}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); });
  return { seis: d.seis, k: d.read.flatMap(([nr, l, x, y, n, kus, o]) => { const g = ryhm(l, o, nr); if (g < 0) return []; const e = E.get(nr); return [[x, y, g, e?.n || n, kus, { l: RMK_LIIK[l], s: e?.n ? n : '', nr, T: T.get(nr), liik: l, o: e ? { ...o, ...e, en: e } : o }]]; }) };
}
/** RMK enda tekst; ingliskeelsel lehel jääb tõlketa tekst eesti keelde ja see on ka kirjas. */
const rmkTekst = (o, k) => !o[k] ? '' : RMK_EN && !o.en?.[k] ? `<span lang="et">${esc(o[k])}</span> <small>(in Estonian)</small>` : esc(o[k]);
const reisi = n => n === 1 ? '1 departure' : `${nf(n)} departures`;
/** Lähim peatus, kust midagi väljub, ja väljumiste arv kolmel päeval. */
const rmkBuss = o => { const b = o.b?.[0]; return b ? `<dt>${b[5] ? 'Nearest station' : 'Nearest stop'}</dt><dd>${esc(b[0])}, ${vm(b[1])} in a straight line. ${reisi(b[2])} on a weekday, ${nf(b[3])} on a Saturday and ${nf(b[4])} on a Sunday.</dd>` : '<dt>Nearest stop</dt><dd>There is no stop within 3 km.</dd>'; };
/** Koha kirjeldus: `ees` on lehe enda read [silt, tekst]. */
const rmkInfo = (o, ees = [], ilma = '') => `<div id="rmkrada"></div><dl class="selgitus rmk">${[...ees, ['What is there?', rmkTekst(o, 'v')], ['Water', rmkTekst(o, 'w')], ['Parking', rmkTekst(o, 'p')], ['By wheelchair', rmkTekst(o, 'L')], ['Phone game', rmkTekst(o, 'N')]].filter(([a, t]) => t && a !== ilma).map(([a, t]) => `<div><dt>${a}</dt><dd>${t}</dd></div>`).join('')}${ilma === 'Peatus' ? '' : `<div>${rmkBuss(o)}</div>`}</dl><div id="rmkilm"></div>`;
const rmkArvud = L => { const P = L.filter(r => r[1]); return P.length ? `<dl class="naitajad">${P.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''; };
const rmkKm = k => k < 1 ? `${nf(k * 1000)} m` : `${nf(k, 1)} km`;
/** Raja joon lõikudena; tühi, kui RMK andmetes joont ei ole. */
const rmkLoigud = async nr => { try { return radaLoigud((await andmed('rmkrajad')).read.find(q => q[0] === nr)?.[1] || []); } catch { return []; } };
/** Koha lisad (yhis/rada.js): RMK teade, raja läbikäimine ja fail, ilm. Kutsub yhis/kohad.js, kui koht avaneb. */
async function rmkLisad(r, d, kaib) {
  radaLahti(); if (d.T && !LEHT.oma) $('pilt').insertAdjacentHTML('afterend', d.T.map(rmkTeateKast).join('')); radaIlm($('rmkilm'), r[0], r[1], kaib);
  if (d.liik > 3) return; const L = await rmkLoigud(d.nr); if (kaib()) radaKast($('rmkrada'), L, { nimi: r[3], km: d.o.k, tempo: d.liik === 2 ? 12 : d.liik < 2 ? 3.5 : 0, kaib });
}
const rmkMarkus = r => r[5].T?.[0][1] === 0 ? 'closed now' : '';
/** Valitud raja joon kaardil. */
let rmkValitud = 0; const rmkJoon = async r => {
  const nr = r?.[5].nr || 0; rmkValitud = nr; if (!m?.getSource('rada')) return; if (!nr) return allikas(m, 'rada', FC([]));
  const L = await rmkLoigud(nr); if (rmkValitud !== nr) return; allikas(m, 'rada', FC(L.map(P => joon(P)))); if (L.length) mahutaKohad(m, L.flat(), { maxZoom: 14.5 });
};
const rmkKaart = m => { allikas(m, 'rada', FC([])); const enne = nimedeAlla(m), kuju = { 'line-cap': 'round', 'line-join': 'round' }; m.addLayer({ id: 'rada-aar', type: 'line', source: 'rada', layout: kuju, paint: { 'line-color': '#fff', 'line-width': 7 } }, enne); m.addLayer({ id: 'rada', type: 'line', source: 'rada', layout: kuju, paint: { 'line-color': '#d1481c', 'line-width': 3.6 } }, enne); };
