// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mägine rada: matkaraja maapinna kõrgus algusest lõpuni. Fail rajakorgus.json (tooriistad/avaandmed/metsalehed.py): kõrgused Maa- ja Ruumiameti maapinna mudelist Mapterhorni kaudu
let A, TOP, i, p = 38, riba, L, eelmine; const N = 119, seis = {}, meetrit = v => `${nf(Math.round(v))}\u00a0m`, korgus = q => q.a + q.h[p];
function naita() {
  const q = A[i], k = Math.round(q.t / 3); $('pealkiri').textContent = q.t ? `On this trail you climb ${meetrit(q.t)}` : 'This trail is almost flat'; $('alapealkiri').textContent = `${q.n}, ${rajakm(q.k)}`;
  sisuks(`${metsavalik('Choose a trail', A.map((u, j) => [j, u.n]), i)}${faktid([['Here you are above sea level by', meetrit(korgus(q))], ['Highest point of the trail', meetrit(q.b)], ['Lowest point of the trail', meetrit(q.a)], ['The climb is like taking the stairs up', `${k || 'less than one'} ${jagu(k || 1, 'floor', 'floors')}`]])}${metsalink('matk', `|||${q.pn}`, 'See the trail on the map')}
<h2>Hilliest trails <small>Climb per kilometre</small></h2>${tulbaread(TOP.map(u => [u.t / u.k, u.n, meetrit(u.t / u.k), A.indexOf(u)]), 'i', i)}`);
  L?.nimi(`Height line of the trail: ${q.n}. Highest point ${meetrit(q.b)}, lowest ${meetrit(q.a)} above sea level.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(), q = A[i], b = r.y + r.h - (m ? 26 : 70), ulal = r.y + (m ? 66 : 150), mx = Math.max(12, q.b - q.a), siht = q.h.map(v => v / mx); taevas(t, ['#0b0f2d', '#2b2a62', '#6b4d78']);
  // Uus rada kasvab vana joonest välja
  if (!eelmine || rahulik.matches) eelmine = siht; let vahe = 0; eelmine = eelmine.map((v, j) => { const d = siht[j] - v; vahe = Math.max(vahe, Math.abs(d)); return Math.abs(d) < .004 ? siht[j] : v + d * .16; }); if (vahe > .004) L.uuesti(); const h = eelmine, x = j => r.x + r.w * j / N, y = j => b - (b - ulal) * piir(0, 1.05, h[j]);
  const maa = (o, v) => { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); c.lineTo(0, y(0) + o); for (let j = 0; j <= N; j++) c.lineTo(x(j), y(j) + o); c.lineTo(W, y(N) + o); c.lineTo(W, H); c.fill(); }, j = seeme(31); for (let k = 0; k < N; k += m ? 2.3 : 1.7) if (j() < .78) kuusk(x(k), y(k | 0) + 3, (m ? 17 : 42) * (.6 + j() * .7), j() < .5 ? '#35558a' : '#42688c');
  const g = c.createLinearGradient(0, ulal, 0, b); g.addColorStop(0, '#3e6a72'); g.addColorStop(1, '#223a5e'); maa(0, g); maa(m ? 16 : 40, 'rgba(14,20,54,.42)');
  const joon = (l, v) => { c.strokeStyle = v; c.beginPath(); for (let k = 0; k <= l; k++) k ? c.lineTo(x(k), y(k)) : c.moveTo(x(0), y(0)); c.stroke(); }; c.lineJoin = 'round'; c.lineWidth = m ? 2.5 : 5; joon(N, 'rgba(255,208,166,.45)'); joon(p, METSORANZ);
  const X = x(p), Y = y(p), k1 = m ? 12 : 16, k2 = m ? 15 : 23, ah = k1 + k2 + (m ? 16 : 22); hele(X, Y - 14, m ? 30 : 64, '#ffffff', .25); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X, r.y + ah); c.lineTo(X, Y - (m ? 30 : 62)); c.stroke(); matkaja(X, Y, m ? 27 : 58);
  margis(X, r.y, `${rajakm(Math.round(q.k * p / N * 10) / 10)} from the start`, `${meetrit(korgus(q))} above sea level`, { k: k1, k2 }); silt('Start', r.x + 2, b + (m ? 18 : 40), { k: m ? 12 : 18, j: 'left', v: '#dfe6f5' }); silt(`Finish, ${rajakm(q.k)}`, r.x + r.w - 2, b + (m ? 18 : 40), { k: m ? 12 : 18, j: 'right', v: '#dfe6f5' });
}
const vali = j => { i = j; naita(); };
metsaleht(async () => (await metsaandmed('rajakorgus'))[0], D => {
  A = D.read.map(([nr, n, k, t, a, b, kus, h]) => ({ nr, pn: n, n: metsanimi(nr, n), k, t, a, b, kus, h })).sort((a, b) => a.n.localeCompare(b.n, 'et')); TOP = A.filter(q => q.k >= 1 && q.t).sort((a, b) => b.t / b.k - a.t / a.k).slice(0, 10); i = A.indexOf(TOP[0]);
  const siia = e => { const r = vaba(), q = L.C.getBoundingClientRect(); riba.sea(piir(0, N, Math.round((e.clientX - q.left - r.x) / r.w * N))); }; L = lava(joonista, { elav: false, klops: x => { const r = vaba(); riba.sea(piir(0, N, Math.round((x - r.x) / r.w * N))); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && e.buttons) siia(e); });
  riba = ajariba({ min: 0, max: N, v: p, nimi: 'Place on the trail', tekst: x => `${rajakm(Math.round(A[i].k * x / N * 10) / 10)} from the start`, silt: () => '', margid: [[0, 'Trail start'], [N, 'Trail end']], mangi: 14, muutus: x => { p = x; naita(); } }); naita();
  ajalugu.lisa.t = [() => A[i].nr, v => { const j = A.findIndex(q => String(q.nr) === String(v)); if (j >= 0) vali(j); }];
}, { nupp: d => { if (d.i) vali(+d.i); }, valik: v => vali(+v) });
