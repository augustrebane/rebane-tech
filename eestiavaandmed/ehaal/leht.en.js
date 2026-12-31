// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui paljud hääletavad internetis: sada hääletajat valimiskasti ja arvuti vahel ning sada e-hääletajat vanuse järgi. Fail ehaal.json (tooriistad/avaandmed/riik.py): [liik, aasta, e-hääletajaid, hääletajaid, valijaid, [e-hääletajaid vanuserühmas]]
let R, i, vaade = 'osa', L, riba, SAJAST;      // i: valimiste järjekorranumber; SAJAST: vanuserühmad iga valimise kohta sajast
const VALIMINE = { KOV: ['local elections', 'Local elections', 'local'], RK: ['parliamentary (Riigikogu) elections', 'Parliamentary (Riigikogu) elections', 'Parliament'], EP: ['European Parliament elections', 'European Parliament elections', 'European Parliament'] };
const VANUS = ['16–17', '18–24', '25–34', '35–44', '45–54', '55–64', '65–74', '75+'], VARV = ['#8ea3e6', '#7f9bf0', '#7fb6f2', '#ffb27c', '#f7a27c', '#e8909a', '#c98fc4', '#a99be6'], osa = q => q[2] / q[3] * 100, protsent = q => nf(osa(q).toFixed(1), 1) + '%';
const sajast = (j, a, b) => SAJAST[j].slice(a, b).reduce((s, v) => s + v, 0), vanus = j => VANUS[j].replace('–', '–\u2060') + '\u2011', valimised = q => `${VALIMINE[q[0]][2]} ${q[1]}`, kasvav = () => [...R].sort((a, b) => osa(a) - osa(b));
function naita() {
  const q = R[i], [liik, y, e, h, , V] = q, [nimi, kohas] = VALIMINE[liik], nupud = valik('v', [['osa', 'How many'], ['vanus', 'What age']], vaade, 'What the picture shows');
  if (vaade === 'osa') {
    const S = kasvav(), pool = R.filter(q => osa(q) > 50), [liik0, y0] = pool[0] || []; $('pealkiri').textContent = `In ${y}, ${Math.round(osa(q))} in 100 voters voted online`; $('alapealkiri').textContent = `These were ${nimi}. ${nf(e)} people voted online out of ${nf(h)} voters in all.`;
    sisuks(`${nupud}<h2>Online voters as a share of all voters <small>By election</small></h2>${faktid([[`Lowest (${valimised(S[0])})`, protsent(S[0])], [`Highest (${valimised(S.at(-1))})`, protsent(S.at(-1))], [`Latest (${valimised(R.at(-1))})`, protsent(R.at(-1))]])}<p class="mut">${pool.length === 1 ? `The ${y0} ${VALIMINE[liik0][0]} were the only ones where more than half voted online. ` : ''}The share also depends on which election it is.</p>`);
  } else {
    const j = V.indexOf(Math.max(...V)), read = [['Under 35', 0, 3], ['Aged 35–54', 3, 5], ['Aged 55 and over', 5, 8]].map(([n, a, b]) => [n, `${sajast(i, a, b)}${i ? ` (${R[0][1]}: ${sajast(0, a, b)})` : ''}`]);
    $('pealkiri').textContent = `The largest group of online voters was aged ${VANUS[j]}: ${SAJAST[i][j]} in 100`; $('alapealkiri').textContent = `${kohas}, ${y}. ${nf(e)} people voted online, ${nf(V[j])} of them aged ${VANUS[j]}.`;
    sisuks(`${nupud}<h2>How old are online voters? <small>Out of 100 online voters in ${y}</small></h2>${faktid(read)}<p class="mut">The age groups are not of equal size. That is why the picture does not show what share of a group voted online.</p>`);
  }
  L?.nimi(vaade === 'osa' ? `A ballot box with papers and a computer with letters, a hundred voters in all. ${$('pealkiri').textContent}.` : `Stacks of letters by age group, a hundred online voters in all. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonised */
const JUHUS = (() => { const f = juhus(77); return Array.from({ length: 100 }, () => [f(), f(), f()]); })(), pehme = x => x * x * (3 - 2 * x), nait = {}, TAEVAS = ['#0a0e2b', '#1b1f50', '#33306a'];
let KOHT;      // iga hääletaja koht kasti (0) ja arvuti (1) vahel
const laud = y => { const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#4a3f78'); g.addColorStop(1, '#211d4a'); c.fillStyle = g; c.fillRect(0, y, W, H); };
/** Mis vanuses: iga kiri on üks e-hääletaja sajast, virn on vanuserühm. */
function virnad(t) {
  const m = MOB(), r = vaba(), N = SAJAST[i], q = R[i]; taevas(t, TAEVAS); const y0 = r.y + r.h - (m ? 46 : 80), w = r.w / 8, l = Math.min(w * .74, m ? 40 : 84), h = l * .62, samm = Math.min(h * .92, (y0 - r.y - h - (m ? 34 : 70)) / (Math.max(...SAJAST.flat()) - 1)), M = N.indexOf(Math.max(...N)); laud(y0);
  N.forEach((n, j) => {
    const x = r.x + w * (j + .5), z = lahene(nait, 'v' + j, n); if (Math.abs(z - n) > .02) L.uuesti(); if (j === M) hele(x, y0 - z * samm * .5, l * 1.7, '#ffb27c', .16);
    for (let k = 0; k < Math.ceil(z - .01); k++) { c.save(); c.globalAlpha = piir(0, 1, z - k); c.translate(x + (JUHUS[(j * 13 + k) % 100][0] - .5) * l * .09, y0 - h / 2 - 2 - k * samm); c.rotate((JUHUS[(j * 7 + k * 3) % 100][1] - .5) * .07); kast(-l / 2, -h / 2, l, h, 2.5, VARV[j]); c.strokeStyle = 'rgba(20,24,64,.62)'; c.lineWidth = m ? .8 : 1.3; c.stroke(); c.beginPath(); c.moveTo(-l / 2, -h / 2); c.lineTo(0, h * .1); c.lineTo(l / 2, -h / 2); c.stroke(); c.restore(); }
    kiri(n ? String(n) : q[5][j] ? 'under 1' : '–', x, (n ? y0 - h - 2 - (Math.max(z, 1) - 1) * samm : y0) - (m ? 7 : 12), m ? n ? 17 : 11 : n ? 30 : 17, j === M ? '#ffb27c' : '#eef1fb', 800); kiri(VANUS[j], x, y0 + (m ? 17 : 28), m ? 11 : 17, j === M ? '#fff' : '#dfe6f5', j === M ? 800 : 600);
  });
  kiri(`100 online voters by age, ${valimised(q)}`, r.x + r.w / 2, y0 + (m ? 36 : 58), m ? 12 : 17, '#c3cdea', 600);
}
/** Kui paljud: sada hääletajat, sedelid on kastis ja e-hääled arvuti ekraanil. */
function kastJaArvuti(t) {
  const m = MOB(), r = vaba(), p = Math.round(osa(R[i])); taevas(t, TAEVAS); KOHT ??= JUHUS.map((_, j) => j < p ? 1 : 0); KOHT = KOHT.map((v, j) => { const siht = j < p ? 1 : 0, u = rahulik.matches ? siht : v + (siht - v) * (.07 + JUHUS[j][2] * .05); return Math.abs(u - siht) < .002 ? siht : u; });
  const s = Math.min(r.w / (m ? 372 : 760), r.h / (m ? 330 : 560)), cx = r.x + r.w / 2, y0 = r.y + r.h * (m ? .91 : .86), bw = (m ? 142 : 250) * s, bh = (m ? 168 : 290) * s, lw = (m ? 186 : 380) * s, lh = (m ? 128 : 255) * s, bx = cx - (m ? 178 : 345) * s, lx = cx - (m ? 10 : 20) * s, by = y0 - bh, ly = y0 - lh - (m ? 26 : 44) * s, serv = (m ? 14 : 26) * s; laud(y0); hele(lx + lw / 2, ly + lh / 2, lw * .95, '#7fa8ff', .12 + .16 * p / 50);
  // Arvuti
  kast(lx, ly, lw, lh, 12 * s, '#0d1230'); c.strokeStyle = '#aab6e0'; c.lineWidth = 3; c.stroke(); kast(lx + 7 * s, ly + 7 * s, lw - 14 * s, lh - 14 * s, 7 * s, '#1a2f6b'); taida('#c4cdec', () => { c.moveTo(lx - 6 * s, ly + lh + 4 * s); c.lineTo(lx + lw + 6 * s, ly + lh + 4 * s); c.lineTo(lx + lw + serv, y0 - 3); c.lineTo(lx - serv, y0 - 3); }); kast(lx - serv, y0 - 5, lw + serv * 2, 7, 3, '#8f9ccb');
  c.fillStyle = 'rgba(20,28,70,.35)'; for (let k = 0; k < 3; k++) c.fillRect(lx + lw * .08 - k * 3 * s, ly + lh + (m ? 9 : 13) * s + k * (m ? 5 : 9) * s, lw * .84 + k * 6 * s, (m ? 2.5 : 5) * s);
  kast(bx, by, bw, bh, 10 * s, 'rgba(190,212,255,.13)'); const ew = (lw - 24 * s) / 10, eh = (lh - 24 * s) / 10, pw = (m ? 40 : 72) * s, ph = (m ? 25 : 45) * s;
  // Sedelid ja kirjad
  for (let j = 99; j >= 0; j--) {
    const J = JUHUS[j], u = pehme(KOHT[j]), n = 99 - j, x0 = bx + bw * (.17 + .132 * (n % 6)) + (J[0] - .5) * bw * .08, a0 = y0 - ph * .55 - (n / 6 | 0) * bh * .046 - J[1] * bh * .02, x1 = lx + 12 * s + ew * (j % 10 + .5), a1 = ly + 12 * s + eh * ((j / 10 | 0) + .5), w = pw + (ew * .8 - pw) * u, h = ph + (eh * .72 - ph) * u;
    c.save(); if (u < .02) { c.beginPath(); c.rect(bx + 2, by, bw - 4, bh - 2); c.clip(); } c.translate(x0 + (x1 - x0) * u, a0 + (a1 - a0) * u - Math.sin(Math.PI * u) * bh * .75); c.rotate((J[2] - .5) * 1.1 * (1 - u) + (u > .02 && u < .98 ? Math.sin(u * 6) * .6 : 0)); kast(-w / 2, -h / 2, w, h, 2.5 * s, segu('#eef1fb', '#ffb27c', u)); c.lineWidth = Math.max(.8, 1.1 * s);
    if (u < .5) { c.strokeStyle = '#8d98c6'; c.stroke(); c.strokeStyle = '#7b87b9'; c.beginPath(); c.moveTo(-w * .3, -h * .12); c.lineTo(w * .12, -h * .12); c.moveTo(-w * .3, h * .16); c.lineTo(w * .28, h * .16); c.stroke(); } else { c.strokeStyle = '#a04a12'; c.beginPath(); c.moveTo(-w / 2, -h / 2); c.lineTo(0, h * .08); c.lineTo(w / 2, -h / 2); c.stroke(); } c.restore();
  }
  // Kasti klaas ja kaas
  c.beginPath(); c.roundRect(bx, by, bw, bh, 10 * s); c.strokeStyle = 'rgba(223,235,255,.75)'; c.lineWidth = 2.5; c.stroke(); kast(bx - 6 * s, by - 10 * s, bw + 12 * s, 14 * s, 5 * s, '#c4cdec'); kast(bx + bw * .28, by - 6 * s, bw * .44, 5 * s, 3 * s, '#151a3f'); taida('rgba(255,255,255,.1)', () => { c.moveTo(bx + bw * .08, by + 8 * s); c.lineTo(bx + bw * .24, by + 8 * s); c.lineTo(bx + bw * .13, y0 - 6); c.lineTo(bx + bw * .05, y0 - 6); });
  const ty = Math.min(by - (m ? 34 : 52) * s, ly - (m ? 26 : 44) * s), k = (m ? 30 : 60) * s, k2 = (m ? 13 : 20) * s, x1 = bx + bw / 2, x2 = lx + lw / 2, y2 = ty + (m ? 14 : 25) * s; kiri(String(100 - p), x1, ty, k, '#eef1fb', 800); kiri('on paper', x1, y2, k2, '#c3cdea', 600); kiri(String(p), x2, ty, k, '#ffb27c', 800); kiri('online', x2, y2, k2, '#c3cdea', 600);
  kiri(`100 voters, ${valimised(R[i])}`, cx, y0 + (m ? 20 : 44) * Math.max(.8, s), m ? 13 : 17, '#dfe6f5', 600);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('ehaal'); } catch (e) { return viga($('info'), e); }
  R = a.read; i = R.length - 1; SAJAST = R.map(q => sajaks(q[5])); L = lava(t => vaade === 'osa' ? kastJaArvuti(t) : virnad(t)); const margid = [0, R.findIndex(q => q[1] === 2011), R.findIndex(q => q[1] === 2017), i].filter((j, n, M) => j >= 0 && M.indexOf(j) === n);
  riba = ajariba({ min: 0, max: i, v: i, nimi: 'Election', tekst: v => `${R[v][1]}, ${VALIMINE[R[v][0]][0]}`, margid: margid.map(j => [j, `${R[j][1]}`]), mangi: 1, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { vaade = b.dataset.v; naita(); } }; naita();
})();
