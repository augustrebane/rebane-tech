// Kelle maa: riigi, valla, linna või eraisiku oma. Kogu Eesti kohta on maa.json ja riigimaa.webp (tooriistad/avaandmed/maaomand.py), lähedal küsib leht maatükid Maa- ja Ruumiameti katastrist. Omanike nimesid andmetes ei ole
let m, D, siin, vald, koduM, on, nihe = 0, kirjuta = () => {};
const WFS = 'https://gsavalik.envir.ee/geoserver/kataster/wfs?service=WFS&version=2.0.0&request=GetFeature&typeNames=kataster:ky_kehtiv&outputFormat=application/json&propertyName=geom,tunnus,ov_nimi,siht1,siht2,pindala,maks_hind,omvorm&bbox=';
const VARV = ['#7db2ff', '#ffce63', '#8f97c4', '#c99bff'], NIMI = ['Riigi maa', 'Valla või linna maa', 'Eramaa', 'Muu omaniku maa'], RUUT = 1000, RAADIUS = 500, KAST = [[21.70, 59.75], [28.25, 59.75], [28.25, 57.50], [21.70, 57.50]];
const LIIK = { Riigiomand: 0, Munitsipaalomand: 1, Eraomand: 2, 'Kinnistamata eraomand': 2 }, liik = t => LIIK[t.omvorm] ?? 3, linn = n => n === 'Tallinn' || n.endsWith(' linn');
const SIHT = { MAATULUNDUSMAA: 'Põllu- ja metsamaa', KAITSEALUNE_MAA: 'Kaitsealune maa', ELAMUMAA: 'Elamumaa', TRANSPORDIMAA: 'Teede ja tänavate maa', TOOTMISMAA: 'Tootmismaa', TURBATOOSTUSMAA: 'Turbatööstuse maa', ULDKASUTATAV_MAA: 'Kõigile avatud maa', RIIGIKAITSEMAA: 'Riigikaitsemaa', MAETOOSTUSMAA: 'Mäetööstuse maa', VEEKOGUDE_MAA: 'Veekogude maa', UHISKONDLIKE_EHITISTE_MAA: 'Ühiskondlike ehitiste maa', ARIMAA: 'Ärimaa', JAATMEHOIDLA_MAA: 'Jäätmehoidla maa', SOTSIAALMAA: 'Sotsiaalmaa' };
const NAITED = [['Tartu Raekoja plats', 659218, 6474296], ['Käsmu', 608221, 6608903], ['Otepää', 646885, 6437793], ['Vabaduse väljak, Tallinn', 542400, 6588900]];
const RAAM = [[21.8, 57.5], [28.2, 59.7]], ules = () => { document.querySelector('.sisu').scrollTop = 0; }, osa = v => v > 0 && v < 1 ? 'alla 1%' : `${Math.round(v)}%`, summa = L => L.reduce((a, b) => a + b, 0);
/** Neli rida: kui suur osa maast kellele kuulub. `L` on suurused liikide kaupa. */
const jaotus = (L, vesi = 0) => { const S = summa(L) + vesi || 1; return `<ul class="maakonnad jaamad tervisread seisab">${[[2, L[2]], [0, L[0]], [1, L[1]], [3, L[3]], [4, vesi]].filter(([i, v]) => i < 3 || v / S > .004).sort((a, b) => a[0] === 4 ? 1 : b[0] === 4 ? -1 : b[1] - a[1]).map(([i, v]) => `<li><span>${i === 4 ? 'Vesi või maatükita ala' : NIMI[i]}</span><i style="--p:${v / S * 100}%;--vt:${i === 4 ? '#3d6f9e' : VARV[i]}"></i><b>${osa(v / S * 100)}</b></li>`).join('')}</ul>`; };
const suurus = v => v < 1e4 ? `${nf(v)} m²` : `${(v / 1e4).toLocaleString('et-EE', { maximumFractionDigits: v < 1e6 ? 1 : 0 })} ha`, valjakuid = v => { const n = v / 7140; return n < 1.5 ? '' : ` ehk umbes ${nf(n < 20 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : Math.round(n / 10) * 10)} jalgpalliväljakut`; };

/* ---- Maatükid allikast, kilomeetriste ruutudena ---- */
const TYKID = new Map(), RUUDUD = new Map(); let jarg = Promise.resolve(), toos = 0; const ootel = [];
/** Korraga neli päringut. Allikas vastab umbes iga kolmas kord veaga, seepärast proovime kohe uuesti, kokku kuni üheksa korda. */
const kysi = async b => { if (toos >= 4) await new Promise(r => ootel.push(r)); toos++; try { for (let i = 0; ; i++) try { const r = await fetch(`${WFS}${b.join()},EPSG:3301`, { signal: AbortSignal.timeout(20000) }); return (await r.json()).features; } catch (e) { if (i > 7) throw e; await new Promise(r => setTimeout(r, 120 * (i + 1))); } } finally { toos--; ootel.shift()?.(); } };
function kilomeeter(i, j) {
  const v = `${i}|${j}`; if (!RUUDUD.has(v)) RUUDUD.set(v, kysi([i * RUUT, j * RUUT, (i + 1) * RUUT, (j + 1) * RUUT]).then(L => { for (const f of L) if (f.geometry && !TYKID.has(f.properties.tunnus)) { const g = f.geometry, P = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates), X = P.flatMap(p => p[0].map(q => q[0])), Y = P.flatMap(p => p[0].map(q => q[1])); TYKID.set(f.properties.tunnus, { ...f.properties, P, k: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] }); } }).catch(e => { RUUDUD.delete(v); throw e; }));
  return RUUDUD.get(v);
}
const kastis = (a, b, c, d) => { const L = []; for (let i = Math.floor(a / RUUT); i <= Math.floor(c / RUUT); i++) for (let j = Math.floor(b / RUUT); j <= Math.floor(d / RUUT); j++) L.push([i, j]); return L; };
const sees = (t, x, y) => { if (x < t.k[0] || x > t.k[2] || y < t.k[1] || y > t.k[3]) return false; let s = false; for (const p of t.P) for (const R of p) for (let i = 0, j = R.length - 1; i < R.length; j = i++) if (R[i][1] > y !== R[j][1] > y && x < (R[j][0] - R[i][0]) * (y - R[i][1]) / (R[j][1] - R[i][1]) + R[i][0]) s = !s; return s; };
const tykk = (x, y) => { for (const t of TYKID.values()) if (sees(t, x, y)) return t; };
/** Kui suur osa maast kuni 500 m kaugusel kellele kuulub: joonistame maatükid väikesele pildile ja loeme värvid kokku. */
function ymbrus(x, y) {
  const n = 250, k = n / RAADIUS / 2, C = document.createElement('canvas'); C.width = C.height = n; const q = C.getContext('2d', { willReadFrequently: true }), V = ['#ff0000', '#00ff00', '#0000ff', '#ff00ff']; for (const t of TYKID.values()) { if (t.k[0] > x + RAADIUS || t.k[2] < x - RAADIUS || t.k[1] > y + RAADIUS || t.k[3] < y - RAADIUS) continue; q.fillStyle = V[liik(t)]; for (const p of t.P) { q.beginPath(); for (const R of p) { R.forEach(([a, b], i) => q[i ? 'lineTo' : 'moveTo']((a - x + RAADIUS) * k, (y + RAADIUS - b) * k)); q.closePath(); } q.fill('evenodd'); } }
  const A = q.getImageData(0, 0, n, n).data, L = [0, 0, 0, 0]; let vesi = 0; for (let j = 0, i = 0; j < n; j++) for (let a = 0; a < n; a++, i += 4) { if (Math.hypot(a + .5 - n / 2, j + .5 - n / 2) > n / 2) continue; const r = A[i] > 127, g = A[i + 1] > 127, b = A[i + 2] > 127; if (A[i + 3] < 128 || !r && !g && !b) vesi++; else L[g ? 1 : r && b ? 3 : r ? 0 : 2]++; } return [L, vesi];
}

/* ---- Leht ---- */
const kogu = () => Object.values(D.ov).reduce((s, L) => s.map((v, i) => v + L[i]), [0, 0, 0, 0]), osad = n => { const L = D.ov[n], S = summa(L); return L.map(v => v / S * 100); };
function naitaAlgust() {
  siin = vald = on = null; $('pealkiri').textContent = 'Kelle maa peal sa seisad?'; $('alapealkiri').textContent = 'Kirjuta aadress või vajuta kaardile.'; const L = Object.keys(D.ov).map(n => [osad(n)[0], n]).sort((a, b) => b[0] - a[0]);
  $('info').innerHTML = `<h2>Vaata näidet</h2><div class="kiibid">${NAITED.map(([n], i) => `<button type="button" data-n="${i}">${n}</button>`).join('')}</div><h2>Kellele kuulub Eesti maa?</h2>${jaotus(kogu())}<h2>Kus on riigi maad kõige rohkem? <small>Osa valla või linna maast</small></h2>${tulbaread(L.slice(0, 5).map(([v, n]) => [v, n, osa(v), n]), 'v', undefined, 100)}<h2>Kus on seda kõige vähem?</h2>${tulbaread(L.slice(-5).reverse().map(([v, n]) => [v, n, osa(v), n]), 'v', undefined, 100)}`; ules(); kaardile();
}
/** Vald või linn: kellele selle maa kuulub. */
function naitaValda(n) {
  vald = n; siin = on = null; leheKoht(1); const P = osad(n); $('pealkiri').textContent = `${n}: ${osa(P[0])} maast on riigi oma`; $('alapealkiri').textContent = `Eesti keskmine on ${osa(kogu()[0] / summa(kogu()) * 100)}.`;
  $('info').innerHTML = `${tagasiNool('Kogu Eesti')}<h2>Kellele kuulub maa?</h2>${jaotus(D.ov[n])}<p class="mut">Suurenda kaarti, siis näed üksikuid maatükke. Vajuta maatükile ja näed, kelle oma see on.</p>`; ules(); kaardile(true);
}
const PEALKIRI = t => [`Siin on riigi maa`, linn(t.ov_nimi) ? 'Siin on linna maa' : 'Siin on valla maa', 'Siin on eramaa', { Segaomand: 'Sellel maal on mitu omanikku', 'Omandi ulatus selgitamisel': 'Selle maa omanik on veel selgitamisel' }[t.omvorm] || (t.omvorm ? 'Siin on avalik-õigusliku asutuse maa' : 'Selle maa omanikku ei ole andmetes kirjas')][liik(t)];
/** Kas siin tohib käia: keskkonnaseadustiku üldosa seadus, paragrahvid 32–36. */
const TOHIB = t => t.siht1 === 'ELAMUMAA' && liik(t) === 2 ? 'Kodu õues tohib võõras olla ainult omaniku loal.' : t.siht1 === 'RIIGIKAITSEMAA' ? 'Riigikaitsemaal võib käimine olla keelatud. Vaata silte.' : liik(t) === 2 ? 'Jalgsi tohid käia, kui omanik ei ole maad piiranud ega keelavat silti pannud. Hoone juures õues tohid olla ainult omaniku loal.' : 'Jalgsi tohid enamasti käia. Mõnes kohas on see siiski keelatud, näiteks kaitseala osas või hoone õues. Vaata silte.';
const KORJA = t => t.siht1 === 'ELAMUMAA' || t.siht1 === 'RIIGIKAITSEMAA' || !['MAATULUNDUSMAA', 'KAITSEALUNE_MAA'].includes(t.siht1) ? '' : ' Marju ja seeni tohid korjata, kui omanik ei ole seda keelanud.';
async function naita(k, raami = true) {
  const nr = ++nihe; siin = k; vald = on = null; $('pealkiri').textContent = 'Vaatan, kelle maa see on …'; $('alapealkiri').textContent = k.t; $('info').innerHTML = `${tagasiNool('Kogu Eesti')}<p class="ootab">Laen maatükke …</p>`; ules(); kaardile(raami);
  try { await kilomeeter(Math.floor(k.x / RUUT), Math.floor(k.y / RUUT)); } catch { if (nr === nihe) { $('pealkiri').textContent = 'Maatükke ei saanud laadida'; $('info').innerHTML = `${tagasiNool('Kogu Eesti')}<p>Maa- ja Ruumiameti andmebaas praegu ei vasta. Proovi varsti uuesti.</p><button type="button" class="nupp" data-uuesti>Proovi uuesti</button>`; } return; }
  if (nr !== nihe) return; const t = on = tykk(k.x, k.y);
  if (t) { $('pealkiri').textContent = PEALKIRI(t); $('alapealkiri').textContent = `${SIHT[t.siht1] || 'Sihtotstarbeta maa'}, maatüki suurus on ${suurus(t.pindala)}${valjakuid(t.pindala)}.`; } else { $('pealkiri').textContent = 'Siin ei ole ühtegi maatükki'; $('alapealkiri').textContent = 'See on vesi või muu ala, mida katastris ei ole.'; }
  const n = t?.ov_nimi, sisu = ym => `${tagasiNool('Kogu Eesti')}${t ? `<h2>Kas ma tohin siin käia?</h2><p>${TOHIB(t)}${KORJA(t)}</p>` : ''}<h2>Kellele kuulub maa siin ümbruses? <small>Kuni 500 m kaugusel</small></h2>${ym}${t ? `<h2>Maatüki andmed</h2>${faktid([['Sihtotstarve', SIHT[t.siht1] || 'Määramata'], ['Suurus', suurus(t.pindala)], ...(+t.maks_hind ? [['Maksustamishind', `${nf(+t.maks_hind)} €`]] : []), ['Katastritunnus', t.tunnus]])}<p class="mut">Maksustamishind on riigi hinnang, millest arvutatakse maamaks. See ei ole müügihind.</p>` : ''}${n && D.ov[n] ? `<h2>${esc(n)} <small>Kellele kuulub maa</small></h2>${jaotus(D.ov[n])}` : ''}<h2 class="veel">Veel selle koha kohta</h2><div class="lingid">${siia(k, ['kodu', 'majad', 'vanad', 'maasees'])}</div>`;
  $('info').innerHTML = sisu('<p class="ootab">Loen ümbruse maatükke …</p>'); ules(); tykid(); const hoia = () => document.querySelector('.sisu').scrollTop;
  try { await Promise.all(kastis(k.x - RAADIUS, k.y - RAADIUS, k.x + RAADIUS, k.y + RAADIUS).map(r => kilomeeter(...r))); } catch { if (nr === nihe) { $('info').innerHTML = sisu('<p class="mut">Ümbruse maatükke ei saanud praegu laadida.</p>'); } return; }
  if (nr !== nihe) return; const y = hoia(); $('info').innerHTML = sisu(jaotus(...ymbrus(k.x, k.y))); document.querySelector('.sisu').scrollTop = y; tykid();
}
function vali(k) { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }

/* ---- Kaart ---- */
/** Maatükid kaardile. Lähedal küsime allikast kõik nähtavad ruudud. */
const LL = new WeakMap(), kuju = t => { if (!LL.has(t)) LL.set(t, t.P.map(p => p.map(R => R.map(q => LEST.ll(...q))))); return LL.get(t); }, tykiks = t => ({ type: 'Feature', geometry: { type: 'MultiPolygon', coordinates: kuju(t) }, properties: { i: liik(t) } });
function tykid() {
  if (!m) return; const L = []; if (m.getZoom() > 12.7) { const b = m.getBounds(), P = [[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()], [b.getWest(), b.getNorth()], [b.getEast(), b.getSouth()]].map(q => LEST.xy(...q)), X = P.map(p => p[0]), Y = P.map(p => p[1]), [a, c, d, e] = [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; for (const t of TYKID.values()) if (t.k[0] < d && t.k[2] > a && t.k[1] < e && t.k[3] > c) L.push(tykiks(t)); }
  allikas(m, 'tykid', FC(L)); allikas(m, 'on', FC(on ? [tykiks(on)] : []));
}
let kysin = 0; async function lahedal() {
  if (!m || m.getZoom() < 12.8) return tykid(); const nr = ++kysin, b = m.getBounds(), P = [[b.getWest(), b.getSouth()], [b.getEast(), b.getNorth()], [b.getWest(), b.getNorth()], [b.getEast(), b.getSouth()]].map(q => LEST.xy(...q)), X = P.map(p => p[0]), Y = P.map(p => p[1]), [x, y] = LEST.xy(m.getCenter().lng, m.getCenter().lat);
  const L = kastis(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)).map(([i, j]) => [i, j, Math.hypot((i + .5) * RUUT - x, (j + .5) * RUUT - y)]).sort((a, c) => a[2] - c[2]).slice(0, 36); tykid(); let aeg = 0; const naeb = () => { if (nr === kysin && !aeg) aeg = setTimeout(() => { aeg = 0; tykid(); }, 250); }; await Promise.all(L.map(([i, j]) => kilomeeter(i, j).then(naeb).catch(() => {})));
}
let PIIRID; const vallaPiir = async n => { PIIRID ??= hangi('../rahvastik/piirid.json'); const K = (await PIIRID).k[n]; return K && K.map(q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push([36e4 + (x += q[i]) * 100, 637e4 + (y += q[i + 1]) * 100]); return [...o, o[0]]; }); };
async function kaardile(raami) {
  if (!m) return; koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null; tykid(); allikas(m, 'vald', FC([])); const n = vald;
  if (siin && raami) mahutaKohad(m, [[siin.x - 420, siin.y - 420], [siin.x + 420, siin.y + 420]], { maxZoom: 15.4, padding: varu(20, true) });
  if (n) { let K; try { K = await vallaPiir(n); } catch { return; } if (K && vald === n) { allikas(m, 'vald', FC(K.map(R => joon(R)))); if (raami) mahutaKohad(m, K.flat(), { padding: varu(30, true) }); } }
}
function joonista() {
  const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a]; reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); m.addSource('riigimaa', { type: 'image', url: 'riigimaa.webp', coordinates: KAST });
  m.addLayer({ id: 'riigimaa', type: 'raster', source: 'riigimaa', maxzoom: 13.7, paint: { 'raster-opacity': z(6, .78, 11, .62, 12.6, .5, 13.6, 0), 'raster-fade-duration': 0 } }, N);
  for (const i of ['tykid', 'on', 'vald']) allikas(m, i, FC([]));
  m.addLayer({ id: 'tykid', type: 'fill', source: 'tykid', minzoom: 12.9, paint: { 'fill-color': ['match', ['get', 'i'], 0, VARV[0], 1, VARV[1], 3, VARV[3], VARV[2]], 'fill-opacity': z(12.9, 0, 13.6, ['match', ['get', 'i'], 2, .07, .5]) } }, N);
  m.addLayer({ id: 'servad', type: 'line', source: 'tykid', minzoom: 12.9, paint: { 'line-color': ['match', ['get', 'i'], 0, VARV[0], 1, VARV[1], 3, VARV[3], '#c9cff0'], 'line-width': z(13, .4, 16, 1.2), 'line-opacity': z(12.9, 0, 13.6, .6) } }, N);
  m.addLayer({ id: 'vald', type: 'line', source: 'vald', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 2.4 } }, N);
  m.addLayer({ id: 'on-pind', type: 'fill', source: 'on', paint: { 'fill-color': '#fff', 'fill-opacity': .2 } }, N); m.addLayer({ id: 'on', type: 'line', source: 'on', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-width': 3 } }, N);
  legend(m, [['ruut', VARV[0], NIMI[0]], ['ruut', VARV[1], NIMI[1]], ['ruut', '#3a4272', NIMI[2]], ['ruut', VARV[3], 'Muu omanik']]);
}
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await hangi('maa.json'); } catch (e) { return viga($('info'), e); }
  $('seis').textContent = kp(D.seis); const kohaks = k => { if (k) { kirjuta(k.t); vali(k); } }, siit = (lon, lat) => kaardilt(lon, lat, kohaks), algusesse = () => { nihe++; naitaAlgust(); m?.fitBounds(RAAM, { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  ajalugu.lisa.v = [() => vald, n => { if (n) naitaValda(n); }]; $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { n, v } = b.dataset; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if ('uuesti' in b.dataset) naita(siin, false); else if (v) naitaValda(v); else if (n) { const [t, x, y] = NAITED[n]; kohaks({ t, x, y }); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { naitaAlgust(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds(RAAM, { padding: varu(10), duration: 0 }); kaardile(true); m.on('moveend', lahedal); lahedal(); m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
})();
