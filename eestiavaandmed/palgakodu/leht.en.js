// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui suure korteri saab aastapalgaga: kaks põhiplaani samas mõõtkavas. Arvud on samad mis rahvastiku lehel (andmed/rahvastik.json)
const TALLINN = '#7cc4ff', MINU = '#ff9a5c', KORTER = 60, JOONIS = $('plaan'), vaikne = matchMedia('(prefers-reduced-motion: reduce)');
let D, N, minu = -1, teine = 0, kirjuta = () => {};
/** Koha arvud: aastapalk, ruutmeetri hind ja mitu ruutmeetrit palga eest saab. Koht −1 on kogu Eesti. Hinda ei ole seal, kus müüdi alla kümne korteri. */
const palk = i => D.t.tulu.aastas?.[i + 1] ?? (i < 0 ? D.t.tulu.e : D.t.tulu.v[i]) * 12, hind = i => i < 0 ? D.t.hind.e : D.t.hind.v[i], pind = i => hind(i) ? palk(i) / hind(i) : null, m2 = v => nf(v, v < 9.95 ? 1 : 0) + '\u00a0m²', nimi = i => i < 0 ? 'Estonia' : D.ov[i];
/** Kus: „Viljandi vallas”, „Tartus”. */
const kus = i => 'in ' + (i < 0 ? 'Estonia' : D.ov[i].replace(/ linn$/, '')), suur = s => s[0].toUpperCase() + s.slice(1);

/* Põhiplaan meetrites: tubade arv ja mööbel sõltuvad pindalast, mööbel on alati päris suuruses */
const kast = (x, y, w, h, r = .08, f = '#8fb6f2') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
const voodi = (x, y, w, k) => kast(x, y, w, 2, .1, '#5e86d2') + kast(x + .08, y + .6, w - .16, 1.34, .1, '#dfe9ff') + (k === 1 ? kast(x + .12, y + .1, w - .24, .4, .12, '#fff') : kast(x + .12, y + .1, w / 2 - .18, .4, .12, '#fff') + kast(x + w / 2 + .06, y + .1, w / 2 - .18, .4, .12, '#fff'));
const laud = (x, y, w = 1.1, h = .75) => kast(x, y, w, h, .08, '#ffb98c') + kast(x + w / 2 - .2, y - .42, .4, .34, .1) + kast(x + w / 2 - .2, y + h + .08, .4, .34, .1), diivan = (x, y, w = 2.1) => kast(x, y, w, .9, .14, '#5e86d2') + kast(x + .16, y + .24, w - .32, .6, .1, '#a9c6f7');
const kook = (x, y, w) => kast(x, y, w, .6, .05, '#a9c6f7') + `<circle cx="${x + .35}" cy="${y + .3}" r=".15" fill="#33498f"/><circle cx="${x + .75}" cy="${y + .3}" r=".15" fill="#33498f"/>` + (w > 1.5 ? kast(x + w - .65, y + .1, .5, .38, .08, '#33498f') : '');
const vann = (x, y) => kast(x, y, 1.5, .7, .2, '#dfe9ff') + kast(x + .1, y + .1, 1.3, .5, .18, '#7cc4ff'), pott = (x, y) => kast(x, y, .42, .2, .05, '#dfe9ff') + `<ellipse cx="${x + .21}" cy="${y + .42}" rx=".19" ry=".25" fill="#dfe9ff"/>`, kapp = (x, y, w) => kast(x, y, w, .45, .05, '#5e86d2');
/** Toad pindala järgi. Iga tuba: x, y, laius, sügavus, liik (v: vannituba, k: köök, t: tuba), mööbel. */
function plaan(A) {
  const W = Math.sqrt(A * 1.32), H = A / W, T = [];
  if (A < 13) T.push([0, 0, W, H, 't', voodi(.18, .2, A < 9 ? .95 : 1.3, A < 9 ? 1 : 2) + (W > 2.8 ? laud(W - 1.05, .75, .8, .6) : '') + kapp(W - 1.3, H - .62, 1.1)]);
  else if (A < 32) { const v = Math.max(1.75, W * .33), b = Math.min(H * .45, 2.2); T.push([0, 0, v, b, 'v', pott(.15, .12) + (v > 2 && b > 1.7 ? vann(.15, b - .85) : kast(.8, .15, .75, .75, .1, '#7cc4ff'))], [0, b, v, H - b, 'k', kook(.12, H - b - .72, Math.min(v - .24, 2.2))], [v, 0, W - v, H, 't', voodi(W - v - 1.65, .2, 1.45, 2) + (H > 3.6 ? diivan(.25, H - 1.1, Math.min(2, W - v - .5)) : '')]); }
  else if (A < 54) { const v = W * .32, b = H * .42; T.push([0, 0, v, b, 'v', pott(.15, .12) + vann(.15, b - .85)], [0, b, v, H - b, 'k', kook(.12, H - b - .72, v - .24) + (H - b > 2.6 ? laud(.45, .62, .95, .6) : '')], [v, 0, W - v, H * .5, 't', voodi((W - v) / 2 - .75, .2, 1.5, 2) + kapp(.15, .15, .9)], [v, H * .5, W - v, H * .5, 't', diivan((W - v) / 2 - 1.05, H * .5 - 1.1) + laud((W - v) / 2 - .5, .55, 1, .5)]); }
  else {
    const v = W * .24, b = H * .4, e = W * .4, m = W - v - e, n = A > 140 ? 3 : 2, L = []; for (let i = 0; i < n; i++) L.push([v + e, H / n * i, m, H / n, 't', i ? voodi(.2, .2, .95, 1) + (m > 3 ? voodi(m - 1.15, .2, .95, 1) : '') + (H / n > 3.2 ? kapp(.3, H / n - .62, 1.4) : '') : voodi(m / 2 - .8, .2, 1.6, 2) + kapp(.2, H / n - .62, Math.min(2, m - .4))]);
    T.push([0, 0, v, b, 'v', pott(.15, .12) + vann(.15, b - .85)], [0, b, v, H - b, 'k', kook(.12, H - b - .72, v - .24) + laud(v / 2 - .5, .85, 1, .7)], ...(A > 80 ? [[v, 0, e, H * .38, 't', laud(e / 2 - .6, .75, 1.2, .6) + kapp(.2, .15, .9)], [v, H * .38, e, H * .62, 't', diivan(e / 2 - 1.15, H * .62 - 1.1, 2.3) + laud(e / 2 - .6, .8, 1.2, .7)]] : [[v, 0, e, H, 't', diivan(e / 2 - 1.1, H - 1.1, 2.2) + laud(e / 2 - .6, .8, 1.2, .7)]]), ...L);
  }
  return { W, H, T };
}
const PORAND = { v: '#24407f', k: '#2b3a7c', t: '#26306b' };
/** Joonistab mõlemad korterid pildi laiuse järgi nii suurelt, kui mahub. */
function joonista() {
  const W = JOONIS.clientWidth; if (!D || !W) return; const tel = W < 560, K = (teine === minu ? [[minu, MINU]] : [[teine, TALLINN], [minu, MINU]]).filter(k => pind(k[0])).map(([i, varv]) => ({ i, varv, A: pind(i), ...plaan(pind(i)) })), vahe = tel ? 24 : 56, vahim = tel ? 104 : 150, korgus = tel ? 300 : Math.min(430, Math.max(330, innerHeight - 420)), kirjad = tel ? 58 : 70;
  if (!K.length) { JOONIS.innerHTML = ''; return; }
  let s = tel ? 52 : 92; for (let n = 0; n < 40; n++) { const lai = K.reduce((a, k) => a + Math.max(k.W * s + .32 * s, vahim), 0) + vahe * (K.length - 1); if (lai <= W && Math.max(...K.map(k => k.H)) * s + .32 * s + kirjad <= korgus) break; s *= .94; }
  const L = K.map(k => Math.max((k.W + .32) * s, vahim)), alus = Math.max(...K.map(k => k.H + .32)) * s, kogu = L.reduce((a, b) => a + b, 0) + vahe * (K.length - 1); let x = (W - kogu) / 2;
  JOONIS.innerHTML = `<svg width="${W}" height="${(alus + kirjad).toFixed(0)}" role="img" aria-label="${esc(`Flats drawn to the same scale: ${K.map(k => `${nimi(k.i)} ${m2(k.A)}`).join(', ')}`)}">${K.map((k, n) => { const kesk = x + L[n] / 2, X = kesk - k.W * s / 2; x += L[n] + vahe; return `<g${k.i === minu ? ' class="minu"' : ''}><g transform="translate(${X.toFixed(1)} ${(alus - (k.H + .16) * s).toFixed(1)}) scale(${s.toFixed(2)})"><rect x="-.16" y="-.16" width="${k.W + .32}" height="${k.H + .32}" rx=".12" fill="${k.varv}"/>${k.T.map(([a, b, w, h, l, m]) => `<g transform="translate(${a} ${b})"><rect x=".05" y=".05" width="${w - .1}" height="${h - .1}" fill="${PORAND[l]}"/>${m}</g>`).join('')}</g><text x="${kesk.toFixed(1)}" y="${(alus + (tel ? 27 : 33)).toFixed(0)}" class="arv" style="fill:${k.varv}">${m2(k.A)}</text><text x="${kesk.toFixed(1)}" y="${(alus + (tel ? 47 : 58)).toFixed(0)}"${tel && nimi(k.i).length > 15 ? ' class="pikk"' : ''}>${esc(nimi(k.i))}</text></g>`; }).join('')}</svg>`;
}

/* Tekstid */
const rivi = () => [...Array(N).keys()].filter(i => pind(i)).sort((a, b) => pind(b) - pind(a) || D.ov[a].localeCompare(D.ov[b], 'et'));
function lause() {
  const a = pind(teine), b = pind(minu), q = b / a, korda = v => nf(v, v < 9.95 ? 1 : 0); if (!b) return `Too <i>few flats</i> were sold ${kus(minu)} to show a price`;
  if (minu < 0 || minu === teine || !a) return `${suur(kus(minu))} one year’s pay buys <i>${m2(b)} of a flat</i>${minu < 0 ? ' on average' : ''}`;
  return q >= 1.15 ? `${suur(kus(minu))} one year’s pay buys a flat <i>${korda(q)}\u00a0times the size</i> of one ${kus(teine)}` : q <= .87 ? `${suur(kus(minu))} one year’s pay buys a flat <i>${korda(1 / q)}\u00a0times smaller</i> than ${kus(teine)}` : `${suur(kus(minu))} one year’s pay buys a flat of <i>about the same size</i> as ${kus(teine)}`;
}
/** Kahe koha arvud kõrvuti. */
function vordlus() {
  const K = teine === minu ? [minu] : [teine, minu], euro = v => v ? '€' + nf(v) : '–', R = [['A year’s pay', i => euro(palk(i))], ['Price per square metre', i => euro(hind(i))], [`${KORTER}\u00a0m² flat`, i => euro(hind(i) && hind(i) * KORTER)], ['Years of pay needed', i => hind(i) ? nf(hind(i) * KORTER / palk(i), 1) : '–']];
  $('vordlus').innerHTML = `<thead><tr><td></td>${K.map(i => `<th scope="col"${i === minu ? ' class="minu"' : ''}>${esc(nimi(i))}</th>`).join('')}</tr></thead><tbody>${R.map(([t, f]) => `<tr><th scope="row">${t}</th>${K.map(i => `<td${i === minu ? ' class="minu"' : ''}>${f(i)}</td>`).join('')}</tr>`).join('')}</tbody>`;
}
const rida = i => `<li><button type="button" data-k="${i}"${i === minu ? ' class="see"' : ''}><span>${esc(D.ov[i])}</span><i style="--p:${Math.max(1.5, pind(i) / pind(rivi.R[0]) * 100).toFixed(1)}%"></i><b>${m2(pind(i))}</b></button></li>`;
function tabel() {
  const R = rivi.R = rivi(), L = A => `<ul class="nimeread">${A.map(rida).join('')}</ul>`, lahti = $('edetabel').querySelector('details')?.open, koht = R.indexOf(minu) + 1, [a, b] = [pind(R.at(-1)), pind(R[0])].map(Math.log), X = v => ((Math.log(v) - a) / (b - a) * 100).toFixed(1), puudu = N - R.length;
  $('edetabel').innerHTML = `<h2>${koht ? `${esc(D.ov[minu])}: ${koht} of ${R.length}` : 'Where does a year’s pay buy the biggest flat?'}</h2><p class="mut">Each dot is a municipality: on the left a year’s pay buys the smallest flat, on the right the biggest.</p><div class="punktid" aria-hidden="true">${R.map(i => i === minu || i === teine ? '' : `<i style="--k:${X(pind(i))}%"></i>`).join('')}${pind(teine) && teine >= 0 ? `<i class="teine" style="--k:${X(pind(teine))}%"></i>` : ''}${koht ? `<i class="minu" style="--k:${X(pind(minu))}%"></i>` : ''}</div><p class="otsad"><span>${m2(pind(R.at(-1)))}</span><span>${m2(pind(R[0]))}</span></p><div class="kahel"><div><h3>Biggest flat</h3>${L(R.slice(0, 5))}</div><div><h3>Smallest flat</h3>${L(R.slice(-5).reverse())}</div></div><details${lahti ? ' open' : ''}><summary>All municipalities</summary>${L(R)}</details>${puudu ? `<p class="mut">Not shown: ${puudu} municipalities where fewer than ten flats were sold in a year: ${esc(D.ov.filter((_, i) => !pind(i)).map(n => n.replace(/ vald$/, '')).join(', '))}.</p>` : ''}`;
}
function naita() { $('lause').innerHTML = lause(); $('kohanupp').textContent = minu < 0 ? 'Your municipality' : D.ov[minu]; $('teisenupp').textContent = `Compared with: ${nimi(teine)}`; vordlus(); joonista(); tabel(); }
/** Lingis on valitud vald ja võrdlus, kui see ei ole Tallinn: `#Viljandi vald` või `#Viljandi vald|Tartu linn`. */
const lingist = () => { try { return decodeURIComponent(location.hash.slice(1)).split('|').map(n => D.ov.indexOf(n)); } catch { return []; } };
function vali(i, otsingust) {
  minu = i; naita(); if (!otsingust) kirjuta(D.ov[minu] || ''); jataVald(D.ov[minu]); if (!vaikne.matches && minu >= 0) JOONIS.querySelector('.minu')?.animate?.([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1)' });
  history.replaceState(null, '', minu < 0 ? location.pathname + location.search : '#' + encodeURIComponent(D.ov[minu] + (D.ov[teine] === 'Tallinn' ? '' : '|' + D.ov[teine])));
}
const kerima = id => $(id).scrollIntoView({ block: 'start', behavior: vaikne.matches ? 'auto' : 'smooth' });
andmed('rahvastik').then(d => {
  D = d; N = D.ov.length; if (D.aeg?.tulu > 2024) document.querySelectorAll('.pais .mut, .jalus p').forEach(p => { p.innerHTML = p.innerHTML.replace('2024', D.aeg.tulu); }); const T = D.ov.indexOf('Tallinn'), [a, b] = lingist(); teine = b >= 0 ? b : T; minu = a >= 0 ? a : meelesVald(D); naita(); document.body.classList.add('valmis');
  let kelle = 0, kujud; const ava = vallavalik({ D, kujud: () => kujud ??= hangi('../rahvastik/piirid.json').then(p => D.ov.map(n => (p.k[n] || []).map(lahti)), e => { kujud = null; throw e; }), valitud: () => kelle ? teine : minu, vota: i => { if (kelle) { teine = i; vali(minu, 1); } else vali(i); } });
  $('vali').addEventListener('click', () => { kelle = 0; ava(); }); $('valiteine').addEventListener('click', () => { kelle = 1; ava(); });
  $('edetabel').addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { vali(+k.dataset.k); kerima('kodud'); } });
  addEventListener('hashchange', () => { const [a, b] = lingist(); if (a >= 0) { teine = b >= 0 ? b : T; vali(a); } }); let W = JOONIS.clientWidth; new ResizeObserver(() => { if (JOONIS.clientWidth !== W) { W = JOONIS.clientWidth; joonista(); } }).observe(JOONIS);
  kirjuta = vallaotsing(D, i => { vali(i, 1); if (i >= 0) kerima('kodud'); }); if (minu >= 0 && !$('otsi').kiire) kirjuta(D.ov[minu]);
}).catch(e => viga($('kodud'), e));
