// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ringivaade lehel „Virmalised“: selle öö taevas valitud kellaajal. Tähed ja Kuu on omal kohal, pilved ennustuse järgi, linna valgus satelliidi järgi (yhis/selgus.js). Pööramine on failis yhis/ringi.js
/* Virmaliste kuma arvutatakse samast ruudustikust, millest lehe vastus: mööda vaatekiirt liidetakse kokku valgus 95–300 km kõrgusel, maakera kumerus on arvestatud. Kardinate kuju on näitlik, sest seda ei ennusta keegi. */
/* global Ringi, ribaAjal, ribaKp, tugevus, nahtavus, vaateKaal, V0, KRAAD, TUND, OOD, valitud, tund, siin, W0, pikk, pilvAjal, paike, kuu, KUUSERV, heledus, HEL: writable, piirsuurus, LEST, kell, rahulik, riba, $ */
const ringipilt = (() => {
  const RA = Math.PI / 180, N = 64, ALA = [1500, -700, 2100], piir = (a, b, x) => Math.min(b, Math.max(a, x)); // ALA: ruudustik kilomeetrites: ida-lääne pool, lõunast põhja
  let c, r, G, gl, P, T, vork = '', tahed = [], taheaeg = 0, naide = false, naideTund = 0, lyliti, aeg = 0, viimane = 0, katte = 0, valgus = 1;
  const PIKSEL = `precision highp float; in vec2 q; uniform vec3 R, U, F; uniform vec2 K; uniform float aeg, liht; uniform sampler2D A; out vec4 o;
float juhus(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.17); }
float n(vec2 p) { vec2 i = floor(p), u = fract(p); u *= u * (3. - 2. * u); return mix(mix(juhus(i), juhus(i + vec2(1., 0.)), u.x), mix(juhus(i + vec2(0., 1.)), juhus(i + 1.), u.x), u.y); }
void main() { vec2 e = q / K; float f = dot(e, e), z = (4. - f) / (4. + f); vec3 v = (R * e.x + U * e.y) * (1. + z) * .5 + F * z; o = vec4(0.); if (v.z < .004) return;
  float h2 = length(v.xy), tn = v.z / max(h2, 1e-4); vec2 a = v.xy / max(h2, 1e-4); float hh = 95., j = juhus(gl_FragCoord.xy); vec3 s = vec3(0.);
  for (int i = 0; i < 34; i++) { float dh = 1.5 + float(i) * .27, h = hh + dh * j; hh += dh; float d = 6371. * (-tn + sqrt(tn * tn + 2. * h / 6371.)); vec2 p = a * d; float D = texture(A, vec2((p.x + ${ALA[0]}.) / ${2 * ALA[0]}., (p.y - (${ALA[1]}.)) / ${ALA[2] - ALA[1]}.)).r; D *= D; if (D < .002) continue;
    float w = (n(vec2(p.x / 330. + aeg * .010, p.y / 520.)) - .5) * 230. + (n(vec2(p.x / 95. - aeg * .022, p.y / 260. + 7.)) - .5) * 74. + (n(vec2(p.x / 30. + aeg * .05, 3.)) - .5) * 17., y = p.y + p.x * .16 + w, k = 0.;
    for (int m = 0; m < 2; m++) { float l = m == 0 ? 170. : 290., g = y / l + float(m) * .37, id = floor(g), b = (abs(fract(g) - .5)) * l, laius = 5. + 6. * juhus(vec2(id, 4.)) + d * .008, eluj = smoothstep(.25, .75, n(vec2(id * 9.1 + p.x / 420. + aeg * .013, id + aeg * .02))); k += exp(-b * b / laius / laius) * eluj * (m == 0 ? 1. : .7); }
    float kiired = .45 + 1.1 * n(vec2(p.x / 9. + aeg * .35, y / 300.)) * n(vec2(p.x / 31. - aeg * .16, 2.)) * 2., all = smoothstep(94., 101., h), roh = all * exp(-(h - 101.) / (26. + 30. * D)), pun = smoothstep(130., 215., h) * exp(-max(0., h - 215.) / 60.) * .13, lilla = all * exp(-(h - 97.) * (h - 97.) / 26.) * smoothstep(.45, .9, D) * .8;
    float x = D * dh / 6. * (.10 + 2.3 * k * kiired); s += x * (roh * vec3(.20, 1., .52) + pun * vec3(.95, .22, .42) + lilla * vec3(.78, .32, .86)); }
  float el = degrees(asin(clamp(v.z, 0., 1.))); s *= min(3.2, 1. / (v.z + .16)) * smoothstep(1.5, 15., el) * liht; s *= .26; float m = max(s.r, max(s.g, s.b)) + 1e-5, g = 1. - exp(-m); vec3 k = mix(s / m, vec3(.82, 1., .90), .45 * smoothstep(.55, 1., g)) * g * .86; o = vec4(k, max(k.r, max(k.g, k.b))); }`;
  function alusta() { G = document.createElement('canvas'); gl = G.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return; P = Ringi.programm(gl, 'in vec2 a; out vec2 q; void main() { q = a; gl_Position = vec4(a, 0., 1.); }', PIKSEL); gl.bindVertexArray(gl.createVertexArray()); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); T = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, T); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); vork = ''; }
  const hetk = () => { const o = OOD[valitud]; return o.a + tund * TUND; };
  /** Virmaliste tugevus (0–100) sel hetkel, kahe täistunni vahel sujuvalt. Näites on Kp 7, nagu tugeva tormi ajal. */
  function tase(t) { if (naide) return ribaKp(7, Date.UTC(2026, 0, 1, 21)); const a = Math.floor(t / TUND) * TUND, A = ribaAjal(a), B = ribaAjal(a + TUND) || A, f = (t - a) / TUND; return A && f > .02 ? A.map((v, i) => v + (B[i] - v) * f) : A; }
  /** Ruudustik vaataja ümber: iga punkti kaugus ja suund jäävad õigeks. */
  function kohalik(V) {
    const [lo, la] = pikk(siin), d = new Uint8Array(N * N * 4), sf = Math.sin(la * KRAAD), cf = Math.cos(la * KRAAD);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + .5) / N * 2 - 1) * ALA[0], y = ALA[1] + (j + .5) / N * (ALA[2] - ALA[1]), g = Math.hypot(x, y) / 6371, sd = Math.sin(g), cd = Math.cos(g), u = Math.hypot(x, y) || 1, f = Math.asin(cd * sf + sd * cf * y / u), l = lo + Math.atan2(x / u * sd, cf * cd - sf * sd * y / u) / KRAAD, a = piir(0, V0.w - 1.001, l - V0.lo), b = piir(0, V0.h - 1.001, f / KRAAD - V0.la), p = Math.floor(a), q = Math.floor(b), s = (m, n) => V[(q + n) * V0.w + p + m], w = (s(0, 0) * (1 - a + p) + s(1, 0) * (a - p)) * (1 - b + q) + (s(0, 1) * (1 - a + p) + s(1, 1) * (a - p)) * (b - q); d[4 * (j * N + i)] = Math.sqrt(piir(0, 1, w / 100)) * 255; d[4 * (j * N + i) + 3] = 255; }
    return d;
  }
  function virmalised(t, liht) {
    const V = tase(t), k = `${naide}|${siin.x}|${siin.y}|${Math.round(t / 3e5)}|${!!V}`; if (!V) return; if (k !== vork) { vork = k; gl.bindTexture(gl.TEXTURE_2D, T); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, kohalik(V)); }
    const w = Math.round(r.W * .6), h = Math.round(r.H * .6); if (G.width !== w || G.height !== h) { G.width = w; G.height = h; } gl.viewport(0, 0, w, h); gl.useProgram(P.p); P('R', ...r.B.R); P('U', ...r.B.U); P('F', ...r.B.F); P('K', 2 * r.s / r.W, 2 * r.s / r.H); P('aeg', aeg); P('liht', liht); gl.uniform1i(gl.getUniformLocation(P.p, 'A'), 0); gl.bindTexture(gl.TEXTURE_2D, T); gl.drawArrays(gl.TRIANGLES, 0, 3);
    c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingQuality = 'high'; c.drawImage(G, 0, 0, r.W, r.H); c.restore();
  }
  function taasta() { if (gl?.isContextLost()) gl = undefined; if (gl === undefined) try { vork = ''; alusta(); } catch (e) { console.warn(e.message); gl = null; } }      // telefon võib videokaardi mälu ära võtta, kui leht on taustal
  function joonista(_, raam) {
    if (gl?.isContextLost()) taasta();
    r = raam; const t = hetk(), [lo, la] = pikk(siin), S = paike(t, la, lo), pk = naide ? Math.min(-14, S.korgus) : S.korgus, { oo } = Ringi.taevas(c, r, pk), pime = piir(0, 1, (-pk - 5) / 7), linn = piir(0, 1, Math.log10(1 + valgus) / 1.4) * pime, nyyd = performance.now(); if (viimane && !rahulik.matches) aeg += Math.min(.1, (nyyd - viimane) / 1000); viimane = nyyd;
    const p = naide ? 0 : (pilvAjal(W0, 0, t) ?? 0) / 100; katte += (p - katte) * (rahulik.matches ? 1 : .12); if (Math.abs(p - katte) < .003) katte = p; Ringi.kuma(c, r, linn);
    if (Math.abs(t - taheaeg) > 3e5) { taheaeg = t; Ringi.tahed(la, lo, t, 52).then(q => { tahed = q; Ringi.uuenda(); }, () => {}); } const nork = piirsuurus(valgus) * 10, tuhm = 1 - .78 * katte ** 2;
    if (oo > .3) Ringi.taheks(c, r, tahed, (k, m) => pime * tuhm * piir(0, 1, (nork - m - 2 / Math.max(.05, Math.sin(k * RA))) / 8));
    const V = tase(t), n = V ? nahtavus(V, vaateKaal(lo, la)) : 0, L = pk > -9 ? 0 : tugevus(n); if (gl && L) virmalised(t, pime * (1 - .5 * linn));
    const M = kuu(t, la, lo); if (!naide && M.korgus > KUUSERV) { const q = r.P(M.suund, M.korgus), R = r.m ? 13 : 20; if (q) { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], R * 3.6); g.addColorStop(0, 'rgba(223,230,255,.34)'); g.addColorStop(1, 'rgba(223,230,255,0)'); c.fillStyle = g; c.fillRect(q[0] - R * 3.6, q[1] - R * 3.6, R * 7.2, R * 7.2); Ringi.kuu(c, r, q, [M.suund, M.korgus], [S.suund, S.korgus], M.osa, R, '#2a3263'); } }
    Ringi.pilved(c, r, katte, Ringi.segu(Ringi.segu('#2b3157', '#8d7c86', .7 * linn), '#c9d3e4', 1 - oo), rahulik.matches ? 0 : aeg * .11); Ringi.mets(c, r, Ringi.segu('#050818', '#22324f', 1 - oo)); c.textAlign = 'center'; c.lineJoin = 'round'; Ringi.kaared(c, r, -2.5);
    if (M.korgus > 2 && !naide) { const q = r.P(M.suund, M.korgus); if (q) Ringi.kiri(c, 'Month', q[0], q[1] - (r.m ? 20 : 28), '700 14px'); } const pn = tahed.find(q => q[2] < 25 && Math.abs(q[1] - la) < 1.2 && Math.abs((q[0] + 180) % 360 - 180) < 3); if (pn && oo > .6 && katte < .8) { const q = r.P(pn[0], pn[1]); if (q) Ringi.kiri(c, 'Pole Star', q[0], q[1] + 20, '600 13px', '#e6ecff'); }
    if (L && L < 3) { const q = r.P(0, L === 2 ? 20 : 12); if (q) Ringi.kiri(c, L === 2 ? 'Northern lights' : 'Faint glow', q[0], q[1], '800 16px', '#c8ffe2'); }
    Ringi.viide(c, r, 0, 14, L ? 'Northern lights' : 'North', r.H < 480 ? 90 : 150); return rahulik.matches || !(L || katte > .02) ? 0 : 33;
  }
  const silt = () => { if (naide && tund !== naideTund) sea(false); return naide ? 'Example: strong northern lights look like this.' : $('alapealkiri').textContent; };   // liugurit nihutades tuleb tagasi selle öö ennustus
  function sea(v) { naide = v; naideTund = tund; lyliti.setAttribute('aria-checked', v); if (Ringi.lahti) Ringi.uuenda(); }
  return { ava(sulgus) {
    taasta();
    if (!lyliti) { lyliti = Object.assign(document.createElement('button'), { type: 'button', className: 'tervik olunupp', id: 'olunupp', innerHTML: 'Show strong northern lights<s></s>' }); lyliti.setAttribute('role', 'switch'); lyliti.onclick = () => sea(!naide); document.body.append(lyliti); } lyliti.hidden = false; sea(false); taheaeg = 0; viimane = 0; const o = siin;
    if (typeof HEL !== 'undefined' && HEL) valgus = heledus(siin.x, siin.y); else fetch('../oo/heledus.bin').then(q => q.ok ? q.arrayBuffer() : Promise.reject(Error(q.status))).then(b => { HEL = new Uint8Array(b); if (o === siin) valgus = heledus(siin.x, siin.y); if (Ringi.lahti) Ringi.uuenda(); }).catch(e => console.warn(e.message));
    Ringi.pilt({ nimi: 'The night sky above your place', az: 0, tous: Ringi.kalle(), koht: pikk(siin), ajad: $('ajad'), joonista: (l, q) => { c = l; return joonista(l, q); }, silt, vajutus: () => { const p = r?.P(0, 14); if (!p || p[0] < 0 || p[0] > r.W) Ringi.poora(0, Ringi.kalle()); }, sulgus: () => { lyliti.hidden = true; sulgus?.(); } });
  } };
})();
