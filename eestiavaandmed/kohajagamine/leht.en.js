// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuidas häältest saab koht Riigikogus: 101 tooli kolmes ringis ja oma nimekirja kastid ühes ringkonnas. Fail kohahind.json (tooriistad/avaandmed/valimine.py), rida on [aasta, kohti ringkondades, kehtivaid hääli ringkondades, isiku-, ringkonna- ja kompensatsioonimandaate]
let Y, KOHTI, HAALI, MANDAADID, KOKKU, vaade = 's', jark = 3, ringkond = 4, osa = 20, L, riba, moodu; const nait = {};
const MANDAAT = [['Personal mandate', '#ffd98a'], ['District mandate', '#ff8a47'], ['Compensation mandate', '#a99bff']], RING = ['The votes have been counted', 'Round one: people', 'Round two: lists in the district', 'Round three: all of Estonia'];
const SELGITUS = [() => `In ${Y}, ${nf(KOKKU)} valid votes were cast. They decided how 101 seats were shared out in three rounds.`,
  () => 'In each district, the number of votes is divided by the number of seats. That shows how many votes one seat takes. Anyone who wins that many votes alone is elected.',
  () => 'All votes for a list in the district are added up. The list wins one seat for each full quota. A remainder of 75% of the quota also counts as a seat. Only parties with at least 5% of the votes nationwide take part.',
  () => 'The remaining seats are shared out using the votes of the whole country. They go to parties that still have few seats for their number of votes.'];
const kohtiAntud = (i = jark) => MANDAADID.slice(0, i).reduce((a, b) => a + b, 0);
/** Näide: nimekiri sai ringkonnas `osa` protsenti häältest. x: mitu koha hinda see on, n: mitu kohta selle eest saab. */
function arvuta(p = osa) { const k = KOHTI[ringkond - 1], v = HAALI[ringkond - 1], hind = v / k, haali = v * p / 100, x = haali / hind; return { k, hind, haali, x, n: Math.floor(x + 1e-9) + (x % 1 >= .75 - 1e-9 && x % 1 < 1 - 1e-9 ? 1 : 0) }; }
const tekstid = v => { if (vaade === 's') return [v === 3 ? '101 seats are shared out in three rounds' : v ? `${kohtiAntud(v)} of 101 seats are filled` : 'The Riigikogu has 101 seats', `${RING[v]}. ${v ? `In ${Y}, this round filled ${MANDAADID[v - 1]} seats.` : `See how they were shared out in ${Y}.`}`]; const { hind, haali, n } = arvuta(v); return [n ? `The list wins ${n} ${n === 1 ? 'seat' : 'seats'} in this district` : 'The list wins no seats in this district', `${v}% of the votes here is ${nf(haali)} votes. One seat takes ${nf(hind)} votes.`]; };
function naita() {
  const nupud = valik('v', [['s', 'Chamber'], ['p', 'Try it yourself']], vaade, 'What the picture shows'); [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(vaade === 's' ? jark : osa);
  if (vaade === 's') sisuks(`${nupud}<h2>${RING[jark]}</h2><p>${SELGITUS[jark]()}</p><h2>Seats by round <small>In ${Y}, 101 in total</small></h2>${nupuread(MANDAAT.map(([n, v], j) => [j + 1, n, MANDAADID[j], v]), 'i', i => i === jark)}`);
  else { const { k, hind, x } = arvuta(), taisi = Math.floor(x + 1e-9), jaak = Math.round((x - taisi) * 100); sisuks(`${nupud}${ringkonnavalik(ringkond)}<h2>How did we get this number?</h2><p>${!osa ? 'With no votes, every box stays empty.' : taisi ? `The votes fill ${taisi === 1 ? 'one box' : `${taisi} boxes`}${jaak ? ` and ${jaak}% of the next` : ''}.` : `The votes fill ${jaak}% of the first box.`} A part-filled box counts as a seat if it is at least 75% full.</p>${faktid([['Seats in the district in 2027', k], [`Valid votes in ${Y}`, nf(HAALI[ringkond - 1])], ['One seat takes', `${nf(hind)} votes`]])}<p class="mut">${Y < 2027 ? 'This is an example, not a forecast: the 2023 votes are divided by the 2027 seats.' : 'This is an example.'} The list must also win at least 5% of the votes nationwide.</p>`); }
  L?.nimi(vaade === 's' ? `The Riigikogu chamber with 101 chairs, ${kohtiAntud()} of them filled. ${$('pealkiri').textContent}.` : `There is one box for each seat, filled by votes. ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonised */
const TOOLID = [13, 17, 20, 24, 27].flatMap((n, j) => Array.from({ length: n }, (_, i) => [Math.PI * (1 - (i + .5) / n), .46 + j * .135])).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
function saal() {
  const m = MOB(), r = vaba(), R = Math.min(r.w / 2 / 1.08, r.h / 1.16), x = r.x + r.w / 2, y = r.y + r.h / 2 + R * .53, s = R * .052, n = kohtiAntud(); hele(x, y - R * .2, R * 1.1, '#ffb27c', .16); c.fillStyle = 'rgba(255,255,255,.05)'; c.beginPath(); c.arc(x, y, R * 1.1, Math.PI, 0); c.arc(x, y, R * .38, 0, Math.PI, true); c.fill();
  TOOLID.forEach(([a, d], i) => { const siht = i < n ? 1 : 0, u = lahene(nait, 't' + i, siht, .05 + .12 * ((i * 37) % 10) / 10); if (Math.abs(u - siht) > .01) L.uuesti(); const v = MANDAAT[i < kohtiAntud(1) ? 0 : i < kohtiAntud(2) ? 1 : 2][1]; c.save(); c.translate(x + Math.cos(a) * d * R, y - Math.sin(a) * d * R); c.rotate(Math.PI / 2 - a); if (u > .5) hele(0, 0, s * 2.4, v, .22); kast(-s * .86, -s * 1.05, s * 1.72, s * 1.1, s * .42, segu('#262e6a', segu(v, '#5a2a1c', .35), u)); kast(-s * .72, -s * .35, s * 1.44, s * 1.2, s * .36, segu('#303a7e', v, u)); c.restore(); });
  kast(x - R * .17, y - R * .15, R * .34, R * .17, R * .03, '#7a4a34'); kast(x - R * .2, y - R * .18, R * .4, R * .05, R * .02, '#a8694a'); kiri(String(n), x, y - R * .235, R * .17, '#fff', 800); kiri('seats filled', x, y + R * (m ? .09 : .07), m ? 13 : 20, '#dfe6f5', 600);
}
function kastid() {
  const m = MOB(), r = vaba(), { k: K, x, n } = arvuta(), tulpi = K > 9 ? Math.ceil(K / (m ? 3 : 2)) : K > 5 ? Math.ceil(K / 2) : K, ridu = Math.ceil(K / tulpi), gx = m ? 10 : 26, gy = m ? 34 : 64, w = Math.min((r.w - gx * (tulpi - 1)) / tulpi, (r.h - gy * ridu) / ridu * .86, m ? 84 : 150), h = w * 1.12, X0 = r.x + r.w / 2 - (tulpi * w + (tulpi - 1) * gx) / 2, Y0 = r.y + r.h / 2 - (ridu * h + (ridu - 1) * gy) / 2 + (m ? 6 : 10), z = lahene(nait, 'z', x, .16); if (Math.abs(z - x) > .003) L.uuesti();
  for (let i = 0; i < K; i++) {
    const a = X0 + (i % tulpi) * (w + gx), b = Y0 + (i / tulpi | 0) * (h + gy), u = piir(0, 1, z - i), on = i < n; if (on) hele(a + w / 2, b + h / 2, w * .85, '#ff9a5c', .2); kast(a, b, w, h, w * .08, 'rgba(190,212,255,.1)');
    if (u > .004) { c.save(); c.beginPath(); c.roundRect(a, b, w, h, w * .08); c.clip(); c.fillStyle = on ? '#ff8a47' : '#7f92e6'; c.fillRect(a, b + h * (1 - u), w, h * u); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1; c.beginPath(); for (let k = 0; k < h * u; k += m ? 4 : 7) { c.moveTo(a, b + h - k); c.lineTo(a + w, b + h - k); } c.stroke(); c.restore(); }
    c.beginPath(); c.roundRect(a, b, w, h, w * .08); c.strokeStyle = on ? '#ffd0a6' : 'rgba(200,214,255,.6)'; c.lineWidth = m ? 1.6 : 2.4; c.stroke(); kast(a + w * .28, b - w * .05, w * .44, w * .07, 2, on ? '#ffd0a6' : '#aab6e0'); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.3; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(a + 3, b + h * .25); c.lineTo(a + w - 3, b + h * .25); c.stroke(); c.setLineDash([]);
    if (on) kiri(`seat ${i + 1}`, a + w / 2, b + h + (m ? 15 : 26), m ? 12 : 18, '#ffd0a6', 800); else if (u > .02) kiri(`${Math.round(u * 100)}%${m ? '' : ' full'}`, a + w / 2, b + h + (m ? 15 : 26), m ? 12 : 18, '#c3cdea', 700);
  }
  silt('Dashed line: 75%', r.x + r.w / 2, Y0 - (m ? 14 : 26), { k: m ? 12 : 17, p: 600, v: '#dfe6f5', s: '#0f1440' });
}
/** Kummalgi vaatel on oma liugur. */
function liugur() {
  riba?.peata(); const e = document.createElement('div'); e.id = 'ajad'; e.className = 'ajad vaba'; $('ajad').replaceWith(e);
  riba = vaade === 's' ? ajariba({ min: 0, max: 3, v: jark, nimi: 'Round', tekst: v => RING[v], silt: () => '', margid: [[0, 'Start'], [1, '1st'], [2, '2nd'], [3, '3rd']], mangi: .5, muutus: v => { jark = v; naita(); } }) : ajariba({ min: 0, max: 60, v: osa, nimi: 'The list’s share of votes in the district', tekst: v => `${v}%`, margid: [0, 20, 40, 60].map(v => [v, `${v}%`]), muutus: v => { osa = v; naita(); } });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let D; try { D = await andmed('kohahind'); } catch (e) { return viga($('info'), e); }
  const viimane = D.read.findLast(q => q[2]); [Y, , HAALI, MANDAADID] = viimane; KOHTI = D.read.at(-1)[1]; KOKKU = HAALI.reduce((a, b) => a + b, 0);
  L = lava(t => { taevas(t, ['#0c1030', '#1d2154', '#3a2f63']); if (vaade === 's') saal(); else kastid(); }); const vahemik = () => Array.from({ length: vaade === 's' ? 4 : 61 }, (_, v) => tekstid(v));
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-i]'); if (!b) return; if (b.dataset.i) return riba.sea(+b.dataset.i); if (vaade === b.dataset.v) return; vaade = b.dataset.v; liugur(); moodu(); naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'ringkond') { ringkond = +e.target.value; moodu(); naita(); } });
  liugur(); naita(); moodu = pysikorgus(vahemik);
})();
