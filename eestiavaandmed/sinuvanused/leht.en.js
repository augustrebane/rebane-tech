// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu sama vana inimest Eestis elab: rahva mägi ja selle ees sinuvanused. Fail sinuvanused.json (tooriistad/avaandmed/rahvas.py), rida on [vanus, mehi, naisi]
let V, K, S, KOKKU, SUURIM, A, y, riba, L, MAGI;      // A: mis aasta algus see on; y: sünniaasta; MAGI: mäe koht lõuendil
const osa = (n, vahemalt) => { const p = n / KOKKU * 100; return !n ? '–' : p < .5 ? 'under 1% of residents' : p > vahemalt ? 'over 99% of residents' : `${Math.round(p)}% of residents`; }, mitu = n => n < 600 ? 1 : n < 3000 ? 10 : 100;
function naita() {
  const a = A - 1 - y, n = K[a], [, m, w] = V[a], vana = a === 100, synd = S.get(y), summa = L => L.reduce((p, q) => p + q, 0), kuju = { 1: 'one person', 10: 'ten people', 100: 'a hundred people' }[mitu(n)];
  $('pealkiri').textContent = `Estonia has ${nf(n)} people born in ${vana ? `${y} or earlier` : y}`;
  $('alapealkiri').textContent = `${vana ? `They were at least 100 years old at the start of ${A}.` : a ? `They were ${a} ${a === 1 ? 'year' : 'years'} old at the start of ${A}.` : `They were less than a year old at the start of ${A}.`} ${nf(m)} of them are men and ${nf(w)} are women. Each figure in the picture stands for ${kuju}: blue for men, orange for women.`;
  sisuks(`<h2>Where do you fit in Estonia’s population?</h2>${faktid([['Younger than you', osa(summa(K.slice(0, a)), 99.5)], ['Older than you', osa(summa(K.slice(a + 1)), 99)], ...(vana ? [] : [[`Born in Estonia in ${y}`, synd ? `${nf(synd)} children` : 'no data']]), [`The most common age is ${K.indexOf(SUURIM)}`, `${nf(SUURIM)} people`], ['Living in Estonia in total', `${nf(KOKKU)} people`]])}`);
  L?.nimi(`A mountain of people by age, and in front of it the people of one age. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#1b2150', '#3a3270']); if (!K) return;
  const a = A - 1 - y, x0 = r.x + (m ? 4 : 20), w = r.w - (m ? 8 : 40), mh = r.h * (m ? .4 : .46), yb = r.y + mh + (m ? 24 : 40), px = u => x0 + (100 - u) / 100 * w, mk = v => v / SUURIM * mh * .86, tipp = yb - mk(K[a]); MAGI = { x: x0, w, y: yb };
  hele(px(a), tipp, m ? 70 : 150, '#ff9a5c', .32); for (const [Q, v] of [[K, '#58446f'], [V.map(q => q[1]), '#36418c']]) taida(v, () => { c.moveTo(px(100), yb); for (let i = 100; i >= 0; i--) c.lineTo(px(i), yb - mk(Q[i])); c.lineTo(px(0), yb); });
  // Mäe ees seisab üks kuju valitud aasta kohal
  const b = Math.max(3, w / 100), h = m ? 24 : 42, s = a === 100 ? '100 and older' : a ? `aged ${a}` : 'under 1 year old', k = m ? 14 : 22, lw = laius(s, k, 800) / 2 + 6; kast(px(a) - b / 2, tipp, b, mk(K[a]), b / 2, '#ff9a5c'); inim(px(a), tipp - 2, h, '#fff'); silt(s, piir(r.x + lw, r.x + r.w - lw, px(a)), tipp - h - (m ? 8 : 12), { k, p: 800, s: '#141a45' });
  c.fillStyle = 'rgba(223,230,245,.25)'; c.fillRect(x0, yb, w, 1); const kitsas = W < 360; for (const u of [0, 20, 40, 60, 80, 100]) kiri(u === 100 ? '100+' : u ? u : kitsas ? '0 y' : '0 years', piir(x0 + (u === 100 ? 14 : 0), x0 + w - (u ? 0 : kitsas ? 9 : 26), px(u)), yb + (m ? 14 : 22), m ? 11.5 : 15, '#aeb9e2', 600);
  // Salk: mehed ja naised läbisegi, kuju suurus selline, et kõik mahuvad
  const yks = mitu(K[a]), n = Math.max(1, Math.round(K[a] / yks)), mehi = Math.round(V[a][1] / yks), y0 = yb + (m ? 24 : 44), hh = r.y + r.h - y0 - (m ? 2 : 10); let kh = m ? 34 : 62; while (kh > 9 && Math.ceil(n / Math.floor(w / (kh * .56))) * kh * .92 + kh * .2 > hh) kh -= .5;
  const reas = Math.floor(w / (kh * .56)), g = juhus(y), Q = Array.from({ length: n }, (_, i) => [i < mehi, g()]).sort((p, q) => p[1] - q[1]);
  Q.forEach(([mees, u], j) => { const rida = j / reas | 0, sel = Math.min(reas, n - rida * reas); inim(x0 + w / 2 + (j % reas - (sel - 1) / 2) * kh * .56 + (u - .5) * kh * .1, y0 + kh + rida * kh * .92 + Math.sin(t / 500 + j * 2.1) * (t ? .6 : 0), kh * .94, mees ? '#8ea3e6' : '#ffb98a', !mees); });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { d = await andmed('sinuvanused'); } catch (e) { return viga($('info'), e); }
  V = d.read; A = +d.kuni; K = V.map(q => q[1] + q[2]); S = new Map(d.synnid); KOKKU = K.reduce((p, q) => p + q, 0); SUURIM = Math.max(...K); const Y0 = A - 101, Y1 = A - 1; y = Math.min(1985, Y1);
  L = lava(joonista, { klops: (x, v) => { if (v < MAGI.y + 20) riba.sea(piir(Y0, Y1, Math.round(Y0 + (x - MAGI.x) / MAGI.w * 100))); } });
  riba = ajariba({ min: Y0, max: Y1, v: y, nimi: 'Year of birth', tekst: v => v === Y0 ? `${v} or earlier` : `${v}`, margid: [[Y0, `${Y0} or earlier`], [1950, '1950'], [1975, '1975'], [2000, '2000'], [Y1, `${Y1}`]], mangi: 8, muutus: v => { y = v; naita(); } }); naita();
})();
