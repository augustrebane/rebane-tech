// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Metsa- ja maastikutulekahjud kuude kaupa: iga leek on 20 × 20 km ruut. Fail kulutuli.json (tooriistad/avaandmed/turva.py): read [vald, pindala, 12 kuud], ruudud [x, y, 12 kuud], aastad 12 kuud
let D, A1, R, KUUS, KOKKU, TIPP, SUURIM, kuu = 3, on, naide = true, L, riba, varv; const nait = {};
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU_S = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MAAVARV = ['#c9d6ea', '#c9d6ea', '#c9ab66', '#dcb552', '#8fb757', '#5d9f51', '#5a9a4b', '#7d9d4a', '#a8994a', '#b67f43', '#80706a', '#b7c4dc'], vallas = n => n;
/** Mitmel aastal on see kuu andmetes olemas: pooleli aasta tulevasi kuid ei loe. */
const aastaid = k => D.aastad.length - (A1 === +D.kuni.slice(0, 4) && k > +D.kuni.slice(5, 7) - 1 ? 1 : 0);
function naita() {
  const [n, pind, ...V] = R[on], S = summa(V), o = V.indexOf(Math.max(...V)), osa = KUUS[kuu] / KOKKU * 100, [p, pn] = D.tipp;
  $('pealkiri').textContent = `${KUU_S[kuu]} has seen ${nf(KUUS[kuu])} forest and grass fires in ${aastaid(kuu)} years`;
  $('alapealkiri').textContent = `${kuu === TIPP ? `${KUU[TIPP]} is the most dangerous month: ${Math.round(osa)}% of the year’s forest and grass fires start then.` : `That is ${osa < 1 ? 'under 1%' : `${Math.round(osa)}%`} of the year’s fires. ${KUU_S[TIPP]} has the most: ${nf(KUUS[TIPP])}.`} ${naide ? 'For example, ' : ''}${vallas(n)} has had ${V[kuu] ? nf(V[kuu]) : 'none'} in ${KUU_S[kuu]}.${naide ? ' You can choose your own municipality on the map.' : ''}`;
  sisuks(`<label class="ametivalik">Choose a town (linn) or rural municipality (vald), here or on the map<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><h2>${n} <small>Fires in ${D.algus}–${A1}</small></h2>${faktid([['Fires in total', nf(S)], ['Most often in', S ? KUU_S[o] : '–'], ['Fires per 100 square kilometres', k1(S / pind * 100)]])}<h2>Fires by year <small>All of Estonia</small></h2><div id="aastad"></div><p>The worst day was ${kp(p)}, with ${pn} fires.</p><h2>A reminder from the Rescue Board</h2><p>Burning dry grass is banned in Estonia all year round. If you see a fire, call 112.</p><p class="mut">The bigger the flame, the more fires that 20 × 20 km square has had in this month in ${D.algus}–${A1}. The figures for ${A1} are as of ${kp(D.kuni)}.</p>`);
  aastagraaf($('aastad'), { algus: D.algus, V: D.aastad.map(summa), nimi: 'Forest and grass fires by year', loe: v => `${nf(v)} fires` });
  L?.nimi(`Map of Estonia with flames where the fires have been. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista(t) {
  joonistaPind(); if (!D || !VALD.length) return; const m = MOB(), v = VALD[on], r = vaba(), a = kilomeeter() * 20; varv = !varv || rahulik.matches ? MAAVARV[kuu] : segu(varv, MAAVARV[kuu], .12); const maa = segu(varv, '#151a3f', .42);
  vahele('maa', maa + on, () => { c.fillStyle = 'rgba(11,15,45,.35)'; c.fillRect(0, 0, W, H); kaardil(() => { c.fillStyle = c.strokeStyle = maa; c.lineWidth = px(1.2); for (const g of MKUJU) { c.fill(g.tee); c.stroke(g.tee); } c.strokeStyle = 'rgba(11,15,45,.3)'; c.lineWidth = px(m ? .5 : .8); for (const q of VALD) c.stroke(q.tee); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(v.tee); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = px(2); c.stroke(v.tee); }); });
  for (const q of D.ruudud) { const k = q[0] + '|' + q[1], n = lahene(nait, k, q[2 + kuu]); if (n < .6) continue; const [x, y0] = punktiks(...q.koht), y = y0 + a * .42, h = a * (.3 + 1.45 * Math.sqrt(n / SUURIM)); if (x < -a || x > W + a || y < 0 || y - h > H) continue; hele(x, y - h * .35, h * .8, '#ff8f32', .32); leek(x, y, h, t / 1000, .95); }
  const x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s; KATE = []; hoia(on, x, y); arvusilt(v.n, nf(R[on][2 + kuu]), x, y - a * .5);
  const k = m ? 20 : 44, X = r.x + (m ? 4 : 10), Y = r.y + k * (m ? 1 : 1.1), t2 = `${nf(KUUS[kuu])} fires`; if (SUUM.z === 1) { silt(suurt(KUU[kuu]), X, Y, { k, p: 800, j: 'left', s: '#0b0f2d' }); silt(t2, X, Y + k * .85, { k: k * .62, j: 'left', s: '#0b0f2d', v: '#ffc79c' }); KATE.push([X, Y - k, X + laius(suurt(KUU[kuu]), k, 800), Y + k]); } linnad(v.n); vallanimed(v.n);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('kulutuli'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad')); D = a; A1 = a.algus + a.aastad.length - 1; KUUS = KUU.map((_, k) => summa(a.aastad.map(q => q[k]))); KOKKU = summa(KUUS); kuu = TIPP = KUUS.indexOf(Math.max(...KUUS));
  SUURIM = Math.max(...a.ruudud.map(q => Math.max(...q.slice(2)))); for (const q of a.ruudud) q.koht = LEST.ll((q[0] + .5) * 2e4, (q[1] + .5) * 2e4); on = VALD.findIndex(v => v.n === 'Viljandi vald');
  const sea = i => { on = i; naide = false; naita(); }; L = lava(joonista, { klops: (x, y) => { const v = valdSiin(x, y); if (v) sea(VALD.indexOf(v)); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!valdSiin(e.clientX, e.clientY)); });
  riba = ajariba({ min: 0, max: 11, v: kuu, nimi: 'Month', tekst: v => KUU[v], margid: [0, 3, 6, 11].map(i => [i, KUU[i].slice(0, 3)]), mangi: 1.2, puhkab: kuu, tulbad: () => KUUS.map(n => n / KUUS[TIPP]), muutus: v => { kuu = v; naita(); } });
  $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); }); naita(); laePind(() => L.uuesti());
})();
