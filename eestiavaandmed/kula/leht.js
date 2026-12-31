// Kõik Eesti külad, alevikud, alevid ja linnad. Lood laetakse omavalitsuse kaupa alles siis, kui neid vaja on.
let D, OV, PY, m, valitud, nool, jrk = 0, kirjuta = () => {}; const lood = {};
const kus = k => `${k.ov[0]}, ${k.ov[1]}`, liik = k => k.n.toLocaleLowerCase('et').endsWith(k.liik) ? '' : k.liik;
const kursiiv = s => esc(s).replace(/&lt;(\/?)i&gt;/g, '<$1i>');
const lugu = k => (lood[k.o] ??= hangi(`lood/${k.o}.json`).catch(e => { delete lood[k.o]; throw e; })).then(o => o[k.i] || {});
const NAITED = ['Käsmu', 'Altja', 'Koguva', 'Viinistu', 'Panga', 'Kassari', 'Kuremäe', 'Taevaskoja', 'Rõuge', 'Palamuse', 'Tõstamaa', 'Lemsi'];
const juhu = () => { const L = D.filter(k => k.lugu); return L[Math.floor(Math.random() * L.length)]; };
/** Aadressi või kaardikoha küla, alevik, alev või linn. */
const kylaks = a => { const nimi = s => norm(s || '').replace(/ (küla|alevik|alev|linn)$/, ''), leia = s => D.find(k => k.ov[0] === a.kov && k.q === nimi(s)); return leia(a.asula) || leia(a.kov); };
/** Leiab nime järgi, ka ilma täpitähtedeta ja koos valla või liigiga („Koguva küla, Muhu vald"); kui nime ei ole, siis aadressi järgi. */
async function otsiKyla(q) {
  const n = lame(q), o = norm(q), sonad = n.split(' '), rida = k => ({ t: k.n, pikk: [liik(k), kus(k)].filter(Boolean).join(', '), k });
  const hinne = k => k.l === n ? 0 : k.l.startsWith(n) ? 1 : lame(k.muu || '').startsWith(n) ? 2 : k.l.includes(n) ? 3 : sonad.every(s => k.koik.some(w => w.startsWith(s))) ? (k.l.startsWith(sonad[0]) ? 4 : 5) : 9;
  const L = D.map(k => [hinne(k) + (k.q.includes(o) ? 0 : .5), k]).filter(r => r[0] < 9).sort((p, r) => p[0] - r[0] || p[1].n.localeCompare(r[1].n, 'et')).slice(0, 12).map(([, k]) => rida(k));
  if (L.length) return L;
  if (/^(tallinn|kohtla-järve)/.test(n)) return Object.assign([], { teade: 'Tallinna ja Kohtla-Järvet selles nimekirjas ei ole.' });
  const A = (await aadressid(q)).map(a => [a, kylaks(a)]).filter(r => r[1]);
  return A.filter((r, i) => A.findIndex(z => z[1] === r[1]) === i).map(([a, k]) => ({ ...rida(k), pikk: 'Aadress: ' + a.pikk }));
}
async function vali(k, { kirjutaVali = true, tosta = true } = {}) {
  valitud = k; const nr = ++jrk; ajalukku('#' + k.i); if (kirjutaVali) kirjuta(k.n); if (tosta) leheKoht(1);
  $('pealkiri').textContent = k.n; $('alapealkiri').textContent = [liik(k), k.muu && 'ka ' + k.muu, kus(k)].filter(Boolean).join(', '); $('info').innerHTML = '<p class="ootab">Laen …</p>'; kaardile(k);
  let d; try { d = await lugu(k); } catch (e) { if (nr === jrk) viga($('info'), e); return; } if (nr !== jrk) return;
  const P = PY.map(p => [Math.hypot(p[1] - k.x, p[2] - k.y) / 1000, p[0] || 'Nimeta pühapaik']).filter(p => p[0] < 15).sort((a, b) => a[0] - b[0]);
  const L = D.filter(z => z !== k).map(z => [Math.hypot(z.x - k.x, z.y - k.y), z]).sort((a, b) => a[0] - b[0]).slice(0, 6);
  const seletus = (d.t || []).map(t => `<p lang="et">${kursiiv(t)}</p>`).join('');
  $('info').innerHTML = tagasiNool('Kõik kohad') + (d.nm?.length ? `<ol class="nimed">${[...d.nm, ['täna', k.n]].map(([a, b]) => `<li><small>${esc(a)}</small>${esc(b)}</li>`).join('')}</ol>` : '')
    + `<h2>Kust nimi tuli?</h2>` + (d.m ? '<p class="mut">Samas vallas või linnas on mitu sama nimega kohta. Siin on nende kõigi kirjeldused.</p>' : '')
    + (d.s ? `<p lang="et">${esc(d.s)}</p><details><summary>Kohanimeraamatu täielik tekst</summary>${seletus}</details>` : seletus || '<p>Kohanimeraamatust me selle koha kirjeldust ei leidnud.</p>')
    + (d.a ? `<p class="mut"><a href="https://arhiiv.eki.ee/dict/knr/index.cgi?Q=${encodeURIComponent(d.a)}&F=M">Loe kohanimeraamatust</a></p>` : '')
    + (d.l ? `<h2>Mida siin lauldi?</h2><p class="laul" lang="et">${esc(d.l.join('\n'))}</p><p class="mut">${esc(d.koht)}. Viide: ERAB, ${esc(d.ref)}.</p>` : '')
    + (d.arv ? `${d.l ? '' : '<h2>Regilaulud</h2>'}<p>${esc(d.kh)} kihelkonnast on kirja pandud ${nf(d.arv)} regilaulu. <a href="https://www.folklore.ee/regilaul/andmebaas/?ln=ee">Otsi laule andmebaasist</a></p>` : '')
    + `<h2>Pühapaigad lähedal</h2>` + (P.length ? `<p>Kuni 15 km kaugusel on kirjas ${nf(P.length)} ${P.length === 1 ? 'looduslik pühapaik' : 'looduslikku pühapaika'}.${P.length > 6 ? ' Lähimad:' : ''}</p><ul>${P.slice(0, 6).map(p => `<li>${esc(p[1])}, ${nf(p[0], 1)} km</li>`).join('')}</ul>` : '<p>Kuni 15 km kaugusel ei ole ühtegi looduslikku pühapaika kirjas.</p>')
    + `<div class="lingid">${siia({ t: k.n, x: k.x, y: k.y }, ['vanad:1935', 'parand', 'fotod', 'loomad'])}</div>`
    + `<h2>Naaberkohad</h2><div class="kiibid">${L.map(([, z]) => `<button type="button" data-k="${z.i}">${esc(z.n)}</button>`).join('')}<button type="button" data-k="juhu">Juhuslik koht</button></div>`;
  document.querySelector('.sisu').scrollTop = 0;
}
function kaardile(k) { if (!m) return; nool?.remove(); nool = mark(m, k.x, k.y, { ikoon: 'kula', varv: '#f2701c', nimi: k.n, valitud: true }); m.setFilter('kulad', ['all', ['!', ['has', 'point_count']], ['!=', ['get', 'i'], k.i]]); m.setFilter('kulad-nimi', ['all', ['!', ['has', 'point_count']], ['!=', ['get', 'i'], k.i]]); lenda(m, k.x, k.y, Math.max(11.5, m.getZoom())); }
(async () => {
  let a; try { [a, PY] = await Promise.all([hangi('kylad.json'), hangi('pyhad.json')]); } catch (e) { return viga($('info'), e); }
  OV = a.ov; D = a.read.map(([i, n, l, o, x, y, lugu, muu]) => ({ i, n, liik: l, o, ov: OV[o], x, y, lugu, muu, q: norm(n), l: lame(n), koik: lame(`${n} ${muu || ''} ${l} ${OV[o].join(' ')}`).split(' ') }));
  const id = new Map(D.map(k => [k.i, k]));
  kirjuta = otsing($('otsi'), $('vasted'), otsiKyla, v => vali(v.k, { kirjutaVali: false }), () => algusesse()); ajalugu.taasta = h => { const k = id.get(h); if (k) vali(k); return k; };
  $('info').onclick = e => { const k = e.target.dataset?.k; if (e.target.closest('.tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (k) vali(k === 'juhu' ? juhu() : id.get(k)); };
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">Siin on ${nf(D.length)} küla, alevikku, alevit ja linna. ${nf(D.filter(k => k.lugu).length)} kohal on nime lugu.</p></div><div class="kiibid"><button type="button" data-k="juhu">Juhuslik koht</button>${NAITED.map(n => D.find(k => k.n === n && k.lugu)).filter(Boolean).map(k => `<button type="button" data-k="${k.i}">${esc(k.n)}</button>`).join('')}</div>`;
  const algusse = algvaade(), algusesse = () => { valitud = null; ++jrk; nool?.remove(); nool = null; if (m) for (const i of ['kulad', 'kulad-nimi']) m.setFilter(i, ['!', ['has', 'point_count']]); algusse(m); };
  const h = decodeURIComponent(location.hash.slice(1)).split('|'), algus = id.get(h[0]) || h[1] && D.find(k => k.q === norm(h[0]).replace(/ (kula|küla|alevik|alev|linn)$/, '') && k.ov[0] === h[1]);
  if (algus) vali(algus);
  meenuta(a => { const k = kylaks(a); return k ? void vali(k) : false; });
  const siit = (lon, lat) => kaardilt(lon, lat, a => { const k = kylaks(a); k ? vali(k) : teade(/^(Tallinn|Kohtla-Järve)/.test(a.kov) ? 'Tallinna ja Kohtla-Järvet selles nimekirjas ei ole.' : 'Selle koha nime lugu siin ei ole.'); });
  m = await avaKaart({ asukoht: siit });
  m.addSource('kulad', { type: 'geojson', cluster: true, clusterRadius: 60, clusterMaxZoom: 9, data: FC(D.map(k => punkt(k.x, k.y, { i: k.i, n: k.n }))) }); allikas(m, 'pyha', FC(PY.map(p => punkt(p[1], p[2], { t: p[0] || 'Nimeta pühapaik' }))));
  m.addLayer({ id: 'pyha', type: 'circle', source: 'pyha', minzoom: 10, paint: { 'circle-radius': 6, 'circle-color': '#f2c14e', 'circle-stroke-color': '#17181a', 'circle-stroke-width': 1.5 } });
  m.addLayer({ id: 'pyha-nimi', type: 'symbol', source: 'pyha', minzoom: 12.5, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-offset': [0, .8], 'text-anchor': 'top' }, paint: { 'text-color': '#13232b', 'text-halo-color': '#fff', 'text-halo-width': 1.5 } });
  m.addLayer({ id: 'hulk', type: 'circle', source: 'kulad', filter: ['has', 'point_count'], paint: { 'circle-color': '#2c5a3f', 'circle-radius': ['step', ['get', 'point_count'], 18, 40, 22, 120, 27], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
  m.addLayer({ id: 'hulk-arv', type: 'symbol', source: 'kulad', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count'], 'text-font': ['Noto Sans Bold'], 'text-size': 14, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
  m.addLayer({ id: 'kulad', type: 'circle', source: 'kulad', filter: ['!', ['has', 'point_count']], paint: { 'circle-color': '#2c5a3f', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 7, 13, 11], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2.5 } });
  m.addLayer({ id: 'kulad-nimi', type: 'symbol', source: 'kulad', minzoom: 9.5, filter: ['!', ['has', 'point_count']], layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-offset': [0, .95], 'text-anchor': 'top' }, paint: { 'text-color': '#1f432e', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt suur', '#2c5a3f', 'Mitu küla koos, vajuta ja vaata lähemalt'], ['punkt', '#2c5a3f', 'Küla, alevik või linn'], ['kula', '#f2701c', 'Valitud koht'], PY.length && ['punkt tume', '#f2c14e', 'Pühapaik, näha lähemal']]);
  osutab(m, 'kulad'); osutab(m, 'hulk'); osutab(m, 'pyha');
  m.on('click', async e => {
    const f = vajutatud(m, e.point, ['kulad', 'hulk', 'pyha'].filter(l => m.getLayer(l))); if (!f) return siit(e.lngLat.lng, e.lngLat.lat);
    if (f.layer.id === 'pyha') hypikaken(m, f.geometry.coordinates, f.properties.t); else if (f.layer.id === 'kulad') vali(id.get(f.properties.i));
    else m.easeTo({ center: f.geometry.coordinates, zoom: await m.getSource('kulad').getClusterExpansionZoom(f.properties.cluster_id) + .3, padding: varu(), duration: rahulik.matches ? 0 : 500 });
  });
  if (valitud) kaardile(valitud); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
