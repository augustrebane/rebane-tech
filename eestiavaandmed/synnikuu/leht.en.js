// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis kuus sünnib kõige rohkem lapsi: aastaring, iga kompsuke on 50 last. Fail synnikuu.json (tooriistad/avaandmed/rahvas.py), rida on [aasta, [lapsi 12 kuu kaupa]]; sõja-aastatel kuude arve ei ole
let R, j, oma = null, K, k = 0, L, riba, aastaring;      // oma: kuu, mille inimene ise valis; k: kuu, mis on esile tõstetud
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], LUHI = ['Jan', 'Feb', 'March', 'April', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const KUUS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KOMPS = 50, suur = s => s[0].toUpperCase() + s.slice(1);
function naita() {
  const y = R[j][0]; K = R[j][1]; if (!K) {
    $('pealkiri').textContent = `There are no figures by month for ${y}`; $('alapealkiri').textContent = 'For 1941 and 1943–1946 only the figure for the whole year is known. Move the slider forward or back.'; $('info').innerHTML = '';
  } else {
    const J = K.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]), [mx, mi] = J[0], [mn, ni] = J[11]; k = oma ?? mi; const tipud = KUUS.filter((_, i) => K[i] === mx).join(' and '), ees = K.filter(v => v > K[k]).length + 1, samu = K.filter(v => v === K[k]).length;
    $('pealkiri').textContent = `${tipud} had the most births in ${y}`;
    $('alapealkiri').textContent = `${nf(mx)} children were born in ${tipud.includes(' and ') ? 'each of ' : ''}${tipud} and the fewest, ${nf(mn)}, in ${KUUS[ni]}. Tap your birth month.`;
    sisuks(`<h2>${suur(KUUD[k])} ${y}</h2>${faktid([['Born', `${nf(K[k])} children`], ['Average per day', `${Math.round(K[k] / new Date(y, k + 1, 0).getDate())} children`], ['Rank among the months', samu > 1 ? `no. ${ees}–${ees + samu - 1}` : `no. ${ees}`]])}<h2>Births by month</h2>${tulbaread(K.map((v, i) => [v, suur(KUUD[i]), nf(v), i]), 'k', k)}<p class="mut">In the whole year ${nf(K.reduce((a, b) => a + b, 0))} children were born. Each bundle in the picture stands for ${KOMPS} children.</p>`);
  }
  L?.nimi(`The circle of the year: each month has as many bundles as children were born. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Kompsuke: linik, sõlm ja lapse nägu. */
function komps(x, y, s, v) {
  taida(v, () => { c.moveTo(x, y - s * .55); c.bezierCurveTo(x + s * .75, y - s * .35, x + s * .62, y + s * .6, x, y + s * .58); c.bezierCurveTo(x - s * .62, y + s * .6, x - s * .75, y - s * .35, x, y - s * .55); });
  if (s > 4) { ketas(x, y - s * .04, s * .24, '#f6cfae'); kriips(v, Math.max(1, s * .16), () => { c.moveTo(x - s * .12, y - s * .86); c.lineTo(x, y - s * .5); c.lineTo(x + s * .16, y - s * .84); }); }
}
function kurg(x, y, h, t) {
  c.save(); c.translate(x, y); const tiib = t ? Math.sin(t / 420) * .16 : 0; for (const [a, b, d, e] of [[.16, -.28, .1], [.24, -.26, .13]]) kriips('#e8743a', h * .045, () => { c.moveTo(-h * .62, h * a); c.lineTo(h * b, h * d); });
  for (const e of [1, -1]) { const q = e > 0 ? .86 : 1; c.save(); c.translate(-h * .02, h * .01); c.rotate(e > 0 ? -tiib : tiib * .8); taida(e > 0 ? '#cfd8f4' : '#f6f8ff', () => { c.moveTo(h * .1, 0); c.quadraticCurveTo(h * .02, -h * .4, -h * .3, -h * .52 * q); c.lineTo(-h * .2, 0); }); taida('#232952', () => { c.moveTo(-h * .3, -h * .52 * q); c.lineTo(-h * .41, -h * .36 * q); c.lineTo(-h * .2, -h * .02); c.lineTo(-h * .17, -h * .2); }); c.restore(); }
  taida('#f6f8ff', () => { c.moveTo(-h * .34, h * .12); c.quadraticCurveTo(-h * .05, -h * .1, h * .2, -h * .02); c.quadraticCurveTo(h * .36, -h * .05, h * .42, -h * .12); c.lineTo(h * .44, -h * .06); c.quadraticCurveTo(h * .36, h * .06, h * .2, h * .11); c.quadraticCurveTo(0, h * .2, -h * .34, h * .12); });
  ketas(h * .44, -h * .1, h * .06, '#f6f8ff'); ketas(h * .455, -h * .115, h * .012, '#141a45'); taida('#e8743a', () => { c.moveTo(h * .48, -h * .13); c.lineTo(h * .74, -h * .03); c.lineTo(h * .48, -h * .07); }); kriips('#fff2dc', h * .02, () => { c.moveTo(h * .68, -h * .05); c.lineTo(h * .66, h * .1); }); komps(h * .66, h * .2, h * .13, '#ffc4a0'); c.restore();
}
function joonista(t) {
  taevas(t, ['#0b0f2d', '#1d2358', '#403878']); if (!R) return; const m = MOB(), r = vaba(), x0 = r.x + r.w / 2, y0 = r.y + r.h / 2, V = Math.min(r.h / 2 - (m ? 17 : 34), (r.w / 2 - (m ? 25 : 40)) / 1.04), S = V * .4; aastaring = { x: x0, y: y0, S, V };
  if (!K) return silt('No figures by month', x0, y0, { k: m ? 16 : 26 }); hele(x0, y0, V * 1.1, '#6a5ab0', .35);
  // Kompsud mahuvad ringi: teeme neid väiksemaks, kuni suurima kuu omad ära mahuvad
  const reas = (d, b) => Math.max(1, Math.floor((d * .5236 - b * .2) / (b * 1.16))), mahtu = b => { let s = 0; for (let d = S + b; d < V - b * .3; d += b * 1.22) s += reas(d, b); return s; }, vaja = Math.round(Math.max(...K) / KOMPS); let b = V * .085; while (mahtu(b) < vaja) b *= .98;
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6 - Math.PI / 2, on = i === k; if (on) taida('rgba(255,154,92,.16)', () => { c.arc(x0, y0, V * 1.02, a - .25, a + .25); c.arc(x0, y0, S * .96, a + .25, a - .25, true); });
    for (let n = Math.round(K[i] / KOMPS), d = S + b; n > 0; d += b * 1.22) { const q = Math.min(n, reas(d, b)); for (let z = 0; z < q; z++) { const e = a + (z - (q - 1) / 2) * b * 1.16 / d; komps(x0 + Math.cos(e) * d, y0 + Math.sin(e) * d, b * .56, on ? '#ffa766' : ['#f4ecdf', '#c5cef5', '#f3cdda'][(i + z) % 3]); } n -= q; }
    const d = V * 1.04 + (m ? 10 : 20) * (1 + Math.abs(Math.cos(a)) * .9), s = m ? 12.5 : 18; kiri(LUHI[i], x0 + Math.cos(a) * d, y0 + Math.sin(a) * d + s * .35, s, on ? '#ffd0a6' : '#c3cdea', on ? 800 : 600);
  }
  kurg(x0 - V * .02, y0 - V * .1, V * .4, t); kiri(nf(K[k]), x0, y0 + V * .2, m ? 19 : 34, '#ffd0a6', 800); kiri(KUUD[k], x0, y0 + V * .2 + (m ? 14 : 24), m ? 12.5 : 19, '#d9defa', 600);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { d = await andmed('synnikuu'); } catch (e) { return viga($('info'), e); }
  R = d.read; const A0 = R[0][0], A1 = R.at(-1)[0]; j = R.length - 1;
  L = lava(joonista, { klops: (x, y) => { if (!aastaring || !K) return; const q = Math.hypot(x - aastaring.x, y - aastaring.y); if (q < aastaring.S * .4 || q > aastaring.V * 1.25) return; oma = (Math.round((Math.atan2(y - aastaring.y, x - aastaring.x) + Math.PI / 2) / (Math.PI / 6)) + 12) % 12; naita(); } });
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 1960, 1990, A1].map(v => [v, `${v}`]), mangi: 6, muutus: v => { j = v - A0; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { oma = +b.dataset.k; naita(); } }; naita();
})();
