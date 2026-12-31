// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Aasta, talve ja suve keskmine temperatuur Tallinnas ja Tartus. Fail triibud.json (tooriistad/avaandmed/loodusandmed.py)
let T, lopp, linn = 'Tallinn', aeg = 'aasta', aasta = 1985, riba, L, K10 = [];
const AEG = { aasta: ['Whole year', 0, 'year', '10 years'], talv: ['Winter', 1, 'winter', '10 winters'], suvi: ['Summer', 2, 'summer', '10 summers'] }, LINNAS = { Tallinn: 'Tallinn', Tartu: 'Tartu' };
const VARV = ['#1f4489', '#4279bb', '#86b1da', '#d9d8d6', '#f2b68b', '#e2734a', '#b0352f'], ALGUS = 1920, KYMNENDIK = new Intl.NumberFormat(document.documentElement.lang === 'en' ? 'en-GB' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), kraad = v => `${KYMNENDIK.format(Math.round(v * 10) / 10 || 0).replace('-', '−')}\u00a0°C`;
const algus = () => T[linn][0], rida = () => T[linn][1 + AEG[aeg][1]], kesk = (a, b) => { const V = rida().slice(a - algus(), b - algus() + 1).filter(v => v !== null); return V.reduce((s, v) => s + v, 0) / V.length / 10; };
function naita() {
  const V = rida(), a0 = algus(), v = V[aasta - a0], [, , uks, kumme] = AEG[aeg], R = V.map((q, i) => [q, a0 + i]).filter(q => q[0] !== null).sort((p, q) => q[0] - p[0]), koht = R.findIndex(q => q[1] === aasta) + 1, kymn = v => Math.round(v * 10) / 10, vana = kymn(kesk(aasta - 9, aasta)), uus = kymn(kesk(lopp - 9, lopp)), vahe = kymn(uus - vana), vorreldav = aasta <= lopp - 10, kus = LINNAS[linn], mis = { aasta: 'The weather', talv: 'Winters', suvi: 'Summers' }[aeg], palju = kraad(Math.abs(vahe));
  $('pealkiri').textContent = !vorreldav ? v === null ? `No data for ${aasta}` : { aasta: `The ${aasta} average in ${kus} was ${kraad(v / 10)}`, talv: `Winter ${aasta} averaged ${kraad(v / 10)} in ${kus}`, suvi: `Summer ${aasta} averaged ${kraad(v / 10)} in ${kus}` }[aeg]
    : Math.abs(vahe) < .1 ? `${mis} in ${kus} ${aeg === 'aasta' ? 'is' : 'are'} as warm as around ${aasta}` : `${mis} in ${kus} ${aeg === 'aasta' ? 'has' : 'have'} become ${palju} ${vahe > 0 ? 'warmer' : 'colder'} since ${aasta}`;
  $('alapealkiri').textContent = vorreldav ? `The average was ${kraad(vana)} in ${aasta - 9}–${aasta} and ${kraad(uus)} in ${lopp - 9}–${lopp}. Choose your year of birth.` : `To see the change, choose a year before ${lopp - 9}.`;
  sisuks(`${valik('a', Object.entries(AEG).map(([k, q]) => [k, q[0]]), aeg, 'Season')}${valik('l', Object.keys(T).map(n => [n, n]), linn, 'City')}<h2>${{ aasta: `${aasta}`, talv: `Winter ${aasta}`, suvi: `Summer ${aasta}` }[aeg]}</h2>${faktid([['Average temperature', v === null ? 'no data' : kraad(v / 10)], ...v === null ? [] : [['Rank by warmth', `${koht} of ${R.length} years`]], ['Warmest', `${R[0][1]}: ${kraad(R[0][0] / 10)}`], ['Coldest', `${R.at(-1)[1]}: ${kraad(R.at(-1)[0] / 10)}`]])}<p class="mut">Each stripe is one ${uks}: blue is colder, red is warmer and grey means no data. The white line is the average of ${kumme}: that one and the nine before it.</p>`);
  K10 = V.map((_, i) => { const q = V.slice(Math.max(0, i - 9), i + 1).filter(x => x !== null); return i >= 9 && q.length >= 5 ? q.reduce((x, y) => x + y, 0) / q.length : null; });
  L?.nimi(`Stripes for ${a0}–${lopp}, ${kus}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const kuhu = () => { const x = MOB() ? 0 : leht.getBoundingClientRect().right + 20; return [x, (W - x) / rida().length]; }, nait = {};
function joonista() {
  c.fillStyle = '#0b0f2d'; c.fillRect(0, 0, W, H); if (!T) return; const m = MOB(), r = vaba(), V = rida(), a0 = algus(), n = V.length, [x0, w] = kuhu(), all = r.y + r.h, S = V.filter(v => v !== null).sort((a, b) => a - b), lo = S[0], hi = S.at(-1), yla = r.y + r.h * .2, yy = v => all - (m ? 26 : 46) - (v - lo) / (hi - lo) * (all - yla) * .62, varv = v => aste(VARV, .35 * S.findIndex(q => q >= v) / (S.length - 1) + .65 * (v - lo) / (hi - lo)), pohi = m ? all + 40 : H;
  V.forEach((v, i) => { const k = v === null ? '#54587a' : varv(v), G = c.createLinearGradient(0, 0, 0, pohi); G.addColorStop(0, segu(k, '#0b0f2d', .72)); G.addColorStop(.34, k); G.addColorStop(.8, k); G.addColorStop(1, segu(k, '#0b0f2d', .45)); c.fillStyle = G; c.fillRect(x0 + i * w, 0, w + .6, H); });
  if (!m) { const G = c.createLinearGradient(x0, 0, x0 + 70, 0); G.addColorStop(0, '#0b0f2d'); G.addColorStop(1, '#0b0f2d00'); c.fillStyle = G; c.fillRect(x0 - 1, 0, 71, H); }
  for (const [j, v] of [[m ? 5 : 8, 'rgba(11,15,45,.35)'], [m ? 2.2 : 3.4, '#fff']]) { c.strokeStyle = v; c.lineWidth = j; c.lineJoin = 'round'; c.beginPath(); let e = 0; K10.forEach((q, i) => { if (q === null) { e = 0; return; } const x = x0 + (i + .5) * w, y = yy(q); if (e) c.lineTo(x, y); else c.moveTo(x, y); e = 1; }); c.stroke(); }
  const i = aasta - a0, u = lahene(nait, 'i', i, .25), x = x0 + (u + .5) * w, v = V[i], k = K10[i], yT = m ? r.y + 22 : r.y + 46; if (Math.abs(u - i) > .02) L?.uuesti();
  c.fillStyle = 'rgba(255,255,255,.92)'; c.fillRect(x - Math.max(1.5, w / 2), yT + 10, Math.max(3, w), all - yT - (m ? 22 : 40)); c.fillStyle = v === null ? '#54587a' : varv(v); c.fillRect(x - Math.max(.7, w / 2 - 1.4), yT + 12, Math.max(1.4, w - 2.8), all - yT - (m ? 26 : 44));
  if (k !== null) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, yy(k), m ? 5 : 8, 0, 7); c.fill(); }
  const ku = m ? 20 : 34, sw = laius(aasta, ku, 800) / 2 + 6; silt(aasta, piir(x0 + sw + (m ? 0 : 20), W - sw - 6, x), yT, { k: ku, p: 800, l: 6, s: '#141a40' });
  const x9 = x0 + (n - .5) * w, y9 = yy(K10[n - 1]); if (x9 - x > (m ? 84 : 120)) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x9 - 1, y9, m ? 4 : 6, 0, 7); c.fill(); silt(kraad(K10[n - 1] / 10), W - 8, y9 - (m ? 12 : 18), { k: m ? 14 : 20, p: 800, j: 'right', s: '#3a1220' });
    if (k !== null && x - x0 > (m ? 64 : 110)) silt(kraad(k / 10), x - (m ? 8 : 14), yy(k) + ((K10[i - 7] ?? -1e9) > k ? m ? 22 : 32 : m ? -10 : -16), { k: m ? 14 : 20, p: 800, j: 'right', s: '#141a40' });
  }
  if (x - x0 > 60) silt(a0, x0 + (m ? 8 : 34), all - (m ? 4 : 2), { k: m ? 13 : 16, j: 'left' }); if (W - x > 60) silt(lopp, W - 8, all - (m ? 4 : 2), { k: m ? 13 : 16, j: 'right' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('triibud'); } catch (e) { return viga($('info'), e); }
  lopp = +a.kuni; T = Object.fromEntries(a.read.map(([n, ...q]) => [n, q])); L = lava(joonista, { elav: false, suum: false }); L.osutab(true); let all = false;
  const vali = e => { const [x, w] = kuhu(); if (e.clientX >= x) riba.sea(piir(ALGUS, lopp, Math.floor((e.clientX - x) / w) + algus())); }; L.C.style.touchAction = 'none';
  L.C.addEventListener('pointerdown', e => { all = true; L.C.setPointerCapture(e.pointerId); vali(e); }); L.C.addEventListener('pointermove', e => { if (all) vali(e); }); for (const n of ['pointerup', 'pointercancel']) L.C.addEventListener(n, () => { all = false; });
  riba = ajariba({ min: ALGUS, max: lopp, v: aasta, nimi: 'Year of birth', tekst: v => `${v}`, margid: [1920, 1950, 1980, 2010].map(v => [v, `${v}`]), mangi: 9, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a], [data-l]'); if (!b) return; if (b.dataset.a) aeg = b.dataset.a; else linn = b.dataset.l; naita(); };
})();
