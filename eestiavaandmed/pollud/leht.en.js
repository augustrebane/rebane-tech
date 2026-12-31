// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis kasvab põldudel kuni 10 km kaugusel. PRIA põllud 1 km ruutudena, fail pollud.json (tooriistad/avaandmed/pold.py)
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
let A, L, siin, kultuur = null, vaade = 'eesti', kirjuta = () => {}; const RUUDUD = [], RAADIUS = 10, NAIDE = { t: 'Tartu', x: 660000, y: 6473200 };
// [kultuurid, värv]; järjekord on sama mis failis
const RYHM = [['Wheat', '#e8b440'], ['Barley', '#f2dfa0'], ['Oats, rye, triticale', '#c08850'], ['Rapeseed', '#ffe64f'], ['Peas and beans', '#8fd9a0'], ['Grass and hay', '#2e8b72'], ['Potatoes, veg, berries', '#ff8276'], ['Maize and other', '#8795dd']];
// Pealkirjas on teravili koos: [kõige rohkem mida, mille all, kultuurid]
const MIDA = [['cereals', 'Cereals cover', [0, 1, 2]], ['grass and hay', 'Grass and hay cover', [5]], ['rapeseed', 'Rapeseed covers', [3]], ['peas and beans', 'Peas and beans cover', [4]], ['potatoes, vegetables and berries', 'Potatoes, vegetables and berries cover', [6]], ['maize and other crops', 'Maize and other crops cover', [7]]], VILI = ['wheat', 'barley', 'oats, rye and triticale'];
const LINNAD = [['Tallinn', 542400, 6588900], ['Tartu', 660000, 6473200], ['Pärnu', 529700, 6470900], ['Narva', 736400, 6586700], ['Kuressaare', 411400, 6457000], ['Viljandi', 593800, 6470100], ['Võru', 678500, 6415200], ['Rakvere', 634700, 6580200]];
const summa = V => V.reduce((a, b) => a + b, 0), kymme = v => nf(Math.round(v / 10) * 10), vallas = n => n.replace(/ vald$/, ' vallas').replace(/ linn$/, ' linnas');
/** Lahtipakkimine: iga ruudu kohta samm lääne poolt, kaks märki rühmade kohta ja iga rühma hektarid. */
function loePollud() {
  const arv = new Map([...A.mark].map((q, i) => [q, i]));
  for (const [y, t] of A.read) { let x = -1; for (let i = 0; i < t.length;) { x += arv.get(t[i]); const m = arv.get(t[i + 1]) * 16 + arv.get(t[i + 2]), h = Array(8).fill(0); i += 3; for (let b = 0; b < 8; b++) if (m >> b & 1) h[b] = arv.get(t[i++]); RUUDUD.push([x, y, h]); } }
}
/** Suuremad lapid kaardi jaoks: `f` × `f` km, koht on kaardi ühikutes. */
const LAPID = {}, lapid = f => LAPID[f] ??= (() => {
  const M = new Map(); for (const [x, y, h] of RUUDUD) { const a = x / f | 0, b = y / f | 0, k = a * 1000 + b, q = M.get(k) || M.set(k, { a, b, h: Array(8).fill(0) }).get(k); h.forEach((v, i) => { q.h[i] += v; }); }
  return [...M.values()].map(q => { const E = A.x0 + q.a * f * 1000, N = A.y0 - q.b * f * 1000, [x, y] = yhikuks(E + f * 500, N - f * 500); return { ...q, x, y, k: yhikuks(E + f * 1000, N - f * 500)[0] - yhikuks(E, N - f * 500)[0], S: summa(q.h) }; });
})();
const lapp = () => vaade === 'lahi' ? 2 : MOB() ? 8 : 6;
/** Hektarid kuni 10 km kaugusel: serva jäävast ruudust loeb see osa, mis on ringi sees. */
const OSAD = Array.from({ length: 36 }, (_, i) => [(i % 6 + .5) / 6, ((i / 6 | 0) + .5) / 6]);
function ringis(k) {
  const s = Array(8).fill(0), X = (k.x - A.x0) / 1000, Y = (A.y0 - k.y) / 1000;
  for (const [a, b, h] of RUUDUD) { const x = a - X, y = b - Y, d = Math.hypot(x + .5, y + .5); if (d > RAADIUS + .71) continue; const o = d < RAADIUS - .71 ? 1 : OSAD.filter(([p, q]) => (x + p) ** 2 + (y + q) ** 2 < RAADIUS ** 2).length / 36; if (o) h.forEach((v, i) => { s[i] += v * o; }); }
  return s;
}
/** Koha nimi pealkirja jaoks: aadressist jääb linn, alevik või küla. */
const kohanimi = k => k.t.split(', ').pop().replace(/ (linn|alev|alevik)$/, '');
function naita() {
  const k = siin || NAIDE, n = kohanimi(k), s = ringis(k), S = summa(s), J = s.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]), [v, e] = MIDA.map(q => [summa(q[2].map(i => s[i])), q]).sort((a, b) => b[0] - a[0])[0], p = Math.round(v / S * 100), vili = J.find(q => q[1] < 3), onVilja = vili[0] >= 5, ainultHein = e === MIDA[1] && p > 99, E = A.kokku;
  const kus = k.kov && k.kov !== 'Tallinn' && (k.kov.split(' ')[0] !== n.split(' ')[0] || /küla$/.test(n)) ? `${esc(n)} is in ${esc(k.kov)}. ` : '';
  const mille = onVilja && !ainultHein ? `The main cereal is ${VILI[vili[1]]}.` : 'No cereals grow here.';
  $('pealkiri').textContent = S < 10 ? `${n}: hardly any fields` : ainultHein ? `${n}: only grass and hay` : `${n}: ${e[0]} on ${p}% of the farmland`;
  $('alapealkiri').textContent = `${siin ? '' : 'Tartu is shown as an example. '}${kus}${S < 10 ? 'There are fewer than 10 hectares of fields within 10 km.' : `There are about ${kymme(S)} hectares of fields within 10 km. ${mille}`}${siin ? '' : ' Type an address or tap the map to pick your own place.'}`;
  const read = J.filter(q => q[0] >= 1);
  sisuks(`${valik('vaade', [['eesti', 'All of Estonia'], ['lahi', 'Close-up']], vaade, 'Map view')}${read.length ? `<h2>What grows within 10 km? <small>Hectares, approximate</small></h2>${tulbaread(read.map(([h, i]) => [h, `<em style="--c:${RYHM[i][1]}"></em>${RYHM[i][0]}`, h < 5 ? 'under 10' : kymme(h), i]), 'g', kultuur)}<p class="mut">Tap a row to see only those fields on the map.</p>` : ''}<h2>How much farmland is there in all of Estonia? <small>Hectares</small></h2>${faktid([['All fields', A.ha], ['Grass and hay', E[5]], ['All cereals', E[0] + E[1] + E[2]], ['Potatoes, veg, berries', E[6]]].map(([k, v]) => [k, nf(Math.round(v / 100) * 100)]))}<p class="mut">Each patch on the map is ${`${lapp()} × ${lapp()}`} km of land: the larger the patch, the more fields there are, and the colours show what grows there. The map covers fields with a support application in ${A.aasta}, as of ${kp(A.kuni)}. The groups and totals are our calculation.</p>`);
  const a = LEST.ll(k.x - 30000, k.y - 20500), b = LEST.ll(k.x + 30000, k.y + 20500); sihi(vaade === 'lahi' ? [...a, ...b] : undefined); L?.nimi(`Map of Estonia: what grows in the fields. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Üks lapp: triibud on kultuurid, laius on hektarid. */
function joonistaLapp(q, x, y, z) {
  c.save(); c.beginPath(); c.roundRect(x, y, z, z, z * .16); c.clip();
  if (kultuur !== null) { c.fillStyle = RYHM[kultuur][1]; c.fillRect(x, y, z, z); }
  else {
    const pysti = (q.a + q.b) % 2; let p = 0; q.h.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).forEach(([v, i]) => { if (!v) return; const w = v / q.S * z; c.fillStyle = RYHM[i][1]; pysti ? c.fillRect(x + p, y, w + .3, z) : c.fillRect(x, y + p, z, w + .3); p += w; });
    if (z > 12) { c.fillStyle = 'rgba(11,15,45,.14)'; for (let i = 1; i < z / 3.4; i++) pysti ? c.fillRect(x + i * 3.4, y, 1, z) : c.fillRect(x, y + i * 3.4, z, 1); }
  }
  c.restore();
}
function joonista() {
  const g = liigub(); joonistaPind(); if (!A) return; const m = MOB(), f = lapp(), k = siin || NAIDE;
  vahele('pollud', [f, kultuur].join(), () => {
    c.fillStyle = 'rgba(11,15,45,.34)'; c.fillRect(0, 0, W, H); const T = lapid(f), ha = f * f * 100, mx = kultuur === null ? 0 : Math.max(...T.map(q => q.h[kultuur]));
    for (const q of T) { const u = kultuur === null ? Math.sqrt(Math.min(1, q.S / ha / .5)) : Math.sqrt(q.h[kultuur] / mx); if (kultuur === null ? q.S < ha * .012 : u < .09) continue; const x = PIND.x + q.x * PIND.s, y = PIND.y + q.y * PIND.s, a = q.k * PIND.s, z = Math.max(1.4, a * .95 * u); if (x < -a || x > W + a || y < -a || y > H + a) continue; joonistaLapp(q, x - z / 2, y - z / 2, z); }
  });
  const [x, y] = lestis(k.x, k.y), r = lestis(k.x + RAADIUS * 1000, k.y)[0] - x; KATE = [];
  if (vaade === 'lahi') { const t = kohanimi(k), s = m ? 14 : 18; mahub(x, y - 10, laius(t, s, 800), s); silt(t, x, y - 10, { k: s, p: 800, s: '#0b0f2d' }); }
  for (const [n, E, N] of LINNAD.slice(0, m && vaade === 'eesti' ? 5 : 8)) { const [a, b] = lestis(E, N), s = m ? 12 : 14; if (Math.hypot(a - x, b - 10 - y) < r + (m ? 8 : 16) || a < vasakult() + 14 || a > W - 8 || b < 70) continue; if (pisisilt(n, servas(a, laius(n, s) / 2 + 6), b - 8, { k: s, s: '#0b0f2d' })) { c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, 2.6, 0, 7); c.fill(); } }
  for (const [w, v] of [[5, 'rgba(11,15,45,.55)'], [2.4, '#fff']]) { c.lineWidth = w; c.strokeStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } c.fillStyle = '#ff9a5c'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill();
  if (g) L.uuesti();
}
/** `lahemale`: aadressi ja oma asukoha juurde läheme lähemale, kaardile vajutades jääb vaade samaks. */
function vali(k, lahemale = true) { siin = k; if (lahemale) { vaade = 'lahi'; SUUM.mine(1); } ajalukku(kohaAadress(k)); leheKoht(1); naita(); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('pollud'); } catch (e) { return viga($('info'), e); }
  A = a; loePollud(); L = lava(joonista, { elav: false, klops: (x, y) => { const [E, N] = maapunkt(x, y); kaardilt(...LEST.ll(E, N), k => { kirjuta(k.t); vali(k, false); }); } }); L.osutab(true); laePind(L.uuesti); lai.addEventListener('change', naita);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { siin = null; vaade = 'eesti'; SUUM.mine(1); naita(); });
  $('info').onclick = e => { const b = e.target.closest('[data-vaade], [data-g]'); if (!b) return; if (b.dataset.vaade) { vaade = b.dataset.vaade; SUUM.mine(1); } else kultuur = kultuur === +b.dataset.g ? null : +b.dataset.g; naita(); };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; vaade = 'lahi'; } else meenuta(k => { kirjuta(k.t); siin = k; vaade = 'lahi'; onKoht(k); });
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve()); naita();
})();
