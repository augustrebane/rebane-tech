// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Päike ja varjud: majad ja nende kõrgus Maa- ja Ruumiameti andmekogust (ETAK) ja ehitisregistrist, puud failis puud.js, päikese asend arvutatakse brauseris
const NAIDE = { t: 'Town Hall Square, Tartu', x: 659218, y: 6474296 }, YMBER = 600, VOND = 'Europe/Tallinn';
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUUL = KUUD, LYH = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const TASEMED = [[0, 'Ground'], [4, '2'], [7, '3'], [10, '4'], [13, '5'], [25, '9']]; // kõrgus meetrites ja korrus
Object.assign(IKOON, { paike: '<circle cx="12" cy="12" r="4.600"/><path d="M11 1.500h2V5h-2zm0 17.500h2v3.500h-2zM1.500 11H5v2H1.500zM19 11h3.500v2H19zM4 5.400 5.400 4l2.500 2.500-1.400 1.400zm12.100 12.100 1.400-1.400L20 18.600 18.600 20zM4 18.600l2.500-2.500 1.400 1.400L5.400 20zM16.100 6.500 18.600 4 20 5.400l-2.500 2.500z"/>' });
const R1 = Math.PI / 180, kaks = n => String(n).padStart(2, '0'), taheksKp = d => d.toLocaleDateString('sv-SE', { timeZone: VOND }), tana = () => taheksKp(new Date());
const kell = v => { const t = Math.round(v); return `${Math.floor(t / 60) % 24}:${kaks(t % 60)}`; }, kestus = v => { const t = Math.floor(v / 60), k = v % 60; return [t && `${t}\u00a0${t === 1 ? 'hour' : 'hours'}`, (k || !t) && `${k}\u00a0${k === 1 ? 'minute' : 'minutes'}`].filter(Boolean).join(' '); };
const paevNim = d => { const [, k, p] = d.split('-').map(Number); return `${p} ${KUUL[k - 1]}`; };
/** Eesti kella nihe UTC-st minutites sel päeval (suvel 180, talvel 120). */
const nihked = new Map(), nihe = d => { if (nihked.has(d)) return nihked.get(d); const u = new Date(d + 'T12:00:00Z'); const v = +new Intl.DateTimeFormat('en-GB', { timeZone: VOND, hour: 'numeric', hourCycle: 'h23' }).format(u) * 60 - 720; nihked.set(d, v); return v; };
const hetk = (d, v) => Date.parse(d + 'T00:00:00Z') + (v - nihe(d)) * 6e4;
/** Päike taevas nii, nagu teda näeb: valguse murdumine tõstab ta silmapiiri lähedal kuni poole kraadi võrra kõrgemale. */
const taevas = (d, v, la, lo) => { const p = paike(hetk(d, v), la, lo), h = p.korgus; return { suund: p.suund, uleval: h > -.833, korgus: h > -1.5 ? h + .0167 / Math.tan((h + 10.3 / (h + 5.11)) * R1) : h }; };

let m, riba, siin, tapp, hoitud = false, oma = false, paevK = tana(), minut = 720, tase = 0, naha = 720, kaib = 0, maja = null, puudega = true, puudeviga = false, kirjuta = () => {}, jrk = 0, katki = false;
/* Kõik arvutused käivad meetrites ühe keskpunkti ümber: x itta, y põhja */
let K0; const mxo = lo => (lo + 180) / 360, myo = la => (1 - Math.asinh(Math.tan(la * R1)) / Math.PI) / 2;
const keskpunkt = (lon, lat) => { K0 = { lon, lat, X: mxo(lon), Y: myo(lat), C: 40075016.686 * Math.cos(lat * R1) }; };
const meetrid = (lon, lat) => [(mxo(lon) - K0.X) * K0.C, (K0.Y - myo(lat)) * K0.C], kraadid = (x, y) => [mercLo(K0.X + x / K0.C), mercLa(K0.Y - y / K0.C)];

/* Majad: küsitakse vaate kaupa, iga maja hoitakse üks kord */
const majad = new Map(); let laetud = [], pooleli = 0;
const korgusOn = p => p.korgus_m > 0 ? p.korgus_m : p.max_korruste_arv > 0 ? p.max_korruste_arv * 3 : 5;
async function laeMajad(b) {
  const sees = laetud.some(a => a[0] <= b[0] && a[1] <= b[1] && a[2] >= b[2] && a[3] >= b[3]); if (sees) return; const k0 = K0; laetud.push(b); pooleli++; $('ajad').classList.add('laeb');
  try {
    const F = await wfs('etak_tuletis:etak_ehr_hooned', b, { propertyName: 'shape,korgus_m,max_korruste_arv' }, 25000); if (k0 !== K0) return;
    for (const f of F) { if (majad.has(f.id) || !f.geometry) continue; const osad = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates; majad.set(f.id, { id: f.id, h: korgusOn(f.properties), teada: f.properties.korgus_m > 0, lest: osad.map(o => o.map(r => r.slice(0, -1).map(c => LEST.xy(c[0], c[1])))), osad: osad.map(o => o.map((r, i) => { const q = r.slice(0, -1).map(c => meetrid(c[0], c[1])); return (pind(q) > 0) === !i ? q : q.reverse(); }).filter(r => r.length > 2)).filter(o => o.length) }); }
    katki = false; vormid();
  } catch (e) { laetud = laetud.filter(a => a !== b); throw e; } finally { if (!--pooleli) $('ajad').classList.remove('laeb'); }
}
const pind = r => { let s = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) s += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return s / 2; };
const ringis = (r, x, y) => { let s = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > y !== r[j][1] > y && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) s = !s; return s; };
const majas = (x, y) => { for (const a of majad.values()) for (const o of a.osad) if (ringis(o[0], x, y) && !o.slice(1).some(r => ringis(r, x, y))) return a; return null; };
/** Lähim sein: [kaugus, seinapunkt x, y, suund väljapoole x, y]. */
function sein(x, y, L = majad.values()) {
  let B = [1e9]; for (const a of L) for (const o of a.osad) for (const r of o) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [ax, ay] = r[j], ex = r[i][0] - ax, ey = r[i][1] - ay, l = ex * ex + ey * ey || 1, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / l)), px = ax + ex * t, py = ay + ey * t, d = Math.hypot(x - px, y - py); if (d < B[0]) { const q = Math.sqrt(l); B = [d, px, py, ey / q, -ex / q]; } } return B;
}
/** Maja sees olev aadress viiakse maja lõunaküljele, 4 m seinast; tihedas linnas nii kaugele, kui ruumi on. */
function lounasse(x, y) { let hea = null; for (let d = 0; d < 90; d += .5) { if (majas(x, y - d)) continue; const v = sein(x, y - d)[0]; if (!hea || v > hea[0]) hea = [v, y - d]; if (v >= 4 || hea && y - d < hea[1] - 6) break; } return hea ? [x, hea[1]] : [x, y]; }
/** Katusele vajutades läheb täpp lähima seina äärde õue. */
function valja(x, y) { for (let i = 0; i < 4 && majas(x, y); i++) { const [, px, py, nx, ny] = sein(x, y); x = px + nx * 1.5; y = py + ny * 1.5; } return [x, y]; }

/* Silmapiir täpi ümber: kui kõrgel (tangens) on igas suunas maja serv. Selle järgi on iga päeva ja kellaaja vastus kohe olemas */
const SUUNDI = 1440, piir = new Float32Array(SUUNDI), puupiir = new Float32Array(SUUNDI);
function silmapiir() { aastaL = null;
  piir.fill(0); puudePiir(puupiir, tapp.mx, tapp.my, tase); const [x, y] = [tapp.mx, tapp.my], s = SUUNDI / 360;
  for (const a of majad.values()) { const h = a.h - tase; if (h <= 0) continue; for (const o of a.osad) for (const r of o) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const ax = r[j][0] - x, ay = r[j][1] - y, bx = r[i][0] - x, by = r[i][1] - y; if (Math.abs(ax) > 1400 || Math.abs(ay) > 1400) continue; let p = Math.atan2(ax, ay) / R1 * s, q = Math.atan2(bx, by) / R1 * s, c = ax * by - ay * bx; if (Math.abs(q - p) > SUUNDI / 2) q += q < p ? SUUNDI : -SUUNDI; if (q < p) [p, q] = [q, p];
    for (let k = Math.ceil(p); k <= q; k++) { const w = k / s * R1, d = c / (Math.sin(w) * (by - ay) - Math.cos(w) * (bx - ax)); if (d > .05) { const t = h / d, n = (k % SUUNDI + SUUNDI) % SUUNDI; if (t > piir[n]) piir[n] = t; } }
  } }
}
const raagus = d => { const k = +d.slice(5, 7); return k < 5 || k > 10; }; // lehtpuud on umbes novembrist aprillini lehtedeta
/** Mis jääb päikese ette: '' (paistab), 'maja', 'puu' või 'oo', kui päike on loojas. */
const ees = (p, P = puudega) => { if (p.korgus <= 0) return 'oo'; const t = Math.tan(p.korgus * R1), n = Math.round(p.suund * SUUNDI / 360) % SUUNDI; return t <= piir[n] ? 'maja' : P && t <= puupiir[n] ? 'puu' : ''; };
/** Üks päev täpi juures: vahemikud, millal paistab, ja päikese tõus ning loojang. */
function paev(d, samm = 1, P = puudega) {
  const V = []; let a = null, tous = null, looj = null, kokku = 0;
  for (let v = 0; v <= 1440; v += samm) { const p = taevas(d, v, tapp.lat, tapp.lon), on = v < 1440 && !ees(p, P); if (p.uleval) { tous ??= v; looj = v; } if (on && a === null) a = v; if (!on && a !== null) { V.push([a, v]); a = null; } }
  const L = []; for (const q of V) { const e = L.at(-1); if (e && q[0] - e[1] < 4) e[1] = q[1]; else L.push(q); } // paariminutine vahe on korsten või majanurk
  const K = L.filter(q => q[1] - q[0] >= 5 || samm > 4); for (const q of K) kokku += q[1] - q[0]; return { V: K, tous, looj, kokku };
}
let P0; const viis = v => Math.round(v / 5) * 5;

/* Varjud joonistab videokaart: iga sein ja katus nihutatakse päikesest eemale, kõik ühte pilti ja alles siis kaardile, nii et kattuvad varjud on sama tumedad */
let gl, prog, puhver, tippe = 0, teek, fbo, pilt, W = 0, H = 0, puuB, puid = 0;
function kolmnurgad(o) { // kõrvade lõikamine; siseõued liidetakse enne välimise joonega üheks
  let P = o[0].slice(); for (const a of o.slice(1).sort((p, q) => Math.max(...q.map(c => c[0])) - Math.max(...p.map(c => c[0])))) { let i = 0; a.forEach((c, k) => { if (c[0] > a[i][0]) i = k; }); const [x, y] = a[i]; let hea = 1e18, j = -1; P.forEach((c, k) => { const d = (c[0] - x) ** 2 + (c[1] - y) ** 2; if (c[0] < x || d >= hea) return; for (let s = 0, e = P.length - 1; s < P.length; e = s++) if (s !== k && e !== k && loikab(c, a[i], P[s], P[e])) return; hea = d; j = k; }); if (j >= 0) P = [...P.slice(0, j + 1), ...a.slice(i), ...a.slice(0, i + 1), ...P.slice(j)]; }
  const T = [], n = P.map((_, i) => i); let g = 0; const k3 = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; n.length > 3 && g < n.length;) { const l = n.length, a = P[n[(i + l - 1) % l]], b = P[n[i % l]], c = P[n[(i + 1) % l]], s = k3(a, b, c); if (s >= 0 && (s < 1e-9 || !n.some(q => { const p = P[q]; return p !== a && p !== b && p !== c && k3(a, b, p) > 1e-9 && k3(b, c, p) > 1e-9 && k3(c, a, p) > 1e-9; }))) { if (s >= 1e-9) T.push(a, b, c); n.splice(i % l, 1); g = 0; i = i % l; } else { i = (i + 1) % l; g++; } }
  if (n.length === 3) T.push(...n.map(i => P[i])); return T;
}
const loikab = (a, b, c, d) => { const s = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0; };
let ootaVorme = false;
function vormid() {
  if (m?.getSource('majad')) m.getSource('majad').setData(FC([...majad.values()].map(a => ({ type: 'Feature', properties: { oma: a === maja ? 1 : 0 }, geometry: { type: 'MultiPolygon', coordinates: a.osad.map(o => o.map(r => [...r, r[0]].map(c => kraadid(...c)))) } }))));
  if (!gl) { ootaVorme = true; return; } const A = [];
  for (const a of majad.values()) { a.tipud ??= (() => { const V = [], h = a.h; for (const o of a.osad) { for (const c of kolmnurgad(o)) V.push(c[0], c[1], h, 1); for (const r of o) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const p = r[j], q = r[i]; V.push(p[0], p[1], h, 0, q[0], q[1], h, 0, q[0], q[1], h, 1, p[0], p[1], h, 0, q[0], q[1], h, 1, p[0], p[1], h, 1); } } return V; })(); A.push(a.tipud); }
  puudevorm(); let n = 0; for (const v of A) n += v.length; const F = new Float32Array(n); n = 0; for (const v of A) { F.set(v, n); n += v.length; } tippe = n / 4; puhver.uus = F; ootaVorme = false; m.triggerRepaint();
}
/** Puud kaardil: iga puudega ruut on ümar laik ja tema vari on ümarate otstega riba päikesest eemale. */
function puudevorm() { if (!gl) { ootaVorme = true; return; } const F = new Float32Array(puud.n * 4); for (let i = 0; i < puud.n; i++) F.set([puud.x[i], puud.y[i], puud.h[i], puud.r[i]], 4 * i); puuB.uus = F; puid = puud.n; m.triggerRepaint(); }
const teePilt = (t, f) => { const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, t], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(k); gl.shaderSource(x, '#version 300 es\n' + s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p); return Object.assign((n, ...v) => gl[`uniform${v.length}f`](gl.getUniformLocation(p, n), ...v), { p }); };
const paikeNyyd = () => { const [lon, lat] = K0 ? [K0.lon, K0.lat] : [25, 58.7]; return taevas(paevK, naha, lat, lon); }, sujuv = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const varjukiht = { id: 'varjud', type: 'custom', renderingMode: '2d',
  onAdd(_, g) {
    gl = g; prog = { v: teePilt('in vec4 a; uniform vec2 N, S, O; uniform float t; void main() { vec2 p = (a.xy + N * max(0., a.z - t) * a.w) * S + O; gl_Position = vec4(p, 0., 1.); }', 'precision mediump float; out vec4 o; void main() { o = vec4(1.); }'),
      p: teePilt(`in vec4 a, b; uniform vec2 N, S, O; uniform float t, r, L; out vec3 q;
void main() { float h = max(0., b.z - t), l = min(length(N) * h, L); vec2 e = length(N) > 0. ? normalize(N) : vec2(1., 0.), k = vec2(a.x * (l + 2. * r) - r, a.y * r); q = vec3(k, l); gl_Position = h > 0. ? vec4((b.xy + e * k.x + vec2(-e.y, e.x) * k.y) * S + O, 0., 1.) : vec4(2., 2., 2., 1.); }`, 'precision highp float; in vec3 q; uniform float r; out vec4 o; void main() { if (length(q.xy - vec2(clamp(q.x, 0., q.z), 0.)) > r) discard; o = vec4(1.); }'),
      k: teePilt('in vec4 a; void main() { gl_Position = vec4(a.xy, 0., 1.); }', `precision highp float; uniform sampler2D V; uniform vec2 M; uniform float w, q, r, R, e; out vec4 o;
void main() { vec2 u = gl_FragCoord.xy * M; vec4 v = texture(V, u); float s = v.r * .2, b = v.b * .12; vec2 d = vec2(1., 0.); for (int i = 0; i < 8; i++) { s += texture(V, u + d * M * r).r * .1; b += texture(V, u + d * M * R * (i % 2 == 0 ? 1. : .55)).b * .11; d = mat2(.7071, .7071, -.7071, .7071) * d; }
  s = max(s, b * e); s = max(s, w); vec3 p = mix(vec3(1., .80, .36), vec3(1., .55, .25), q); float a = mix(mix(.36, .42, q), .5, s); vec3 c = mix(p, vec3(.16, .22, .48), s); o = vec4(c * a, a); }`),
      // Puistu pealt: iga puu on kuppel, mille kõrgus tuleb andmetest; kõrgem jääb peale
      g: teePilt(`in vec4 a, b; uniform vec2 S, O; out vec2 q; out vec3 v; void main() { float r = abs(b.w); q = vec2(a.x * 2. - 1., a.y); v = vec3(clamp(b.z / 40., 0., 1.), step(0., b.w), r); gl_Position = b.z > 0. ? vec4((b.xy + q * r) * S + O, 0., 1.) : vec4(2., 2., 2., 1.); }`,
        'precision highp float; in vec2 q; in vec3 v; out vec4 o; void main() { float l = length(q); if (l > 1.) discard; o = vec4((.2 + .42 * v.x + mix(.17, .15 + .03 * v.z, v.y) * sqrt(1. - l * l)) * (1. - smoothstep(.72, 1., l))); }'),
      c: teePilt('in vec4 a; void main() { gl_Position = vec4(a.xy, 0., 1.); }', `precision highp float; uniform sampler2D V; uniform vec2 M, S, O, D; uniform vec3 L; uniform float w, g, t, f; out vec4 o;
float juhus(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float myra(vec2 p) { vec2 i = floor(p), u = fract(p); u *= u * (3. - 2. * u); return mix(mix(juhus(i), juhus(i + vec2(1., 0.)), u.x), mix(juhus(i + vec2(0., 1.)), juhus(i + 1.), u.x), u.y); }
void main() { vec2 u = gl_FragCoord.xy * M, p = mat2(.8, .6, -.6, .8) * ((u * 2. - 1. - O) / S); float h = texture(V, u).g; if (h < .02) discard; float n = myra(p * .55), k = myra(p * 1.25 + 40.), m = smoothstep(.1, .17, h + (n * .6 + k * .4 - .5) * .16 * f); if (m <= 0.) discard;
  vec2 e = vec2(texture(V, u + vec2(D.x, 0.)).g - texture(V, u - vec2(D.x, 0.)).g, texture(V, u + vec2(0., D.y)).g - texture(V, u - vec2(0., D.y)).g); vec3 N = normalize(vec3(-e * mix(2., 3.4, f) + f * .42 * vec2(n - .5, myra(p * .8 + 71.) - .5), .66));
  vec2 y = D * 2.7, x = vec2(y.x, -y.y); float v = clamp(.5 + (h - .25 * (texture(V, u + y).g + texture(V, u - y).g + texture(V, u + x).g + texture(V, u - x).g)) * 3.6, 0., 1.); // latv on ümbrusest kõrgem, puude vahe madalam
  float s = mix(max(0., dot(N, L)), .5, w), i = smoothstep(.12, 1.05, s) * .76 + v * .26; vec3 c = mix(vec3(.27, .45, .32), vec3(.70, .82, .47), i) * (.86 + .16 * v + .08 * (k * f + n - .8)); c = mix(c, c * vec3(1.12, .96, .82), g * (1. - w));
  c = mix(c, mix(vec3(.45, .48, .42), vec3(.80, .80, .64), i), t); m *= mix(1., .5 + .24 * k, t); o = vec4(c * m, m); }`),
      // Katuse serv: päikese poolt hele, vastasküljel tume
      e: teePilt('in vec4 a; void main() { gl_Position = vec4(a.xy, 0., 1.); }', `precision highp float; uniform sampler2D V; uniform vec2 M, D; uniform float w; out vec4 o;
void main() { vec2 u = gl_FragCoord.xy * M; float m = texture(V, u).a; if (m < .02 || texture(V, u + D).a + texture(V, u - D).a > 1.98) discard; float a = 0., b = 0., n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); for (int i = 0; i < 7; i++) { float d = (float(i) + n) / 7.; a += 1. - texture(V, u + D * d).a; b += 1. - texture(V, u - D * d).a; } a /= 7.; b /= 7.;
  float h = a * .95 * (1. - w), t = b * mix(.4, .2, w); o = (vec4(1., .97, .82, 1.) * h * (1. - t) + vec4(.36, .25, .30, 1.) * t) * m; }`) };
    puhver = { b: gl.createBuffer(), uus: null }; const kk = gl.createBuffer(); teek = [gl.createVertexArray(), gl.createVertexArray()];
    [[teek[0], puhver.b], [teek[1], kk]].forEach(([t, b]) => { gl.bindVertexArray(t); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); }); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]), gl.STATIC_DRAW); 
    puuB = { b: gl.createBuffer(), uus: null }; teek[2] = gl.createVertexArray(); gl.bindVertexArray(teek[2]); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, -1, 1, -1, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, puuB.b); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.bindVertexArray(null); fbo = gl.createFramebuffer(); pilt = gl.createTexture();
    if (ootaVorme) setTimeout(vormid);
  },
  prerender() {
    if (!K0) return; const k = devicePixelRatio < 1.5 ? 2 : 1, w = gl.drawingBufferWidth * k, h = gl.drawingBufferHeight * k; gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    if (w !== W || h !== H) { W = w; H = h; gl.bindTexture(gl.TEXTURE_2D, pilt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pilt, 0); }
    if (puhver.uus) { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, puhver.b); gl.bufferData(gl.ARRAY_BUFFER, puhver.uus, gl.STATIC_DRAW); puhver.uus = null; }
    if (puuB.uus) { gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, puuB.b); gl.bufferData(gl.ARRAY_BUFFER, puuB.uus, gl.STATIC_DRAW); puuB.uus = null; }
    gl.viewport(0, 0, w, h); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const s = paikeNyyd(), o = m.project([K0.lon, K0.lat]), c = m.getCanvas(), cw = c.clientWidth, ch = c.clientHeight, e = 512 * 2 ** m.getZoom() / K0.C, l = s.korgus > .2 ? 1 / Math.tan(s.korgus * R1) : 0; // päike on suunas `suund`, vari langeb vastassuunda
    const sea = (p, n) => { gl.useProgram(p.p); p('N', -Math.sin(s.suund * R1) * n, -Math.cos(s.suund * R1) * n); p('S', 2 * e / cw, 2 * e / ch); p('O', 2 * o.x / cw - 1, 1 - 2 * o.y / ch); };
    gl.colorMask(true, false, false, false); if (tippe && l) { sea(prog.v, l); prog.v('t', tase); gl.bindVertexArray(teek[0]); gl.drawArrays(gl.TRIANGLES, 0, tippe); }
    if (puid && puudega) { gl.bindVertexArray(teek[2]); if (l) { gl.colorMask(false, false, true, false); sea(prog.p, l); prog.p('t', tase); prog.p('r', PUU_RAADIUS); prog.p('L', 400); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, puid); } gl.colorMask(false, true, false, false); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.useProgram(prog.g.p); prog.g('S', 2 * e / cw, 2 * e / ch); prog.g('O', 2 * o.x / cw - 1, 1 - 2 * o.y / ch); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, puid); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); } if (tippe) { gl.colorMask(false, false, false, true); sea(prog.v, 0); prog.v('t', 0); gl.bindVertexArray(teek[0]); gl.drawArrays(gl.TRIANGLES, 0, tippe); } gl.colorMask(true, true, true, true);
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  },
  render() {
    if (!W) return; const s = paikeNyyd(); gl.useProgram(prog.k.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pilt); gl.uniform1i(gl.getUniformLocation(prog.k.p, 'V'), 0); prog.k('M', 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight); prog.k('w', 1 - sujuv(0, 2.2, s.korgus)); prog.k('q', 1 - sujuv(2, 16, s.korgus)); prog.k('r', devicePixelRatio < 1.5 ? .8 : 1.3); prog.k('R', Math.max(1.3, Math.min(9, 1.3 * devicePixelRatio * 512 * 2 ** m.getZoom() / K0.C))); prog.k('e', raagus(paevK) ? .55 : 1);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(teek[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  } };
/** Katuste valgus ja puude võrad käivad majade peale. */
const valguskiht = { id: 'valgus', type: 'custom', renderingMode: '2d',
  render() {
    if (!W || !K0) return; const s = paikeNyyd(), o = m.project([K0.lon, K0.lat]), c = m.getCanvas(), cw = c.clientWidth, ch = c.clientHeight, e = 512 * 2 ** m.getZoom() / K0.C, w = 1 - sujuv(0, 2.2, s.korgus), x = Math.sin(s.suund * R1), y = Math.cos(s.suund * R1), serv = Math.max(2.8, 4 / e);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog.e.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, pilt); gl.uniform1i(gl.getUniformLocation(prog.e.p, 'V'), 0); prog.e('M', 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight); prog.e('D', x * serv * e / cw, y * serv * e / ch); prog.e('w', w); gl.bindVertexArray(teek[1]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (puid && puudega) { const k = Math.max(28, Math.min(58, s.korgus)) * R1; gl.useProgram(prog.c.p); prog.c('S', 2 * e / cw, 2 * e / ch); prog.c('O', 2 * o.x / cw - 1, 1 - 2 * o.y / ch); gl.uniform1i(gl.getUniformLocation(prog.c.p, 'V'), 0); prog.c('M', 1 / gl.drawingBufferWidth, 1 / gl.drawingBufferHeight); { const d = Math.max(.9, 1.6 / e / devicePixelRatio); prog.c('D', d * e / cw, d * e / ch); } prog.c('f', sujuv(1, 3, e * Math.min(2, devicePixelRatio))); prog.c('L', x * Math.cos(k), y * Math.cos(k), Math.sin(k)); prog.c('w', w); prog.c('g', 1 - sujuv(2, 16, s.korgus)); prog.c('t', raagus(paevK) ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    gl.bindVertexArray(null);
  } };

/* Täpp ja päikese tee selle ümber: kaar on kogu päeva teekond, ketas on praegune koht, keskele lähemal on päike kõrgemal */
let nool, kaar; const KR = 104, koht2 = p => { const r = KR * Math.cos(Math.max(0, p.korgus) * R1); return [120 + r * Math.sin(p.suund * R1), 120 - r * Math.cos(p.suund * R1)]; };
function kaareks() {
  if (!m || !tapp || !P0) return; if (!kaar) { const d = document.createElement('div'); d.className = 'kaar'; d.setAttribute('aria-hidden', 'true'); d.innerHTML = '<svg viewBox="0 0 240 240" width="240" height="240"><path class="alus"/><path class="tee2"/><line/><circle r="9"/></svg>'; kaar = new maplibregl.Marker({ element: d }).setLngLat([tapp.lon, tapp.lat]).addTo(m); }
  let s = ''; if (P0.tous !== null) for (let v = P0.tous; v <= P0.looj; v += 6) { const [x, y] = koht2(taevas(paevK, v, tapp.lat, tapp.lon)); s += `${s ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } for (const p of kaar.getElement().querySelectorAll('path')) p.setAttribute('d', s); hetkeks();
}
function margid2() {
  if (!m || !tapp || !P0) return; const ll = [tapp.lon, tapp.lat];
  if (!nool) { nool = mark(m, ...LEST.xy(...ll), { ikoon: 'paike', varv: '#f2701c', nimi: 'Your point', valitud: true }); nool.setDraggable(true); nool.on('drag', () => { const { lng, lat } = nool.getLngLat(); seaTapp(lng, lat); }); nool.on('dragend', () => { const { lng, lat } = nool.getLngLat(); vajutus(lng, lat); }); }
  nool.setLngLat(ll); kaareks(); kaar.setLngLat(ll);
}
const uuesti = () => { silmapiir(); vastus(); };
const seaTapp = (lon, lat) => { const [a, b] = meetrid(lon, lat); tapp = { lon, lat, mx: a, my: b }; silmapiir(); vastus(); margid2(); };

/* Vastus */
const vahemikud = V => { if (V.length > 3) return `Between ${kell(viis(V[0][0]))} and ${kell(viis(V.at(-1)[1]))}, with breaks. `; const L = V.map(q => `${kell(viis(q[0]))}–${kell(viis(q[1]))}`); return `${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]}. `; };
function vastus() {
  if (!tapp || !majad.size && !laetud.length) return; P0 = paev(paevK); const { V, tous, looj, kokku } = P0, aeg = viis(kokku), puudeta = puudega && puud.n ? viis(paev(paevK, 1, false).kokku) : aeg, millal = paevK === tana() ? 'Today' : paevNim(paevK)[0].toUpperCase() + paevNim(paevK).slice(1);
  $('paevavastus').innerHTML = `<p class="suur">${aeg ? `${millal}: about ${kestus(aeg)} of sun here` : puudeta ? `${millal}: in the shade of trees all day` : `${millal}: no sun here`}<small>${aeg ? vahemikud(V) : puudeta ? '' : 'Buildings block it all day. '}${puudeta - aeg >= 5 ? `Without the trees it would be about ${kestus(puudeta)}. ${raagus(paevK) ? 'Bare trees let some of the light through. ' : ''}` : ''}The sun rises at ${kell(tous)} and sets at ${kell(looj)}.<span id="tagasitulek"></span></small></p>`;
  const S = [['var(--oo1)', 0]], osa = v => `calc(16px + (100% - 32px) * ${((v - 180) / 1230).toFixed(4)})`; let g = `var(--oo1) ${osa(tous)}, var(--vari1) ${osa(tous)}`; for (const [a, b] of P0.V) g += `, var(--vari1) ${osa(a)}, var(--sool) ${osa(a)}, var(--sool) ${osa(b)}, var(--vari1) ${osa(b)}`; g += `, var(--vari1) ${osa(looj)}, var(--oo1) ${osa(looj)}`; $('ajad').style.setProperty('--riba', `linear-gradient(90deg, ${g})`);
  hetkeks(); clearTimeout(vastus.aeg); vastus.aeg = setTimeout(aasta, 60);
}
function hetkeks() {
  if (!tapp) return; const p = taevas(paevK, minut, tapp.lat, tapp.lon), e = ees(p), on = !e; $('alapealkiri').textContent = `${kell(minut)}. ${{ oo: 'The sun is down.', maja: 'This spot is in the shadow of a building.', puu: 'This spot is in the shadow of a tree.', '': 'The sun shines here.' }[e]}`;
  nool?.getElement().classList.toggle('varjus', !on); if (!kaar) return; const s = taevas(paevK, naha, tapp.lat, tapp.lon), [x, y] = koht2(s), c = kaar.getElement(); c.classList.toggle('loojas', s.korgus <= 0); const r = c.querySelector('circle'), l = c.querySelector('line'); r.setAttribute('cx', x); r.setAttribute('cy', y); l.setAttribute('x1', 120); l.setAttribute('y1', 120); l.setAttribute('x2', x); l.setAttribute('y2', y);
}
/** Kui päike täna siia ei ulatu, siis millal ta järgmine kord tuleb. */
function millalJalle() {
  if (P0.kokku || !$('tagasitulek')) return; const t = Date.parse(paevK), d = n => new Date(t + n * 864e5).toISOString().slice(0, 10); let n = 6; while (n <= 366 && !paev(d(n), 5).kokku) n += 6; if (n > 366) return; while (n > 1 && paev(d(n - 1), 5).kokku) n--; $('tagasitulek').textContent = ` The sun will next shine here around ${paevNim(d(n))}.`;
}
/** Kuu valik ja võrdlus: iga kuu 21. päev, tulp on päikese aeg selles kohas, hele taust kogu päeva pikkus. Arvutame uuesti ainult siis, kui koht, korrus, puud või aasta muutub. */
let aastaL;
const kuunupud = () => { const see = +paevK.slice(5, 7) - 1; $('kuud').innerHTML ||= KUUD.map((_, k) => `<button type="button" data-k="${k}"><b></b><i><s></s></i><span>${LYH[k][0].toUpperCase()}</span></button>`).join(''); [...$('kuud').children].forEach((b, k) => { b.setAttribute('aria-pressed', k === see); if (!b.hasAttribute('aria-label')) b.setAttribute('aria-label', `21 ${KUUD[k]}`); }); };
function aasta() {
  if (!tapp) return; millalJalle(); const a = paevK.slice(0, 4); if (aastaL?.a === a) return;
  aastaL = KUUD.map((_, k) => paev(`${a}-${kaks(k + 1)}-21`, 5)); aastaL.a = a;
  aastaL.forEach((q, k) => { const b = $('kuud').children[k], tund = q.kokku / 60; b.setAttribute('aria-label', `21 ${KUUD[k]}: ${q.kokku ? kestus(q.kokku) : 'no sun'}`); b.firstChild.textContent = q.kokku ? nf(tund, tund < 1 ? 1 : 0) : 0; b.children[1].style.setProperty('--p', `${((q.looj - q.tous) / 1140 * 104).toFixed(0)}px`); b.querySelector('s').style.height = `${(q.kokku / (q.looj - q.tous) * 100).toFixed(1)}%`; });
  $('aastajutt').textContent = aastaL.some(q => q.kokku) ? 'The number shows how many hours of sun this spot gets on the 21st of the month. The full bar is the length of the day.' : 'The sun does not shine here in any month. Try moving the point.';
}
const hash = () => { if (oma) ajalukku('#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y), paevK === tana() ? '' : paevK, Math.round(minut), ...(hoitud && tapp ? LEST.xy(tapp.lon, tapp.lat).map(v => v.toFixed(1)) : [])].join('|'))); };
/** Näidatav hetk läheneb liuguri omale sujuvalt, ka siis kui liugur hüppab. */
function liigu() { kaib = 0; const v = minut - naha; naha = rahulik.matches || Math.abs(v) < .4 ? minut : naha + v * .28; m?.triggerRepaint(); hamar(); hetkeks(); if (naha !== minut) kaib = requestAnimationFrame(liigu); }
let hamus = -1; const hamar = () => { const o = +(.5 * (1 - sujuv(-7, 3, paikeNyyd().korgus))).toFixed(2); if (m?.getLayer('hamar') && o !== hamus) m.setPaintProperty('hamar', 'background-opacity', hamus = o); };
const seaMinut = v => { minut = v; kaib ||= requestAnimationFrame(liigu); clearTimeout(seaMinut.aeg); seaMinut.aeg = setTimeout(hash, 300); };
function seaPaev(d, vaade = true) { if (!/^\d{4}-\d\d-\d\d$/.test(d) || isNaN(Date.parse(d)) || +d.slice(0, 4) < 1950 || +d.slice(0, 4) > 2100) return; paevK = d; if (vaade) { vastus(); if (tapp && P0.tous !== null && (minut < P0.tous || minut > P0.looj)) riba.sea(viis((P0.tous + P0.looj) / 2)); else seaMinut(minut); kaareks(); } $('kuupaev').value = d; paevanupud(); hash(); }
const paevanupud = () => { $('tana').setAttribute('aria-pressed', paevK === tana()); kuunupud(); puunupud(); };
const tasemed = () => { $('tase').innerHTML = TASEMED.map(([h, t]) => `<button type="button" data-h="${h}" aria-pressed="${h === tase}">${t}</button>`).join(''); };

/** Selgitus on nähtav ainult siis, kui see praegu midagi muudab. */
function puunupud() { $('puud').setAttribute('aria-checked', puudega); const t = puudeviga ? 'The tree data could not be loaded, so we are counting only buildings for now.' : puudega && raagus(paevK) ? 'At this time of year broadleaf trees are bare and let some light through. Their shadows are lighter on the map.' : ''; $('puujutt').textContent = t; $('puujutt').hidden = !t; }
/** Majad ja puud koos. Puude andmed võivad puududa, siis arvestame ainult maju. */
async function laeAla(b) {
  const P = laePuud(b).then(u => { puudeviga = false; return u; }, e => { console.warn(e); puudeviga = true; }), n = majad.size; await laeMajad(b); const u = await Promise.race([P, new Promise(ok => setTimeout(ok, 7000, 'hiljem'))]);
  if (u === 'hiljem') { const k0 = K0; P.then(u => { if (u && k0 === K0) { puudeks(); puudevorm(); if (tapp?.mx !== undefined) { uuesti(); margid2(); } } puunupud(); }); } else if (u || majad.size !== n) { puudeks(); puudevorm(); } puunupud();
}

/* Koht */
const kastis = (lon, lat, r) => { const a = r / 111320, b = a / Math.cos(lat * R1); return [lon - b, lat - a, lon + b, lat + a]; };
function viga2(k) { katki = true; $('paevavastus').innerHTML = '<p class="suur">The buildings could not be loaded<small>The Land and Spatial Development Board’s data could not be loaded right now. Without buildings we cannot show shadows.</small></p><button type="button" class="nupp" id="uuesti">Try again</button>'; $('uuesti').onclick = () => vali(k, { lend: false, jaab: hoitud }); $('alapealkiri').textContent = 'The building data could not be loaded right now.'; }
async function vali(k, { lend = true, jaab = false, suum = 17 } = {}) {
  const nr = ++jrk, [lon, lat] = k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y); siin = k; if (!jaab) { hoitud = false; tapp = null; } maja = null;
  $('pealkiri').textContent = oma ? k.t : 'When does the sun shine?'; $('naide').hidden = oma; $('lingid').innerHTML = oma ? siia(k, ['majad', 'vaade', 'vanad', 'fotod']) : ''; $('lingidpea').hidden = !oma;
  if (!K0 || Math.hypot(...meetrid(lon, lat)) > 2500) { keskpunkt(lon, lat); majad.clear(); laetud = []; puupalad.clear(); majakatus.clear(); puudeks(); if (m) vormid(); }
  if (jaab && tapp) { const [a, b] = meetrid(tapp.lon, tapp.lat); tapp.mx = a; tapp.my = b; } const alg = jaab && tapp ? [tapp.lon, tapp.lat] : [lon, lat];
  if (m) { const z = Math.max(suum, Math.min(18, m.getZoom())), c = m.getCenter(), [cx, cy] = LEST.xy(c.lng, c.lat); if (lend && Math.hypot(cx - k.x, cy - k.y) < 4000) lenda(m, ...LEST.xy(...alg), z); else if (lend) m.jumpTo({ center: alg, zoom: z, padding: varu(20) }); }
  if (!majad.size) { $('paevavastus').innerHTML = '<p class="suur">Calculating …<small>Loading nearby buildings and trees.</small></p>'; $('alapealkiri').textContent = 'Loading buildings and trees …'; }
  try { await laeAla(kastis(...alg, YMBER)); } catch (e) { console.warn(e); if (nr === jrk) viga2(k); return; } if (nr !== jrk) return;
  const [x, y] = meetrid(lon, lat); maja = majas(x, y); if (!jaab || !tapp) { const [a, b] = maja ? lounasse(x, y) : [x, y]; tapp = { mx: a, my: b }; [tapp.lon, tapp.lat] = kraadid(a, b); }
  $('tapijutt').textContent = hoitud ? 'The map shows shadows at this floor. To look at another place, drag the point or tap the map.' : maja ? 'The point is outside, on the south side of the building. Drag it to your garden, terrace or balcony and choose the floor.' : 'The map shows shadows at this floor. To look at another place, drag the point or tap the map.'; vormid(); silmapiir(); vastus(); margid2();
  if (minut < P0.tous || minut > P0.looj) riba.sea(viis((P0.tous + P0.looj) / 2)); hash();
}
/** Vajutus kaardil: täpp läheb kohe sinna. Kui see on aadressist kaugel, küsime ka uue aadressi. */
async function vajutus(lon, lat) {
  if (!K0 || katki) return; riba.peata(); let [x, y] = meetrid(lon, lat); const katusel = majas(x, y); if (katusel) { [x, y] = valja(x, y); [lon, lat] = kraadid(x, y); } [lon, lat] = LEST.ll(...LEST.xy(lon, lat).map(v => +v.toFixed(1))); hoitud = true; /* sama täpsus kui lingis */ seaTapp(lon, lat); if (katusel) teade('There is a building there. We put the point next to the nearest wall.');
  const [sx, sy] = meetrid(...LEST.ll(siin.x, siin.y)), kaugel = Math.hypot(x - sx, y - sy); $('tapijutt').textContent = 'The map shows shadows at this floor. To look at another place, drag the point or tap the map.';
  if (kaugel < 80 && oma) return hash(); const nr = jrk; let k = null; try { k = await kohal(lon, lat); } catch { /* vastus on olemas ka ilma aadressita */ } if (nr !== jrk || tapp.lon !== lon) return;
  if (k === null && !oma) return; k ||= { t: 'Place on the map', ...(([a, b]) => ({ x: a, y: b }))(LEST.xy(lon, lat)) }; oma = true; kirjuta(k.t); if (k.kov) jataKoht(k); vali(k, { lend: false, jaab: true });
}

(async () => {
  tasemed(); puunupud(); $('kuupaev').min = '1950-01-01'; $('kuupaev').max = '2100-12-31';
  const h = decodeURIComponent(location.hash.slice(1)).split('|'), arv = v => v !== undefined && v !== '' && isFinite(+v); let algus = null, jaab = false;
  if (+h[1] && +h[2]) { oma = true; algus = { t: h[0] || 'Place on the map', x: +h[1], y: +h[2] }; kirjuta(algus.t); } else meenuta(k => { oma = true; algus = k; });
  if (/^\d{4}-\d\d-\d\d$/.test(h[3] || '')) paevK = h[3]; else if (!oma) paevK = tana().slice(0, 4) + '-06-21';
  const nyyd = new Date().toLocaleTimeString('en-GB', { timeZone: VOND, hour: '2-digit', minute: '2-digit' }).split(':'); minut = arv(h[4]) ? Math.max(180, Math.min(1410, +h[4])) : oma ? Math.max(180, Math.min(1410, nyyd[0] * 60 + +nyyd[1])) : 1080; naha = minut;
  if (+h[5] && +h[6]) { const [lon, lat] = LEST.ll(+h[5], +h[6]); tapp = { lon, lat }; hoitud = jaab = true; }
  riba = ajariba({ min: 180, max: 1410, samm: 1, v: minut, nimi: 'Time', tekst: v => kell(v), margid: [6, 9, 12, 15, 18, 21].map(t => [t * 60, t]), mangi: 110, muutus: seaMinut });
  $('kuupaev').value = paevK; paevanupud(); $('kuupaev').addEventListener('change', e => { if (e.target.value) seaPaev(e.target.value); else e.target.value = paevK; });
  $('tana').onclick = () => seaPaev(tana()); const seaKuu = k => { const d = `${paevK.slice(0, 4)}-${kaks(k + 1)}-21`; if (d !== paevK) seaPaev(d); };
  $('kuud').onclick = e => { const b = e.target.closest('[data-k]'); if (b) seaKuu(+b.dataset.k); }; // kuude peal võib ka sõrmega libistada
  $('kuud').onpointermove = e => { if (!e.buttons) return; const r = $('kuud').getBoundingClientRect(), k = Math.max(0, Math.min(11, Math.floor((e.clientX - r.left) / r.width * 12))); if (k !== +paevK.slice(5, 7) - 1) seaKuu(k); };
  $('tase').onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; tase = +b.dataset.h; tasemed(); document.querySelector(`#tase [data-h="${tase}"]`).focus({ preventScroll: true }); if (tapp && majad.size) { uuesti(); m?.triggerRepaint(); } };
  $('puud').onclick = () => { puudega = !puudega; puunupud(); if (tapp && majad.size) { uuesti(); m?.triggerRepaint(); } };
  const uus = k => { oma = true; kirjuta(k.t); leheKoht(1); document.querySelector('.sisu').scrollTop = 0; if (paevK.slice(5) === '06-21' && !$('naide').hidden) { paevK = tana(); $('kuupaev').value = paevK; paevanupud(); } vali(k); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, uus); if (algus) kirjuta(algus.t); $('naide').onclick = () => { leheKoht(1); $('otsi').focus(); };
  const koht0 = algus || NAIDE, tood = vali(koht0, { jaab });
  m = await avaKaart({ asukoht: (lon, lat) => kaardilt(lon, lat, uus), keskel: tapp?.lon ? [tapp.lon, tapp.lat] : LEST.ll(koht0.x, koht0.y), suum: 17 }); m.setMinZoom(14.8);
  m.jumpTo({ center: tapp?.lon ? [tapp.lon, tapp.lat] : LEST.ll(koht0.x, koht0.y), zoom: oma ? 17 : 16.6, padding: varu(20) });
  const K = m.getStyle().layers, nimed = K.find(l => l.type === 'symbol').id; for (const l of K) if (/^building/.test(l.id)) m.setLayoutProperty(l.id, 'visibility', 'none');
  allikas(m, 'majad', FC([])); m.addLayer(varjukiht, nimed); m.addLayer({ id: 'majad', type: 'fill', source: 'majad', paint: { 'fill-color': ['case', ['==', ['get', 'oma'], 1], '#ffbd80', '#f6ead8'], 'fill-antialias': false } }, nimed);
  m.addLayer({ id: 'majaserv', type: 'line', source: 'majad', paint: { 'line-color': ['case', ['==', ['get', 'oma'], 1], '#c2570f', '#b89a74'], 'line-width': ['interpolate', ['linear'], ['zoom'], 15, .4, 18, 1.1] } }, nimed); m.addLayer(valguskiht, nimed); m.addLayer({ id: 'hamar', type: 'background', paint: { 'background-color': '#10163a', 'background-opacity': 0 } }, nimed); hamar();
  legend(m, [['ruut', '#f0b429', 'In the sun'], ['ruut tumeruut', '#39457f', 'Shadow of a building or tree'], ['ruut taus', '#7fae5c', 'Trees'], ['ruut', '#e07a1f', 'Your house'], ['paike', '#f2701c', 'Your point, in the sun'], ['paike', '#39457f', 'Your point, in shade or dark'], ['joon', '#f5b526', 'Path of the sun that day']]);
  m.on('click', e => vajutus(e.lngLat.lng, e.lngLat.lat)); vormid(); margid2(); hetkeks();
  // Kaarti lohistades tulevad juurde ka uue ala majad
  m.on('moveend', async () => { if (!K0 || katki) return; const b = m.getBounds(), c = m.getCenter(); if (Math.hypot(...meetrid(c.lng, c.lat)) > 6000) return; const v = .0022, q = [b.getWest() - 2 * v, b.getSouth() - v, b.getEast() + 2 * v, b.getNorth() + v]; try { await laeAla(q); if (tapp?.mx !== undefined) uuesti(); } catch { teade('The buildings of this area could not be loaded. Please try again soon.'); } });
  await tood; document.body.classList.add('valmis');
  if (!oma && !rahulik.matches && !katki) { let puutus = false; for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => { puutus = true; }, { once: true, capture: true, passive: true }); m.once('idle', () => { const t0 = performance.now(), samm = t => { if (puutus || oma) return; const f = Math.min(1, (t - t0) / 4200), e = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2; riba.sea(360 + 720 * e); if (f < 1) requestAnimationFrame(samm); }; requestAnimationFrame(samm); }); } // avamisel käib päev korra läbi, et oleks näha, mida liugur teeb
})();
