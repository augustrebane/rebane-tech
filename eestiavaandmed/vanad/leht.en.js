// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Üks koht läbi aja: kaardid ja fotod tulevad Maa- ja Ruumiameti avalikust teenusest, iga vaate kohta üks pilt korraga.
const WMS = 'https://kaart.maaamet.ee/wms/ajalooline?', VAHIM = 11.4; // sellest kaugemal ei ole vana kaart enam loetav
const AJAD = [
  { a: '1900', n: 'Map from the Russian Empire', kihid: 'kolmeverstakaart,kaheverstakaart,yheverstakaart', info: 'yheverstakaart_info', vahe: 'The maps date from 1866–1922.', t: 'A verst map. Names are in Russian in the old spelling; the small black boxes are farms.' },
  { a: '1935', n: 'Map of the first Republic of Estonia', kihid: 'ew_200T,ew_50T,ew_25T', info: 'ew_50T_info,ew_25T_info', vahe: 'The maps date from 1923–1939.', t: 'Farm names are in Estonian here. Where the detailed map was never finished, you see a more general, blurry one.' },
  { a: '1950', n: 'Earlier Soviet map', kihid: 'nltopo_vanem_50T,nltopo_vanem_25T', info: 'nltopo_vanem_25T_info', vahe: 'Most of the maps date from 1946–1949.', t: 'The landscape just after the war. Names are in Russian.' },
  { a: '1980', n: 'Later Soviet map', kihid: 'nltopo_uuem_50T,nltopo_uuem_50T_alt', info: 'nltopo_uuem_50T_info', vahe: 'Most of the maps date from 1981–1989.', t: 'New districts, collective farm centres and large fields. Names are in Russian.' },
  { a: '1995', n: 'Aerial photo', kihid: 'vanaBaaskaart,of1993-2000_10k,of1994-2000_2k', vahe: 'The photos date from 1993–2000.', t: 'The first photos of Estonia after independence was restored. Where there is no photo, you see a map of that time.' },
  { a: 'Today', n: 'Latest aerial photo', t: 'This is what the place looks like now.' },
];
const KOHAD = [['Lasnamäe', 24.8349, 59.4352], ['Õismäe', 24.6465, 59.4128], ['Annelinn', 26.7680, 58.3745], ['Narva old town', 28.2010, 59.3790], ['Sillamäe', 27.7630, 59.3985], ['Paldiski', 24.0530, 59.3530]];
const VIIMANE = AJAD.length - 1, pilt = AJAD.map(() => ({}));
let m, siin, nool, oma = false, aeg = 1, liug, vaade, kirjuta = () => {}, infoNr = 0;
/** Aadressiribale läheb ainult inimese enda valitud koht: nii jääb esimesel korral tutvustus alles. */
const hash = () => { if (oma) ajalukku('#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y), AJAD[aeg].a].join('|'))); };

/** Kaardi vaade L-EST koordinaatides, natuke varuga; `v` on võti, mille järgi teame, kas pilt on selle vaate oma. */
function arvutaVaade() {
  if (m.getZoom() < VAHIM) return null;
  const b = m.getBounds(), w = b.getEast() - b.getWest(), h = b.getNorth() - b.getSouth(), P = [[b.getWest() - w * .12, b.getSouth() - h * .08], [b.getEast() + w * .12, b.getSouth() - h * .08], [b.getWest() - w * .12, b.getNorth() + h * .08], [b.getEast() + w * .12, b.getNorth() + h * .08]].map(p => LEST.xy(...p));
  const X = P.map(p => p[0]), Y = P.map(p => p[1]), k = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)].map(Math.round), dx = k[2] - k[0], dy = k[3] - k[1];
  const tapsus = Math.max(Math.min(40075016.7 * Math.cos(m.getCenter().lat * Math.PI / 180) / (512 * 2 ** m.getZoom()) / Math.min(devicePixelRatio, 1.5), 9.3), Math.max(dx, dy) / 2200); // meetrit piksli kohta
  return { k, w: Math.round(dx / tapsus), h: Math.round(dy / tapsus), v: k.join(), nurgad: [[k[0], k[3]], [k[2], k[3]], [k[2], k[1]], [k[0], k[1]]].map(p => LEST.ll(...p)) };
}
const paring = (muu, kihid) => WMS + new URLSearchParams({ service: 'WMS', version: '1.1.1', styles: kihid.replace(/[^,]/g, ''), srs: 'EPSG:3301', layers: kihid, ...muu });
const valmis = i => i === VIIMANE || !vaade || pilt[i].v === vaade.v;
/** Laeb ühe aja pildi praeguse vaate jaoks. */
async function lae(i) {
  if (!m || !vaade || valmis(i) || pilt[i].tuleb === vaade.v) return; const p = pilt[i], v = vaade; p.katki?.abort(); p.katki = new AbortController(); p.tuleb = v.v; ootel();
  try {
    const r = await fetch(paring({ request: 'GetMap', bbox: v.v, width: v.w, height: v.h, format: 'image/jpeg' }, AJAD[i].kihid), { signal: AbortSignal.any([p.katki.signal, AbortSignal.timeout(25000)]) });
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image')) throw Error(r.status); const url = URL.createObjectURL(await r.blob()); if (p.tuleb !== v.v) return URL.revokeObjectURL(url);
    const s = m.getSource('aeg' + i); if (s) s.updateImage({ url, coordinates: v.nurgad }); else { m.addSource('aeg' + i, { type: 'image', url, coordinates: v.nurgad }); m.addLayer({ id: 'aeg' + i, type: 'raster', source: 'aeg' + i, paint: { 'raster-opacity': 0, 'raster-fade-duration': 0, 'raster-opacity-transition': { duration: 0 } } }, jargmine(i)); }
    await new Promise(z => { const src = m.getSource('aeg' + i), kuula = e => { if (e.sourceId === 'aeg' + i && src.loaded()) { m.off('sourcedata', kuula); z(); } }; m.on('sourcedata', kuula); setTimeout(z, 1500); });
    if (p.url) URL.revokeObjectURL(p.url); p.url = url; p.v = v.v;
  } catch (e) { if (p.tuleb === v.v && !p.katki.signal.aborted && i === aeg) teade('The map of the Land and Spatial Development Board is not responding. Please try again soon.'); }
  if (p.tuleb === v.v) p.tuleb = null; ootel(); naitaAega();
}
/** Hilisem aeg on alati varasema peal, kohanimed ja teed kõige peal. */
const jargmine = i => { for (let j = i + 1; j <= VIIMANE; j++) if (m.getLayer('aeg' + j)) return 'aeg' + j; return nimed()[0]; };
const nimed = () => m.getStyle().layers.filter(l => l.type === 'symbol').map(l => l.id);
const ootel = () => $('ajad').classList.toggle('laeb', !!pilt[Math.round(liug)].tuleb);

/** Kaardil on kaks naaberaega: varasem täielt all, hilisem osaliselt peal. */
let viimati = ''; function naitaAega(alla = Math.floor(liug), peal = Math.ceil(liug), osa = liug % 1 || +(peal !== alla)) {
  if (!m) return; const kaugel = !vaade, on = i => kaugel ? 0 : i === alla ? 1 : i === peal ? osa : 0;
  if (!kaugel && !(valmis(alla) && valmis(peal))) return; // kuni uus pilt tuleb, jääb vana näha
  AJAD.forEach((_, i) => { if (!m.getLayer('aeg' + i)) return; const o = on(i); m.setPaintProperty('aeg' + i, 'raster-opacity', o); m.setLayoutProperty('aeg' + i, 'visibility', o ? 'visible' : 'none'); });
  const n = kaugel || liug >= 3.5 ? 'visible' : 'none'; if (n !== viimati) { viimati = n; for (const id of nimed()) m.setLayoutProperty(id, 'visibility', n); } // vanal kaardil on omad nimed
}
let joon2; /** Läheb ühe aja juurde sujuvalt. */
function vali(i, kiirelt) {
  const enne = liug; aeg = i; cancelAnimationFrame(joon2); tekst(); hash(); lae(i);
  const alates = performance.now(), kaua = kiirelt || rahulik.matches ? 0 : 420, samm = t => {
    const f = kaua ? Math.min(1, (t - alates) / kaua) : 1, k = f * f * (3 - 2 * f); liug = f < 1 ? enne + (i - enne) * k : i; $('liugur').value = liug;
    if (Math.abs(enne - i) > 1 && Number.isInteger(enne) && f < 1) naitaAega(Math.min(enne, i), Math.max(enne, i), i > enne ? k : 1 - k); else naitaAega(); ootel();
    if (f < 1) joon2 = requestAnimationFrame(samm); else [i + 1, i - 1].filter(j => j >= 0 && j < VIIMANE).forEach(lae); // naabrid ette, et liugur oleks sujuv
  }; samm(alates);
}
/** Praeguse aja nimi ja seletus; kaardilehe täpse aasta küsib kaarditeenuselt. */
async function tekst() {
  const A = AJAD[aeg]; for (const kast of ['#ajad', '#ajapildid']) document.querySelectorAll(kast + ' button').forEach((b, i) => b.setAttribute('aria-pressed', i === aeg)); $('liugur').setAttribute('aria-valuetext', `${A.a}, ${A.n}`);
  $('ajanimi').textContent = A.n; $('ajalugu').textContent = A.t; $('aasta').textContent = A.vahe || ''; const nr = ++infoNr; if (!A.info || !siin) return;
  const [x, y] = [siin.x, siin.y].map(Math.round), k = A.info;
  try { const r = await fetch(paring({ request: 'GetFeatureInfo', query_layers: k, bbox: [x - 250, y - 250, x + 250, y + 250].join(), width: 101, height: 101, x: 50, y: 50, info_format: 'text/plain', feature_count: 5 }, k), { signal: AbortSignal.timeout(10000) }), a = [...(await r.text()).matchAll(/AASTA: '(\d{4})'/gi)].pop()?.[1]; if (a && nr === infoNr) $('aasta').textContent = (A.a === '1900' ? 'The detailed map sheet for this place dates from ' : 'The map sheet for this place dates from ') + a + '.'; } catch { /* jääb üldine aeg */ }
}
/** Väikesed pildid samast kohast igal ajal. Tulevad ükshaaval, et suur kaart ei jääks nende taha ootama. */
let pildiNr = 0, pildiKoht, ootaja; function ajapildid(k) {
  const [x, y] = [k.x, k.y].map(Math.round), v = x + ',' + y; if (v === pildiKoht) return; pildiKoht = v; const nr = ++pildiNr, e = $('ajapildid'); ootaja?.disconnect();
  e.innerHTML = AJAD.map((A, i) => `<button type="button" data-i="${i}" aria-pressed="${i === aeg}" aria-label="${A.a}: ${A.n}"><img alt="" width="360" height="240"><u></u><b>${A.a}</b></button>`).join('');
  const P = { request: 'GetMap', bbox: [x - 480, y - 320, x + 480, y + 320].join(), width: 360, height: 240, format: 'image/jpeg' };
  ootaja = kuiPaistab(e, async () => { for (const [i, b] of [...e.children].entries()) { if (nr !== pildiNr) return; const g = b.firstChild; await new Promise(z => { g.onload = () => { g.classList.add('valmis'); b.classList.remove('tyhi'); z(); }; g.onerror = () => { b.classList.add('tyhi'); z(); }; setTimeout(z, 6000); g.src = i === VIIMANE ? paring(P, 'EESTIFOTO').replace('/ajalooline?', '/fotokaart?') : paring(P, AJAD[i].kihid); }); } });
}
function koht2(k, { suum = 14.6, lend = true } = {}) {
  siin = k; if (oma) $('info').innerHTML = ''; $('pealkiri').textContent = oma ? k.t : 'What was here a hundred years ago?'; $('alapealkiri').textContent = oma ? 'Drag the time to see what was here before.' : `For example ${k.t}. Drag the time or type your address.`; hash(); tekst(); ajapildid(k); $('lingid').innerHTML = siia(k, ['maapind', 'fotod', 'parand', 'loomad']);
  if (!m) return; nool?.remove(); nool = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) lenda(m, k.x, k.y, Math.max(suum, Math.min(16.5, m.getZoom())));
}
const naide = ([t, lon, lat]) => { const [x, y] = LEST.xy(lon, lat); return { t, x, y }; };

(async () => {
  $('ajad').lastElementChild.innerHTML = AJAD.map(a => `<button type="button">${a.a}</button>`).join('');
  $('ajad').lastElementChild.onclick = e => { const i = [...$('ajad').lastElementChild.children].indexOf(e.target); if (i >= 0) vali(i); };
  $('ajapildid').onclick = e => { const b = e.target.closest('button'); if (b) { leheKoht(0); vali(+b.dataset.i); } };
  const l = $('liugur'); l.max = VIIMANE; l.value = liug = aeg;
  l.addEventListener('input', () => { cancelAnimationFrame(joon2); liug = +l.value; lae(Math.floor(liug)); lae(Math.ceil(liug)); const i = Math.round(liug); if (i !== aeg) { aeg = i; tekst(); } naitaAega(); });
  l.addEventListener('change', () => vali(Math.round(+l.value)));
  l.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -9, End: 9 }[e.key]; if (s) { e.preventDefault(); vali(Math.max(0, Math.min(VIIMANE, aeg + s))); } });
  $('naited').innerHTML = KOHAD.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join('');
  $('naited').onclick = e => { const k = KOHAD[e.target.dataset.i]; if (k) { kirjuta(k[0]); leheKoht(0); oma = true; koht2(naide(k), { suum: 14 }); } };
  // Koha valimisel läheb telefonis leht alla: aja riba jääb näha ja kaardile jääb rohkem ruumi
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { oma = true; leheKoht(0); koht2(k); }, () => { oma = false; koht2(naide(KOHAD[0])); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); oma = true; leheKoht(0); koht2(k); });
  const algus = decodeURIComponent(location.hash.slice(1)).split('|'), kindel = +algus[1] && +algus[2]; if (AJAD.some(a => a.a === algus[3])) { aeg = AJAD.findIndex(a => a.a === algus[3]); l.value = liug = aeg; }
  if (kindel) { oma = true; siin = { t: algus[0] || 'Place on the map', x: +algus[1], y: +algus[2] }; if (algus[0]) kirjuta(algus[0]); } else { siin = naide(KOHAD[0]); meenuta(k => { oma = true; siin = k; kirjuta(k.t); }); }
  koht2(siin); leheKoht(oma ? 0 : 1);
  m = await avaKaart({ asukoht: siit, keskel: LEST.ll(siin.x, siin.y), suum: oma ? 14.6 : 14 });
  m.addSource('aeg' + VIIMANE, { type: 'raster', scheme: 'tms', tileSize: 256, maxzoom: 18, bounds: [21, 57.4, 28.4, 59.9], tiles: ['https://tiles.maaamet.ee/tm/tms/1.0.0/foto@GMC/{z}/{x}/{y}.jpg'] });
  m.addLayer({ id: 'aeg' + VIIMANE, type: 'raster', source: 'aeg' + VIIMANE, layout: { visibility: 'none' }, paint: { 'raster-opacity-transition': { duration: 0 } } }, nimed()[0]);
  m.jumpTo({ center: LEST.ll(siin.x, siin.y), zoom: oma ? 14.6 : 14, padding: varu(20) }); koht2(siin, { lend: false });
  let ajasti, hoiatus = false; const uus = () => { vaade = arvutaVaade(); $('suurenda').hidden = !!vaade; if (!vaade && !hoiatus) naitaAega(); hoiatus = !vaade; vali(aeg, true); };
  m.on('moveend', () => { clearTimeout(ajasti); ajasti = setTimeout(uus, 220); }); m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
  $('suurenda').onclick = () => m.easeTo({ zoom: 13.5, padding: varu(20), duration: rahulik.matches ? 0 : 700 }); uus();
})();
