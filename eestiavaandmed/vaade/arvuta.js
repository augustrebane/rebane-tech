// Vaateväli ühest punktist: töötab taustal (Worker), et leht ei hanguks. Kõrgused Mapterhornist failiga yhis/maastik.js.
// Lähedal on ruudustik tihe, kaugel hõre. Maakera kumerus ja valguse murdumine (0,13) on sees.
/* global korgusvork, mercX, mercY */
const MR = 6371008.8, KUMER = .87 / (2 * MR), SUUNDI = 2048, KIHTE = 18, KIHIPIIR = Array.from({ length: KIHTE }, (_, i) => i < KIHTE - 1 ? 300 * 1.38 ** i : 1e9), KIHIKAUGUS = KIHIPIIR.map((_, i) => 255 * 1.38 ** i), KR = Math.PI / 180;
const SAMMUD = (R, r0 = 12, k = .0055) => { const L = []; for (let r = r0; r < R; r += Math.max(12, r * k)) L.push(r); return L; };
/** Koht suunas `a` (radiaanides põhjast) ja kaugusel `r`: Mercatori x, y. */
function siht(lon, lat) { const s = Math.sin(lat * KR), c = Math.cos(lat * KR); return (a, r) => { const d = r / MR, sd = Math.sin(d), cd = Math.cos(d), p = s * cd + c * sd * Math.cos(a); return [(lon + Math.atan2(Math.sin(a) * sd * c, cd - s * p) / KR + 180) / 360, .5 - Math.atanh(p) / (2 * Math.PI)]; }; }
const vahe = (lo1, la1, lo2, la2) => { const a = Math.sin((la2 - la1) * KR / 2) ** 2 + Math.cos(la1 * KR) * Math.cos(la2 * KR) * Math.sin((lo2 - lo1) * KR / 2) ** 2; return 2 * MR * Math.asin(Math.sqrt(a)); };
const suund = (lo1, la1, lo2, la2) => { const d = (lo2 - lo1) * KR, a = la1 * KR, b = la2 * KR; return (Math.atan2(Math.sin(d) * Math.cos(b), Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(d)) + 2 * Math.PI) % (2 * Math.PI); };
const lugeja = V => (x, y) => { // kõrgus sujuvalt nelja naabri vahelt, kõige tihedamast ruudustikust, kuhu koht jääb
  for (const { H, n, X, Y, w } of V) { const fx = (x - X) / w * n - .5, fy = (y - Y) / w * n - .5; if (fx < 0 || fy < 0 || fx >= n - 1 || fy >= n - 1) continue; const i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, q = j * n + i; return (H[q] * (1 - a) + H[q + 1] * a) * (1 - b) + (H[q + n] * (1 - a) + H[q + n + 1] * a) * b; } return 0;
};
/** Silub tabeli suuna ja kauguse järgi, muidu on üksikud täpid kaardil teralised. */
function pehmeks(P, M) {
  const A = new Uint8Array(P.length), w = [1, 3, 4, 3, 1]; for (let q = 0; q < M; q++) for (let k = 0; k < SUUNDI; k++) { let s = 6; for (let i = -2; i < 3; i++) s += w[i + 2] * P[q * SUUNDI + (k + i + SUUNDI) % SUUNDI]; A[q * SUUNDI + k] = s / 12; }
  for (let q = 0; q < M; q++) for (let k = 0; k < SUUNDI; k++) { let s = 6; for (let i = -2; i < 3; i++) s += w[i + 2] * A[Math.max(0, Math.min(M - 1, q + i)) * SUUNDI + k]; P[q * SUUNDI + k] = s / 12; }
}
async function arvuta({ lon, lat, silm, ulatus, kohad }) {
  // Kaugem ruudustik ei pea olema suurem, kui sellelt kõrguselt üldse näha võib: silmapiirini ja sealt veel 320 m mäeni
  const V = [await korgusvork(lon, lat, 3000, 300)], maa = Math.max(0, lugeja(V)(mercX(lon), mercY(lat))), S = maa + silm, R = Math.min(ulatus, 3570 * 1.075 * (Math.sqrt(S) + Math.sqrt(320)));
  const [keskmine, kauge] = await Promise.all([korgusvork(lon, lat, 28000, 700), korgusvork(lon, lat, 2 * R / .985, 1200)]); V.push(keskmine, kauge);
  const h = lugeja(V), kuhu = siht(lon, lat), D = SAMMUD(R), M = D.length, pilt = new Uint8Array(SUUNDI * M), kaugeim = new Float32Array(SUUNDI), kihid = new Float32Array(SUUNDI * KIHTE).fill(-9), vett = new Int32Array(SUUNDI * KIHTE); // kihid: silmapiiri kõrgus (tangens) igas suunas kauguse kaupa, ringivaate jaoks
  // Iga suuna ja kauguse kohta: kui kõrge asi peab seal maapinnal olema, et teda näeks (0 = maapind ise paistab)
  for (let k = 0; k < SUUNDI; k++) { const a = k / SUUNDI * 2 * Math.PI; let mx = -1e9, b = 0; for (let q = 0; q < M; q++) { const r = D[q], [x, y] = kuhu(a, r), z = h(x, y), t = (z - r * r * KUMER - S) / r, puudu = Math.max(0, (mx - t) * r); if (puudu <= 1.7) kaugeim[k] = r; pilt[q * SUUNDI + k] = Math.max(0, 255 - puudu * 8); if (r > KIHIPIIR[b]) b++; const n = b * SUUNDI + k; if (t > kihid[n]) kihid[n] = t; if (puudu <= 1.7) vett[n] += Math.abs(z) < .4 ? 1 : -1; if (t > mx) mx = t; } }
  pehmeks(pilt, M);
  // Kaugeim koht: üksik piksel ei loe, vaade peab ulatuma nii kaugele vähemalt poole kraadi laiuselt
  let kaugus = 0, kuhupoole = 0; for (let k = 0; k < SUUNDI; k++) { const v = Math.min(kaugeim[k], kaugeim[(k + 1) % SUUNDI], kaugeim[(k + 2) % SUUNDI]); if (v > kaugus) { kaugus = v; kuhupoole = (k + 1) / SUUNDI * 360; } }
  const jrk = Float32Array.from(kaugeim).sort(), tavaline = jrk[SUUNDI >> 1], kuni = jrk[Math.floor(SUUNDI * .9)]; // `kuni`: nii kaugele näeb vähemalt kümnendikus suundadest
  /** Kui kõrge peab kohas olev asi olema, et tema tipp paistaks. */
  const vaja = (lo, la) => { const d = vahe(lon, lat, lo, la), a = suund(lon, lat, lo, la); let mx = -1e9; for (let r = 12; r < d - Math.min(400, d * .02); r += Math.max(12, r * .004)) { const [x, y] = kuhu(a, r), t = (h(x, y) - r * r * KUMER - S) / r; if (t > mx) mx = t; } return [d, a / KR, (mx * d) + S + d * d * KUMER - h(mercX(lo), mercY(la))]; };
  const paistab = kohad.map(([lo, la]) => { const d = vahe(lon, lat, lo, la); return d < 1000 || d > R ? null : vaja(lo, la); });
  return { pilt, kihid, meri: Uint8Array.from(vett, v => +(v > 0)), D, M, S, maa, R, kaugus, kuhupoole, tavaline, kuni, paistab };
}
if (typeof document === 'undefined') { // taustal: maastik.js tahab lõuendit, siin on selleks OffscreenCanvas
  self.document = { createElement: () => new OffscreenCanvas(1, 1) }; importScripts('../yhis/maastik.js' + self.location.search);
  onmessage = async e => { const { nr, ...k } = e.data; try { const r = await arvuta(k); postMessage({ nr, r }, [r.pilt.buffer]); } catch (v) { postMessage({ nr, viga: String(v?.message || v) }); } };
}
