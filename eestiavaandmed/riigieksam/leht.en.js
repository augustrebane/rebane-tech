// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Riigieksami tulemused: sada õpilast astmetel, kõige kõrgemal parim tulemus. Fail riigieksam.json (Haridussilm, vt tooriistad/avaandmed/kool.py algust)
let J, E, aine = 'l', punkte = 60, riba, L, TREPP;
const AINE = { l: ['Advanced maths', 'advanced maths'], k: ['Standard maths', 'standard maths'], e: ['Estonian', 'Estonian'], t: ['Estonian as a second language', 'Estonian as a second language'] };
const punkti = p => `${nf(p)} ${p === 1 ? 'point' : 'points'}`, opilast = n => `${nf(n)} ${n === 1 ? 'student' : 'students'}`, summa = (H, n = H.length) => H.slice(0, n).reduce((a, b) => a + b, 0);
function naita() {
  const { K, H } = E[aine], n = summa(H), alla = summa(H, punkte) / n * 100, q = Math.round(alla), d = K.at(-1) - K.at(-2); let me = 0; while (summa(H, me + 1) < n / 2) me++;
  $('pealkiri').textContent = `${punkte === 0 && H[0] ? `0 points in ${AINE[aine][1]}: ${opilast(H[0])}` : `${punkti(punkte)} in ${AINE[aine][1]}: ${alla === 0 ? 'nobody scored lower' : `${alla < .5 ? 'fewer than 1 student' : alla > 99.5 ? 'more than 99 students' : opilast(q)} in 100 scored lower`}`}`;
  $('alapealkiri').textContent = `${nf(n)} people took this exam in ${J.aasta}. Drag to see how many students scored lower than you.`;
  sisuks(`${valik('a', Object.keys(AINE).map(k => [k, AINE[k][0]]), aine, 'Exam')}<h2>The ${J.aasta} exam</h2>${faktid([...punkte < 100 ? [[`Scored exactly ${punkti(punkte)}`, opilast(H[punkte])]] : [], ['Half scored at least', punkti(me)], ['Scored exactly 100 points', opilast(H[100])], ['Scored below 20 points', opilast(summa(H, 20))]])}<h2>Average score</h2>${faktid(K.map((v, i) => [`In ${J.algus + i}${J.algus + i === J.esialgne ? ', preliminary' : ''}`, `${nf(v, 1)} points`]).reverse())}<p class="mut">In ${J.algus + K.length - 1}, the average score was ${Math.abs(d) < 1 ? 'almost the same as the year before' : `${nf(Math.abs(d), 1)} points ${d > 0 ? 'higher' : 'lower'} than the year before`}.</p>`);
  L?.nimi(`Stairs with a hundred students; a higher step means a better score. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Õpilane lõpumütsiga, jalad punktis x, y. */
function opilane(x, y, s, v, nagu) { c.fillStyle = v; c.beginPath(); c.moveTo(x - s * .46, y); c.quadraticCurveTo(x - s * .46, y - s * .86, x, y - s * .88); c.quadraticCurveTo(x + s * .46, y - s * .86, x + s * .46, y); c.fill(); c.fillStyle = nagu; c.beginPath(); c.arc(x, y - s * 1.12, s * .32, 0, 7); c.fill(); c.fillStyle = '#171b45'; c.beginPath(); c.moveTo(x - s * .5, y - s * 1.4); c.lineTo(x, y - s * 1.6); c.lineTo(x + s * .5, y - s * 1.4); c.lineTo(x, y - s * 1.22); c.fill(); }
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#10163f', '#2b2a63', '#6a4a80']); if (!E) return; const S = E[aine].S, B = Array(20).fill(0); for (const p of S) B[Math.min(19, p / 5 | 0)]++;
  const g = TREPP = { x: r.x + (m ? 2 : 14), w: r.w - (m ? 4 : 28) }, w = g.w / 20, ko = m ? w * .56 : Math.min(w * .46, 24), kh = ko * 1.72, a0 = r.y + r.h - (m ? 20 : 42), te = piir(2, m ? 7 : 27, (a0 - r.y - Math.ceil(Math.max(...B.slice(10)) / 2) * kh - kh * 1.2) / 20), lx = g.x + g.w * punkte / 100; hele(g.x + g.w * .97, a0 - te * 20 - kh * 2, m ? 120 : 300, '#ffcf8a', .28);
  for (let i = 0; i < 20; i++) {
    const x = g.x + i * w, y = a0 - i * te; for (const [s, p, q] of [[1, x, Math.min(x + w, lx)], [0, Math.max(x, lx), x + w]]) { if (q <= p) continue; const G = c.createLinearGradient(0, y, 0, H); G.addColorStop(0, s ? '#4a528f' : '#8a5a86'); G.addColorStop(1, '#1c2150'); c.fillStyle = G; c.fillRect(p, y, q - p + .5, H - y); c.fillStyle = s ? '#7d88c9' : '#ffb27a'; c.fillRect(p, y, q - p + .5, m ? 1.5 : 3); }
    if (i % (m ? 5 : 2) === 0) silt(`${i * 5}`, x, a0 + (m ? 15 : 28), { k: m ? 12 : 14, p: 600, v: '#dfe4fb', l: 0, j: i ? 'center' : 'left' });
  }
  silt('100', g.x + g.w, a0 + (m ? 15 : 28), { k: m ? 12 : 14, p: 600, v: '#dfe4fb', l: 0, j: 'right' });
  // Iga kuju seisab oma tulemuse astmel; tume on see, kes sai vähem punkte
  const mitu = Array(20).fill(0); S.forEach(p => { const i = Math.min(19, p / 5 | 0), j = mitu[i]++, on = p >= punkte; opilane(g.x + i * w + w * (.27 + .46 * (j % 2)), a0 - i * te - (j >> 1) * kh * .9 - (on && t ? Math.max(0, Math.sin(t / 420 + i * 1.7 + j)) * ko * .1 : 0), ko * .86, on ? '#ff9a5c' : '#6d79c2', on ? '#ffe2bd' : '#9aa5dd'); });
  const y = r.y + (m ? 14 : 30), s = m ? 38 : 64; c.strokeStyle = '#fff'; c.lineWidth = m ? 1.5 : 2.5; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(lx, y + 6); c.lineTo(lx, a0 - Math.min(19, punkte / 5 | 0) * te); c.stroke(); c.setLineDash([]); silt(punkti(punkte), piir(g.x + s, g.x + g.w - s, lx), y, { k: m ? 16 : 24, p: 800 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { J = await andmed('riigieksam'); } catch (e) { return viga($('info'), e); }
  // S: kui kõik tegijad ritta seada, siis iga sajandiku keskmise õpilase tulemus
  E = Object.fromEntries(J.read.map(([k, K, H]) => { const n = summa(H), S = []; let p = 0, s = H[0]; for (let i = 0; i < 100; i++) { while (s <= (i + .5) / 100 * n && p < 100) s += H[++p]; S.push(p); } return [k, { K, H, S }]; }));
  const mis = x => TREPP && x > TREPP.x && x < TREPP.x + TREPP.w; L = lava(joonista, { klops: x => { if (mis(x)) riba.sea(Math.round((x - TREPP.x) / TREPP.w * 100)); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX)));
  riba = ajariba({ min: 0, max: 100, v: punkte, nimi: 'Score in points', tekst: punkti, margid: [0, 25, 50, 75, 100].map(v => [v, `${v}`]), mangi: 14, muutus: v => { punkte = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { aine = b.dataset.a; naita(); } };
})();
