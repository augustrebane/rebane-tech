// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Murdesõnad kihelkondade kaupa öisel kaardil: vajuta oma kandile ja näed, kuidas seal öeldi. Fail murded.json (Eesti Keele Instituudi sõnastikud, vt tooriistad/avaandmed/kool.py algust)
let KI, G, asi = 'sipelgas', sona = null, kihel = null, aadressiga = false, kirjuta = () => {}, L;
// [nimi, omastav, pealkiri, lisaks]
const ASJAD = {
  sipelgas: ['Ant', 'ant', 'An ant was kusikuklane in southern Estonia and siplane on Saaremaa', 'Narblane, raudlane and rusklane meant only certain ants, such as small red ones.'],
  kartul: ['Potato', 'potato', 'A potato was tuhlis on the islands and kartohk in the south-east', 'In southern Estonia ubin meant both an apple and a potato. The dictionary does not show which one was meant where, so the word is not on the map.'],
  lepatriinu: ['Ladybird', 'ladybird', 'A ladybird was käokirjas in southern Estonia and lambrine on Hiiumaa', 'Some words had several meanings: lepalind was mostly a bird and lambrine a shepherd. We show such words only where they certainly meant a ladybird.'],
  vikerkaar: ['Rainbow', 'rainbow', 'A rainbow was vikakaar in Võrumaa and vesikaar on Hiiumaa'],
  nahkhiir: ['Bat', 'bat', 'A bat was nahklapp on Saaremaa and nahknäär on Hiiumaa']
}, VARV = ['#5a68b4', '#e8895a', '#e9c46a', '#63b7a4', '#b58be0', '#e07a94', '#7fb2ec', '#a7c66b', '#d9a5c8', '#c9b38c', '#6fd0cf', '#f0b48a', '#8b93bd', '#d8d06a', '#c97f5a', '#7f9bd9'];
const MUU = 'muu', nimeks = g => g[0] === MUU ? 'other words' : g[0], loend = S => S.length > 1 ? `${S.slice(0, -1).join(', ')} and ${S.at(-1)}` : S[0];
const kus = n => n === 'Setumaa' ? 'In Setumaa' : `In ${n} parish`, kust = n => n === 'Setumaa' ? 'Setumaa' : `${n} parish`, kohaks = n => n === 'Setumaa' ? n : `${n} parish`;
/** Asjade märgid nuppudel: sipelgas, kartul, lepatriinu, vikerkaar ja nahkhiir. */
const JOON = 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"', MARK = {
  sipelgas: `<path opacity=".6" d="M9.300 10.500 5.500 8.500 4 5.500M9 12.500H3.500M9.300 14.500l-3.300 2-1.500 3.500M14.700 10.500l3.800-2L20 5.500M15 12.500h5.500M14.700 14.500l3.300 2 1.500 3.500M10.800 3.800 9 1.800M13.200 3.800 15 1.800" ${JOON}/><circle cx="12" cy="5.800" r="2.700"/><ellipse cx="12" cy="11" rx="2.300" ry="2.700"/><ellipse cx="12" cy="18" rx="3.500" ry="4.500"/>`,
  kartul: '<path fill-rule="evenodd" d="M7.500 5.500c3.200-2.800 8-2.600 11 .6 3.200 3.500 3.300 8.500.3 11.400-2 2-4.300 1.600-6.600 2.300-2.600.9-5.400.7-7.400-1.500-3.200-3.500-1.100-9.500 2.700-12.800zM10 9.200a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm5.600.6a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200zm-4 4.700a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200z"/>',
  lepatriinu: `<path d="M8.200 7.200a4 4 0 0 1 7.600 0zM9.500 3.500 8 1.800M14.500 3.500 16 1.800" ${JOON}/><path d="M8 7a4.100 4.100 0 0 1 8 0z"/><path fill-rule="evenodd" d="M11.300 8.300v13.600C7 21.600 4 18.700 4 14.900c0-3 1.500-5.400 3.700-6.600zm1.400 0v13.600c4.300-.3 7.300-3.200 7.300-7 0-3-1.500-5.400-3.700-6.600zM8.200 11a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm7.600 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zM8.600 16a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm6.800 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/>`,
  vikerkaar: '<g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"><path d="M2.500 18.500a9.500 9.500 0 0 1 19 0"/><path opacity=".7" d="M6.300 18.500a5.700 5.700 0 0 1 11.400 0"/><path opacity=".45" d="M10 18.500a2 2 0 0 1 4 0"/></g>',
  nahkhiir: '<path d="m9.700 5.500 1.300 2.200h2l1.300-2.200.7 3.700c1.500-2.300 3.900-3.500 7.500-3.500-1 1.800-1 3.600-.5 5.800-1.900-.6-3.300-.1-4.100 1.500-1.500-.8-2.800-.4-3.700 1.100L12 18.500l-2.200-4.400c-.9-1.500-2.200-1.900-3.700-1.100-.8-1.600-2.200-2.100-4.100-1.500.5-2.200.5-4-.5-5.800 3.600 0 6 1.200 7.500 3.500z"/>' };
/** Mis sõna värvi kihelkond saab: kui sõnu on mitu, siis kõige haruldasema oma. `lubatud`: ainult nende sõnade seast. */
const haruldasem = (i, lubatud) => { let b = -1; G[asi].forEach((g, j) => { if ((!lubatud || lubatud.includes(j)) && g[1].includes(i) && (b < 0 || j > 0 && (b === 0 || g[1].length < G[asi][b][1].length))) b = j; }); return b; };
/** Kihelkonna sõnade numbrid, haruldasem ees; `muu` all ei ole teada, mis sõna see täpselt oli. */
const siinsed = (i, a = asi) => G[a].map((g, j) => j).filter(j => G[a][j][1].includes(i) && G[a][j][0] !== MUU).sort((p, q) => G[a][p][1].length - G[a][q][1].length);
/** Teised kihelkonnad, kus öeldi mõnda samadest sõnadest. */
const samad = S => KI.filter((_, i) => i !== kihel && S.some(j => G[asi][j][1].includes(i))).length;
function naita() {
  const A = G[asi], [nimi, om, lause, lisa] = ASJAD[asi], n = A.filter(g => g[0] !== MUU).length, muud = A.at(-1)[2], k = KI[kihel], S = k ? siinsed(kihel) : [], uks = S.length === 1, veel = k ? samad(S) : 0;
  if (k && !S.length) { $('pealkiri').textContent = `No old word for “${om}” is recorded in ${kust(k.n)}`; $('alapealkiri').textContent = 'Other words recorded here are below. You can also tap a neighbouring parish.'; }
  else if (k) {
    $('pealkiri').textContent = uks && !S[0] ? `${kus(k.n)} the old word for “${om}” was the same as today: “${A[0][0]}”` : `${kus(k.n)} ${/^a/.test(om) ? 'an' : 'a'} ${om} was called ${loend(S.slice(0, 3).map(j => `“${A[j][0]}”`))}`;
    $('alapealkiri').textContent = `${aadressiga ? 'Your place is roughly in this parish. ' : ''}${S.length > 3 ? `Also recorded: ${loend(S.slice(3).map(j => A[j][0]))}. ` : ''}${!veel ? 'The word is not recorded anywhere else.' : `${uks ? 'The same word was' : 'The same words were'} used in ${veel} more ${veel === 1 ? 'parish' : 'parishes'}, coloured on the map.`}`;
  } else if (sona !== null) { $('pealkiri').textContent = A[sona][0] === MUU ? `Rare words are recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}` : `“${A[sona][0]}” is recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}`; $('alapealkiri').textContent = `This is what people called ${/^a/.test(om) ? 'an' : 'a'} ${om}. Tap the same row again to see all the words.`; }
  else { $('pealkiri').textContent = lause; $('alapealkiri').textContent = `Tap your area on the map to see what people said there. The dictionaries have at least ${n} words for “${om}”; the standard Estonian word is ${asi}.`; }
  const siin = k ? `<h2>${kus(k.n)} people said</h2><ul class="faktid">${Object.keys(ASJAD).map(a => { const T = siinsed(kihel, a).map(j => G[a][j][0]); return `<li${a === asi ? ' class="on"' : ''}><span>${ASJAD[a][0]}</span><b>${T.join(', ') || 'no record'}</b></li>`; }).join('')}</ul>${tagasiNool('All of Estonia')}` : '';
  sisuks(`<div class="kiibid asjad" role="group" aria-label="Choose a word">${Object.keys(ASJAD).map(a => `<button type="button" data-a="${a}" aria-pressed="${a === asi}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${MARK[a]}</svg>${ASJAD[a][0]}</button>`).join('')}</div>${siin}<h2>How many parishes used each word</h2>${tulbaread(A.map((g, j) => [g[1].length, `<em style="--c:${VARV[j]}"></em>${nimeks(g)}`, g[1].length, j]), 's', k ? null : sona)}${lisa || muud ? `<p class="mut">${[lisa, muud && `Other words: ${muud.join(', ')}.`].filter(Boolean).join(' ')}</p>` : ''}`);
  L?.nimi(`Map of Estonia by parish, ${nimi.toLowerCase()}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const punktis = k => [PIND.x + k.x * PIND.s, PIND.y + k.y * PIND.s];
function joonista() {
  joonistaPind(); if (!KI) return; const m = MOB(), A = G[asi], S = kihel === null ? null : siinsed(kihel), Y = KI.map((_, i) => S ? haruldasem(i, S) : sona === null ? haruldasem(i) : A[sona][1].includes(i) ? sona : -1); KATE = [];
  // Sama sõnaga naabrid on üks ala: tume joon käib ainult ümber selle, kihelkondade vahel jääb õrn vahe
  kaardil(() => {
    c.lineJoin = 'round'; for (let j = -1; j < A.length; j++) { const T = new Path2D(); KI.forEach((k, i) => { if (Y[i] === j) T.addPath(k.tee); }); c.globalAlpha = 1; c.lineWidth = px(m ? 2.4 : 3.6); c.strokeStyle = '#0e133a'; c.stroke(T); c.globalAlpha = j < 0 ? .8 : .9; c.fillStyle = j < 0 ? '#1d2456' : VARV[j]; c.fill(T); }
    c.globalAlpha = 1; if (S) { const t = KI[kihel].tee; c.lineWidth = px(m ? 5 : 7); c.strokeStyle = '#0e133a'; c.stroke(t); c.lineWidth = px(m ? 2.4 : 3.2); c.strokeStyle = '#fff'; c.stroke(t); }
  });
  if (S) { // valitud kihelkond saab sildi, mis ütleb vastuse kaardil
    const k = KI[kihel], q = k.K.flatMap(P => P.map(p => PIND.y + p[1] * PIND.s)), [x] = punktis(k), a = Math.min(...q), b = Math.max(...q), h = m ? 46 : 62; hoia(kihel, ...punktis(k));
    if (x > vasakult() - 60 && x < W + 60 && b > 0 && a < H) { const [X, y, w, l] = margis(x, a - h - 9 < vaba().y ? b + 9 : a - h - 9, k.n, S.length ? A[S[0]][0] : 'no record'); KATE.push([X, y, X + w, y + l]); }
  }
  // Sõnad kirjutame sinna, kus neid öeldi: suurem ala ees, sõna ala keskkoha juurde. Kui valitud kihelkonnas oli üks sõna, on see juba sildil
  if (!S || S.length > 1) A.map((g, j) => [j, KI.filter((_, i) => Y[i] === j && i !== kihel)]).filter(([j, K]) => K.length && A[j][0] !== MUU && (!S || j !== S[0])).sort((a, b) => b[1].length - a[1].length).forEach(([j, K]) => {
    const k = piir(m ? 12 : 15, m ? 19 : 32, (m ? 9 : 12) + Math.sqrt(K.length) * (m ? 2 : 4)), n = A[j][0], w = laius(n, k, 800) / 2 + 3, x0 = K.reduce((s, q) => s + q.x, 0) / K.length, y0 = K.reduce((s, q) => s + q.y, 0) / K.length;
    for (const q of (SUUM.z > 1 ? K.filter(q => { const [a, b] = punktis(q); return a > vasakult() && a < W && b > vaba().y && b < vaba().y + vaba().h; }) : [...K]).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0)).slice(0, 14)) { const [a, b] = punktis(q), x = servas(a, w + 4), y = b + k * .35; if (mahub(x, y, w * 2 - 6, k)) { silt(n, x, y, { k, p: 800, s: '#10163f', l: m ? 3.5 : 5 }); return; } }
  });
}
/** Mis kihelkonnas punkt on (kaardi ühikutes); kui see jääb vette või piiri taha, siis lähim, mis ei ole kaugemal kui `kuni`. */
function kihelkond(x, y, kuni = Infinity) {
  const i = KI.findIndex(k => ringeSees(k.K, x, y)); if (i >= 0) return i; let j = -1, d = kuni ** 2;
  KI.forEach((k, n) => k.K.forEach(P => P.forEach(p => { const u = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (u < d) { d = u; j = n; } }))); return j;
}
(async () => {
  $('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('murded'); } catch (e) { return viga($('info'), e); }
  G = Object.fromEntries(a.read); KI = a.kihelkonnad.map(([n, x, y, K]) => { const R = K.map(lahtikujund), [u, v] = yhikuks(36e4 + x * 100, 637e4 + y * 100); return { n, x: u, y: v, K: R, E: 36e4 + x * 100, N: 637e4 + y * 100, tee: kujundiks(R) }; });
  const siia = k => { const i = KI.findIndex(q => Math.hypot(k.x - q.E, k.y - q.N) < 1); aadressiga = i < 0; kihel = i < 0 ? kihelkond(...yhikuks(k.x, k.y)) : i; sona = null; naita(); document.querySelector('.sisu').scrollTop = 0; }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); siia(k); }, algusesse = () => { kihel = null; naita(); }, tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  // Sõrmega on väikest saart raske tabada: veest leiame lähima kihelkonna kuni 18 punkti kauguselt
  const mis = (x, y, lahedal = 0) => kihelkond((x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s, px(lahedal));
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = mis(x, y, 18); if (i < 0 || i === kihel) { if (kihel !== null) tyhjaks(); return; } const k = { t: kohaks(KI[i].n), x: KI[i].E, y: KI[i].N }; kirjuta(k.t); vali(k); } });
  L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(mis(e.clientX, e.clientY) >= 0); });
  ajalugu.lisa.s = [() => sona, v => { sona = v === '' ? null : +v; naita(); }]; $('info').addEventListener('click', e => { const b = e.target.closest('[data-a], [data-s], .tagasi'); if (!b) return; if (b.matches('.tagasi')) return tyhjaks(); if (b.dataset.a) { asi = b.dataset.a; sona = null; return naita(); } const j = +b.dataset.s; if (kihel !== null) { sona = j; tyhjaks(); } else { sona = sona === j ? null : j; naita(); } });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) siia(k); else algusesse(); return true; };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siia(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve()); laePind(L.uuesti);
})();
