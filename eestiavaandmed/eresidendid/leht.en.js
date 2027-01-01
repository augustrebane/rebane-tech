// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis riikide kodanikest on saanud Eesti e-residendid: täppidest maailmakaart. Failid eresidendid.json (tooriistad/avaandmed/riik.py): [riigi kood, e-residente, nende ettevõtteid], ja kaart.json: iga riigi täpid 1000 ühiku laiusel kaardil
let D, M, R, i = 0, L, kirjuta;      // i: valitud riik loendis R, mis on e-residentide arvu järgi
/** Riigid, mida ühises loendis riigid.js ei ole. */
const VEEL = { AG: 'Antigua and Barbuda', GD: 'Grenada', GG: 'Guernsey', KN: 'Saint Kitts and Nevis', MV: 'Maldives', SC: 'Seychelles', SM: 'San Marino' }, riik = q => RIIGID[q[0]] || VEEL[q[0]] || q[0], varv = n => aste(['#34408c', '#5560b0', '#9a78c4', '#f0905f', '#ffe09a'], piir(0, 1, Math.log10(Math.max(1, n)) / 4) ** 1.5);
function naita() {
  const q = R[i], [, n, ette] = q;
  $('pealkiri').textContent = q[0] === 'UA' && !i ? `Citizens of Ukraine are the largest group of Estonian e\u2011residents: ${nf(n)}` : `${riik(q)}: ${n === 1 ? '1 person has become an Estonian e\u2011resident' : `${nf(n)} people have become Estonian e\u2011residents`}`;
  $('alapealkiri').textContent = `${i ? `This is number ${i + 1} on the list. ` : ''}${ette ? `They have set up ${ette === 1 ? 'one company' : `${nf(ette)} companies`} here.` : 'No companies are listed in their name.'} In total, ${nf(D.kokku)} people have become e\u2011residents.`;
  sisuks(`${i ? tagasiNool('All countries') : ''}<h2>Countries with the most e-residents <small>By citizenship, since 2014</small></h2>${tulbaread([...R.slice(0, 8), ...(i > 7 ? [q] : [])].map(a => [a[1], `${R.indexOf(a) + 1}. ${riik(a)}`, nf(a[1]), R.indexOf(a)]), 'k', i)}<p class="mut">An e-resident gets an Estonian digital ID and can run a company here from abroad. This does not give them citizenship or the right to live in Estonia. All e-residents together have set up ${nf(D.ettevotteid)} companies.</p><p class="mut">${nf(D.maaramata)} people whose citizenship is undetermined or that of an overseas territory are not on the map.</p><p class="mut">The figures start in 2014. Fewer than half of e‑residents have a valid card.</p>`);
  L?.nimi(`A world map made of dots, with arcs to Estonia: the lighter the country, the more e-residents. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const vali = j => { i = j; kirjuta(j ? riik(R[j]) : ''); naita(); };
function leia(s) {
  const o = norm(s).trim(), V = o ? R.map((q, j) => ({ t: riik(q), pikk: nf(q[1]), j, n: norm(riik(q)) })).filter(q => q.n.includes(o)).sort((a, b) => b.n.startsWith(o) - a.n.startsWith(o) || a.j - b.j).slice(0, 7) : []; if (!V.length) V.teade = 'This country is not on the list.'; return V;
}
/* Joonis */
/** Kaardi 1000 ühikut lõuendile. */
function mahuta() { const r = vaba(), m = MOB(), [a, b, u, v] = m ? [45, 18, 975, 445] : [40, 15, 980, 450], s = Math.min(r.w / (u - a), (r.h - (m ? 20 : 40)) / (v - b)); return { s, x: r.x + r.w / 2 - (a + u) / 2 * s, y: r.y + r.h / 2 - (b + v) / 2 * s }; }
function joonista(t) {
  const m = MOB(), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0e2b'); g.addColorStop(.7, '#15183f'); g.addColorStop(1, '#2a2558'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!R) return;
  const v = mahuta(), e = t ? t / 1000 : .6, x = a => v.x + a * v.s, y = a => v.y + a * v.s, d = 3.1 * v.s, tapid = (P, r, f) => { c.fillStyle = f; c.beginPath(); for (let j = 0; j < P.length; j += 2) { c.moveTo(x(P[j]) + r, y(P[j + 1])); c.arc(x(P[j]), y(P[j + 1]), r, 0, 7); } c.fill(); }, [ex, ey] = [x(M.eesti[0]), y(M.eesti[1])];
  tapid(M.muu, d * .8, '#262d5e'); R.forEach((q, j) => { if (j !== i) tapid(M.riigid[q[0]][2], d, varv(q[1])); }); tapid(M.riigid[R[i][0]][2], d * 1.25, '#fff'); tapid(M.eestitapid, d, '#fff');
  const kaar = q => { const [p, o] = M.riigid[q[0]], a = x(p), b = y(o); return [a, b, (a + ex) / 2, Math.max(m ? 58 : 20, (b + ey) / 2 - Math.hypot(a - ex, b - ey) * .32 - 6)]; }, joon = ([a, b, u, w]) => { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(u, w, ex, ey); c.stroke(); };
  c.strokeStyle = 'rgba(255,180,120,.45)'; R.slice(0, 12).forEach((q, j) => { if (j === i) return; c.lineWidth = Math.max(.7, q[1] / R[0][1] * 2.6); joon(kaar(q)); }); const q = R[i], K = kaar(q), [a, b, u, w] = K; c.strokeStyle = '#ff9a5c'; c.lineWidth = m ? 2 : 3; joon(K);
  for (let k = 0; k < 3; k++) { const f = (e * .28 + k / 3) % 1, o = 1 - f; ketas(o * o * a + 2 * o * f * u + f * f * ex, o * o * b + 2 * o * f * w + f * f * ey, m ? 2.4 : 4, '#ffe2c4'); } hele(ex, ey, m ? 16 : 30, '#ff9a5c', .8); ketas(ex, ey, m ? 3.2 : 5, '#fff'); silt('Estonia', ex, ey - (m ? 8 : 13), { k: m ? 12 : 16, p: 800, s: '#0a0e2b' });
  const r = vaba(), lx = m ? 14 : r.x + 4, ly = m ? paneelist(24) : H - 34, lw = m ? 110 : 170, h = m ? 46 : 62, pool = laius(riik(q), m ? 13 : 16, 600) / 2 + 16, ees = a - pool < lx + lw + 30 && b + h + 16 > ly - 24; margis(a, b > ey && !ees ? b + (m ? 12 : 18) : Math.max(r.y, b - h - 14), riik(q), nf(q[1]));
  const o = { s: '#0a0e2b', l: 3, p: 600, k: m ? 11 : 13, v: '#c3cdea' }, ty = ly + (m ? 19 : 25); silt('People who became e-residents', lx, ly - 7, { ...o, k: m ? 12 : 15, j: 'left', v: '#dfe6f5' }); for (let k = 0; k < lw; k++) { c.fillStyle = varv(10 ** (k / lw * 4)); c.fillRect(lx + k, ly, 1.5, m ? 7 : 9); } silt('1', lx, ty, { ...o, j: 'left' }); silt('100', lx + lw / 2, ty, o); silt(nf(1e4), lx + lw, ty, o);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { [D, M] = await Promise.all([andmed('eresidendid'), hangi('kaart.json')]); } catch (e) { return viga($('info'), e); }
  R = D.read.filter(q => M.riigid[q[0]]); L = lava(joonista, { suum: true, klops: (px, py) => { const v = mahuta(); let see = -1, d = (MOB() ? 16 : 20) ** 2; R.forEach((q, j) => { const P = M.riigid[q[0]][2]; for (let k = 0; k < P.length; k += 2) { const z = (v.x + P[k] * v.s - px) ** 2 + (v.y + P[k + 1] * v.s - py) ** 2; if (z < d) { d = z; see = j; } } }); if (see >= 0) vali(see); } }); L.osutab(true);
  kirjuta = loendiotsing('riigiotsi', 'Search for a country', 'Search for a country', leia, ({ j }) => { i = j; naita(); }, () => { i = 0; naita(); }); ajalugu.lisa.k = [() => i ? R[i][0] : '', k => vali(Math.max(0, R.findIndex(q => q[0] === k)))]; $('info').onclick = e => { const b = e.target.closest('[data-k], .tagasi'); if (b) vali(+(b.dataset.k ?? 0)); }; naita();
})();
