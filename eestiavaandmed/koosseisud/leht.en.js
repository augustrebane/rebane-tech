// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Riigikogu koosseisud rühmapildina: 101 inimest lossi trepil, esile on tõstetud naised või uued liikmed, või seisavad kõik vanuse järgi reas. Fail koosseisud.json (tooriistad/avaandmed/parlament.py): [number, esimene päev, mil kõik kohad olid täidetud, naisi, uusi (null: võrrelda ei saa), [liikmeid vanuserühmas], keskmine vanus, liikmeid koosseisu jooksul, neist naisi]
let R, i, vaade = 'n', L, riba, moodu;
const KOHTI = 101, ROOMA = { 7: 'VII', 8: 'VIII', 9: 'IX', 10: 'X', 11: 'XI', 12: 'XII', 13: 'XIII', 14: 'XIV', 15: 'XV', 16: 'XVI', 17: 'XVII' }, VANUS = ['20–29', '30–39', '40–49', '50–59', '60–69', '70+'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const y = q => q[1].slice(0, 4), paev = q => `${+q[1].slice(8)} ${KUUL[+q[1].slice(5, 7) - 1]} ${y(q)}`, aastat = v => `${kymnendik(v)}`;
const VAADE = { n: { nupp: 'Women', pealkiri: 'Women at the start of the term <small>Out of 101 members</small>', v: q => q[2] }, u: { nupp: 'New', pealkiri: 'First time in the Riigikogu <small>New members at the start of the term, out of 101</small>', v: q => q[3] }, v: { nupp: 'Age', pealkiri: 'Average age <small>At the start of the term, in years</small>', v: q => q[5], t: q => kymnendik(q[5]) } };
/** Pealkiri ja alapealkiri koosseisu `q` kohta. */
const tekstid = (q, vaade) => [vaade === 'n' ? `In ${y(q)}, the Riigikogu started with ${q[2]} women and ${KOHTI - q[2]} men` : vaade === 'v' ? `In ${y(q)}, the average age of an MP was ${aastat(q[5])}` : q[3] === null ? `In ${y(q)}, the first Riigikogu since Estonia regained independence began work` : `In ${y(q)}, ${q[3]} of the 101 MPs were in the Riigikogu for the first time`, `Start of the ${ROOMA[q[0]]} Riigikogu, ${paev(q)}.${vaade === 'n' && q !== R[0] ? ` In ${y(R[0])} there were ${R[0][2]} women.` : ''}`];
function naita() {
  const q = R[i], V = VAADE[vaade]; [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(q, vaade);
  sisuks(`${valik('v', Object.entries(VAADE).map(([k, q]) => [k, q.nupp]), vaade, 'What the picture shows')}<h2>${V.pealkiri}</h2>${tulbaread(R.map((q, j) => [V.v(q) ?? 0, y(q), V.v(q) === null ? '–' : V.t?.(q) ?? `${V.v(q)}`, j]), 'k', i)}
    ${vaade === 'u' ? '<p class="mut">We do not compare the 1992 members with earlier ones: the previous Riigikogu sat before the war.</p>' : ''}<h2>Over the whole term <small>${ROOMA[q[0]]} Riigikogu, including substitute members${i === R.length - 1 ? ', so far' : ''}</small></h2>${faktid([['Members in all', `${q[6]}`], ['Of these, women', `${q[7]}`]])}`);
  L?.nimi(`A group photo on the castle steps; the 101 people are the 101 MPs. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
const SUVA = Array.from({ length: KOHTI }, (_, k) => [7, 13, 29, 41].map(a => (k * a * .61803 + a * .37) % 1)), RIDU = 6, JUUKSED = ['#3b2a26', '#5e4030', '#8a6240', '#c79a5e', '#b9b3c4', ''], seis = SUVA.map(() => ({}));
/** Kohad trepil: tagumine rida on üleval. Järjekord käib vasakult paremale, nii täitub pilt nagu mõõdulint. */
function trepil(r, m) {
  const N = [16, 17, 17, 17, 17, 17], w = Math.min(r.w, m ? 380 : 980), dx = w / 17.6, h = Math.min(dx * 2.5, r.h * (m ? .2 : .19)), dy = h * .66, x0 = r.x + r.w / 2, y0 = r.y + r.h - (m ? 8 : 26), P = [];
  N.forEach((n, j) => { for (let k = 0; k < n; k++) P.push([x0 + (k - (n - 1) / 2) * dx + (j % 2 ? dx * .22 : -dx * .22), y0 - (RIDU - 1 - j) * dy, j, h]); }); return { P: P.map((p, k) => [...p, k]).sort((a, b) => a[0] - b[0]), h, dy, y0, w, dx, x0 };
}
/** Vanuse järgi: iga rühm on oma tulbas. */
function tulpades(r, m, V) {
  const w = Math.min(r.w, m ? 380 : 980) / 6, x0 = r.x + r.w / 2 - w * 3, y0 = r.y + r.h - (m ? 26 : 56), n = 4, ridu = Math.ceil(Math.max(...R.map(q => Math.max(...q[4]))) / n), h = Math.min((r.h - (m ? 66 : 130)) / (ridu * .6 + .4), w * .5), P = [];
  V.forEach((a, j) => { for (let k = 0; k < a; k++) { const rida = k / n | 0; P.push([x0 + w * (j + .5) + (k % n - (n - 1) / 2) * w * .21 + (rida % 2 ? w * .03 : -w * .03), y0 - rida * h * .6, 9 - rida, h, j]); } }); return { P, h, y0, w, x0 };
}
/** Saadik: pea, õlad ja ülikond; ees seisja katab tagumise. `j` on juuste värv, `o` on 1, kui saadik on esile tõstetud. */
function saadik(x, y, h, v, z, j, o) {
  const p = h * .165, l = h * .25, a = segu(segu(v, '#ffffff', .42), '#ffd9b8', o * .8); c.lineJoin = 'round'; c.strokeStyle = 'rgba(13,17,48,.75)'; c.lineWidth = Math.max(1, h * .035);
  c.beginPath(); c.moveTo(x - l * .55, y); c.lineTo(x - l * .62, y - h * .3); c.lineTo(x - l, y - h * .32); c.lineTo(x - l * .92, y - h * .58); c.quadraticCurveTo(x - l * .8, y - h * .68, x - l * .3, y - h * .69); c.lineTo(x + l * .3, y - h * .69); c.quadraticCurveTo(x + l * .8, y - h * .68, x + l * .92, y - h * .58); c.lineTo(x + l, y - h * .32); c.lineTo(x + l * .62, y - h * .3); c.lineTo(x + l * .55, y); c.closePath(); c.stroke(); c.fillStyle = v; c.fill();
  if (h > 34) taida(a, () => { c.moveTo(x - l * .26, y - h * .69); c.lineTo(x + l * .26, y - h * .69); c.lineTo(x, y - h * .5); }); c.beginPath(); c.arc(x, y - h * .83, p, 0, 7); c.stroke(); ketas(x, y - h * .83, p, a); if (j) taida(segu(segu(v, '#0d1130', .5), j, .25 + .6 * o), () => { c.arc(x, y - h * .845, p * 1.04, Math.PI * .98, Math.PI * 2.02); c.quadraticCurveTo(x + p * .3, y - h * .9, x - p * 1.04, y - h * .845); });
}
const loss = (r, m, y1, w) => {      // Toompea loss ja Pikk Hermann hämaras
  const x0 = r.x + r.w / 2, k = Math.min(1, w / 980), h = Math.min(m ? 150 : 300, (y1 - r.y + (m ? 20 : 40)) / 1.16), l = Math.min(r.w, m ? 330 : 800), y = y1 + (m ? 20 : 40), yl = y - h * .62, tx = x0 - l / 2 - (m ? 2 : 6), tw = m ? 20 : 46;
  kast(tx - tw / 2, y - h * .92, tw, h * .92, 2, '#4d4378'); for (let j = 0; j < 4; j++) kast(tx - tw / 2 - 2 + j * (tw + 4) / 4, y - h * .97, (tw + 4) / 6, h * .07, 1, '#4d4378'); kriips('#8f86bd', m ? 1.2 : 2, () => { c.moveTo(tx, y - h * .95); c.lineTo(tx, y - h * 1.14); }); const fw = m ? 17 : 38, fh = m ? 3.6 : 8; ['#2f7fd6', '#0a0c1c', '#f3f6ff'].forEach((v, j) => { c.fillStyle = v; c.fillRect(tx + 1, y - h * 1.14 + j * fh, fw, fh); });
  taida('#5a3f6f', () => { c.moveTo(x0 - l / 2 + 4, yl); c.lineTo(x0 - l / 2 + l * .05, yl - h * .13); c.lineTo(x0 + l / 2 - l * .05, yl - h * .13); c.lineTo(x0 + l / 2 - 4, yl); }); kast(x0 - l / 2, yl, l, y - yl, 2, '#7d5478'); taida('#8d6186', () => { c.moveTo(x0 - l * .17, yl); c.lineTo(x0, yl - h * .24); c.lineTo(x0 + l * .17, yl); }); c.fillStyle = '#8d6186'; c.fillRect(x0 - l * .16, yl, l * .32, y - yl); c.fillStyle = '#a77c9b'; c.fillRect(x0 - l / 2 - 2, yl - 2, l + 4, m ? 2.5 : 5);
  for (let j = 0; j < 13; j++) { const x = x0 + (j - 6) * l / 13.4; for (const u of [.12, .5]) kast(x - l * .017, yl + (y - yl) * u, l * .034, (y - yl) * .24, 1.5, (j * 7 + u * 10 | 0) % 5 ? '#ffd58a' : '#4a3560'); }
};
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#262a63', '#5a4080']); if (!R) return; const q = R[i], T = trepil(r, m), V = tulpades(r, m, q[4]), vanus = vaade === 'v', ylal = T.y0 - (RIDU - 1) * T.dy - T.h * .7; loss(r, m, ylal, T.w);
  c.globalAlpha = lahene(seis, 'trepp', vanus ? 0 : 1); for (let j = 0; j < RIDU; j++) { const y = T.y0 - (RIDU - 1 - j) * T.dy + 2, w = T.w + (j - 3) * T.dx * .5; kast(T.x0 - w / 2, y - 1, w, T.dy + 6, 3, segu('#4a4584', '#312e66', j % 2 ? .3 : .9)); c.fillStyle = 'rgba(223,230,245,.2)'; c.fillRect(T.x0 - w / 2, y - 1, w, 1); } c.globalAlpha = 1; if (vanus) { c.fillStyle = 'rgba(11,15,45,.5)'; c.fillRect(0, 0, W, H); }
  const n = vaade === 'n' ? q[2] : vaade === 'u' ? q[3] ?? 0 : 0, S = seis.map((s, k) => { const p = vanus ? V.P[k] : T.P[k]; if (!p) return; const o = lahene(s, 'o', vanus || k < n ? 1 : 0, .1 + SUVA[k][0] * .06), f = .09 + SUVA[k][1] * .05; return [lahene(s, 'x', p[0], f), lahene(s, 'y', p[1], f), lahene(s, 'h', p[3] * (.95 + .09 * SUVA[k][3]), f), segu('#5b69b4', vanus ? aste(['#ffe08a', '#ffb45e', '#f58a5c', '#d978a0', '#a585e0', '#7f9bf0'], p[4] / 5) : '#ff9a4f', o), p[2], JUUKSED[SUVA[k][2] * 6 | 0], o]; }).filter(Boolean);
  for (const s of S.sort((a, b) => a[4] - b[4] || a[1] - b[1])) saadik(...s);
  if (vanus) { q[4].forEach((a, j) => { const x = V.x0 + V.w * (j + .5), ridu = Math.ceil(a / 4); kiri(`${a}`, x, V.y0 - Math.max(0, ridu - 1) * V.h * .6 - (a ? V.h : 0) - (m ? 7 : 12), m ? 17 : 28, '#fff', 800); kiri(VANUS[j], x, V.y0 + (m ? 17 : 28), m ? 12 : 17, '#dfe6f5', 700); }); return; }
  const k = m ? 13 : 19, k2 = m ? 26 : 48, a = vaade === 'n' ? ['women', 'men'] : ['new', 'been here before'], yy = Math.max(r.y + k2, ylal - T.h * .5 - (m ? 10 : 20)), x = u => piir(r.x + (m ? 34 : 80), r.x + r.w - (m ? 40 : 90), T.x0 - T.w / 2 + T.w * u); if (vaade === 'u' && q[3] === null) return silt('the first Riigikogu since 1992', T.x0, yy + k, { k: k * 1.3, p: 800 });
  silt(`${n}`, x(n / KOHTI / 2), yy, { k: k2, p: 800, v: '#ffb27c' }); silt(a[0], x(n / KOHTI / 2), yy + k + 3, { k, p: 700, v: '#ffd9bd' }); silt(`${KOHTI - n}`, x((1 + n / KOHTI) / 2), yy, { k: k2, p: 800, v: '#c5cffa' }); silt(a[1], x((1 + n / KOHTI) / 2), yy + k + 3, { k, p: 700, v: '#dfe6f5' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('koosseisud'); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.length - 1; const vali = v => { vaade = v; moodu(); naita(); }; L = lava(joonista, { klops: () => { const V = Object.keys(VAADE); vali(V[(V.indexOf(vaade) + 1) % V.length]); } }); riba = ajariba({ min: 0, max: i, v: i, nimi: 'Riigikogu', tekst: v => `${y(R[v])}, ${ROOMA[R[v][0]]}\u00a0Riigikogu`, margid: R.map((q, j) => [j, `’${y(q).slice(2)}`]), mangi: 1, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return riba.sea(+b.dataset.k); vali(b.dataset.v); }; naita(); moodu = pysikorgus(() => R.map(q => tekstid(q, vaade)));
})();
