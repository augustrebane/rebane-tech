// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahvaraamatukogud linnades ja valdades, valitud koha peal on raamatuvirn. Fail raamatukogud.json (tooriistad/avaandmed/kultuur.py), rida on [nimi, raamatukogusid, teavikuid, lugejaid, laenutusi, elanikke]
let D, R, mis = 'l', valitud = null, on, S, L; const nait = {};
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Narva', 736200, 6587600], ['Kuressaare', 411200, 6457900], ['Viljandi', 593600, 6471000], ['Rakvere', 634500, 6581100], ['Võru', 678300, 6416100]];
/** Vaade: [nupu tekst, küsimus, arvu järel, esikümne pealkiri, arvutus, mis on üks raamat virnas, mis on viis]. Kõrges virnas on üks raamat viie eest, muidu jääksid raamatud liiga õhukeseks. */
const VAADE = {
  l: ['Loans', 'The most loans', 'loans per resident', 'Loans per resident', q => q[4] / q[5], 'one loan per resident', '5 loans per resident'],
  g: ['Readers', 'The most readers', 'readers per 100 residents', 'Readers per 100 residents', q => q[3] / q[5] * 100, 'one reader per 100 residents', '5 readers per 100 residents'],
  f: ['Items', 'The most books and other items', 'items per resident', 'Items per resident', q => q[2] / q[5], 'one item per resident', '5 items per resident']
}, raamatus = v => v > 25 ? 5 : 1, arv = v => v < 10 ? k1(v) : nf(v), VARVID_RA = ['#2b3474', '#4c4f9c', '#8a5fae', '#e07a6a', '#ffb868'];
function naita() {
  const [, kysimus, taga, esi, f, yks, viis] = VAADE[mis], y = D.kuni; S = R.map((q, i) => [f(q), i]).sort((a, b) => b[0] - a[0]); on = valitud ?? S[0][1]; const q = R[on], v = f(q), mitmes = S.findIndex(s => s[1] === on) + 1, [A0, A1] = [D.aastad[0], D.aastad.at(-1)];
  $('pealkiri').textContent = `${q[0]}: ${arv(v)} ${taga}`; $('alapealkiri').textContent = `${mitmes === 1 ? kysimus : `No. ${mitmes}`} among ${R.length} towns and municipalities, ${y}. The Estonian average is ${arv(f([0, ...D.eesti]))}. ${q[0] === 'Jõhvi vald' ? 'Jõhvi and Toila are now one municipality, their figures are added together here.' : 'Tap the map to see your home area.'}`;
  sisuks(`${valik('v', Object.entries(VAADE).map(([k, V]) => [k, V[0]]), mis, 'What the map shows')}<label class="ametivalik">Town or municipality<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><h2>${q[0]}, ${y}</h2>${faktid([['Public libraries', nf(q[1])], ['Readers', nf(q[3])], ['Loans', nf(q[4])], ['Books and other items', nf(q[2])], ['Residents, average for the year', nf(q[5])]])}
    <h2>${esi}, top ten</h2>${tulbaread(S.slice(0, 10).map(([v, i]) => [v, R[i][0], arv(v), i]), 'k', on)}<h2>Public libraries in Estonia</h2>${faktid([A0, A1].map(([y, n]) => [`In ${y}`, nf(n)]))}<p class="mut">Each book in the pile is ${raamatus(v) > 1 ? viis : yks}. An item is a book, magazine, record or anything else a library lends. Figures per resident are our own calculation.</p>`);
  L?.nimi(`Map of Estonia by town and municipality: ${esi.toLowerCase()}, ${y}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista() {
  joonistaPind(); if (!VALD.length) return; const m = MOB(), f = VAADE[mis][4], mx = S[3][0], ylal = vaba().y, V = VALD[on], k = m ? 13 : W > 1500 ? 26 : 20;      // värvid täitvad skaala neljanda koha järgi: paar väga väikest valda on teistest kaugel ees
  vahele('vallad', mis + on, () => kaardil(() => { VALD.forEach((v, i) => { c.fillStyle = aste(VARVID_RA, f(R[i]) / mx); c.globalAlpha = .9; c.fill(v.tee); c.globalAlpha = 1; c.lineWidth = px(.8); c.strokeStyle = '#141a45'; c.stroke(v.tee); }); c.lineWidth = px(m ? 2 : 3); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(V.tee); }));
  // Raamatuvirn valitud valla peal
  const v = f(R[on]) / raamatus(f(R[on])), n = lahene(nait, 'n', v, .12), bw = m ? 34 : W > 1500 ? 90 : 74, x = piir(vasakult() + bw * .7, W - bw * .7, PIND.x + V.x * PIND.s), y = PIND.y + V.y * PIND.s, kl = Math.max(1, Math.min(m ? 7 : W > 1500 ? 19 : 14, (m ? 130 : H * .42) / Math.max(12, v), (y - ylal - (m ? 20 : 34)) / (Math.ceil(v) + 1))), sw = laius(V.n, k, 800) / 2 + 6, sx = piir(vasakult() + sw, W - sw - 4, x), sildiks = q => Math.max(ylal + (m ? 13 : 22), y - q * kl - (m ? 7 : 12)), y1 = sildiks(Math.ceil(v)); if (Math.abs(n - v) > .02) L.uuesti();
  KATE = [[x - bw * .6, y1, x + bw * .6, y + bw * .2], [sx - sw, y1 - k, sx + sw, y1 + 6]]; for (const [t, a, b] of m ? LINNAD.slice(0, 5) : LINNAD) { const [lx, ly] = lestis(a, b), q = m ? 12 : W > 1500 ? 18 : 14, w = laius(t, q) / 2 + 5; if (pisisilt(t, piir(vasakult() + w, W - w, lx), ly - 8, { k: q, s: '#0b0f2d' })) { c.fillStyle = '#fff'; c.beginPath(); c.arc(lx, ly, 2.6, 0, 7); c.fill(); } }
  c.fillStyle = 'rgba(8,10,40,.45)'; c.beginPath(); c.ellipse(x, y + 2, bw * .66, bw * .16, 0, 0, 7); c.fill(); const KAANED = ['#e0621c', '#f3ead6', '#63b7a4', '#e9c46a', '#7fb2ec', '#c98bd6'], kh = Math.ceil(n);
  for (let i = 0; i < kh; i++) { const osa = Math.min(1, n - i), w = bw * (.9 + .14 * Math.sin(i * 5.1)), a = x - w / 2 + Math.sin(i * 2.7) * bw * .07, b = y - i * kl - kl * osa; kast(a, b, w, Math.max(1, kl * osa - 1), Math.min(3, kl * .25), KAANED[i % 6]); if (kl > 5 && osa > .8) { c.fillStyle = 'rgba(30,25,60,.28)'; c.fillRect(a + w * .12, b, w * .05, kl - 1); c.fillRect(a + w * .8, b, w * .05, kl - 1); } }
  silt(V.n, sx, sildiks(kh), { k, p: 800 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('raamatukogud'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); D = a; R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad'));
  const sea = i => { valitud = i; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const v = valdSiin(x, y); if (v) sea(VALD.indexOf(v)); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!valdSiin(e.clientX, e.clientY)); });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return sea(+b.dataset.k); mis = b.dataset.v; naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); });
  naita(); laePind(() => L.uuesti());
})();
