// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Äikesepäeva taasesitus öisel kaardil: Soome Ilmateenistuse avatud välguandmed (CC BY 4.0), üks päring päeva kohta; Eesti piir on Maa- ja Ruumiameti maakondadest lihtsustatud (eesti.json)
/* Leht avaneb viimasel päeval, mil Eestis lõi välk maasse vähemalt SUUR korda. Päevad tulevad failist aike.json, mis uueneb igal ööl. */
const SUUR = 100; let VAIKIMISI = '2024-06-01', viimased = [];
const ESIMENE = '2008-01-01', KAST = '20.5,57,29,60.3';
/* Suured äikesepäevad: päev ja mitu korda lõi välk Eestis maasse (sama arvutus, mida teeb leht) */
const PAEVAD = [['2011-07-28', 11029], ['2019-06-13', 9735], ['2025-07-11', 7086], ['2017-08-12', 6469], ['2020-06-08', 6120], ['2013-08-09', 5129], ['2021-06-23', 4033], ['2024-06-01', 3434]];
const KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const VARVID_AEG = [[126, 134, 255], [58, 178, 255], [47, 224, 180], [247, 228, 99], [255, 155, 61], [255, 98, 130]], VALGE = [246, 247, 255];
IKOON.valk = '<path d="M13.500 2 4.500 13.600h5.700L8.700 22l9.800-12.300h-6.100z"/>'; IKOON.valgud = '<path d="M9.500 1.500 3 10h4.200L6 16.500l7.300-9H9zM17.500 9 12 16.200h3.600l-1 6.300 6.400-8.200h-3.800z"/>';

let m, D = null, siin = null, kirjuta = () => {}, koduMark, valguMark, riba, jrk = 0, paev = VAIKIMISI, T = 99, naidis = 99, elav = 0, kaader = 0, eelmine = 0, piir;
const Z = { timeZone: 'Europe/Tallinn' }, kell = t => new Date(t).toLocaleTimeString('en-GB', { ...Z, hour: 'numeric', minute: '2-digit' }), tana = () => new Date().toLocaleDateString('sv-SE', Z);
const paeval = p => { const [a, k, d] = p.split('-'); return `${+d} ${KUUL[k - 1]} ${a}`; }, kordi = n => n === 1 ? 'once' : `${nf(n)} times`, kaugele = d => d < 9950 ? vm(d) : `${nf(d / 1000)} km`;
/** Eesti päeva algus maailmaajas: südaööl kehtiv kellavahe, suvel 3 ja talvel 2 tundi. Kella keeratakse kell 3–4 öösel, seega on vahe südaööl ja kaks tundi enne seda sama. */
const algusAeg = p => { const u = Date.parse(p + 'T00:00:00Z'), v = new Date(u - 72e5), o = Object.fromEntries(new Intl.DateTimeFormat('en-US', { ...Z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric' }).formatToParts(v).map(q => [q.type, +q.value])); return u - (Date.UTC(o.year, o.month - 1, o.day, o.hour) - Math.floor(v / 36e5) * 36e5); };
const jargmine = p => new Date(Date.parse(p + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10);

/* Kas koht on Eestis. Piirjoone lõigud on laiuse järgi riiulites, et kümned tuhanded välgud saaks kohe kontrollitud. */
async function laePiir() {
  const R = await hangi('eesti.json'), S = Array.from({ length: 460 }, () => []); // riiul on 0,005 kraadi, algus 57,4
  for (const r of R) { const P = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) P.push([(x += r[i]) / 1000, (y += r[i + 1]) / 1000]); P.forEach((a, i) => { const b = P[(i + 1) % P.length], [l, u] = [a[1], b[1]].sort((p, q) => p - q); for (let k = Math.floor((l - 57.4) / .005); k <= Math.floor((u - 57.4) / .005); k++) S[k].push([a[0], a[1], b[0], b[1]]); }); }
  return (lon, lat) => { let sees = false; for (const [ax, ay, bx, by] of S[Math.floor((lat - 57.4) / .005)] || []) if (ay > lat !== by > lat && lon < (bx - ax) * (lat - ay) / (by - ay) + ax) sees = !sees; return sees; };
}

/* Päeva andmed. Iga rida: koht, aeg, löökide arv (0 = sama välgu järgmine löök), voolutugevus kA, kas jäi pilve (1) ja koha täpsus km */
const paevad = new Map();
const kysi = p => { if (!paevad.has(p)) { if (paevad.size > 7) paevad.delete(paevad.keys().next().value); paevad.set(p, (async () => {
  const a = algusAeg(p), b = algusAeg(jargmine(p)), iso = t => new Date(t).toISOString().slice(0, 19) + 'Z';
  const lae = async i => { const r = await fetch('https://opendata.fmi.fi/wfs?' + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'getFeature', storedquery_id: 'fmi::observations::lightning::multipointcoverage', bbox: KAST, starttime: iso(a), endtime: iso(b - 1000 * (i + 1)) }), { signal: AbortSignal.timeout(45000) }); if (!r.ok) throw Error(r.status); return r.text(); };
  // allikas annab vahel ka äikesepäeva kohta tühja vastuse: küsime uuesti, iga kord sekundi võrra lühema ajaga, sest sama aadressi vastus on tal meeles
  const tekst = async () => { const teada = [...PAEVAD, ...viimased].some(v => v[0] === p), KORDI = teada ? 8 : 4; for (let i = 0; i < KORDI; i++) { const x = await lae(i); if (!x.includes('numberMatched="0"')) return x; if (i === KORDI - 1 && !teada) return x; } throw Error('tühi vastus'); };
  const [x] = await Promise.all([tekst(), (async () => { piir ||= await laePiir(); })()]), vahelt = (l, e) => { const i = x.indexOf('>', x.indexOf(l)) + 1; return x.indexOf(l) < 0 ? [] : x.slice(i, x.indexOf(e, i)).split(/\s+/).filter(Boolean).map(Number); };
  const P = vahelt('<gmlcov:positions', '</'), V = vahelt('<gml:doubleOrNilReasonTupleList', '</'), n = P.length / 3; if (!/FeatureCollection/.test(x.slice(0, 200)) || V.length !== n * 4) throw Error('lightning data');
  const L = []; for (let i = 0; i < n; i++) { const lat = P[3 * i], lon = P[3 * i + 1]; L.push({ lat, lon, t: P[3 * i + 2] * 1000, uus: V[4 * i] >= 1, ka: V[4 * i + 1], pilves: V[4 * i + 2] === 1, tapsus: V[4 * i + 3], ee: piir(lon, lat) }); }
  return kokku(p, a, b, L.sort((q, s) => q.t - s.t));
})().catch(e => { paevad.delete(p); throw e; })); if (p === tana()) setTimeout(() => paevad.delete(p), 3e5); } return paevad.get(p); };
function kokku(p, algus, lopp, L) {
  const maha = L.filter(q => !q.pilves), E = maha.filter(q => q.ee), T = new Array(25).fill(0); for (const q of E) if (q.uus) T[Math.floor((q.t - algus) / 36e5)]++;
  const h = q => (q.t - algus) / 36e5, A = maha.length ? maha : L; let a = 0, b = 24;
  if (A.length) { const i = Math.floor(A.length * .004); a = Math.floor(h(A[i])); b = Math.ceil(h(A[A.length - 1 - i])); while (b - a < 6) { if (b < 24) b++; if (b - a < 6 && a > 0) a--; } if (a <= 2) a = 0; a = Math.floor(a / 3) * 3; b = Math.ceil(b / 3) * 3; } // üksikud varased ja hilised löögid ei veni tühja aega riba peale
  return vaiksed({ p, algus, lopp, L, maha, ee: E.filter(q => q.uus).length, pilves: L.filter(q => q.ee && q.pilves).length, umber: maha.filter(q => q.uus && !q.ee).length, tihe: T.indexOf(Math.max(...T)), tihedus: Math.max(...T), tugevaim: E.reduce((q, s) => !q || Math.abs(s.ka) > Math.abs(q.ka) ? s : q, null), a, b });
}
const osa = t => Math.max(0, Math.min(1, ((t - D.algus) / 36e5 - D.a) / (D.b - D.a))), varv = f => { const i = Math.min(VARVID_AEG.length - 2, Math.floor(f * (VARVID_AEG.length - 1))), u = f * (VARVID_AEG.length - 1) - i; return VARVID_AEG[i].map((v, k) => v + (VARVID_AEG[i + 1][k] - v) * u); }, rgb = c => `rgb(${c.map(Math.round)})`;
const tund = h => D.algus + h * 36e5;

/* Välgud kaardil: iga löök on punkt, mis süttib pehmelt, kustub ja jääb oma kellaaja värvi */
const TIPP = `attribute vec2 a; attribute vec4 b; attribute vec4 c; uniform mat4 M; uniform float T, K, R, E; uniform mediump float D; varying vec4 v; varying vec3 s;
void main() { float vana = T - b.x; if (vana < 0.) { gl_Position = vec4(2., 2., 2., 1.); gl_PointSize = 0.; return; }
  float f = smoothstep(0., K * .35, vana) * exp(-vana / K) * b.w * E, r = R * mix(.62, 1., b.y) * (1. + .5 * f), h = R * mix(mix(1.4, 2.6, b.y), mix(5., 9., b.y), f);
  v = vec4(c.rgb, b.z); s = vec3(r, h, f * mix(.55, 1., b.y) + (b.y > .5 ? 10. : 0.)); gl_Position = M * vec4(a, 0., 1.); gl_PointSize = 2. * h * D; }`;
const VARVI = `precision mediump float; varying vec4 v; varying vec3 s; uniform float D;
void main() { float d = length(gl_PointCoord * 2. - 1.) * s.y, maha = step(5., s.z), f = s.z - maha * 10., w = 1. / D; if (d > s.y) discard;
  float tuum = (1. - smoothstep(s.x - w, s.x + w, d)) * mix(.5, .95, maha), kuma = exp(-4.5 * d * d / (s.y * s.y)) * mix(.05, .16, maha) + exp(-5.5 * d * d / (s.y * s.y)) * .5 * f; vec3 c = mix(v.rgb, vec3(1., .98, .94), .75 * f);
  float k = kuma * (1. - tuum); gl_FragColor = vec4(c * (tuum + k), tuum + k * .8) * v.a; }`;
const KESE = [mercX(24.8), mercY(58.7)];
const kiht = { id: 'valgud', type: 'custom', renderingMode: '2d',
  onAdd(_, gl) {
    const s = (t, k) => { const x = gl.createShader(t); gl.shaderSource(x, k); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; }, p = this.p = gl.createProgram(); gl.attachShader(p, s(gl.VERTEX_SHADER, TIPP)); gl.attachShader(p, s(gl.FRAGMENT_SHADER, VARVI)); ['a', 'b', 'c'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    this.u = Object.fromEntries(['M', 'T', 'K', 'R', 'D', 'E'].map(n => [n, gl.getUniformLocation(p, n)])); this.puhver = gl.createBuffer(); this.n = 0; this.uued = true;
  },
  sea(gl) { // pilvedes sähvatused alla, maha löönud peale; tihedas kohas on iga üksik sähvatus nõrgem, et kaart ei vilguks
    this.uued = false; const L = D ? [...D.L.filter(q => q.pilves), ...D.maha] : [], N = new Map(), k = q => `${Math.floor(q.lon * 5)}|${Math.floor(q.lat * 10)}|${Math.floor((q.t - D.algus) / 9e5)}`; for (const q of L) N.set(k(q), (N.get(k(q)) || 0) + 1);
    const serv = q => .45 * Math.min(1, Math.max(0, Math.min((q.lon - 20.5) / 1.1, (29 - q.lon) / .8, (q.lat - 57) / .45, (60.3 - q.lat) / .45))); // päringu kasti servas hajub pilt ära, muidu jääks sinna sirge joon
    const A = new Float32Array(L.length * 10); L.forEach((q, i) => { const c = varv(osa(q.t)).map((v, j) => q.pilves ? (v * .55 + [150, 160, 205][j] * .45) / 255 : v / 255); A.set([mercX(q.lon) - KESE[0], mercY(q.lat) - KESE[1], (q.t - D.algus) / 36e5, +!q.pilves, q.ee ? 1 : serv(q), 1 / Math.sqrt(1 + N.get(k(q)) / 3), ...c, 1], i * 10); });
    this.n = L.length; gl.bindBuffer(gl.ARRAY_BUFFER, this.puhver); gl.bufferData(gl.ARRAY_BUFFER, A, gl.STATIC_DRAW);
  },
  render(gl, x) {
    if (this.uued) this.sea(gl); if (!this.n) return; const M = x.defaultProjectionData?.mainMatrix || x, A = new Float32Array(16), z = m.getZoom(), u = this.u; for (let r = 0; r < 4; r++) { A[r] = M[r]; A[4 + r] = M[4 + r]; A[8 + r] = M[8 + r]; A[12 + r] = M[r] * KESE[0] + M[4 + r] * KESE[1] + M[12 + r]; }
    gl.useProgram(this.p); gl.uniformMatrix4fv(u.M, false, A); gl.uniform1f(u.T, naidis); gl.uniform1f(u.K, kestus()); gl.uniform1f(u.E, elav); gl.uniform1f(u.D, m.getPixelRatio()); gl.uniform1f(u.R, z < 7 ? 1.35 + .35 * (z - 5) : Math.min(6.5, 2.05 + .85 * (z - 7)));
    gl.bindVertexArray?.(null); gl.bindBuffer(gl.ARRAY_BUFFER, this.puhver); [[2, 0], [4, 8], [4, 24]].forEach(([n, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.POINTS, 0, this.n);
  } };
/** Vaiksed veerandtunnid (kogu kaardil alla 4% ägedaimast) mängitakse kuus korda kiiremini. */
function vaiksed(d) { const N = new Array(100).fill(0); for (const q of d.L) N[Math.floor((q.t - d.algus) / 9e5)]++; const M = Math.max(...N); d.vaikne = N.map(v => v < M * .04); const n = d.vaikne.slice(d.a * 4, d.b * 4), v = n.filter(Boolean).length; d.kiirus = (n.length - v + v / 6) / 4 / 17; return d; }
const kiirus = () => D?.kiirus || 1, mangib = () => $('ajad').querySelector('.mangi')?.title === 'Peata', kestus = () => kiirus() * .5; // tundi sekundis; päev käib läbi umbes 17 sekundiga

/** Aeg jookseb kaadrite vahel sujuvalt sinnapoole, kuhu liugur näitab; kui liikumine lõpeb, kustub kuma vaikselt. */
function tiksu(t) {
  const dt = Math.min(.1, (t - eelmine) / 1000 || .016); eelmine = t; const vahe = T - naidis; naidis = rahulik.matches || Math.abs(vahe) < .002 ? T : naidis + vahe * (1 - Math.exp(-dt * 14)); const kaib = Math.abs(vahe) >= .002 || mangib();
  elav = rahulik.matches ? 0 : Math.max(0, Math.min(1, elav + dt * (kaib ? 4 : -.9))); m?.triggerRepaint(); tulbad(); kaader = kaib || elav > 0 ? requestAnimationFrame(tiksu) : 0;
}
const ergas = () => { if (!kaader) { eelmine = performance.now(); kaader = requestAnimationFrame(tiksu); } };
/** Tulbad aja kohal: mitu korda lõi välk veerandtunnis maasse. Värv on sama mis kaardil, seega on see ühtlasi värvide seletus. */
let tulbaMalu = null; function tulbad() {
  const c = $('tulbad'), W = c.clientWidth, H = c.clientHeight, k = Math.min(3, devicePixelRatio); if (!D || !W) return; if (c.width !== Math.round(W * k)) { c.width = W * k; c.height = H * k; }
  if (tulbaMalu?.D !== D) { const n = (D.b - D.a) * 4, N = new Array(n).fill(0); for (const q of D.maha) if (q.ee && q.uus) { const i = Math.floor((q.t - D.algus) / 9e5 - D.a * 4); if (i >= 0 && i < n) N[i]++; } tulbaMalu = { D, N, M: Math.max(1, ...N) }; }
  const { N, M } = tulbaMalu, g = c.getContext('2d'), w = (W - 32) / N.length; g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, W, H);
  N.forEach((v, i) => { const h = v ? Math.max(3, (H - 8) * Math.sqrt(v / M)) : 1.5, x = 16 + i * w, moodas = Math.max(0, Math.min(1, (naidis - D.a) * 4 - i)); g.fillStyle = rgb(v ? varv((i + .5) / N.length) : [120, 132, 180]); g.globalAlpha = v ? .28 + .72 * moodas : .5; g.beginPath(); g.roundRect ? g.roundRect(x + w * .12, H - 3 - h, w * .76, h, Math.min(w * .38, 2.5)) : g.rect(x + w * .12, H - 3 - h, w * .76, h); g.fill(); });
}

/* Jutt */
const hash = () => { const o = siin ? [siin.t, Math.round(siin.x), Math.round(siin.y)] : ['', '', '']; if (paev !== VAIKIMISI) o.push(paev); ajalukku(siin || paev !== VAIKIMISI ? '#' + encodeURIComponent(o.join('|')) : location.pathname); };
/** Lähim löök. Väga ebatäpse kohaga löögid (üle 2 km) jäävad vahele, kui täpsemaid on. */
const lahim = k => { const [lon, lat] = LEST.ll(k.x, k.y), c = Math.cos(lat * Math.PI / 180); let b = null, d = 1e9, kymme = 0, jame = D.maha.every(q => q.tapsus > 2); for (const q of D.maha) { const v = Math.hypot((q.lon - lon) * c * 111.32, (q.lat - lat) * 111.32) * 1000; if (v < 1e4 && q.uus) kymme++; if (v < d && (jame || q.tapsus <= 2)) { d = v; b = q; } } return b && { q: b, d, kymme }; };
function paiseJutt() {
  document.body.classList.toggle('kohaga', !!siin); $('pealkiri').textContent = siin ? siin.t : 'Where did lightning strike?'; if (!D || !D.L.length) { $('alapealkiri').textContent = D ? paeval(paev) : 'Loading lightning data …'; return; }
  $('alapealkiri').textContent = T >= D.b ? `${paeval(paev).replace(/^./, a => a.toUpperCase())}, the whole day.` : `${paeval(paev)}, ${kell(tund(T))}`;
}
const paevanupud = L => `<div class="linnad paevad">${L.map(([p, n]) => { const [a, k, d] = p.split('-'); return `<button type="button" data-p="${p}" class="${p === paev ? 'all' : ''}" aria-pressed="${p === paev}"><b>${+d} ${KUU[k - 1]} ${a}</b><span>${kordi(n)}</span></button>`; }).join('')}</div>`;
const valikud = () => `${viimased.length ? `<h2>Latest thunderstorm days</h2>${paevanupud(viimased)}` : ''}<h2>Big thunderstorm days</h2>${paevanupud(PAEVAD.filter(p => !viimased.some(v => v[0] === p[0])))}<label class="paevavalik" for="paev">Pick another day<input type="date" id="paev" min="${ESIMENE}" max="${tana()}" value="${paev}" required></label>`;
function naita() {
  paiseJutt(); const e = $('lugu'), tyhi = !D || !D.L.length; for (const i of ['tulbad', 'ajad']) $(i).hidden = !!D && tyhi; if (!D) return;
  const L = siin && lahim(siin), q = L?.q, kus = paeval(D.p), veel = D.p === tana() ? ' The day is not over yet.' : ''; let h;
  if (tyhi) h = `<p class="suur">There were no thunderstorms in Estonia on ${kus}.<small>${D.p === tana() ? 'So far no lightning has been detected. ' : ''}Pick one of the big thunderstorm days or try another summer day.</small></p>`;
  else if (q) h = `<p class="suur">On ${kus} the nearest lightning struck ${kaugele(L.d)} away at ${kell(q.t)}.<small>${L.d < 15000 ? `The thunder took about ${nf(Math.max(1, L.d / 340))} seconds to get here. ` : ''}The location can be off by about ${kaugele(Math.max(200, q.tapsus * 1000))}.</small></p>` + fakt('valgud', '#5a3fb5', kordi(D.ee), `is how often lightning hit the ground in Estonia that day.${L.kymme ? ` It struck within 10 km of your place ${kordi(L.kymme)}.` : ' None of it came within 10 km of your place.'}${veel}`);
  else h = `<p class="suur">${D.ee ? `On ${kus} lightning hit the ground in Estonia ${kordi(D.ee)}.` : `On ${kus} no lightning hit the ground in Estonia.`}<small>${D.pilves ? `There ${D.pilves === 1 ? 'was one more flash' : `were ${nf(D.pilves)} more flashes`} inside the clouds. ` : ''}${D.ee ? 'Find your address to see how close it struck to your home.' : D.umber ? `In neighbouring countries and at sea it struck ${kordi(D.umber)}.` : ''}${veel}</small></p>`;
  if (D.ee > 20) { const a = tund(D.tihe); h += fakt('aeg', '#2f6fb0', `${kell(a).split(':')[0]}:00–${kell(a + 36e5).split(':')[0]}:00`, `was when the storm was fiercest: lightning hit the ground ${kordi(D.tihedus)}, about ${D.tihedus < 60 ? `every ${nf(60 / D.tihedus, 1)} minutes` : `${nf(D.tihedus / 60, D.tihedus < 120 ? 1 : 0)} times a minute`}.`); }
  if (D.tugevaim && Math.abs(D.tugevaim.ka) >= 20) h += fakt('valk', '#b5630c', `${nf(Math.abs(D.tugevaim.ka) * 1000)} amperes`, `was the current in the strongest lightning of the day, at ${kell(D.tugevaim.t)}. A socket at home carries 16 amperes. <button type="button" class="nupp vaikne vordle" id="tugevaim">Show on map</button>`);
  const i = h.indexOf('</p>') + 4; $('juhtlause').innerHTML = h.slice(0, i); e.innerHTML = h.slice(i) + valikud() + (siin ? `<h2>More about this place</h2><div class="lingid">${siia(siin, ['vaade', 'joulud', 'maapind', 'vihmapiisk'])}</div>` : '');
}
function margid() {
  koduMark?.remove(); valguMark?.remove(); koduMark = valguMark = null; if (!m) return; const L = siin && D && lahim(siin), q = L?.q;
  if (siin) koduMark = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true });
  if (q) { const [x, y] = LEST.xy(q.lon, q.lat), t = `Nearest lightning, ${kaugele(L.d)}, at ${kell(q.t)}`; valguMark = mark(m, x, y, { ikoon: 'valk', varv: '#7a56e0', nimi: t, vajuta: () => hypikaken(m, [q.lon, q.lat], t) }); allikas(m, 'vahe', FC([joon([[siin.x, siin.y], [x, y]], { t: kaugele(L.d) }), { ...ring(x, y, Math.max(200, q.tapsus * 1000)), properties: { r: 1 } }])); } else allikas(m, 'vahe', FC([]));
  legend(m, D?.L.length ? [...[0, .25, .5, .75, 1].map(f => ['punkt', rgb(varv(f)), `${kell(tund(D.a + (D.b - D.a) * f)).replace(/^0:00$|^00:00$/, f ? '24:00' : '0:00')}`]), ['punkt vaike', '#8f9ad0', 'Flash inside clouds'], q && ['valk', '#7a56e0', 'Nearest lightning'], siin && ['kodu', '#f2701c', 'Chosen place']] : [siin && ['kodu', '#f2701c', 'Chosen place']]);
}
function vaade(kiirelt) {
  if (!m) return; const L = siin && D && lahim(siin), d = { duration: kiirelt || rahulik.matches ? 0 : 800, padding: varu(lai.matches ? 16 : 2, true) }; if (!siin) return void m.fitBounds([[21.7, 57.5], [28.25, 59.75]], d);
  const R = Math.max(20000, Math.min(60000, (L?.d || 0) * 1.25)); m.fitBounds([LEST.ll(siin.x - R, siin.y - R), LEST.ll(siin.x + R, siin.y + R)], { ...d, maxZoom: 11 });
}
/** Uus ajariba iga päeva jaoks: algab ja lõpeb siis, kui äike käis. Vana riba kuulajad kaovad koos temaga. */
function ribaks() {
  riba?.peata(); const v = $('ajad'), u = v.cloneNode(false); u.setAttribute('class', 'ajad vaba'); v.replaceWith(u); const s = D.b - D.a > 12 ? 6 : 3, M = []; for (let h = Math.ceil(D.a / s) * s; h <= D.b; h += s) M.push(h);
  let viimane = 0; T = D.b; riba = ajariba({ min: D.a, max: D.b, samm: .02, v: D.b, nimi: 'Time', tekst: h => kell(tund(h)), margid: M.map(h => [h, h === 24 ? '24' : kell(tund(h)).split(':')[0]]), mangi: rahulik.matches ? 0 : kiirus(), muutus: h => {
    const t = performance.now(), dt = Math.min(.1, (t - viimane) / 1000); viimane = t; if (h < D.b && mangib() && D.vaikne[Math.floor(h * 4)]) { let i = Math.floor(h * 4); while (D.vaikne[i] && i < D.b * 4) i++; h = Math.min(D.b, i / 4, h + kiirus() * dt * 5); $('ajad').querySelector('input').value = h; }
    T = h >= D.b ? D.b + 2 : h; paiseJutt(); ergas(); } });
  $('tulbad').classList.toggle('mangib', !rahulik.matches);
}
/** Uus päev avaneb kohe kõigi löökidega korraga; algusest hakkab see jooksma mängimisnupust. */
async function valiPaev(p, { vaatle = true } = {}) {
  const nr = ++jrk; paev = p; hash(); $('ajad').classList.add('laeb'); $('alapealkiri').textContent = `Loading the lightning of ${paeval(p)} …`; for (const b of document.querySelectorAll('[data-p]')) { b.classList.toggle('all', b.dataset.p === p); b.setAttribute('aria-pressed', b.dataset.p === p); } if ($('paev')) $('paev').value = p;
  try { const d = await kysi(p); if (nr !== jrk) return; D = d; } catch (e) {
    if (nr !== jrk) return; console.warn(e); $('ajad').classList.remove('laeb'); riba?.peata(); D = null; kiht.uued = true; m?.triggerRepaint(); $('tulbad').hidden = $('ajad').hidden = true; $('alapealkiri').textContent = `${paeval(p)}`;
    $('juhtlause').innerHTML = ''; $('lugu').innerHTML = `<div class="rohk" role="alert"><p>The Finnish Meteorological Institute is not responding, so lightning data could not be loaded.</p><button type="button" class="nupp" id="uuesti">Try again</button></div>` + valikud(); margid(); return;
  }
  $('ajad').classList.remove('laeb'); kiht.uued = true; naidis = T = D.b + 2; elav = 0; naita(); if (D.L.length) { ribaks(); naidis = T = D.b + 2; paiseJutt(); } margid(); tulbad(); m?.triggerRepaint(); if (vaatle) vaade();
}
function valiKoht(k, vaatle = true) { siin = k; hash(); if (D) naita(); margid(); if (vaatle) vaade(); document.querySelector('.sisu').scrollTop = 0; }

(async () => {
  $('info').innerHTML = '<div id="juhtlause"><p class="mut">Asking the Finnish Meteorological Institute for the day’s lightning …</p></div><div id="lugu"></div>'; let viivitus;
  $('lugu').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.p) { leheKoht(1); document.querySelector('.sisu').scrollTop = 0; valiPaev(b.dataset.p); } if (b.id === 'uuesti') { b.disabled = true; b.textContent = 'Loading …'; valiPaev(paev); } if (b.id === 'tugevaim') { const q = D.tugevaim; leheKoht(0); riba.sea(D.b); m?.easeTo({ center: [q.lon, q.lat], zoom: 9.5, padding: varu(20), duration: rahulik.matches ? 0 : 900 }); if (m) hypikaken(m, [q.lon, q.lat], `Strongest lightning of the day, ${kell(q.t)}`); } });
  // Telefonis muutub kuupäev rattast keerates mitu korda, seepärast küsime alles siis, kui valik on paigal
  const vota = () => { clearTimeout(viivitus); const i = $('paev'), p = i?.value; if (!p || p === paev) { if (i && !p) i.value = paev; return; } if (p < ESIMENE || p > tana()) { i.value = paev; return teade(`Pick a day from ${+ESIMENE.slice(0, 4)} up to today.`); } leheKoht(1); document.querySelector('.sisu').scrollTop = 0; valiPaev(p); };
  $('lugu').addEventListener('change', e => { if (e.target.id === 'paev') { clearTimeout(viivitus); viivitus = setTimeout(vota, 900); } }); $('lugu').addEventListener('focusout', e => { if (e.target.id === 'paev') vota(); }); $('lugu').addEventListener('keydown', e => { if (e.target.id === 'paev' && e.key === 'Enter') vota(); });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); valiKoht(k); }, () => { if (siin) valiKoht(null); });
  try { viimased = (await andmed('aike')).paevad.slice(0, 6); paev = VAIKIMISI = (viimased.find(p => p[1] >= SUUR) || viimased[0])[0]; } catch (e) { console.warn(e); } // ilma nimekirjata avaneb vana hea näidispäev
  let h = []; try { h = decodeURIComponent(location.hash.slice(1)).split('|'); } catch { /* vigane link */ } if (+h[1] && +h[2]) { siin = { t: h[0] || 'Place on the map', x: +h[1], y: +h[2] }; kirjuta(siin.t); } if (/^\d{4}-\d\d-\d\d$/.test(h[3]) && Date.parse(h[3]) && h[3] >= ESIMENE && h[3] <= tana()) paev = h[3];
  meenuta(k => { siin = k; kirjuta(k.t); }); paiseJutt(); const andmed0 = valiPaev(paev, { vaatle: false }), siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); valiKoht(k); }); addEventListener('resize', tulbad);
  const kaart = avaKaart({ asukoht: siit, keskel: siin ? LEST.ll(siin.x, siin.y) : [24.9, 58.65], suum: siin ? 9 : 6.3, oo: true }), nupp = document.querySelector('.umbrus'); if (nupp) $('juhtlause').after(nupp); // vastus enne, nupp selle järel
  m = await kaart; m.setMinZoom(5); vaade(true);
  allikas(m, 'vahe', FC([])); m.addLayer(kiht, nimedeAlla(m)); const alla = nimedeAlla(m);
  m.addLayer({ id: 'vahe', type: 'line', source: 'vahe', layout: { 'line-cap': 'round' }, paint: { 'line-color': ['case', ['has', 'r'], '#c9b9ff', '#ff9a5c'], 'line-width': 2.4, 'line-dasharray': [.1, 2] } }, alla); m.addLayer({ id: 'vahe-silt', type: 'symbol', source: 'vahe', filter: ['has', 't'], layout: { 'symbol-placement': 'line-center', 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 14, 'text-offset': [0, -.9], 'text-allow-overlap': true }, paint: { 'text-color': '#fff', 'text-halo-color': 'rgba(9,13,38,.9)', 'text-halo-width': 2 } });
  await andmed0; margid(); vaade(true); m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat)); m.once('idle', () => { document.body.classList.add('valmis'); });
})();
