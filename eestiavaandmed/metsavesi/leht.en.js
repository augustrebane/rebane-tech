// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vesi metsas: kus on kraan, kus järv ja kuhu tuleb vesi kaasa võtta. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py), liigi määrasime RMK kirjelduse järgi
let K, liik = 0, on = -1, L; const VARV = ['#7fd0ff', '#5c78d8', '#c9a2c0'], LIIK = ['Tap, well or spring', 'Lake, river or bog', 'Bring your own water'], SUURED = [['Tallinn', 542400, 6588900], ['Tartu', 659300, 6474000], ['Pärnu', 529300, 6471600], ['Narva', 738000, 6587500], ['Kuressaare', 410500, 6457500]];
const mitu = l => K.filter(q => q.l === l).length, lahim = q => K.filter(u => u.l === 0 && u !== q).map(u => [Math.hypot(u.x - q.x, u.y - q.y), u]).sort((a, b) => a[0] - b[0])[0];
function naita() {
  const q = K[on], markus = '<p class="mut">Here are the places where RMK (State Forest) has written something about water. For other places, ask an RMK visitor centre before you go.</p>';
  if (q) {
    const [d, u] = lahim(q); $('pealkiri').textContent = q.n; $('alapealkiri').textContent = `${q.kus}. ${LIIK[q.l]}.`;
    sisuks(`${tagasiNool('All places')}<h2>What does RMK say about water?</h2><p>${q.en || !METS_EN ? esc(q.en || q.t) : `<span lang="et">${esc(q.t)}</span> <small>(in Estonian)</small>`}</p>${faktid([[q.l ? 'Nearest tap, well or spring' : 'Next tap, well or spring', `${esc(u.n)}, ${vm(d)}`]])}${[0, 1, 4, 5, 6, 7].includes(q.tyyp) ? kohalink(q.tyyp, q.x, q.y, q.pn) : ''}${markus}`);
  } else {
    $('pealkiri').textContent = [`${mitu(0)} places have a tap, well or spring`, `${mitu(1)} places have a lake or river`, `${mitu(2)} places need your own water`][liik]; $('alapealkiri').textContent = ['Tap a drop to read what RMK says about water at that place.', 'This water is fine for washing. Bring drinking water from home.', 'RMK says there is no water there, or that you should bring drinking water.'][liik];
    sisuks(`${tulbaread(LIIK.map((n, j) => [mitu(j), n, `${mitu(j)} places`, j]), 'l', liik)}<h2>${LIIK[liik]}</h2><ul class="kohad">${K.map((k, j) => [k, j]).filter(([k]) => k.l === liik).sort((a, b) => a[0].n.localeCompare(b[0].n, 'et')).map(([k, j]) => `<li><button type="button" data-k="${j}"><b>${esc(k.n)}</b><small>${esc(k.kus)}</small></button></li>`).join('')}</ul>${markus}`);
  }
  L?.nimi(q ? `Map of Estonia. Selected: ${q.n}.` : `Map of Estonia, ${mitu(liik)} drops: ${LIIK[liik]}.`); L?.uuesti();
}
function tilk(x, y, s, v, k = c) { k.fillStyle = v; k.beginPath(); k.moveTo(x, y - s * 1.25); k.bezierCurveTo(x + s * .3, y - s * .6, x + s * .8, y - s * .15, x + s * .8, y + s * .3); k.arc(x, y + s * .3, s * .8, 0, Math.PI); k.bezierCurveTo(x - s * .8, y - s * .15, x - s * .3, y - s * .6, x, y - s * 1.25); k.fill(); }
function joonista() {
  const m = MOB(), q = K[on], s = (m ? 5.2 : 9) * Math.min(1.7, SUUM.z ** .4); sihi(eestiRaam(m ? 8 : 20)); if (liigub()) L.uuesti(); joonistaPind(); KATE = [];
  vahele('vallad', m, () => kaardil(() => { for (const v of VALD) { c.fillStyle = '#1d2660'; c.fill(v.tee); c.strokeStyle = '#34408a'; c.lineWidth = px(.8); c.stroke(v.tee); } }));
  for (const l of [2, 1, 0].sort((a, b) => (a === liik) - (b === liik))) for (const u of K) if (u.l === l && u !== q) { const sees = !q && l === liik; c.globalAlpha = sees ? 1 : .3; tilk(...lestis(u.x, u.y), s * (sees ? 1 : .72), VARV[l]); } c.globalAlpha = 1;
  if (q) {
    const [x, y] = lestis(q.x, q.y), [d, u] = lahim(q), [a, b] = lestis(u.x, u.y); hoia(on, x, y); c.setLineDash([5, 5]); c.strokeStyle = '#dff2ff'; c.lineWidth = m ? 1.5 : 2.5; c.beginPath(); c.moveTo(x, y); c.lineTo(a, b); c.stroke(); c.setLineDash([]); tilk(a, b, s * 1.35, VARV[0]);
    hele(x, y, m ? 26 : 50, '#ffffff', .35); tilk(x, y, s * 1.7, VARV[q.l]); const k = m ? 13 : 18, w = laius(q.n, k, 700) / 2, all = b < y; silt(q.n, servas(x, w + 4), all ? y + s * 1.7 + k + 4 : y - s * 2.4, { k }); silt(vm(d), servas((x + a) / 2, 30), (y + b) / 2 + (Math.abs(y - b) < 24 ? (all ? -14 : 24) : 4), { k: m ? 12 : 16, v: '#dff2ff' });
  } else for (const [n, x, y] of SUURED) { const [a, b] = lestis(x, y), k = m ? 11.5 : 17; silt(n, servas(a, laius(n, k, 600) / 2 + 3), b + (m ? 14 : 24), { k, p: 600, v: '#dfe6f5' }); }
}
const mis = (x, y) => K.map((q, j) => { const [a, b] = lestis(q.x, q.y); return [Math.hypot(a - x, b - y) + (q.l === liik ? 0 : 14), j]; }).sort((a, b) => a[0] - b[0])[0], vali = j => { on = j; if (j >= 0) liik = K[j].l; naita(); document.querySelector('.sisu').scrollTop = 0; };
metsaleht(async () => { const [D] = await Promise.all([metsaandmed('metsafaktid'), laeVallad()]); return D[0]; }, D => {
  K = D.read.map(([nr, n, l, x, y, kus, t, en, tyyp]) => ({ nr, pn: n, n: metsanimi(nr, n), l: [0, 0, 1, 2][l], x, y, kus, t, en: METS_EN ? en : '', tyyp }));
  L = lava(joonista, { elav: false, klops: (x, y) => { const [d, j] = mis(x, y); if (d < 34) vali(j); else if (on >= 0) vali(-1); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY)[0] < 26)); naita();
  ajalugu.lisa.k = [() => on >= 0 ? K[on].nr : '', v => { const j = K.findIndex(q => String(q.nr) === String(v)); on = j; if (j >= 0) liik = K[j].l; naita(); }];
}, { nupp: (d, b) => { if (b.matches('.tagasi')) vali(-1); else if (d.l) { liik = +d.l; on = -1; naita(); } else if (d.k) vali(+d.k); } });
