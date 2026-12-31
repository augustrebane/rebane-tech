// Sünnitajate vanus aastate kaupa. Fail emad.json (tooriistad/avaandmed/tervishoid.py)
let E, A0, A1, aasta, riba, L, LAINED, KORGE; const aastat = v => `${komaga(v)} aastat`;
function naita() {
  const { V, esmas, korduv, koik } = E[aasta - A0], e = E[0], R = [['kuni 19', V[0] + V[1] + V[2]], ['20–24', V[3]], ['25–29', V[4]], ['30–34', V[5]], ['35–39', V[6]], ['40 ja vanemad', V[7] + V[8]]], mx = Math.max(...R.map(r => r[1]));
  $('pealkiri').textContent = `Esimene laps saadi keskmiselt ${komaga(esmas)}-aastaselt`; $('alapealkiri').textContent = `Nii oli see ${aasta}. aastal.${aasta === A0 ? '' : ` ${A0}. aastal oli esmasünnitaja keskmiselt ${komaga(e.esmas)}-aastane.`}`;
  sisuks(`<h2>Kui vanad olid sünnitajad? <small>Sünnitajate arv ${aasta}. aastal</small></h2>${seisuread(R.map(([n, v]) => [v, n, nf(v), v === mx]))}<h2>Sünnitaja keskmine vanus <small>${aasta}. aastal</small></h2>${faktid([['Esimene laps', aastat(esmas)], ['Teine või järgmine laps', aastat(korduv)], ['Kõik sünnitajad', aastat(koik)]])}<h2>Ema keskmine vanus esimese lapse sündides</h2><div id="graafik"></div>`);
  aastagraaf($('graafik'), { algus: A0, V: E.map(q => q.esmas), esile: aasta, nimi: 'Ema keskmine vanus esimese lapse sündides', loe: aastat, vali: a => riba.sea(a) }); L?.nimi(`Lained aastatest ${A0}–${A1}: sünnitajate vanus. ${aasta}. aastal saadi esimene laps keskmiselt ${komaga(esmas)}-aastaselt.`); L?.uuesti();
}
/** Vanuserühmade arvudest sujuv kõver iga poole aasta kohta vanuses 12–50. */
const PIIRID = [10, 15, 18, 20, 25, 30, 35, 40, 45, 50];
function laine(V) {
  const n = PIIRID.length, S = V.reduce((a, b) => a + b, 0), K = [0]; for (const v of V) K.push(K.at(-1) + v / S * 100); const d = V.map((_, i) => (K[i + 1] - K[i]) / (PIIRID[i + 1] - PIIRID[i])), M = PIIRID.map((_, i) => { if (!i || i === n - 1 || !d[i - 1] || !d[i]) return 0; const a = PIIRID[i] - PIIRID[i - 1], b = PIIRID[i + 1] - PIIRID[i], w1 = 2 * b + a, w2 = b + 2 * a; return (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]); });
  const T = []; for (let x = 12; x <= 50; x += .5) { let i = PIIRID.findIndex((_, j) => x < PIIRID[j + 1]); if (i < 0) i = n - 2; const u = (x - PIIRID[i]) / (PIIRID[i + 1] - PIIRID[i]); T.push(6 * u * (1 - u) * d[i] + (1 - 4 * u + 3 * u * u) * M[i] + (3 * u * u - 2 * u) * M[i + 1]); }
  return T.map((_, i) => { let s = 0, w = 0; for (let j = -7; j <= 7; j++) if (T[i + j] !== undefined) { const q = Math.exp(-j * j / 14); s += T[i + j] * q; w += q; } return s / w; });
}
function mootkava() { const m = MOB(), r = vaba(), n = E.length, yT = r.y + r.h * .2 + (m ? 34 : 62), yB = r.y + r.h * .9; return { m, r, n, x0: r.x + (m ? 38 : 74), w: r.w - (m ? 46 : 110), yT, yB, dy: (yB - yT) / (n - 1), amp: r.h * .2 }; }
function joonista(t) {
  taevas(t, ['#0b0f2d', '#2a1f55', '#6a3f74']); if (!E) return; const { m, r, n, x0, w, yT, yB, dy, amp } = mootkava(), X = a => x0 + (a - 15) / 32 * w, nyyd = aasta - A0;
  for (let k = 0; k < n; k++) {
    const T = LAINED[k], y = yT + k * dy, on = k === nyyd, v = segu('#6f7fe0', '#ff9a8a', k / (n - 1)), tee = () => { for (let j = 6; j <= 70; j++) c[j > 6 ? 'lineTo' : 'moveTo'](X(12 + j * .5), y - T[j] / KORGE * amp); }, G = c.createLinearGradient(0, y - amp, 0, y + dy); G.addColorStop(0, on ? '#ffb27d' : segu(v, '#1a1745', .5)); G.addColorStop(1, '#1a1745');
    c.beginPath(); tee(); c.lineTo(X(47), y + dy); c.lineTo(X(15), y + dy); c.closePath(); c.fillStyle = G; c.fill(); c.beginPath(); tee(); c.strokeStyle = on ? '#fff' : v; c.globalAlpha = on ? 1 : .8; c.lineWidth = on ? m ? 2.4 : 3.4 : m ? 1 : 1.5; c.lineJoin = 'round'; c.stroke(); c.globalAlpha = 1;
  }
  const koht = k => { const a = E[k].esmas, i = (a - 12) * 2, j = i | 0, f = i - j; return [X(a), yT + k * dy - (LAINED[k][j] * (1 - f) + LAINED[k][j + 1] * f) / KORGE * amp]; }; c.fillStyle = '#ffcfae'; c.globalAlpha = .75; for (let k = 0; k < n; k++) if (k !== nyyd) { const [x, y] = koht(k); c.beginPath(); c.arc(x, y, m ? 1.5 : 2.6, 0, 7); c.fill(); } c.globalAlpha = 1;
  const [x, y] = koht(nyyd); hele(x, y, m ? 22 : 40, '#ff9a5c', .95); c.fillStyle = '#ff9a5c'; c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 3; c.beginPath(); c.arc(x, y, m ? 5 : 9, 0, 7); c.fill(); c.stroke(); silt(aastat(E[nyyd].esmas), x, y - (m ? 12 : 22), { k: m ? 16 : 26, p: 800, s: '#2a1a4a', l: m ? 4 : 6 });
  for (let k = 0; k < n; k++) { const a = A0 + k, on = k === nyyd; if (on || (k === 0 || k === n - 1 || a % 10 === 0) && Math.abs(k - nyyd) > (m ? 4 : 2)) silt(a, x0 - (m ? 5 : 12), yT + k * dy + 4, { k: on ? m ? 14 : 20 : m ? 12 : 14, p: on ? 800 : 600, j: 'right', v: on ? '#ffcfae' : '#cfc8ea', s: '#241a4c', l: 3 }); }
  for (const a of [20, 25, 30, 35, 40, 45]) silt(a, X(a), yB + dy + (m ? 13 : 24), { k: m ? 12 : 16, p: 600, v: '#e8dcf2', s: '#3a2658', l: 3 }); if (!m) silt('sünnitaja vanus aastates', X(31), yB + dy + 48, { k: 14, p: 600, v: '#cfc3e2', s: '#3a2658', l: 3 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('emad'); } catch (e) { return viga($('info'), e); }
  E = a.read.map(([y, V, koik, esmas, korduv]) => ({ y, V, koik, esmas, korduv })); A0 = E[0].y; aasta = A1 = E.at(-1).y; LAINED = E.map(q => laine(q.V)); KORGE = Math.max(...LAINED.flat());
  // Lainet puudutades läheb leht lähima aasta juurde
  L = lava(joonista, { klops: (x, y) => { const { x0, w, yT, yB, dy } = mootkava(); if (x > x0 - 60 && x < x0 + w && y > yT - 20 && y < yB + 20) riba.sea(piir(A0, A1, Math.round((y - yT) / dy) + A0)); } });
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Aasta', tekst: v => `${v}`, margid: [A0, 2000, 2010, A1].map(v => [v, `${v}`]), mangi: 4, muutus: v => { aasta = v; naita(); } }); naita();
})();
