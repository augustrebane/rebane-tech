// Ajaloo kaartide ühine kood: üks fail kohtadega (kohad.json), rühmad värvidega, lähimad kohad aadressile ja ühe koha lugu.
// Lehe enda osa on objektis LEHT (leht.js): ikoon, varv, ryhmad [mitmus, ainsus, värv], algus, juures(k), koht(r), siia, kihid (kaardikihid, millele vajutus läheb funktsiooni klikk).
// Koha rida: [x, y, rühm, nimi, kus, lisa]; lisa: l liik, w Vikipeedia artikkel, p pilt Wikimedia Commonsis, m mälestise number.
let K = [], m, siin = null, valitud = null, nool, koduMark, ryhm = '', nimekiri = 8, jrk = 0, kirjuta = () => {}, SEIS = '';
const X = 0, Y = 1, R = 2, NIMI = 3, KUS = 4, LISA = 5, tolgi = s => s, ainsus = i => LEHT.ryhmad[i][1], varv = i => LEHT.ryhmad[i][2];
const nimi = r => tolgi(r[NIMI]), liik = r => tolgi(r[LISA]?.l || ainsus(r[R])), kaugus = (r, k) => Math.hypot(r[X] - k.x, r[Y] - k.y), sobib = r => ryhm === '' || r[R] === +ryhm;
/** „Reigi küla" või merel „Lähim maa: Reigi küla, 20 km". */
const asukoht = s => { const [a, km] = String(s || '').split('|'); return km ? `Lähim maa: ${tolgi(a)}, ${nf(km, 1)} km` : tolgi(a); };
const rida = (i, b, s, u) => `<li><button type="button" data-i="${i}"><b>${esc(b)}</b><small>${esc(s)}</small><u>${u}</u></button></li>`;
const kohad = L => `<ul class="kohad">${L.map(([i, d]) => { const r = K[i], l = liik(r), n = nimi(r); return rida(i, n, [l.toLowerCase() === n.toLowerCase() ? '' : l, asukoht(r[KUS])].filter(Boolean).join(', '), vm(d)); }).join('')}</ul>`;
const lahimad = (k, v = -1, f = sobib) => { const L = []; for (let i = 0; i < K.length; i++) if (i !== v && f(K[i])) L.push([i, kaugus(K[i], k)]); return L.sort((a, b) => a[1] - b[1]); };
const juhuNupp = () => K.some(r => r[LISA]?.w || LEHT.lood) ? `<div class="kiibid"><button type="button" data-k="juhu">${LEHT.juhu || 'Juhuslik koht'}</button></div>` : '';

/* Vikipeedia algus ja Commonsi pilt koos autori ja litsentsiga: küsime alles siis, kui inimene koha avab. */
const viki = async w => { const d = await hangi('https://et.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(w.replace(/ /g, '_')), 9000); return d.type === 'standard' && d.extract ? `<p class="lugu" lang="et">${esc(d.extract)}</p><p class="mut">Tekst: <a href="https://et.wikipedia.org/wiki/${encodeURIComponent(w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Vikipeedia</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.et" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>` : ''; };
const puhas = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
const pilt = async (p, alt, silt = '') => {
  const d = await hangi('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 800, iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl|DateTimeOriginal', titles: 'File:' + p }), 9000), i = d.query?.pages?.[0]?.imageinfo?.[0], e = i?.extmetadata; if (!i?.thumburl || !e?.LicenseShortName) return ''; const x = new Image(); x.src = i.thumburl; /* kui pilti ei saa, tuleb tühja kasti asemel teade */ await x.decode();
  const a = puhas(e.Artist?.value).replace(/^(unknown( author| photographer)?|anonymous|teadmata)+$/i, 'autor teadmata').slice(0, 90), l = puhas(e.LicenseShortName.value).replace(/^Public domain$/i, 'vabaks kasutamiseks'), u = /^https?:/.test(e.LicenseUrl?.value) ? e.LicenseUrl.value : ''; return `<figure class="kohapilt">${silt ? `<b>${esc(silt)}</b>` : ''}<img src="${esc(i.thumburl)}" width="${+i.thumbwidth}" height="${+i.thumbheight}" alt="${esc(alt)}"><figcaption>Foto: <a href="${esc(i.descriptionurl)}" target="_blank" rel="noopener">${esc(a || 'Wikimedia Commons')}</a>, ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>` : esc(l)}</figcaption></figure>`;
};

const pealkiri = (a, b) => { $('pealkiri').textContent = a; $('alapealkiri').textContent = b; };
function umbrus(k, lend = true) {
  siin = k; valitud = null; jrk++; LEHT.valitud?.(null); nool?.remove(); nool = null; $('valik').hidden = false; history.replaceState(null, '', '#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|')));
  if (m) { koduMark?.remove(); koduMark = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) { const l = lahimad(k)[0]; lenda(m, k.x, k.y, !l ? 9 : Math.max(6.5, Math.min(13, 14.5 - Math.log2(Math.max(l[1], 400) / 400)))); } }
  const L = lahimad(k), raadius = LEHT.raadius || 10, sees = L.filter(l => l[1] < raadius * 1000).length, esimesed = ryhm === '' && LEHT.ryhmad.length > 1 && !LEHT.yhes ? LEHT.ryhmad.map((_, i) => lahimad(k, -1, r => r[R] === i)[0]).filter(Boolean).filter(([i]) => !(LEHT.peida || []).includes(K[i][R])) : null;
  pealkiri(k.t, `${raadius} km sees: ${nf(sees)} ${sees === 1 ? LEHT.nimetus[0] : LEHT.nimetus[1]}.`);
  $('info').innerHTML = (LEHT.juures?.(k, L) || '') + (esimesed ? `<h2>Sulle lähim</h2><ul class="kohad lahim-ryhm">${esimesed.sort((a, b) => a[1] - b[1]).map(([i, d]) => { const r = K[i], n = nimi(r), l = liik(r); return `<li><button type="button" data-i="${i}" style="--r:${varv(r[R])}"><b><i></i>${esc(ainsus(r[R]))}</b><small>${esc([n === l && l.toLowerCase() === ainsus(r[R]).toLowerCase() ? '' : n, asukoht(r[KUS])].filter(Boolean).join(', '))}</small><u>${vm(d)}</u></button></li>`; }).join('')}</ul>` : '')
    + `<h2>${esimesed ? 'Kõik lähedal' : 'Lähedal'}</h2>${kohad(L.slice(0, nimekiri))}${L.length > nimekiri ? '<button type="button" class="nupp vaikne veelnupp" data-k="veel">Näita veel</button>' : ''}<div class="lingid">${siia(k, LEHT.siia)}</div>`;
  if (nimekiri === 8) document.querySelector('.sisu').scrollTop = 0;
}
async function vali(i, { lend = true } = {}) {
  valitud = i; const nr = ++jrk, r = K[i], k = { x: r[X], y: r[Y] }, d = r[LISA] || {}, l = liik(r), n = nimi(r); leheKoht(1); $('valik').hidden = true; history.replaceState(null, '', `#${r[X]}.${r[Y]}`);
  pealkiri(n, [l.toLowerCase() === n.toLowerCase() ? '' : l, asukoht(r[KUS])].filter(Boolean).join('. ')); const [lon, lat] = LEST.ll(k.x, k.y);
  $('info').innerHTML = (siin ? `<button type="button" class="tagasi" data-k="tagasi"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(siin.t)}</button>` : '')
    + `<div id="pilt" class="pildikoht">${d.p ? '<p class="mut">Laen pilti …</p>' : ''}</div>${LEHT.koht?.(r, d) || ''}<div id="viki">${d.w ? '<p class="mut">Laen lugu …</p>' : ''}</div>`
    + `<div class="lingid"><a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lon.toFixed(6)}" target="_blank" rel="noopener">${NOOL}Juhata kohale</a>${siia({ t: n, ...k }, LEHT.siia.slice(0, 3))}</div>`
    + (d.m ? `<p class="mut"><a href="https://register.muinas.ee/public.php?menuID=monument&action=view&id=${d.m}" target="_blank" rel="noopener">Vaata mälestiste registrist</a></p>` : '') + `<h2>Lähedal</h2>${kohad(lahimad(k, i, () => true).slice(0, 5))}${juhuNupp()}`;
  if (LEHT.merel) document.querySelector('.lingid .peamine')?.remove(); document.querySelector('.sisu').scrollTop = 0; margi(lend);
  const pane = (id, L, veaks) => L.then(h => { if (nr === jrk) $(id).innerHTML = h; }, e => { console.warn(e); if (nr === jrk) $(id).innerHTML = veaks; });
  LEHT.avatud?.(r, d, pane); if (d.p) pane('pilt', pilt(d.p, n), ''); if (d.w) pane('viki', viki(d.w), `<p><a href="https://et.wikipedia.org/wiki/${encodeURIComponent(d.w.replace(/ /g, '_'))}" target="_blank" rel="noopener">Loe Vikipeediast</a></p>`);
}
function margi(lend) { if (!m || valitud === null) return; const r = K[valitud]; LEHT.valitud?.(r); nool?.remove(); nool = mark(m, r[X], r[Y], { ikoon: LEHT.ikoon, varv: '#f2701c', nimi: nimi(r), valitud: true }); if (lend) lenda(m, r[X], r[Y], Math.max(LEHT.merel ? 10 : 13, m.getZoom())); }
const juhu = () => { const L = K.map((r, i) => i).filter(i => sobib(K[i]) && (LEHT.lood || K[i][LISA]?.w)); if (!L.length) return teade('Selles rühmas ei ole pikemaid lugusid.'); siin = null; koduMark?.remove(); kirjuta(''); vali(L[Math.floor(Math.random() * L.length)]); };
async function otsiKohta(q) {
  const n = lame(q), V = []; let A = null; try { A = await aadressid(q); } catch { /* kohti saab otsida ka siis, kui aadressiteenus ei vasta */ }
  if (n.length > 1) K.forEach((r, i) => { const s = lame([nimi(r), r[LISA]?.s, r[LISA]?.l].filter(Boolean).join(' ')), k = s.indexOf(n); if (k >= 0) V.push([(k ? s[k - 1] === ' ' ? 1 : 2 : 0) + (r[LISA]?.w ? 0 : .5) + s.length / 200, i]); });
  const P = V.sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, i]) => ({ t: nimi(K[i]), pikk: [liik(K[i]), asukoht(K[i][KUS]), K[i][LISA]?.s].filter(Boolean).join(', '), i })); if (!A && !P.length) throw Error('otsing');
  return /\d/.test(q) ? [...P.slice(0, 2), ...(A || []).slice(0, 6)] : [...P.slice(0, 4), ...(A || []).slice(0, 5)];
}
const punktid = () => FC(K.flatMap((r, i) => sobib(r) ? [punkt(r[X], r[Y], { i, r: r[R], n: nimi(r), j: r[LISA]?.w ? 0 : 1, s: LEHT.suurus?.(r) || 7 })] : []));

(async () => {
  $('info').innerHTML = '<p>Laen kohti …</p>'; try { const [d] = await Promise.all([hangi('kohad.json'), LEHT.enne?.()]); K = d.k; SEIS = d.seis; } catch (e) { return viga($('info'), e); }
  if ($('seis')) $('seis').textContent = `Andmed on võetud ${kp(SEIS)}.`; const G = LEHT.ryhmad; $('valik').hidden = G.length < 2;
  $('ryhm').innerHTML = `<option value="">Kõik (${nf(K.length)})</option>` + G.map((g, i) => `<option value="${i}">${g[0]} (${nf(K.filter(r => r[R] === i).length)})</option>`).join('');
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">${LEHT.algus(K)}</p></div>${LEHT.algusLisa?.(K) || ''}${juhuNupp()}`;
  kirjuta = otsing($('otsi'), $('vasted'), otsiKohta, k => { leheKoht(1); nimekiri = 8; if (k.i !== undefined) { siin = null; koduMark?.remove(); vali(k.i); } else umbrus(k); });
  $('info').onclick = e => { const b = e.target.closest('[data-i], [data-k], [data-l]'); if (!b) return; if (b.dataset.l) LEHT.klikk(b.dataset.l); else if (b.dataset.i) vali(+b.dataset.i); else if (b.dataset.k === 'juhu') juhu(); else if (b.dataset.k === 'veel') { nimekiri += 12; umbrus(siin, false); } else if (b.dataset.k === 'tagasi') umbrus(siin); };
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); nimekiri = 8; umbrus(k); });
  $('ryhm').onchange = () => { ryhm = $('ryhm').value; nimekiri = 8; m?.getSource('kohad')?.setData(punktid()); if (siin) umbrus(siin, false); };
  const L = lingiKoht(), h = location.hash.slice(1).split('.'); if (L) { kirjuta(L.t); umbrus(L); } else if (h.length === 2) { const i = K.findIndex(r => r[X] === +h[0] && r[Y] === +h[1]); if (i >= 0) vali(i); }
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  m = await avaKaart({ asukoht: siit }); await LEHT.kaardile?.(m); const hulgad = K.length > 300, vaba = ['!', ['has', 'point_count']], varvid = ['match', ['get', 'r'], ...G.slice(0, -1).flatMap((g, i) => [i, g[2]]), G.at(-1)[2]];
  m.addSource('kohad', { type: 'geojson', data: punktid(), ...(hulgad ? { cluster: true, clusterRadius: 52, clusterMaxZoom: 10 } : {}) });
  if (hulgad) {
    m.addLayer({ id: 'hulk', type: 'circle', source: 'kohad', filter: ['has', 'point_count'], paint: { 'circle-color': LEHT.varv, 'circle-radius': ['step', ['get', 'point_count'], 16, 50, 20, 300, 25], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
    m.addLayer({ id: 'hulk-arv', type: 'symbol', source: 'kohad', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
  }
  m.addLayer({ id: 'kohad', type: 'circle', source: 'kohad', filter: vaba, layout: { 'circle-sort-key': ['-', 0, ['get', 'j']] }, paint: { 'circle-color': G.length > 1 ? varvid : G[0][2], 'circle-radius': LEHT.suurus ? ['interpolate', ['linear'], ['zoom'], 6, ['get', 's'], 12, ['*', ['get', 's'], 1.8]] : ['interpolate', ['linear'], ['zoom'], 6, hulgad ? 6 : 7, 14, 11], 'circle-opacity': LEHT.suurus ? .8 : 1, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'kohad-nimi', type: 'symbol', source: 'kohad', filter: vaba, minzoom: hulgad ? 12 : LEHT.nimedAlates || 8.5, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, 1], 'text-anchor': 'top', 'text-max-width': 9, 'symbol-sort-key': ['get', 'j'] }, paint: { 'text-color': '#22303a', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [hulgad && ['punkt suur', LEHT.varv, 'Mitu kohta koos, vajuta ja vaata lähemalt'], ...G.map(g => ['punkt', g[2], g[0]]), ...(LEHT.legend || []), [LEHT.ikoon, '#f2701c', 'Valitud koht']]);
  const kihid = hulgad ? ['kohad', 'hulk'] : ['kohad']; [...kihid, ...(LEHT.kihid || [])].forEach(l => osutab(m, l));
  m.on('click', async e => {
    const f = vajutatud(m, e.point, kihid), j = !f && LEHT.kihid && vajutatud(m, e.point, LEHT.kihid); if (j) return LEHT.klikk(j.properties.l); if (!f) return siit(e.lngLat.lng, e.lngLat.lat);
    if (f.layer.id === 'kohad') return vali(f.properties.i, { lend: false }); m.easeTo({ center: f.geometry.coordinates, zoom: await m.getSource('kohad').getClusterExpansionZoom(f.properties.cluster_id) + .3, padding: varu(), duration: rahulik.matches ? 0 : 500 });
  });
  if (valitud !== null) margi(true); else if (siin) umbrus(siin); else m.fitBounds([[21.8, 57.5], [28.2, LEHT.merel ? 59.95 : 59.7]], { padding: varu(10), duration: 0 });
})();
