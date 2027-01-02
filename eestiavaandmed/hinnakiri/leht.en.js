// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tervisekassa hinnakiri 1997–2027: haigla, mille katusel on suur monitor hinna joonega, ja üheksa tuba. Fail hinnad.json (tooriistad/avaandmed/hinnakiri.py)
let R, POOD, MUUTUS, nr = 0, aasta = 2027, riba, L;
const A0 = 1997, A1 = 2027, TUBA = { vastuvott: 'Appointments', perearst: 'Family doctor', uuring: 'Scans and tests', analyys: 'Lab tests', hammas: 'Teeth', haigla: 'In hospital', opp: 'Operations', uks: '', synnitus: 'Childbirth', ravi: 'Treatment' }, TOAD = Object.keys(TUBA);
const eur = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), kordi = v => `${nf(Math.round(v * 10) / 10, 1)} times`, hind = (q, a) => q.v[a - q.a], kroone = (q, a) => q.k?.[a - q.a], toas = t => R.filter(q => q.t === t), misEest = q => `for ${q.y}`;
function naita() {
  const q = R[nr], v = hind(q, aasta), mille = misEest(q), kr = kroone(q, aasta), uus = aasta === A1;
  $('pealkiri').textContent = v ? `${q.n}: €${eur(v)}` : `${q.n}: no price`;
  $('alapealkiri').textContent = !v ? `We found no ${aasta} price that can be compared with today’s. The first one is from ${q.a}.` : `This is what the Health Insurance Fund ${uus ? 'pays' : 'paid'} ${mille}. ${uus ? 'In force from 1\u00a0January 2027.' : kr ? `On 1\u00a0July ${aasta} the price was ${nf(kr, kr % 1 ? 1 : 0)} kroons.` : `In force on 1\u00a0July ${aasta}.`}`;
  L?.nimi(`A hospital with a large monitor on its roof. The line on the monitor: ${q.n}, price in ${q.a}–${A1}. ${v ? `In ${aasta} it was ${eur(v)} euros.` : ''}`); L?.uuesti();
}
/** Paneeli sisu muutub ainult siis, kui valitakse teine teenus: liuguri all püsib kõik paigal. */
function paneel() {
  const q = R[nr], y0 = Math.max(q.a, 1999), k = q.v.at(-1) / hind(q, y0), p = POOD && POOD.at(-1) / POOD[y0 - 1998], ekr = q.k?.[y0 - q.a], M = R.map((r, i) => ({ r, i, a: r.v.at(-2), b: r.v.at(-1), u: r.v.at(-1) / r.v.at(-2) - 1 })), rida = o => [Math.abs(o.u), `${o.r.n}<small>€${eur(o.a)} → €${eur(o.b)}</small>`, `${o.u < 0 ? '−' : '+'}${nf(Math.abs(o.u * 100), 1)}%`, o.i];
  sisuks(`<label class="ametivalik">Pick a service or tap a room in the picture<select id="teenus">${TOAD.filter(t => TUBA[t]).map(t => `<optgroup label="${TUBA[t]}">${toas(t).map(r => `<option value="${R.indexOf(r)}"${r === q ? ' selected' : ''}>${r.n}</option>`).join('')}</optgroup>`).join('')}</select></label>
<h2>How many times higher is the price? <small>From ${y0} to now</small></h2>${seisuread([[k, q.n, kordi(k), true], ...(p ? [[p, 'Prices in general', kordi(p)]] : [])])}${p ? '<p class="mut">Prices in general: food, housing, services and everything else together (consumer price index up to November 2026).</p>' : ''}${faktid([[`Price in ${y0}`, `${ekr ? `${nf(ekr, ekr % 1 ? 1 : 0)} kroons or ` : ''}€${eur(hind(q, y0))}`], ['Price in 2027', `€${eur(q.v.at(-1))}`]])}${q.m ? `<p class="mut">${q.m}</p>` : ''}
<h2>Prices in the same room <small>${TUBA[q.t]}, January 2027</small></h2>${tulbaread(toas(q.t).map(r => [r.v.at(-1), `${r.n}<small>${misEest(r)}</small>`, `€${r.v.at(-1) < 1e4 ? eur(r.v.at(-1)) : nf(Math.round(r.v.at(-1)))}`, R.indexOf(r)]).sort((a, b) => b[0] - a[0]), 't', nr)}
<h2>What got cheaper on 1 January 2027? <small>Among the services shown here</small></h2>${tulbaread(M.filter(o => o.u < -.001).sort((a, b) => a.u - b.u).map(rida), 't')}<h2>What went up in price?</h2>${tulbaread(M.filter(o => o.u > .004).sort((a, b) => b.u - a.u).map(rida), 't')}<p class="mut">In the whole price list ${nf(MUUTUS.tousis)} prices rose, ${nf(MUUTUS.langes)} fell and ${nf(MUUTUS.sama)} stayed the same. Most rises were very small: ${nf(MUUTUS.pisut)} prices rose by less than 0.5%.</p>`);
}
function vahetaTeenus(i) { nr = +i; paneel(); if (aasta < R[nr].a) riba.sea(R[nr].a); else naita(); }
/* ---- Pilt ---- */
const O = { a0: 0, max: 0, v: [] }, HELK = '#7df5c4', joonvarv = (x0, y0, x1, y1, ...V) => { const G = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
/** Mõõdud: all kahekordne maja, katusel monitor. */
function kava() {
  const r = vaba(), m = MOB(), w = Math.min(r.w, r.h * (m ? 3 : 1.7)), x = r.x + (r.w - w) / 2, maa = m ? 6 : piir(20, 60, r.h * .045), hh = m ? piir(46, 84, r.h * .19) : piir(84, 210, r.h * .17), v = m ? 4 : 10, all = r.y + r.h - maa, maja0 = all - 2 * hh - 3 * v, post = m ? 7 : piir(16, 40, r.h * .035);
  const T = TOAD.map((t, i) => { const b = (w - 6 * v) / 5; return { t, x: x + v + i % 5 * (b + v), y: maja0 + v + (i / 5 | 0) * (hh + v), w: b, h: hh }; }), my = r.y, mh = maja0 - post - my, k = m ? 5 : 12, E = { x: x + k, y: my + k, w: w - 2 * k, h: mh - 2 * k };
  const kitsas = m && E.h < 118, kk = m ? 11.5 : piir(13, 18, E.h * .034), mx = Math.max(...R[nr].v) * 1.08, samm = sammuks(mx, kitsas ? 2 : 4), suurim = Math.floor(mx / samm) * samm; c.font = `600 ${kk}px Bricolage`; const g = { x: E.x + (m ? 16 : 34) + c.measureText(teljel(suurim, samm)).width, y: E.y + (kitsas ? 33 : m ? piir(50, 64, E.h * .36) : piir(74, 130, E.h * .27)), x1: E.x + E.w - (m ? 14 : 30), y1: E.y + E.h - (m ? 20 : 38) };
  return { r, m, kitsas, kk, samm, x, w, v, all, maja0, post, T, E, my, mh, k, g, X: a => g.x + (a - A0) / (A1 - A0) * (g.x1 - g.x), Y: q => g.y1 - q / O.max * (g.y1 - g.y) };
}
const teljel = (v, s) => `${nf(v, s < 1 ? 1 : 0)} €`;
const kaar = (w, v, ...P) => { c.strokeStyle = v; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => p.length === 2 ? i ? c.lineTo(...p) : c.moveTo(...p) : c.bezierCurveTo(...p)); c.stroke(); };
// Iga tuba joonistatakse ruutu -1..1, põrand on y = 1
const ESE = {
  vastuvott() { rk(-.95, .1, 1.35, .13, .05, '#e0ac7c'); rk(-.88, .2, .1, .8, .03, '#b87a4c'); rk(.2, .2, .1, .8, .03, '#b87a4c'); rk(-.72, -.55, .74, .5, .06, '#dfe7ff'); rk(-.65, -.48, .6, .36, .03, '#4f86d9'); rk(-.4, -.06, .1, .18, .02, '#aebbe0'); rk(.56, -.35, .12, .8, .05, '#4fb3a5'); rk(.3, .36, .46, .13, .06, '#4fb3a5'); rk(.49, .48, .08, .42, .02, '#98a2c0'); rk(.32, .88, .42, .1, .05, '#98a2c0'); },
  perearst() { kaar(.13, '#dfe7ff', [-.58, -.85], [-.62, .1, -.3, .25, -.14, .25], [.06, .25, .36, .1, .3, -.85]); kaar(.13, '#5b6ca8', [-.14, .25], [-.14, .95, .62, 1, .62, .3]); ovaal(.62, .12, .27, .27, '#dfe7ff'); ovaal(.62, .12, .15, .15, '#e2564f'); ovaal(-.58, -.86, .1, .1, '#e2564f'); ovaal(.3, -.86, .1, .1, '#e2564f'); },
  uuring() { ovaal(.28, .02, .72, .82, '#dfe7ff'); ovaal(.28, .02, .6, .7, '#b9c6e6'); ovaal(.28, .06, .36, .42, '#1b2250'); rk(-.98, .2, 1.3, .15, .07, '#7fc4b4'); rk(-.98, .08, .34, .14, .06, '#f3f6ff'); rk(-.8, .34, .24, .66, .04, '#98a2c0'); rk(-.02, .82, .62, .18, .05, '#98a2c0'); ovaal(.28, -.66, .06, .06, '#7df5c4'); },
  analyys() { for (const [x, v, h] of [[-.62, '#e2564f', .5], [-.12, '#f0b04a', .74], [.38, '#7fb0e8', .4]]) { rk(x, -.82, .3, 1.5, .15, 'rgba(223,231,255,.55)'); rk(x + .04, .62 - h, .22, h, .1, v); rk(x - .05, -.88, .4, .13, .05, '#dfe7ff'); } rk(-.9, .1, 1.8, .16, .05, '#b87a4c'); rk(-.9, .78, 1.8, .2, .05, '#b87a4c'); rk(-.9, .1, .12, .86, .03, '#8f5c39'); rk(.78, .1, .12, .86, .03, '#8f5c39'); },
  hammas() { c.fillStyle = '#f6f8ff'; c.beginPath(); c.moveTo(0, -.62); c.bezierCurveTo(-.3, -.9, -.9, -.82, -.82, -.2); c.bezierCurveTo(-.76, .2, -.6, .3, -.52, .75); c.bezierCurveTo(-.46, 1.06, -.24, 1, -.2, .7); c.bezierCurveTo(-.14, .3, .14, .3, .2, .7); c.bezierCurveTo(.24, 1, .46, 1.06, .52, .75); c.bezierCurveTo(.6, .3, .76, .2, .82, -.2); c.bezierCurveTo(.9, -.82, .3, -.9, 0, -.62); c.fill(); kaar(.1, '#c5d2f2', [-.58, -.2], [-.6, -.5, -.44, -.6, -.3, -.58]); },
  haigla() { rk(-.98, -.25, .1, 1.25, .04, '#98a2c0'); rk(.84, .05, .1, .95, .04, '#98a2c0'); rk(-.9, .36, 1.76, .16, .05, '#98a2c0'); rk(-.88, .14, 1.72, .26, .1, '#f3f6ff'); rk(-.84, -.04, .5, .24, .1, '#dfe7ff'); rk(-.3, .04, 1.14, .34, .1, '#7fb0e8'); rk(.56, -.95, .06, 1, .02, '#c3cbe2'); rk(.3, -.95, .34, .06, .02, '#c3cbe2'); rk(.2, -.88, .24, .4, .07, '#bfe6ff'); kaar(.04, '#bfe6ff', [.32, -.5], [.32, -.2, .1, -.2, .05, .05]); },
  opp() { const g = c.createLinearGradient(0, -.5, 0, .5); g.addColorStop(0, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,240,190,0)'); hulk(g, [-.36, -.52], [.36, -.52], [.85, .5], [-.85, .5]); rk(-.04, -1, .08, .3, .02, '#98a2c0'); c.fillStyle = '#dfe7ff'; c.beginPath(); c.ellipse(0, -.5, .52, .3, 0, Math.PI, 0); c.fill(); rk(-.52, -.52, 1.04, .09, .04, '#fff3c4'); rk(-.88, .36, 1.76, .17, .07, '#7fc4b4'); rk(-.88, .24, .36, .14, .06, '#f3f6ff'); rk(-.09, .5, .18, .42, .02, '#98a2c0'); rk(-.4, .88, .8, .12, .05, '#98a2c0'); },
  synnitus(t) { kaar(.05, '#c3cbe2', [.72, .2], [.9, -1.1, .2, -1, .05, -.9]); for (const [x, v] of [[-.2, '#f0c04a'], [.06, '#ff9fb0'], [.32, '#7fb0e8']]) { const d = Math.sin(t / 900 + x * 5) * .04; kaar(.025, '#c3cbe2', [x, -.86], [x + d, -.6]); ovaal(x + d, -.52, .1, .1, v); } rk(-.14, -.9, .5, .05, .02, '#c3cbe2'); hulk('#e0ac7c', [-.85, .02], [.85, .02], [.66, .68], [-.66, .68]); rk(-.74, -.1, 1.48, .2, .1, '#f3f6ff'); ovaal(-.46, -.1, .2, .17, '#ffd9bd'); rk(-.24, -.14, .92, .26, .12, '#ff9fb0'); kaar(.11, '#b87a4c', [-.82, .72], [-.4, 1.02, .4, 1.02, .82, .72]); },
  ravi() { for (let i = 0; i < 6; i++) rk(-.95, -.9 + i * .31, .8, .09, .04, '#e0ac7c'); rk(-.98, -.98, .09, 1.98, .03, '#b87a4c'); rk(-.2, -.98, .09, 1.98, .03, '#b87a4c'); ovaal(.46, .5, .5, .5, '#ff8a5c'); ovaal(.34, .32, .16, .12, 'rgba(255,255,255,.4)'); },
  uks(t) { rk(-.8, -.42, 1.6, 1.42, .05, '#dfe7ff'); for (const x of [-.7, .04]) rk(x, -.32, .66, 1.32, .03, '#8fd0ee'); rk(-.02, -.32, .04, 1.32, 0, '#dfe7ff'); rk(-.95, -.56, 1.9, .16, .05, '#c9d4f4'); ovaal(0, -.8, .24, .24, '#e2564f'); rk(-.05, -.94, .1, .28, .01, '#fff'); rk(-.14, -.85, .28, .1, .01, '#fff'); },
};
function majaPilt(K, t) {
  const { m, x, w, v, all, maja0, post, T, r } = K, sel = R[nr].t;
  c.fillStyle = joonvarv(0, all, 0, all + 90, '#2a2450', '#171436'); c.fillRect(0, all, W, H - all); c.fillStyle = 'rgba(255,190,140,.25)'; c.fillRect(0, all, W, 1.5);
  hele(x + w / 2, all, w * .6, '#ffb978', .16);
  for (const q of [.16, .84]) { rk(x + w * q - (m ? 3 : 7), maja0 - post - 4, m ? 6 : 14, post + 8, 2, '#39437c'); }
  rk(x, maja0, w, all - maja0, m ? 6 : 12, joonvarv(0, maja0, 0, all, '#48538f', '#333c73')); c.fillStyle = '#5d69a8'; c.fillRect(x - (m ? 2 : 6), maja0 - (m ? 2 : 4), w + (m ? 4 : 12), m ? 3 : 6);
  for (const q of T) {
    const on = q.t === sel, uks = q.t === 'uks', kiri = uks ? 0 : m ? 15 : piir(22, 34, q.h * .2), s = Math.min(q.w * .4, (q.h - kiri) * .41), u = lahene(O, `tuba${q.t}`, on ? 1 : 0, .14);
    c.save(); c.beginPath(); c.roundRect(q.x, q.y, q.w, q.h, m ? 4 : 8); c.clip();
    c.fillStyle = joonvarv(0, q.y, 0, q.y + q.h, segu('#39406f', '#ffd9a0', u * .9), segu('#2a3160', '#e79a72', u * .9)); c.fillRect(q.x, q.y, q.w, q.h); hele(q.x + q.w / 2, q.y, q.w * .7, '#ffe2b0', .22 + .3 * u);
    c.fillStyle = segu('#1f2550', '#8a4a44', u); c.fillRect(q.x, q.y + q.h - kiri, q.w, kiri);
    c.globalAlpha = .82 + .18 * u; c.translate(q.x + q.w / 2, q.y + (q.h - kiri) / 2 + s * .04); c.scale(s, s); ESE[q.t](t); c.restore();
    if (!uks) { const k0 = m ? 12 : piir(13, 20, q.h * .12), k = Math.min(k0, k0 * (q.w - 4) / laius(TUBA[q.t], k0, 750)); silt(TUBA[q.t], q.x + q.w / 2, q.y + q.h - kiri / 2 + k * .35, { k, p: 750, v: on ? '#fff' : '#dbe3fb', l: 0 }); }
    if (on) { c.strokeStyle = '#ffb36b'; c.lineWidth = m ? 2 : 3; c.beginPath(); c.roundRect(q.x, q.y, q.w, q.h, m ? 4 : 8); c.stroke(); }
  }
  // suurel ekraanil on maja kõrval puud ja kiirabiauto
  const vaba0 = (r.w - w) / 2; if (!m && vaba0 > 150) { for (const [px, k] of [[x - vaba0 * .62, 1], [x - vaba0 * .3, .72], [x + w + vaba0 * .78, .9]]) { rk(px - 5 * k, all - 60 * k, 10 * k, 60 * k, 2, '#3a2c52'); ovaal(px, all - 100 * k, 44 * k, 58 * k, '#2c5a5c'); ovaal(px - 12 * k, all - 112 * k, 22 * k, 30 * k, '#3a7270'); } c.save(); c.translate(x + w + vaba0 * .36, all - 34); c.scale(46, 46); ESE.auto(t); c.restore(); }
}
ESE.auto = t => { rk(-1.2, -.75, 1.6, 1.2, .1, '#f3f6ff'); hulk('#f3f6ff', [.38, -.5], [.82, -.5], [1.2, -.02], [1.2, .45], [.38, .45]); hulk('#7fb0e8', [.5, -.38], [.76, -.38], [1.02, -.02], [.5, -.02]); rk(-1.2, .08, 2.4, .14, 0, '#e2564f'); rk(-.56, -.52, .14, .44, .02, '#e2564f'); rk(-.71, -.37, .44, .14, .02, '#e2564f'); rk(-.2, -.88, .34, .13, .05, Math.sin(t / 260) > 0 ? '#6fb4ff' : '#3a62a8'); for (const x of [-.7, .72]) { ovaal(x, .46, .25, .25, '#1b2250'); ovaal(x, .46, .11, .11, '#c3cbe2'); } };
/** Ümmargune samm telje jaoks. */
const sammuks = (mx, n) => { const p = 10 ** Math.floor(Math.log10(mx / n)); return [1, 2, 5, 10].map(k => k * p).find(s => mx / s <= n); };
function monitor(K, t) {
  const { m, kitsas, kk, samm, x, w, my, mh, k, E, g, X, Y } = K, q = R[nr], mx = Math.max(...q.v), n = A1 - A0 + 1; lahene(O, 'max', mx * 1.08, .13); lahene(O, 'a0', q.a, .16); lahene(O, 'nyyd', aasta, .3); for (let i = 0; i < n; i++) lahene(O.v, i, hind(q, A0 + i) ?? q.v[0], .13);
  c.fillStyle = 'rgba(6,8,28,.45)'; c.beginPath(); c.roundRect(x + 3, my + 6, w, mh, m ? 12 : 22); c.fill();
  rk(x, my, w, mh, m ? 12 : 22, joonvarv(0, my, 0, my + mh, '#56629e', '#2c3568')); rk(E.x, E.y, E.w, E.h, m ? 8 : 12, joonvarv(0, E.y, 0, E.y + E.h, '#071a33', '#0a1230'));
  c.save(); c.beginPath(); c.roundRect(E.x, E.y, E.w, E.h, m ? 8 : 12); c.clip(); hele(E.x + E.w * .7, E.y + E.h * .3, E.w * .6, '#1f8a78', .2);
  // teljed
  for (let v = 0; v <= O.max; v += samm) { const y = Y(v); c.fillStyle = `rgba(150,220,220,${v ? .13 : .3})`; c.fillRect(g.x, y, g.x1 - g.x, 1); if (v) silt(teljel(v, samm), g.x - 7, y + kk * .35, { k: kk, p: 600, j: 'right', v: '#a9c3d6', l: 0 }); }
  for (const a of m ? [1997, 2004, 2011, 2019, 2027] : [1997, 2000, 2005, 2011, 2015, 2020, 2027]) { c.fillStyle = 'rgba(150,220,220,.1)'; c.fillRect(X(a), g.y, 1, g.y1 - g.y); silt(a, a === A1 ? g.x1 + (m ? 8 : 12) : X(a), g.y1 + kk * 1.35, { k: kk, p: 600, j: a === A1 ? 'right' : 'center', v: '#a9c3d6', l: 0 }); }
  const xe = X(2010.5); c.setLineDash([3, 4]); kaar(1, 'rgba(255,200,140,.5)', [xe, g.y], [xe, g.y1]); c.setLineDash([]);
  // hinna joon astmetena: kuni valitud aastani ere, edasi tuhm
  const a0 = O.a0, tee = () => { c.beginPath(); let y = Y(O.v[Math.round(a0) - A0]); c.moveTo(X(Math.max(A0, a0 - .5)), y); for (let a = Math.round(a0); a <= A1; a++) { const u = Y(O.v[a - A0]); c.lineTo(X(Math.max(A0, a - .5)), u); c.lineTo(X(Math.min(A1, a + .5)), u); } };
  const joon2 = (a, l) => { tee(); c.lineJoin = 'round'; c.strokeStyle = HELK; c.globalAlpha = a; c.lineWidth = l; c.stroke(); c.globalAlpha = 1; }, ots = X(Math.min(A1, O.nyyd + .5)), l = m ? 2.4 : 4; joon2(.3, l * .8);
  c.save(); c.beginPath(); c.rect(E.x, E.y, ots - E.x, E.h); c.clip(); tee(); c.lineTo(X(A1), g.y1); c.lineTo(X(Math.max(A0, a0 - .5)), g.y1); c.fillStyle = joonvarv(0, g.y, 0, g.y1, 'rgba(125,245,196,.34)', 'rgba(125,245,196,.02)'); c.fill(); joon2(.1, l * 5); joon2(.2, l * 2.6); joon2(1, l); c.restore();
  if (q.enne) { const ex = X(A0), ey = Y(q.enne[2]); c.setLineDash([2, 5]); kaar(1.5, 'rgba(125,245,196,.5)', [ex, ey], [X(q.a - .5), Y(O.v[q.a - A0])]); c.setLineDash([]); ovaal(ex, ey, m ? 3 : 5, m ? 3 : 5, HELK); }
  // valitud aasta
  const v = hind(q, aasta), px = X(O.nyyd), py = Y(v ? O.v[aasta - A0] : 0), rr = m ? 5 : 9, look = rahulik.matches ? 0 : (t / 1100) % 1; kaar(1.5, 'rgba(255,179,107,.75)', [px, g.y], [px, g.y1]); if (v) { c.globalAlpha = 1 - look; c.strokeStyle = '#ffb36b'; c.lineWidth = 2; c.beginPath(); c.arc(px, py, rr * (1 + look * 2.2), 0, 7); c.stroke(); c.globalAlpha = 1; ovaal(px, py, rr + 2, rr + 2, '#08162f'); ovaal(px, py, rr, rr, '#ffb36b'); }
  if (!kitsas) { silt('kroons', xe - 7, g.y + kk * .9, { k: kk, p: 600, j: 'right', v: '#e2c3a0', l: 3, s: '#08162f' }); silt('euros', xe + 7, g.y + kk * .9, { k: kk, p: 600, j: 'left', v: '#e2c3a0', l: 3, s: '#08162f' }); }
  // päis: nimi, aasta ja hind suurelt
  const px0 = E.x + (m ? 11 : 26), yl = E.y + (m ? 20 : piir(36, 58, E.h * .11)), hk = m ? piir(20, 30, E.h * .15) : piir(38, 76, E.h * .135), arv = v ? `€${eur(v)}` : 'no price', sk = Math.min(hk, hk * E.w * .5 / laius(arv, hk, 800)), aw = laius(arv, sk, 800), nk0 = m ? 14.5 : piir(20, 32, E.h * .06), nk = Math.min(nk0, nk0 * (E.w - aw - (m ? 34 : 80)) / laius(q.n, nk0, 800));
  silt(q.n, px0, yl, { k: nk, p: 800, j: 'left', v: '#eafff6', l: 0 }); if (!kitsas) silt(aasta === A1 ? 'January 2027' : `July ${aasta}`, px0, yl + nk0 * 1.25, { k: nk0 * .82, p: 600, j: 'left', v: '#ffc68f', l: 0 }); c.shadowColor = '#3fe0a6'; c.shadowBlur = m ? 10 : 24; silt(arv, E.x + E.w - (m ? 11 : 26), yl + (sk - nk0) * .62, { k: sk, p: 800, j: 'right', v: HELK, l: 0 }); c.shadowBlur = 0;
  c.restore();
}
function joonista(t) { const K = kava(); taevas(t, ['#0b0f2d', '#232356', '#51407a']); majaPilt(K, t); monitor(K, t); }
const tabas = (x, y) => { const K = kava(), q = K.T.find(q => q.t !== 'uks' && x >= q.x - 3 && x <= q.x + q.w + 3 && y >= q.y - 3 && y <= q.y + q.h + 3); return q ? { t: q.t } : x > K.g.x - 12 && x < K.g.x1 + 14 && y > K.g.y - 8 && y < K.g.y1 + 24 ? { a: piir(1999, A1, Math.round(A0 + (x - K.g.x) / (K.g.x1 - K.g.x) * (A1 - A0))) } : null; };
(async () => {
  if (MOB() && innerHeight < 700) { leht.dataset.osa = '.47'; leheKoht(1); }
  $('info').innerHTML = '<p class="ootab">Loading prices …</p>'; let d, p; try { [d, p] = await Promise.all([hangi('hinnad.json'), andmed('tarbijahind').catch(() => null)]); } catch (e) { return viga($('info'), e); }
  R = d.read; if (document.documentElement.lang === 'en') for (const r of R) [r.n, r.y, r.m] = r.e; MUUTUS = d.muutus; POOD = p?.algus === 1998 ? p.read.find(r => r[0] === 'Kokku')?.[1] : null;
  L = lava(joonista, { klops: (x, y) => { const k = tabas(x, y); if (!k) return; if (k.a) return riba.sea(k.a); const T = toas(k.t); vahetaTeenus(R.indexOf(T[(T.indexOf(R[nr]) + 1) % T.length])); } }); L.C.addEventListener('pointermove', e => L.osutab(!!tabas(e.clientX, e.clientY)));
  riba = ajariba({ min: 1999, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [1999, 2005, 2011, 2019, 2027].map(a => [a, a]), mangi: 4, muutus: v => { aasta = v; naita(); } }); paneel(); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; vahetaTeenus(b.dataset.t); if (b.closest('.tervisread')) { leheKoht(1); document.querySelector('.sisu').scrollTop = 0; } }; $('info').onchange = e => { if (e.target.id === 'teenus') vahetaTeenus(e.target.value); };
})();
