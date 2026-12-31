// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Politsei väljakutsed: öine tänav, iga maja on nädalapäev ja iga valgustatud aken 10 väljakutset päevas. Fail valjakutsed.json (tooriistad/avaandmed/turva.py): read kuus liiki × seitse nädalapäeva
let D, on, P, TIPP, VAIKSE, V, L; const nait = {};
const PAEV = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], PAEVAL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], LYHI = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], LIIK = ['Public order', 'Offences against people', 'Traffic offences', 'Helping someone', 'Theft', 'Other call-outs'];
/** Aasta i-s päev: [nädalapäeva number, kuupäev sõnadega]. */
const paev = i => { const d = new Date(Date.UTC(D.aasta, 0, 1 + i)), k = (d.getUTCDay() + 6) % 7; return [k, `${PAEV[k]} ${d.getUTCDate()} ${KUU[d.getUTCMonth()]}`]; };
function naita() {
  const Y = D.paevad, mx = Math.max(...Y), mn = Math.min(...Y), kiht = o => Y.map((v, i) => { const h = v / mx * 78; return paev(i)[0] === on === o ? `<rect x="${o ? i - .4 : i}" y="${(80 - h).toFixed(1)}" width="${o ? 1.8 : 1}" height="${h.toFixed(1)}"/>` : ''; }).join('');
  $('pealkiri').textContent = `${PAEVAL[TIPP]} brings the police the most call-outs, ${nf(P[TIPP])} on average`; $('alapealkiri').textContent = `The quietest day is ${PAEV[VAIKSE]}, with ${nf(P[VAIKSE])} on average. Tap a building to see what happens on that day.`;
  sisuks(`${valik('d', PAEV.map((p, i) => [i, p]), on, 'Day of the week')}<h2>What happens on ${PAEVAL[on]}s? <small>${nf(P[on])} call-outs a day on average</small></h2>${seisuread(LIIK.map((n, i) => [D.read[i][on], n, nf(D.read[i][on])]))}<h2>Call-outs on each day of ${D.aasta}</h2><svg class="aastapaevad" viewBox="0 0 ${Y.length} 80" preserveAspectRatio="none" role="img" aria-label="Call-outs on each day of ${D.aasta}"><g>${kiht(false)}</g><g class="on">${kiht(true)}</g></svg><p class="otsad"><span>January</span><b>${PAEV[on]}</b><span>December</span></p>
    <p>The busiest day was ${paev(Y.indexOf(mx))[1]}, with ${nf(mx)} call-outs. The quietest was ${paev(Y.indexOf(mn))[1]}, with ${nf(mn)}.</p>${V?.kuni === String(D.aasta) ? `<p class="mut">In ${D.aasta} the police were called out ${nf(D.vargusi)} times for theft. The page “Theft” shows ${nf(summa(V.aastad.at(-1)))} thefts, because it includes every theft the police recorded.</p>` : ''}<p class="mut">The averages are our own calculation for the period from ${kp(D.alates)} to ${kp(D.kuni)}.</p><p class="mut">Each lit window is 10 call-outs a day.</p>`);
  L?.nimi(`A street at night where each building is a day of the week. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Politseiauto, rataste vahe on 34 ühikut. */
function auto(x, y, s, u) {
  hele(x, y - 20 * s, 62 * s, '#3f7bff', .3 + .4 * u); c.save(); c.translate(x, y); c.scale(s, s); kuju('#f3f6ff', () => { c.moveTo(-17, -12); c.lineTo(-10, -22); c.lineTo(9, -22); c.lineTo(18, -12); c.closePath(); });
  kuju('#232a66', () => { c.moveTo(-13, -12); c.lineTo(-8, -19.5); c.lineTo(-1.5, -19.5); c.lineTo(-1.5, -12); c.closePath(); c.moveTo(1, -12); c.lineTo(1, -19.5); c.lineTo(8, -19.5); c.lineTo(14, -12); c.closePath(); }); kast(-29, -13, 58, 12, 4, '#f3f6ff'); nelik(-29, -8.5, 58, 3.6, '#2f5fe0');
  for (const a of [-17, 17]) { ketas(a, -1, 5.4, '#05071a'); ketas(a, -1, 2.4, '#c3cdea'); } kast(-6, -25.5, 12, 4, 1.6, segu('#2450c8', '#9cc4ff', u)); kast(26, -11, 3, 3, 1, '#ffe08a'); c.restore();
}
const maht = (t, w, k) => Math.min(k, k * w / laius(t, k, 800));
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#080b24', '#141a4c', '#2b2c66']); if (!D) return;
  const cw = r.w / 7, w = cw * (m ? .76 : .7), tee = r.y + r.h - (m ? 25 : 52), gy = tee - (m ? 20 : 34), ka = m ? 15 : 26, R = Math.ceil(Math.max(...P) / 30), rh = (gy - r.y - ka * 1.7) / (R + .9), ww = w / 3; hele(r.x + r.w / 2, gy, r.w * .62, '#4a5cc0', .22);
  nelik(0, gy, W, tee - gy, '#1a1f45'); nelik(0, tee, W, H - tee, '#0c0f28'); for (let x = -10; x < W; x += m ? 26 : 46) nelik(x, tee + (m ? 20 : 42), m ? 13 : 24, m ? 1.6 : 3, 'rgba(223,230,245,.28)');
  P.forEach((v, k) => {
    const s = k === on, n = Math.round(v / 10), q = Math.ceil(n / 3), h = (q + .7) * rh, x = r.x + cw * (k + .5) - w / 2, y = gy - h; kast(x - 2, y - 3, w + 4, m ? 5 : 8, 2, s ? '#8ea3e6' : '#4a5596'); nelik(x, y, w, h, s ? '#3a4690' : '#262e68');
    for (let i = 0; i < q * 3; i++) nelik(x + ww * (i % 3 + .2), gy - ((i / 3 | 0) + 1) * rh - rh * .02, ww * .6, rh * .66, i < n ? s ? '#ffe08a' : '#b99f62' : 'rgba(11,15,45,.55)');
    silt(nf(v), x + w / 2, y - (m ? 8 : 13), { k: ka, p: 800, l: 0, v: k === TIPP ? '#ff9a5c' : s ? '#fff' : '#c3cdea' }); const p = m ? LYHI[k] : PAEV[k]; silt(p, x + w / 2, gy + (m ? 14.5 : 24), { k: maht(p, cw * .92, m ? 13 : 18), p: s ? 800 : 650, l: 0, v: s ? '#fff' : '#c3cdea' });
  });
  // Auto sõidab valitud maja ette
  const siht = r.x + cw * (on + .5), x = lahene(nait, 'x' + W, siht, .1); if (Math.abs(x - siht) > 1) L.uuesti(); auto(x, tee + (m ? 16 : 34), m ? .62 : 1.25, t ? .5 + .5 * Math.sin(t / 420) : .8);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a, V] = await Promise.all([andmed('valjakutsed'), andmed('vargus').catch(() => null)]); } catch (e) { return viga($('info'), e); }
  D = a; P = PAEV.map((_, k) => summa(a.read.map(q => q[k]))); on = TIPP = P.indexOf(Math.max(...P)); VAIKSE = P.indexOf(Math.min(...P)); const kes = (x, y) => { const r = vaba(); return x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h ? piir(0, 6, (x - r.x) / r.w * 7 | 0) : -1; };
  L = lava(joonista, { klops: (x, y) => { const k = kes(x, y); if (k >= 0) { on = k; naita(); } } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kes(e.clientX, e.clientY) >= 0); });
  $('info').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { on = +b.dataset.d; naita(); } }; naita();
})();
