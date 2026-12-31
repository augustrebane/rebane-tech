// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Uute eluasemelaenude keskmine intress kuude kaupa ja selle järgi arvutatud kuumakse. Fail kodulaen.json (tooriistad/avaandmed/raha.py)
let V, Y0, n, i, summa = 100000, aastaid = 30, riba, L;
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const aasta = j => Y0 + Math.floor(j / 12), aeg = j => `${KUUD[j % 12]} ${aasta(j)}`, pros = v => `${nf(v, 2)}%`, euro = v => `€${nf(Math.round(v))}`;
/** Võrdsete kuumaksetega laen: summa, aastaid ja intress protsentides. */
const makse = v => { const k = v / 1200; return summa * k / (1 - (1 + k) ** (-12 * aastaid)); };
function naita() {
  const v = V[i], m = makse(v), mx = V.indexOf(Math.max(...V)), mn = V.indexOf(Math.min(...V)), R = [[mx, 'Highest'], [mn, 'Lowest'], [n - 13, 'A year earlier'], [n - 1, 'Latest month']]; $('pealkiri').textContent = `A loan of ${nf(summa)} euros would cost ${nf(Math.round(m))} euros a month`;
  $('alapealkiri').textContent = `In ${aeg(i)} the average interest rate of new home loans in Estonia was ${pros(v)} a year. We calculated the payment for a loan of ${aastaid} years.`;
  sisuks(`<h2>Loan amount</h2>${valik('s', [50000, 100000, 150000, 200000].map(s => [s, euro(s)]), summa, 'Loan amount', true)}<h2>How many years to pay it back?</h2>${valik('y', [15, 20, 25, 30].map(y => [y, `${y} years`]), aastaid, 'Length of the loan', true)}<h2>The same loan at different times <small>Monthly payment since ${aasta(0)}</small></h2>${tulbaread(R.map(([j, t]) => [makse(V[j]), `${t}<small>${aeg(j)}</small>`, euro(makse(V[j])), j]), 'j', i)}<h2>Example: ${aeg(i)}</h2>${faktid([['Annual interest rate', pros(v)], ['Monthly payment', euro(m)], ['Interest in the first month', euro(summa * v / 1200)], [`Total interest over ${aastaid} years`, euro(m * 12 * aastaid - summa)]])}<p class="mut">The amounts in euros are our own calculation, not loan advice.</p>`);
  L?.nimi(`A house in a boat on a wave of interest rates. ${aeg(i)}: average interest rate ${pros(v)}, monthly payment ${euro(m)}.`); L?.uuesti();
}
const S = {};
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0a0f30', '#1d2a63', '#4b5a9a']); const kx = r.x + r.w * (m ? .64 : .62), ky = r.y + r.h * (m ? .16 : .14), kr = m ? 15 : 38; hele(kx, ky, kr * 3, '#fff0c8', .4); c.fillStyle = '#fdf0cd'; c.beginPath(); c.arc(kx, ky, kr, 0, 7); c.fill(); if (!V) return;
  const mx = Math.max(...V) * 1.04, x0 = r.x + (m ? 36 : 72), w = r.w - (m ? 58 : 140), xx = j => x0 + w * j / (n - 1), yy = v => r.y + r.h * .93 - v / mx * r.h * .66, ts = t / 1000, ev = u => { u = piir(0, n - 1, u); const a = Math.floor(u), f = u - a; return V[a] * (1 - f) + V[Math.min(n - 1, a + 1)] * f; };
  const laine = (x, j) => Math.sin(x / (m ? 19 : 42) + ts * (1.1 + j * .3) + j * 2) * (m ? 1.1 : 3) + Math.sin(x / (m ? 8 : 17) - ts * 1.4 + j) * (m ? .4 : 1.1), pind = (j, d) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += m ? 3 : 6) c.lineTo(x, yy(ev((x - x0) / w * (n - 1))) + d + laine(x, j)); c.lineTo(W + 6, H); c.closePath(); };
  pind(2, m ? -7 : -18); c.fillStyle = 'rgba(90,130,220,.35)'; c.fill();
  const fe = lahene(S, 'i', i), px = xx(fe), py = yy(ev(fe)) + laine(px, 0), sl = (yy(ev(fe + 3)) - yy(ev(fe - 3))) / (xx(6) - xx(0)), s = m ? 25 : 52; if (Math.abs(fe - i) > .05) L.uuesti();
  c.save(); c.translate(px, py); c.rotate(Math.atan(sl) * .35 + (t ? Math.sin(ts * 1.1) * .035 : 0)); hele(0, -s, s * 2.3, '#ffd08a', .45); c.fillStyle = '#8d5138'; c.beginPath(); c.moveTo(-s * 1.15, -s * .22); c.lineTo(s * 1.15, -s * .22); c.quadraticCurveTo(s * .95, s * .36, s * .6, s * .38); c.lineTo(-s * .6, s * .38); c.quadraticCurveTo(-s * .95, s * .36, -s * 1.15, -s * .22); c.fill(); kast(-s * 1.2, -s * .3, s * 2.4, s * .13, s * .05, '#c98258'); kast(-s * .62, -s * 1.06, s * 1.24, s * .78, s * .03, '#f3e6cc');
  c.fillStyle = '#d9643a'; c.beginPath(); c.moveTo(-s * .8, -s * 1.02); c.lineTo(0, -s * 1.72); c.lineTo(s * .8, -s * 1.02); c.closePath(); c.fill(); kast(s * .32, -s * 1.7, s * .17, s * .4, s * .02, '#a8472a'); for (const e of [-.42, .16]) kast(s * e, -s * .86, s * .26, s * .28, s * .02, '#ffcf6e'); kast(-s * .1, -s * .74, s * .2, s * .46, s * .02, '#8d5138'); c.restore();
  pind(0, m ? 2 : 4); const G = c.createLinearGradient(0, r.y + r.h * .3, 0, H); G.addColorStop(0, 'rgba(78,132,226,.9)'); G.addColorStop(.6, 'rgba(34,66,150,.95)'); G.addColorStop(1, '#14235c'); c.fillStyle = G; c.fill();
  c.strokeStyle = 'rgba(225,238,255,.85)'; c.lineWidth = m ? 1.4 : 2.6; c.beginPath(); for (let x = x0; x <= x0 + w; x += m ? 2 : 4) c.lineTo(x, yy(ev((x - x0) / w * (n - 1))) + (m ? 2 : 4) + laine(x, 0)); c.stroke();
  for (const v of [0, 2, 4, 6].filter(v => v < mx)) { const y = yy(v); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(r.x + (m ? 28 : 46), y); c.lineTo(r.x + r.w, y); c.stroke(); c.setLineDash([]); silt(`${v}%`, r.x, y + 5, { k: m ? 13 : 16, p: 600, j: 'left', v: '#e4ecff', s: '#1d3a86', l: 3 }); }
  for (let a = Math.ceil(Y0 / 5) * 5; a <= aasta(n - 1); a += 5) if (!m || a % 10 === 0 || a === 2025 || a === 2015) silt(a, xx((a - Y0) * 12), yy(0) + (m ? 16 : 28), { k: m ? 13 : 16, p: 600, v: '#dbe5ff', s: '#172a68', l: 3 });
  const te = pros(V[i]), k = m ? 20 : 36, tw = laius(te, k, 800) / 2 + 4; silt(te, piir(r.x + tw, r.x + r.w - tw, px), Math.max(r.y + k, py - s * 1.95), { k, p: 800, s: '#16205a', l: m ? 5 : 8 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('kodulaen'); } catch (e) { return viga($('info'), e); }
  V = a.read; Y0 = +a.algus.slice(0, 4); n = V.length; i = n - 1; const koht = x => { const r = vaba(), m = MOB(); return Math.round(piir(0, n - 1, (x - r.x - (m ? 36 : 72)) / (r.w - (m ? 58 : 140)) * (n - 1))); };
  L = lava(joonista, { klops: x => riba.sea(koht(x)) }); L.osutab(true); riba = ajariba({ min: 0, max: n - 1, v: i, nimi: 'Month', tekst: aeg, margid: Array.from({ length: 9 }, (_, j) => 2010 + j * 5).filter(a => a <= aasta(n - 1)).map(a => [(a - Y0) * 12, `${a}`]), mangi: 24, muutus: v => { i = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('button[data-s], button[data-y], button[data-j]'); if (!b) return; if (b.dataset.j) return riba.sea(+b.dataset.j); if (b.dataset.s) summa = +b.dataset.s; else aastaid = +b.dataset.y; naita(); };
})();
