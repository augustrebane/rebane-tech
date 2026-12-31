// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti külade, alevike, alevite ja linnade nimed kaardil. Nimekiri ja lood on samad, mis lehel „Kust tuleb küla nimi?" (kaust ../kula)
const LOPUD = ['-vere', '-ste', '-la', '-küla', '-mäe', '-metsa', '-saare', '-nurme'];
/** Mida lõpp tähendab: Eesti kohanimeraamatu järgi. */
const TAHENDUS = {
  '-vere': 'The origin of this ending is not certain. One view is that it comes from the word “veer” and once meant a forest, a wooded hill or a bank, another that it meant fenced land.',
  '-ste': 'These names are mostly thought to come from people’s names: the village was named after the family that lived there.',
  '-la': 'This is an old ending that marks a place. The first part of the name was often a person’s name.',
  '-küla': 'The ending is simply the word “küla”, village. Sometimes it was later shortened to -la.',
  '-mäe': 'From the word “mägi”, hill. Sometimes a village got this ending only later, following its neighbours.',
  '-metsa': 'From the word “mets”, forest.',
  '-saare': 'From the word “saar”, island. A drier spot in a bog or a grove in open land was also called an island, so these names are found far from the sea too.',
  '-nurme': 'From the word “nurm”, which means a field or meadow.',
};
const MAAL = { Harju: 'Harju County', Hiiu: 'Hiiu County', 'Ida-Viru': 'Ida-Viru County', Jõgeva: 'Jõgeva County', Järva: 'Järva County', Lääne: 'Lääne County', 'Lääne-Viru': 'Lääne-Viru County', Põlva: 'Põlva County', Pärnu: 'Pärnu County', Rapla: 'Rapla County', Saare: 'Saare County', Tartu: 'Tartu County', Valga: 'Valga County', Viljandi: 'Viljandi County', Võru: 'Võru County' };
let m, D, valik = '-vere', siin, nool, jrk = 0, kirjuta = () => {}; const lood = {};
const lugu = k => (lood[k.o] ??= hangi(`../kula/lood/${k.o}.json`).catch(e => { delete lood[k.o]; throw e; })).then(o => o[k.i] || {});
/** Kas nimi sobib lõpuga „-vere" või algusega „kivi-". Lõpp -küla on omaette, seda -la alla ei loe. */
const kas = (k, v) => v[0] === '-' ? k.q.endsWith(v.slice(1)) && !(v === '-la' && k.q.endsWith('küla')) : k.q.startsWith(v.slice(0, -1)), leitud = v => D.filter(k => kas(k, v)), suur = s => s.charAt(0).toLocaleUpperCase('et') + s.slice(1);
const kohti = n => `${nf(n)} ${n === 1 ? 'place' : 'places'}`, kus = k => { const v = k.vald.replace(/ linn$/, '').replace(/ vald$/, ' municipality'); return `${v === k.n ? '' : v + ', '}${k.mk} County`; }, liik = k => /^(Tartu|Narva|Pärnu)$/.test(k.n) && k.liik === 'linn' ? 'city' : ({ 'küla': 'village', 'alevik': 'small town', 'alev': 'town', 'linn': 'town' })[k.liik] || k.liik;
/** Aadressi või kaardikoha küla. Kui küla nime kaasas ei ole, siis ei arva me ise midagi. */
const kylaks = a => { const nimi = s => norm(s || '').replace(/ (küla|alevik|alev|linn)$/, ''), leia = s => D.find(k => k.vald === a.kov && k.q === nimi(s)); return D.find(k => k.n === a.t && Math.abs(k.x - a.x) < 2 && Math.abs(k.y - a.y) < 2) || leia(a.asula) || leia(a.kov); };
function otsiNime(q) {
  const n = norm(q).replace(/^[-–]+|[-–]+$/g, '').trim(), l = lame(n), ainultLopp = /^[-–]/.test(q.trim()); if (n.length < 2) return Object.assign([], { teade: 'Type at least two letters.' });
  const R = [['-' + n, `Names ending in -${n}`], ...(ainultLopp ? [] : [[n + '-', `Names starting with ${suur(n)}`]])].map(([v, t]) => [v, t, leitud(v).length]).filter(r => r[2] > 1).map(([v, t, arv]) => ({ t, pikk: kohti(arv), v }));
  if (ainultLopp) return Promise.resolve(R.length ? R : Object.assign([], { teade: 'Fewer than two names have this ending.' }));
  const hinne = k => k.l === l ? 0 : k.l.startsWith(l) ? 1 : k.l.includes(l) ? 2 : 9, L = D.map(k => [hinne(k) + (k.q.includes(n) ? 0 : .5), k]).filter(r => r[0] < 9).sort((a, b) => a[0] - b[0] || a[1].n.localeCompare(b[1].n, 'et')).slice(0, 10).map(([h, k]) => ({ t: k.n, pikk: [liik(k), kus(k)].filter(Boolean).join(', '), k, h }));
  return Promise.resolve(L[0]?.h < 1 ? [...L.slice(0, 5), ...R, ...L.slice(5)] : [...R, ...L]); // täpne nimi on enne lõppe
}
const kiibid = () => `<div class="kiibid lopud">${LOPUD.map(v => `<button type="button" data-v="${v}" aria-pressed="${!siin && v === valik}">${v}</button>`).join('')}</div>`;
/** Kõik nimed ühe lõpu või algusega. */
function naitaNimesid(v, raami = true) {
  valik = v; siin = null; onKoht(null); ++jrk; nool?.remove(); nool = null; const L = leitud(v), K = {}; for (const k of L) (K[k.mk] ??= []).push(k); const R = Object.entries(K).sort((a, b) => b[1].length - a[1].length), lopp = v[0] === '-', nimi = lopp ? v : suur(v), mx = R[0]?.[1].length || 1;
  $('pealkiri').textContent = `${nf(L.length)} place names ${lopp ? 'end in' : 'start with'} ${nimi}`; $('alapealkiri').textContent = R.length > 1 ? `Most of them are in ${MAAL[R[0][0]]}: ${nf(mx)}.` : `All of them are in ${MAAL[R[0][0]]}.`;
  $('info').innerHTML = kiibid() + (TAHENDUS[v] ? `<p class="tahendus">${TAHENDUS[v]}</p>` : '') + `<h2>Where are they?</h2><ul class="maakonnad">${R.map(([k, A]) => `<li><button type="button" data-mk="${k}"><span>${MAAL[k].replace(' County', '')}</span><i style="--p:${A.length / mx * 100}%"></i><b>${nf(A.length)}</b></button></li>`).join('')}</ul><p class="mut">The map has ${nf(D.length)} places: every Estonian village and town except Tallinn and Kohtla-Järve.</p>`;
  document.querySelector('.sisu').scrollTop = 0; margista(raami && L);
}
/** Üks küla: mitu sellist nime on ja kust see tuli. */
async function vali(k, raami = true) {
  siin = k; const nr = ++jrk, S = D.filter(z => z.q === k.q), lopp = LOPUD.filter(v => kas(k, v)).sort((a, b) => b.length - a.length)[0]; valik = lopp || k.q + '-'; ajalukku(kohaAadress({ t: k.n, x: k.x, y: k.y })); leheKoht(1);
  $('pealkiri').textContent = k.n; $('alapealkiri').textContent = [liik(k), kus(k)].filter(Boolean).join(', '); margista(false); nool?.remove(); if (m) { nool = mark(m, k.x, k.y, { ikoon: 'kula', varv: '#f2701c', nimi: k.n, valitud: true }); if (raami) lenda(m, k.x, k.y, 10); }
  $('info').innerHTML = `${tagasiNool('All names')}<div class="fakt"><b>${S.length === 1 ? 'Only one' : nf(S.length)}</b><p>${S.length === 1 ? 'No other village or town in Estonia has this name.' : 'places in Estonia have this name.'}</p></div>${S.length > 1 ? `<h2>Other places with the same name</h2><ul class="kohad">${S.filter(z => z !== k).sort((a, b) => Math.hypot(a.x - k.x, a.y - k.y) - Math.hypot(b.x - k.x, b.y - k.y)).map(z => `<li><button type="button" data-i="${z.i}"><b>${esc(z.n)}</b><small>${esc(kus(z))}</small><u>${vm(Math.hypot(z.x - k.x, z.y - k.y))}</u></button></li>`).join('')}</ul>` : ''}
    <h2>Where does the name come from? <small>In Estonian</small></h2><div id="lugu"><p class="ootab">Loading …</p></div>${lopp ? `<h2>What does ${lopp} mean?</h2><p>${TAHENDUS[lopp]}</p><button type="button" class="nupp" data-v="${lopp}">Show all names ending in ${lopp}</button>` : ''}<h2 class="veel">More about this place</h2><div class="lingid">${siia({ t: k.n, x: k.x, y: k.y }, ['kodu', 'vanad:1935', 'parand', 'moisad', 'fotod', 'muistne'])}</div>`; document.querySelector('.sisu').scrollTop = 0;
  const kogu = `<p><a href="../kula/en.html#${k.i}">Read the whole story</a></p>`; let d; try { d = await lugu(k); } catch { if (nr === jrk) $('lugu').innerHTML = `<p>The story could not be loaded right now.</p>${kogu}`; return; } if (nr !== jrk) return;
  // Kohanimeraamatu tekstist kuni kaks lauset, mis nime tähendust seletavad; ülejäänu on lehel „Kust tuleb küla nimi?"
  const L = d.s ? [d.s] : (d.t || []).join(' ').replace(/<.*?>/g, '').replace(/([a-zõäöüšž’)][.!?]) +(?=[A-ZÕÄÖÜŠŽ])/g, '$1\n').split('\n').filter(s => /nim[ei]|sõna|lähte|tähend/i.test(s) && s.includes('’') && s.length < 260 && (s.match(/\d{4}/g) || []).length < 2).slice(0, 2);
  $('lugu').innerHTML = L.length ? `<p lang="et">${esc(L.join(' '))}</p>${kogu}` : d.t?.length ? `<p>There is no certain short explanation, but the dictionary of place names has a story about this name.</p>${kogu}` : '<p>We did not find an explanation of this name in the dictionary.</p>';
}
function margista(raam) {
  if (!m) return; const L = leitud(valik); allikas(m, 'leitud', FC(L.filter(k => k !== siin).map(k => punkt(k.x, k.y, { i: k.i, n: k.n }))));
  if (raam?.length) mahutaKohad(m, raam.map(k => [k.x, k.y]), { padding: varu(24), maxZoom: 9 });
}
function joonista() {
  reljeef(m, 'paber.webp', { kuni: [9, 10.8] }); const S = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a];
  allikas(m, 'koik', FC(D.map(k => punkt(k.x, k.y, { i: k.i, n: k.n })))); allikas(m, 'leitud', FC([]));
  m.addLayer({ id: 'koik', type: 'circle', source: 'koik', paint: { 'circle-color': '#4a3e28', 'circle-opacity': z(6, .3, 10, .75), 'circle-radius': z(6, .9, 9, 2.4, 12, 6) } }, S);
  m.addLayer({ id: 'kuma', type: 'circle', source: 'leitud', maxzoom: 11, paint: { 'circle-color': '#e0621c', 'circle-opacity': z(6, .13, 9, .16, 11, 0), 'circle-radius': z(6, 11, 8, 26, 11, 60), 'circle-blur': .6 } }, S);
  m.addLayer({ id: 'leitud', type: 'circle', source: 'leitud', paint: { 'circle-color': '#c84f0f', 'circle-radius': z(6, 3.4, 8, 5.5, 12, 9), 'circle-stroke-color': '#fff', 'circle-stroke-width': z(6, 1, 9, 2) } });
  const kiri = (id, allikas, minzoom, varv) => m.addLayer({ id, type: 'symbol', source: allikas, minzoom, layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Bold'], 'text-size': z(6, 11, 10, 14), 'text-variable-anchor': ['top', 'bottom', 'left', 'right'], 'text-radial-offset': .7, 'text-padding': 5 }, paint: { 'text-color': varv, 'text-halo-color': 'rgba(255,250,238,.95)', 'text-halo-width': 1.8 } });
  kiri('koik-nimi', 'koik', 9.6, '#3d3424'); kiri('leitud-nimi', 'leitud', 6.3, '#6b2c08');
  legend(m, [['punkt', '#c84f0f', 'Name with the chosen ending or beginning'], ['punkt', '#8d8471', 'Other villages and towns']]); osutab(m, 'leitud'); osutab(m, 'koik');
  m.on('click', e => { const f = vajutatud(m, e.point, ['leitud', 'koik']); if (f) { const k = ID.get(f.properties.i); kirjuta(k.n); vali(k); } });
}
let ID;
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading names …</p>'; let a; try { a = await hangi('../kula/kylad.json'); } catch (e) { return viga($('info'), e); }
  D = a.read.map(([i, n, l, o, x, y]) => ({ i, n, liik: l, o, vald: a.ov[o][0], mk: a.ov[o][1].replace(' maakond', ''), x, y, q: norm(n), l: lame(n) })); ID = new Map(D.map(k => [k.i, k]));
  const algusse = () => { naitaNimesid('-vere'); }, nimed = v => { ajalukku(v === '-vere' ? location.pathname : '#' + encodeURIComponent(v)); leheKoht(1); naitaNimesid(v); };
  const siit = (lon, lat) => kaardilt(lon, lat, z => { const k = kylaks(z); if (k) { kirjuta(k.n); vali(k); } else teade('We did not find the village of this place in the list.'); });
  kirjuta = otsing($('otsi'), $('vasted'), otsiNime, v => { if (v.v) nimed(v.v); else { const k = v.k || kylaks(v); if (k) vali(k); } }, algusse);
  ajalugu.taasta = h => { if (/^-.|.-$/.test(h) && !h.includes('|') && leitud(h).length) { kirjuta(''); naitaNimesid(h); return true; } };
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { v, mk, i } = b.dataset; if (b.classList.contains('tagasi')) { kirjuta(''); nimed(valik[0] === '-' ? valik : '-vere'); } else if (v) { kirjuta(''); nimed(v); } else if (i) { const k = ID.get(i); kirjuta(k.n); vali(k); } else if (mk && m) mahutaKohad(m, leitud(valik).filter(k => k.mk === mk).map(k => [k.x, k.y]), { maxZoom: 9.5 }); };
  let h; try { h = decodeURIComponent(location.hash.slice(1)); } catch { h = ''; } const link = lingiKoht(), k = link && (kylaks(link) || D.filter(z => z.n === link.t && Math.hypot(z.x - link.x, z.y - link.y) < 3000)[0]);
  if (k) { kirjuta(k.n); vali(k); } else naitaNimesid(/^-.|.-$/.test(h) && !h.includes('|') && leitud(norm(h)).length ? norm(h) : '-vere', false);
  if (link && !k) siit(...LEST.ll(link.x, link.y)); else if (!k) meenuta(z => { const k = z.kov && kylaks(z); return k ? (kirjuta(k.n), void vali(k)) : false; });
  m = await kaartP; siitOk(); joonista(); margista(false); if (siin) { nool = mark(m, siin.x, siin.y, { ikoon: 'kula', varv: '#f2701c', nimi: siin.n, valitud: true }); lenda(m, siin.x, siin.y, 10); } else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
