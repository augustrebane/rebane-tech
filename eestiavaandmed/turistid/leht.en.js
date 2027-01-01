// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eestis ööbinud välismaalased sadamas laeva ees: üks reisija on 5000 inimest. Andmed failist turistid.json (tooriistad/avaandmed/maailm.py)
let R, TAIS, y, k = 6, riik = 'FI', KOHAD = [], L, riba;      // R: Map aasta → {riik: 12 kuud, '*': kõik välismaalased}, tulemata kuu on null; k: kuu 0–11
const YKS = 5000, KUUS = ['In January', 'In February', 'In March', 'In April', 'In May', 'In June', 'In July', 'In August', 'In September', 'In October', 'In November', 'In December'], KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const viimane = y => R.get(y)['*'].findLastIndex(v => v != null), nimi = g => g === 'muu' ? 'Other countries' : RIIGID[g], vaike = t => t;
/** Kuu read: [riik, inimesi], lõpus „muu“. */
const kuu = () => { const D = R.get(y), o = Object.keys(D).filter(g => g !== '*').map(g => [g, D[g][k]]); o.sort((a, b) => JRK.indexOf(a[0]) - JRK.indexOf(b[0])); return [...o, ['muu', D['*'][k] - o.reduce((s, q) => s + q[1], 0)]]; };
const JRK = ['FI', 'LV', 'DE', 'LT', 'GB', 'US', 'SE', 'PL', 'RU'];

function naita() {
  const o = kuu(), D = R.get(y)['*'], n = o.find(q => q[0] === riik)[1], z = viimane(y), aasta = D.reduce((a, b) => a + (b || 0), 0);
  $('pealkiri').textContent = `${KUUS[k]} ${y}, ${nf(n)} visitors ${riik === 'muu' ? 'from other countries' : RIIGIST[riik]} stayed overnight in Estonia`;
  $('alapealkiri').textContent = `In all, ${nf(D[k])} foreign visitors stayed in hotels and other accommodation that month. One traveller in the picture is ${nf(YKS)} people.`;
  sisuks(`${valik('y', [...new Set([R.size + 2004, TAIS, 2019, 2005])].map(a => [a, a]), y, 'Year')}<h2>Where did the visitors come from? <small>Number of people in ${KUUD[k]} ${y}</small></h2>${tulbaread([...o].sort((a, b) => (a[0] === 'muu') - (b[0] === 'muu') || b[1] - a[1]).map(([g, v]) => [v, nimi(g), nf(v), g]), 'g', riik)}${faktid([[z < 11 ? `January to ${KUUD[z]} ${y}` : `Total for ${y}`, nf(aasta)]])}`);
  L.nimi(`Travellers at the harbour in front of a ship. ${$('pealkiri').textContent}; ${nf(D[k])} foreign visitors in all.`); L.uuesti();
}
function liugur() {
  const e = $('ajad'), z = viimane(y); k = Math.min(k, z); riba?.peata(); e.replaceWith(e.cloneNode(false));
  riba = ajariba({ min: 0, max: z, v: k, nimi: 'Month', tekst: v => `${KUUD[v]} ${y}`, silt: v => vaike(KUUD[v]), margid: z ? [[0, 'January'], [z, vaike(KUUD[z])]] : [], mangi: 1.25, muutus: v => { k = v; naita(); } });
}

/* Joonis */
/** Reisija kohvriga: (x, y) on jalatallad, h pikkus. */
function reisija(x, y, h, v, i) {
  const w = h * .2; c.fillStyle = 'rgba(5,8,30,.35)'; c.beginPath(); c.ellipse(x, y, h * .24, h * .05, 0, 0, 7); c.fill(); c.strokeStyle = '#1a2150'; c.lineCap = 'round'; c.lineWidth = h * .1; c.beginPath(); c.moveTo(x - w * .42, y - h * .36); c.lineTo(x - w * .5, y - h * .04); c.moveTo(x + w * .42, y - h * .36); c.lineTo(x + w * .5, y - h * .04); c.stroke();
  kast(x - w, y - h * .76, w * 2, h * .46, [w * .8, w * .8, w * .35, w * .35], v); ketas(x, y - h * .88, h * .125, ['#f3cfae', '#e8b98f', '#f7dcc2', '#c98f64'][i % 4]); c.fillStyle = ['#3b2a25', '#8a5a32', '#d9b064', '#2a2433', '#a8a3ad'][i * 7 % 5]; c.beginPath(); c.arc(x, y - h * .9, h * .132, Math.PI * .98, Math.PI * 2.02); c.fill();
  const u = x + (i % 2 ? 1 : -1) * w * 1.45; kast(u - h * .1, y - h * .3, h * .2, h * .27, h * .04, ['#8d99d6', '#c4cdf5', '#6d78b8'][i % 3]); c.strokeStyle = '#dfe6ff'; c.lineWidth = Math.max(.8, h * .025); c.beginPath(); c.moveTo(u - h * .05, y - h * .3); c.lineTo(u - h * .05, y - h * .42); c.lineTo(u + h * .05, y - h * .42); c.lineTo(u + h * .05, y - h * .3); c.stroke();
}
/** Reisilaev: x on keskkoht, y veepiir, w pikkus. */
function laev(x, y, w) {
  const h = w * .2, X = q => x + q * w, Y = q => y - q * h; c.fillStyle = '#f3f6ff'; c.beginPath(); for (const [a, b] of [[-.5, .62], [.47, .62], [.5, .72], [.43, 0], [-.47, 0]]) c.lineTo(X(a), Y(b)); c.closePath(); c.fill(); c.fillStyle = '#e0621c'; c.fillRect(X(-.485), Y(.3), w * .945, h * .09);
  c.fillStyle = '#dbe3fa'; for (const [a, b, n, m] of [[-.46, .36, .62, .88], [-.42, .31, .88, 1.12], [-.36, .25, 1.12, 1.34]]) c.fillRect(X(a), Y(m), (b - a) * w, (m - n) * h); kast(X(-.2), Y(1.78), w * .1, h * .44, 2, '#2f3f8f'); c.fillStyle = '#ff9a5c'; c.fillRect(X(-.2), Y(1.66), w * .1, h * .1);
  c.fillStyle = '#ffd98a'; for (const [a, b, n] of [[-.44, .33, .75], [-.4, .28, 1], [-.34, .22, 1.23], [-.45, .38, .48]]) for (let i = a; i < b; i += .024) c.fillRect(X(i), Y(n) - h * .05, w * .012, h * .08);
}
function joonista(t) {
  const m = MOB(), r = vaba(); if (!R) return taevas(t, ['#0a1030', '#17225c', '#2c3f86']);
  const suvi = lahene(naita, 's', (1 - Math.cos((k + .5) / 6 * Math.PI)) / 2, .12), madal = r.h < 265, meri = r.y + r.h * (madal ? .24 : m ? .36 : .4), kai = r.y + r.h * (madal ? .34 : m ? .5 : .54), cx = r.x + r.w / 2;
  taevas(t, [segu('#0a1030', '#2a3a86', suvi), segu('#17225c', '#7a6cb4', suvi), segu('#2c3f86', '#ffb58a', suvi * .9)]); if (suvi > .35) hele(r.x + r.w * .84, meri - 4, m ? 80 : 150, '#ffd9a0', suvi * .75); ketas(r.x + r.w * .84, meri - (m ? 34 : 70) * suvi + (m ? 18 : 36) * (1 - suvi) + 6, m ? 13 : 22, `rgba(255,226,170,${suvi * .9})`);
  const g = c.createLinearGradient(0, meri, 0, kai); g.addColorStop(0, segu('#23357c', '#6f7fc4', suvi)); g.addColorStop(1, '#152058'); c.fillStyle = g; c.fillRect(0, meri, W, kai - meri + 4);
  c.strokeStyle = 'rgba(223,230,255,.25)'; c.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const x = (i * 197.3 + t * .006 * (1 + i % 3)) % (W + 60) - 30, y = meri + 6 + (i * 37 % 100) / 100 * (kai - meri - 8); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 10 + i % 5 * 5, y); c.stroke(); }
  laev(cx - (m ? 0 : r.w * .05), kai - (m ? 5 : 10) + Math.sin(t / 1400) * 1.5, Math.min(r.w * (madal ? .55 : .86), m ? 340 : 640)); c.fillStyle = segu('#4a5590', '#77709f', suvi); c.fillRect(0, kai, W, m ? 6 : 9); const f = c.createLinearGradient(0, kai, 0, H); f.addColorStop(0, '#2a3373'); f.addColorStop(1, '#1a2152'); c.fillStyle = f; c.fillRect(0, kai + (m ? 6 : 9), W, H - kai);
  // Reisijad: igal riigil on järjestikused veerud; ümardame nii, et kokku tuleb õige arv kujusid
  const N = Math.round(R.get(y)['*'][k] / YKS), o = kuu().map(([g, v]) => ({ g, v, n: Math.floor(v / YKS) })), puudu = N - o.reduce((s, q) => s + q.n, 0); [...o].sort((a, b) => b.v / YKS % 1 - a.v / YKS % 1).slice(0, Math.max(0, puudu)).forEach(q => q.n++);
  const ridu = madal ? 3 : 4, sx = Math.min((r.w - (m ? 6 : 30)) / Math.ceil(66 / ridu), m ? 25 : 44), y1 = kai + (madal ? 56 : m ? 60 : 84), y2 = (m ? r.y + r.h : Math.min(r.y + r.h, y1 + 280)) - (m ? 16 : 26), sy = (y2 - y1) / (ridu - 1), h = Math.min(sx * 2.05, sy * 1.75, m ? 50 : 92), bx = cx - (Math.ceil(N / ridu) - 1) * sx / 2, J = []; let i = 0;
  for (const q of o) { q.a = i; for (let j = 0; j < q.n; j++, i++) J.push([i % ridu, Math.floor(i / ridu), q.g, i]); q.b = i - 1; }
  KOHAD = []; J.sort((a, b) => a[0] - b[0]); for (const [rida, veerg, g, j] of J) { const x = bx + veerg * sx + (rida % 2 ? .22 : -.22) * sx + (j * 13 % 5 - 2) * sx * .035, y = y1 + rida * sy + (j * 7 % 5 - 2) * .6; KOHAD.push([x, y - h / 2, g]); reisija(x, y - Math.abs(Math.sin(t / 420 + j * 1.7)) * h * .018, h, g === riik ? '#ff8a47' : JRK.indexOf(g) % 2 ? '#5f6fc6' : '#8794dc', j); }
  const X = q => bx + ((q.a + q.b) / 2 / ridu - .4) * sx, P = [], kk = m ? 14 : 19, v = o.find(q => q.g === riik), T = `${nimi(riik)} ${nf(v.v)}`, w = laius(T, kk, 800) / 2 + 8, x = v.n ? piir(r.x + w, r.x + r.w - w, X(v)) : cx, yy = y1 - h - (m ? 5 : 8); kast(x - w, yy - kk * 1.02, w * 2, kk * 1.42, kk * .5, 'rgba(224,98,28,.95)'); kiri(T, x, yy, kk, '#fff', 800);
  for (const q of [...o].sort((a, b) => (a.g === 'muu') - (b.g === 'muu') || b.n - a.n)) if (q.g !== riik && q.n) { const s = m ? 12 : 14, w = laius(nimi(q.g), s, 650) / 2, x = piir(r.x + w, r.x + r.w - w, X(q)), b = [x - w, y2 + 4, x + w, y2 + s + 6]; if (vabaKoht(P, b, m ? 5 : 9)) { P.push(b); kiri(nimi(q.g), x, y2 + s + (m ? 3 : 7), s, '#dfe6ff', 650); } }
  if (suvi < .3) for (let i = 0; i < (m ? 90 : 110); i++) ketas((i * 131.7 + Math.sin((t + i * 900) / 1800) * 14) % W, (i * 89.3 + t * .03 * (1 + i % 3 * .4)) % H, 1 + i % 3 * .6, 'rgba(243,246,255,.7)');
  silt(`${KUUD[k]} ${y}`, madal ? r.x + r.w - 52 : cx, r.y + (m ? 17 : 30), { k: madal ? 14 : m ? 17 : 26, p: 800, s: 'rgba(20,26,69,.8)' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('turistid'); } catch (e) { return viga($('info'), e); }
  R = new Map(a.read); const A = [...R.keys()]; TAIS = A.findLast(q => viimane(q) === 11); y = TAIS; const vali = g => { riik = g; naita(); };
  L = lava(joonista, { klops: (x, y) => { const q = KOHAD.map(p => [Math.hypot(p[0] - x, p[1] - y), p[2]]).sort((a, b) => a[0] - b[0])[0]; if (q?.[0] < 28) vali(q[1]); } }); liugur(); naita();
  ajalugu.lisa.g = [() => riik, g => vali(g)]; $('info').onclick = e => { const b = e.target.closest('[data-y], [data-g]'); if (!b) return; if (b.dataset.g) return vali(b.dataset.g); y = +b.dataset.y; liugur(); naita(); };
})();
