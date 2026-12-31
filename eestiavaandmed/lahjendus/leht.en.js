// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui palju suhkrut jääb alles, kui lahjendada 30 korda järjest 1 : 100. Meie arvutus: Avogadro arv ja suhkru (sahharoosi) molekulmass NIST-ist, alguses 10 g suhkrut
const G = 10, ALGUL = G / 342.2965 * 6.02214076e23, alles = n => ALGUL / 100 ** n, KLAASE = 30; let nr = KLAASE, riba, L, kohad = [];
const SUUR = [[1e18, 'million trillion'], [1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']], sonaga = v => { const q = SUUR.find(q => v >= q[0]); if (!q) return nf(v); const x = v / q[0]; return `${x < 10 ? komaga(x) : nf(x)} ${q[1]}`; };
/** Kui tõenäoline on, et klaasis on siiski üks molekul: 1 : …; väga suure arvu puhul esimesed numbrid ja nullide arv. */
const juhus = n => { const v = alles(n); return `1 in ${n < 16 ? sonaga(Math.round(1 / (1 - Math.exp(-v)))) : `${Math.round(1 / alles(12))} followed by ${2 * (n - 12)} zeros`}`; };
function naita() {
  const v = alles(nr), on = v >= 1; $('pealkiri').textContent = on ? `Glass ${nr} still has about ${sonaga(v)} sugar molecules` : `By our calculation, glass ${nr} has no sugar molecules left`; $('alapealkiri').textContent = `At the start there are ${G} grams of sugar in the water. Each glass gets one hundredth of the one before; the rest is pure water.`;
  sisuks(`<h2>Glass ${nr}</h2>${faktid([['Name in homeopathy', `${nr}C`], ['Times diluted in total', nr < 4 ? nf(100 ** nr) : `1 followed by ${2 * nr} zeros`], ['Sugar molecules left', on ? `about ${sonaga(v)}` : 'less than one'], ...(on ? [] : [['Chance that one is still left', juhus(nr)]])])}<h2>What do studies show?</h2><p>In 2017 the science advisory council of the European academies summed up earlier reviews. They found no disease for which there is firm evidence that homeopathy helps more than a pill with no active ingredient.</p><p class="mut">The number of dots in a glass is approximate: more dots mean more sugar.</p>`);
  L?.nimi(`Thirty glasses. Glass ${nr}: ${on ? `about ${sonaga(v)} sugar molecules` : 'less than one sugar molecule'}.`); L?.uuesti();
}
/* Täppide kohad klaasis: iga järgmine täpp läheb sinna, kus eelmised on kõige kaugemal */
const TAPID = (() => { const P = []; for (let i = 0; i < 48; i++) { let b = -1, k; for (let j = 0; j < 11; j++) { const [x, y] = TERAD[i * 11 + j], d = Math.min(9, ...P.map(q => Math.hypot((q[0] - x) * .8, q[1] - y))); if (d > b) { b = d; k = [x, y]; } } P.push(k); } return P; })(), seis = {};
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a'], false); const m = MOB(), r = vaba(), suurus = (a, b) => Math.min((r.h / b - (m ? 17 : 30)) * (m ? 1 : .94), r.w / a * (m ? 1.06 : .88)), lai10 = suurus(10, 3) > suurus(6, 5) * 1.12, nx = lai10 ? 10 : 6, ny = KLAASE / nx, w = r.w / nx, h = r.h / ny, g = suurus(nx, ny), pool = g * .37; kohad = [];
  for (let i = 0; i < KLAASE; i++) {
    const n = i + 1, v = alles(n), x = r.x + w * (i % nx + .5), y = r.y + h * (i / nx | 0) + (h - g) / 2 - (m ? 7 : 11), on = n === nr, f = lahene(seis, i, +(n <= nr), .16), serv = (k, a) => pool * (1 - .2 * k) * a; kohad.push([x, y + g / 2, w / 2, h / 2]);
    const keha = (k, a) => { const u = serv(k, a), b = serv(1, a), y1 = y + g; c.beginPath(); c.moveTo(x - u, y + g * k); c.lineTo(x - b, y1 - g * .07); c.quadraticCurveTo(x - b, y1, x - b + g * .07, y1); c.lineTo(x + b - g * .07, y1); c.quadraticCurveTo(x + b, y1, x + b, y1 - g * .07); c.lineTo(x + u, y + g * k); };
    if (on) hele(x, y + g * .55, g * .95, v >= 1 ? '#ff9a5c' : '#7fb0ff', .42); keha(0, 1); c.closePath(); c.fillStyle = '#1b2052'; c.fill();
    if (f > .02) {
      const k = 1 - .78 * f, magus = v >= 1 ? Math.min(1, Math.log10(v) / 21) * .75 : 0, V = c.createLinearGradient(0, y + g * k, 0, y + g); V.addColorStop(0, segu('#4f7fd8', '#e0935e', magus)); V.addColorStop(1, segu('#2f56b4', '#c4652f', magus)); keha(k, .93); c.closePath(); c.fillStyle = V; c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = m ? 1 : 1.6; c.beginPath(); c.moveTo(x - serv(k, .93), y + g * k); c.lineTo(x + serv(k, .93), y + g * k); c.stroke(); const tappe = v < 1 ? 0 : Math.max(2, Math.round(Math.log10(v) * 2.1)); c.fillStyle = '#fff0d6';
      if (f > .9) for (let j = 0; j < tappe; j++) { const [a, b] = TAPID[j], q = .31 + .6 * b; c.beginPath(); c.arc(x + serv(q, .8) * (i % 2 ? -1 : 1) * (a * 2 - 1) + Math.sin(t / 1400 + j * 2 + i) * g * .012, y + g * q + Math.cos(t / 1700 + j * 3) * g * .012, Math.max(1.1, g * .026), 0, 7); c.fill(); }
    }
    keha(0, 1); c.strokeStyle = on ? '#fff' : 'rgba(223,230,245,.5)'; c.lineWidth = on ? m ? 2 : 3 : m ? 1 : 1.6; c.stroke(); silt(String(n), x, y + g + (m ? 12 : 20), { k: m ? 11 : 15, p: on ? 800 : 600, v: on ? '#fff' : '#c3cdea', s: '#1a1d4c', l: 3 });
  }
}
const mis = (x, y) => kohad.findIndex(k => Math.abs(x - k[0]) < k[2] && Math.abs(y - k[1]) < k[3]) + 1;
L = lava(joonista, { klops: (x, y) => { const n = mis(x, y); if (n) riba.sea(n); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
riba = ajariba({ min: 1, max: KLAASE, v: nr, nimi: 'Which glass', tekst: v => `Glass ${v}`, margid: [1, 6, 12, 18, 24, 30].map(v => [v, `${v}C`]), mangi: 2.4, muutus: v => { nr = v; naita(); } }); naita();
