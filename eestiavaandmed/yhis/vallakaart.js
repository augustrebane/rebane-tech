// Vallad, linnad ja maakonnad öisel lõuendikaardil: kujundid, vajutamine, lähivaade ja raske pildi vahemälu. Vajab alus.js, lava.js, tervis.js ja pind.js
/** VALD[i] = { n: nimi, mk: maakonna number (MKUJU järjekord: Harju, Hiiu, Ida-Viru …, nagu yhis/maakonnad.json), K: ringid, tee: kujund, x, y: sildi koht, pind }. Koordinaadid on kaardi ühikutes: pikkuskraad ja miinusmärgiga Mercatori laius. */
const VALD = [], MKUJU = [];
/** Riigi koordinaadid (L-EST97, meetrites) kaardi ühikuteks ja otse lõuendi punktiks. */
const yhikuks = (x, y) => { const [lo, la] = LEST.ll(x, y); return [lo, -laiuseks(la)]; }, lestis = (x, y) => punktiks(...LEST.ll(x, y));
/** Lõuendi punktist tagasi riigi koordinaatideks (meetrites). */
const maapunkt = (px, py) => LEST.xy((px - PIND.x) / PIND.s, (Math.atan(Math.exp((PIND.y - py) / PIND.s * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI);
/** Mitu lõuendi punkti on üks kilomeeter. */
const kilomeeter = () => PIND.s / 57.6;
const ringeSees = (R, x, y) => { let s = false; for (const P of R) for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };
const kujundiks = K => { const t = new Path2D(); for (const P of K) { P.forEach((p, i) => i ? t.lineTo(...p) : t.moveTo(...p)); t.closePath(); } return t; };
/** Kujundi number on esimene punkt ja edasi vahed, sadades meetrites (nagu rahvastik/piirid.json). */
const lahtikujund = q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push(yhikuks(36e4 + (x += q[i]) * 100, 637e4 + (y += q[i + 1]) * 100)); return o; };
const ringiPind = P => Math.abs(P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
/** Sildi koht: suurima tüki sees, servadest nii kaugel kui võimalik. */
function sildikoht(K) {
  const P = [...K].sort((a, b) => ringiPind(b) - ringiPind(a))[0], X = P.map(p => p[0]), Y = P.map(p => p[1]), a = Math.min(...X), b = Math.min(...Y), w = Math.max(...X) - a, h = Math.max(...Y) - b; let koht = P[0], parim = -1;
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) { const x = a + w * i / 12, y = b + h * j / 12; if (!ringeSees([P], x, y)) continue; let d = 1e9; for (const p of P) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - y) ** 2); if (d > parim) { parim = d; koht = [x, y]; } } return koht;
}
async function laeVallad() {
  const d = await hangi('../rahvastik/piirid.json');
  for (const [n, L] of Object.entries(d.k).sort((a, b) => a[0].localeCompare(b[0], 'et'))) { const K = L.map(lahtikujund), [x, y] = sildikoht(K); VALD.push({ n, mk: d.mk[n], K, tee: kujundiks(K), x, y, pind: K.reduce((s, P) => s + ringiPind(P), 0) }); }
  for (let i = 0; i < 15; i++) { const O = VALD.filter(v => v.mk === i), tee = new Path2D(); for (const v of O) tee.addPath(v.tee); MKUJU.push({ i, tee, O }); }
  return VALD;
}
/** Joonistab kaardi ühikutes; joone laius on `px(2)`, siis on see ekraanil 2 punkti. */
const kaardil = f => { c.save(); c.translate(PIND.x, PIND.y); c.scale(PIND.s, PIND.s); f(); c.restore(); }, px = n => n / PIND.s;
/** Mis vallas või linnas lõuendi punkt on: VALD kirje või undefined. */
const valdSiin = (x, y) => VALD.find(v => ringeSees(v.K, (x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s));
/** Naabrite maa ja rannad (yhis/naabrid.json), et Eesti ümbrus ei oleks tühi. `laeNaabrid(valmis)` korra, `joonistaNaabrid()` igal kaadril pärast joonistaPind() kutset. */
let NAABRID; const laeNaabrid = valmis => hangi('../yhis/naabrid.json').then(d => { NAABRID = kujundiks(d.map(lahtikujund)); valmis?.(); }, () => {}), joonistaNaabrid = () => NAABRID && vahele('naabrid', 0, () => kaardil(() => { c.lineJoin = 'round'; c.fillStyle = '#171e4d'; c.fill(NAABRID, 'evenodd'); c.strokeStyle = 'rgba(160,176,236,.34)'; c.lineWidth = px(MOB() ? .8 : 1.1); c.stroke(NAABRID); }));
/** Vaade läheneb pehmelt: `sihi([lääs, lõuna, ida, põhi])` või `sihi()` kogu Eesti jaoks; `liigub()` enne joonistaPind() kutset igal kaadril ütleb, kas pilt veel liigub. */
const KOGU_EESTI = [...PIND.eesti]; let SIHT = KOGU_EESTI, LAHTE = KOGU_EESTI, ALATES = -1e5; /** Kui inimene on kaarti ise liigutanud, ei hüppa see talle uut kohta valides käest: vaata SUUM.ankur. */
const sihi = (B = KOGU_EESTI) => { const A = SIHT, w = A[2] - A[0], k = (B[2] - B[0]) / w, lahi = E => E[2] - E[0] < (KOGU_EESTI[2] - KOGU_EESTI[0]) * .8, nihe = Math.max(Math.abs(B[0] + B[2] - A[0] - A[2]) / w, Math.abs(B[1] + B[3] - A[1] - A[3]) / (A[3] - A[1])) / 2; if (B.some((v, i) => Math.abs(v - A[i]) > 1e-6)) { LAHTE = [...PIND.eesti]; ALATES = performance.now(); } SIHT = B; if (SUUM.nihkes() && (lahi(A) || lahi(B)) && (k < .8 || k > 1.25 || nihe > .12)) SUUM.ankur(B, lahi(A) && lahi(B)); };
const liigub = () => { const E = PIND.eesti; if (E.every((v, i) => Math.abs(v - SIHT[i]) < 1e-4)) { PIND.eesti = [...SIHT]; return false; } const f = rahulik.matches ? 1 : piir(0, 1, (performance.now() - ALATES) / 1200), e = f * f * (3 - 2 * f); PIND.eesti = f === 1 ? [...SIHT] : LAHTE.map((v, i) => v + (SIHT[i] - v) * e); return true; };
/** Ruut ümber riigi koordinaatidega punkti, `r` meetrites. */
const ymbrus = (x, y, r) => { const a = LEST.ll(x - r, y - r), b = LEST.ll(x + r, y + r); return [a[0], a[1], b[0], b[1]]; };
/** Raske pilt joonistatakse korra eraldi lõuendile ja seda näidatakse, kuni `voti`, vaade või suurus muutub. */
const VAHELE = new Map(); function vahele(nimi, voti, f) {
  let q = VAHELE.get(nimi); const v = [voti, PIND.x.toFixed(1), PIND.y.toFixed(1), PIND.s.toFixed(2), c.canvas.width, c.canvas.height, !!PIND.pilt].join(), D = c.canvas.width / W;
  // Sõrmede all näitame vana pilti nihutatult ja joonistame uue nii tihti, kui seade jõuab
  if (!q) VAHELE.set(nimi, q = { K: document.createElement('canvas') }); if (q.v && q.v !== v && SUUM.kaib && q.voti === voti && q.K.width === c.canvas.width && q.K.height === c.canvas.height && performance.now() - q.aeg < q.kulus * 5) { const k = PIND.s / q.s; c.drawImage(q.K, PIND.x - q.x * k, PIND.y - q.y * k, W * k, H * k); return; }
  const t0 = performance.now(); if (q.v !== v) { q.v = v; q.voti = voti; q.x = PIND.x; q.y = PIND.y; q.s = PIND.s; q.K.width = c.canvas.width; q.K.height = c.canvas.height; const vana = c; c = q.K.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); try { f(); } finally { c = vana; } q.aeg = performance.now(); q.kulus = q.aeg - t0; } c.drawImage(q.K, 0, 0, W, H);
}
/** Suurendatud kaardil on valdade ja linnade nimed näha. Kutsuda pärast lehe enda silte; `on` on juba kirjas. */
const vallanimed = (on, alla = .35) => { if (SUUM.z < 2) return; const k = MOB() ? 12 : 14, u = vaba().y; KATE.push([W - 185, u - 4, W, u + 50]); /* nupu „Kogu Eesti“ koht */ for (const v of VALD) { if (v.n === on) continue; const x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s; if (x > 0 && x < W && y > 0 && y < H) pisisilt(v.n, x, y + k * alla, { k, v: '#e6ecff', s: '#0b0f2d', l: 3 }); } };
