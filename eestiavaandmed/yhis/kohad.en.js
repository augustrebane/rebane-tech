// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ajaloo kaartide ühine kood: üks fail kohtadega (kohad.json), rühmad värvidega, lähimad kohad aadressile ja ühe koha lugu.
// Lehe enda osa on objektis LEHT (leht.js): ikoon, varv, ryhmad [mitmus, ainsus, värv], algus, juures(k), koht(r), siia, kihid (kaardikihid, millele vajutus läheb funktsiooni klikk).
// Koha rida: [x, y, rühm, nimi, kus, lisa]; lisa: l liik, w Vikipeedia artikkel, p pilt Wikimedia Commonsis, m mälestise number.
let K = [], m, siin = null, valitud = null, nool, koduMark, ryhm = '', nimekiri = 8, jrk = 0, kirjuta = () => {}, SEIS = '';
const X = 0, Y = 1, R = 2, NIMI = 3, KUS = 4, LISA = 5, tolgi = s => { const t = String(s ?? ''), E = {"Kivikalme": "Stone grave", "Kultusekivi": "Cup-marked stone", "Lohukivi": "Cup-marked stone", "Kääbas": "Burial mound", "Asulakoht": "Settlement site", "Kalmistu": "Burial ground", "Muistsed põllud": "Ancient fields", "Kabelimägi": "Chapel hill", "Ohvrikivi": "Offering stone", "Hundikangur": "Hundikangur stone grave", "Surnumägi": "Surnumägi burial hill", "Kultuse- ja ohvrikivi": "Cup-marked offering stone", "Kiviaja asulakoht": "Stone Age settlement", "Rauasulatuskoht": "Iron smelting site", "Kirikuase": "Church site", "Kabeliase": "Chapel site", "Kirikumägi": "Church hill", "Arheoloogiline leiukoht": "Archaeological find", "Pelgupaik": "Refuge", "Linnus": "Hillfort", "Linnamägi": "Hillfort", "Kalmeväli": "Burial field", "Zalnik": "Zhalnik burial ground", "Ohvriallikas": "Offering spring", "Ohvrikoht": "Offering site", "Ohvripuu": "Offering tree", "Kääbaskalmistu": "Barrow cemetery", "Kindlustatud asula": "Fortified settlement", "Hukkamispaik": "Execution site", "Lahingupaik": "Battle site", "Rahvapärimustega seotud kivi": "Stone with folk tales", "Liukivi": "Sliding stone", "Asulakoht ja rauasulatuskoht": "Settlement and iron smelting site", "Kultuse- ja liukivi": "Cup-marked sliding stone", "Laevavrakk": "Shipwreck", "Purjelaev": "Sailing ship", "Allveelaev": "Submarine", "Miinitraaler": "Minesweeper", "Kaubaaurik": "Cargo steamer", "Hävitaja": "Destroyer", "Torpeedopaat": "Torpedo boat", "Aurulaev": "Steamship", "Liinilaev": "Ship of the line", "Kaubalaev": "Cargo ship", "Brigantiin": "Brigantine", "Kahvelkuunar": "Gaff schooner", "Valvelaev": "Guard ship", "Kergeristleja": "Light cruiser", "Miiniveeskja": "Minelayer", "Miiniristleja": "Torpedo cruiser", "Suurtükilaev": "Gunboat", "Suurtükipaat-miinitraaler": "Gunboat and minesweeper", "Soomuslaev": "Ironclad", "Transpordilaev": "Transport ship", "Vahilaev": "Patrol ship", "Fregatt": "Frigate", "Jahtlaev": "Yacht", "Jäämurdja": "Icebreaker", "Päästelaev": "Rescue ship", "Hüdrograafialaev": "Survey ship", "Prikk": "Brig", "Mootorkuunar": "Motor schooner", "Raudteesild": "Railway bridge", "Raudtee sild": "Railway bridge", "Raudteetamm": "Railway embankment", "Raudteevahi maja": "Crossing keeper's house", "Raudteetööliste majad": "Railway workers' houses", "Kitsarööpmeline raudteeharu": "Narrow-gauge branch line", "Kitsarööpmeline raudtee": "Narrow-gauge railway", "Metsaveo raudtee": "Timber railway", "Metsa väljaveo raudtee": "Timber railway", "Väliraudtee": "Field railway", "Pumbajaam": "Pump house", "Raudteetruup": "Railway culvert"}, K = { küla: 'village', alevik: 'small town', alev: 'town', linn: 'town', linnaosa: 'city district', vald: 'municipality', tuletorn: 'lighthouse', karjamõis: 'cattle manor', kõrvalmõis: 'side manor', kirikumõis: 'parsonage', riigimõis: 'crown manor', poolmõis: 'half-manor', linnamõis: 'town manor', mõis: 'manor', raudteejaam: 'railway station', kivikalme: 'stone grave', linnus: 'hillfort', linnamägi: 'hillfort', kalmistu: 'burial ground', kraater: 'crater', jaanuar: 'January', veebruar: 'February', märts: 'March', aprill: 'April', mai: 'May', juuni: 'June', juuli: 'July', august: 'August', september: 'September', oktoober: 'October', november: 'November', detsember: 'December' }; if (E[t]) return E[t]; const y = t.match(/^(\d+)\. (\S+) (\d{4})$/); if (y) return `${y[1]} ${K[y[2]]} ${y[3]}`; for (const k of Object.keys(E).sort((a, b) => b.length - a.length)) if (t.startsWith(k + ' ') || t.startsWith(k + ',')) return E[k] + t.slice(k.length).replace(/,.*$/, ''); return t.replace(/ (\S+)$/, (a, k) => K[k] ? ' ' + K[k] : a); }, ainsus = i => LEHT.ryhmad[i][1], varv = i => LEHT.ryhmad[i][2];
const nimi = r => tolgi(r[NIMI]), liik = r => tolgi(r[LISA]?.l || ainsus(r[R])), kaugus = (r, k) => Math.hypot(r[X] - k.x, r[Y] - k.y), sobib = r => ryhm === '' || r[R] === +ryhm;
/** „Reigi küla" või merel „Lähim maa: Reigi küla, 20 km". */
const asukoht = s => { const [a, km] = String(s || '').split('|'); return km ? `Nearest land: ${tolgi(a)}, ${nf(km, 1)} km` : tolgi(a); };
const rida = (i, b, s, u) => `<li><button type="button" data-i="${i}"><b>${esc(b)}</b><small>${esc(s)}</small><u>${u}</u></button></li>`;
const kohad = L => `<ul class="kohad">${L.map(([i, d]) => { const r = K[i], l = liik(r), n = nimi(r); return rida(i, n, [l.toLowerCase() === n.toLowerCase() ? '' : l, asukoht(r[KUS])].filter(Boolean).join(', '), vm(d)); }).join('')}</ul>`;
const lahimad = (k, v = -1, f = sobib) => { const L = []; for (let i = 0; i < K.length; i++) if (i !== v && f(K[i])) L.push([i, kaugus(K[i], k)]); return L.sort((a, b) => a[1] - b[1]); };
const juhuNupp = () => K.some(r => r[LISA]?.w || LEHT.lood) ? `<div class="kiibid"><button type="button" data-k="juhu">${LEHT.juhu || 'Random place'}</button></div>` : '';

/* Vikipeedia algus ja Commonsi pilt koos autori ja litsentsiga: küsime alles siis, kui inimene koha avab. */
const vikiLink = w => 'https://et.wikipedia.org/wiki/' + encodeURIComponent(w.replace(/ /g, '_'));
const viki = async w => { const d = await hangi('https://et.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(w.replace(/ /g, '_')), 9000); return d.type === 'standard' && d.extract ? `<div class="lugu" lang="et"><p>${esc(d.extract)}</p></div><div class="kiibid"><button type="button" data-k="lugu">Read more</button></div><p class="mut">Text in Estonian: <a href="${vikiLink(w)}" target="_blank" rel="noopener">Vikipeedia</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.et" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>` : ''; };
/** Kogu artikli tekst samas paneelis, ilma viidete ja loenditeta lõpus. */
const LOPP = /^==\s*(viited|välislingid|vaata ka|kirjandus|galerii|allikad|pildid|märkused)\s*==/i;
async function koguLugu(b) {
  const w = K[valitud]?.[LISA]?.w, nr = jrk; if (!w) return; b.disabled = true; b.textContent = 'Loading …';
  try {
    const d = await hangi('https://et.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'extracts', explaintext: 1, exsectionformat: 'wiki', redirects: 1, titles: w }), 9000), R = (d.query?.pages?.[0]?.extract || '').split('\n').map(r => r.trim()).filter(Boolean); if (nr !== jrk) return; if (!R.length) throw Error('lugu');
    let vahele = false; const H = []; for (const r of R) { if (/^==[^=]/.test(r)) vahele = LOPP.test(r); if (vahele) continue; const p = r.match(/^=+\s*(.*?)\s*=+$/); if (p) { if (/^<h3>/.test(H.at(-1) || '')) H.pop(); H.push(`<h3>${esc(p[1])}</h3>`); } else H.push(`<p>${esc(r)}</p>`); } if (/^<h3>/.test(H.at(-1) || '')) H.pop();
    document.querySelector('#viki .lugu').innerHTML = H.join(''); b.parentNode.remove();
  } catch { if (nr === jrk) { b.disabled = false; b.textContent = 'Could not load, try again'; } }
}
const puhas = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
/** Commonsi piltide andmed ühe päringuga: [{ url, suur, w, h, all }] samas järjekorras; mida ei leia, see on tühi. */
const fotod = async F => {
  const d = await hangi('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: 960, iiextmetadatafilter: 'Artist|LicenseShortName|LicenseUrl', titles: F.map(f => 'File:' + f).join('|') }), 9000), N = Object.fromEntries((d.query?.normalized || []).map(n => [n.from, n.to]));
  return F.map(f => {
    const i = d.query?.pages?.find(p => p.title === (N['File:' + f] || 'File:' + f))?.imageinfo?.[0], e = i?.extmetadata; if (!i?.thumburl || !e?.LicenseShortName) return null;
    const a = puhas(e.Artist?.value).replace(/^(unknown( author| photographer)?|anonymous|teadmata)+$/i, 'author unknown').slice(0, 90), l = puhas(e.LicenseShortName.value).replace(/^Public domain$/i, 'public domain'), u = /^https?:/.test(e.LicenseUrl?.value) ? e.LicenseUrl.value : '';
    return { url: i.thumburl, suur: i.width > 960 && /\/960px-/.test(i.thumburl) ? i.thumburl.replace('/960px-', i.width > 1920 ? '/1920px-' : i.width > 1280 ? '/1280px-' : '/960px-') : i.thumburl, w: +i.thumbwidth, h: +i.thumbheight, all: `Photo: <a href="${esc(i.descriptionurl)}" target="_blank" rel="noopener">${esc(a || 'Wikimedia Commons')}</a>, ${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a>` : esc(l)}` };
  });
};
/** Koha fotod libistatava reana, vajutus avab täisekraanil. F: [[fail, silt]] */
let lahtised = []; const EESTI = () => [[21.8, 57.5], [28.2, LEHT.merel ? 59.95 : 59.7]];
const pildid = async (F, alt) => {
  const V = await fotod(F.map(f => f[0])); lahtised = V.map((x, i) => x && { ...x, silt: F[i][1], alt }).filter(Boolean); if (!lahtised.length) throw Error('pildid');
  return rada(lahtised.map((x, i) => `<figure class="kohapilt" data-kaob><button type="button" data-pilt="${i}" aria-label="Ava pilt suurelt">${x.silt ? `<b>${esc(x.silt)}</b>` : ''}<img src="${esc(x.url)}" width="${x.w}" height="${x.h}" alt="${esc(alt)}"${i ? ' loading="lazy"' : ''}></button><figcaption>${x.all}</figcaption></figure>`), 'Pictures', lahtised.length > 1 ? 'fotod-rida' : 'fotod-rida yks');
};
/** Väike pilt kaardi jaoks; autori ja litsentsi näeb pilti avades. */
const pisipilt = (f, h) => { const n = encodeURIComponent(f.replace(/ /g, '_')); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h}/${n}/${/\.tiff?$/i.test(f) ? 'lossy-page1-330px-' + n + '.jpg' : '330px-' + n}`; }, esifoto = r => LEHT.foto ? LEHT.foto(r) : r[LISA]?.mh ? [r[LISA].p, ''] : null;
/** Kohad, millel on pilt: rida kaarte, mida saab libistada. L: [[i, kaugus]] */
const pildirida = (L, pealkiri) => { const P = L.filter(([i]) => esifoto(K[i])).slice(0, 12); return P.length < 3 ? '' : `<section class="pildirida"><h2>${pealkiri}</h2>${rada(P.map(([i, d]) => { const [f, silt] = esifoto(K[i]); return `<button type="button" class="pildikaart" data-i="${i}" data-kaob><span><img src="${pisipilt(f, K[i][LISA].mh)}" alt="" loading="lazy" width="330" height="248">${silt ? `<i>${esc(silt)}</i>` : ''}</span><b>${esc(nimi(K[i]))}</b><small>${esc(d === undefined ? asukoht(K[i][KUS]) : vm(d))}</small></button>`; }), pealkiri, 'kaardid')}</section>`; };
const segi = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

const tagasiRida = (k, t) => `<button type="button" class="tagasi" data-k="${k}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${esc(t)}</button>`;
const pealkiri = (a, b) => { $('pealkiri').textContent = a; $('alapealkiri').textContent = b; };
function umbrus(k, lend = true) {
  siin = k; valitud = null; jrk++; document.body.classList.remove('koht-lahti'); LEHT.valitud?.(null); nool?.remove(); nool = null; $('valik').hidden = false; history.replaceState(null, '', '#' + encodeURIComponent([k.t, Math.round(k.x), Math.round(k.y)].join('|')));
  if (m) { koduMark?.remove(); koduMark = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) { const l = lahimad(k)[0]; lenda(m, k.x, k.y, !l ? 9 : Math.max(6.5, Math.min(13, 14.5 - Math.log2(Math.max(l[1], 400) / 400)))); } }
  const L = lahimad(k), raadius = LEHT.raadius || 10, sees = L.filter(l => l[1] < raadius * 1000).length, esimesed = ryhm === '' && LEHT.ryhmad.length > 1 && !LEHT.yhes ? LEHT.ryhmad.map((_, i) => lahimad(k, -1, r => r[R] === i)[0]).filter(Boolean).filter(([i]) => !(LEHT.peida || []).includes(K[i][R])) : null;
  pealkiri(k.t, `Within ${raadius} km: ${nf(sees)} ${sees === 1 ? LEHT.nimetus[0] : LEHT.nimetus[1]}.`);
  read.innerHTML = tagasiRida('algus', 'All places') + pildirida(L, 'Nearest photos'); $('info').innerHTML = (LEHT.juures?.(k, L) || '') + (esimesed ? `<h2>Nearest to you</h2><ul class="kohad lahim-ryhm">${esimesed.sort((a, b) => a[1] - b[1]).map(([i, d]) => { const r = K[i], n = nimi(r), l = liik(r); return `<li><button type="button" data-i="${i}" style="--r:${varv(r[R])}"><b><i></i>${esc(ainsus(r[R]))}</b><small>${esc([n === l && l.toLowerCase() === ainsus(r[R]).toLowerCase() ? '' : n, asukoht(r[KUS])].filter(Boolean).join(', '))}</small><u>${vm(d)}</u></button></li>`; }).join('')}</ul>` : '')
    + `<h2>${esimesed ? 'Everything nearby' : 'Nearby'}</h2>${kohad(L.slice(0, nimekiri))}${L.length > nimekiri ? '<button type="button" class="nupp vaikne veelnupp" data-k="veel">Show more</button>' : ''}<div class="lingid">${siia(k, LEHT.siia)}</div>`;
  if (nimekiri === 8) document.querySelector('.sisu').scrollTop = 0;
}
async function vali(i, { lend = true } = {}) {
  valitud = i; document.body.classList.add('koht-lahti'); read.innerHTML = ''; const nr = ++jrk, r = K[i], k = { x: r[X], y: r[Y] }, d = r[LISA] || {}, l = liik(r), n = nimi(r); leheKoht(1); $('valik').hidden = true; history.replaceState(null, '', `#${r[X]}.${r[Y]}`);
  pealkiri(n, [l.toLowerCase() === n.toLowerCase() ? '' : l, asukoht(r[KUS])].filter(Boolean).join('. ')); const [lon, lat] = LEST.ll(k.x, k.y);
  $('info').innerHTML = tagasiRida('tagasi', siin ? siin.t : 'All places')
    + `<div id="pilt" class="pildikoht">${LEHT.pildid || d.p ? '<p class="mut">Loading the picture …</p>' : ''}</div>${LEHT.koht?.(r, d) || ''}<div id="viki">${d.w ? '<p class="mut">Loading the story …</p>' : ''}</div>`
    + `<div class="lingid"><a class="peamine" href="https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lon.toFixed(6)}" target="_blank" rel="noopener">${NOOL}Directions</a>${siia({ t: n, ...k }, LEHT.siia.slice(0, 3))}</div>`
    + (d.m ? `<p class="mut"><a href="https://register.muinas.ee/public.php?menuID=monument&action=view&id=${d.m}" target="_blank" rel="noopener">Monument no. ${d.m} in the registry</a></p>` : '') + `<h2>Nearby</h2>${kohad(lahimad(k, i, () => true).slice(0, 5))}${juhuNupp()}`;
  if (LEHT.merel) document.querySelector('.lingid .peamine')?.remove(); document.querySelector('.sisu').scrollTop = 0; margi(lend);
  const pane = (id, L, veaks) => L.then(h => { if (nr === jrk) $(id).innerHTML = h; }, e => { console.warn(e); if (nr === jrk) $(id).innerHTML = veaks; });
  if (LEHT.pildid || d.p) pane('pilt', pildid(LEHT.pildid?.(d) || [[d.p, '']], n).then(h => { setTimeout(() => LEHT.avatud?.(r, d)); return h; }), LEHT.pildid ? '<p class="mut">The photo could not be loaded right now. Please try again soon.</p>' : ''); if (d.w) pane('viki', viki(d.w), '<p class="mut">The story could not be loaded. Please try again soon.</p>');
}
function margi(lend) { if (!m || valitud === null) return; const r = K[valitud]; LEHT.valitud?.(r); nool?.remove(); nool = mark(m, r[X], r[Y], { ikoon: LEHT.ikoon, varv: '#f2701c', nimi: nimi(r), valitud: true }); if (lend) lenda(m, r[X], r[Y], Math.max(LEHT.merel ? 10 : 13, m.getZoom())); }
/** Pildirida on kohe pealkirja all, enne nuppe ja loendit. */
const read = document.createElement('div'); document.querySelector('.sisu').prepend(read);
/** Lehe algus: lühike lugu ja libistatavad pildid. */
const ALGUS = [$('pealkiri').textContent, $('alapealkiri').textContent];
function avaleht(puhasta = true) {
  valitud = null; jrk++; document.body.classList.remove('koht-lahti'); if (puhasta) { siin = null; koduMark?.remove(); nool?.remove(); nool = null; LEHT.valitud?.(null); kirjuta(''); pealkiri(...ALGUS); $('valik').hidden = LEHT.ryhmad.length < 2; history.replaceState(null, '', location.pathname); document.querySelector('.sisu').scrollTop = 0; }
  read.innerHTML = pildirida(segi(K.map((_, i) => [i]).filter(([i]) => sobib(K[i]))), 'See the pictures');
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">${LEHT.algus(K)}</p></div>${LEHT.algusLisa?.(K) || ''}${juhuNupp()}`;
}
const juhu = () => { const L = K.map((r, i) => i).filter(i => sobib(K[i]) && (LEHT.lood || K[i][LISA]?.w)); if (!L.length) return teade('There are no longer stories in this group.'); siin = null; koduMark?.remove(); kirjuta(''); vali(L[Math.floor(Math.random() * L.length)]); };
async function otsiKohta(q) {
  const n = lame(q), V = []; let A = null; try { A = await aadressid(q); } catch { /* kohti saab otsida ka siis, kui aadressiteenus ei vasta */ }
  if (n.length > 1) K.forEach((r, i) => { const s = lame([nimi(r), r[LISA]?.s, r[LISA]?.l].filter(Boolean).join(' ')), k = s.indexOf(n); if (k >= 0) V.push([(k ? s[k - 1] === ' ' ? 1 : 2 : 0) + (r[LISA]?.w ? 0 : .5) + s.length / 200, i]); });
  const P = V.sort((a, b) => a[0] - b[0]).slice(0, 6).map(([, i]) => ({ t: nimi(K[i]), pikk: [liik(K[i]), asukoht(K[i][KUS]), K[i][LISA]?.s].filter(Boolean).join(', '), i })); if (!A && !P.length) throw Error('otsing');
  return /\d/.test(q) ? [...P.slice(0, 2), ...(A || []).slice(0, 6)] : [...P.slice(0, 4), ...(A || []).slice(0, 5)];
}
const punktid = () => FC(K.flatMap((r, i) => sobib(r) ? [punkt(r[X], r[Y], { i, r: r[R], n: nimi(r), j: r[LISA]?.w ? 0 : 1, s: LEHT.suurus?.(r) || 7, e: ryhm !== '' || !LEHT.esil || LEHT.esil(r) ? 1 : 0 })] : []));

(async () => {
  $('info').innerHTML = '<p>Loading places …</p>'; try { const [d] = await Promise.all([hangi('kohad.json'), LEHT.enne?.()]); K = d.k; SEIS = d.seis; } catch (e) { return viga($('info'), e); }
  if ($('seis')) $('seis').textContent = `Data fetched on ${kp(SEIS)}.`; const G = LEHT.ryhmad; $('valik').hidden = G.length < 2;
  $('ryhm').innerHTML = `<option value="">All (${nf(K.length)})</option>` + G.map((g, i) => `<option value="${i}">${g[0]} (${nf(K.filter(r => r[R] === i).length)})</option>`).join('');
  avaleht(false);
  kirjuta = otsing($('otsi'), $('vasted'), otsiKohta, k => { leheKoht(1); nimekiri = 8; if (k.i !== undefined) { siin = null; koduMark?.remove(); vali(k.i); } else umbrus(k); });
  read.onclick = $('info').onclick = e => { const b = e.target.closest('[data-i], [data-k], [data-l], [data-pilt]'); if (!b) return; if (b.dataset.pilt) return vaata(lahtised.map(x => ({ ...x, url: x.suur })), +b.dataset.pilt, nimi(K[valitud])); if (b.dataset.k === 'lugu') return koguLugu(b); if (b.dataset.l) LEHT.klikk(b.dataset.l); else if (b.dataset.i) vali(+b.dataset.i); else if (b.dataset.k === 'juhu') juhu(); else if (b.dataset.k === 'veel') { nimekiri += 12; umbrus(siin, false); } else if (b.dataset.k === 'tagasi' || b.dataset.k === 'algus') siin && b.dataset.k === 'tagasi' ? umbrus(siin) : (avaleht(), m?.fitBounds(EESTI(), { padding: varu(10), duration: rahulik.matches ? 0 : 700 })); };
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); nimekiri = 8; umbrus(k); });
  $('ryhm').onchange = () => { ryhm = $('ryhm').value; nimekiri = 8; m?.getSource('kohad')?.setData(punktid()); if (siin) umbrus(siin, false); else if (valitud === null) avaleht(false); };
  const L = lingiKoht(), h = location.hash.slice(1).split('.'); if (L) { kirjuta(L.t); umbrus(L); } else if (h.length === 2) { const i = K.findIndex(r => r[X] === +h[0] && r[Y] === +h[1]); if (i >= 0) vali(i); }
  meenuta(k => { kirjuta(k.t); umbrus(k); });
  m = await avaKaart({ asukoht: siit }); await LEHT.kaardile?.(m); const hulgad = K.length > 300 && !LEHT.esil, vaba = LEHT.esil ? ['step', ['zoom'], ['==', ['get', 'e'], 1], 10, true] : ['!', ['has', 'point_count']], varvid = ['match', ['get', 'r'], ...G.slice(0, -1).flatMap((g, i) => [i, g[2]]), G.at(-1)[2]];
  m.addSource('kohad', { type: 'geojson', data: punktid(), ...(hulgad ? { cluster: true, clusterRadius: 52, clusterMaxZoom: 10 } : {}) });
  if (hulgad) {
    m.addLayer({ id: 'hulk', type: 'circle', source: 'kohad', filter: ['has', 'point_count'], paint: { 'circle-color': LEHT.varv, 'circle-radius': ['step', ['get', 'point_count'], 16, 50, 20, 300, 25], 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
    m.addLayer({ id: 'hulk-arv', type: 'symbol', source: 'kohad', filter: ['has', 'point_count'], layout: { 'text-field': ['get', 'point_count'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true }, paint: { 'text-color': '#fff' } });
  }
  m.addLayer({ id: 'kohad', type: 'circle', source: 'kohad', filter: vaba, layout: { 'circle-sort-key': ['-', 0, ['get', 'j']] }, paint: { 'circle-color': G.length > 1 ? varvid : G[0][2], 'circle-radius': LEHT.suurus ? ['interpolate', ['linear'], ['zoom'], 6, ['get', 's'], 12, ['*', ['get', 's'], 1.8]] : ['interpolate', ['linear'], ['zoom'], 6, LEHT.esil ? 3.5 : hulgad ? 6 : 7, ...(LEHT.esil ? [10, 6] : []), 14, 11], 'circle-opacity': LEHT.suurus ? .8 : 1, 'circle-stroke-color': '#fff', 'circle-stroke-width': LEHT.esil ? ['interpolate', ['linear'], ['zoom'], 6, 1.2, 10, 2] : 2 } });
  m.addLayer({ id: 'kohad-nimi', type: 'symbol', source: 'kohad', filter: vaba, minzoom: LEHT.nimedAlates || (hulgad ? 12 : 8.5), layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, LEHT.esil ? .7 : 1], 'text-anchor': 'top', 'text-max-width': 9, 'symbol-sort-key': ['get', 'j'] }, paint: { 'text-color': '#22303a', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  LEHT.peal?.(m); legend(m, [hulgad && ['punkt suur', LEHT.varv, 'Several places together, tap to zoom in'], ...G.map(g => ['punkt', g[2], g[0]]), ...(LEHT.legend || []), [LEHT.ikoon, '#f2701c', 'Chosen place']]);
  const kihid = hulgad ? ['kohad', 'hulk'] : ['kohad']; [...kihid, ...(LEHT.kihid || [])].forEach(l => osutab(m, l));
  m.on('click', async e => {
    const f = vajutatud(m, e.point, kihid), j = !f && LEHT.kihid && vajutatud(m, e.point, LEHT.kihid); if (j) return LEHT.klikk(j.properties.l); if (!f) return siit(e.lngLat.lng, e.lngLat.lat);
    if (f.layer.id === 'kohad') return vali(f.properties.i, { lend: false }); m.easeTo({ center: f.geometry.coordinates, zoom: await m.getSource('kohad').getClusterExpansionZoom(f.properties.cluster_id) + .3, padding: varu(), duration: rahulik.matches ? 0 : 500 });
  });
  if (valitud !== null) margi(true); else if (siin) umbrus(siin); else m.fitBounds(EESTI(), { padding: varu(10), duration: 0 });
})();
