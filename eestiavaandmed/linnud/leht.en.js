// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Linnud: Eesti linnuvaatlused GBIF-ist (linnud.json, 2010–2026). Sagedus on osakaal kõigist sama aja linnuvaatlustest, sest mais vaadeldakse linde palju rohkem kui talvel. Saabumisajad: Eesti Ornitoloogiaühing.
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], aeg = d => { const p = kuup(d).getUTCDate(); return `${p <= 10 ? 'early ' : p <= 20 ? 'mid-' : 'late '}${KUU[kuup(d).getUTCMonth()]}`; };
const SAHARA = 'in Africa, south of the Sahara', EUROOPA = 'further south or west in Europe';
/* Aasta päevad: [saabumise algus, saabumise lõpp, lahkumise algus, lahkumise lõpp]; `eemal`: kus ta on, kui teda Eestis ei ole */
const LINNUD = [
  { n: 'White stork', l: 'Ciconia ciconia', s: 'arrives in Estonia at the end of March or in April and leaves in late August or early September.', per: [[84, 110, 228, 255]], eemal: SAHARA },
  { n: 'Barn swallow', l: 'Hirundo rustica', s: 'arrives in Estonia in the second half of April and leaves in September.', per: [[108, 125, 244, 285]], eemal: SAHARA, lisa: 'The last ones can still be seen in October.' },
  { n: 'Common cuckoo', l: 'Cuculus canorus', s: 'arrives in Estonia at the end of April or the beginning of May and leaves in August or September.', per: [[115, 125, 225, 258]], eemal: SAHARA, lisa: 'In late summer it no longer calls, so it is rarely noticed then.' },
  { n: 'Thrush nightingale', l: 'Luscinia luscinia', s: 'arrives in Estonia at the beginning of May and leaves in August or September.', per: [[121, 130, 220, 258]], eemal: 'in southern Africa', lisa: 'In late summer it no longer sings, so it is rarely noticed then.' },
  { n: 'Common swift', l: 'Apus apus', s: 'arrives in Estonia in the first half of May and leaves in August or September.', per: [[126, 140, 220, 258]], eemal: SAHARA },
  { n: 'Starling', l: 'Sturnus vulgaris', s: 'arrives in Estonia at the beginning of March, sometimes already in February, and leaves during the autumn.', per: [[60, 75, 265, 318]], eemal: EUROOPA, lisa: 'A few stay here for the winter.' },
  { n: 'Skylark', l: 'Alauda arvensis', s: 'arrives in Estonia at the beginning of March, sometimes already in February, and leaves in September or October.', per: [[60, 72, 250, 305]], eemal: EUROOPA, lisa: 'A few stay in western Estonia for the winter.' },
  { n: 'Lapwing', l: 'Vanellus vanellus', s: 'arrives in Estonia at the end of February or in March and leaves in September or October.', per: [[55, 75, 250, 310]], eemal: EUROOPA },
  { n: 'Common crane', l: 'Grus grus', s: 'arrives in Estonia in March and leaves in September or October.', per: [[62, 90, 245, 295]], eemal: 'in southern Europe or Africa', lisa: 'Before leaving, cranes gather in large flocks.' },
  { n: 'Chaffinch', l: 'Fringilla coelebs', s: 'arrives in Estonia in the second half of March and leaves in September or October.', per: [[74, 95, 245, 304]], eemal: EUROOPA, lisa: 'A few stay here for the winter.' },
  { n: 'White wagtail', l: 'Motacilla alba', s: 'arrives in Estonia at the end of March and leaves in September or October.', per: [[80, 96, 245, 300]], eemal: 'in the south, mostly in Africa' },
  { n: 'Grey heron', l: 'Ardea cinerea', s: 'arrives in Estonia at the end of March or the beginning of April and leaves in autumn, the last ones in November.', per: [[74, 100, 235, 325]], eemal: 'further south in Europe or in Africa', lisa: 'Some stay here for the winter.' },
  { n: 'Barnacle goose', l: 'Branta leucopsis', s: 'stops in Estonia twice a year: in April and May on the way north and in autumn on the way south.', per: [[91, 105, 132, 145], [258, 275, 300, 325]], eemal: d => d > 145 && d < 258 ? 'mostly in the Arctic' : 'on the coast of the Netherlands or Germany', siin: 'passing through Estonia', lisa: 'A small number nest on the islets of western Estonia.' },
  { n: 'Waxwing', l: 'Bombycilla garrulus', s: 'comes to Estonia in autumn and leaves in spring.', per: [[262, 300, 95, 125]], eemal: 'further north in the taiga', lisa: 'In winter it eats rowan berries and moves in flocks.' },
  { n: 'Whooper swan', l: 'Cygnus cygnus', s: 'is in Estonia all year round. The largest numbers stop here during migration, in spring and autumn.', praegu: d => d < 60 || d > 325 ? 'the swans in Estonia are those that stayed for the winter' : d < 140 ? 'it is spring migration time' : d < 265 ? 'the swans in Estonia are those that nest here' : 'it is autumn migration time' },
  { n: 'Bullfinch', l: 'Pyrrhula pyrrhula', s: 'is in Estonia all year round.', lisa: 'In winter it comes from the forest into gardens, and that is when it is seen most.' },
];
const kuup = d => new Date(Date.UTC(2023, 0, d)), sona = (d, K = KUUD) => `${kuup(d).getUTCDate()} ${K[kuup(d).getUTCMonth()]}`, TANA = (() => { const d = new Date(); return Math.min(365, Math.round((Date.UTC(2023, d.getMonth(), d.getDate()) - Date.UTC(2023, 0, 1)) / 864e5) + 1); })();
const vahel = (d, a, b) => a <= b ? d >= a && d <= b : d >= a || d <= b;
/** Mis ta sel päeval teeb: 'eemal', 'saabub', 'siin' või 'lahkub'. */
const olek = (L, d) => { if (!L.per) return 'siin'; for (const [a, b, c, e] of L.per) { if (vahel(d, a, b)) return 'saabub'; if (vahel(d, c, e)) return 'lahkub'; if (vahel(d, b, c)) return 'siin'; } return 'eemal'; };
const kus = (L, d) => typeof L.eemal === 'function' ? L.eemal(d) : L.eemal, OLEK = { saabub: 'arriving in Estonia', lahkub: 'leaving Estonia' }, lyhike = (L, d) => { const o = olek(L, d); return OLEK[o] || (o === 'siin' ? L.siin || 'in Estonia' : kus(L, d)); };
/** Mitu päeva on järgmise saabumiseni. */
const ootel = (L, d = TANA) => Math.min(...L.per.map(p => (p[0] - d + 365) % 365));
let m, A, L = LINNUD[0], D = 105, siin, nool, riba, kirjuta = () => {}, jrk = 0, punktid = [];

/* Kohad kaardil: täpid tekivad ja kaovad koos liuguriga. Joonistab videokaart, sest iga kaadriga muutub mitu tuhat täppi */
let gl, prog, puhver, arv = 0, U; const mx = lo => (lo + 180) / 360, my = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2;
const TIPP = `attribute vec4 a; uniform mat4 M; uniform float D, R; varying float t; void main() { float d = abs(a.z - D); d = min(d, 365. - d); t = clamp(1. - d / 10., 0., 1.) * a.w; gl_Position = t > 0. ? M * vec4(a.xy, 0., 1.) : vec4(2., 2., 2., 1.); gl_PointSize = R * (.6 + .4 * t); }`;
const VARV = `precision mediump float; varying float t; void main() { float d = length(gl_PointCoord - .5) * 2.; float a = max(.34 * pow(max(0., 1. - d), 1.4), .92 * smoothstep(.34, .22, d)) * min(1., t * 1.6); gl_FragColor = vec4(vec3(.76, .22, .04) * a, a); }`;
const tapid = { id: 'tapid', type: 'custom', renderingMode: '2d',
  onAdd(_, g) { gl = g; prog = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, TIPP], [g.FRAGMENT_SHADER, VARV]]) { const x = g.createShader(k); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); g.attachShader(prog, x); } g.linkProgram(prog); U = Object.fromEntries(['M', 'D', 'R'].map(n => [n, g.getUniformLocation(prog, n)])); puhver = g.createBuffer(); laePuhver(); },
  render(g, a) { if (!arv) return; const k = g.getAttribLocation(prog, 'a'); g.useProgram(prog); g.bindVertexArray?.(null); g.bindBuffer(g.ARRAY_BUFFER, puhver); g.enableVertexAttribArray(k); g.vertexAttribPointer(k, 4, g.FLOAT, false, 0, 0); g.uniformMatrix4fv(U.M, false, a.defaultProjectionData?.mainMatrix || a); g.uniform1f(U.D, D); g.uniform1f(U.R, Math.max(15, Math.min(46, 9 + (m.getZoom() - 4) * 5.5)) * devicePixelRatio); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.disable(g.DEPTH_TEST); g.disable(g.STENCIL_TEST); g.drawArrays(g.POINTS, 0, arv); } };
const laePuhver = () => { if (!gl) return; arv = punktid.length; const F = new Float32Array(arv * 4); punktid.forEach(([x, y, d, k], i) => F.set([mx(x), my(y), d, Math.min(1, .62 + .12 * k)], i * 4)); gl.bindBuffer(gl.ARRAY_BUFFER, puhver); gl.bufferData(gl.ARRAY_BUFFER, F, gl.STATIC_DRAW); m?.triggerRepaint(); };
const lahti = new Map(), n36 = s => parseInt(s, 36);
/** Liigi kohad: [pikkus, laius, aasta päev, mitu vaatlust]; ruut on umbes 1 km. */
const kohad = l => { if (!lahti.has(l)) lahti.set(l, (A?.liigid[l]?.p || '').split('|').flatMap((s, b) => Array.from({ length: s.length / 5 }, (_, i) => [21.4 + n36(s.slice(i * 5, i * 5 + 2)) / 50, 57.4 + n36(s.slice(i * 5 + 2, i * 5 + 4)) / 100, b * 5 + 3, n36(s[i * 5 + 4])]))); return lahti.get(l); };
const sagedus = l => A?.liigid[l] ? Array.from(A.liigid[l].g, c => n36(c) / 35) : [];
const tume = matchMedia('(prefers-color-scheme: dark)');
const triip = (c, l) => { const G = sagedus(l), g = c.getContext('2d'), v = tume.matches ? '255,154,92' : '194,65,12'; c.width = 365; c.height = 1; G.forEach((x, i) => { g.fillStyle = `rgba(${v},${x < .03 ? 0 : (.16 + .84 * x).toFixed(3)})`; g.fillRect(i, 0, 1, 1); }); };

function graafik() {
  const T = sagedus(L.l), e = $('graafik'), G = T.map((_, i) => { let s = 0; for (let k = -5; k < 6; k++) s += T[(i + k + 365) % 365]; return s / 11; }); if (!G.length) { e.innerHTML = '<p>The sightings could not be loaded. Arrival times work without them.</p><button type="button" class="nupp" data-t="uuesti">Try again</button>'; return; }
  const W = 360, H = 104, x = d => (d - 1) / 364 * W, suurim = Math.max(...G), y = v => H - 3 - v / suurim * (H - 14), P = G.map((v, i) => `${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join('L'), tipp = G.indexOf(Math.max(...G)) + 1;
  e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${L.n}: seen most often around ${sona(tipp, KUU)}."><path class="ala" d="M0 ${H}L${P}L${W} ${H}z"/><path class="joon" d="M${P}"/></svg><i id="paevajoon"></i><div class="kuud">${KUUD.map(k => `<span>${k[0].toUpperCase()}</span>`).join('')}</div>`;
}
let loendab = 0; function naita() {
  $('pealkiri').textContent = L.n; $('alapealkiri').innerHTML = `${sona(D)}: <b>${esc(lyhike(L, D))}</b>`; $('info').style.setProperty('--paev', (D - 1) / 364); m?.triggerRepaint();
  loendab ||= setTimeout(() => { loendab = 0; if (!A) return; const K = new Set(); for (const [x, y, d] of punktid) { const v = Math.abs(d - D); if (Math.min(v, 365 - v) < 8) K.add(x * 1000 + y); } $('kaardil').textContent = K.size > 1 ? `The map shows ${K.size} places where it has been seen around ${sona(D, KUU)}.` : K.size ? `The map shows one place where it has been seen around ${sona(D, KUU)}.` : `It has not been recorded in Estonia around ${sona(D, KUU)}.`; }, 120);
}
function kohaRida() {
  const e = $('koht'); e.hidden = !siin || !A; if (e.hidden) return; const kx = Math.cos(siin.lat * Math.PI / 180) * 111.32, lahedal = l => { let n = 0; for (const [x, y, , k] of kohad(l)) if (Math.hypot((x - siin.lon) * kx, (y - siin.lat) * 111.2) <= 10) n += k; return n; }, n = lahedal(L.l), N = LINNUD.filter(q => lahedal(q.l)), puudu = LINNUD.filter(q => !N.includes(q));
  e.innerHTML = `<b>${esc(siin.t)}</b><p>${n ? `In the map data, this bird was seen ${n === 1 ? 'once' : nf(n) + ' times'} within 10 km of here in 2010–2026.` : 'The map data does not show this bird within 10 km of here. The map has only some of the sightings, so it may still visit.'}</p><p class="mut">${N.length === LINNUD.length ? 'All the birds on this page have been seen near here.' : N.length ? `According to the map, ${N.length} of the ${LINNUD.length} birds on this page have been seen here. Not on the map here: ${puudu.map(q => q.n.toLowerCase()).join(', ')}.` : ''}</p>`;
}
const praeguLause = () => { const o = olek(L, TANA), kp1 = sona(TANA, KUUL); if (L.praegu) return `Now, on ${kp1}, ${L.praegu(TANA)}.`; if (o === 'eemal') { const n = ootel(L); return `Now, on ${kp1}, it is ${kus(L, TANA)}. The first ones can be expected ${n > 20 ? `in about ${Math.round(n / 7)} weeks` : n > 1 ? `in about ${n} days` : 'as soon as tomorrow'}.`; } return `Now, on ${kp1}, ${o === 'siin' ? `it is ${L.siin || 'in Estonia'}` : o === 'saabub' ? 'it is arriving in Estonia' : 'it is leaving Estonia'}.`; };
const rasi = () => ajalukku('#' + encodeURIComponent([siin?.t || '', siin ? Math.round(siin.x) : '', siin ? Math.round(siin.y) : '', L.l.replace(' ', '_'), D].join('|')));
/** Valib linnu. `keri`: too tema nupp nähtavale. */
function lind(q, { keri = true } = {}) {
  L = q; punktid = kohad(L.l); laePuhver(); $('vastus0').innerHTML = `<p class="suur">The ${L.n.toLowerCase()} ${L.s}<small>${praeguLause()}${L.lisa ? ' ' + L.lisa : ''}</small></p>`; if ($('triip')) triip($('triip'), L.l); graafik(); naita(); kohaRida();
  for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', LINNUD[b.dataset.l] === L); const b = $('linnuriba').querySelector('[aria-pressed=true]'); if (keri && b) $('linnuriba').scrollTo({ left: b.offsetLeft - 40, behavior: rahulik.matches ? 'auto' : 'smooth' });
}
let kaib; const seis = () => cancelAnimationFrame(kaib);
/** Liugur sõidab ise sujuvalt päevani. */
const soida = (d, ms = 1600) => { seis(); if (rahulik.matches) return riba.sea(d); const a = D, t0 = performance.now(), s = $('ajad').querySelector('input'), samm = t => { const f = Math.min(1, (t - t0) / ms), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2; D = a + (d - a) * e; s.value = D; if (f >= 1) D = d; const taht = D; D = Math.round(D); naita(); D = taht; if (f < 1) kaib = requestAnimationFrame(samm); else rasi(); }; kaib = requestAnimationFrame(samm); };
const tipp = q => { if (q.per) { const [a, b] = q.per[0]; return b; } const G = sagedus(q.l); return G.length ? G.indexOf(Math.max(...G)) + 1 : 60; };
function vali(k, { lend = true } = {}) {
  siin = k; if (!k.lon) [k.lon, k.lat] = LEST.ll(k.x, k.y); kohaRida(); rasi(); if (!m) return; nool?.remove(); nool = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true });
  allikas(m, 'ring', ring(k.x, k.y, 10000)); if (!m.getLayer('ring')) m.addLayer({ id: 'ring', type: 'line', source: 'ring', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#c2380a', 'line-opacity': .8, 'line-width': 2, 'line-dasharray': [.1, 2.4] } }, 'tapid'); margid(); if (lend) lenda(m, k.x, k.y, 8.7);
}
const margid = () => legend(m, [['punkt', '#c2380a', 'This bird has been seen here at this time of year'], siin && ['tapid', '#c2380a', '10 km from the chosen place']]);
function kalender() {
  const siinNyyd = LINNUD.filter(q => olek(q, TANA) !== 'eemal'), tulemas = LINNUD.filter(q => q.per && olek(q, TANA) === 'eemal').sort((a, b) => ootel(a) - ootel(b)).slice(0, 5), nupp = (q, t = '') => `<button type="button" data-l="${LINNUD.indexOf(q)}">${q.n}${t}</button>`;
  $('praegu').innerHTML = `<h2>Which birds are in Estonia now?</h2><div class="kiibid">${siinNyyd.map(q => nupp(q)).join('')}</div>${tulemas.length ? `<h2>Which birds come next?</h2><div class="tulijad">${tulemas.map(q => nupp(q, `<span>${aeg(q.per.map(p => p[0]).sort((a, b) => (a - TANA + 365) % 365 - (b - TANA + 365) % 365)[0])}</span>`)).join('')}</div>` : ''}`;
  $('kalender').innerHTML = `<div class="kuud">${KUUD.map(k => `<span>${k[0].toUpperCase()}</span>`).join('')}</div>${[...LINNUD].sort((a, b) => (a.per ? a.per[0][0] : 400) - (b.per ? b.per[0][0] : 400)).map(q => `<button type="button" data-l="${LINNUD.indexOf(q)}"><b>${q.n}</b><canvas aria-hidden="true"></canvas></button>`).join('')}<i></i>`; for (const b of $('kalender').querySelectorAll('button')) triip(b.lastChild, LINNUD[b.dataset.l].l);
}
const laeAndmed = async () => { try { A = await hangi('linnud.json', 20000); lahti.clear(); } catch (e) { console.error(e); teade('Bird sightings could not be loaded. Please try again soon.'); } };

(async () => {
  $('info').innerHTML = `<div id="linnuriba" role="group" aria-label="Pick a bird">${LINNUD.map((q, i) => `<button type="button" data-l="${i}">${q.n}</button>`).join('')}</div><div id="vastus0" aria-live="polite"></div><div id="valik"></div><div id="koht" class="rohk" hidden></div><h2>When is it seen?</h2><div id="graafik"></div><p class="mut">The higher the line, the more often it has been recorded compared with other birds. <span id="kaardil"></span></p><div id="praegu"></div><h2>The birds’ year</h2><div id="kalender"></div>`;
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, () => { siin = null; nool?.remove(); kohaRida(); if (!m) return; if (m.getSource('ring')) allikas(m, 'ring', FC([])); margid(); m.fitBounds([[21.7, 57.5], [28.2, 59.75]], { padding: varu(8), duration: rahulik.matches ? 0 : 700 }); }); const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  const [t, x, y, l, d] = decodeURIComponent(location.hash.slice(1)).split('|'); let koht0; if (+x && +y) { koht0 = { t: t || 'Place on the map', x: +x, y: +y }; kirjuta(koht0.t); } else meenuta(k => { koht0 = k; kirjuta(k.t); });
  const algLind = LINNUD.find(q => q.l.replace(' ', '_') === l), algPaev = +d >= 1 && +d <= 365 ? Math.round(+d) : 0; if (algPaev) D = algPaev; else if (algLind) D = tipp(algLind);
  await laeAndmed();
  riba = ajariba({ min: 1, max: 365, v: D, nimi: 'Day of the year', tekst: sona, margid: [[1, 'Jan'], [91, 'Apr'], [182, 'July'], [274, 'Oct'], [365, 'Dec']], mangi: 26, muutus: v => { seis(); D = v; naita(); clearTimeout(jrk); jrk = setTimeout(rasi, 400); } });
  $('ajad').querySelector('.rada').insertAdjacentHTML('afterbegin', '<canvas id="triip" aria-hidden="true"></canvas>'); $('ajad').querySelector('input').step = 1;
  if (siin = koht0) [siin.lon, siin.lat] = LEST.ll(siin.x, siin.y); kalender(); lind(algLind || LINNUD[0], { keri: !!algLind }); leheKoht(1);
  $('info').addEventListener('click', async e => {
    const b = e.target.closest('button'); if (b?.dataset.t === 'uuesti') { await laeAndmed(); kalender(); return lind(L); }
    if (b?.dataset.l) { const q = LINNUD[b.dataset.l]; lind(q); if (!b.closest('#linnuriba')) document.querySelector('.sisu').scrollTo({ top: 0, behavior: rahulik.matches ? 'auto' : 'smooth' }); if (olek(q, Math.round(D)) === 'eemal') { riba.peata(); soida(tipp(q)); } else rasi(); }
    const g = e.target.closest('#graafik svg'); if (g) { const r = g.getBoundingClientRect(); riba.peata(); soida(1 + Math.round((e.clientX - r.left) / r.width * 364), 500); }
  });
  $('ajad').addEventListener('pointerdown', seis, true); tume.addEventListener('change', () => { kalender(); lind(L); });

  const kaart = await avaKaart({ asukoht: siit, keskel: [24.9, 58.65], suum: 6 }), EESTI = [[21.7, 57.5], [28.2, 59.75]]; kaart.setMaxZoom(12); kaart.addLayer(tapid, nimedeAlla(kaart)); m = kaart; laePuhver();
  if (koht0) { kaart.jumpTo({ center: LEST.ll(koht0.x, koht0.y), zoom: 8.7, padding: varu(20) }); vali(koht0, { lend: false }); } else kaart.fitBounds(EESTI, { padding: varu(8), duration: 0 });
  margid();
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat)); document.body.classList.add('valmis');
  // Kevad tuleb korra ise, et oleks näha, mida liugur teeb
  if (!algLind && !algPaev) { let puutus = false; for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => { puutus = true; }, { once: true, capture: true, passive: true }); m.once('idle', () => { if (puutus || rahulik.matches) return; D = 66; soida(112, 4200); }); }
})();
