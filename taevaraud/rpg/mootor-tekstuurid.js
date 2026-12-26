'use strict';
/* Taevaraud: mootori arvutatud tekstuurid. Müra, veenormaalid, osakeste leht ning asendused pindadele, seintele ja kujudele, mille kunsti (veel) ei ole. */
(function (G) {
const R = G.RPG = G.RPG || {};
const T = R.mootorTekstuurid = {};

/* ---------- Korduv müra: N × N, periood per ruutu, okt oktavit; tulemus 0–1, keskmine 0,5 ---------- */
T.myra = (N, per, okt, seeme, kahan) => {
  const o = new Float32Array(N * N), rnd = R.juhus('myra' + seeme); let am = 1; kahan = kahan || .5;
  for (let q = 0; q < okt; q++, per *= 2, am *= kahan) {
    if (per > N) break;
    const g = new Float32Array(per * per); for (let i = 0; i < g.length; i++) g[i] = rnd() * 2 - 1;
    const xi = new Int32Array(N), xj = new Int32Array(N), xf = new Float32Array(N);
    for (let i = 0; i < N; i++) { const u = i / N * per, k = Math.floor(u), f = u - k; xi[i] = k; xj[i] = (k + 1) % per; xf[i] = f * f * f * (f * (f * 6 - 15) + 10); }
    for (let y = 0; y < N; y++) {
      const a = xi[y] * per, b = xj[y] * per, fy = xf[y];
      for (let x = 0; x < N; x++) { const i = xi[x], j = xj[x], fx = xf[x], p = g[a + i] + (g[a + j] - g[a + i]) * fx, r = g[b + i] + (g[b + j] - g[b + i]) * fx; o[y * N + x] += am * (p + (r - p) * fy); }
    }
  }
  let m = 0, s = 0; for (const v of o) m += v; m /= o.length; for (const v of o) s += (v - m) * (v - m); s = Math.sqrt(s / o.length) || 1;
  for (let i = 0; i < o.length; i++) o[i] = R.piira(.5 + (o[i] - m) / s * .17, 0, 1);
  return o;
};
/* Voronoi korduva võrguga: tagastab { f1, f2, id } */
T.kargjas = (N, per, seeme, hajuvus) => {
  const rnd = R.juhus('kargjas' + seeme), px = new Float32Array(per * per), py = new Float32Array(per * per), f1 = new Float32Array(N * N), f2 = new Float32Array(N * N), id = new Uint16Array(N * N); hajuvus = hajuvus == null ? .8 : hajuvus;
  for (let i = 0; i < px.length; i++) { px[i] = .5 + (rnd() - .5) * hajuvus; py[i] = .5 + (rnd() - .5) * hajuvus; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / N * per, v = y / N * per, cx = Math.floor(u), cy = Math.floor(v); let a = 9, b = 9, k = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = (cx + i + per) % per, gy = (cy + j + per) % per, q = gy * per + gx, dx = cx + i + px[q] - u, dy = cy + j + py[q] - v, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; k = q; } else if (d < b) b = d; }
    const o = y * N + x; f1[o] = Math.sqrt(a); f2[o] = Math.sqrt(b); id[o] = k;
  }
  return { f1, f2, id };
};
const bait = v => (v <= 0 ? 0 : v >= 1 ? 255 : (v * 255 + .5) | 0);
/* Üldine müratekstuur: neli eri kiirusega kanalit */
T.yldmyra = () => {
  const N = 256, a = T.myra(N, 4, 6, 1), b = T.myra(N, 8, 5, 2), c = T.myra(N, 16, 4, 3), d = T.myra(N, 64, 2, 4, .8), o = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { o[i * 4] = bait(a[i]); o[i * 4 + 1] = bait(b[i]); o[i * 4 + 2] = bait(c[i]); o[i * 4 + 3] = bait(d[i]); }
  return { N, o };
};
const normaaliks = (h, W, H, tug, laik, o) => {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, dx = (h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W]) * tug, dy = (h[((y + 1) % H) * W + x] - h[((y + H - 1) % H) * W + x]) * tug, l = 1 / Math.sqrt(dx * dx + dy * dy + 1);
    o[i * 4] = bait(.5 - dx * l * .5); o[i * 4 + 1] = bait(.5 + dy * l * .5); o[i * 4 + 2] = bait(typeof laik === 'number' ? laik : laik[i]); o[i * 4 + 3] = 255;
  }
  return o;
};
/* Veenormaal: xy kalle, z kõrgus, w teine müra (vihma pritsmed) */
T.vesi = () => {
  const N = 256, a = T.myra(N, 5, 3, 11, .42), a2 = T.myra(N, 9, 2, 13, .4), b = T.myra(N, 40, 2, 12), h = new Float32Array(N * N); for (let i = 0; i < h.length; i++) h[i] = a[i] * .75 + (1 - Math.abs(a2[i] - .5) * 2) * .30;      // ümarad lained, veidi teravamate harjadega
  const o = normaaliks(h, N, N, 11, 0, new Uint8Array(N * N * 4)); for (let i = 0; i < N * N; i++) { o[i * 4 + 2] = bait(h[i]); o[i * 4 + 3] = bait(b[i]); }
  return { N, o };
};

/* ---------- Osakeste leht: 4 × 4 lahtrit à 128 px. R = kuju, G = sisu heledus, B = serva kuumus ---------- */
T.LAHTER = { tapp: 0, suits: 1, suits2: 2, suits3: 3, leek: 4, leek2: 5, sade: 6, kild: 7, leht: 8, leht2: 9, prits: 10, taht: 11, rong: 12, helve: 13, hing: 14, tilk: 15 };
T.osakesed = () => {
  const C = 128, N = 512, o = new Uint8Array(N * N * 4), m1 = T.myra(C, 4, 5, 21, .6), m2 = T.myra(C, 6, 5, 22, .6), m3 = T.myra(C, 8, 4, 23, .55), S = (a, b, v) => { v = R.piira((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const pane = (n, f) => { const X = (n % 4) * C, Y = (n >> 2) * C, q = [0, 0, 0]; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const u = (x + .5) / C * 2 - 1, v = 1 - (y + .5) / C * 2, serv = 1 - S(.86, .99, Math.max(Math.abs(u), Math.abs(v))); q[1] = q[2] = 0; f(u, v, y * C + x, q); const i = ((Y + y) * N + X + x) * 4; o[i] = bait(q[0] * serv); o[i + 1] = bait(q[1]); o[i + 2] = bait(q[2]); o[i + 3] = 255; } };
  pane(0, (u, v, i, q) => { const d = Math.hypot(u, v), k = Math.max(0, 1 - d); q[0] = k * k * (3 - 2 * k); q[1] = 1; q[2] = S(.45, 1, k); });
  const suits = (n, m, w, sx) => pane(n, (u, v, i, q) => { const a = (m[i] - .5) * 1.5, b = (w[i] - .5) * .9, d = Math.hypot(u * sx + (w[i] - .5) * .4, v), k = S(1.0, .12, d + a * .55 + b * .22); q[0] = k * R.piira(.45 + a * .9 + (1 - d) * .55, 0, 1); q[1] = R.piira(.55 + v * .32 - u * .16 + a * .75 + b * .4, 0, 1); q[2] = k; });
  suits(1, m1, m3, 1); suits(2, m2, m3, 1.15); suits(3, m3, m1, .95);
  const leek = (n, m, w) => pane(n, (u, v, i, q) => { const y = (v + 1) / 2, l = (.62 * Math.pow(1 - y, .55) * (.35 + .65 * S(0, .22, y))) + .02, x = u + (m[i] - .5) * 1.1 * y + (w[i] - .5) * .35 * y, k = S(1, .1, Math.abs(x) / l + (w[i] - .5) * .7 * y); q[0] = k * S(1, .72, y) * S(0, .06, y); q[1] = R.piira(k * 1.1 - y * .25, 0, 1); q[2] = S(.45, 1.05, k * (1.1 - y)) * .7; });
  leek(4, m1, m3); leek(5, m2, m3);
  pane(6, (u, v, i, q) => { const a = Math.max(0, 1 - Math.abs(v) / .16), b = Math.max(0, 1 - Math.abs(u)), k = a * a * Math.pow(b, .8); q[0] = k; q[1] = 1; q[2] = S(.4, .9, k); });
  pane(7, (u, v, i, q) => { const l = .34 * (1 - Math.abs(v + .12) / (v > -.12 ? .98 : .72)), k = S(0, .05, l - Math.abs(u + v * .06)); q[0] = k; q[1] = u < v * .1 ? .95 : .45 + .2 * m1[i]; q[2] = S(.10, .02, Math.abs(u - v * .1)) * k; });
  const leht = (n, sx, sakk) => pane(n, (u, v, i, q) => { const y = (v + .75) / 1.5, l = y > 0 && y < 1 ? sx * Math.sin(Math.PI * Math.pow(y, .75)) * (1 + sakk * Math.sin(y * 46)) : 0, vars = v < -.6 && v > -.95 && Math.abs(u - (v + .75) * .2) < .035; q[0] = Math.max(S(0, .05, l - Math.abs(u)), vars ? 1 : 0); q[1] = .55 + .45 * m2[i] - S(.05, 0, Math.abs(u)) * .3 - S(.035, 0, Math.abs(((v * 3 - Math.abs(u) * 2) % .5 + .5) % .5 - .25) * .5) * .14; q[2] = 0; });
  leht(8, .52, .05); leht(9, .36, 0);
  pane(10, (u, v, i, q) => { const d = Math.hypot(u, v), a = Math.atan2(v, u), r = .42 + .24 * Math.sin(a * 5 + 1) * Math.sin(a * 3 + 2) + .18 * Math.sin(a * 11) * .5 + (m2[i] - .5) * .5; let k = S(r + .03, r - .05, d); for (let j = 0; j < 9; j++) { const b = j * .73 + .3, l = .62 + .28 * ((j * 7) % 5) / 5; k = Math.max(k, S(.085, .045, Math.hypot(u - Math.cos(b * 2.1) * l, v - Math.sin(b * 2.1) * l) / (.6 + (j % 3) * .35))); } q[0] = k; q[1] = .5 + .5 * m1[i]; q[2] = 0; });
  pane(11, (u, v, i, q) => { const a = Math.max(0, 1 - Math.abs(u)) * Math.exp(-Math.abs(v) * 22), b = Math.max(0, 1 - Math.abs(v)) * Math.exp(-Math.abs(u) * 22), c = Math.exp(-Math.hypot(u, v) * 7); q[0] = R.piira(a * a + b * b + c, 0, 1); q[1] = 1; q[2] = R.piira(c * 1.4, 0, 1); });
  pane(12, (u, v, i, q) => { const d = Math.hypot(u, v); q[0] = S(.16, 0, Math.abs(d - .74)) ; q[1] = 1; q[2] = S(.06, 0, Math.abs(d - .74)); });
  pane(13, (u, v, i, q) => { const d = Math.hypot(u, v * 1.3) + (m1[i] - .5) * 1.3 + (m3[i] - .5) * .5; q[0] = S(.55, .42, d); q[1] = .4 + .6 * m2[i]; q[2] = 0; });
  pane(14, (u, v, i, q) => { const y = (v + 1) / 2, all = Math.max(0, (.80 - y) / .80), x = u + Math.sin(y * 5.2 + .6) * .26 * all + (m1[i] - .5) * .9 * all, w = .11 + .20 * all, pea = Math.exp(-(u * u * 15 + (y - .80) * (y - .80) * 60)), loor = Math.exp(-x * x / (w * w)) * Math.pow(1 - all, 1.3) * S(.94, .74, y) * (.45 + .9 * m3[i]); q[0] = R.piira(pea * .85 + loor * .5, 0, 1); q[1] = .6 + .4 * m3[i]; q[2] = S(.5, 1, pea); });      // hingekild: pehme pea ja laiali hajuv loor
  pane(15, (u, v, i, q) => { const d = Math.hypot(u, v); q[0] = S(.42, .3, d); q[1] = 1; q[2] = 0; });
  return { N, o };
};

/* ---------- Asenduspinnad (kui pakki ei ole). Värvid sRGB 0–255 ---------- */
const PIND = {
  muru: ['rohi', [58, 66, 34], [92, 84, 44]], kulu: ['rohi', [118, 104, 66], [150, 132, 86]], muda: ['muld', [48, 38, 29], [74, 60, 44], .45], tee: ['muld', [92, 76, 56], [122, 104, 78]], munakivi: ['kivid', [104, 102, 98], [66, 56, 46]], pold: ['vaod', [66, 50, 36], [96, 76, 54]], liiv: ['liiv', [150, 136, 106], [172, 156, 124]], adru: ['muld', [46, 44, 34], [92, 88, 74], .4], meri: ['muld', [54, 60, 56], [80, 84, 74]],
  sammal: ['rohi', [52, 70, 30], [86, 98, 44]], turvas: ['muld', [34, 26, 20], [54, 42, 32], .25], rabavesi: ['muld', [58, 38, 22], [84, 58, 34]], laudtee: ['lauad', [98, 82, 64], [70, 56, 42]], mets: ['muld', [58, 46, 32], [86, 68, 44]], lehed: ['lehed', [146, 104, 40], [96, 62, 28]], muld: ['muld', [76, 58, 42], [104, 82, 60]], kiriku: ['plaadid', [128, 122, 110], [70, 64, 56]], krypt: ['plaadid', [70, 70, 72], [34, 33, 34]], koobas: ['kaljas', [64, 60, 58], [92, 86, 80], .3], juurepind: ['muld', [62, 46, 32], [96, 72, 48]],
  parkett: ['parkett', [112, 74, 44], [82, 52, 30], .2], vaip: ['vaip', [96, 20, 22], [140, 96, 44]], ruudud: ['ruudud', [186, 182, 170], [38, 38, 42], .35], tellis: ['tellis', [116, 66, 48], [66, 56, 50]], raudplaat: ['raud', [66, 66, 70], [40, 40, 44], .55], tuhk: ['muld', [60, 56, 54], [98, 92, 88]], kruus: ['kivid', [92, 88, 84], [60, 54, 50]], taevapind: ['praod', [34, 28, 32], [52, 44, 50], .5], klaas: ['kaljas', [60, 66, 72], [104, 112, 118], .75], hall: ['rohi', [120, 128, 126], [168, 178, 180]],
  paas: ['kaljas', [122, 118, 105], [150, 147, 135], .06], valgerohi: ['rohi', [98, 94, 74], [126, 124, 112]], klibu: ['kivid', [150, 146, 134], [104, 98, 86]], savi: ['muld', [98, 86, 70], [128, 116, 100]]      // Päevasaar: sama keskmine värv mis pakis pinnad3, et valgus klapiks mõlemaga
};
const SEIN = { kirikusein: ['krohv', [176, 168, 150], [116, 108, 94]], kryptsein: ['plokid', [84, 82, 82], [40, 38, 38]], palk: ['palgid', [104, 80, 56], [58, 42, 28]], koopasein: ['kaljas', [66, 60, 58], [98, 90, 84]], turbasein: ['kihid', [48, 36, 26], [72, 54, 38]], juuresein: ['palgid', [82, 58, 38], [40, 28, 18]], tapeet: ['tapeet', [40, 62, 50], [84, 56, 34]], tellissein: ['tellis', [112, 60, 44], [54, 46, 42]], raudsein: ['raud', [64, 64, 70], [36, 36, 42]], kaevur: ['kaljas', [72, 64, 58], [104, 92, 80]], sulesein: ['plokid', [120, 114, 100], [66, 62, 54]], taevasein: ['praod', [32, 27, 32], [50, 42, 50]], paesein: ['plokid', [186, 178, 158], [112, 102, 86]] };
/* Tagastab { W, H, v, n } (baidid, RGBA; v alfa = kuma) */
T.asenduspind = (nimi, sein) => {
  const W = 256, H = sein ? 168 : 256, q = (sein ? SEIN : PIND)[nimi] || ['muld', ...(() => { const r = R.juhus(nimi), c = [60 + r() * 60, 55 + r() * 60, 50 + r() * 60]; return [c, c.map(x => x * 1.4)]; })()];
  const [liik, A, B, laik] = q, N = 256, s = R.rasi(nimi) % 97, m1 = T.myra(N, 4, 6, 's' + s, .58), m2 = T.myra(N, 16, 4, 't' + s, .6), h = new Float32Array(W * H), k = new Float32Array(W * H), c = new Float32Array(W * H * 3), lk = new Float32Array(W * H), S = (a, b, v) => { v = R.piira((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const vo = liik === 'kivid' ? T.kargjas(N, nimi === 'kruus' ? 20 : 9, s, .55) : liik === 'praod' || liik === 'kaljas' ? T.kargjas(N, 5, s, .95) : liik === 'lehed' ? T.kargjas(N, 24, s, 1) : null, mt = i => { let x = (i * 2654435761) >>> 0; x ^= x >>> 15; return (x >>> 0) / 4294967296; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, j = y * N + x, u = x / W * 4, v = (sein ? y / H * 2.6 : y / H * 4), a = m1[j], b = m2[j]; let t = a, g = b * .5 + a * .5, m = 1, kk = 0, lt = laik || .04;
    if (liik === 'rohi') { t = S(.3, .7, a * .6 + b * .4); g = b; m = .75 + .5 * b; }
    else if (liik === 'muld') { t = S(.3, .72, a * .7 + b * .3); g = b * .7 + a * .5; m = .82 + .36 * b; if (laik) lt = laik * S(.55, .35, a); }
    else if (liik === 'liiv') { t = a; g = .5 + .5 * Math.sin((v + (a - .5) * .9) * 26) * .22 + b * .3; m = .92 + .16 * b; }
    else if (liik === 'vaod') { const f = .5 + .5 * Math.cos(v * Math.PI * 4 + (a - .5) * 1.6); t = f; g = f * 1.2 + b * .4; m = .6 + .6 * f * (.7 + .6 * b); }
    else if (liik === 'kivid') { const e = S(.02, .16, vo.f2[j] - vo.f1[j]), id = mt(vo.id[j] + 3); t = 1 - e; g = e * (1 - vo.f1[j] * .7) * 1.2 + b * .12; m = e > .5 ? .72 + .5 * id + (b - .5) * .3 : .8; lt = .12 * e; }
    else if (liik === 'plaadid' || liik === 'plokid') { const rh = liik === 'plokid' ? .65 : 1, rw = liik === 'plokid' ? 1.333 : 1, r = Math.floor(v / rh), xx = u + (liik === 'plokid' && r & 1 ? rw / 2 : 0), cc = Math.floor(xx / rw) % (4 / rw | 0), fx = (xx / rw) % 1 * rw, fy = (v / rh) % 1 * rh, e = Math.min(fx, rw - fx, fy, rh - fy) + (b - .5) * .03, w = S(.008, .045, e), id = mt(r * 7 + cc + 11), pr = S(.012, .03, Math.abs(a - .5)); t = 1 - w; g = w * (.7 + id * .25) + b * .16 + (w > .5 ? pr * .12 : 0); m = w > .5 ? (.72 + id * .42 + (b - .5) * .45) * (.8 + .2 * pr) : .7; lt = (laik || .1) * w; }
    else if (liik === 'lauad' || liik === 'palgid') { const n = liik === 'palgid' ? 2.6 / 7 : .25, z = v / n, r = Math.floor(z), f = z % 1, ot = ((u + mt(r) * 4) % 4) / 2 % 1, e = Math.min(f, 1 - f) * n, w = liik === 'palgid' ? Math.sqrt(Math.max(0, 1 - Math.pow(f * 2 - 1, 2))) : S(.004, .022, e) * S(.002, .012, Math.min(ot, 1 - ot) * 2), sy = m1[(((y * 5) & 255) * N + ((x * .5 + r * 37) & 255)) | 0]; t = 1 - w; g = w + sy * .22; m = (.62 + mt(r + 5) * .5) * (.72 + .56 * sy); }
    else if (liik === 'parkett') { const p = .25, X = Math.floor(u / p), Y = Math.floor(v / p), o = ((X >> 2) + (Y >> 2)) & 1, z = o ? u / p : v / p, f = z % 1, e = Math.min(f, 1 - f) * p, w = S(.002, .012, e), id = mt((o ? X : Y) * 13 + (o ? Y >> 2 : X >> 2) * 7), sy = m1[(o ? ((x * 5 & 255) + (y * .5 | 0) * N) : ((y * 5 & 255) * N + (x * .5 | 0)))]; t = 1 - w; g = w * .6 + sy * .1; m = (.7 + id * .45) * (.75 + .5 * sy); lt = laik * w; }
    else if (liik === 'ruudud') { const o = (Math.floor(u) + Math.floor(v)) & 1, fx = u % 1, fy = v % 1, w = S(.004, .02, Math.min(fx, 1 - fx, fy, 1 - fy)); t = o; g = w * .6 + b * .06; m = (.85 + .3 * a) * (.5 + .5 * w); lt = laik * w; }
    else if (liik === 'tellis') { const rh = sein ? 2.6 / 16 : .25, rw = .5, r = Math.floor(v / rh), xx = u + (r & 1 ? rw / 2 : 0), cc = Math.floor(xx / rw) % 8, fx = (xx / rw) % 1 * rw, fy = (v / rh) % 1 * rh, w = S(.004, .024, Math.min(fx, rw - fx, fy, rh - fy) + (b - .5) * .016), id = mt(r * 11 + cc + 2); t = 1 - w; g = w * .8 + b * .2; m = w > .5 ? .62 + id * .6 + (b - .5) * .4 : .8; }
    else if (liik === 'raud') { const fx = u % 2, fy = v % (sein ? 1.3 : 2), e = Math.min(fx, 2 - fx, fy, (sein ? 1.3 : 2) - fy), w = S(.006, .03, e), nx = (u * 4) % 1 - .5, ny = (v * 4) % 1 - .5, ne = e < .22 && e > .05 ? S(.16, .08, Math.hypot(nx, ny)) : 0; t = S(.45, .7, a); g = w * .7 + ne * .5 + b * .05; m = .8 + .3 * a + ne * .3; lt = (laik || .5) * w * (1 - t * .6); if (t > .5) m *= 1.15; }
    else if (liik === 'vaip') { const f = Math.abs(((u * 1) % 1) - .5) + Math.abs(((v * 1) % 1) - .5), w = S(.03, .0, Math.abs(f - .32)) + S(.03, 0, Math.abs(f - .12)); t = R.piira(w, 0, 1); g = .5 + .4 * Math.sin(x * 1.57) * Math.sin(y * 1.57) * .3 + b * .2; m = .8 + .35 * a; lt = 0; }
    else if (liik === 'lehed') { const id = mt(vo.id[j]), e = S(.0, .12, vo.f2[j] - vo.f1[j]); t = id; g = e * .5 + id * .7; m = (.55 + .6 * id) * (.5 + .5 * e) * (.8 + .4 * b); }
    else if (liik === 'krohv') { const koor = S(.60, .64, a * .75 + b * .25); t = koor; g = (1 - koor) * .6 + b * .15 + (koor ? S(.02, .1, Math.min((v / .33) % 1, 1 - (v / .33) % 1)) * .35 : 0); m = .8 + .3 * b; }
    else if (liik === 'tapeet') { const pan = v > 1.75; if (pan) { const fx = u % 1, e = Math.min(fx, 1 - fx, Math.abs(v - 1.8), Math.abs(v - 2.5)); t = 1; g = S(.02, .07, e) * .6 + S(.09, .12, e) * .3; m = .65 + .5 * m1[((y * 4 & 255) * N + (x * .5 | 0))]; } else { const f = Math.cos(u * Math.PI * 4) * Math.cos(v * Math.PI * 3.08) + .5 * Math.cos(u * Math.PI * 8 + 1); t = 0; g = .5 + .05 * b; m = (.85 + .35 * S(.1, .3, f)) * (.8 + .3 * a); } }
    else if (liik === 'kihid') { const f = Math.sin((v + (a - .5) * .5) * 14); t = .5 + .5 * f; g = f * .3 + b * .7; m = .7 + .5 * b; }
    else if (liik === 'praod' || liik === 'kaljas') { const e = vo.f2[j] - vo.f1[j] + (b - .5) * .12; t = a; g = S(0, .3, e) * .7 + a * .7 + b * .25; m = .66 + .5 * b + .2 * mt(vo.id[j]); if (liik === 'praod') { const p = S(.075, .0, e) * S(.42, .62, m1[(j + 77 * N + 31) % (N * N)]); kk = p; } else m *= .55 + .45 * S(0, .1, e); }
    h[i] = g; k[i] = kk; lk[i] = lt; for (let z = 0; z < 3; z++) c[i * 3 + z] = (A[z] + (B[z] - A[z]) * t) * m / 255;
    if (kk > 0) { c[i * 3] = R.sega(c[i * 3], 1, kk); c[i * 3 + 1] = R.sega(c[i * 3 + 1], .42 * kk + .1, kk); c[i * 3 + 2] = R.sega(c[i * 3 + 2], .12, kk); }
  }
  const v = new Uint8Array(W * H * 4), n = normaaliks(h, W, H, liik === 'raud' || liik === 'ruudud' ? 2.2 : 3.4, lk, new Uint8Array(W * H * 4));
  for (let i = 0; i < W * H; i++) { v[i * 4] = bait(c[i * 3]); v[i * 4 + 1] = bait(c[i * 3 + 1]); v[i * 4 + 2] = bait(c[i * 3 + 2]); v[i * 4 + 3] = bait(Math.sqrt(k[i])); }
  return { W, H, v, n };
};

/* ---------- Asenduskujud: kast, silinder, puu või inimene nimega. Annab kaks lõuendit (värv, normaal) tihedusega 1 ---------- */
T.asenduskuju = (nimi, d) => {
  const h = Math.max(.12, d.h || 1), r = d.r || .3, a = d.a, puu = d.t && h > 2, inim = !!d.inimene, lame = !!d.m, wm = a ? (a[0] + a[1]) / 2 : puu ? Math.min(1.7, h * .24) : Math.max(r, .18), W = Math.ceil(Math.max(wm * 64, 30)) + 8, yl = Math.ceil(h * 39.2 + (a ? (a[0] + a[1]) * 8 : wm * 16)) + 6, al = Math.ceil((a ? (a[0] + a[1]) * 8 : wm * 16)) + 6, H = yl + al;
  const V = document.createElement('canvas'), N = document.createElement('canvas'); V.width = N.width = W; V.height = N.height = H; const v = V.getContext('2d'), n = N.getContext('2d'), X = W / 2, Y = yl, rnd = R.juhus(nimi), toon = 18 + rnd() * 50, varv = l => 'hsl(' + toon + ',' + (18 + rnd() * 10) + '%,' + l + '%)', I = (x, y, z) => [X + (x + y) * 32, Y + (x - y) * 16 - z * 39.1918];
  n.fillStyle = 'rgb(128,238,10)'; n.fillRect(0, 0, W, H);
  const tahk = (p, l, nc) => { for (const [g, f] of [[v, l], [n, nc]]) { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fillStyle = f; g.fill(); } v.strokeStyle = 'rgba(0,0,0,.45)'; v.lineWidth = 1; v.stroke(); };
  const ymar = (tee, l1, l2, x0, x1, y0, y1) => { let q = v.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, l1); q.addColorStop(1, l2); v.beginPath(); tee(v); v.fillStyle = q; v.fill(); n.save(); n.beginPath(); tee(n); n.clip(); n.fillStyle = '#000'; n.fillRect(0, 0, W, H); n.globalCompositeOperation = 'lighter'; q = n.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, 'rgb(20,0,8)'); q.addColorStop(1, 'rgb(236,0,8)'); n.fillStyle = q; n.fillRect(0, 0, W, H); q = n.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgb(0,226,0)'); q.addColorStop(1, 'rgb(0,70,0)'); n.fillStyle = q; n.fillRect(0, 0, W, H); n.restore(); };
  if (!lame) { const q = v.createRadialGradient(X, Y, 1, X, Y, wm * 34 + 4); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(1, 'rgba(0,0,0,0)'); v.save(); v.translate(0, Y); v.scale(1, .5); v.translate(0, -Y); v.fillStyle = q; v.fillRect(0, Y - W, W, W * 2); v.restore(); }
  if (inim) { ymar(c => { c.ellipse(X, Y - 25, 11, 26, 0, 0, 7); }, varv(34), varv(18), X - 11, X + 11, Y - 52, Y); ymar(c => { c.arc(X, Y - 58, 7.5, 0, 7); }, 'hsl(24,34%,52%)', 'hsl(24,30%,34%)', X - 8, X + 8, Y - 66, Y - 50); }
  else if (puu) { ymar(c => { c.rect(X - r * 24, Y - h * 24, r * 48, h * 24 + 2); }, varv(20), varv(14), X - r * 24, X + r * 24, Y - h * 24, Y); const w = wm * 32; for (let i = 0; i < (d.b ? 4 : 3); i++) { const t = i / (d.b ? 4 : 3), y = Y - h * 39.2 * (.30 + t * .56), q = w * (1 - t * .62); if (d.b) ymar(c => { c.moveTo(X, y - h * 13); c.lineTo(X + q, y + 6); c.quadraticCurveTo(X, y + 15, X - q, y + 6); c.closePath(); }, 'hsl(120,18%,' + (22 + i * 3) + '%)', 'hsl(130,20%,13%)', X - q, X + q, y - h * 13, y + 12); else ymar(c => { c.ellipse(X + (i - 1) * w * .22, y, q * .8, h * 8.5, 0, 0, 7); }, 'hsl(42,42%,34%)', 'hsl(36,38%,18%)', X - q, X + q, y - h * 9, y + h * 9); } }
  else if (a || lame) { const x = (a ? a[0] : r * 2 || .7) / 2, y = (a ? a[1] : r * 2 || .7) / 2, z = lame ? .02 : h; tahk([I(-x, -y, z), I(x, -y, z), I(x, -y, 0), I(-x, -y, 0)], varv(24), 'rgb(38,83,10)'); tahk([I(x, -y, z), I(x, y, z), I(x, y, 0), I(x, -y, 0)], varv(30), 'rgb(218,83,10)'); tahk([I(-x, -y, z), I(x, -y, z), I(x, y, z), I(-x, y, z)], varv(38), 'rgb(128,238,10)'); }
  else { const w = Math.max(r, .12) * 45; ymar(c => { c.moveTo(X - w, Y - h * 39); c.lineTo(X - w, Y); c.ellipse(X, Y, w, w * .5, 0, Math.PI, 0, true); c.lineTo(X + w, Y - h * 39); c.closePath(); }, varv(32), varv(22), X - w, X + w, Y - h * 39, Y + w); v.beginPath(); v.ellipse(X, Y - h * 39, w, w * .5, 0, 0, 7); v.fillStyle = varv(40); v.fill(); n.beginPath(); n.ellipse(X, Y - h * 39, w, w * .5, 0, 0, 7); n.fillStyle = 'rgb(128,238,10)'; n.fill(); }
  v.font = '600 9px system-ui, sans-serif'; v.textAlign = 'center'; v.lineWidth = 2.5; v.strokeStyle = 'rgba(0,0,0,.8)'; v.fillStyle = '#e9dfc8'; const ty = inim ? Y - 24 : Math.max(12, Y - h * 19); if (G.location && G.location.protocol === 'file:') { v.strokeText(nimi, X, ty, W); v.fillText(nimi, X, ty, W); }      // nimi ainult arendajale
  return { v: V, n: N, w: W, h: H, ox: -X, oy: -Y };
};
/* ---------- Leid maas, kui ikooni ei ole: taalrid, joogipudel või pamp. Tihedus 2, tagastab samad väljad mis asenduskuju ---------- */
T.leid = liik => {
  const S = 2, V = document.createElement('canvas'), N = document.createElement('canvas'), W = V.width = N.width = 44 * S, H = V.height = N.height = 36 * S, v = V.getContext('2d'), n = N.getContext('2d'), rnd = R.juhus('leid' + liik); n.fillStyle = 'rgb(128,220,20)'; n.fillRect(0, 0, W, H); v.scale(S, S); n.scale(S, S);
  const ymar = (x, y, rx, ry, c1, c2, laik) => { let g = v.createLinearGradient(x, y - ry, x, y + ry); g.addColorStop(0, c1); g.addColorStop(1, c2); v.beginPath(); v.ellipse(x, y, rx, ry, 0, 0, 7); v.fillStyle = g; v.fill(); n.save(); n.beginPath(); n.ellipse(x, y, rx, ry, 0, 0, 7); n.clip(); n.fillStyle = '#000'; n.fillRect(0, 0, 44, 36); n.globalCompositeOperation = 'lighter'; g = n.createLinearGradient(x - rx, 0, x + rx, 0); g.addColorStop(0, 'rgb(20,0,' + laik + ')'); g.addColorStop(1, 'rgb(236,0,' + laik + ')'); n.fillStyle = g; n.fillRect(0, 0, 44, 36); g = n.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, 'rgb(0,240,0)'); g.addColorStop(1, 'rgb(0,70,0)'); n.fillStyle = g; n.fillRect(0, 0, 44, 36); n.restore(); };
  if (/^taaler/.test(liik)) { const m = [4, 9, 18][(+liik.slice(6) || 1) - 1]; const k = []; for (let i = 0; i < m; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * (5 + m * .55); k.push([22 + Math.cos(a) * r, 26 + Math.sin(a) * r * .5 - (m > 6 ? Math.max(0, 1 - r / 12) * m * .35 : 0)]); } k.sort((a, b) => a[1] - b[1]); for (const [x, y] of k) { v.fillStyle = 'rgba(30,20,8,.55)'; v.beginPath(); v.ellipse(x, y + 1.6, 4.4, 2.6, 0, 0, 7); v.fill(); ymar(x, y, 4.2, 2.4, '#d9c9a0', '#8d7a4c', 200); v.strokeStyle = 'rgba(60,46,20,.7)'; v.lineWidth = .6; v.beginPath(); v.ellipse(x, y, 2.6, 1.4, 0, 0, 7); v.stroke(); } }
  else if (/^jook/.test(liik)) { const c = /vagi/.test(liik) ? ['#5f8fe0', '#1b2f66'] : ['#d2452f', '#5c1009']; ymar(22, 24, 6.6, 7.4, c[0], c[1], 210); v.fillStyle = 'rgba(255,255,255,.35)'; v.beginPath(); v.ellipse(19.6, 21.5, 1.4, 3, .3, 0, 7); v.fill(); v.fillStyle = '#3c4a44'; v.fillRect(20, 12.5, 4, 5); v.fillStyle = '#6d4a2b'; v.fillRect(19.6, 9.6, 4.8, 3.6); }
  else { ymar(22, 25, 10, 7.6, '#8a7456', '#43331f', 12); ymar(22, 16.4, 3.4, 2.6, '#7c6749', '#4a3a26', 12); v.strokeStyle = '#2b2013'; v.lineWidth = 1.4; v.beginPath(); v.moveTo(18.6, 18.6); v.quadraticCurveTo(22, 20.2, 25.4, 18.6); v.stroke(); }
  return { v: V, n: N, w: 44, h: 36, ox: -22, oy: -30 };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
