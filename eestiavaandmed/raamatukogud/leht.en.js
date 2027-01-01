// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahvaraamatukogud linnades ja valdades, igaühe peal on raamatuvirn. Fail raamatukogud.json (tooriistad/avaandmed/kultuur.py), rida on [nimi, raamatukogusid, teavikuid, lugejaid, laenutusi, elanikke]
let D, R, mis = 'l', valitud = null, on, S, L; const nait = {};
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Narva', 736200, 6587600], ['Kuressaare', 411200, 6457900], ['Viljandi', 593600, 6471000], ['Rakvere', 634500, 6581100], ['Võru', 678300, 6416100]];
/** Vaade: [nupu tekst, küsimus, arvu järel, esikümne pealkiri, arvutus, mis on üks raamat virnas, mis on viis]. Kõrges virnas on üks raamat viie eest, muidu jääksid raamatud liiga õhukeseks. */
const VAADE = {
  l: ['Loans', 'Where do people borrow the most?', 'loans per resident', 'Loans per resident', q => q[4] / q[5], 'one loan per resident', '5 loans per resident'],
  g: ['Readers', 'Where are there the most readers?', 'readers per 100 residents', 'Readers per 100 residents', q => q[3] / q[5] * 100, 'one reader per 100 residents', '5 readers per 100 residents'],
  f: ['Items', 'Where are there the most books and other items?', 'items per resident', 'Items per resident', q => q[2] / q[5], 'one item per resident', '5 items per resident']
}, /** Kui kõige kõrgem virn läheks üle 25 raamatu, on üks raamat viie eest. */
 raamatus = () => Math.max(...R.map(VAADE[mis][4])) > 25 ? 5 : 1, arv = v => v < 10 ? k1(v) : nf(v);
function naita() {
  const [, kysimus, taga, esi, f, yks, viis] = VAADE[mis], y = D.kuni; S = R.map((q, i) => [f(q), i]).sort((a, b) => b[0] - a[0]); on = valitud ?? S[0][1]; const q = R[on], v = f(q), mitmes = S.findIndex(s => s[1] === on) + 1, [A0, A1] = [D.aastad[0], D.aastad.at(-1)];
  $('pealkiri').textContent = `${q[0]}: ${arv(v)} ${taga}`; $('alapealkiri').textContent = `In ${y} this was ${mitmes === 1 ? 'the highest figure' : `No. ${mitmes}`} among the ${R.length} municipalities. The Estonian average was ${arv(f([0, ...D.eesti]))}.`;
  sisuks(`${valik('v', Object.entries(VAADE).map(([k, V]) => [k, V[0]]), mis, 'What the map shows')}<label class="ametivalik">Choose a municipality, here or on the map<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><h2>${q[0]} <small>In ${y}</small></h2>${faktid([['Public libraries', nf(q[1])], ['Readers', nf(q[3])], ['Loans', nf(q[4])], ['Books and other items', nf(q[2])], ['Residents, average for the year', nf(q[5])]])}
    <h2>${kysimus} <small>${esi} in ${y}</small></h2>${tulbaread(S.slice(0, 10).map(([v, i]) => [v, R[i][0], arv(v), i]), 'k', on)}<h2>How many public libraries are there in Estonia?</h2>${faktid([A0, A1].map(([y, n]) => [`In ${y}`, nf(n)]))}<p class="mut">An item is a book, magazine, record or anything else a library lends. Figures per resident are our own calculation. In place names, vald means a municipality and linn a town.</p>${nf(D.eesti[0]) === nf(A1[1]) ? '' : `<p class="mut">The municipal figures add up to ${nf(D.eesti[0])} libraries: the two Statistics Estonia tables count them slightly differently.</p>`}<p class="mut">Each book in a pile stands for ${raamatus() > 1 ? viis : yks}.${q[0] === 'Jõhvi vald' ? ' Jõhvi and Toila are now one municipality, so their figures are added together here.' : ''}</p>`);
  L?.nimi(`Map of Estonia by town and municipality: ${esi.toLowerCase()}, ${y}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Iga koha virn: [raamatuid, x, y, laius, raamatu paksus]; `KOHAD` on kõik virnad viimasel joonisel, et ka virnale saaks vajutada. */
let KOHAD = [];
const KAANED = ['#e0621c', '#f3ead6', '#63b7a4', '#e9c46a', '#7fb2ec', '#c98bd6'], TUHMID = ['#8d86c9', '#a59fdb', '#7770b8', '#b9b3e6', '#837bc2', '#9891d2'];
function virn(x, y, w, p, n, V, valitud) {
  c.fillStyle = 'rgba(6,8,34,.5)'; c.beginPath(); c.ellipse(x, y + 1, w * .68, w * .2, 0, 0, 7); c.fill();
  for (let i = 0; i < Math.ceil(n); i++) { const osa = Math.min(1, n - i), l = w * (.9 + .14 * Math.sin(i * 5.1)), a = x - l / 2 + Math.sin(i * 2.7) * w * .06, b = y - i * p - p * osa; c.fillStyle = V[i % 6]; if (p < 4) c.fillRect(a, b, l, Math.max(.6, p * osa - .5)); else { kast(a, b, l, p * osa - 1, Math.min(3, p * .25), V[i % 6]); if (osa > .8) { c.fillStyle = 'rgba(30,25,60,.28)'; c.fillRect(a + l * .12, b, l * .06, p - 1); c.fillRect(a + l * .8, b, l * .06, p - 1); } } }
}
function joonista() {
  joonistaPind(); if (!VALD.length) return; const m = MOB(), f = VAADE[mis][4], yhik = raamatus(), V = VALD[on], k = m ? 14 : W > 1500 ? 24 : 19;
  vahele('vallad', mis + on, () => kaardil(() => { VALD.forEach(v => { c.fillStyle = '#2f3580'; c.globalAlpha = .82; c.fill(v.tee); c.globalAlpha = 1; c.lineWidth = px(.8); c.strokeStyle = '#161b4c'; c.stroke(v.tee); }); c.fillStyle = 'rgba(255,154,92,.32)'; c.fill(V.tee); c.lineWidth = px(m ? 1.6 : 2.4); c.strokeStyle = '#ff9a5c'; c.lineJoin = 'round'; c.stroke(V.tee); }));
  // Iga linna ja valla peal on virn: mida kõrgem, seda rohkem elaniku kohta. Lõuna pool olevad virnad on eespool
  const km = kilomeeter(), w = piir(7, 46, km * 9.5), p = piir(1.8, 11, km * 2.5), T = VALD.map((v, i) => { const n = lahene(nait, 'n' + i, f(R[i]) / yhik, .14); if (Math.abs(n - f(R[i]) / yhik) > .02) L.uuesti(); return { i, n, x: PIND.x + v.x * PIND.s, y: PIND.y + v.y * PIND.s }; }).sort((a, b) => a.y - b.y), see = T.find(q => q.i === on);
  KOHAD = []; for (const q of [...T.filter(q => q !== see), see]) { if (q.x < -w || q.x > W + w || q.y < 0 || q.y - q.n * p > H) continue; const s = q === see, l = s ? w * 1.35 : w, h = s ? p * 1.2 : p; virn(q.x, q.y, l, h, q.n, s ? KAANED : TUHMID); KOHAD.push([q.i, q.x - l * .6, q.y - q.n * h, q.x + l * .6, q.y + 3]); }
  hoia(on, see.x, see.y); const t = `${V.n} ${arv(f(R[on]))}`, sw = laius(t, k, 800) / 2 + 6, sx = servas(see.x, sw), sy = laes(see.y, see.y - see.n * p * 1.2 - (m ? 7 : 11), vaba().y + k);
  KATE = [[see.x - w * .8, sy, see.x + w * .8, see.y + 4], [sx - sw, sy - k, sx + sw, sy + 6]]; silt(t, sx, sy, { k, p: 800, v: '#ffd0a6', s: '#0b0f2d' });
  for (const [t, a, b] of m ? LINNAD.slice(0, 5) : LINNAD) { if (SUUM.z >= 2) break; const [lx, ly] = lestis(a, b), q = m ? 12 : W > 1500 ? 18 : 15, l = laius(t, q) / 2 + 5; pisisilt(t, servas(lx, l), ly + q + 3, { k: q, s: '#0b0f2d' }); } vallanimed(V.n, 1.5);
}
/** Mis koht on punkti all: kõigepealt virn, siis vald. */
const kohtAll = (x, y) => { const q = KOHAD.findLast(([, a, b, c, d]) => x > a - 2 && x < c + 2 && y > b - 2 && y < d); if (q) return q[0]; const v = valdSiin(x, y); return v ? VALD.indexOf(v) : -1; };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('raamatukogud'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); D = a; R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad'));
  const sea = i => { valitud = i; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const i = kohtAll(x, y); if (i >= 0) sea(i); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kohtAll(e.clientX, e.clientY) >= 0); });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return sea(+b.dataset.k); mis = b.dataset.v; naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); });
  naita(); laePind(() => L.uuesti());
})();
