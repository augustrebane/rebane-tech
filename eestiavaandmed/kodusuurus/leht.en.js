// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ühe inimese osa kodust põrandaplaanil, mööbel on päris mõõtkavas. Fail kodusuurus.json (tooriistad/avaandmed/pood.py)
let D, R, mis = 0, i = 2, riba, L;
const AASTA = ['2000', '2011', '2021'], m2 = v => `${komaga(v)} m²`, kus = n => `In ${n === R[0][0] ? 'Estonia' : n.replace(/ linn$/, '').replace(/ vald$/, ' municipality')}`, TUBE = ['1 room', '2 rooms', '3 rooms', '4 rooms', '5 or more'];
function naita() {
  const [n, P, t, O, eramu] = R[mis], E = R[0], J = R.slice(1).map((q, j) => [q[1][i], q[0], j + 1]).sort((a, b) => b[0] - a[0]), koht1 = J.findIndex(q => q[2] === mis), rida = q => [q[0], q[1], m2(q[0]), String(q[2])];
  $('pealkiri').textContent = `${kus(n)}, each person had ${nf(Math.round(P[i]))} square metres of living space in\u00a0${AASTA[i]}`; $('alapealkiri').textContent = 'The floor plan shows one person’s share of a home. The furniture is to scale.';
  sisuks(`<label class="ametivalik">Choose a town (linn) or municipality (vald)<select id="vald">${R.map((q, j) => `<option value="${j}"${j === mis ? ' selected' : ''}>${j ? q[0] : 'All of Estonia'}</option>`).join('')}</select></label>
<h2>${mis ? n : 'All of Estonia'} <small>Living space per person</small></h2><div id="graaf"></div>${faktid([...(mis ? [['Estonian average', m2(E[1][i])], ['Rank among towns and municipalities', `${koht1 + 1} of ${J.length}`]] : []), ['Rooms per person in 2021', komaga(t)], ['Detached houses among homes in 2021', `${eramu}%`]])}
<h2>How many rooms are there at home? <small>${mis ? n : 'All of Estonia'}, 2021</small></h2>${seisuread(O.map((v, j) => [v, TUBE[j], `${nf(Math.round(v))}%`]))}
<h2>The most space <small>${AASTA[i]}</small></h2>${tulbaread(J.slice(0, 5).map(rida), 'k', String(mis), J[0][0])}<h2>The least space <small>${AASTA[i]}</small></h2>${tulbaread(J.slice(-5).reverse().map(rida), 'k', String(mis), J[0][0])}`);
  aastagraaf($('graaf'), { V: P, sildid: AASTA, nimi: 'Square metres per person', loe: m2, esile: i, vali: q => riba.sea(q) });
  L?.nimi(`Floor plan. ${kus(n)}, each person had ${m2(P[i])} of living space in ${AASTA[i]}. Estonian average: ${m2(E[1][i])}`); L?.uuesti();
}
const seis = {}, VARI = 'rgba(40,20,10,.22)';
/** Mööbliese meetrites: vari ja ümar kast. */
const mob = (x, y, w, h, v, r = .06) => { rk(x + .05, y + .07, w, h, r, VARI); rk(x, y, w, h, r, v); };
const taim = (x, y, s) => { ovaal(x + .05, y + .07, s, s, VARI); for (let j = 0; j < 7; j++) { c.save(); c.translate(x, y); c.rotate(j * .9); ovaal(s * .5, 0, s * .55, s * .2, j % 2 ? '#4f9a57' : '#6fb96f'); c.restore(); } };
function joonista() {
  const m = MOB(), r = vaba(), siht = R[mis][1][i], A = lahene(seis, 'a', siht, .14), E = R[0][1][i]; if (Math.abs(A - siht) > .02) L.uuesti(); else seis.a = siht;
  const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#16324a'); G.addColorStop(1, '#1f4f4f'); c.fillStyle = G; c.fillRect(0, 0, W, H);
  // Ruudustik: üks ruut on üks ruutmeeter. Tuba on alati 5,5 m kõrge, pikkus tuleb pinnast
  const jalg = m ? 28 : 46, s2 = m ? 22 : 38, pea = s2 * 1.3, KOR = 5.5, PIK = 46.5 / KOR, k = Math.min((r.w - 16) / PIK, (r.h - jalg - pea) / (KOR + .45)), sein = k * .17, p = A / KOR, x0 = r.x + (r.w - Math.max(p, E / KOR) * k) / 2, y0 = r.y + pea + sein + Math.max(0, (r.h - jalg - pea - (KOR + .45) * k) / 2); c.strokeStyle = 'rgba(190,225,240,.14)'; c.lineWidth = 1;
  for (let x = x0 % k - k; x < W; x += k) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = y0 % k - k; y < H; y += k) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.save(); c.translate(x0, y0); c.scale(k, k); rk(.06, .1, p, KOR, .05, 'rgba(0,0,0,.35)'); rk(-.16, -.16, p + .32, KOR + .32, .08, '#f1f4fa');
  c.save(); c.beginPath(); c.rect(0, 0, p, KOR); c.clip(); rk(0, 0, p, KOR, 0, '#d6a670'); for (let y = 0; y < KOR * 4; y++) for (let x = -1; x < p / 1.4 + 1; x++) rk(x * 1.4 + (y % 3) * .47 + .01, y * .25 + .008, 1.38, .234, 0, ['#d9ab76', '#cf9d66', '#d4a46d'][(x * 5 + y * 3 + 30) % 3]);
  // Vannituba ja köök on ees, voodi ja muu mööbel nende järel; suuremas kodus tuleb mööblit juurde
  rk(0, 0, 1.9, 2, 0, '#cfe3ee'); for (let x = 0; x < 1.9; x += .32) rk(x, 0, .015, 2, 0, '#b4cedd'); for (let y = 0; y < 2; y += .32) rk(0, y, 1.9, .015, 0, '#b4cedd'); mob(.08, .08, .8, .8, '#f5fbff', .1); ovaal(.48, .48, .05, .05, '#8fa6b8'); mob(1.2, .06, .5, .22, '#f5fbff', .05); ovaal(1.45, .46, .2, .27, '#f5fbff'); ovaal(1.45, .48, .13, .19, '#d5e6f0'); mob(.06, 1.4, .46, .54, '#f5fbff', .08); ovaal(.3, 1.67, .15, .18, '#bcd6e6'); rk(1.9, 0, .1, 1.1, 0, '#f1f4fa'); rk(0, 2, 2, .1, 0, '#f1f4fa');
  c.save(); c.translate(0, KOR - .62); mob(0, 0, 3.2, .62, '#e8ecf4', .03); mob(0, 0, .62, .62, '#c9d3e4', .05); rk(.95, .1, .5, .42, .05, '#aebbd0'); rk(1.0, .14, .4, .34, .04, '#8b9ab4'); rk(1.9, .08, .6, .48, .04, '#2b3350'); for (const [x, y] of [[2.05, .22], [2.35, .22], [2.05, .44], [2.35, .44]]) ovaal(x, y, .08, .08, '#5d6a8f'); c.restore();
  ovaal(1.05, 3.25, .47, .47, VARI); ovaal(1, 3.2, .45, .45, '#a8734a'); ovaal(1, 3.2, .38, .38, '#b98254'); for (const [x, y] of [[1, 2.55], [1, 3.86]]) ovaal(x, y, .2, .2, '#3f7f8f'); ovaal(1, 3.1, .12, .12, '#fff'); ovaal(1, 3.1, .07, .07, '#6b4526');
  mob(2.3, .1, 1.4, 2.05, '#8a5f3c', .05); rk(2.35, .2, 1.3, 1.9, .06, '#f6f8ff'); rk(2.42, .26, .54, .36, .08, '#dfe7f7'); rk(3.04, .26, .54, .36, .08, '#dfe7f7'); rk(2.35, .86, 1.3, 1.24, .06, '#5b82c9'); rk(2.35, .86, 1.3, .2, .04, '#8fb0ea');
  // Magaja: pea padjal ja käsi teki peal
  ovaal(2.69, .5, .13, .15, '#f0c8a0'); ovaal(2.68, .42, .14, .1, '#6b4526'); mob(3.85, .06, .6, 1.5, '#b98254', .03); rk(4.14, .1, .02, 1.42, 0, '#8a5f3c');
  ovaal(3.2, 3.3, .9, .62, '#c9655a'); ovaal(3.2, 3.3, .72, .46, '#dd8a7a'); mob(2.55, 2.5, 1.35, .34, '#3f5f8f', .1); taim(3.9, 4.95, .28);
  if (p > 4.9) { mob(4.55, 2.5, .6, .9, '#a8734a'); } if (p > 5.3) { mob(4.7, .08, 1.2, .6, '#a8734a', .03); rk(5.0, .16, .5, .3, .03, '#2b3350'); ovaal(5.25, .95, .24, .24, '#e0702c'); }
  if (p > 5.9) { mob(4.5, 4.55, 1.35, .8, '#3f8a7c', .14); rk(4.6, 4.6, 1.15, .5, .1, '#57a896'); } if (p > 6.45) { mob(6.1, .1, .34, 1.9, '#b98254', .02); for (let y = .16; y < 1.9; y += .13) rk(6.13, y, .26, .1, .01, ['#c9434a', '#3f78c9', '#f0b53a', '#58b07e', '#8a63c9'][Math.round(y * 9) % 5]); } if (p > 7) { mob(6.1, 3, .78, .78, '#e0a04a', .16); rk(6.23, 3.1, .5, .5, .1, '#f0b964'); taim(6.5, 4.9, .34); } if (p > 7.9) { ovaal(7.45, 2.4, .36, .36, VARI); ovaal(7.4, 2.3, .36, .36, '#efe3c8'); ovaal(7.4, 2.3, .26, .26, '#dccba4'); mob(7.05, .1, .7, .5, '#8a63c9', .1); }
  c.restore();
  for (const [a, b] of [[2.5, 1.3], ...(p > 6 ? [[5, 1]] : [])]) { rk(a, KOR + .01, b, .13, 0, '#8cc4ff'); } rk(-.15, 2.3, .14, .9, 0, '#a8734a'); c.strokeStyle = 'rgba(168,115,74,.7)'; c.lineWidth = .03; c.beginPath(); c.arc(0, 2.3, .9, 0, Math.PI / 2); c.stroke(); c.restore();
  // Eesti keskmine katkendliku joonega
  const s1 = m ? 13 : 19, xe = x0 + E / KOR * k; if (mis && Math.abs(E - siht) > .4) { c.strokeStyle = '#ffd25e'; c.lineWidth = m ? 2.4 : 3.4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(xe, y0 - sein - 4); c.lineTo(xe, y0 + KOR * k + sein + 6); c.stroke(); c.setLineDash([]); const t = `Estonian average ${m2(E)}`, tw = laius(t, s1, 700); silt(t, Math.min(Math.max(xe, r.x + tw / 2), r.x + r.w - tw / 2), y0 + KOR * k + sein + 6 + s1, { k: s1, v: '#ffd25e' }); }
  else silt('One square is one square metre', r.x + r.w / 2, y0 + KOR * k + sein + 6 + s1, { k: s1, v: '#dcebf5' });
  silt(m2(A), x0 + p * k / 2, y0 - sein - s2 * .3, { k: s2, p: 800 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('kodusuurus'); } catch (e) { return viga($('info'), e); }
  R = [D.read[0], ...D.read.slice(1).sort((a, b) => a[0].localeCompare(b[0], 'et'))]; L = lava(joonista, { elav: false });
  riba = ajariba({ min: 0, max: 2, v: i, nimi: 'Year', tekst: v => AASTA[v], silt: v => AASTA[v], margid: AASTA.map((q, j) => [j, q]), mangi: 1, muutus: v => { i = v; naita(); } }); naita(); ajalugu.lisa.t = [() => mis ? R[mis][0] : '', v => { mis = Math.max(0, R.findIndex(q => q[0] === v)); naita(); }];
  $('info').addEventListener('change', e => { if (e.target.id === 'vald') { mis = +e.target.value; naita(); } }); $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) { mis = +b.dataset.k; naita(); } };
})();
