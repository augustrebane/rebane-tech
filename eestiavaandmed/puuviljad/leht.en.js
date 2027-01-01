// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Puuviljalett: üks pilt on üks kilo ühe inimese kohta aastas. Fail puuviljad.json (tooriistad/avaandmed/pood.py)
let D, T, A0, A1, aasta, valitud = '', riba, L, KOHAD = [];
// Puuviljad ruudus -1..1, alumine serv on y = 1
const PILT = {
  banaan() { laik('#f2c53a', () => { c.moveTo(-.95, -.05); c.bezierCurveTo(-.7, 1.05, .55, 1.25, .93, -.62); c.lineTo(.7, -.72); c.bezierCurveTo(.45, .35, -.3, .42, -.78, -.16); }); laik('#ffe07a', () => { c.moveTo(-.86, -.1); c.bezierCurveTo(-.5, .75, .5, .78, .8, -.66); c.lineTo(.7, -.72); c.bezierCurveTo(.45, .35, -.3, .42, -.78, -.16); }); rk(.66, -.95, .2, .3, .06, '#8a6a2c'); ovaal(-.88, -.08, .1, .09, '#7a5c28'); },
  arbuus,
  oun() { rk(-.04, -.98, .1, .36, .04, '#6b4526'); leheke(.28, -.84, -.4); ovaal(-.3, .14, .62, .84, '#d9483f'); ovaal(.3, .14, .62, .84, '#d9483f'); ovaal(.34, .3, .45, .6, '#e86b50'); laige(-.5, -.16, .14, .24); },
  mandariin,
  viinamari() { rk(-.04, -1, .09, .34, .04, '#6b4526'); leheke(.3, -.8, -.2); for (const [x, y] of [[-.56, -.36], [0, -.46], [.56, -.36], [-.3, .02], [.3, .02], [-.6, .1], [.62, .1], [0, .4], [-.34, .5], [.34, .5], [0, .76]]) { ovaal(x, y, .29, .29, '#7d4a9e'); laige(x - .09, y - .1, .08, .07); } },
  apelsin() { ovaal(0, .08, .92, .92, '#f27a12'); ovaal(.1, .18, .74, .74, '#ff8f2b'); ovaal(0, -.74, .1, .06, '#5f8a42'); laige(-.44, -.3, .2, .17); for (const [x, y] of [[.3, 0], [.1, .5], [-.3, .4], [.5, .36], [-.05, .12]]) ovaal(x, y, .035, .035, '#de6a08'); },
  sidrun() { c.save(); c.rotate(-.35); ovaal(0, .1, .98, .7, '#f4d435'); ovaal(-.9, .12, .16, .18, '#e6c225'); ovaal(.9, .08, .16, .18, '#e6c225'); ovaal(.08, .2, .72, .46, '#ffe55e'); laige(-.4, -.18, .22, .12); c.restore(); },
  avokaado() { laik('#35602f', () => { c.moveTo(0, -.98); c.bezierCurveTo(.5, -.98, .42, -.3, .66, .04); c.bezierCurveTo(1.0, .6, .5, 1, 0, 1); c.bezierCurveTo(-.5, 1, -1.0, .6, -.66, .04); c.bezierCurveTo(-.42, -.3, -.5, -.98, 0, -.98); }); laik('#d6e389', () => { c.moveTo(0, -.84); c.bezierCurveTo(.36, -.84, .3, -.24, .52, .1); c.bezierCurveTo(.82, .58, .4, .87, 0, .87); c.bezierCurveTo(-.4, .87, -.82, .58, -.52, .1); c.bezierCurveTo(-.3, -.24, -.36, -.84, 0, -.84); }); ovaal(0, .4, .34, .34, '#8a5a34'); laige(-.1, .28, .09, .08); },
  pirn() { rk(-.04, -1, .09, .3, .04, '#6b4526'); leheke(.26, -.86, -.3, .24); laik('#b5c94a', () => { c.moveTo(0, -.8); c.bezierCurveTo(.44, -.8, .34, -.2, .62, .1); c.bezierCurveTo(.96, .56, .5, 1, 0, 1); c.bezierCurveTo(-.5, 1, -.96, .56, -.62, .1); c.bezierCurveTo(-.34, -.2, -.44, -.8, 0, -.8); }); ovaal(.16, .5, .42, .4, '#cadb68'); laige(-.34, .3, .12, .2); },
  ananass() { for (const [x, n, h] of [[-.34, -.5, .5], [.34, .5, .5], [-.16, -.22, .62], [.16, .22, .62], [0, 0, .7]]) { c.save(); c.translate(x, -.28); c.rotate(n); hulk('#4f9a4f', [-.13, 0], [0, -h], [.13, 0]); c.restore(); } ovaal(0, .36, .56, .66, '#e0a02e'); c.save(); c.beginPath(); c.ellipse(0, .36, .56, .66, 0, 0, 7); c.clip(); for (let i = -4; i < 6; i++) { viiv('#b87a1c', .05, [-.7, i * .26], [.7, i * .26 + .5]); viiv('#b87a1c', .05, [.7, i * .26], [-.7, i * .26 + .5]); } c.restore(); },
  maasikas() { laik('#e03a46', () => { c.moveTo(0, 1); c.bezierCurveTo(-.5, .85, -1.0, .1, -.82, -.36); c.bezierCurveTo(-.62, -.72, -.2, -.6, 0, -.52); c.bezierCurveTo(.2, -.6, .62, -.72, .82, -.36); c.bezierCurveTo(1.0, .1, .5, .85, 0, 1); }); for (const n of [-1, -.5, 0, .5, 1]) leheke(Math.sin(n) * .36, -.62 + Math.abs(n) * .06, n * .9 + Math.PI / 2, .3); for (const [x, y] of [[-.45, -.1], [0, -.14], [.45, -.1], [-.24, .26], [.24, .26], [0, .6], [-.5, .24], [.5, .24]]) ovaal(x, y, .045, .07, '#ffd98a'); },
  mango() { c.save(); c.rotate(-.3); ovaal(0, .1, .96, .76, '#f0a52a'); ovaal(.34, -.02, .6, .58, '#e0603c'); ovaal(-.2, .22, .64, .5, '#f7bd3f'); laige(-.3, -.2, .22, .12); c.restore(); rk(.5, -.86, .1, .22, .04, '#6b4526'); }
};
const NIMI = { banaan: ['Bananas', 'Bananas'], arbuus: ['Watermelons', 'Watermelons'], oun: ['Apples', 'Apples'], mandariin: ['Mandarins', 'Mandarins'], viinamari: ['Grapes', 'Grapes'], apelsin: ['Oranges', 'Oranges'], sidrun: ['Lemons', 'Lemons'], avokaado: ['Avocados', 'Avocados'], pirn: ['Pears', 'Pears'], ananass: ['Pineapples', 'Pineapples'], maasikas: ['Strawberries', 'Strawberries'], mango: ['Mangoes', 'Mangoes'] };
const KOOD = Object.keys(NIMI), kg = (k, a = aasta) => k ? T[k][a - A0] : KOOD.reduce((s, q) => s + T[q][a - A0], 0), arv = v => v >= 10 ? nf(Math.round(v)) : komaga(v), kogus = v => v < .95 ? `${nf(Math.round(v * 100) * 10)} g` : `${arv(v)} kg`, sonaga = v => v < .95 ? `${nf(Math.round(v * 100) * 10)} grams` : `${arv(v)} kilos`;
function naita() {
  const k = valitud, n = k ? NIMI[k][0] : 'All 12 kinds of fruit', ees = KOOD.reduce((a, b) => kg(a) >= kg(b) ? a : b);
  $('pealkiri').textContent = `Estonia imported ${kogus(kg(k))} of ${k ? NIMI[k][0].toLowerCase() : 'fruit'} per person in\u00a0${aasta}`; $('alapealkiri').textContent = `One picture is one kilo. ${k ? `In ${A0} it was ${kogus(kg(k, A0))}.` : `Most of all: ${NIMI[ees][0].toLowerCase()}, ${kogus(kg(ees))}.`}`;
  sisuks(`<h2>All the fruit <small>Per person in ${aasta}</small></h2><p class="mut">Choose a fruit here or on the stall.</p>${tulbaread(KOOD.map(q => [kg(q), NIMI[q][0], kogus(kg(q)), q]).sort((a, b) => b[0] - a[0]), 'k', valitud)}
<h2>${n} <small>Kilos per person a year</small></h2><div id="graaf"></div>${k ? '<div class="kiibid"><button type="button" data-k="">Show all the fruit together</button></div>' : ''}
<h2>Then and now <small>${n}</small></h2>${faktid([[`In ${A0}`, kogus(kg(k, A0))], [`In ${A1}`, kogus(kg(k, A1))], [`All of Estonia in ${A1}`, `${nf(Math.round((k ? D.read.find(q => q[0] === k)[2] : D.read.reduce((s, q) => s + q[2], 0)) / 1000))} tonnes`]])}`);
  aastagraaf($('graaf'), { algus: A0, V: Array.from({ length: A1 - A0 + 1 }, (_, i) => kg(k, A0 + i)), nimi: 'Kilos per person by year', loe: kogus, esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A fruit stall, ${aasta}, amount per person. ${KOOD.map(q => `${NIMI[q][0]}: ${kogus(kg(q))}`).join('; ')}`); L?.uuesti();
}
const heledus = {}, arvud = {};
/** Kuhu kastis iga vili läheb: alumises reas 6, siis 5 ja nii edasi. */
const KUHI = [6, 5, 4, 3].flatMap((n, r) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2), r]).sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])));
function joonista() {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#27406b'); G.addColorStop(.6, '#3d6a78'); G.addColorStop(1, '#52806a'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, r.y, r.w * .8, '#ffe0a0', .25);
  const nx = r.w / r.h > 1.9 ? 6 : 4, ny = 12 / nx, lai1 = Math.min(r.w, r.h * (nx === 6 ? 2.5 : 1.45)), x0 = r.x + (r.w - lai1) / 2, w = lai1 / nx, kate = Math.min(m ? 26 : 54, r.h * .09), hh = (r.h - kate) / ny, sk = Math.min(m ? 14 : 22, w * .16, hh * .14), ux = m ? 6 : 18; let liigub = false; KOHAD = [];
  kast(x0 - ux, r.y, lai1 + 2 * ux, r.h + 4, m ? 10 : 16, 'rgba(30,22,26,.62)');
  KOOD.forEach((k, i) => {
    const X = i % nx, Y = i / nx | 0, cx = x0 + w * (X + .5), y0 = r.y + kate + hh * Y, sh = sk * 2.3, korv = Math.max(13, hh * .17), all = y0 + hh - sh - 6, [h, e] = esileTosta(heledus, k, valitud), v = lahene(arvud, k, kg(k), .18), vk = w * .84, s = Math.min(vk / 9, (all - korv * .8 - y0) / 4.7); if (e || Math.abs(v - kg(k)) > .01) liigub = true; else arvud[k] = kg(k);
    KOHAD.push([k, x0 + w * X, y0, w, hh]); if (!X) { kast(x0 - ux, all, lai1 + 2 * ux, sh * .5 + 4, 3, '#8c5f3c'); kast(x0 - ux, all, lai1 + 2 * ux, 3, 2, '#c79460'); }
    c.globalAlpha = .3 + .7 * h; kast(cx - vk / 2, all - korv * 1.25, vk, korv * 1.25, 3, '#5a3a24'); if (h > .5 && valitud === k) hele(cx, all - korv - s * 1.5, vk * .7, '#ffe9b8', .5 * h);
    const mahub = KUHI.slice(0, Math.ceil(v)); mahub.map((q, j) => [q, Math.min(1, v - j), j]).sort((a, b) => b[0][1] - a[0][1]).forEach(([[a, rida], osa, j]) => { ese(PILT[k], cx + a * s * 1.42, all - korv * .78 - rida * s * 1.3, s * Math.sqrt(osa), ((j * 37) % 11 - 5) * .05); });
    for (const d of [0, .52]) kast(cx - vk / 2, all - korv + korv * d, vk, korv * .44, 2, d ? '#b98453' : '#cf9a64'); for (const d of [0, 1]) kast(cx - vk / 2 + d * (vk - 5), all - korv, 5, korv, 1, '#9c6b40'); c.globalAlpha = .55 + .45 * h;
    hinnasilt(cx, all + 3, NIMI[k][0], kogus(kg(k)), sk, { on: valitud === k, w: w - 6 }); c.globalAlpha = 1;
  });
  // Triibuline varikatus
  const n = nx * 3 + 1, kw = (lai1 + 2 * ux + 8) / n; for (let i = 0; i < n; i++) laik(i % 2 ? '#fff1dc' : '#e0702c', () => { const x = x0 - ux - 4 + i * kw; c.moveTo(x, r.y - 6); c.lineTo(x + kw + .5, r.y - 6); c.lineTo(x + kw + .5, r.y + kate * .45); c.arc(x + kw / 2, r.y + kate * .45, kw / 2 + .25, 0, Math.PI); }); kast(x0 - ux - 4, r.y - 8, lai1 + 2 * ux + 8, 5, 2, '#b5501a');
  if (liigub) L.uuesti();
}
const vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('puuviljad'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); A0 = D.algus; A1 = aasta = A0 + D.read[0][1].length - 1; L = puutlava(joonista, (x, y) => kastis(KOHAD, x, y), vali);
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2011, 2018, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita(); ajalugu.lisa.t = [() => valitud, v => { valitud = NIMI[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) vali(b.dataset.k || valitud); };
})();
