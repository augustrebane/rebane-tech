// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Meretase. Avaneb mõõdulattide pildiga (latid.js), teine pool on kaart: mis jääb vee alla, kui meri tõuseb. Maapinna kõrgus (Mapterhorn, Eestis Maa- ja Ruumiameti 1 m mudel) ja merepõhi (EMODnet, pohi.webp) joonistatakse kaardi sisse, veetase on üks arv
const ALLES = [100,99.27,97.92,97.31,95.95,95.4,94.02,93.44,92.04,91.41,89.89,89.27,87.8,87.18,85.75,85.15,83.59,82.97,81.49,80.9,79.52,78.95,77.87,77.46,76.51,76.11,75.16,74.72,73.67,73.25,72.23,71.27,69.78,69.13,67.53,66.82,65.14,64.38,62.67,61.92,60.14,59.42,57.69,56.96,55.31,54.61,52.96,52.29,50.71,50.05,48.47,47.82,46.21,45.54,43.94,43.3,41.8,41.21,39.78,39.18,37.79,37.17,35.63,34.96,33.33,32.63,30.99,30.33,28.82,28.19,26.66,26.01,24.53,23.88,22.44,21.85,20.53,19.97,18.69,18.17,17.1,16.69,15.83,15.48,14.69,14.35,13.59,13.27,12.58,12.3,11.69,11.42,10.84,10.59,10.05,9.82,9.32,9.1,8.63,8.44,8.02,7.85,7.47,7.32,6.99,6.85,6.55,6.43,6.16,6.04,5.79,5.68,5.45,5.35,5.11,5.01,4.78,4.68,4.48,4.39,4.2,4.11,3.93,3.85,3.7,3.63,3.49,3.42,3.28,3.22,3.09,3.04,2.93,2.89,2.8,2.76,2.68,2.64,2.56,2.51,2.44,2.39,2.32,2.28,2.21,2.17,2.1,2.06,2.01,1.98,1.93,1.9,1.85,1.82,1.78,1.75,1.7,1.68,1.64,1.62,1.58,1.56,1.53,1.51,1.48,1.46,1.43,1.41,1.38,1.37,1.34,1.32,1.28,1.25,1.2,1.17,1.12,1.09,1.04,1.01,0.96,0.93,0.87,0.85,0.78,0.75,0.7,0.68,0.64,0.62,0.58,0.57,0.54,0.52,0.49,0.48,0.45,0.44,0.42,0.4,0.38,0.37,0.36,0.35,0.33,0.32,0.31,0.3,0.29,0.28,0.27,0.27,0.26,0.25,0.24,0.23,0.22,0.22,0.21,0.2,0.19,0.19,0.18,0.17,0.17,0.16,0.15,0.15,0.14,0.13,0.13,0.12,0.12,0.11,0.1,0.1,0.1,0.09,0.09,0.08,0.08,0.08,0.07,0.07,0.06,0.06,0.05,0.05,0.05,0.04,0.04,0.04,0.03,0.03,0.03,0.03,0.02,0.02,0.02,0.02,0.02,0.02,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0.01,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; // mitu protsenti Eesti maismaast jääb kuivaks, kui meri tõuseb 0, 1, 2 … meetrit
const LINNAD = [['Kärdla', 22.7490, 58.9980, 4], ['Pärnu', 24.4979, 58.3859, 5], ['Kuressaare', 22.4850, 58.2528, 6], ['Haapsalu', 23.5400, 58.9470, 7], ['Tallinn', 24.7454, 59.4370, 15], ['Narva', 28.2003, 59.3794, 30], ['Tartu', 26.7223, 58.3802, 39], ['Jõhvi', 27.4130, 59.3590, 58], ['Rapla', 24.7930, 59.0070, 60], ['Paide', 25.5570, 58.8870, 62], ['Põlva', 27.0690, 58.0600, 62], ['Valga', 26.0470, 57.7760, 65], ['Võru', 27.0190, 57.8480, 72], ['Jõgeva', 26.3940, 58.7460, 75], ['Rakvere', 26.3560, 59.3470, 78], ['Viljandi', 25.5960, 58.3640, 84], ['Otepää', 26.4970, 58.0580, 152]];
const LOOD = [
  ['2005 Pärnu storm', 24.50, 58.375, 11.9, 2.75, 'The January storm raised the sea 2.75 m above the zero used then, the highest ever measured in Pärnu.'],
  ['Walk to Hiiumaa', 23.1, 58.72, 8.1, -6, 'The sea here is so shallow that you could walk from the mainland to Hiiumaa.'],
  ['Walk to Finland', 27.4, 59.95, 7.1, -40, 'Only with the sea about this low could you walk from Estonia to Finland, in the eastern Gulf of Finland.'],
  ['Toompea island', 24.742, 59.4365, 13.3, 20, 'Tallinn’s lower town is under water and Toompea is an island.'],
  ['Lake Peipus joins the sea', 27.2, 58.9, 7.4, 32, 'At about 31 metres the sea reaches Lake Peipus.'],
  ['Estonian islands', 25.9, 58.35, 6.7, 80, 'The Pandivere and southern uplands have become islands.'],
  ['The last island', 27.06, 57.714, 12, 306, 'Only the top of Suur Munamägi is dry. At 318 metres it goes too.'],
];
const SKAALA = { all: 100, yles: 320 }, tase = p => p < 0 ? -SKAALA.all * Math.abs(p) ** 2 : SKAALA.yles * p ** 3, asend = t => t < 0 ? -((-t / SKAALA.all) ** .5) : (t / SKAALA.yles) ** (1 / 3);
const mt = t => nf(Math.abs(t), t === 2.75 ? 2 : Math.abs(t) < 3 ? 1 : 0) + '\u00a0m';
let m, L = 0, siin, nool, kaib, kirjuta = () => {}, lugu = '', mote = '', kodune; // mote: mõõdulattidelt kaasa tulnud pealkiri
const hash = () => ajalukku('#' + encodeURIComponent([siin?.t || '', siin ? Math.round(siin.x) : '', siin ? Math.round(siin.y) : '', +L.toFixed(2)].join('|')));

/* Paanid: kõrgus on pildis (R·256 + G + B/256 − 32768). Pilt läheb otse videokaardile, seega brauseri pildikaitse seda ei muuda */
const paanid = new Map(); let gl, P = {}, nelinurk, pohiTex, ootel = 0;
const pilt = async u => { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(r.status); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
const tekstuur = (b, sile) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, sile], [gl.TEXTURE_MAG_FILTER, sile], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL); return t;
};
const kaadris = new Set(); let kaader = 0, vigu = 0;
function paan(z, x, y) {
  const k = `${z}/${x}/${y}`; let p = paanid.get(k); kaadris.add(k); if (p) { p.kaader = kaader; return p; }
  p = { tex: null, kaader }; paanid.set(k, p); ootel++; $('tasemed').classList.add('laeb');
  pilt(`https://tiles.mapterhorn.com/${k}.webp`).then(b => { p.pilt = b; m.triggerRepaint(); }, () => { setTimeout(() => paanid.delete(k), 15000); if (++vigu === 4) teade('The height map cannot be loaded right now. Try again soon.'); }).finally(() => { if (!--ootel) $('tasemed').classList.remove('laeb'); });
  if (paanid.size > 150) for (const [i, q] of paanid) if (q.kaader < kaader - 60 && (q.tex || q.pilt) && +i.split('/')[0] > 6) { if (q.tex) gl.deleteTexture(q.tex); paanid.delete(i); if (paanid.size <= 110) break; }
  return p;
}
const valmis = p => p && (p.tex || p.pilt) && (p.tex ||= tekstuur(p.pilt, gl.NEAREST), p.pilt?.close(), p.pilt = null, p);

const TIPP = `#version 300 es
in vec2 a; uniform mat4 M; uniform vec4 T, B; out vec2 u, g; void main() { u = T.xy + a * T.zw; g = B.xy + a * B.zw; gl_Position = M * vec4(a, 0., 1.); }`;
const YHINE = `#version 300 es
precision highp float; in vec2 u, g; uniform highp sampler2D K, S; uniform float N, L, e; out vec4 o;
float kk(ivec2 i) { vec4 c = texelFetch(K, clamp(i, ivec2(0), ivec2(int(N) - 1)), 0) * 255.; return c.r * 256. + c.g + c.b / 256. - 32768.; }
vec3 korgus() { vec2 q = u * N - .5, f = fract(q); ivec2 i = ivec2(floor(q)); float a = kk(i), b = kk(i + ivec2(1, 0)), c = kk(i + ivec2(0, 1)), d = kk(i + ivec2(1, 1)); return vec3(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(b - a, d - c, f.y), mix(c - a, d - b, f.x)); }
float pohi(vec2 p) { float v = texture(S, p).r; vec2 s = smoothstep(vec2(0.), vec2(.05), min(p, 1. - p)); return -max(.15, mix(115., v * v * 250., s.x * s.y)); }
const vec2 P = vec2(1. / 2048., 1. / 1536.);
vec3 kokku() { vec3 h = korgus(); float s = smoothstep(.02, .6, h.x); if (s >= 1.) return h; float d = pohi(g); vec2 r = vec2(pohi(g + vec2(P.x, 0.)) - pohi(g - vec2(P.x, 0.)), pohi(g + vec2(0., P.y)) - pohi(g - vec2(0., P.y))) * .12; return vec3(h.x <= .02 ? d : h.x, mix(r, h.yz, s)); }
float vari(vec2 s) { vec3 n = normalize(vec3(-s * e, 1.)); return clamp(dot(n, normalize(vec3(-.55, -.6, .9))) / .741, .35, 1.3); }`;
const MAA = YHINE + `
void main() { vec3 h = kokku(); vec3 c = h.x < 0. ? mix(vec3(.66, .54, .42), vec3(.36, .29, .33), smoothstep(0., 90., -h.x)) : h.x < 45. ? mix(vec3(.23, .25, .50), vec3(.30, .29, .58), h.x / 45.) : h.x < 130. ? mix(vec3(.30, .29, .58), vec3(.45, .36, .66), (h.x - 45.) / 85.) : mix(vec3(.45, .36, .66), vec3(.66, .50, .74), min(1., (h.x - 130.) / 170.)); float v = vari(h.yz); o = vec4(c * (v < 1. ? mix(vec3(.42, .45, .62), vec3(1.), v) : vec3(v * .6 + .4)), 1.); }`;
const MERI = YHINE + `
void main() { vec3 h = kokku(); float d = L - h.x; if (d <= 0.) discard; float w = max(fwidth(h.x), 1e-4), a = d / w; vec3 c = mix(vec3(.36, .68, .92), vec3(.13, .40, .72), smoothstep(0., 14., d)); c = mix(c, vec3(.05, .15, .36), smoothstep(8., 120., d)); c *= mix(vari(h.yz), 1., .45 + .5 * smoothstep(0., 60., d));
  float t = mix(.84, .985, smoothstep(0., 12., d)), vaht = (1. - smoothstep(.6, 2., a)) * mix(.4, .85, clamp((e - .06) * 8., 0., 1.)) * (1. - smoothstep(12., 30., d)); c = mix(c, vec3(.84, .93, 1.), vaht); t = max(t, vaht); o = vec4(c * t, t); }`;
const programm = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, TIPP], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return { p, u: Object.fromEntries(['M', 'T', 'B', 'K', 'S', 'N', 'L', 'e'].map(n => [n, gl.getUniformLocation(p, n)])) }; };
const my = la => (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2, mx = lo => (lo + 180) / 360, POHI = [mx(20), my(60.8), mx(30.2) - mx(20), my(56.8) - my(60.8)];
function joonista(mis, M) {
  const { p, u } = P[mis], z0 = m.getZoom(), b = m.getBounds(), z = Math.max(5, Math.min(14, Math.round(z0 + Math.log2(Math.min(devicePixelRatio, 2)) - .6))), n = 2 ** z, x0 = Math.floor(mx(b.getWest()) * n), x1 = Math.floor(mx(b.getEast()) * n), y0 = Math.floor(my(b.getNorth()) * n), y1 = Math.floor(my(b.getSouth()) * n);
  if (mis === 'maa') { kaader++; kaadris.clear(); }
  gl.useProgram(p); gl.bindVertexArray(nelinurk); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1i(u.K, 0); gl.uniform1i(u.S, 1); gl.uniform1f(u.L, L); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, pohiTex); gl.activeTexture(gl.TEXTURE0);
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
    let q = valmis(paan(z, x, y)), k = 0; while (!q && z - k > 5) { k++; const v = z - k, i = x >> k, j = y >> k; q = valmis(v <= 7 || paanid.has(`${v}/${i}/${j}`) ? paan(v, i, j) : null); } if (!q) continue; // kuni täpne paan laeb, on näha jämedam
    const s = 2 ** -k, tx = x * s % 1, ty = y * s % 1, a = x / n, c = y / n, d = 1 / n, A = new Float32Array(16); for (let r = 0; r < 4; r++) { A[r] = M[r] * d; A[4 + r] = M[4 + r] * d; A[8 + r] = 0; A[12 + r] = M[r] * a + M[4 + r] * c + M[12 + r]; }
    gl.uniformMatrix4fv(u.M, false, A); gl.uniform4f(u.T, tx, ty, s, s); gl.uniform4f(u.B, (a - POHI[0]) / POHI[2], (c - POHI[1]) / POHI[3], d / POHI[2], d / POHI[3]); gl.uniform1f(u.N, 512); gl.uniform1f(u.e, .06 * 2 ** ((z - k - 7) * .62)); // varju tugevus: kaugelt on nõlvad laugemad
    gl.bindTexture(gl.TEXTURE_2D, q.tex); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  gl.bindVertexArray(null);
}
const kiht = mis => ({ id: mis, type: 'custom', renderingMode: '2d',
  onAdd(_, g) { gl = g; P[mis] = programm(mis === 'maa' ? MAA : MERI); if (!nelinurk) { nelinurk = gl.createVertexArray(); gl.bindVertexArray(nelinurk); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); } },
  render(_, a) { if (pohiTex) joonista(mis, a.defaultProjectionData?.mainMatrix || a); } });
/** Koha kõrgus merepinnast: väike nelinurk paanist, keskmine väärtus. */
async function kohaKorgus(lon, lat) {
  const z = 14, x = mx(lon) * 2 ** z, y = my(lat) * 2 ** z, b = await pilt(`https://tiles.mapterhorn.com/${z}/${Math.floor(x)}/${Math.floor(y)}.webp`), c = document.createElement('canvas'); c.width = c.height = 5; const g = c.getContext('2d'); g.drawImage(b, 2 - Math.floor(x % 1 * 512), 2 - Math.floor(y % 1 * 512));
  const d = g.getImageData(0, 0, 5, 5).data, H = []; for (let i = 0; i < 100; i += 4) H.push(d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768); return H.sort((p, q) => p - q)[12];
}

/* Veetase ja jutt selle juurde */
function naita() {
  if (!onKaart()) return;
  const t = Math.abs(L) < 3 ? Math.round(L * 100) / 100 : Math.round(L), alles = t <= 0 ? 100 : ALLES[Math.min(ALLES.length - 1, Math.round(t))], vee = 100 - alles;
  const lause = t === 0 ? 'Drag and see what goes under water.' : t < 0 ? 'The sandy land is sea bed today.' : t >= 318 ? 'All of Estonia is under water.' : `Under water: ${vee < 1 ? 'less than 1' : vee > 99 ? 'over 99' : nf(vee)}% of Estonia.`;
  $('pealkiri').textContent = mote ? mote : t === 0 ? 'Change the sea level' : `The sea is ${mt(t)} ${t > 0 ? 'higher' : 'lower'}`; $('alapealkiri').textContent = lugu || lause;
  $('liugur').setAttribute('aria-valuetext', t === 0 ? 'The sea is at its usual level' : `${mt(t)} ${t > 0 ? 'higher' : 'lower'}`);
  for (const [i, e] of [...$('linnad').children].entries()) { const all = LINNAD[i][3] < t; if (e.classList.contains('all') !== all) { e.classList.toggle('all', all); e.lastChild.textContent = all ? 'under water' : LINNAD[i][3] + ' m'; } }
  kohaJutt(); if (m?.getLayer('jaamad')) naidud(), m.setPaintProperty('jaamad', 'icon-opacity', Math.abs(L) < 4 ? 1 : 0).setPaintProperty('jaamad', 'text-opacity', Math.abs(L) < 4 ? 1 : 0); m?.triggerRepaint();
}
function kohaJutt() {
  if (!siin || siin.k === undefined) { $('koht').hidden = true; return; } const k = Math.round(siin.k), d = L - siin.k; $('koht').hidden = false;
  $('koht').firstChild.innerHTML = `<b>${esc(siin.t)}</b> ${k <= 0 ? 'is at sea level or in the water.' : `is about ${k} m above sea level.`} ${d > 0 && k > 0 ? `Right now this place is about ${nf(Math.max(1, d))} m under water.` : ''}`; const j = k < 12 && LATID.lahim(siin); if (j && j[1] < 40000) $('koht').firstChild.innerHTML += ` At the nearest gauge, ${j[0]}, the water rose ${nf(j[2] / 100, 1)}\u00a0m above zero in the 2015 storm.`; $('koht').lastChild.hidden = k <= 0 || Math.abs(L - Math.ceil(siin.k) - 1) < .6;
}
/** Leht alla, aga nii, et liugur jääks ka pikema jutu korral välja. */
const all = (t = L) => { const enne = L; L = t; naita(); $('leht').dataset.madal = Math.ceil($('tasemed').getBoundingClientRect().bottom - $('leht').getBoundingClientRect().top + 6); L = enne; naita(); leheKoht(0); }, kohal0 = () => { hash(); if ($('leht').offsetHeight <= +$('leht').dataset.madal + 4) all(); };
const sea = (t, { liug = true } = {}) => { L = Math.max(-SKAALA.all, Math.min(SKAALA.yles, t)); if (liug) $('liugur').value = asend(L); naita(); };
/** Sujuv liikumine uue tasemeni liuguri skaalal, et väike ja suur muutus oleksid ühtlased. */
const mine = (t, ms = 1500) => new Promise(ok => { cancelAnimationFrame(kaib); if (rahulik.matches) { sea(t); return ok(); } const a = asend(L), b = asend(t), t0 = performance.now(), samm = n => { const f = Math.min(1, (n - t0) / ms), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2; sea(f < 1 ? tase(a + (b - a) * e) : t); if (f < 1) kaib = requestAnimationFrame(samm); else ok(); }; kaib = requestAnimationFrame(samm); });
async function vali(k, { suum = 13, lend = true } = {}) {
  siin = k; lugu = mote = ''; nool?.remove(); nool = null; naita(); hash(); const [lon, lat] = k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y);
  if (m) nool = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (m && lend) lenda(m, k.x, k.y, Math.max(suum, Math.min(16, m.getZoom())));
  try { const h = await kohaKorgus(lon, lat); if (siin === k) { k.k = h; naita(); } } catch { teade('Could not get the height of this place right now. Try again soon.'); }
}

/* Lehe kaks poolt: `moot` on mõõdetud meri, `keera` on kaart */
const onKaart = () => document.body.classList.contains('keera'); let kaartP;
function vaade(v) {
  document.body.classList.toggle('moot', v === 'moot'); document.body.classList.toggle('keera', v === 'keera'); for (const b of $('vaated').querySelectorAll('[data-v]')) b.setAttribute('aria-pressed', b.dataset.v === v); cancelAnimationFrame(kaib); LATID.peata();
  if (v === 'moot') { delete $('leht').dataset.madal; ajalukku(location.pathname); LATID.ava(kodune); leheKoht(1); } else { sea(L); hash(); }
  document.querySelector('.sisu').scrollTop = 0;
}
/** Kaart tuleb siis, kui seda esimest korda vaja on. `koht0`: koht, kust alustada. */
const kaardiks = koht0 => kaartP ||= looKaart0(koht0).catch(e => { kaartP = null; throw e; });
const eesti0 = () => m?.fitBounds([[21.6, 57.5], [28.3, 59.75]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 });
const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); if (!onKaart()) vaade('keera'); leheKoht(1); kaardiks(k).catch(() => {}); vali(k); });
async function looKaart0(koht0) {
  const kaart = await avaKaart({ oo: true, asukoht: siit, keskel: koht0 ? LEST.ll(koht0.x, koht0.y) : [25.2, 58.75], suum: koht0 ? koht0.z || 13 : 6.4 }); kaart.setMinZoom(4.8); kaart.setMaxBounds([[12, 51], [38, 65]]);
  if (koht0) kaart.jumpTo({ center: LEST.ll(koht0.x, koht0.y), zoom: koht0.z || 13, padding: varu(20) }); else kaart.fitBounds([[21.6, 57.5], [28.3, 59.75]], { padding: varu(10), duration: 0 });
  // (järve läbipaistvus .99: täiesti katvad pinnad joonistab kaart enne maad ja need jääksid selle alla)
  // Kaardi enda metsad ja pargid ära, teed ja majad jäävad vee alla paistma; järved on maa peal, meri nende kohal
  const K = kaart.getStyle().layers; for (const l of K) if (l.type === 'fill' && /^(land|park)/.test(l.id)) kaart.setLayoutProperty(l.id, 'visibility', 'none');
  const vesi = K.find(l => l.type === 'fill' && l['source-layer'] === 'water'); if (vesi) { kaart.setFilter(vesi.id, ['!=', ['get', 'class'], 'ocean']); kaart.setPaintProperty(vesi.id, 'fill-color', '#2f5f9e'); kaart.setPaintProperty(vesi.id, 'fill-opacity', .99); }
  try { gl = kaart.painter?.context?.gl || kaart.getCanvas().getContext('webgl2'); m = kaart; const b = await pilt('pohi.webp'); kaart.addLayer(kiht('maa'), vesi?.id); kaart.addLayer(kiht('meri'), K.find(l => l.type === 'symbol').id); pohiTex = tekstuur(b, gl.LINEAR); kaart.painter?.context?.setDirty?.(); }
  catch (e) { console.error(e); return teade('This device cannot show the sea map. Try another browser.', 60000); }
  legend(m, [['punkt', '#464a94', 'Lower ground'], ['punkt', '#a080bd', 'Higher ground'], ['punkt', '#a88a6b', 'Exposed sea bed'], ['punkt', '#2f74bd', 'Sea'], ['punkt', '#ff9a5c', 'Gauge']]);
  LATID.lae().then(jaamadKaardile).catch(() => {}); document.body.classList.add('valmis');
  m.on('click', e => { const j = m.getLayer('jaamad') && Math.abs(L) < 4 && m.queryRenderedFeatures([[e.point.x - 14, e.point.y - 14], [e.point.x + 14, e.point.y + 14]], { layers: ['jaamad'] })[0]; if (j) { LATID.vali(j.properties.i); vaade('moot'); } else siit(e.lngLat.lng, e.lngLat.lat); });
  if (siin) { nool?.remove(); nool = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }); } return m;
}
const jaamaFC = see => FC(LATID.jaamad(see).map(([n, lon, lat, v, i]) => ({ type: 'Feature', properties: { i, t: v === null ? n : `${v < 0 ? '\u2212' : ''}${Math.abs(v)} cm`, n }, geometry: { type: 'Point', coordinates: [lon, lat] } })));
/** Lattide juures on viimane näit; mõõdulattidelt tulles sama tunni näit, mis pealkirjas. */
let naitudel = ''; const naidud = () => { if (naitudel === mote) return; naitudel = mote; m.getSource('jaamad').setData(jaamaFC(!!mote)); };
/** Mõõdulatt iga jaama kohal, juures mõõdetud vee kõrgus. */
function jaamadKaardile() {
  const D = 3, C = document.createElement('canvas'), g = (C.width = 14 * D, C.height = 40 * D, C.getContext('2d')); g.scale(D, D); g.fillStyle = 'rgba(9,14,44,.75)'; g.beginPath(); g.roundRect(1, 0, 12, 40, 4); g.fill(); g.beginPath(); g.roundRect(3.5, 2.5, 7, 35, 2); g.clip(); for (let i = 0; i < 5; i++) { g.fillStyle = i & 1 ? '#fff' : '#ff7a3c'; g.fillRect(3, 2.5 + i * 7, 8, 7.2); }
  m.addImage('latt', g.getImageData(0, 0, C.width, C.height), { pixelRatio: D });
  allikas(m, 'jaamad', jaamaFC(false)); naitudel = '';
  m.addLayer({ id: 'jaamad', type: 'symbol', source: 'jaamad', layout: { 'icon-image': 'latt', 'icon-anchor': 'bottom', 'icon-size': ['interpolate', ['linear'], ['zoom'], 6, .62, 9, 1], 'icon-allow-overlap': true, 'text-optional': true, 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-anchor': 'top', 'text-offset': [0, .15], 'text-field': ['step', ['zoom'], ['get', 't'], 8.5, ['format', ['get', 'n'], {}, '\n', {}, ['get', 't'], {}]] }, paint: { 'text-color': '#ffd0ae', 'text-halo-color': 'rgba(9,14,44,.92)', 'text-halo-width': 1.6 } }); osutab(m, 'jaamad'); naita();
}
/** Mõõdulattidelt kaardile: sama jaam ja sama vesi. */
async function jaamKaardile() {
  const v = LATID.vesi(); if (!v) return; const [x, y] = LEST.xy(v.lon, v.lat), t = v.cm / 100; siin = null; nool?.remove(); nool = null; kirjuta(''); L = 0; vaade('keera'); all(t);
  mote = `${v.nimi}: sea ${nf(Math.abs(t), 1)}\u00a0m ${t < 0 ? 'below' : 'above'} zero`; lugu = v.jutt; const vana = !!m; await kaardiks({ x, y, z: 12.4 }); if (!onKaart()) return; if (vana) lenda(m, x, y, 12.4); await mine(t, 1800); hash();
}
(async () => {
  $('linnad').innerHTML = LINNAD.map(([n, , , k], i) => `<button type="button" data-i="${i}"><b>${n}</b><span>${k} m</span></button>`).join(''); $('vaated').innerHTML = valik('v', [['moot', 'Measured sea'], ['keera', 'Set the level']], 'moot', 'View'); $('naited').innerHTML = LOOD.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join('');
  $('naited').onclick = e => { const k = LOOD[e.target.dataset.i]; if (!k) return; siin = null; nool?.remove(); nool = null; kirjuta(''); lugu = k[5]; mote = ''; const [x, y] = LEST.xy(k[1], k[2]); all(k[4]); document.querySelector('.sisu').scrollTop = 0; if (m) lenda(m, x, y, k[3]); mine(k[4]).then(kohal0); };
  $('linnad').onclick = e => { const k = LINNAD[e.target.closest('[data-i]')?.dataset.i]; if (!k) return; lugu = mote = ''; const [x, y] = LEST.xy(k[1], k[2]); all(k[3] + 1); if (m) lenda(m, x, y, 11.5); mine(k[3] + 1).then(kohal0); };
  const s = $('liugur'), pysi = hoiaPaigal($('tasemed')); s.addEventListener('input', () => { cancelAnimationFrame(kaib); lugu = mote = ''; const p = +s.value; sea(Math.abs(p) < .04 ? 0 : tase(p), { liug: false }); pysi(); }); s.addEventListener('change', hash);
  s.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (!d) return; e.preventDefault(); cancelAnimationFrame(kaib); lugu = mote = ''; sea(Math.round(L) + d); hash(); });
  for (const b of $('tasemed').lastElementChild.children) b.style.left = `calc(16px + (100% - 32px) * ${((asend(+b.dataset.t) + 1) / 2).toFixed(4)})`;
  $('tasemed').lastElementChild.onclick = e => { const t = e.target.dataset.t; if (t === undefined) return; lugu = mote = ''; mine(+t).then(hash); };
  $('koht').lastChild.onclick = () => mine(Math.ceil(siin.k) + 1).then(hash);
  $('info').addEventListener('click', e => { if (e.target.closest('#kaardile')) jaamKaardile().catch(() => {}); });
  // Meri hingab korra, et oleks näha, mida liugur teeb
  let puutus = false; for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => { puutus = true; }, { capture: true, passive: true });
  const hingab = async () => { if (rahulik.matches || L || siin) return; puutus = false; await mine(48, 2200); if (!puutus) await mine(-24, 2200); if (!puutus && onKaart()) await mine(0, 1200); };
  $('vaated').onclick = async e => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v || document.body.classList.contains(v)) return; vaade(v); if (v !== 'keera') return; leheKoht(1); const uus = !m; try { await kaardiks(kodune); } catch { return; } if (!uus) return; if (kodune) vali(kodune, { lend: false }); else m.once('idle', hingab); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { kodune = k; if (!onKaart()) vaade('keera'); leheKoht(1); kaardiks(k).catch(() => {}); vali(k); }, () => { siin = kodune = null; nool?.remove(); nool = null; if (onKaart()) { mine(0); eesti0(); } });
  const [t, x, y, h] = decodeURIComponent(location.hash.slice(1)).split('|'), algus = h !== undefined && isFinite(+h) ? +h : null;
  if (+x && +y) { kodune = { t: t || 'Place on the map', x: +x, y: +y }; kirjuta(kodune.t); } else meenuta(k => { kodune = k; kirjuta(k.t); });
  if (algus === null && !(+x && +y)) return vaade('moot');
  L = Math.max(-SKAALA.all, Math.min(SKAALA.yles, algus || 0)); const koht0 = +x && +y ? kodune : null; vaade('keera'); leheKoht(1); LATID.lae().catch(() => {}); try { await kaardiks(koht0); } finally { if (koht0) vali(koht0, { lend: false }); }
})();
