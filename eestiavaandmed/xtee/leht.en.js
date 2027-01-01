// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// X-tee päringud: üks tuluke on üks päring ja neid sünnib sama palju kui päriselt, aasta keskmise järgi. Fail xtee.json (tooriistad/avaandmed/riik.py): read [aasta, päringuid, päevi, [tuhandeid iga kuu kohta]], kes {aasta: [kuu, küsijad, vastajad, asutusi, teenuseid]}
let D, R, i, on, L, riba, KOHAD = [], T0 = 0, ARV = 0; const TULED = [], KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Tunnus: [nimi loendis, lühike nimi pildil]
const NIMI = { tehik: ['Health and Welfare Information Systems Centre', 'Health'], rik: ['Centre of Registers and Information Systems', 'Registers'], ppa: ['Police and Border Guard Board', 'Police'], taitur: ['Bailiffs', 'Bailiffs'], ria: ['Information System Authority', 'IT systems'], emta: ['Tax and Customs Board', 'Tax'], tootukassa: ['Unemployment Insurance Fund', 'Jobs'], maa: ['Land and Spatial Development Board', 'Land'], medicum: ['Medicum medical centre', 'Medicum'],
  tis: ['Health information system', 'Health records'], kirst: ['Health Insurance Fund database', 'Health insurance'], rets: ['Prescription centre', 'Prescriptions'], kohus: ['Court rulings and hearings', 'Court rulings'], ari: ['Business register', 'Businesses'], rr: ['Population register', 'Population'], tor: ['Employment register', 'Employment'], liiklus: ['Traffic register', 'Traffic'], kr: ['Land register', 'Property'], piir: ['Border control database', 'Border'] };
const nimi = (k, j = 0) => NIMI[k]?.[j] || k, paevas = q => q[1] / q[2], sekundis = q => paevas(q) / 86400, ymar = n => n < 1e5 ? Math.round(n / 100) * 100 : Math.round(n / 1000) * 1000, umbes = n => n >= 999500 ? `${komaga(n / 1e6)}\u00a0million` : nf(ymar(n));
const tempo = q => { const n = sekundis(q); return n >= 10 ? `${nf(Math.round(n))} queries a second` : n >= 1 ? `${komaga(n)} queries a second` : `1 query every ${nf(Math.round(1 / n))} seconds`; }, pea = q => [`In ${q[0]}, X\u2060-\u2060tee carried ${tempo(q)}`, 'X-tee (X-Road) is how databases of public bodies and companies ask each other for data. One light is one query, at the real pace.'];
/** Kes küsib (0) ja kes vastab (1): [tunnus, päringuid]; lõpus kõik ülejäänud. Enne 2020. aastat nimesid ei ole. */
const pooled = q => { const E = D.kes[q[0]]; if (!E) return null; const kokku = q[3][E[0] - 1] * 1000; return [1, 2].map(j => [...E[j], ['muu', kokku - E[j].reduce((s, p) => s + p[1], 0)]]); };
function naita() {
  const q = R[i], E = D.kes[q[0]], P = pooled(q), [h, a] = pea(q), K = R.flatMap(r => r[3].map((n, k) => [n || 0, r[0], k])), tipp = K.reduce((a, b) => b[0] > a[0] ? b : a); if (on && !(P && P.flat().some(p => p[0] === on))) on = null;
  $('pealkiri').textContent = h; $('alapealkiri').textContent = a; const kuukokku = E && q[3][E[0] - 1] * 1000, read = j => tulbaread(E[j].map(([k, n]) => [n, nimi(k), `${nf(Math.round(n / kuukokku * 100))}%`, k]), 'k', on, Math.max(E[1][0][1], E[2][0][1]));
  sisuks((E ? `<h2>Who asked the most? <small>Share of all queries, ${KUU[E[0] - 1]} ${q[0]}</small></h2>${read(1)}<h2>Who was asked the most? <small>Share of all queries, ${KUU[E[0] - 1]} ${q[0]}</small></h2>${read(2)}` : '<p class="mut">Names are shown from 2020. Before that, two versions of X-tee ran side by side and their lists cannot be combined.</p>')
    + (q[0] === 2021 ? `<p class="mut">In December 2021, bailiffs sent ${Math.round(E[1][0][1] / 1e6)} million queries. A year later they sent ${Math.round(D.kes[2022][1].find(p => p[0] === 'taitur')[1] / 1e6)} million a month, which is why the 2022 figure is lower. The data do not give the reason.</p>` : '')
    + `<h2>X-tee in numbers</h2>${faktid([...(E ? [[`Organisations on X-tee, ${KUU[E[0] - 1]} ${q[0]}`, nf(E[3])]] : []), [`Queries in ${q[3].filter(n => n === null).length ? `${q[3].filter(n => n !== null).length === 1 ? '1 month' : `${q[3].filter(n => n !== null).length} months`} of ${q[0]}` : `${q[0]}`}`, umbes(q[1])], [`Most in one month, ${KUU[tipp[2]]} ${tipp[1]}`, umbes(tipp[0] * 1000)]])}`);
  L?.nimi(`Lights travel from organisations through X-tee to databases. ${h}.`); L?.uuesti();
}

/* Joonis */
const VIIS = ['muu', 'muu', 'muu', 'muu', 'muu', 'muu'].map(k => [k, 1]), hash = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, sile = u => u * u * (3 - 2 * u);
const vali1 = (P, u) => { const S = P.reduce((s, p) => s + p[1], 0); let a = u * S; for (let k = 0; k < P.length; k++) { a -= P[k][1]; if (a <= 0) return k; } return P.length - 1; };
/** Koht teel: `u` 0–1 küsija juurest läbi ühise tee vastaja juurde. */
function tee1(G, a, b, l, u) { const v = u < .42 ? sile(u / .42) : 1, w = u > .58 ? sile((u - .58) / .42) : 0, y0 = G.Y[0][a], y1 = G.Y[1][b], m = G.cy + l * G.lai; return [G.x0 + (G.x1 - G.x0) * u, y0 + (m - y0) * v + (y1 - m) * w]; }
let SADE; const sade = () => { if (SADE) return SADE; SADE = document.createElement('canvas'); SADE.width = SADE.height = 32; const g = SADE.getContext('2d'), q = g.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(.25, 'rgba(255,214,165,.9)'); q.addColorStop(1, 'rgba(255,138,71,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); return SADE; };
function maja(x, y, s, v) { kast(x - s * .5, y - s * .42, s, s * .92, s * .08, v); taida(v, () => { c.moveTo(x - s * .62, y - s * .36); c.lineTo(x, y - s * .82); c.lineTo(x + s * .62, y - s * .36); }); c.fillStyle = '#ffd98a'; for (const a of [-.32, -.08, .16]) for (const b of [-.26, .02]) c.fillRect(x + a * s, y + b * s, s * .16, s * .17); }
function kogu(x, y, s, v) { const w = s * .5, h = s * .16; for (const k of [2, 1, 0]) { const Y = y - s * .42 + k * s * .32; c.fillStyle = v; c.beginPath(); c.ellipse(x, Y + s * .24, w, h, 0, 0, 7); c.fill(); c.fillRect(x - w, Y, w * 2, s * .24); c.fillStyle = segu('#ffffff', v, .72); c.beginPath(); c.ellipse(x, Y, w, h, 0, 0, 7); c.fill(); ketas(x + w * .62, Y + s * .2, s * .035, '#ffd98a'); } }
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#080c26', '#151a4a', '#2b2a66']); if (!R) return;
  const q = R[i], n = sekundis(q), P = pooled(q) || [VIIS, VIIS], N = P.map(p => p.length), pais = m ? 78 : 118, s = m ? piir(11, 27, ((r.h - pais - 4) / 6 - 16) / 1.32) : piir(32, 46, r.h / 16), k = m ? 12 : 16, serv = m ? s * .8 + 4 : 80, G = { x0: r.x + serv, x1: r.x + r.w - serv, lai: m ? 13 : 34 }, all = r.h - pais - (m ? 4 : 20);
  G.Y = N.map(z => Array.from({ length: z }, (_, j) => r.y + pais + all * (j + .42) / z)); G.cy = r.y + pais + all * .47; const sx = [G.x0, G.x1], cx = r.x + r.w / 2;
  // Teed on kogu aeg näha, valitud tee on heledam
  for (const j of [0, 1]) G.Y[j].forEach((_, a) => { c.strokeStyle = on && P[j][a][0] === on ? 'rgba(255,190,140,.55)' : 'rgba(150,166,240,.2)'; c.lineWidth = m ? 3 : 7; c.lineCap = 'round'; c.beginPath(); for (let u = j ? .5 : 0; u <= (j ? 1 : .5) + .001; u += .025) c.lineTo(...tee1(G, j ? 0 : a, j ? a : 0, 0, u)); c.stroke(); });
  hele(cx, G.cy, m ? 80 : 190, '#ff9a5c', .1 + .3 * Math.min(1, n / 150));
  // Tulukesed: uusi tuleb n tükki sekundis; kui liikumine on välja lülitatud, on pildil ühe sekundi päringud
  const KESTAB = 2.4, uus = (a, u) => ({ a: vali1(P[0], hash(a)), b: vali1(P[1], hash(a + .37)), l: hash(a + .71) * 2 - 1, u, v: .85 + .3 * hash(a + .13) }), tunnus = i;
  if (joonista.i !== tunnus) { joonista.i = tunnus; TULED.length = 0; const z = rahulik.matches ? Math.max(1, Math.round(n)) : Math.round(n * KESTAB); for (let a = 0; a < z; a++) TULED.push(uus(ARV++, (a + hash(a)) / z)); T0 = t; joonista.jaak = n < 1 ? .9 : 0; }
  if (!rahulik.matches) { const dt = piir(0, .1, (t - T0) / 1000); T0 = t; for (const p of TULED) p.u += dt / KESTAB * p.v; for (let a = TULED.length - 1; a >= 0; a--) if (TULED[a].u >= 1) { TULED[a] = TULED.at(-1); TULED.pop(); } joonista.jaak += n * dt; while (joonista.jaak >= 1) { joonista.jaak--; TULED.push(uus(ARV++, 0)); } }
  c.globalCompositeOperation = 'lighter'; const d = m ? 6.5 : 13; for (const p of TULED) { const [x, y] = tee1(G, p.a, p.b, p.l, p.u), oma = !on || P[0][p.a][0] === on || P[1][p.b][0] === on; c.globalAlpha = oma ? 1 : .22; c.drawImage(sade(), x - d / 2, y - d / 2, d, d); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const w = laius('X-tee', m ? 15 : 26, 800) / 2 + (m ? 9 : 18), ym = G.cy - G.lai - (m ? 26 : 56); kast(cx - w, ym, w * 2, m ? 24 : 42, m ? 12 : 21, '#e0621c'); kiri('X-tee', cx, ym + (m ? 17 : 30), m ? 15 : 26, '#fff', 800);
  KOHAD = []; for (const j of [0, 1]) P[j].forEach(([v], a) => {
    const x = sx[j], y = G.Y[j][a], o = on === v, V = o ? '#ff9a5c' : v === 'muu' ? '#5a68b8' : '#8e9cf0'; if (o) hele(x, y, s * 1.5, '#ff9a5c', .5); (j ? kogu : maja)(x, y, s, V); if (v !== 'muu') KOHAD.push([x, y, v]); else if (!D.kes[q[0]]) return;
    const nm = v === 'muu' ? 'Everyone else' : nimi(v, 1), z = laius(nm, k, 700) / 2; silt(nm, j ? Math.min(x, r.x + r.w - z) : Math.max(x, r.x + z), y + s * .5 + k + (m ? 1 : 6), { k, p: o ? 800 : 650, v: o ? '#ffd0a6' : '#e6ebff', s: '#10143c' });
  });
  const jm = tempo(q); silt(`${q[0]}`, cx, r.y + (m ? 15 : 24), { k: m ? 15 : 22, p: 650, v: '#c3cdea', s: '#0b0f2d' }); silt(jm, cx, r.y + (m ? 41 : 66), { k: m ? 22 : 38, p: 800, s: '#0b0f2d' });
  for (const j of [0, 1]) { const q = ['Asking', 'Answering'][j], z = laius(q, m ? 13 : 17, 650) / 2; kiri(q, piir(r.x + z, r.x + r.w - z, sx[j]), r.y + (m ? 64 : 92), m ? 13 : 17, '#c3cdea', 650); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('xtee'); } catch (e) { return viga($('info'), e); }
  R = D.read; i = R.length - 1; const vali = k => { on = on === k ? null : k; naita(); }, mx = Math.max(...R.map(paevas));
  L = lava(joonista, { klops: (x, y) => { const q = KOHAD.map(p => [Math.hypot(p[0] - x, p[1] - y), p[2]]).sort((a, b) => a[0] - b[0])[0]; if (q?.[0] < 34) vali(q[1]); else if (on) vali(on); } }); L.C.addEventListener('pointermove', e => L.osutab(KOHAD.some(p => Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < 34)));
  riba = ajariba({ min: 0, max: i, v: i, nimi: 'Year', tekst: v => `${R[v][0]}`, margid: [0, 7, 14, i].map(k => [k, `${R[k][0]}`]), mangi: 1.6, tulbad: () => R.map(q => paevas(q) / mx), muutus: v => { i = v; naita(); } });
  ajalugu.lisa.k = [() => on, k => vali(k || on)]; $('info').onclick = e => { const b = e.target.closest('[data-k]'); if (b) vali(b.dataset.k); }; naita(); pysikorgus(() => R.map(pea));
})();
