// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kust tuul puhub: viimase kümne aasta tunnid 16 ilmakaare kaupa. Fail tuul.json (tooriistad/avaandmed/loodusandmed.py)
let J, A0, A1, on, kuu = new Date().getMonth() + 1, riba, L, suund = 0, TRIIBUD, viimane = 0; const TERVE = 13, NUPUD = ['Harku', 'Kihnu', 'Sõrve', 'Tõravere', 'Pärnu', 'Kunda'];
const KUST = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'whole year'], KUUS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Kaheksa ilmakaare osakaalud on faili ridades pärast 16 ilmakaart ja tuulevaikust. */
const kaheksa = O => O.slice(17), suurim = K => K.indexOf(Math.max(...K)), pros = v => `${Math.round(v * 100)}%`, kiirus = v => `${nf(v, 1)}\u00a0m/s`;
function naita() {
  const O = on.O[kuu - 1], K = kaheksa(O), i = suund = suurim(K), j = K.indexOf(Math.min(...K)), T = [...J].sort((a, b) => b.k - a.k), koht = T.indexOf(on); TRIIBUD = null;
  $('pealkiri').textContent = kuu === TERVE ? `At ${on.n} the wind blows most often from the ${KUST[i]}` : `In ${KUUS[kuu - 1]} the wind at ${on.n} blows most often from the ${KUST[i]}`; $('alapealkiri').textContent = `This was the case for ${pros(K[i])} of hours in ${A0}–${A1}. A longer petal means more frequent wind.`;
  sisuks(`${valik('k', [['aasta', 'Whole year']], kuu === TERVE ? 'aasta' : '', 'Time')}${valik('j', [...new Set([...NUPUD, on.n])].filter(q => J.some(x => x.n === q)).map(q => [q, q]), on.n, 'Place', 1)}<h2>Wind at ${on.n} ${kuu === TERVE ? 'over the whole year' : 'in ' + KUUS[kuu - 1]}</h2>${faktid([['Most often', `from the ${KUST[i]}, ${pros(K[i])} of the time`], ['Least often', `from the ${KUST[j]}, ${pros(K[j])} of the time`], ['Calm', `${pros(O[16])} of the time`]])}<h2>How strong is the wind? <small>Average for the whole year and rank among ${T.length} weather stations</small></h2>${seisuread([...T.slice(0, 2), ...koht > 1 && koht < T.length - 1 ? [on] : [], T.at(-1)].map(q => [q.k, `${T.indexOf(q) + 1}. ${q.n}`, kiirus(q.k), q === on]))}<p class="mut">Tap another flower in the picture to see its winds.</p>`);
  L?.nimi(`Map of Estonia with wind roses, ${KUUD[kuu - 1]}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const RA = Math.PI / 180, SUURIM = .19;      // selle osakaaluga leht ulatub õie servani
function roos(x, y, R, O, varv) {
  c.lineJoin = 'round'; for (let i = 0; i < 16; i++) { const a = (i * 22.5 - 90) * RA, q = R * Math.sqrt(O[i] / SUURIM), kulg = s => [x + Math.cos(a + s) * q * .7, y + Math.sin(a + s) * q * .7]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(...kulg(-16 * RA), x + Math.cos(a) * q, y + Math.sin(a) * q); c.quadraticCurveTo(...kulg(16 * RA), x, y); c.fillStyle = varv(i); c.fill(); }
  c.fillStyle = '#0f1440'; c.beginPath(); c.arc(x, y, Math.max(1.5, R * .07), 0, 7); c.fill();
}
/** Liikuvad jooned: igaüks läheb lähima jaama kõige sagedama tuule suunas. */
function triibud(t, m) {
  const dt = Math.min(50, t - (viimane || t)), seis = rahulik.matches; viimane = t; if (!TRIIBUD) { let s = 5; const u = () => (s = s * 16807 % 2147483647) / 2147483647; TRIIBUD = { u, L: Array.from({ length: m ? 110 : 260 }, () => ({ a: u() * 3000, e: 0 })) }; } const { u } = TRIIBUD; c.lineCap = 'round';
  for (const p of TRIIBUD.L) {
    p.a += dt; if (p.a > p.e || !p.e) { const uus = !p.e; p.x = u() * W; p.y = u() * H; p.e = 1800 + u() * 2200; p.a = uus ? p.e * u() : 0; let b = 1e12, o = J[0]; for (const q of J) { if (!q.xy) continue; const d = (q.xy[0] - p.x) ** 2 + (q.xy[1] - p.y) ** 2; if (d < b) { b = d; o = q; } } const g = (suurim(kaheksa(o.O[kuu - 1])) * 45 + 90 + (u() - .5) * 24) * RA; p.vx = Math.cos(g); p.vy = Math.sin(g); p.k = .012 * (1 + o.k * .35) * (m ? .7 : 1); if (seis) p.a = p.e / 2; }
    const f = Math.sin(Math.PI * piir(0, 1, p.a / p.e)), x = p.x + p.vx * p.k * p.a, y = p.y + p.vy * p.k * p.a, l = (m ? 16 : 30) * (.5 + p.k * 22), G = c.createLinearGradient(x - p.vx * l, y - p.vy * l, x, y); G.addColorStop(0, 'rgba(190,215,255,0)'); G.addColorStop(1, `rgba(205,225,255,${.6 * f})`); c.strokeStyle = G; c.lineWidth = m ? 1.2 : 1.8; c.beginPath(); c.moveTo(x - p.vx * l, y - p.vy * l); c.lineTo(x, y); c.stroke();
  }
}
function joonista(t) {
  joonistaPind(); if (!J) return; const m = MOB(), r = vaba(); let liigub = 0; for (const q of J) { q.xy = punktiks(q.lo, q.la); q.S ??= [...q.O[kuu - 1]]; q.O[kuu - 1].forEach((v, i) => { if (Math.abs(v - q.S[i]) > .0005) liigub = 1; lahene(q.S, i, v); }); } if (liigub) L.uuesti(); triibud(t, m); KATE = []; hoia(on.n, ...on.xy);
  const R = m ? 52 : 116, R1 = m ? 15 : 36, x = servas(on.xy[0], R + (m ? 48 : 66), R + (m ? 36 : 52)), y = on.xy[1] > H ? on.xy[1] : Math.min(r.y + r.h - R * .6, laes(on.xy[1], on.xy[1], r.y + R + (m ? 40 : 54))), kaetud = q => { const a = Math.abs(q.xy[0] - x), b = Math.abs(q.xy[1] - y); return Math.hypot(a, b) < R + R1 * .4 || a < (m ? 100 : 185) && b < (m ? 16 : 40) || a < (m ? 28 : 56) && q.xy[1] > y && b < R + (m ? 34 : 62); };
  for (const q of J) { if (q === on || kaetud(q)) continue; const [a, b] = q.xy; c.globalAlpha = .3; c.fillStyle = '#0b1140'; c.beginPath(); c.arc(a, b, R1 * 1.05, 0, 7); c.fill(); c.globalAlpha = 1; roos(a, b, R1, q.S, () => 'rgba(169,196,255,.92)'); KATE.push([a - R1 * .6, b - R1 * .6, a + R1 * .6, b + R1 * .6]); }
  hele(x, y, R * 1.5, '#0b1140', .95); c.strokeStyle = 'rgba(223,230,245,.3)'; c.lineWidth = 1; for (const p of [.05, .1, .15]) { c.beginPath(); c.arc(x, y, R * Math.sqrt(p / SUURIM), 0, 7); c.stroke(); }
  roos(x, y, R, on.S, i => [0, 1, 15].includes(mod16(i - suund * 2)) ? '#ff9a5c' : '#c9d8ff'); const Z = R * 1.06; for (const [n, a, b] of [['North', 0, -1], ['East', 1, 0], ['South', 0, 1], ['West', -1, 0]]) silt(n, x + a * (Z + (m ? 8 : 14)), y + b * (Z + 4) + (b > 0 ? m ? 10 : 14 : b ? 0 : 5), { k: m ? 12 : 14, v: '#c3cdea', j: a > 0 ? 'left' : a < 0 ? 'right' : 'center' });
  mahub(x, y + R, R * 2.5, R * 2.2); const w = laius(on.n, m ? 17 : 24, 800) / 2 + 6; silt(on.n, servas(x, w), y - R - (m ? 24 : 32), { k: m ? 17 : 24, p: 800, v: '#ffd0ae' }); if (m) return;
  for (const q of J) { if (q === on || kaetud(q)) continue; const o = { k: W > 1500 ? 16 : 14, p: 600, v: '#dfe7ff', l: 3 }; pisisilt(q.n, q.xy[0], q.xy[1] - 26, o) || pisisilt(q.n, q.xy[0], q.xy[1] + 46, o); } silt(KUUD[kuu - 1], W - 34, H - 34, { k: 40, p: 800, j: 'right', l: 7 });
}
const mod16 = i => (i % 16 + 16) % 16;
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('tuul'); } catch (e) { return viga($('info'), e); }
  A0 = a.algus; A1 = +a.kuni; J = a.read.map(([n, lo, la, K, k]) => ({ n, lo, la, k, O: [...K, K.reduce((s, q) => s.map((v, i) => v + q[i]), Array(25).fill(0))].map(q => { const s = q.slice(0, 17).reduce((x, y) => x + y, 0); return q.map(v => v / s); }) })); on = J.find(j => j.n === 'Kihnu') || J[0];
  const lahim = (x, y) => J.filter(j => j.xy).map(j => [Math.hypot(j.xy[0] - x, j.xy[1] - y), j]).sort((p, q) => p[0] - q[0])[0]; L = lava(joonista, { klops: (x, y) => { const q = lahim(x, y); if (q?.[0] < 60) { on = q[1]; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(lahim(e.clientX, e.clientY)?.[0] < 40)); laePind(L.uuesti);
  riba = ajariba({ min: 1, max: 12, v: kuu, nimi: 'Month', tekst: v => KUUD[v - 1], margid: [[1, 'Jan'], [4, 'Apr'], [7, 'July'], [10, 'Oct']], mangi: 1.1, puhkab: 0, muutus: v => { kuu = v; naita(); } }); naita();
  ajalugu.lisa.j = [() => on?.n, n => { const j = J.find(j => j.n === n); if (j) { on = j; naita(); } }]; $('info').onclick = e => { const b = e.target.closest('[data-j], [data-k]'); if (!b) return; if (b.dataset.j) on = J.find(j => j.n === b.dataset.j); else kuu = kuu === TERVE ? riba.v() : TERVE; riba.peata(); naita(); };
})();
