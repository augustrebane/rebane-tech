// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lahti lõigatud maja: mitu uut masinat sel aastal Eestisse jäi. Fail kodumasinad.json (tooriistad/avaandmed/pood.py)
let D, T, A0, A1, aasta, valitud = '', riba, L, KOHAD = [];
// Masinad ruudus -1..1, alumine serv on y = 1
const PILT = {
  tolm() { c.strokeStyle = '#49536f'; c.lineWidth = .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.1, .3); c.bezierCurveTo(-.2, -.8, .5, -1.1, .8, -.4); c.lineTo(.9, .8); c.stroke(); hulk('#30384f', [.66, .8], [1, .8], [1, 1], [.5, 1]); ovaal(-.34, .5, .62, .44, '#d9483f'); ovaal(-.34, .42, .44, .24, '#f0705f'); ovaal(-.7, .84, .17, .17, '#22283a'); ovaal(0, .84, .17, .17, '#22283a'); ovaal(-.34, .42, .12, .08, '#fff'); },
  triikraud() { hulk('#aab6d0', [-.96, .98], [.9, .98], [.98, .74], [-.96, .74]); laik('#3f78c9', () => { c.moveTo(-.9, .76); c.lineTo(.96, .76); c.bezierCurveTo(.7, .1, .3, -.06, -.3, -.06); c.bezierCurveTo(-.7, -.06, -.86, .3, -.9, .76); }); c.strokeStyle = '#2a5896'; c.lineWidth = .2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.62, .1); c.bezierCurveTo(-.6, -.6, .3, -.56, .42, .02); c.stroke(); ovaal(.34, .4, .1, .1, '#ffd25e'); viiv('#22283a', .07, [-.74, 0], [-.98, -.3], [-.8, -.7]); },
  foon() { laik('#e2567c', () => { c.moveTo(-.9, -.66); c.lineTo(.1, -.72); c.bezierCurveTo(.9, -.72, .9, .16, .1, .16); c.lineTo(-.9, .06); }); rk(-1, -.74, .18, .88, .05, '#30384f'); hulk('#c23f65', [.06, .1], [.46, .06], [.36, .96], [.06, .96]); ovaal(.34, -.28, .24, .24, '#f7a7bd'); rk(.1, .3, .1, .2, .03, '#fff'); },
  kohvimasin() { rk(-.72, -.94, 1.44, 1.94, .12, '#30384f'); rk(-.56, -.8, 1.12, .34, .06, '#8ea0c0'); ovaal(.34, -.63, .1, .1, '#ffb35c'); rk(-.46, -.7, .44, .12, .03, '#7fe0a0'); rk(-.56, -.3, 1.12, 1.04, .04, '#1a2035'); rk(-.18, -.3, .36, .2, .04, '#aab6d0'); viiv('#8a5a34', .06, [-.06, -.08], [-.06, .24]); viiv('#8a5a34', .06, [.08, -.08], [.08, .24]); rk(-.3, .22, .6, .42, [.04, .04, .18, .18], '#fff'); ovaal(0, .24, .28, .06, '#8a5a34'); rk(-.72, .74, 1.44, .26, .06, '#49536f'); },
  roster() { rk(-.6, -.66, .42, .6, .1, '#d9a05c'); rk(.14, -.66, .42, .6, .1, '#d9a05c'); rk(-.54, -.6, .3, .4, .06, '#f0c98a'); rk(.2, -.6, .3, .4, .06, '#f0c98a'); rk(-.94, -.2, 1.88, 1.06, .24, '#e0702c'); rk(-.94, -.2, 1.88, .22, [.2, .2, 0, 0], '#f08f4f'); rk(.72, .1, .2, .14, .04, '#30384f'); ovaal(-.5, .46, .14, .14, '#fff'); rk(-.8, .86, .24, .14, .04, '#30384f'); rk(.56, .86, .24, .14, .04, '#30384f'); },
  mikro() { rk(-.98, -.3, 1.96, 1.2, .08, '#dfe7f7'); rk(-.86, -.18, 1.3, .96, .05, '#1f2740'); ovaal(-.2, .5, .46, .1, '#49536f'); rk(-.38, .2, .36, .28, [.02, .02, .1, .1], '#ffd79a'); rk(.56, -.16, .32, .24, .03, '#7fe0a0'); for (const y of [.2, .38, .56]) for (const x of [.58, .74]) rk(x, y, .1, .1, .02, '#8b97b6'); rk(-.86, .9, .2, .1, .02, '#49536f'); rk(.66, .9, .2, .1, .02, '#49536f'); },
  kylmik() { rk(-.52, -1, 1.04, 1.96, .08, '#e9eff9'); rk(-.52, -.3, 1.04, .04, 0, '#a9b6cf'); rk(.3, -.84, .08, .4, .03, '#8b97b6'); rk(.3, -.14, .08, .56, .03, '#8b97b6'); rk(-.36, -.78, .2, .2, .02, '#ffd25e'); rk(-.3, -.06, .28, .2, .02, '#ff8a7a'); rk(-.44, .95, .2, .05, 0, '#49536f'); rk(.24, .95, .2, .05, 0, '#49536f'); },
  noud() { rk(-.76, -.66, 1.52, 1.62, .06, '#cfd9ea'); rk(-.76, -.66, 1.52, .3, [.06, .06, 0, 0], '#8b97b6'); rk(-.44, -.56, .5, .1, .04, '#eef3ff'); ovaal(.5, -.51, .08, .08, '#7fe0a0'); rk(-.6, -.2, 1.2, 1.0, .04, '#22304c'); for (const x of [-.36, 0, .36]) { ovaal(x, .1, .17, .24, '#f5f8ff'); ovaal(x, .1, .1, .15, '#cfe0fb'); ovaal(x, .55, .13, .16, '#8fc4ff'); } },
  pesumasin() { rk(-.78, -.74, 1.56, 1.72, .08, '#f3f6ff'); rk(-.78, -.74, 1.56, .34, [.08, .08, 0, 0], '#c4d0e6'); rk(-.64, -.66, .46, .18, .03, '#8b97b6'); ovaal(.5, -.57, .1, .1, '#e0702c'); ovaal(0, .28, .58, .58, '#8b97b6'); ovaal(0, .28, .46, .46, '#3f78c9'); laik('#9cc8f7', () => { c.arc(0, .28, .46, .1, Math.PI - .3); }); ovaal(-.16, .38, .14, .1, '#f07a9a'); ovaal(.16, .46, .16, .1, '#ffd25e'); ovaal(-.16, .08, .1, .07, 'rgba(255,255,255,.6)'); }
};
// Kood → [nimi, mitu mida, üks uus …]
const ASI = { tolm: ['Vacuum cleaners', 'vacuum cleaners'], triikraud: ['Irons', 'irons'], foon: ['Hairdryers', 'hairdryers'], kohvimasin: ['Coffee machines', 'coffee machines'], roster: ['Toasters', 'toasters'], mikro: ['Microwaves', 'microwaves'], kylmik: ['Fridges', 'fridges'], noud: ['Dishwashers', 'dishwashers'], pesumasin: ['Washing machines', 'washing machines'] };
const KOOD = Object.keys(ASI), mitu = (k, a = aasta) => T[k][a - A0], iga = v => { const s = 525600 / v; return `${s < 9.5 ? komaga(s) : nf(Math.round(s))} minutes`; };
function naita() {
  const k = valitud || 'pesumasin', [n, mida] = ASI[k];
  $('pealkiri').textContent = `Estonia got ${nf(mitu(k))} new ${mida} in\u00a0${aasta}`; $('alapealkiri').textContent = `That is one every ${iga(mitu(k))}, day and night.`;
  sisuks(`<h2>All the appliances <small>${aasta}</small></h2><p class="mut">Choose an appliance here or in the house.</p>${tulbaread(KOOD.map(q => [mitu(q), ASI[q][0].replace('pesumas', 'pesu&shy;mas'), nf(mitu(q)), q]).sort((a, b) => b[0] - a[0]), 'k', k)}
<h2>${n} <small>Items a year</small></h2><div id="graaf"></div>${faktid([[`In ${A0}`, nf(mitu(k, A0))], [`In ${A1}`, nf(mitu(k, A1))], [`Total ${A0}–${A1}`, `${komaga(T[k].reduce((a, b) => a + b) / 1e6)} million`]])}`);
  aastagraaf($('graaf'), { algus: A0, V: T[k], nimi: 'Items by year', loe: v => `${nf(v)} items`, esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A house cut open, with the new appliances that came to Estonia in ${aasta}. ${KOOD.map(q => `${ASI[q][0]}: ${nf(mitu(q))}`).join('; ')}`); L?.uuesti();
}
const heledus = {}, arvud = {}, SEIN = [['#6d5a8f', '#7d69a1'], ['#c98a5c', '#d69a6c'], ['#4f8a8f', '#5d999e']];
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0e1640', '#2a3470', '#5b5790']);
  const lai1 = Math.min(r.w - (m ? 14 : 40), r.h * 1.5), x0 = r.x + (r.w - lai1) / 2, kat = Math.min(m ? 34 : 90, r.h * .13), ser = m ? 5 : 9, hh = (r.h - kat - ser * 2) / 3, w = (lai1 - ser * 2) / 3, sk = Math.min(m ? 13 : 20, hh * .17, w * .1); let liigub = false; KOHAD = [];
  laik('#e6edfb', () => { c.moveTo(0, H); c.lineTo(0, r.y + r.h - 12); c.quadraticCurveTo(W * .3, r.y + r.h - 24, W * .6, r.y + r.h - 8); c.quadraticCurveTo(W * .85, r.y + r.h, W, r.y + r.h - 12); c.lineTo(W, H); });
  // Katus, korsten ja seinad
  const ky = r.y + kat; kast(x0 + lai1 * .76, r.y + (m ? 0 : 4), lai1 * .055, kat * .9, 2, '#8a4f3c'); for (let i = 0; i < 3; i++) { const u = (t / 5200 + i / 3) % 1; c.globalAlpha = .34 * (1 - u); ovaal(x0 + lai1 * (.79 + u * .05), r.y - u * (m ? 14 : 34), (m ? 4 : 9) * (1 + u * 1.5), (m ? 3 : 7) * (1 + u), '#dfe7f7'); } c.globalAlpha = 1;
  hulk('#a8453a', [x0 - (m ? 7 : 20), ky + 2], [x0 + lai1 * .5, r.y + 2], [x0 + lai1 + (m ? 7 : 20), ky + 2]); hulk('#f3f7ff', [x0 - (m ? 7 : 20), ky + 2], [x0 + lai1 * .5, r.y + 2], [x0 + lai1 + (m ? 7 : 20), ky + 2], [x0 + lai1 * .93, ky - 3], [x0 + lai1 * .5, r.y + (m ? 10 : 24)], [x0 + lai1 * .07, ky - 3]); ovaal(x0 + lai1 / 2, r.y + kat * .68, kat * .17, kat * .17, '#ffdf9a');
  kast(x0, ky, lai1, r.h - kat, 3, '#efe3d0');
  for (let Y = 0; Y < 3; Y++) { const y = ky + ser + Y * (hh + ser / 2), hk = hh - ser / 2; kast(x0 + ser, y, lai1 - ser * 2, hk, 2, SEIN[Y][0]); for (let x = 0; x < lai1 - ser * 2 - 4; x += m ? 18 : 34) kast(x0 + ser + x, y, m ? 9 : 17, hk, 0, SEIN[Y][1]); hele(x0 + lai1 / 2, y + 2, lai1 * .42, '#ffe6b0', .34); viiv('#30384f', 1.6, [x0 + lai1 / 2, y], [x0 + lai1 / 2, y + hk * .07]); laik('#ffe6b0', () => c.arc(x0 + lai1 / 2, y + hk * .12, hk * .06, Math.PI, 0)); kast(x0 + ser, y + hk - Math.max(4, hk * .05), lai1 - ser * 2, Math.max(4, hk * .05), 0, '#8a5f3c'); }
  KOOD.forEach((k, i) => {
    const X = i % 3, Y = i / 3 | 0, cx = x0 + ser + w * (X + .5), y = ky + ser + Y * (hh + ser / 2), hk = hh - ser / 2, porand = y + hk - Math.max(4, hk * .05), sh = sk * 2.3, [h, e] = esileTosta(heledus, k, valitud), v = lahene(arvud, k, mitu(k), .2), laud = Y === 1 ? hk * .13 : 0; if (e || Math.abs(v - mitu(k)) > 1) liigub = true; else arvud[k] = mitu(k); KOHAD.push([k, cx - w / 2, y, w, hk]);
    if (laud) { kast(cx - w * .44, porand - laud, w * .88, laud, 2, '#f1e2c8'); kast(cx - w * .46, porand - laud - 3, w * .92, 5, 2, '#8a5f3c'); kast(cx - .5, porand - laud + 4, 1, laud - 6, 0, 'rgba(90,60,40,.4)'); }
    const s = Math.min((hk - sh - laud - hk * .08 - 6) / 2, w * .34); c.globalAlpha = .35 + .65 * h; if (valitud === k) hele(cx, porand - laud - s, s * 1.9, '#fff0c0', .7); ese(PILT[k], cx, porand - laud - (laud ? 2 : 0), s);
    c.globalAlpha = .6 + .4 * h; hinnasilt(cx, y + 3, ASI[k][0], nf(Math.round(v)), sk, { on: valitud === k, w: w - 6 }); c.globalAlpha = 1;
  });
  if (liigub) L.uuesti();
}
const vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('kodumasinad'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); A0 = D.algus; A1 = aasta = A0 + D.read[0][1].length - 1; L = puutlava(joonista, (x, y) => kastis(KOHAD, x, y), vali, { elav: true });
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2013, 2019, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita(); ajalugu.lisa.t = [() => valitud, v => { valitud = ASI[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) { valitud = b.dataset.k; naita(); } };
})();
