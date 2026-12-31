// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Olmeprügi elaniku kohta prügikottidena. Fail prygi.json (tooriistad/avaandmed/energia.py), rida on [aasta, kokku kg, ringlusse, põletati energiaks, prügimäele]; viimased kolm on null, kui neid ei teata
let R, i, riba, L, valitud = null; const KG = 10;      // KG: mitu kilo on üks kott
const KUHU = [['Recycled', '#7fd08a'], ['Burned for heat and power', '#ff9a5c'], ['Sent to landfill', '#8b93b8'], ['Other or unknown', '#565e8c']];
/** Neli osa kilodes või null. */
const osad = q => q[2] === null ? null : [q[2], q[3], q[4], Math.max(0, q[1] - q[2] - q[3] - q[4])];
function naita() {
  const q = R[i], [y, kg] = q, o = osad(q), viimane = R.findLast(osad)[0], esimene = R.find(osad)[0], uus = R.at(-1), vahim = R.reduce((a, b) => b[1] < a[1] ? b : a), teadmata = `It is not yet known where the rubbish of ${uus[0]} went.`;
  $('pealkiri').textContent = `Estonia made ${kg} kg of municipal waste per person in ${y}`;
  $('alapealkiri').textContent = `That is about ${Math.round(kg / KG)} bin bags of ${KG} kg each. ${o ? `${Math.round(o[0] / kg * 100)}% was recycled and ${Math.round(o[2] / kg * 100)}% went to landfill.` : y > viimane ? teadmata : `Figures on where the rubbish went start in ${esimene}.`}`;
  sisuks(`<h2>How much rubbish was there each year? <small>Per person</small></h2><div id="aastad"></div>${o ? `<h2>Where did the rubbish go? <small>Kilograms per person in ${y}</small></h2>${tulbaread(KUHU.map(([n, v], k) => [o[k], tapiga(v, n), o[k], k]), 'g', valitud ?? -1)}` : ''}${faktid([[`${R[0][0]}`, `${R[0][1]} kg`], [`Least rubbish, in ${vahim[0]}`, `${vahim[1]} kg`], [`${uus[0]}`, `${uus[1]} kg`]])}${y === 2023 ? '<p class="mut">The amount sent to landfill in 2023 is far smaller in the source than in other years; no reason is given.</p>' : ''}${o && y === viimane && viimane < uus[0] ? `<p class="mut">${teadmata}</p>` : ''}`);
  aastagraaf($('aastad'), { algus: R[0][0], V: R.map(r => r[1]), esile: y, nimi: 'Rubbish per person', loe: v => `${v} kg`, vali: y => riba.sea(y) });
  L?.nimi(`A person and a pile of bin bags, ${KG} kg in each. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}
function kott(x, y, w, v, nr) {
  const h = w * 1.02, d = (juhus(nr * 77 + 5)() - .5) * .1 * w, tume = u => segu(v, '#10143c', u), helendav = u => segu(v, '#ffffff', u); ell(x, y, w * .46, w * .07, 'rgba(5,8,30,.35)');
  kuj(yleminek(x - w * .4, y - h, x + w * .45, y, helendav(.22), v, tume(.42)), () => { c.moveTo(x - w * .08 + d, y - h * .82); c.bezierCurveTo(x - w * .3, y - h * .74, x - w * .52, y - h * .42, x - w * .46, y - h * .1); c.quadraticCurveTo(x - w * .4, y + h * .02, x, y); c.quadraticCurveTo(x + w * .42, y + h * .02, x + w * .46, y - h * .12); c.bezierCurveTo(x + w * .5, y - h * .45, x + w * .3, y - h * .74, x + w * .08 + d, y - h * .82); });
  kuj(helendav(.12), () => { c.moveTo(x + d - w * .05, y - h * .8); c.lineTo(x + d - w * .17, y - h * 1.02); c.lineTo(x + d, y - h * .93); c.lineTo(x + d + w * .16, y - h * 1.03); c.lineTo(x + d + w * .05, y - h * .8); }); jooneks(tume(.5), Math.max(1.4, w * .035), () => { c.moveTo(x + d - w * .09, y - h * .81); c.lineTo(x + d + w * .09, y - h * .81); });
  jooneks('rgba(16,20,60,.22)', Math.max(1, w * .02), () => { c.moveTo(x + d - w * .03, y - h * .76); c.quadraticCurveTo(x - w * .2, y - h * .5, x - w * .18, y - h * .25); c.moveTo(x + d + w * .03, y - h * .76); c.quadraticCurveTo(x + w * .16, y - h * .5, x + w * .2, y - h * .3); });
}
/** Inimene kõrgusega `h`, jalad punktis x, y. */
function inimene(x, y, h) {
  const nahk = '#ffcfa8', riie = '#e0621c'; ell(x, y, h * .13, h * .02, 'rgba(5,8,30,.4)'); for (const a of [-.085, .01]) kast(x + h * a, y - h * .47, h * .075, h * .47, h * .03, '#3f5fb8'); kast(x - h * .1, y - h * .035, h * .095, h * .035, h * .015, '#1a1f48'); kast(x + h * .008, y - h * .035, h * .095, h * .035, h * .015, '#1a1f48');
  kast(x - h * .105, y - h * .83, h * .21, h * .4, h * .05, riie); jooneks(riie, h * .055, () => { c.moveTo(x - h * .095, y - h * .77); c.lineTo(x - h * .135, y - h * .5); c.moveTo(x + h * .095, y - h * .77); c.lineTo(x + h * .135, y - h * .5); }); for (const a of [-.137, .137]) ketas(x + h * a, y - h * .47, h * .027, nahk);
  kast(x - h * .025, y - h * .87, h * .05, h * .07, 0, nahk); ketas(x, y - h * .925, h * .068, nahk); kuj('#5a3a2a', () => c.arc(x, y - h * .935, h * .072, Math.PI * 1.02, Math.PI * 1.98));
}
function joonista(t) {
  const r = ala(), y0 = r.b - (r.m ? 16 : 42); taevas(t, ['#0a0f30', '#232a63', '#6a5488']); if (!R) return; kunkad(y0 - r.h * .03, 3, 140, 1, '#171c48'); c.fillStyle = '#2a2f5e'; c.fillRect(0, y0, W, H - y0); c.fillStyle = '#363c72'; c.fillRect(0, y0, W, 3);
  // Kuhja alumises reas on kõige rohkem kotte, igas järgmises üks vähem
  const [y, kg] = R[i], o = osad(R[i]), n = Math.ceil(kg / KG - .05), read = []; let B = 1, s = 0; while (B * (B + 1) / 2 < Math.max(...R.map(q => q[1])) / KG - .5) B++; for (let k = B; k > 0 && s < n; k--) { const m = Math.min(k, n - s); read.push(m); s += m; }
  const kw = Math.min(r.w * (r.m ? .76 : .7) / B, (y0 - r.y) * .98 / (6.6 * .86)), x0 = r.x + r.w * (r.m ? .24 : .25), J = []; let nr = 0; read.forEach((m, l) => { for (let k = 0; k < m; k++) J.push([x0 + kw * (.5 + k + l * .5), y0 - l * kw * .98 * .74, nr++]); });
  const mis = k => { if (!o) return -1; let q = 0; for (let j = 0; j < 4; j++) { q += o[j]; if ((k + .5) * KG < q) return j; } return 3; };
  inimene(r.x + r.w * (r.m ? .12 : .13), y0, kw / 55 * 175);      // inimene on 175 cm, 10 kg kott umbes 55 cm lai
  for (const [x, y, k] of J.reverse()) { const j = mis(k), v = j < 0 ? '#6f78ac' : KUHU[j][1], h = k === n - 1 && kg % KG ? Math.max(.45, kg % KG / KG) : 1; kott(x, y, kw * (h < 1 ? .75 : 1) * 1.06, valitud === null || j < 0 || j === valitud ? v : segu(v, '#23295c', .78), k); }
  const x = r.x + r.w - (r.m ? 2 : 10); silt(`${y}`, x, r.y + (r.m ? 24 : 50), { k: r.m ? 24 : 46, p: 800, j: 'right' }); silt(`1 bag = ${KG} kg`, x, r.y + (r.m ? 42 : 80), { k: r.m ? 12 : 16, p: 600, v: '#c3cdea', j: 'right' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('prygi'); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.findLastIndex(osad); const [A0, A1] = [R[0][0], R.at(-1)[0]]; L = lava(joonista, { elav: false });
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { valitud = valitud === +b.dataset.g ? null : +b.dataset.g; naita(); } };
  riba = ajariba({ min: A0, max: A1, v: A0 + i, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2005, 2010, 2015, 2020, A1].map(y => [y, `${y}`]), mangi: 2.4, muutus: v => { i = v - A0; naita(); } }); naita();
})();
