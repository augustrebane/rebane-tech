// Ajaloo kaartide ühine kood: üks fail kohtadega (kohad.json), rühmad värvidega, lähimad kohad aadressile ja ühe koha lugu.
// Lehe enda osa on objektis LEHT (leht.js): ikoon, varv, ryhmad [mitmus, ainsus, värv], algus, juures(k), koht(r), siia, kihid (kaardikihid, millele vajutus läheb funktsiooni klikk).
// Soovi korral ka: andmed() annab {k, seis} faili kohad.json asemel; pea(K) lehe pealkirja; filtrid [võti, silt, r => sobib] nuppudena; valikud [[võti, silt]] ja vali(võti, K), mis võib rühmi muuta (rühm -1 jääb välja); avanes(r, lisa, kaib) pärast koha avamist ja lahkus(), kui koht kinni läheb; markus(r) koha rea lõpus; omalugu: lehel on oma lühike lugu ja Vikipeedia lugu avaneb nupust; hoiab(), kui tühja kohta vajutamine ei tohi praegu vaadet vahetada.
// Koha rida: [x, y, rühm, nimi, kus, lisa]; lisa: l liik, w Vikipeedia artikkel, p pilt Wikimedia Commonsis, m mälestise number.
let VABA, K = [], m, siin = null, valitud = null, nool, koduMark, ryhm = '', nimekiri = 8, jrk = 0, kirjuta = () => {}, SEIS = '';
const X = 0, Y = 1, R = 2, NIMI = 3, KUS = 4, LISA = 5, tolgi = s => s, ainsus = i => LEHT.ryhmad[i][1], varv = i => LEHT.ryhmad[i][2];
const nimi = r => tolgi(r[NIMI]), liik = r => tolgi(r[LISA]?.l || ainsus(r[R])), kaugus = (r, k) => Math.hypot(r[X] - k.x, r[Y] - k.y), sees = new Set(), sobib = r => r[R] >= 0 && (ryhm === '' || r[R] === +ryhm) && (!sees.size || LEHT.filtrid.every(([v, , f]) => !sees.has(v) || f(r)));
/** „Reigi küla" või merel „Lähim maa: Reigi küla, 20 km". */
const MAA = ['Lähim maa:', 'lähim maa:'], asukoht = (s, sees) => { const [a, km] = String(s || '').split('|'); return km ? `${MAA[+!!sees]} ${tolgi(a)}, ${nf(km, 1)} km` : tolgi(a); };
const rida = (i, b, s, u) => `<li><button type="button" data-i="${i}"><b>${esc(b)}</b><small>${esc(s)}</small><u>${u}</u></button></li>`;
const kohad = L => `<ul class="kohad">${L.map(([i, d]) => { const r = K[i], l = liik(r), n = nimi(r); const sama = l.toLowerCase() === n.toLowerCase(); return rida(i, n, [sama ? '' : l, asukoht(r[KUS], !sama), LEHT.markus?.(r)].filter(Boolean).join(', '), vm(d)); }).join('')}</ul>`;
const lahimad = (k, v = -1, f = sobib) => { const L = []; for (let i = 0; i < K.length; i++) if (i !== v && f(K[i])) L.push([i, kaugus(K[i], k)]); return L.sort((a, b) => a[1] - b[1]); };
const juhuNupp = () => K.some(r => r[LISA]?.w || LEHT.lood) ? `<div class="kiibid"><button type="button" data-k="juhu">${LEHT.juhu || 'Juhuslik koht'}</button></div>` : '';

/** Koha fotod libistatava reana, vajutus avab täisekraanil. F: [[fail, silt]] */
let lahtised = []; let servad; /** Kogu Eesti ja selle taga ka need kohad, mis on üle piiri või merel: ükski märk ei jää serva taha. */
const EESTI = () => { if (servad || !K.length) return servad || [[21.8, 57.5], [28.2, 59.7]]; const a = [21.8, 57.5], b = [28.2, LEHT.merel ? 59.95 : 59.7]; for (const r of K) { const [x, y] = LEST.ll(r[X], r[Y]); if (x < 20.5 || x > 29.5 || y < 56.8 || y > 60.3) continue; a[0] = Math.min(a[0], x - .06); a[1] = Math.min(a[1], y - .05); b[0] = Math.max(b[0], x + .06); b[1] = Math.max(b[1], y + .05); } return servad = [a, b]; };
const pildid = async (F, alt) => pildireaks((await fotod(F.map(f => f[0])).catch(() => Promise.all(F.map(otsepilt)))).map((x, i) => x && { ...x, silt: F[i][1] }).filter(Boolean), alt);
const pildireaks = (L, alt) => {
  lahtised = L.map(x => ({ alt, ...x })); if (!lahtised.length) throw Error('pildid');
  return rada(lahtised.map((x, i) => `<figure class="kohapilt${x.keskel ? ' keskel' : ''}" data-kaob><button type="button" data-pilt="${i}" aria-label="Ava pilt suurelt">${x.silt ? `<b>${esc(x.silt)}</b>` : ''}<img src="${esc(x.url)}" width="${x.w}" height="${x.h}" alt="${esc(x.alt)}"${i ? ' loading="lazy"' : ''}></button><figcaption>${x.all}</figcaption></figure>`), 'Pildid', lahtised.length > 1 ? 'fotod-rida' : 'fotod-rida yks');
};
const esifoto = r => LEHT.foto ? LEHT.foto(r) : r[LISA]?.mh ? [r[LISA].p, ''] : null;
/** Kohad, millel on pilt: rida kaarte, mida saab libistada. L: [[i, kaugus]] */
const pildirida = (L, pealkiri) => { const P = L.filter(([i]) => esifoto(K[i])).slice(0, 12); return P.length < 3 ? '' : `<section class="pildirida"><h2>${pealkiri}</h2>${rada(P.map(([i, d]) => { const [f, silt] = esifoto(K[i]); return `<button type="button" class="pildikaart" data-i="${i}" data-kaob><span><img src="${pisipilt(f, K[i][LISA].mh)}" alt="" loading="lazy" width="330" height="248">${silt ? `<i>${esc(silt)}</i>` : ''}</span><b>${esc(nimi(K[i]))}</b><small>${esc(d === undefined ? asukoht(K[i][KUS]) : vm(d))}</small></button>`; }), pealkiri, 'kaardid')}</section>`; };
const segi = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

const tagasiRida = (k, t) => tagasiNool(t, ` data-k="${k}"`);
const pealkiri = (a, b) => { $('pealkiri').textContent = a; $('alapealkiri').textContent = b; };
function umbrus(k, lend = true) {
  siin = k; valitud = null; if (m?.getLayer('kohad-nimi')) m.setFilter('kohad-nimi', VABA); jrk++; LEHT.lahkus?.(); document.body.classList.remove('koht-lahti'); LEHT.valitud?.(null); nool?.remove(); nool = null; $('valik').hidden = false; ajalukku('#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|')));
  if (m) { koduMark?.remove(); koduMark = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) { const l = lahimad(k)[0]; if (l) mahutaKohad(m, [[k.x, k.y], K[l[0]]]); else lenda(m, k.x, k.y, 9); } }
  const L = lahimad(k), raadius = LEHT.raadius || 10, sees = L.filter(l => l[1] < raadius * 1000).length, esimesed = ryhm === '' && LEHT.ryhmad.length > 1 && !LEHT.yhes ? LEHT.ryhmad.map((_, i) => lahimad(k, -1, r => r[R] === i)[0]).filter(Boolean).filter(([i]) => !(LEHT.peida || []).includes(K[i][R])) : null;
  pealkiri(k.t, sees ? `Kuni ${raadius} km kaugusel on ${nf(sees)} ${sees === 1 ? LEHT.nimetus[0] : LEHT.nimetus[1]}.` : `Kuni ${raadius} km kaugusel ei ole ühtegi ${LEHT.nimetus[1]}.`);
  read.innerHTML = tagasiRida('algus', 'Kõik kohad') + (LEHT.juures?.(k, L) || '') + (esimesed ? `<h2>${LEHT.liigiti || 'Lähim igast liigist'}</h2><ul class="kohad lahim-ryhm">${esimesed.sort((a, b) => a[1] - b[1]).map(([i, d]) => { const r = K[i], n = nimi(r), l = liik(r); return `<li><button type="button" data-i="${i}" style="--r:${varv(r[R])}"><b><i></i>${esc(ainsus(r[R]))}</b><small>${esc((x => [x, asukoht(r[KUS], x)])(n === l && l.toLowerCase() === ainsus(r[R]).toLowerCase() ? '' : n).filter(Boolean).join(', '))}</small><u>${vm(d)}</u></button></li>`; }).join('')}</ul>` : '');
  $('info').innerHTML = pildirida(L.filter(l => l[1] < raadius * 3000), 'Lähimad pildid') + `<h2>Lähimad kohad</h2>${kohad(L.slice(0, nimekiri))}${L.length > nimekiri ? '<button type="button" class="nupp vaikne veelnupp" data-k="veel">Näita veel</button>' : ''}<div class="lingid">${siia(k, LEHT.siia)}</div>`;
  if (nimekiri === 8) document.querySelector('.sisu').scrollTop = 0;
}
/** Kohad täpselt samas punktis, näiteks kaks rada ühest parklast: link hoiab meeles, mitmes neist avati. */
const samas = r => K.filter(q => q[X] === r[X] && q[Y] === r[Y]);
async function vali(i, { lend = true } = {}) {
  valitud = i; document.body.classList.add('koht-lahti'); read.innerHTML = ''; const nr = ++jrk, r = K[i], k = { x: r[X], y: r[Y] }, d = r[LISA] || {}, l = liik(r), n = nimi(r); leheKoht(1); $('valik').hidden = true; ajalukku(`#${r[X]}.${r[Y]}${samas(r).length > 1 && samas(r).indexOf(r) ? `.${samas(r).indexOf(r)}` : ''}`);
  pealkiri(n, [l.toLowerCase() === n.toLowerCase() ? '' : l, asukoht(r[KUS])].filter(Boolean).join('. ')); const [lon, lat] = LEST.ll(k.x, k.y);
  $('info').innerHTML = tagasiRida('tagasi', siin ? siin.t : 'Kõik kohad')
    + `<div id="pilt" class="pildikoht">${LEHT.vaated ? pildireaks(LEHT.vaated(r, d), esc(n)) : LEHT.pildid || d.p ? '<p class="mut">Laen pilti …</p>' : ''}</div>${LEHT.koht?.(r, d) || ''}<div id="viki">${!d.w ? '' : LEHT.omalugu ? '<div class="lugu" lang="et"></div><div class="kiibid"><button type="button" data-k="lugu">Loe pikemat lugu Vikipeediast</button></div>' : '<p class="mut">Laen lugu …</p>'}</div>`
    + `<div class="lingid">${LEHT.siht?.(r) ?? !LEHT.merel ? `<a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lon.toFixed(6)}" target="_blank" rel="noopener">${NOOL}Juhata kohale</a>` : ''}${siia({ t: n, ...k }, LEHT.siia.slice(0, 3))}</div>`
    + (d.m ? `<p class="mut">Mälestis nr ${d.m} registris</p>` : '') + `<h2>Teised kohad lähedal</h2>${kohad(lahimad(k, i, () => true).slice(0, 5))}${juhuNupp()}`;
  document.querySelector('.sisu').scrollTop = 0; margi(lend); LEHT.avanes?.(r, d, () => nr === jrk);
  const uuesti = `<button type="button" class="nupp vaikne" data-i="${i}">Proovi uuesti</button>`, pane = (id, L, veaks) => L.then(h => { if (nr === jrk) $(id).innerHTML = h; }, e => { console.warn(e); if (nr === jrk) $(id).innerHTML = veaks; });
  if (!LEHT.vaated && (LEHT.pildid || d.p)) pane('pilt', pildid(LEHT.pildid?.(d) || [[d.p, '', d.mh]], n).then(h => { setTimeout(() => LEHT.avatud?.(r, d)); return h; }), `<p class="mut">Pilti ei saanud praegu laadida.</p>${LEHT.pildid ? uuesti : ''}`); if (d.w && !LEHT.omalugu) pane('viki', viki(d.w), `<p>Lugu ei saanud praegu laadida.</p>${uuesti}`);
}
function margi(lend) { if (!m || valitud === null) return; const r = K[valitud]; LEHT.valitud?.(r); nool?.remove(); nool = mark(m, r[X], r[Y], { ikoon: LEHT.ikoon, varv: '#f2701c', nimi: nimi(r), valitud: true }); if (m.getLayer('kohad-nimi')) { const muu = ['!=', ['get', 'i'], valitud]; m.setFilter('kohad-nimi', LEHT.esil ? ['step', ['zoom'], ['all', ['==', ['get', 'e'], 1], muu], 10, muu] : ['all', VABA, muu]); }; const s = LEHT.ulatus?.(r); if (lend && s) mahutaKohad(m, [[r[X] - s, r[Y] - s], [r[X] + s, r[Y] + s]], { padding: varu(16) }); else if (lend) lenda(m, r[X], r[Y], Math.max(LEHT.merel ? 10 : 13, m.getZoom())); }
/** Pildirida on kohe pealkirja all, enne nuppe ja loendit. */
const read = document.createElement('div'); read.id = 'esiosa'; document.querySelector('.sisu').prepend(read);
/** Lehe algus: lühike lugu ja libistatavad pildid. */
const ALGUS = [$('pealkiri').textContent, $('alapealkiri').textContent];
function avaleht(puhasta = true) {
  valitud = null; if (m?.getLayer('kohad-nimi')) m.setFilter('kohad-nimi', VABA); jrk++; LEHT.lahkus?.(); document.body.classList.remove('koht-lahti'); if (puhasta) { siin = null; koduMark?.remove(); nool?.remove(); nool = null; LEHT.valitud?.(null); kirjuta(''); pealkiri(...ALGUS); $('valik').hidden = LEHT.ryhmad.length < 2; ajalukku(location.pathname); document.querySelector('.sisu').scrollTop = 0; }
  read.innerHTML = pildirida(segi(K.map((_, i) => [i]).filter(([i]) => sobib(K[i]))), 'Vaata pilte');
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">${LEHT.algus(K)}</p></div>${LEHT.algusLisa?.(K) || ''}${juhuNupp()}`;
}
const koguEesti = () => { avaleht(); m?.fitBounds(EESTI(), { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
const juhu = () => { const L = K.map((r, i) => i).filter(i => sobib(K[i]) && (LEHT.lood || K[i][LISA]?.w)); if (!L.length) return teade('Selles rühmas ei ole pikemaid lugusid.'); siin = null; koduMark?.remove(); kirjuta(''); vali(L[Math.floor(Math.random() * L.length)]); };
const lyhidalt = r => { const s = r[LISA]?.s; return Array.isArray(s) ? s[+(document.documentElement.lang === 'en')] : s; };   // kakskeelsetes andmetes on paar [eesti, inglise]
async function otsiKohta(q) {
  const n = lame(q), V = []; let A = null; try { A = await aadressid(q); } catch { /* kohti saab otsida ka siis, kui aadressiteenus ei vasta */ }
  if (n.length > 1) K.forEach((r, i) => { const s = lame([nimi(r), asukoht(r[KUS], 1), lyhidalt(r), r[LISA]?.l].filter(Boolean).join(' ')), k = s.indexOf(n); if (k >= 0) V.push([(k ? s[k - 1] === ' ' ? 1 : 2 : 0) + (r[LISA]?.w ? 0 : .5) + s.length / 200, i]); });
  const P = V.sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, i]) => ({ t: nimi(K[i]), pikk: LEHT.leid?.(K[i], n) ?? [liik(K[i]), asukoht(K[i][KUS], 1), lyhidalt(K[i])].filter(Boolean).join(', '), i })); if (!A && !P.length) throw Error('otsing');
  return /\d/.test(q) ? [...P.slice(0, 2), ...(A || []).slice(0, 6)] : [...P.slice(0, 4), ...(A || []).slice(0, 5)];
}
const punktid = () => FC(K.flatMap((r, i) => sobib(r) ? [punkt(r[X], r[Y], { i, r: r[R], n: nimi(r), j: r[LISA]?.w ? 0 : 1, s: LEHT.suurus?.(r) || 7, ...(LEHT.arv && { a: LEHT.arv(r), t: LEHT.arv(r) > 2 ? `${LEHT.arv(r)}` : '' }), e: ryhm !== '' || !LEHT.esil || LEHT.esil(r) ? 1 : 0 })] : []));

(async () => {
  let siitOk; const siitP = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => siitP.then(f => f(...c)) }); kaartP.catch(() => {}); // kaart ei oota andmeid
  $('info').innerHTML = '<p class="ootab">Laen kohti …</p>'; try { const [d] = await Promise.all([LEHT.andmed ? LEHT.andmed() : hangi('kohad.json'), LEHT.enne?.()]); K = d.k; SEIS = d.seis; } catch (e) { return viga($('info'), e); }
  if ($('seis')) $('seis').textContent = `Andmed on seisuga ${kp(SEIS)}.`; const G = LEHT.ryhmad; $('valik').hidden = G.length < 2;
  const ryhmad = () => { const P = K.filter(r => r[R] >= 0 && (!sees.size || LEHT.filtrid.every(([v, , f]) => !sees.has(v) || f(r)))); $('ryhm').innerHTML = `<option value="">Kõik (${nf(P.length)})</option>` + G.map((g, i) => `<option value="${i}">${g[0]} (${nf(P.filter(r => r[R] === i).length)})</option>`).join(''); $('ryhm').value = ryhm; }; ryhmad();
  if (LEHT.pea) { ALGUS.splice(0, 2, ...LEHT.pea(K)); pealkiri(...ALGUS); }
  if (LEHT.filtrid || LEHT.valikud) {
    const f = document.createElement('div'); f.id = 'filtrid'; let valik = LEHT.valikud?.[0][0]; const nupp = (a, v, t, on) => `<button type="button" data-${a}="${v}" aria-pressed="${on}">${t}</button>`;
    const nupud = () => { f.innerHTML = (LEHT.valikud ? `<div class="kiibid" role="group" aria-label="${LEHT.valikuNimi}">${LEHT.valikud.map(([v, t]) => nupp('v', v, t, v === valik)).join('')}</div>` : '') + (LEHT.filtrid ? `<div class="kiibid" role="group" aria-label="Näita ainult neid, kus on">${LEHT.filtrid.map(([v, t]) => nupp('f', v, t, sees.has(v))).join('')}</div>` : ''); }; nupud(); $('valik').after(f);
    f.onclick = e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.f || b.dataset.v, k = b.dataset.f ? 'f' : 'v'; if (k === 'f') sees.has(v) ? sees.delete(v) : sees.add(v); else { valik = v; LEHT.vali(v, K); if (LEHT.pea) ALGUS.splice(0, 2, ...LEHT.pea(K)); } nupud(); f.querySelector(`[data-${k}="${v}"]`)?.focus({ preventScroll: true }); ryhmad(); nimekiri = 8; m?.getSource('kohad')?.setData(punktid()); if (siin) umbrus(siin, false); else { avaleht(false); pealkiri(...ALGUS); } };
  }
  avaleht(false);
  kirjuta = otsing($('otsi'), $('vasted'), otsiKohta, k => { leheKoht(1); nimekiri = 8; if (k.i !== undefined) { siin = null; koduMark?.remove(); vali(k.i); } else umbrus(k); }, () => { nimekiri = 8; koguEesti(); });
  read.onclick = $('info').onclick = e => { const b = e.target.closest('[data-i], [data-k], [data-l], [data-pilt]'); if (!b) return; if (b.dataset.pilt) return vaata(lahtised.map(x => ({ ...x, url: x.suur })), +b.dataset.pilt, nimi(K[valitud])); if (b.dataset.k === 'lugu') { const nr = jrk; return koguLugu(b, K[valitud]?.[LISA]?.w, () => nr === jrk); } if (b.dataset.l) LEHT.klikk(b.dataset.l); else if (b.dataset.i) vali(+b.dataset.i); else if (b.dataset.k === 'juhu') juhu(); else if (b.dataset.k === 'veel') { nimekiri += 12; umbrus(siin, false); } else if (b.dataset.k === 'tagasi' || b.dataset.k === 'algus') siin && b.dataset.k === 'tagasi' ? umbrus(siin) : koguEesti(); };
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); nimekiri = 8; umbrus(k); });
  $('ryhm').onchange = () => { ryhm = $('ryhm').value; nimekiri = 8; m?.getSource('kohad')?.setData(punktid()); if (siin) umbrus(siin, false); else if (valitud === null) avaleht(false); };
  const L = lingiKoht(), lingist = () => { if (LEHT.lingist?.(kohaTunnus(location.hash))) return true; const h = location.hash.slice(1).split('.'), r = h.length === 2 || h.length === 3 ? K.filter(r => r[X] === +h[0] && r[Y] === +h[1])[+h[2] || 0] : null, i = r ? K.indexOf(r) : -1; if (i >= 0) vali(i); return i >= 0; }; if (L) { kirjuta(L.t); umbrus(L); } else { lingist(); ajalugu.kohale = lingist; }
  ajalugu.taasta = lingist;
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  siitOk(siit); m = await kaartP; await LEHT.kaardile?.(m); const hulgad = K.length > 200 && !LEHT.esil, vaba = LEHT.esil ? ['step', ['zoom'], ['==', ['get', 'e'], 1], 10, true] : ['has', 'i'], varvid = ['match', ['get', 'r'], ...G.slice(0, -1).flatMap((g, i) => [i, g[2]]), G.at(-1)[2]]; VABA = LEHT.arv ? ['all', vaba, ['>=', ['get', 'a'], ['step', ['zoom'], 20, 6, 12, 7, 5, 8, 2, 9, 1]]] : vaba;
  allikas(m, 'kohad', punktid()); const pildiga = !LEHT.suurus && !LEHT.esil, alates = K.length <= 200 ? 0 : 9.2; if (pildiga) await pisimargid(m, G.map((g, i) => [i, LEHT.margid?.[i] || LEHT.ikoon, g[2]]));
  m.addLayer({ id: 'kohad', type: 'circle', source: 'kohad', filter: vaba, layout: { 'circle-sort-key': LEHT.arv ? ['get', 'a'] : ['-', 0, ['get', 'j']] }, paint: { 'circle-color': LEHT.toonid ? ['interpolate', ['linear'], ['get', 'a'], ...LEHT.toonid.flat()] : G.length > 1 ? varvid : G[0][2], 'circle-radius': LEHT.suurus ? ['interpolate', ['linear'], ['zoom'], ...(LEHT.arv ? [5.5, ['*', ['get', 's'], .66], 7.5] : [6]), ['get', 's'], 12, ['*', ['get', 's'], 1.8]] : hulgad ? tapiraadius(K.length) : ['interpolate', ['linear'], ['zoom'], 6, LEHT.esil ? 3.5 : 7, ...(LEHT.esil ? [10, 6] : []), 14, 11], 'circle-opacity': LEHT.suurus && !LEHT.arv ? .8 : 1, 'circle-stroke-color': '#fff', 'circle-stroke-width': LEHT.esil ? ['interpolate', ['linear'], ['zoom'], 6, 1.2, 10, 2] : hulgad ? tapiserv : 2 } });
  if (pildiga) m.addLayer({ id: 'kohad-pilt', type: 'symbol', source: 'kohad', filter: vaba, minzoom: alates, layout: { 'icon-image': ['concat', 'pm-', ['get', 'r']], 'icon-size': ['interpolate', ['linear'], ['zoom'], 6, K.length > 70 ? .62 : .78, 10, .92, 14, 1.1], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'symbol-sort-key': ['-', 0, ['get', 'j']] }, paint: { 'icon-opacity': alates ? ['interpolate', ['linear'], ['zoom'], alates, 0, alates + .5, 1] : 1 } });
  // Arv ringi sees ja nimi ringi all; suurema arvuga kohad saavad nime enne
  m.addLayer({ id: 'kohad-nimi', type: 'symbol', source: 'kohad', filter: VABA, minzoom: LEHT.nimedAlates || (hulgad ? 12 : 8.5), layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, ...(LEHT.arv ? { 'text-variable-anchor': ['top', 'right', 'left', 'bottom'], 'text-radial-offset': ['interpolate', ['linear'], ['zoom'], 6, ['+', .25, ['/', ['get', 's'], 12.5]], 12, ['+', .25, ['/', ['get', 's'], 7]]] } : { 'text-offset': [0, LEHT.esil ? .7 : 1.25], 'text-anchor': 'top' }), 'text-max-width': 9, 'symbol-sort-key': LEHT.arv ? ['-', 0, ['get', 'a']] : ['get', 'j'] }, paint: { 'text-color': '#22303a', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  if (LEHT.arv) m.addLayer({ id: 'kohad-arv', type: 'symbol', source: 'kohad', filter: vaba, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': ['interpolate', ['linear'], ['zoom'], 5.5, ['max', 8, ['min', 14, ['*', ['get', 's'], .6]]], 7.5, ['max', 9, ['min', 16, ['*', ['get', 's'], .78]]], 12, ['max', 12, ['min', 24, ['*', ['get', 's'], 1.3]]]], 'text-allow-overlap': false, 'symbol-sort-key': ['-', 0, ['get', 'a']] }, paint: { 'text-color': '#fff' } });
  LEHT.peal?.(m); legend(m, [...(LEHT.legendEes || []), ...G.map(g => ['punkt', g[2], g[0]]), ...(LEHT.legend || []), [LEHT.ikoon, '#f2701c', 'Valitud koht']]);
  const kihid = ['kohad']; [...kihid, ...(LEHT.kihid || [])].forEach(l => osutab(m, l));
  m.on('click', async e => {
    if (LEHT.esmalt?.(e)) return; if (hulgad && lahemale(m, e, 'kohad')) return; const f = vajutatud(m, e.point, kihid), j = !f && LEHT.kihid && vajutatud(m, e.point, LEHT.kihid); if (j) return LEHT.klikk(j.properties.l); if (!f) return LEHT.hoiab?.() || siit(e.lngLat.lng, e.lngLat.lat);
    vali(f.properties.i, { lend: false });
  });
  if (valitud !== null) margi(true); else if (siin) umbrus(siin); else if (!LEHT.vaatele?.()) m.fitBounds(EESTI(), { padding: varu(10), duration: 0 });
})();
