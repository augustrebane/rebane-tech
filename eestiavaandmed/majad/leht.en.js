// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui vana on su kodukant: majade kujud ja kasutusele võtmise aastad tulevad otse Maa- ja Ruumiameti hoonete kihist, mis on seotud ehitisregistriga
const KIHT = 'etak_tuletis:etak_ehr_hooned', VALJAD = 'ehr_gid,esmane_kasutus,taisaadress,kaos_nimetus_peamine,korgus_m,seisund,shape';
const R = 1000, ALGUS = 1850, TANA = new Date().getFullYear(), DX = .0125, DY = .0065, LAHI = 13.7, KALLE = 50; // ruut on umbes 730 × 730 m
const NAIDE = { t: 'Tartu city centre', x: 659560, y: 6473530, naide: true };
/* Üks järjestatud skaala: vanem on heledam ja soojem, uuem tumedam ja sinisem, et vahet näeks ka värvipime */
const SKAALA = [[1880, '#fff0a8'], [1910, '#ffcb5c'], [1930, '#ff9d4d'], [1950, '#f7707a'], [1970, '#d661bb'], [1990, '#ab6ae8'], [2020, '#4f66e0']], HALL = '#414a78', MAAPIND = '#141a3c';
const VARV = ['interpolate', ['linear'], ['get', 'y'], ...SKAALA.flat()];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), varvus = y => { const i = SKAALA.findIndex(s => s[0] >= y); if (i < 1) return i ? SKAALA.at(-1)[1] : SKAALA[0][1]; const [a, p] = SKAALA[i - 1], [b, q] = SKAALA[i], f = (y - a) / (b - a), P = rgb(p), Q = rgb(q); return `rgb(${P.map((v, k) => Math.round(v + (Q[k] - v) * f))})`; };
let m, siin, nool, riba, kirjuta = () => {}, taide = {}, aeg = TANA, ruumis = true, katkes = false, jrk = 0, seis = null;
const ruudud = new Map(), majad = new Map(), arvud = (n, uks, mitu) => `${nf(n)} ${n === 1 ? uks : mitu}`;
const hash = () => { if (siin.naide) { if (location.hash) history.replaceState(null, '', location.pathname); } else history.replaceState(null, '', '#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y), ...(aeg < TANA ? [aeg] : [])].join('|'))); };

/* Andmed ruutude kaupa: iga ruut on eraldi allikas, nii ei pea kaarti liigutades varasemaid maju uuesti arvutama */
/** Sama aasta kümnetel naabritel tähendab, et register täideti korraga, mitte et kõik valmisid samal aastal (nimekiri: taide.json). */
const taideAasta = (y, o) => !!(taide[o[1]]?.includes(y) || taide[o[1] + '|' + o[2]]?.includes(y));
const NIMED = [[/kolme või enama korteriga|^Kortermaja/i, 'Block of flats'], [/kahe korteriga/i, 'House with two flats'], [/^Üksikelamu/, 'Private house'], [/abihoone$/, 'Shed or outbuilding'], [/^Kirik/, 'Church or prayer house'], [/suvila/i, 'Summer cottage'], [/^Kaksikelamu/, 'Semi-detached house'], [/^Ridaelamu/, 'Terraced house'], [/hulgiladu|terminal|laohoone|hoidla/i, 'Warehouse'], [/garaaž|parkimismaja/i, 'Garage'], [/büroo/i, 'Office building'], [/loomakasvatus/i, 'Livestock building'], [/põllumajandusmasin/i, 'Farm machinery shed'], [/põllu-|teravili|teravilja/i, 'Farm building'], [/kohvik|restoran|toitlustus/i, 'Café or restaurant'], [/hotell|hostel|majutus|puhke|külaliste/i, 'Hotel or guest house'], [/kaubandus|kiosk|turu-/i, 'Shop'], [/lasteaed|lasteasutus|lasteaia|lastehoi/i, 'Nursery school'], [/ülikooli|kutseõppe/i, 'University or college'], [/kooli |koolkodu/i, 'School'], [/teadus|haridus|õppe/i, 'Education or research building'], [/raamatukogu/i, 'Library'], [/muuseum/i, 'Museum or gallery'], [/teater|kino/i, 'Theatre, cinema or concert hall'], [/klubi|rahvamaja|meelelahutus|tantsusaal|kasiino/i, 'Club or community centre'], [/spordi|võimla|ujula|maneež|lasketiir/i, 'Sports building'], [/haigla|arstiabi|tervishoiu|sanatoorium/i, 'Hospital or clinic'], [/veterinaar/i, 'Veterinary clinic'], [/ühiselamu/i, 'Hall of residence'], [/hooldekodu|lastekodu|tugikodu|noortekodu|varjupaik|päevakeskus|rehabilitatsiooni/i, 'Care home or social centre'], [/katlamaja|energeetika/i, 'Boiler house or energy building'], [/kaevumaja|veepuhast/i, 'Water supply building'], [/reovee|jäätme/i, 'Waste or sewage building'], [/bensiinijaam/i, 'Petrol station'], [/sõidukite/i, 'Vehicle service building'], [/bussijaam|lennujaam|sadama|transpordi/i, 'Transport building'], [/side|raadio/i, 'Communications building'], [/tööstus|kaevandamise/i, 'Industrial building'], [/pääste/i, 'Rescue service building'], [/ajalooline|muinsus/i, 'Historic building'], [/ilu- ja|teenindus/i, 'Service building']];
const liigiNimi = t => { t = (t || '').replace(/^\d+ /, '').split(' (')[0]; const n = NIMED.find(r => r[0].test(t)); return n ? n[1] : t && 'Special building'; };
function loeMaja(f, q) {
  const id = +String(f.id).split('.').pop(), p = f.properties, g = f.geometry; if (!g || majad.has(id) || !p.korgus_m && /Kavand|Püstit/.test(p.seisund || '')) return null; // plaanis olevat maja veel ei ole
  const o = (p.taisaadress || '').split(', '), r = +p.esmane_kasutus, reg = r >= 1200 && r <= TANA ? r : 0, kahtlane = !!reg && taideAasta(reg, o), K = (g.type === 'Polygon' ? g.coordinates : g.coordinates[0])[0]; let lo = 0, la = 0; for (const c of K) { lo += c[0]; la += c[1]; }
  const [x, y] = LEST.xy(lo / K.length, la / K.length), v = { id, q, x, y, reg, kahtlane, a: kahtlane ? 0 : reg, t: o.at(-1), liik: liigiNimi(p.kaos_nimetus_peamine), ehr: !!p.ehr_gid, n: 0 };
  majad.set(id, v); return { type: 'Feature', id, properties: { y: v.a, k: p.korgus_m || 4 }, geometry: g };
}
const voti = (i, j) => i + '/' + j;
function laeRuut(i, j) {
  const k = voti(i, j); let q = ruudud.get(k); if (q) return q.ootab;
  q = { k, i, j, id: 'r' + k }; ruudud.set(k, q); laeb(1);
  q.ootab = (async () => {
    const b = [i * DX, j * DY, (i + 1) * DX, (j + 1) * DY]; let F; try { F = await jarjekord(() => wfs(KIHT, b, { propertyName: VALJAD, count: 5000 }, 25000)); } catch (e) { ruudud.delete(k); throw e; } finally { laeb(-1); }
    q.F = F.map(f => loeMaja(f, q)).filter(Boolean); q.majad = q.F.map(f => majad.get(f.id)); if (m) kaardile(q);
  })(); return q.ootab;
}
let laadimas = 0; const laeb = d => { laadimas += d; $('ajad').classList.toggle('laeb', laadimas > 0); };
let vabu = 4; const ootel = [], jarjekord = f => new Promise((ok, ei) => { const kaivita = () => { vabu--; f().then(ok, ei).finally(() => { vabu++; ootel.shift()?.(); }); }; vabu > 0 ? kaivita() : ootel.push(kaivita); });
const ruuduLoend = (b, sobib = () => true) => { const L = []; for (let i = Math.floor(b[0] / DX); i <= Math.floor(b[2] / DX); i++) for (let j = Math.floor(b[1] / DY); j <= Math.floor(b[3] / DY); j++) if (sobib(i, j)) L.push([i, j]); const ci = (b[0] + b[2]) / 2 / DX - .5, cj = (b[1] + b[3]) / 2 / DY - .5; return L.sort((p, q) => Math.hypot(p[0] - ci, p[1] - cj) - Math.hypot(q[0] - ci, q[1] - cj)); };
/** Ruudud, mida koha 1 km ring puudutab. */
const ringiRuudud = k => { const [a, b] = LEST.ll(k.x - R, k.y - R), [c, d] = LEST.ll(k.x + R, k.y + R); return ruuduLoend([a, b, c, d], (i, j) => { const [x0, y0] = LEST.xy(i * DX, j * DY), [x1, y1] = LEST.xy((i + 1) * DX, (j + 1) * DY); return Math.hypot(Math.max(x0 - k.x, 0, k.x - x1), Math.max(y0 - k.y, 0, k.y - y1)) < R + 15; }); };
async function laeVaade() {
  if (!m || m.getZoom() < LAHI) return; const b = m.getBounds(), v = varu(0), W = m.getContainer(), nw = m.unproject([v.left, 0]), se = m.unproject([W.clientWidth, W.clientHeight - (lai.matches ? 0 : v.bottom - 40)]);
  const L = ruuduLoend([Math.max(b.getWest(), nw.lng), Math.max(b.getSouth(), se.lat), se.lng, nw.lat]).slice(0, lai.matches ? 24 : 16).filter(([i, j]) => !ruudud.has(voti(i, j))); if (!L.length) return;
  const T = await Promise.allSettled(L.map(q => laeRuut(...q))); if (T.some(t => t.status === 'rejected') && !katkes) teade('Some houses did not load. Move the map to try again.'); korista();
}
/** Kaugemad ruudud lähevad minema, et telefoni mälu täis ei saaks. */
function korista() {
  if (majad.size < 30000) return; const c = m.getCenter(), hoia = new Set(ringiRuudud(siin).map(q => voti(...q)));
  for (const q of [...ruudud.values()].filter(q => q.F && !hoia.has(q.k)).sort((p, q) => Math.hypot(q.i * DX - c.lng, q.j * DY - c.lat) - Math.hypot(p.i * DX - c.lng, p.j * DY - c.lat))) { if (majad.size < 20000) break; for (const l of KIHID) if (m.getLayer(q.id + l)) m.removeLayer(q.id + l); if (m.getSource(q.id)) m.removeSource(q.id); for (const v of q.majad) { majad.delete(v.id); elus.delete(v); } ruudud.delete(q.k); }
}

/* Kaart: iga maja nähtavus on eraldi olek, nii et aega liigutades muutuvad ainult need majad, mis parajasti lisanduvad */
const KIHID = ['h', 'v', 'k'], N = ['coalesce', ['feature-state', 'n'], 0], ONUS = ['>', ['get', 'y'], 0], S = ['coalesce', ['feature-state', 's'], 0];
const SARAV = ['interpolate', ['linear'], S, 0, VARV, 1, '#ffffff'];
function kaardile(q) {
  if (m.getSource(q.id)) return; m.addSource(q.id, { type: 'geojson', data: FC(q.F), tolerance: .2, maxzoom: 16 }); q.F = q.F.length ? [] : q.F;
  m.addLayer({ id: q.id + 'h', type: 'fill', source: q.id, filter: ['==', ['get', 'y'], 0], paint: { 'fill-color': HALL, 'fill-antialias': true } }, 'piir'); m.addLayer({ id: q.id + 'v', type: 'fill', source: q.id, filter: ONUS, paint: { 'fill-color': SARAV, 'fill-opacity': N } }, 'piir');
  m.addLayer({ id: q.id + 'k', type: 'fill-extrusion', source: q.id, paint: { 'fill-extrusion-color': ['case', ONUS, ['interpolate', ['linear'], N, 0, MAAPIND, .35, SARAV], HALL], 'fill-extrusion-height': ['case', ONUS, ['*', ['get', 'k'], N], ['get', 'k']], 'fill-extrusion-vertical-gradient': true, 'fill-extrusion-opacity': 1 } }, 'piir');
  nahtavus(q); for (const v of q.majad) if (v.a) { v.n = v.a <= aeg ? 1 : 0; if (v.n) olek(v, 1, 0); }
}
const nahtavus = q => { for (const l of KIHID) m.setLayoutProperty(q.id + l, 'visibility', (l === 'k') === ruumis ? 'visible' : 'none'); };
const olek = (v, n, s) => m.setFeatureState({ source: v.q.id, id: v.id }, { n, s });
const elus = new Map(); let kaader = 0;
/** Näitab maju, mis olid aastaks t olemas. Uus maja lööb korraks heledaks ja jääb siis oma värvi. */
function ajas(t) {
  aeg = t; if (!m) return; const M = [], nyyd = performance.now(); for (const v of majad.values()) if (v.a && m.getSource(v.q.id)) { const n = v.a <= t ? 1 : 0; if (n !== v.n) { v.n = n; M.push(v); } }
  if (rahulik.matches || M.length > 900) for (const v of M) { elus.delete(v); olek(v, v.n, 0); } else for (const v of M) elus.set(v, nyyd); if (elus.size) kaader ||= requestAnimationFrame(liigu);
}
function liigu(nyyd) {
  kaader = 0; for (const [v, t0] of elus) { const f = Math.max(0, Math.min(1, (nyyd - t0) / (v.n ? 650 : 220))), e = 1 - (1 - f) ** 3; if (v.n) olek(v, Math.min(1, e * 1.05), (1 - f) ** 2 * .85); else olek(v, 1 - e, 0); if (f === 1) { olek(v, v.n, 0); elus.delete(v); } }
  if (elus.size) kaader = requestAnimationFrame(liigu);
}

/* Arvud koha ümber */
const kymnend = y => Math.max(ALGUS, Math.floor(y / 10) * 10), umbes = (a, b) => `${a}–${Math.min(TANA, b + 9)}`;
function kokku(k) {
  const L = []; for (const v of majad.values()) { const d = Math.hypot(v.x - k.x, v.y - k.y); if (d <= R) L.push([d, v]); } const A = L.filter(p => p[1].a), T = new Map(); for (const [, v] of A) T.set(kymnend(v.a), (T.get(kymnend(v.a)) || 0) + 1);
  let vahemik = null; const K = []; for (let y = ALGUS; y <= TANA; y += 10) K.push(T.get(y) || 0); // lühim järjestikuste kümnendite rida, kuhu jääb üle poole majadest
  for (let i = 0; i < K.length; i++) for (let j = i, s = 0; j < K.length; j++) { s += K[j]; if (s * 2 > A.length) { if (!vahemik || j - i < vahemik[1] - vahemik[0] || j - i === vahemik[1] - vahemik[0] && s > vahemik[2]) vahemik = [i, j, s]; break; } }
  const S = new Map(); for (const [, v] of L) if (v.kahtlane) S.set(v.reg, (S.get(v.reg) || 0) + 1);
  const pool = A.map(p => p[1].a).sort((p, q) => p - q)[A.length >> 1]; return { L, A, K, pool, vahemik: vahemik && [ALGUS + vahemik[0] * 10, ALGUS + vahemik[1] * 10, vahemik[2]], sama: [...S].sort((p, q) => q[1] - p[1]), kahtlasi: L.filter(p => p[1].kahtlane).length };
}
function vastus(r) {
  if (!r.L.length) return 'There are no buildings within 1 km.'; if (r.A.length < 5) return 'The register knows the age of almost none of the houses here.'; const [a, b] = r.vahemik;
  if (b - a > 30) return `Half of the houses ${siin.naide ? 'in central Tartu' : 'here'} are older than ${r.pool}.`; // nii pikk vahemik ei ütle midagi
  const kelle = siin.naide ? 'in central Tartu' : 'here'; return a === ALGUS ? `Most houses ${kelle} are older than ${b + 10}.` : `Most houses ${kelle} date from ${umbes(a, b)}.`;
}
function paised() {
  $('pealkiri').textContent = siin.naide ? 'How old is your area?' : siin.t; if (!seis) { $('alapealkiri').textContent = katkes ? 'Building data is not responding.' : 'Looking for houses …'; return; }
  const n = seis.A.filter(p => p[1].a <= aeg).length; $('alapealkiri').textContent = aeg >= TANA || !seis.A.length ? 'Drag through time and the houses rise.' : n ? `By ${aeg}, ${arvud(n, 'house was', 'houses were')} standing.` : 'None of today’s houses existed yet.';
}
function tulbad() {
  const e = $('tulbad'), K = seis?.K || [], s = Math.max(1, ...K), osa = y => (y - ALGUS) / (TANA - ALGUS); e.innerHTML = K.map((n, i) => { const y = ALGUS + i * 10, a = osa(y), b = Math.min(1, osa(y + 10)); return `<i data-y="${y}" title="${i ? umbes(y, y) : 'Before ' + (y + 10)}: ${arvud(n, 'maja', 'maja')}" style="left:${(a * 100).toFixed(2)}%;width:${((b - a) * 100).toFixed(2)}%"><s style="height:${n ? Math.max(6, n / s * 100).toFixed(1) : 0}%;background:${varvus(y + 5)}"></s></i>`; }).join(''); hele();
}
const hele = () => { for (const e of $('tulbad').children) e.classList.toggle('tulemata', +e.dataset.y > aeg); };
const rida = ([d, v]) => `<li><button type="button" data-m="${v.id}"><b>${esc(v.t)}</b><small>${esc([v.liik, vm(d)].filter(Boolean).join(', '))}</small><u><s style="background:${varvus(v.a)}"></s>${v.a}</u></button></li>`;
/** Maja, mille aadress valiti: kõigepealt punkti all olev, siis lähim. */
const koduMaja = r => { const n = siin.t.split(', ')[0]; return r.L.filter(p => p[0] < 60 && p[1].t === n && p[1].ehr).sort((p, q) => !!q[1].reg - !!p[1].reg || p[0] - q[0])[0]?.[1] || r.L.filter(p => p[0] < 25 && p[1].ehr).sort((p, q) => p[0] - q[0])[0]?.[1]; };
function naita() {
  paised(); tulbad(); const e = $('info'); if (katkes) { e.innerHTML = '<div class="rohk"><p>The Land and Spatial Development Board’s building data is not responding. The map and search still work.</p><button type="button" class="nupp" id="uuesti">Try again</button></div>'; $('uuesti').onclick = () => koht2(siin, { lend: false }); return; }
  if (!seis) { e.innerHTML = '<p>Loading houses …</p>'; return; } const r = seis, n = r.L.length, teadmata = n - r.A.length;
  if (!n) { e.innerHTML = '<div class="rohk"><p style="margin:0">Choose a place with houses, or move the map and tap a house.</p></div>'; return; }
  const h = !siin.naide && siin.maja !== false && koduMaja(r), V = [...r.A].sort((p, q) => p[1].a - q[1].a || p[0] - q[0]), osa = r.vahemik && Math.round(r.vahemik[2] / r.A.length * 100);
  const kodu = h ? fakt('kodu', h.a ? 'linear-gradient(205deg,#ff9a4a,#f2701c 55%,#d65a0c)' : HALL, h.reg && !h.kahtlane ? h.reg : 'Year unknown', h.a ? `is the year when the house at ${esc(h.t)} was first taken into use.` : h.kahtlane ? `The register gives ${h.reg} for ${esc(h.t)}, but a great many neighbours have the same year there. The real age is probably different.` : `The register does not give the age of the house at ${esc(h.t)}.`) : '', suur = `<p class="suur">${vastus(r)}<small>There ${arvud(n, 'building', 'buildings').replace(/^/, n === 1 ? 'is ' : 'are ')} within 1 km. We know the year for ${nf(r.A.length)}${r.A.length >= 5 && r.vahemik[1] - r.vahemik[0] <= 30 ? `, and ${osa}% of them are from that time` : r.A.length >= 5 ? ', and the answer is about them' : ''}. The rest are grey on the map.</small></p>`;
  e.innerHTML = (h?.a ? kodu + suur : suur + kodu)
    + (V.length ? `<h2>Oldest according to the register</h2><ul class="kohad aastad">${V.slice(0, 3).map(rida).join('')}</ul>` : '') + (V.length > 6 ? `<h2>Newest</h2><ul class="kohad aastad">${V.slice(-3).reverse().map(rida).join('')}</ul>` : '')
    + (teadmata ? `<h2>Grey buildings</h2><p>${arvud(teadmata, 'building is grey on the map', 'buildings are grey on the map')}.${teadmata > r.kahtlasi ? ` For ${nf(teadmata - r.kahtlasi)} the register gives no year; these are mostly sheds and outbuildings.` : ''}${r.kahtlasi ? ` For ${nf(r.kahtlasi)} the register gives a year that is probably wrong${r.sama[0][1] > 9 ? `: ${r.sama[0][0]}, for example, appears here for ${nf(r.sama[0][1])} houses at once` : ''}. The register was probably filled in later and the real year was not known.` : ''}</p>` : '')
    + (siin.naide ? '' : `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['tulevik', 'vanad', 'fotod', 'kodu'].filter(l => SIIA[l]))}</div>`);
}
/** Mis maja see on: silt kaardil ja valge piir ümber maja. */
function maja(v, lend) {
  const ll = LEST.ll(v.x, v.y), t = [v.t, v.a ? String(v.a) : v.kahtlane ? `${v.reg} in the register, but that is probably wrong: a great many neighbours have the same year` : 'no year in the register'].join(': ') + '.' + (v.liik ? ` ${v.liik}.` : ''); if (v.a > aeg) riba.sea(TANA);
  if (!m) return teade(t); piir(v); if (lend) lenda(m, v.x, v.y, Math.max(16, m.getZoom())); hypikaken(m, ll, t); hypik.on('close', () => allikas(m, 'piir', FC([])));
}
const piir = v => { const f = m.querySourceFeatures(v.q.id, { filter: ['==', ['id'], v.id] }); allikas(m, 'piir', FC(f.map(x => ({ type: 'Feature', properties: {}, geometry: x.geometry })))); };

async function koht2(k, { lend = true } = {}) {
  siin = k; seis = null; katkes = false; const nr = ++jrk; hash(); naita(); document.querySelector('.sisu').scrollTop = 0; margi(lend);
  try { await Promise.all(ringiRuudud(k).map(q => laeRuut(...q))); } catch (e) { if (nr !== jrk) return; console.warn(e); katkes = true; return naita(); }
  if (nr !== jrk) return; seis = kokku(k); naita(); return true;
}
function margi(lend) {
  if (!m) return; hypik?.remove(); nool?.remove(); nool = siin.naide ? null : mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }); allikas(m, 'ring', ring(siin.x, siin.y, R)); if (lend) lenda(m, siin.x, siin.y, Math.max(14.6, Math.min(16, m.getZoom())));
}
function ruumi(on) { ruumis = on; for (const q of ruudud.values()) if (m.getSource(q.id)) nahtavus(q); const b = $('ruumis'); b.setAttribute('aria-pressed', on); m.easeTo({ pitch: on ? KALLE : 0, duration: rahulik.matches ? 0 : 900 }); }

(async () => {
  const osad = decodeURIComponent(location.hash.slice(1)).split('|'), y0 = +osad[3]; siin = NAIDE;
  taide = await hangi('taide.json', 8000).catch(() => ({}));
  if (+osad[1] && +osad[2]) { siin = { t: osad[0] || 'Place on the map', x: +osad[1], y: +osad[2] }; kirjuta(siin.t); if (y0 >= ALGUS && y0 < TANA) aeg = Math.round(y0); }
  riba = ajariba({ min: ALGUS, max: TANA, v: aeg, nimi: 'Year', tekst: v => `${v}. aasta`, margid: [[ALGUS, ALGUS], [1900, 1900], [1950, 1950], [TANA, 'today']], mangi: 13, muutus: t => { ajas(t); $('aasta').textContent = t; $('aasta').hidden = t >= TANA; paised(); hele(); } });
  $('ajad').querySelector('.rada').insertAdjacentHTML('afterbegin', '<span id="tulbad" class="tulbad" role="img" aria-label="Number of houses by decade"></span>');
  { const T = $('tulbad'), sea = e => { const r = T.getBoundingClientRect(); riba.sea(Math.round(ALGUS + Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (TANA - ALGUS))); }; T.addEventListener('pointerdown', e => { e.stopPropagation(); T.setPointerCapture(e.pointerId); sea(e); }); T.addEventListener('pointermove', e => { if (T.hasPointerCapture(e.pointerId)) sea(e); }); }
  $('ajad').addEventListener('change', hash); $('ajad').addEventListener('pointerup', () => setTimeout(hash, 60));
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); riba.sea(TANA); koht2(k); }); if (!siin.naide) kirjuta(siin.t); $('otsi').parentNode.querySelector('.tyhjaks').addEventListener('click', () => { riba.sea(TANA); koht2(NAIDE); });
  meenuta(k => { siin = k; kirjuta(k.t); });
  $('info').addEventListener('click', e => { const b = e.target.closest('[data-m]'), v = b && majad.get(+b.dataset.m); if (v) { if (!lai.matches) leheKoht(1); maja(v, true); } });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); riba.sea(TANA); koht2(k); }), valmis = koht2(siin, { lend: false });
  const kaart = await avaKaart({ asukoht: siit, oo: true, keskel: LEST.ll(siin.x, siin.y), suum: 14.4 }); kaart.setMinZoom(8);
  for (const l of kaart.getStyle().layers) if (l['source-layer'] === 'building') kaart.setLayoutProperty(l.id, 'visibility', 'none');
  const nimi = kaart.getStyle().layers.find(l => l.type === 'symbol')?.id; for (const [id, w, o] of [['ring', 1.5, .5], ['piir', 3, 1]]) { allikas(kaart, id, FC([])); kaart.addLayer({ id, type: 'line', source: id, layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': w, 'line-opacity': o } }, nimi); }
  m = kaart; m.jumpTo({ center: LEST.ll(siin.x, siin.y), zoom: lai.matches ? 14.9 : 14.4, pitch: ruumis ? KALLE : 0, padding: varu(20) }); margi(false); for (const q of ruudud.values()) if (q.F) kaardile(q);
  const d = document.createElement('div'); d.className = 'maplibregl-ctrl maplibregl-ctrl-group'; d.innerHTML = '<button type="button" id="ruumis" class="ruumis" aria-pressed="true" aria-label="3D view" title="3D view">3D</button>'; m.addControl({ onAdd: () => d, onRemove: () => d.remove() }, 'top-right'); $('ruumis').onclick = () => ruumi(!ruumis);
  legend(m, [...[['Before 1890', 1880], ['Around 1910', 1910], ['Around 1930', 1930], ['Around 1950', 1950], ['Around 1970', 1970], ['Around 1990', 1990], ['After 2010', 2020]].map(([t, y]) => ['maja', varvus(y), t]), ['maja', HALL, 'Year unknown'], ['ring', '#8f9bd0', 'Circle of 1 km where we count the houses']]);
  let suumiteade = false; m.on('moveend', () => { if (m.getZoom() < LAHI && !suumiteade) { suumiteade = true; teade('Zoom in and houses will appear elsewhere too.'); } laeVaade(); });
  let hiir = null; m.on('mousemove', e => { if (!hiir) requestAnimationFrame(() => { m.getCanvas().style.cursor = kohaMaja(hiir, 0) ? 'pointer' : ''; hiir = null; }); hiir = e.point; }); m.on('click', e => { const v = kohaMaja(e.point, sormega.matches ? 9 : 2); if (v) maja(v); else siit(e.lngLat.lng, e.lngLat.lat); });
  document.body.classList.add('valmis'); let puutus = false; for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => { puutus = true; }, { once: true, capture: true, passive: true });
  if (await valmis) { laeVaade(); if (siin.naide && aeg >= TANA && !rahulik.matches) { await new Promise(r => m.once('idle', r)); if (!puutus && siin.naide) $('ajad').querySelector('.mangi').click(); } } else laeVaade(); // näites kasvab linn kohe ise, et oleks näha, mida liugur teeb
})();
/** Maja kaardil selles punktis: nähtavad kihid, tulevased majad välja arvatud. */
function kohaMaja(p, r) {
  const L = []; for (const q of ruudud.values()) if (m.getLayer(q.id + 'h')) L.push(...(ruumis ? [q.id + 'k'] : [q.id + 'v', q.id + 'h'])); if (!L.length) return null;
  const leia = p => m.queryRenderedFeatures(p, { layers: L }).map(f => majad.get(f.id)).filter(v => v && (!v.a || v.a <= aeg)), otse = leia(p)[0]; if (otse || !r) return otse; // täpselt sõrme all, muidu lähim
  const [x, y] = LEST.xy(...m.unproject(p).toArray()); return leia([[p.x - r, p.y - r], [p.x + r, p.y + r]]).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
}
