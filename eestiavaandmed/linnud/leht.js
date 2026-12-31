// Linnud: Eesti linnuvaatlused GBIF-ist (linnud.json, 2010–2026). Sagedus on osakaal kõigist sama aja linnuvaatlustest, sest mais vaadeldakse linde palju rohkem kui talvel. Saabumisajad: Eesti Ornitoloogiaühing.
const KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUUL = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'], KUU = ['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'], aeg = d => { const p = kuup(d).getUTCDate(); return `${KUU[kuup(d).getUTCMonth()]} ${p <= 10 ? 'alguses' : p <= 20 ? 'keskel' : 'lõpus'}`; };
const SAHARA = 'Aafrikas, Saharast lõuna pool', EUROOPA = 'lõuna või lääne pool Euroopas';
/* Aasta päevad: [saabumise algus, saabumise lõpp, lahkumise algus, lahkumise lõpp]; `eemal`: kus ta on, kui teda Eestis ei ole */
const LINNUD = [
  { n: 'Valge-toonekurg', l: 'Ciconia ciconia', s: 'jõuab Eestisse märtsi lõpus või aprillis ja lahkub augusti teisel poolel või septembri alguses.', per: [[84, 110, 228, 255]], eemal: SAHARA },
  { n: 'Suitsupääsuke', l: 'Hirundo rustica', s: 'jõuab Eestisse aprilli teisel poolel ja lahkub septembris.', per: [[108, 125, 244, 285]], eemal: SAHARA, lisa: 'Viimaseid võib näha veel oktoobris.' },
  { n: 'Kägu', l: 'Cuculus canorus', s: 'jõuab Eestisse aprilli lõpus või mai alguses ja lahkub augustis või septembris.', per: [[115, 125, 225, 258]], eemal: SAHARA, lisa: 'Suve teisel poolel ta enam ei kuku, seepärast märgatakse teda siis harva.' },
  { n: 'Ööbik', l: 'Luscinia luscinia', s: 'jõuab Eestisse mai alguses ja lahkub augustis või septembris.', per: [[121, 130, 220, 258]], eemal: 'Aafrika lõunaosas', lisa: 'Suve teisel poolel ta enam ei laula, seepärast märgatakse teda siis harva.' },
  { n: 'Piiritaja', l: 'Apus apus', s: 'jõuab Eestisse mai esimesel poolel ja lahkub augustis või septembris.', per: [[126, 140, 220, 258]], eemal: SAHARA },
  { n: 'Kuldnokk', l: 'Sturnus vulgaris', s: 'jõuab Eestisse märtsi alguses, vahel juba veebruaris, ja lahkub sügise jooksul.', per: [[60, 75, 265, 318]], eemal: EUROOPA, lisa: 'Üksikud jäävad siia ka talveks.' },
  { n: 'Põldlõoke', l: 'Alauda arvensis', s: 'jõuab Eestisse märtsi alguses, vahel juba veebruaris, ja lahkub septembris või oktoobris.', per: [[60, 72, 250, 305]], eemal: EUROOPA, lisa: 'Üksikud jäävad Lääne-Eestisse ka talveks.' },
  { n: 'Kiivitaja', l: 'Vanellus vanellus', s: 'jõuab Eestisse veebruari lõpus või märtsis ja lahkub septembris või oktoobris.', per: [[55, 75, 250, 310]], eemal: EUROOPA },
  { n: 'Sookurg', l: 'Grus grus', s: 'jõuab Eestisse märtsis ja lahkub septembris või oktoobris.', per: [[62, 90, 245, 295]], eemal: 'Lõuna-Euroopas või Aafrikas', lisa: 'Enne lahkumist kogunevad kured suurtesse parvedesse.' },
  { n: 'Metsvint', l: 'Fringilla coelebs', s: 'jõuab Eestisse märtsi teisel poolel ja lahkub septembris või oktoobris.', per: [[74, 95, 245, 304]], eemal: EUROOPA, lisa: 'Üksikud jäävad siia ka talveks.' },
  { n: 'Linavästrik', l: 'Motacilla alba', s: 'jõuab Eestisse märtsi lõpus ja lahkub septembris või oktoobris.', per: [[80, 96, 245, 300]], eemal: 'lõunas, peamiselt Aafrikas' },
  { n: 'Hallhaigur', l: 'Ardea cinerea', s: 'jõuab Eestisse märtsi lõpus või aprilli alguses ja lahkub sügisel, viimased novembris.', per: [[74, 100, 235, 325]], eemal: 'lõuna pool Euroopas või Aafrikas', lisa: 'Mõni jääb siia ka talveks.' },
  { n: 'Valgepõsk-lagle', l: 'Branta leucopsis', s: 'peatub Eestis kaks korda aastas: aprillis ja mais teel põhja ning sügisel teel lõunasse.', per: [[91, 105, 132, 145], [258, 275, 300, 325]], eemal: d => d > 145 && d < 258 ? 'peamiselt Arktikas' : 'Hollandi või Saksamaa rannikul', siin: 'läbirändel Eestis', lisa: 'Väike osa neist pesitseb Lääne-Eesti laidudel.' },
  { n: 'Siidisaba', l: 'Bombycilla garrulus', s: 'tuleb Eestisse sügisel ja lahkub kevadel.', per: [[262, 300, 95, 125]], eemal: 'põhja pool taigametsades', lisa: 'Talvel sööb ta pihlakamarju ja liigub parvedes.' },
  { n: 'Laululuik', l: 'Cygnus cygnus', s: 'on Eestis aasta ringi. Rände ajal, kevadel ja sügisel, peatub neid siin kõige rohkem.', praegu: d => d < 60 || d > 325 ? 'on Eestis need luiged, kes jäid siia talveks' : d < 140 ? 'on kevadrände aeg' : d < 265 ? 'on Eestis need luiged, kes siin pesitsevad' : 'on sügisrände aeg' },
  { n: 'Leevike', l: 'Pyrrhula pyrrhula', s: 'on Eestis aasta ringi.', lisa: 'Talvel tuleb ta metsast aedadesse ja siis märgatakse teda kõige sagedamini.' },
];
const kuup = d => new Date(Date.UTC(2023, 0, d)), sona = (d, K = KUUD) => `${kuup(d).getUTCDate()}. ${K[kuup(d).getUTCMonth()]}`, TANA = (() => { const d = new Date(); return Math.min(365, Math.round((Date.UTC(2023, d.getMonth(), d.getDate()) - Date.UTC(2023, 0, 1)) / 864e5) + 1); })();
const vahel = (d, a, b) => a <= b ? d >= a && d <= b : d >= a || d <= b;
/** Mis ta sel päeval teeb: 'eemal', 'saabub', 'siin' või 'lahkub'. */
const olek = (L, d) => { if (!L.per) return 'siin'; for (const [a, b, c, e] of L.per) { if (vahel(d, a, b)) return 'saabub'; if (vahel(d, c, e)) return 'lahkub'; if (vahel(d, b, c)) return 'siin'; } return 'eemal'; };
const kus = (L, d) => typeof L.eemal === 'function' ? L.eemal(d) : L.eemal, OLEK = { saabub: 'saabub Eestisse', lahkub: 'lahkub Eestist' }, lyhike = (L, d) => { const o = olek(L, d); return OLEK[o] || (o === 'siin' ? L.siin || 'Eestis' : kus(L, d)); };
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
  const T = sagedus(L.l), e = $('graafik'), G = T.map((_, i) => { let s = 0; for (let k = -5; k < 6; k++) s += T[(i + k + 365) % 365]; return s / 11; }); if (!G.length) { e.innerHTML = '<p>Vaatlusi ei saanud laadida. Saabumisajad töötavad ka ilma nendeta.</p><button type="button" class="nupp" data-t="uuesti">Proovi uuesti</button>'; return; }
  const W = 360, H = 104, x = d => (d - 1) / 364 * W, suurim = Math.max(...G), y = v => H - 3 - v / suurim * (H - 14), P = G.map((v, i) => `${x(i + 1).toFixed(1)} ${y(v).toFixed(1)}`).join('L'), tipp = G.indexOf(Math.max(...G)) + 1;
  e.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${L.n}: kõige sagedamini märgatakse teda ${sona(tipp, KUU)} paiku."><path class="ala" d="M0 ${H}L${P}L${W} ${H}z"/><path class="joon" d="M${P}"/></svg><i id="paevajoon"></i><div class="kuud">${KUUD.map(k => `<span>${k[0].toUpperCase()}</span>`).join('')}</div>`;
}
let loendab = 0; function naita() {
  $('pealkiri').textContent = L.n; $('alapealkiri').innerHTML = `${sona(D)}: <b>${esc(lyhike(L, D))}</b>`; $('info').style.setProperty('--paev', (D - 1) / 364); m?.triggerRepaint();
  loendab ||= setTimeout(() => { loendab = 0; if (!A) return; const K = new Set(); for (const [x, y, d] of punktid) { const v = Math.abs(d - D); if (Math.min(v, 365 - v) < 8) K.add(x * 1000 + y); } $('kaardil').textContent = K.size > 1 ? `Kaardil on ${K.size} kohta, kus teda on ${sona(D, KUU)} paiku nähtud.` : K.size ? `Kaardil on üks koht, kus teda on ${sona(D, KUU)} paiku nähtud.` : `${sona(D, KUU)} paiku ei ole teda Eestis kirja pandud.`; }, 120);
}
function kohaRida() {
  const e = $('koht'); e.hidden = !siin || !A; if (e.hidden) return; const kx = Math.cos(siin.lat * Math.PI / 180) * 111.32, lahedal = l => { let n = 0; for (const [x, y, , k] of kohad(l)) if (Math.hypot((x - siin.lon) * kx, (y - siin.lat) * 111.2) <= 10) n += k; return n; }, n = lahedal(L.l), N = LINNUD.filter(q => lahedal(q.l)), puudu = LINNUD.filter(q => !N.includes(q));
  e.innerHTML = `<b>${esc(siin.t)}</b><p>${n ? `Kaardi andmetes on seda lindu siit kuni 10 km kaugusel aastatel 2010–2026 nähtud ${n === 1 ? 'üks kord' : nf(n) + ' korda'}.` : 'Kaardi andmetes ei ole seda lindu siit kuni 10 km kaugusel. Kaardil on ainult osa vaatlustest, nii et ta võib siin ikkagi käia.'}</p><p class="mut">${N.length === LINNUD.length ? 'Siin lähedal on nähtud kõiki selle lehe linde.' : N.length ? `Selle lehe ${LINNUD.length} linnust on siin kaardi järgi nähtud ${N.length}. Kaardil ei ole siin: ${puudu.map(q => q.n.toLowerCase()).join(', ')}.` : ''}</p>`;
}
const praeguLause = () => { const o = olek(L, TANA), kp1 = sona(TANA, KUUL); if (L.praegu) return `Praegu, ${kp1}, ${L.praegu(TANA)}.`; if (o === 'eemal') { const n = ootel(L); return `Praegu, ${kp1}, on ta ${kus(L, TANA)}. Esimesi võib oodata ${n > 20 ? `umbes ${Math.round(n / 7)} nädala pärast` : n > 1 ? `umbes ${n} päeva pärast` : 'juba homme'}.`; } return `Praegu, ${kp1}, ${o === 'siin' ? `on ta ${L.siin || 'Eestis'}` : o === 'saabub' ? 'on tema saabumise aeg' : 'on tema lahkumise aeg'}.`; };
const rasi = () => ajalukku('#' + encodeURIComponent([siin?.t || '', siin ? Math.round(siin.x) : '', siin ? Math.round(siin.y) : '', L.l.replace(' ', '_'), D].join('|')));
/** Valib linnu. `keri`: too tema nupp nähtavale. */
function lind(q, { keri = true } = {}) {
  L = q; punktid = kohad(L.l); laePuhver(); $('vastus0').innerHTML = `<p class="suur">${L.n} ${L.s}<small>${praeguLause()}${L.lisa ? ' ' + L.lisa : ''}</small></p>`; if ($('triip')) triip($('triip'), L.l); graafik(); naita(); kohaRida();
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
const margid = () => legend(m, [['punkt', '#c2380a', 'Siin on seda lindu sel ajal aastast nähtud'], siin && ['tapid', '#c2380a', '10 km valitud kohast']]);
function kalender() {
  const siinNyyd = LINNUD.filter(q => olek(q, TANA) !== 'eemal'), tulemas = LINNUD.filter(q => q.per && olek(q, TANA) === 'eemal').sort((a, b) => ootel(a) - ootel(b)).slice(0, 5), nupp = (q, t = '') => `<button type="button" data-l="${LINNUD.indexOf(q)}">${q.n}${t}</button>`;
  $('praegu').innerHTML = `<h2>Kes on praegu Eestis?</h2><div class="kiibid">${siinNyyd.map(q => nupp(q)).join('')}</div>${tulemas.length ? `<h2>Kes tulevad järgmisena?</h2><div class="tulijad">${tulemas.map(q => nupp(q, `<span>${aeg(q.per.map(p => p[0]).sort((a, b) => (a - TANA + 365) % 365 - (b - TANA + 365) % 365)[0])}</span>`)).join('')}</div>` : ''}`;
  $('kalender').innerHTML = `<div class="kuud">${KUUD.map(k => `<span>${k[0].toUpperCase()}</span>`).join('')}</div>${[...LINNUD].sort((a, b) => (a.per ? a.per[0][0] : 400) - (b.per ? b.per[0][0] : 400)).map(q => `<button type="button" data-l="${LINNUD.indexOf(q)}"><b>${q.n}</b><canvas aria-hidden="true"></canvas></button>`).join('')}<i></i>`; for (const b of $('kalender').querySelectorAll('button')) triip(b.lastChild, LINNUD[b.dataset.l].l);
}
const laeAndmed = async () => { try { A = await hangi('linnud.json', 20000); lahti.clear(); } catch (e) { console.error(e); teade('Linnuvaatlusi ei saanud laadida. Proovi varsti uuesti.'); } };

(async () => {
  $('info').innerHTML = `<div id="linnuriba" role="group" aria-label="Vali lind">${LINNUD.map((q, i) => `<button type="button" data-l="${i}">${q.n}</button>`).join('')}</div><div id="vastus0" aria-live="polite"></div><div id="valik"></div><div id="koht" class="rohk" hidden></div><h2>Millal teda märgatakse?</h2><div id="graafik"></div><p class="mut">Mida kõrgem on joon, seda sagedamini on teda teiste lindude kõrval kirja pandud. <span id="kaardil"></span></p><div id="praegu"></div><h2>Lindude aasta</h2><div id="kalender"></div>`;
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, () => { siin = null; nool?.remove(); kohaRida(); if (!m) return; if (m.getSource('ring')) allikas(m, 'ring', FC([])); margid(); m.fitBounds([[21.7, 57.5], [28.2, 59.75]], { padding: varu(8), duration: rahulik.matches ? 0 : 700 }); }); const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  const [t, x, y, l, d] = decodeURIComponent(location.hash.slice(1)).split('|'); let koht0; if (+x && +y) { koht0 = { t: t || 'Koht kaardil', x: +x, y: +y }; kirjuta(koht0.t); } else meenuta(k => { koht0 = k; kirjuta(k.t); });
  const algLind = LINNUD.find(q => q.l.replace(' ', '_') === l), algPaev = +d >= 1 && +d <= 365 ? Math.round(+d) : 0; if (algPaev) D = algPaev; else if (algLind) D = tipp(algLind);
  await laeAndmed();
  riba = ajariba({ min: 1, max: 365, v: D, nimi: 'Päev aastas', tekst: sona, margid: [[1, 'jaan'], [91, 'apr'], [182, 'juuli'], [274, 'okt'], [365, 'dets']], mangi: 26, muutus: v => { seis(); D = v; naita(); clearTimeout(jrk); jrk = setTimeout(rasi, 400); } });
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
