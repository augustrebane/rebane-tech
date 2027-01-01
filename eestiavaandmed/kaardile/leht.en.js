// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pane kaardile: nimi on ette antud, inimene näitab kaardil kohta. Kohad on failist mangud.json, piirid failist rahvastik/piirid.json
let D, tase = 'linnad', siin = null; const PAKID = {}, LUBA = 20, TAUST = ['#0d2130', '#1d4650', '#62c0b0'], TASE = [['linnad', 'Towns'], ['saared', 'Islands'], ['vaiksed', 'Smaller places']];
/** Mitu kilomeetrit läks mööda. Suure saare puhul on õige kogu saar, seepärast võtame maha saare raadiuse. */
const eksis = (p, k) => Math.max(0, Math.hypot(p[0] - k[1], p[1] - k[2]) / 1000 - (k[3] || 0)), kmt = v => v < 1 ? 'less than 1 km' : `${Math.round(v)} km`;
function joonista(t, r, M) {
  const m = MOB(); sihi(eestiRaam(m ? 30 : 46)); if (liigub()) M.uuesti(); joonistaPind(); if (!VALD.length) return;
  vahele('kaardile', 'v', () => kaardil(() => { for (const q of MKUJU) { c.fillStyle = '#3f7a70'; c.globalAlpha = .9; c.fill(q.tee); c.globalAlpha = 1; c.lineWidth = px(1); c.strokeStyle = '#1c4249'; c.stroke(q.tee); } }));
  const J = M.olek === 'l' ? M.Q.map((_, i) => i) : M.olek === 'v' ? [M.nr] : [], f = m ? 14 : W > 1500 ? 22 : 18; KATE = [];
  if (M.olek === 'k' && siin) { const [x, y] = lestis(...siin); mummu(x, y, m ? 9 : 11, '#0d2130'); mummu(x, y, m ? 7 : 9, PAKUTUD); mummu(x, y, m ? 2.5 : 3.5, '#fff'); }
  for (const i of J) { const a = lestis(...M.P[i]), b = lestis(M.Q[i][1], M.Q[i][2]); c.strokeStyle = '#fff'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); c.setLineDash([]); mummu(...a, m ? 6 : 8, PAKUTUD); mummu(...a, m ? 2.5 : 3.5, '#fff'); mummu(...b, m ? 8 : 10, '#0d2130'); mummu(...b, m ? 6 : 8, OIGE); }
  for (const i of J) { const k = M.Q[i], [x, y] = lestis(k[1], k[2]), w = laius(k[0], f, 800) / 2 + 6, X = servas(x, w), o = { k: f, p: 800, s: '#0d2130' }; if (!pisisilt(k[0], X, y - (m ? 12 : 16), o)) pisisilt(k[0], X, y + f + (m ? 9 : 12), o); }
}
manglaadija(async () => {
  [D] = await Promise.all([andmed('mangud'), laeVallad()]); for (const [k] of TASE) PAKID[k] = pakist(D.kohad[k]);
  const M = mang({ taust: TAUST, lopupilt: true, suum: true, kaart: true, uued: () => PAKID[tase](5), uus: () => { siin = null; SUUM.mine(1); }, joonista, klops: (x, y, M) => { siin = maapunkt(x, y); M.naita(); }, osutab: () => true,
    klahv(e, M) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { siin = siin ? [siin[0] + d[0] * 5000, siin[1] + d[1] * 5000] : [550000, 6520000]; M.naita(); return true; } if (e.key === 'Enter' && siin) { M.vasta(eksis(siin, M.q) <= LUBA, siin); return true; } return false; },
    vota(d, M) { if (d.vasta !== undefined && siin) M.vasta(eksis(siin, M.q) <= LUBA, siin); else if (d.t && d.t !== tase) { tase = d.t; M.alusta(); } },
    kysi: M => ({ p: `Where is ${M.q[0]}?`, a: siin ? 'If the dot is in the right place, press “Answer”. You can still move the dot.' : 'Tap the map where you think it is.', html: `<div class="mangnupud"><button type="button" class="nupp" data-vasta${siin ? '' : ' disabled'}>Answer</button></div><h2>What are you looking for?</h2>${valik('t', TASE, tase, 'What are you looking for', true)}<p class="mut">An answer counts as right if it is off by ${LUBA} km or less.</p>` }),
    vastus(M) { const d = eksis(M.P[M.nr], M.q); return { p: d <= 5 ? `Spot on, ${M.q[0]} is here!` : d <= LUBA ? `Right, off by only ${kmt(d)}` : `Off by ${kmt(d)}`, a: d <= 5 ? 'It is hard to do better.' : `${M.q[0]} is at the green dot.`, leht: tase === 'saared' ? ['saared', 'Islands'] : tase === 'linnad' ? ['linnarahvas', 'People in towns'] : ['kylarahvas', 'People in villages'] }; },
    rida: (q, i, M) => [q[0], eksis(M.P[i], q) < 1 ? 'Exactly in the right place.' : `Off by ${kmt(eksis(M.P[i], q))}.`] }); laePind(() => M.uuesti());
});
