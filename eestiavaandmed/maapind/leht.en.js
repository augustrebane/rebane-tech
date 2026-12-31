// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Foto ja maapind ilma metsata kõrvuti. Maapinna kaart on eesti ristkoordinaatides, brauser pöörab selle ise õigesse kohta.
const KOHAD = [
  ['Ilumetsa crater', 27.4030, 57.9600, 16.2, 'Põrguhaud, “Hell’s Grave”. A hole made by a meteorite, about 80 metres wide. The photo shows only forest.'],
  ['Kaali crater', 22.6694, 58.3728, 16, 'Estonia’s best-known meteorite crater, about 110 metres wide. Its rim is much easier to see on the ground map than in the photo.'],
  ['Varbola hillfort', 24.5089, 59.0394, 15.6, 'One of the largest ancient hillforts in Estonia. The ring wall shows clearly among the trees.'],
  ['Vastseliina castle', 27.3608, 57.7304, 16, 'Ruins of a medieval bishop’s castle above a river valley.'],
  ['Kütiorg valley', 27.1550, 57.7830, 14, 'A steep ancient valley at the edge of the Haanja hills.'],
  ['Voorepalu hills', 26.8700, 58.1450, 14.2, 'Hills and ridges left behind when the ice sheet melted.'],
  ['Lake Peipus sand ridges', 27.1560, 58.9775, 15, 'On the northern shore, long sand ridges lie under the forest, one after another like waves.'],
  ['Suur Munamägi', 27.0593, 57.7143, 14.6, 'Estonia’s highest hill and its neighbours.'],
  ['Aidu quarry', 27.1000, 59.3300, 13.6, 'Banks and canals left by oil shale mining.'],
];
let m, r, siin, nool, oma = false, osa = .5, kirjuta = () => {};
const hash = () => { if (oma) ajalukku('#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y)].join('|'))); };

/* Maapinna paanid: ameti 256 px paanidest joonistatakse kaardi jaoks pööratud 512 px paan */
const X0 = 40500, Y0 = 5993000, KULG = devicePixelRatio > 1.2 ? 768 : 512, varamu = new Map();
const ametiPaan = (z, i, j) => {
  const k = `${z}/${i}/${j}`; let p = varamu.get(k); if (p) return p;
  p = fetch(`https://tiles.maaamet.ee/tm/tms/1.0.0/vreljeef@LEST/${k}.jpg`, { signal: AbortSignal.timeout(20000) }).then(v => { if (!v.ok) throw Error(v.status); return v.blob(); }).then(createImageBitmap);
  varamu.set(k, p); p.catch(() => varamu.delete(k)); if (varamu.size > 240) varamu.delete(varamu.keys().next().value); return p;
};
const laius = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) * 180 / Math.PI, pikkus = (x, z) => x / 2 ** z * 360 - 180;
async function maaPaan({ url }, { signal }) {
  const [z, x, y] = url.split('://')[1].split('/').map(Number), [nw, ne, sw, se] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => LEST.xy(pikkus(x + a, z), laius(y + b, z)));
  // Paani külje suund ja pikkus ristkoordinaatides, ühe piksli kohta
  const ex = [0, 1].map(i => (ne[i] - nw[i] + se[i] - sw[i]) / 2 / KULG), ey = [0, 1].map(i => (sw[i] - nw[i] + se[i] - ne[i]) / 2 / KULG), o = [0, 1].map(i => (nw[i] + ne[i] + sw[i] + se[i]) / 4 - (ex[i] + ey[i]) * KULG / 2);
  const D = ex[0] * ey[1] - ey[0] * ex[1], A = ey[1] / D, B = -ey[0] / D, C = -ex[1] / D, E = ex[0] / D; // pöördteisendus: koordinaat → piksel
  const tase = Math.max(0, Math.min(13, Math.ceil(Math.log2(4000 / Math.hypot(...ex)) - .35))), s = 4000 / 2 ** tase, L = s * 256, xs = [nw, ne, sw, se].map(p => p[0]), ys = [nw, ne, sw, se].map(p => p[1]);
  const T = []; for (let i = Math.floor((Math.min(...xs) - X0) / L); i <= (Math.max(...xs) - X0) / L; i++) for (let j = Math.floor((Math.min(...ys) - Y0) / L); j <= (Math.max(...ys) - Y0) / L; j++) if (i >= 0 && j >= 0) T.push([i, j]);
  const P = await Promise.all(T.map(([i, j]) => ametiPaan(tase, i, j).catch(() => null))); signal?.throwIfAborted(); if (T.length && P.every(p => !p)) throw Error('maapind');
  const c = document.createElement('canvas'); c.width = c.height = KULG; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  T.forEach(([i, j], n) => { if (!P[n]) return; const u = X0 + i * L - o[0], v = Y0 + (j + 1) * L - o[1]; g.setTransform(A * s, C * s, -B * s, -E * s, A * u + B * v, C * u + E * v); g.drawImage(P[n], 0, 0, 256.7, 256.7); }); // natuke üle serva, et vahele joont ei jääks
  return { data: await createImageBitmap(c) };
}

/* Vahejoon: vasakul foto, paremal maapind */
const vaba = () => lai.matches ? [leht.getBoundingClientRect().right + 12, innerWidth] : [0, innerWidth];
function vahe(uus = osa) {
  const [a, b] = vaba(), v = 34 / (b - a); osa = Math.max(v, Math.min(1 - v, uus)); const x = a + (b - a) * osa; document.documentElement.style.setProperty('--x', x.toFixed(1) + 'px');
  $('kardin').setAttribute('aria-valuenow', Math.round(osa * 100));
}
function lohista() {
  const k = $('kardin'); let nihe = null, kaib;
  k.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(kaib); nihe = e.clientX - k.getBoundingClientRect().left - k.offsetWidth / 2; k.setPointerCapture(e.pointerId); k.classList.add('lohistab'); });
  k.addEventListener('pointermove', e => { if (nihe === null) return; const [a, b] = vaba(); vahe((e.clientX - nihe - a) / (b - a)); });
  const lahti = () => { nihe = null; k.classList.remove('lohistab'); }; k.addEventListener('pointerup', lahti); k.addEventListener('pointercancel', lahti);
  k.addEventListener('keydown', e => { const s = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, Home: -1, End: 1 }[e.key]; if (s) { e.preventDefault(); cancelAnimationFrame(kaib); vahe(osa + s); } });
  addEventListener('resize', () => vahe()); new ResizeObserver(() => vahe()).observe(leht);
  // Avamisel tõmbub mets eest ära, et oleks kohe aru saada, mida joon teeb
  return () => { if (rahulik.matches || nihe !== null) return vahe(.37); const t0 = performance.now(), samm = t => { const f = Math.min(1, (t - t0) / 1300), e = 1 - (1 - f) ** 3; vahe(.97 - .6 * e); if (f < 1) kaib = requestAnimationFrame(samm); }; samm(t0); };
}

/** Lõige läänest itta: kui kõrge on maapind selles kohas ja selle ümber. Väikese kraatri juures on lõige lühem, muidu jääks auk nägemata. */
let loigeNr = 0, loigeKoht, ootaja; function loige(k) {
  const v = Math.round(k.x) + ',' + Math.round(k.y); if (v === loigeKoht) return; loigeKoht = v; const nr = ++loigeNr, e = $('loige'), n = 200, kylg = k.suum ? Math.round(Math.max(400, Math.min(2400, 400 * 2 ** (16.2 - k.suum))) / 200) * 200 : 1000; ootaja?.disconnect();
  const kast = p => `<h2>A slice through this place</h2><div class="rohk">${p}</div>`; e.innerHTML = kast('<p>Loading heights …</p>');
  ootaja = kuiPaistab(e, async () => {
    let V; try { V = await korgusvork(...LEST.ll(k.x, k.y), kylg, n); } catch { if (nr === loigeNr) { e.innerHTML = ''; loigeKoht = null; } return; } if (nr !== loigeNr) return;
    const H = Array.from({ length: n }, (_, i) => (V.H[(n / 2 - 1) * n + i] + V.H[n / 2 * n + i]) / 2), siin = (H[n / 2 - 1] + H[n / 2]) / 2, a = Math.min(...H), b = Math.max(...H), kum = b - a < 2 ? 1 : 0, vahe = Math.max(b - a, 6), alus = (a + b - vahe) / 2 - vahe * .14, W = 380, K = 104, Y = h => K - (h - alus) / (vahe * 1.34) * K, tee = H.map((h, i) => (i / (n - 1) * W).toFixed(1) + ' ' + Y(h).toFixed(1)).join('L');
    const tipp = (l, i, h, t) => { const f = (i / (n - 1) * 100).toFixed(1); return `<s class="tipp ${l}" style="left:${f}%;top:${(Y(h) / K * 100).toFixed(1)}%"></s><em class="${l}" style="left:${f}%;translate:-${f}% 0;--y:${(Y(h) / K * 104).toFixed(0)}px">${t} <b>${nf(Math.max(0, h), kum)}\u00a0m</b></em>`; };
    e.innerHTML = kast(`<p>${siin < .3 ? 'This is water, or land at sea level.' : `The ground here is about <b>${nf(siin)}\u00a0m</b> above sea level.`} ${b - a < 2 ? 'The area around it is almost flat.' : `The highest point of the slice is ${nf(b - a)}\u00a0m higher than the lowest.`}</p><div class="joonis" role="img" aria-label="Ground height line from west to east"><svg viewBox="0 0 ${W} ${K}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="korgusvarv" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${Y(a).toFixed(1)}" y2="${Y(b).toFixed(1)}"><stop class="mad"/><stop class="kes" offset=".5"/><stop class="kor" offset="1"/></linearGradient></defs><path class="maa" d="M0 ${K}L${tee}L${W} ${K}Z"/><path class="serv" d="M${tee}"/></svg><s class="kodu" style="top:${(Y(siin) / K * 100).toFixed(1)}%"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON.kodu}</svg></s>${b - a < .5 ? '' : tipp('kor', H.indexOf(b), b, 'highest') + tipp('mad', H.indexOf(a), a, 'lowest')}<u hidden></u><output hidden></output></div><p class="teljed"><span>${kylg / 2} m to the west</span><span>${kylg / 2} m to the east</span></p><p class="mut">Height differences are exaggerated in the drawing.</p>`);
    joonisel(e.querySelector('.joonis'), n, i => `${nf(Math.max(0, H[i]), b - a < 12 ? 1 : 0)} m`);
  });
}
/* Maapinna värvid käivad selle järgi, mida parasjagu näha on: nii eristub kõrgem ja madalam koht ka tasasel maal.
   Ameti pilt annab varjud. Tema enda värvid jagab leht välja: HALL on pildi keskmine toon igal kõrgusel (meeter, toon). Kui kõrgusi ei saa, jäävad ameti värvid. */
const HALL = [[0, .56], [4, .45], [8, .39], [15, .385], [25, .41], [35, .444], [45, .472], [55, .512], [65, .569], [75, .622], [85, .682], [100, .745], [115, .745], [140, .69], [160, .645], [185, .59], [215, .515], [320, .5]];
const hall = h => { let i = 1; while (i < HALL.length - 1 && HALL[i][0] < h) i++; const [a, p] = HALL[i - 1], [b, q] = HALL[i]; return p + (q - p) * Math.max(0, Math.min(1, (h - a) / (b - a))); };
let ala = null, vork, uusVork = false, varviNr = 0, varviKaib, varviOk = true;
const korguskiht = { id: 'korgus', type: 'custom', renderingMode: '2d',
  onAdd(_, gl) {
    if (!gl.texelFetch && !(window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext)) { varviOk = false; return; }
    const varjutaja = (liik, s) => { const v = gl.createShader(liik); gl.shaderSource(v, '#version 300 es\nprecision highp float;' + s); gl.compileShader(v); return v; }, p = this.p = gl.createProgram();
    gl.attachShader(p, varjutaja(gl.VERTEX_SHADER, 'uniform mat4 M;out vec2 k;void main(){k=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=M*vec4(k,0.,1.);}'));
    gl.attachShader(p, varjutaja(gl.FRAGMENT_SHADER, `uniform highp sampler2D H;uniform vec2 A;in vec2 k;out vec4 v;
      void main(){ivec2 n=textureSize(H,0)-1;vec2 q=k*vec2(n+1)-.5,f=fract(q);ivec2 i=ivec2(floor(q));
      #define T(a,b) texelFetch(H,clamp(i+ivec2(a,b),ivec2(0),n),0).rg
      vec2 h=mix(mix(T(0,0),T(1,0),f.x),mix(T(0,1),T(1,1),f.x),f.y);float t=clamp((h.x-A.x)/(A.y-A.x),0.,1.)*2.;
      vec3 c=t<1.?mix(vec3(.16,.56,.62),vec3(.94,.90,.75),t):mix(vec3(.94,.90,.75),vec3(.90,.43,.16),t-1.);
      vec2 s=min(k,1.-k);v=vec4(mix(vec3(.5),c*.5/h.y,clamp(min(s.x,s.y)*16.,0.,1.)),1.);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { varviOk = false; this.p = null; return; }
    this.u = Object.fromEntries(['M', 'A', 'H'].map(n => [n, gl.getUniformLocation(p, n)])); this.vao = gl.createVertexArray(); this.tex = gl.createTexture();
  },
  render(gl, a) {
    if (!this.p || !vork || !ala) return; const M = a.defaultProjectionData?.mainMatrix || a, { X, Y, w, n } = vork, K = new Float32Array(16);
    for (let i = 0; i < 4; i++) { K[i] = M[i] * w; K[4 + i] = M[4 + i] * w; K[8 + i] = M[8 + i]; K[12 + i] = M[12 + i] + M[i] * X + M[4 + i] * Y; } // nihe topelttäpsusega, muidu kaart väriseks
    gl.useProgram(this.p); gl.bindVertexArray(this.vao); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    if (uusVork) { uusVork = false; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, n, n, 0, gl.RG, gl.FLOAT, vork.andmed); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    gl.uniformMatrix4fv(this.u.M, false, K); gl.uniform2f(this.u.A, ...ala); gl.uniform1i(this.u.H, 0);
    gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFuncSeparate(gl.DST_COLOR, gl.SRC_COLOR, gl.ZERO, gl.ONE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); // tulemus = 2 × värv × vari
  } };
async function varvi() {
  if (!varviOk) return; const nr = ++varviNr, c = m.getContainer(), w = c.clientWidth, h = c.clientHeight, kesk = m.unproject([w / 2, h / 2]), mpp = 40075016.686 * Math.cos(kesk.lat * Math.PI / 180) / 512 / 2 ** m.getZoom(), kylg = Math.max(w, h) * 1.5, n = lai.matches ? 384 : 256;
  let V; try { V = await korgusvork(kesk.lng, kesk.lat, kylg * mpp, n); } catch { return; } if (nr !== varviNr) return;
  // Vahemik võetakse sellest kaardi osast, mida leht ja otsing ei kata; üksikud väga kõrged ja madalad punktid jäävad välja
  const R = leht.getBoundingClientRect(), [x0, x1, y0, y1] = (lai.matches ? [R.right, w, 0, h] : [0, w, 70, Math.max(R.top, 200)]).map((p, i) => Math.round((p - (i < 2 ? w : h) / 2 + kylg / 2) / kylg * n)), S = [];
  for (let j = y0; j < y1; j += 2) for (let i = x0; i < x1; i += 2) S.push(V.H[j * n + i]); if (!S.length) return; S.sort((p, q) => p - q);
  let a = S[Math.floor(S.length * .01)], b = S[Math.floor(S.length * .99)]; if (b - a < 3) { const k = (a + b) / 2; a = k - 1.5; b = k + 1.5; if (a < 0 && k >= 0) { b -= a; a = 0; } }
  if (ala && Math.abs(a - ala[0]) + Math.abs(b - ala[1]) < (ala[1] - ala[0]) * .18) [a, b] = ala; // väike nihe ei muuda värve
  V.andmed = new Float32Array(n * n * 2); for (let i = 0; i < n * n; i++) { V.andmed[2 * i] = V.H[i]; V.andmed[2 * i + 1] = hall(V.H[i]); }
  const esimene = !ala, enne = ala && ala[0] < b && ala[1] > a ? ala : [a, b], t0 = performance.now(); vork = V; uusVork = true; cancelAnimationFrame(varviKaib);
  const samm = t => { const f = rahulik.matches ? 1 : Math.max(0, Math.min(1, (t - t0) / 450)); ala = [0, 1].map(i => enne[i] + ([a, b][i] - enne[i]) * f); r.triggerRepaint(); if (f < 1 && (enne[0] !== a || enne[1] !== b)) varviKaib = requestAnimationFrame(samm); }; samm(t0); if (enne[0] === a && enne[1] === b) ala = [a, b];
  if (esimene) { r.setPaintProperty('taust', 'background-color', '#7d7d7d'); for (const id of ['jame', 'maa']) { r.setPaintProperty(id, 'raster-saturation', -1); r.setPaintProperty(id, 'raster-contrast', 0); } margid(true); }
  $('korgused').hidden = false; $('korgused').innerHTML = `<em></em><s>${nf(a)}\u00a0m</s><s>${nf(b)}\u00a0m</s>`; $('korgused').setAttribute('aria-label', `Lower ${nf(a)} m, higher ${nf(b)} m`);
}
let veeAll; const margid = kohalik => legend(m, [...(kohalik ? [['punkt', '#2b8f9e', 'Lower ground here'], ['punkt', '#f0e8bd', 'In between'], ['punkt', '#e06e29', 'Higher ground here']] : [['punkt', '#7fae5c', 'Lower ground'], ['punkt', '#ece88a', 'Higher ground'], ['punkt', '#c98a52', 'Highest ground']]), ['punkt', '#a9d6f5', 'Water']]);
function koht2(k, { suum = 15.6, lend = true } = {}) {
  siin = k; if (oma) $('info').innerHTML = ''; $('pealkiri').textContent = oma ? k.t : 'What hides under the trees?'; $('alapealkiri').textContent = oma ? k.lugu || 'Photo on the left, ground without the forest on the right.' : 'Drag the line: the photo is on one side, the ground without the forest on the other.';
  $('lugu').hidden = !k.lugu || oma; $('lugu').innerHTML = k.lugu ? `<b>${esc(k.t)}</b> ${esc(k.lugu)}` : ''; hash(); loige(k); $('lingid').innerHTML = siia(k, ['vanad', 'fotod', 'parand', 'vihmapiisk']);
  if (!m) return; nool?.remove(); nool = k.lugu ? null : mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); // näidiskohas jääks märk just selle ette, mida vaadata
  if (lend) lenda(m, k.x, k.y, k.suum || Math.max(suum, Math.min(17, m.getZoom())));
}
const naide = ([t, lon, lat, suum, lugu]) => { const [x, y] = LEST.xy(lon, lat); return { t, x, y, suum, lugu }; };

(async () => {
  const intro = lohista(); vahe(.5);
  $('naited').innerHTML = KOHAD.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join('');
  $('naited').onclick = e => { const k = KOHAD[e.target.dataset.i]; if (k) { kirjuta(k[0]); leheKoht(0); oma = true; koht2(naide(k)); document.querySelector('.sisu').scrollTop = 0; } };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { oma = true; leheKoht(0); koht2(k); }, () => { oma = false; koht2(naide(KOHAD[0])); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); oma = true; leheKoht(0); koht2(k); });
  const algus = decodeURIComponent(location.hash.slice(1)).split('|');
  if (+algus[1] && +algus[2]) { oma = true; siin = KOHAD.map(naide).find(k => k.t === algus[0]) || { t: algus[0] || 'Place on the map', x: +algus[1], y: +algus[2] }; kirjuta(siin.t); } else { siin = naide(KOHAD[0]); meenuta(k => { oma = true; siin = k; kirjuta(k.t); }); }
  koht2(siin); leheKoht(oma ? 0 : 1);
  m = await avaKaart({ asukoht: siit, keskel: LEST.ll(siin.x, siin.y), suum: siin.suum || 15.6 }); m.setMinZoom(8);
  const nimed = m.getStyle().layers.filter(l => l.type === 'symbol'), veed = m.getStyle().layers.filter(l => l.type === 'fill' && l['source-layer'] === 'water').map(l => ({ ...l, id: 'pind-' + l.id, paint: { 'fill-color': '#a9d6f5' } }));
  m.addSource('foto', { type: 'raster', scheme: 'tms', tileSize: 256, maxzoom: 18, bounds: [21, 57.4, 28.4, 59.9], tiles: ['https://tiles.maaamet.ee/tm/tms/1.0.0/foto@GMC/{z}/{x}/{y}.jpg'] });
  m.addLayer({ id: 'foto', type: 'raster', source: 'foto' }, nimed[0].id);
  margid(false);
  m.jumpTo({ center: LEST.ll(siin.x, siin.y), zoom: siin.suum || 15.6, padding: varu(20) }); koht2(siin, { lend: false });
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
  // Teine kaart on esimese peal ja käib temaga kaasas; näha on ainult joonest paremale jääv osa
  maplibregl.addProtocol('maapind', maaPaan); const st = m.getStyle(), d = document.createElement('div'); d.className = 'maa'; m.getCanvas().after(d); let katki = false;
  delete st.sources.foto; const allikas2 = maxzoom => ({ type: 'raster', tileSize: 512, minzoom: 7, maxzoom, bounds: [21, 57.4, 28.4, 59.9], tiles: ['maapind://{z}/{x}/{y}'] });
  Object.assign(st.sources, { jame: allikas2(12), maa: allikas2(16) }); // jäme pilt tuleb kohe, täpne selle peale
  st.layers = [{ id: 'taust', type: 'background', paint: { 'background-color': '#d8e0cf' } }, ...['jame', 'maa'].map(id => ({ id, type: 'raster', source: id, paint: { 'raster-contrast': .12, 'raster-fade-duration': 150 } })), ...veed, ...nimed]; veeAll = (veed[0] || nimed[0]).id;
  const seis = () => ({ center: m.getCenter(), zoom: m.getZoom(), padding: m.getPadding() });
  r = new maplibregl.Map({ container: d, style: st, interactive: false, attributionControl: false, maxBounds: null, minZoom: 5, maxZoom: 18, pixelRatio: Math.min(devicePixelRatio, 2), ...seis() }); r.jumpTo(seis());
  m.on('move', () => r.jumpTo(seis())); m.on('resize', () => { r.resize(); r.jumpTo(seis()); });
  r.on('dataloading', () => $('kardin').classList.add('laeb')); r.on('idle', () => $('kardin').classList.remove('laeb'));
  r.on('error', e => { if (e.error?.message === 'maapind' && !katki) { katki = true; teade('The map of the Land and Spatial Development Board is not responding. Please try again soon.'); } });
  let varviAeg, vahel = 0; r.once('load', () => { r.addLayer(korguskiht, veeAll); varvi(); m.on('moveend', () => { clearTimeout(varviAeg); varviAeg = setTimeout(varvi, 120); }); });
  m.on('move', () => { // lohistades arvutame uued kõrgused enne, kui kaardi serv jõuab nende lõppu
    if (!vork || vahel) return; const { X, Y, w } = vork, b = m.getBounds(); if (mercX(b.getWest()) > X && mercX(b.getEast()) < X + w && mercY(b.getNorth()) > Y && mercY(b.getSouth()) < Y + w) return; vahel = setTimeout(() => { vahel = 0; }, 350); varvi(); });
  r.once('idle', () => { document.body.classList.add('valmis'); intro(); });
})();
