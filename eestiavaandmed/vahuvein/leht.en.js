// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kust tuleb vahuvein: sada klaasi tornis, iga klaas on 1% Eestisse toodud vahuveinist. Fail vahuvein.json (tooriistad/avaandmed/pood.py)
let D, R, A0, A1, aasta, valitud = '', riba, L, KOHAD = [];
const RIIK = { IT: ['Italy', 'from Italy', '#ffd25e'], FR: ['France', 'from France', '#8cc4ff'], ES: ['Spain', 'from Spain', '#ff8d7a'], HU: ['Hungary', 'from Hungary', '#7fdc9d'], LV: ['Latvia', 'from Latvia', '#c9a2ff'], muu: ['Other countries', 'from elsewhere', '#dfe5f4'] }, KOOD = Object.keys(RIIK), LIIK = { prosecco: 'Prosecco', cava: 'Cava', sampanja: 'Champagne', asti: 'Asti' };
const liitrid = (k, a = aasta) => { const i = a - A0; return k === 'muu' ? D.kokku[i] - KOOD.slice(0, 5).reduce((s, q) => s + R[q][0][i], 0) : k ? R[k][0][i] : D.kokku[i]; }, osad = (a = aasta) => sajaks(KOOD.map(k => liitrid(k, a))), klaase = (k, a = aasta) => osad(a)[KOOD.indexOf(k)];
const mln = v => nf(Math.round(v / 1e5) / 10, 1), klaasi = n => `${n} ${n === 1 ? 'glass' : 'glasses'}`, eur = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function naita() {
  const P = osad(), ees = KOOD.slice(0, 5).reduce((a, b) => klaase(a) >= klaase(b) ? a : b), k = valitud || ees, n = P[KOOD.indexOf(k)], i = aasta - A0, LK = Object.entries(D.liigid), muu = D.kokku.at(-1) - LK.reduce((s, q) => s + q[1], 0), nimi = valitud ? RIIK[k][0] : 'All countries';
  $('pealkiri').textContent = `Estonia imported ${mln(liitrid(''))} million litres of sparkling wine in\u00a0${aasta}`; $('alapealkiri').textContent = valitud ? `Each glass is 1% of it. ${klaasi(n)} came ${RIIK[k][1]}.` : `Each glass is 1% of it. Most came ${RIIK[k][1]}: ${klaasi(n)}.`;
  sisuks(`<h2>Countries <small>${aasta}</small></h2><p class="mut">Choose a country here or among the glasses.</p>${tulbaread(KOOD.map((q, j) => [P[j], `<em style="--c:${RIIK[q][2]}"></em>${RIIK[q][0]}`, `${P[j]}%`, q]), 'k', valitud)}
<h2>${nimi} <small>Million litres a year</small></h2><div id="graaf"></div>${valitud ? '<div class="kiibid"><button type="button" data-k="">Show all the countries together</button></div>' : ''}
${faktid([[`Bottles in ${aasta} (0.75 l)`, `${mln(liitrid(valitud) / .75)} million`], ...(valitud === 'muu' ? [] : [[`Price per litre in ${A1}`, `${eur(valitud ? R[k][1] / R[k][0].at(-1) : D.eur.at(-1) / D.kokku.at(-1))} €`]])])}
<h2>Which sparkling wine is it? <small>${A1}</small></h2>${seisuread([...LK.map(([q, v]) => [v, LIIK[q], `${Math.round(v / D.kokku.at(-1) * 100)}%`]).sort((a, b) => b[0] - a[0]), [muu, 'Other sparkling wine', `${Math.round(muu / D.kokku.at(-1) * 100)}%`]])}
<h2>Which month does it arrive? <small>Three-year average</small></h2><div id="kuud"></div>`);
  aastagraaf($('graaf'), { algus: A0, V: D.kokku.map((_, j) => liitrid(valitud, A0 + j)), nimi: 'Million litres by year', loe: v => `${mln(v)} million litres`, esile: aasta, vali: a => riba.sea(a) });
  aastagraaf($('kuud'), { V: D.kuud, sildid: KUUD, nimi: 'Month by month', loe: v => `${komaga(v)}% of the year’s total`, esile: D.kuud.indexOf(Math.max(...D.kuud)) });
  L?.nimi(`A hundred glasses of sparkling wine, ${aasta}: ${KOOD.map((q, j) => `${RIIK[q][0]} ${P[j]}`).join(', ')}`); L?.uuesti();
}
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], heledus = {}, seis = [], READ = [9, 10, 11, 12, 13, 14, 15, 16];
/** Lai madal vahuveiniklaas: (x, y) on jala keskkoht, `w` laius. */
function klaas(x, y, w, v, t, i, h) {
  const k = w * 1.02, yl = y - k, s = w * .47, kauss = () => { c.moveTo(x - s, yl); c.bezierCurveTo(x - s * .98, yl + k * .36, x - s * .45, yl + k * .46, x, yl + k * .46); c.bezierCurveTo(x + s * .45, yl + k * .46, x + s * .98, yl + k * .36, x + s, yl); };
  ovaal(x, y - k * .03, w * .27, w * .05, 'rgba(226,234,255,.55)'); viiv('rgba(226,234,255,.6)', Math.max(1, w * .05), [x, yl + k * .45], [x, y - k * .05]); laik('rgba(226,234,255,.2)', kauss);
  c.save(); c.globalAlpha = .18 + .82 * h; c.beginPath(); c.moveTo(x - s * .97, yl + k * .1); c.bezierCurveTo(x - s * .9, yl + k * .36, x - s * .43, yl + k * .43, x, yl + k * .43); c.bezierCurveTo(x + s * .43, yl + k * .43, x + s * .9, yl + k * .36, x + s * .97, yl + k * .1); c.closePath(); c.fillStyle = v; c.fill(); ovaal(x, yl + k * .1, s * .96, k * .045, segu(v, '#ffffff', .55));
  if (w > 15) for (let j = 0; j < 3; j++) { const u = ((t / 1900 + i * .37 + j / 3) % 1), r = w * .022 * (1 + j % 2 * .5); ovaal(x + s * (.5 * Math.sin(i * 1.7 + j * 2.1)) * (1 - u * .2), yl + k * (.37 - .25 * u), r, r, 'rgba(255,255,255,.8)'); } c.restore();
  c.strokeStyle = 'rgba(240,245,255,.5)'; c.lineWidth = Math.max(.7, w * .022); c.beginPath(); c.ellipse(x, yl + k * .01, s, k * .05, 0, 0, 7); c.stroke(); laik('rgba(255,255,255,.4)', () => c.ellipse(x - s * .66, yl + k * .2, w * .03, k * .09, .35, 0, 7));
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#1a1240', '#3d2358', '#6b3a52'], false); for (let i = 0; i < 34; i++) { const [u, w, q] = TAHED[i]; hele(u * W, w * H * .8, 14 + q * 26, i % 3 ? '#ffc97a' : '#ff9fb0', .1 + .09 * Math.sin(t / 1400 + i)); }
  const nr = m ? 2 : 1, lk = m ? 13 : 17, jalg = nr * (lk + 9) + 12, w = Math.min(r.w / 16.3, (r.h - jalg) / 10.5), rh = w * 1.02, cx = r.x + r.w / 2, y0 = r.y + r.h - jalg - Math.max(0, (r.h - jalg - w * 10.5) / 2), P = osad(), kes = []; let liigub = false, i = 0; KOHAD = []; P.forEach((n, j) => { for (let q = 0; q < n; q++) kes.push(KOOD[j]); });
  const G = c.createLinearGradient(0, y0 - 6, 0, H); G.addColorStop(0, '#8a5a3c'); G.addColorStop(.25, '#5b3728'); G.addColorStop(1, '#2c1a1c'); c.fillStyle = G; c.fillRect(0, y0 - w * .12, W, H); c.fillStyle = 'rgba(255,225,180,.35)'; c.fillRect(0, y0 - w * .12, W, 2); hele(cx, y0 - rh * 4, w * 11, '#ffdf9a', .2);
  // Pudel valab ülemisse klaasi
  const yla = y0 - 8 * rh, px = cx + w * .78, py = yla - w * .95; viiv('rgba(255,224,140,.9)', w * .11, [px - w * .76, py + w * .36], [px - w * .8, yla + w * .12]); c.save(); c.translate(px, py); c.rotate(-1.95); c.scale(1.3, 1.3); laik('#1f4a35', () => { c.moveTo(-.15 * w, -.55 * w); c.lineTo(.15 * w, -.55 * w); c.bezierCurveTo(.16 * w, .25 * w, .46 * w, .3 * w, .46 * w, .85 * w); c.lineTo(.46 * w, 2.4 * w); c.lineTo(-.46 * w, 2.4 * w); c.lineTo(-.46 * w, .85 * w); c.bezierCurveTo(-.46 * w, .3 * w, -.16 * w, .25 * w, -.15 * w, -.55 * w); }); kast(-.17 * w, -.6 * w, .34 * w, .62 * w, w * .05, '#e2b64f'); kast(-.46 * w, 1.1 * w, .92 * w, .8 * w, 2, '#fff3d6'); kast(-.3 * w, 1.3 * w, .6 * w, .1 * w, 1, '#b5803a'); kast(-.2 * w, 1.52 * w, .4 * w, .08 * w, 1, '#b5803a'); kast(-.38 * w, .8 * w, .09 * w, 1.5 * w, w * .04, 'rgba(255,255,255,.22)'); c.restore();
  const H1 = {}; for (const k of KOOD) { const [h, e] = esileTosta(heledus, k, valitud); H1[k] = h; if (e) liigub = true; }
  READ.forEach((n, rida) => { for (let j = 0; j < n; j++, i++) { const x = cx + (j - (n - 1) / 2) * w, y = y0 - (7 - rida) * rh, k = kes[i]; klaas(x, y, w, RIIK[k][2], t, i, H1[k]); KOHAD.push([k, x - w / 2, y - rh, w, rh]); } });
  // Nimed klaaside all
  const veerg = 6 / nr, vw = Math.min(r.w / veerg, 190), mahub = Math.min(1, ...KOOD.map((k, j) => (vw - 24) / laius(`${RIIK[k][0]} ${P[j]}%`, lk, 700))); KOOD.forEach((k, j) => { const x = cx + (j % veerg - (veerg - 1) / 2) * vw, y = y0 + 16 + (j / veerg | 0) * (lk + 9) + lk * .6, n = `${RIIK[k][0]} ${P[j]}%`, kk = lk * mahub, tw = laius(n, kk, 700); ovaal(x - tw / 2 - 2, y - kk * .32, kk * .36, kk * .36, RIIK[k][2]); c.globalAlpha = .5 + .5 * H1[k]; silt(n, x + kk * .5, y, { k: kk, l: 0 }); c.globalAlpha = 1; KOHAD.push([k, x - vw / 2, y - lk - 4, vw, lk + 12]); });
  if (liigub) L.uuesti();
}
const vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('vahuvein'); } catch (e) { return viga($('info'), e); }
  R = Object.fromEntries(D.read.map(([k, ...q]) => [k, q])); A0 = D.algus; A1 = aasta = A0 + D.kokku.length - 1; L = puutlava(joonista, (x, y) => kastis(KOHAD, x, y), vali, { elav: true });
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2011, 2018, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita(); ajalugu.lisa.t = [() => valitud, v => { valitud = RIIK[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) vali(b.dataset.k || valitud); };
})();
