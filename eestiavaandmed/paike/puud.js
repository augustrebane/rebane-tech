// Puude kõrgus Maa- ja Ruumiameti maakatte kõrgusmudelist: iga 5 × 5 m ruudu keskmine kõrgus maapinnast, mõõdetud lennukilt. Mudelis on ka majad, need jätame välja
const RUUT = 5, PALA = 500, NR = PALA / RUUT, PUU_ALATES = 2.5, PUU_RAADIUS = 2.9;
const PUUD_URL = 'https://teenus.maaamet.ee/ows/wcs-dsm?service=WCS&version=2.0.1&request=GetCoverage&coverageid=ndsm-5&format=image/tiff', PUUD_ALA = [365000, 6375000, 740000, 6635000];
/** Palad: „x,y“ → kõrgused (NR × NR ruutu, esimene rida on põhjas) või null, kuni pala on tulekul. */
const puupalad = new Map(), majakatus = new Map(); let puud = { n: 0, x: new Float32Array(0), y: new Float32Array(0), h: new Float32Array(0), r: new Float32Array(0) };

/** Loeb pakkimata TIFF-i, kus iga ruudu kõrgus on üks 32-bitine arv. */
function loeTiff(b) {
  const v = new DataView(b), le = v.getUint16(0) === 0x4949, u16 = o => v.getUint16(o, le), u32 = o => v.getUint32(o, le); if (!le && v.getUint16(0) !== 0x4d4d || u16(2) !== 42) throw Error('puude andmed ei ole TIFF');
  const T = {}, p = u32(4); for (let i = 0, n = u16(p); i < n; i++) { const o = p + 2 + i * 12, liik = u16(o + 2), arv = u32(o + 4), s = liik === 3 ? 2 : liik === 4 ? 4 : 0; if (!s) continue; const a = arv * s > 4 ? u32(o + 8) : o + 8; T[u16(o)] = Array.from({ length: arv }, (_, k) => s === 2 ? u16(a + 2 * k) : u32(a + 4 * k)); }
  const w = T[256][0], h = T[257][0], read = T[278]?.[0] || h; if ((T[259]?.[0] || 1) !== 1 || T[258][0] !== 32 || !T[273]) throw Error('puude andmete kuju on muutunud');
  const H = new Float32Array(w * h); T[273].forEach((o, k) => { for (let i = 0, n = Math.min(read, h - k * read) * w; i < n; i++) { const a = v.getFloat32(o + 4 * i, le); H[k * read * w + i] = a > 0 && a < 60 ? a : 0; } }); return { w, h, H };
}
/** Laeb ala puuduvad palad ühe päringuga; b on [lääs, lõuna, ida, põhi] kraadides. Annab teada, kas midagi tuli juurde. */
async function laePuud(b) {
  const N = [[b[0], b[1]], [b[0], b[3]], [b[2], b[1]], [b[2], b[3]]].map(p => LEST.xy(...p)), ots = (k, f) => f(...N.map(p => p[k])), lahter = v => Math.floor(v / PALA), kx = lahter((ots(0, Math.min) + ots(0, Math.max)) / 2), ky = lahter((ots(1, Math.min) + ots(1, Math.max)) / 2);
  let P = []; for (let x = lahter(ots(0, Math.min)); x <= lahter(ots(0, Math.max)); x++) for (let y = lahter(ots(1, Math.min)); y <= lahter(ots(1, Math.max)); y++) if (!puupalad.has(`${x},${y}`) && x * PALA >= PUUD_ALA[0] && y * PALA >= PUUD_ALA[1] && (x + 1) * PALA <= PUUD_ALA[2] && (y + 1) * PALA <= PUUD_ALA[3]) P.push([x, y]);
  P = P.sort((p, q) => Math.hypot(p[0] - kx, p[1] - ky) - Math.hypot(q[0] - kx, q[1] - ky)).slice(0, 48); if (!P.length) return false; for (const p of P) puupalad.set(p.join(), null);
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), x1 = Math.max(...xs) + 1, y1 = Math.max(...ys) + 1, k0 = K0;
  try {
    const r = await fetch(`${PUUD_URL}&subset=x(${x0 * PALA},${x1 * PALA})&subset=y(${y0 * PALA},${y1 * PALA})`, { signal: AbortSignal.timeout(20000), referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error(r.status); const { w, h, H } = loeTiff(await r.arrayBuffer()); if (w !== (x1 - x0) * NR || h !== (y1 - y0) * NR) throw Error('puude andmete suurus ei klapi'); if (k0 !== K0) return false;
    for (const [x, y] of P) { const A = new Float32Array(NR * NR), dx = (x - x0) * NR, dy = (y1 - 1 - y) * NR; for (let i = 0; i < NR; i++) A.set(H.subarray((dy + i) * w + dx, (dy + i) * w + dx + NR), i * NR); puupalad.set(`${x},${y}`, { x, y, H: A }); } return true;
  } catch (e) { if (k0 === K0) for (const p of P) if (!puupalad.get(p.join())) puupalad.delete(p.join()); throw e; }
}
const ruuduks = (x, y) => Math.floor(x / RUUT) * 4e6 + Math.floor(y / RUUT);
/** Jätab meelde, millistel ruutudel on maja: seal loeb puuks alles see, mis on majast tublisti kõrgem. Räästas ja seina serv tõstavad ka kõrvalruudu keskmist. */
function katused() {
  for (const a of majad.values()) { if (a.katus) continue; a.katus = true; for (const o of a.lest) {
    const r = o[0], X = r.map(c => c[0]), Y = r.map(c => c[1]), piirid = [Math.min(...X) - 7, Math.min(...Y) - 7, Math.max(...X) + 7, Math.max(...Y) + 7].map(v => Math.floor(v / RUUT));
    for (let i = piirid[0]; i <= piirid[2]; i++) for (let j = piirid[1]; j <= piirid[3]; j++) { const x = (i + .5) * RUUT, y = (j + .5) * RUUT, sees = ringis(r, x, y) && !o.slice(1).some(q => ringis(q, x, y)), d = sees ? 0 : sein(x, y, [{ osad: [o] }])[0]; if (d > 6) continue; const k = ruuduks(x, y), h = sees ? a.teada ? a.h + 5 : 99 : d < 4 ? a.h + 3 : a.h * .3; if (h > (majakatus.get(k) || 0)) majakatus.set(k, h); }
  } }
}
/** Puu täpset kohta 5 m ruudu sees mõõdetud ei ole: väike kindel nihe (kuni 0,8 m) hoiab puud sirgetest ridadest eemal. */
const juhus = (i, j) => { const f = (a, b) => { const v = Math.sin(i * a + j * b) * 43758.5453; return (v - Math.floor(v) - .5) * .32; }; return [f(12.9898, 78.233), f(39.346, 11.135)]; };
/** Kas ruut on ümbruse kõrgeim (sinna joonistame puu võra) ja mitmel naaberruudul on samuti puud. */
function ladvas(H, i, j, h) { let latv = true, n = 0; for (let y = Math.max(0, j - 1); y <= Math.min(NR - 1, j + 1); y++) for (let x = Math.max(0, i - 1); x <= Math.min(NR - 1, i + 1); x++) { if (x === i && y === j) continue; const v = H[y * NR + x]; if (v > h + 1) latv = false; if (v >= PUU_ALATES) n++; } return [latv, n]; }
/** Kõik puudega ruudud ühes loendis, meetrites keskpunkti ümber. Pala on nii väike, et nurkade vahel piisab ühtlasest jaotusest. */
function puudeks() {
  katused(); const X = [], Y = [], Z = [], V = [], ROW = Array.from({ length: 122 }, () => []);
  for (const p of puupalad.values()) { if (!p) continue; const nurk = (i, j) => meetrid(...LEST.ll((p.x + i) * PALA, (p.y + j) * PALA)), a = nurk(0, 0), b = nurk(1, 0), c = nurk(0, 1), d = nurk(1, 1);
    for (let j = 0; j < NR; j++) for (let i = 0; i < NR; i++) { const h = p.H[j * NR + i]; if (h < PUU_ALATES) continue; const r = juhus(p.x * NR + i, p.y * NR + j), u = (i + .5 + r[0]) / NR, v = 1 - (j + .5 + r[1]) / NR; if (h <= (majakatus.get(ruuduks((p.x + u) * PALA, (p.y + v) * PALA)) || 0)) continue; const k = [(1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]; X.push(k[0] * a[0] + k[1] * b[0] + k[2] * c[0] + k[3] * d[0]); Y.push(k[0] * a[1] + k[1] * b[1] + k[2] * c[1] + k[3] * d[1]); const [latv, naabreid] = ladvas(p.H, i, j, h); V.push(latv ? Math.max(3.6, Math.min(2.8 + .2 * h, 3.6 + .4 * naabreid)) : -4.2); ROW[Math.min(60, h | 0) + (latv ? 61 : 0)].push(Z.push(h) - 1); } }
  const J = ROW.flat(); puud = { n: J.length, x: Float32Array.from(J, k => X[k]), y: Float32Array.from(J, k => Y[k]), h: Float32Array.from(J, k => Z[k]), r: Float32Array.from(J, k => V[k]) }; // enne lehestik, siis võrad madalamast kõrgemani
}
/** Puude silmapiir ühe punkti ümber: kui kõrgel (tangens) on igas suunas puu latv. Ruut, millel punkt ise seisab, jääb välja. */
function puudePiir(P, x, y, tase) {
  P.fill(0); const n = P.length, s = n / (2 * Math.PI), kaugel = 900 * 900;
  for (let i = 0; i < puud.n; i++) { const dx = puud.x[i] - x, dy = puud.y[i] - y, d2 = dx * dx + dy * dy, h = puud.h[i] - tase; if (h <= 0 || d2 > kaugel || d2 < 12) continue; const d = Math.sqrt(d2), t = h / d, k = Math.atan2(dx, dy) * s, r = Math.asin(Math.min(1, PUU_RAADIUS / d)) * s; for (let q = Math.ceil(k - r); q <= k + r; q++) { const m = (q % n + n) % n; if (t > P[m]) P[m] = t; } }
}
