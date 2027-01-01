// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti hinnad õhupallidel: mida kõrgemal pall, seda kallim on see kaup Eestis kui võrdluses oleval maal. Hinnatasemed failist euroopahinnad.json (tooriistad/avaandmed/maailm.py)
let HIND, AASTA, MITMUS = ['maius', 'jook', 'piim', 'puuvili', 'riided', 'koogivili', 'teravili', 'masin', 'kohvik', 'soit', 'elekter'], maa = 'EU', kaup = 'alko', KOHAD = {}, PAIGAD = {}, moot, L;      // HIND: {kaup: {riik: hinnatase}}, EU on Euroopa Liidu keskmine ehk 100
const KAUP = { alko: ['Alcohol', 'M10 2h4v5l2 3v11H8V10l2-3zM8 14h8'], maius: ['Sweets', 'M8 8a5.600 5.600 0 018 8 5.600 5.600 0 01-8-8M8 8L3 7l4-4zM16 16l5 1-4 4z'], jook: ['Soft drinks', 'M6 8h12l-1.500 13h-9zM12 8l2-6h3M7 13h10'], piim: ['Milk, cheese and eggs', 'M8 3h8v4l2 4v10H6V11l2-4zM8 7h8M6 11h12'], puuvili: ['Fruit', 'M12 8c-6-4-9 2-7 7s5 7 7 5c2 2 5 0 7-5s-1-11-7-7M12 8c0-3 1-5 4-6'], riided: ['Clothes', 'M8 3l-6 4 2.500 4.500L7 10v11h10V10l2.500 1.500L22 7l-6-4c-1 2.500-7 2.500-8 0'], koogivili: ['Vegetables', 'M14 9c-4-3-8 6-11 12 6-3 15-7 12-11zM14 9c0-4 2-6 4-7M15 10c4 0 6-2 7-4M14 9l5-4'], teravili: ['Bread and cereals', 'M5 21V11C2 9 3 4 8 4h8c5 0 6 5 3 7v10zM10 9v4M14 9v4'], masin: ['Home appliances', 'M5 3h14v18H5zM5 7h14M12 10a4 4 0 100 8 4 4 0 000-8'], liha: ['Meat', 'M13 3c6-1 10 5 6 10-3 4-7 2-9 4l-3 3-3-3 3-3c2-2 0-6 6-11'], auto: ['Buying a car', 'M3 16v-4l2.500-1 2-4.500h8l3 4.500 2.500 1v4zM7 14a2 2 0 100 4 2 2 0 000-4M17 14a2 2 0 100 4 2 2 0 000-4'], kohvik: ['Restaurants and hotels', 'M6 3v7a2.500 2.500 0 005 0V3M8.500 3v18M17 21V3c-3 2-4 6-3 10h3'], kytus: ['Motor fuel', 'M4 21V4h9v17zM4 10h9M13 12h3v6a2 2 0 004 0V9l-3-4'], soit: ['Travel tickets', 'M4 4h16v13H4zM4 11h16M7 17v3M17 17v3M7.500 14h1M15.500 14h1'], elekter: ['Electricity and heating', 'M13 2L5 14h6l-1 8 8-12h-6z'] };
const MAAD = ['EU', 'FI', 'LV', 'LT', 'SE', 'DE', 'PL'], HINNAD = { EU: 'EU average', FI: 'Price in Finland', LV: 'Price in Latvia', LT: 'Price in Lithuania', SE: 'Price in Sweden', DE: 'Price in Germany', PL: 'Price in Poland' }, MARK = {};
/** Mitu protsenti on kaup Eestis kallim (pluss) või odavam (miinus). */
const vahe = k => Math.round(100 * HIND[k].EE / HIND[k][maa]) - 100, pluss = p => `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`;

function naita() {
  const p = vahe(kaup), kus = maa === 'EU' ? 'the EU average' : RIIGIS[maa], J = Object.keys(KAUP).sort((a, b) => vahe(b) - vahe(a));
  $('pealkiri').textContent = p ? `${KAUP[kaup][0]}: ${Math.abs(p)}% ${p > 0 ? 'more expensive' : 'cheaper'} in Estonia than ${kus}` : `${KAUP[kaup][0]}: the same price in Estonia as ${kus}`;
  $('alapealkiri').textContent = 'The higher a balloon flies, the more expensive the goods are in Estonia. Goods below the line are cheaper in Estonia. Tap a balloon.';
  sisuks(`${valik('m', MAAD.map(k => [k, k === 'EU' ? 'EU average' : RIIGID[k]]), maa, 'Compare with')}<h2>How do prices in Estonia compare with ${kus}? <small>In ${AASTA}; a minus sign means cheaper in Estonia</small></h2>${tulbaread(J.map(k => [Math.abs(vahe(k)), `<em class="${vahe(k) < 0 ? 'odav' : ''}"></em>${KAUP[k][0]}`, pluss(vahe(k)), k]), 'g', kaup)}`);
  L.nimi(`Balloons show the prices of ${Object.keys(KAUP).length} kinds of goods. ${$('pealkiri').textContent}.`); L.uuesti();
}

/* Joonis */
const SININE = ['#6f9fee', '#4b78cc'], ORANZ = ['#f08748', '#d4611f'], HALL = ['#c9d2f3', '#9fadde'];
/** Otsib pallidele kohad nii, et nad üksteist ei kataks: kõrgus on paigas, nihkub ainult küljele. `lubja` on keskmise joone sildi kast. */
function sea(Q, r, m, R, Y, silti) {
  const n = m ? 17 : 21, X = [...Array(n)].map((_, i) => r.x + R * (m ? 1.6 : 1.9) + (r.w - R * (m ? 3.2 : 3.8)) * i / (n - 1)), w = R * (m ? 1.25 : 1.75), yla = R * 1.15, alla = R * (m ? 2.55 : 3.1), y = Q.map(q => Y(q[1])); let s = 7, parim = [Infinity]; const juhus = () => (s = s * 16807 % 2147483647) / 2147483647;
  const kulu = (i, x, P) => { let h = 0; const v = (a, b, d, e) => { const u = Math.min(x + w, d) - Math.max(x - w, a), t = Math.min(y[i] + alla, e) - Math.max(y[i] - yla, b); return u > 0 && t > 0 ? u * t + 40 : 0; }; h += 2 * v(...silti); P.forEach((o, j) => { if (j !== i && o != null) h += v(o - w, y[j] - yla, o + w, y[j] + alla) + Math.max(0, R * 4.5 - Math.hypot(o - x, y[j] - y[i])) * .25; }); return h; };
  const vali = (i, P, algus) => { let b = [algus ? Infinity : kulu(i, P[i], P), P[i]]; for (const x of X) { const h = kulu(i, x, P) + (algus ? juhus() : 0); if (h < b[0] - .01) b = [h, x]; } P[i] = b[1]; };
  for (let g = 0; g < 14; g++) { const P = Q.map(() => null); for (const i of Q.map((_, i) => [juhus(), i]).sort((a, b) => a[0] - b[0])) vali(i[1], P, true); for (let u = 0; u < 5; u++) Q.forEach((_, i) => vali(i, P)); const S = P.reduce((a, x, i) => a + kulu(i, x, P), 0); if (S < parim[0]) parim = [S, P]; }
  return Object.fromEntries(Q.map((q, i) => [q[0], parim[1][i]]));
}
function pall(x, y, R, k, p, on, m) {
  const [v, tume] = p > 0 ? ORANZ : p < 0 ? SININE : HALL; c.strokeStyle = 'rgba(243,246,255,.75)'; c.lineWidth = 1; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x + s * R * .42, y + R * .86); c.lineTo(x + s * R * .2, y + R * 1.42); } c.stroke(); kast(x - R * .26, y + R * 1.4, R * .52, R * .36, R * .08, '#8a5b35');
  const K = new Path2D; K.moveTo(x - R * .38, y + R); K.bezierCurveTo(x - R * .75, y + R * .6, x - R, y + R * .35, x - R, y - R * .05); K.arc(x, y - R * .05, R, Math.PI, 0); K.bezierCurveTo(x + R, y + R * .35, x + R * .75, y + R * .6, x + R * .38, y + R); K.closePath(); c.fillStyle = v; c.fill(K);
  c.save(); c.clip(K); c.fillStyle = tume; c.globalAlpha = .55; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * R * .78, y, R * .3, R * 1.2, 0, 0, 7); c.fill(); } c.restore(); c.lineWidth = on ? m ? 2.4 : 3.4 : .8; c.strokeStyle = on ? '#fff' : 'rgba(255,255,255,.4)'; c.stroke(K);
  const s = R * 1.1 / 24; c.save(); c.translate(x - 12 * s, y - R * .06 - 12 * s); c.scale(s, s); c.strokeStyle = '#fff'; c.lineWidth = on ? 1.9 : 2.1; c.lineJoin = c.lineCap = 'round'; c.stroke(MARK[k] ||= new Path2D(KAUP[k][1])); c.restore();
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#141c56', '#4a4f9e', '#a9809f'], false); if (!HIND) return;
  const R = m ? 17.5 : Math.min(34, r.h * .046), Q = Object.keys(KAUP).map(k => [k, vahe(k)]), a = Math.min(-9, ...Q.map(q => q[1])), b = Math.max(12, ...Q.map(q => q[1])), y0 = r.y + R + 34, y1 = r.y + r.h - R * 2.1 - (m ? 2 : 14), lo = lahene(naita, 'lo', a, .14), hi = lahene(naita, 'hi', b, .14), Y = v => y1 + (y0 - y1) * (v - lo) / (hi - lo), z = Y(0);
  hele(r.x + r.w / 2, z, r.w * .7, '#ffd0a6', .14); c.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 7; i++) { const x = (i * 233 + t * .004 * (1 + i % 2)) % (W + 240) - 120, y = r.y + i * 97 % 100 / 100 * r.h, w = m ? 46 : 100; c.beginPath(); for (const [u, v, s] of [[0, 0, .5], [.45, -.12, .62], [-.45, .05, .42], [.9, .06, .4]]) { c.moveTo(x + u * w + s * w * .6, y + v * w); c.arc(x + u * w, y + v * w, s * w * .6, 0, 7); } c.fill(); }
  const kk = m ? 13 : 17, w0 = laius(HINNAD[maa], kk, 800), v = [maa, W, H, ...[r.x, r.y, r.w, r.h].map(Math.round)].join(); if (moot !== v) { moot = v; const paik = q => y1 + (y0 - y1) * (q - a) / (b - a), y = paik(0); PAIGAD = sea(Q, r, m, R, paik, [r.x + r.w - w0 - (m ? 6 : 20), y - kk * 1.4, r.x + r.w, y - 1]); }
  KOHAD = {}; for (const [k, p] of Q) KOHAD[k] = [lahene(naita, 'x' + k, PAIGAD[k], .12), Y(lahene(naita, 'p' + k, p)) + (rahulik.matches ? 0 : Math.sin(t / 900 + PAIGAD[k]) * 2)];
  // Sildid: telefonis ainult protsent ja seegi siis, kui ruumi on. Rida on [tekst, x, y, suurus, paksus]
  const S = [], read = [], P = Object.entries(KOHAD).map(([k, [x, y]]) => [k, [x - R * .95, y - R, x + R * .95, y + R]]), aar = '#2a3170';
  for (const [k, p] of Q) if (k !== kaup) { const [x, y] = KOHAD[k]; if (m) { const w = laius(pluss(p), 12) / 2, q = [x - w, y + R * 2.42 - 10, x + w, y + R * 2.42 + 2]; if (r.h < 265 || !vabaKoht(S, q, 0) || !vabaKoht(P.filter(o => o[0] !== k).map(o => o[1]), q, 0)) continue; S.push(q); read.push([pluss(p), x, q[3] - 2, 12, 700]); } else read.push([KAUP[k][0], x, y + R * 2.28, 13, 700], [pluss(p), x, y + R * 2.28 + 16, 14, 800]); }
  // Keskmise joon jätab siltide kohale vahe
  const augud = read.filter(q => z > q[2] - q[3] - 1 && z < q[2] + 5).map(([T, x, , k, p]) => { const w = laius(T, k, p) / 2 + 6; return [x - w, x + w]; }).sort((a, b) => a[0] - b[0]); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = m ? 1.6 : 2.4; c.setLineDash(m ? [5, 5] : [9, 8]); c.beginPath(); let algus = m ? 0 : r.x; for (const [a, b] of [...augud, [W, W]]) { if (a > algus) { c.moveTo(algus, z); c.lineTo(a, z); } algus = Math.max(algus, b); } c.stroke(); c.setLineDash([]);
  for (const [k, p] of [...Q.filter(q => q[0] !== kaup), Q.find(q => q[0] === kaup)]) pall(...KOHAD[k], k === kaup ? R * 1.2 : R, k, p, k === kaup, m); for (const [T, x, y, k, p] of read) silt(T, x, y, { k, p, s: aar, l: m ? 3 : 4 });
  const jy = z - (m ? 6 : 9); silt(HINNAD[maa], r.x + r.w - (m ? 4 : 16), jy, { k: kk, j: 'right', p: 800, s: aar });
  const [gx, gy] = KOHAD[kaup], T = `${KAUP[kaup][0]} ${pluss(vahe(kaup))}`, k = m ? 14 : 20, w = laius(T, k, 800) / 2 + 8, x = piir(r.x + w, r.x + r.w - w, gx), yy = gy - R * 1.26 - (m ? 8 : 12), y = vabaKoht([[r.x + r.w - w0 - 20, jy - kk, r.x + r.w, jy + 4]], [x - w, yy - k, x + w, yy + k * .4]) ? yy : gy + R * 2.16 + k * 1.1; kast(x - w, y - k * 1.02, w * 2, k * 1.42, k * .5, 'rgba(16,22,58,.94)'); kiri(T, x, y, k, '#fff', 800);
}
const kellel = (x, y) => Object.entries(KOHAD).map(([k, q]) => [Math.hypot(q[0] - x, q[1] - y), k]).sort((a, b) => a[0] - b[0]).find(q => q[0] < 36)?.[1];
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('euroopahinnad'); } catch (e) { return viga($('info'), e); }
  HIND = Object.fromEntries(a.read); AASTA = a.kuni; const vali = k => { kaup = k; naita(); }; L = lava(joonista, { klops: (x, y) => { const k = kellel(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!kellel(e.clientX, e.clientY))); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-m], [data-g]'); if (!b) return; if (b.dataset.g) return vali(b.dataset.g); maa = b.dataset.m; naita(); };
})();
