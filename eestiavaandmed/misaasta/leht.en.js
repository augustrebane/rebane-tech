// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis aasta: viis vihjet ühe aasta kohta, iga järgmine teeb arvamise lihtsamaks. Vihjed on failist mangud.json
let D, HINNAD, pakk, aasta = 2010, vihjeid = 1, lahti9 = []; const KROON = 15.6466, TAUST = ['#1a1540', '#3d2f63', '#ff9ac0'];
const VIHJEPILT = {
  laps(s) { mummu(0, 0, s * .8, '#ffe0c4'); mummu(-s * .28, -s * .05, s * .08, '#4a3550'); mummu(s * .28, -s * .05, s * .08, '#4a3550'); c.strokeStyle = '#4a3550'; c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); c.arc(0, s * .12, s * .3, .3, 2.84); c.stroke(); c.strokeStyle = '#b9743e'; c.beginPath(); c.arc(0, -s * .72, s * .18, 2.6, 6.4); c.stroke(); },
  sormus(s) { c.lineWidth = s * .2; c.strokeStyle = '#e0a63a'; for (const x of [-.34, .34]) { c.beginPath(); c.arc(x * s, s * .1, s * .5, 0, 7); c.stroke(); } },
  lumi(s) { c.strokeStyle = '#5b8fd6'; c.lineWidth = s * .13; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * s * .8, -Math.sin(a) * s * .8); c.lineTo(Math.cos(a) * s * .8, Math.sin(a) * s * .8); c.stroke(); } },
  punkt12(s) { taht(0, 0, s * .8, '#f0a43c'); },
  palk(s) { kast(-s * .9, -s * .5, s * 1.8, s * 1.05, s * .12, '#8fd6a8'); mummu(0, s * .02, s * .3, '#3f8f62'); mummu(-s * .62, s * .02, s * .09, '#3f8f62'); mummu(s * .62, s * .02, s * .09, '#3f8f62'); },
  voi(s) { c.save(); c.translate(0, -s * .1); c.scale(s * .9, s * .9); PILT.voi(); c.restore(); },
  film(s) { kast(-s * .85, -s * .35, s * 1.7, s * 1.05, s * .1, '#56629c'); c.save(); c.translate(-s * .85, -s * .4); c.rotate(-.2); kast(0, -s * .3, s * 1.7, s * .3, s * .06, '#2b3468'); for (let i = 0; i < 4; i++) kast(s * (.12 + i * .42), -s * .3, s * .18, s * .3, 0, '#dfe6ff'); c.restore(); },
  laul(s) { ovaal(-s * .28, s * .52, s * .32, s * .24, '#e0a63a'); kast(-s * .06, -s * .75, s * .12, s * 1.25, 0, '#e0a63a'); c.fillStyle = '#e0a63a'; c.beginPath(); c.moveTo(s * .02, -s * .75); c.quadraticCurveTo(s * .7, -s * .5, s * .5, s * .05); c.quadraticCurveTo(s * .45, -s * .3, s * .04, -s * .32); c.fill(); } };
const rahana = (v, a) => a < 2011 ? `${nf(v * KROON, 0)} kroons` : `€${Number(v).toLocaleString('en-GB', v < 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })}`;
/** Viis vihjet raskemast kergemani: [ikoon, mis, vastus]. */
function vihjed([a, lapsi, paare, lumi, euro, laul, film]) {
  const i = a - D.hinnad.algus, arvutatud = D.hinnad.arvutatud.includes(a), V = [['laps', 'Born in Estonia', `${nf(lapsi)} babies`], ['sormus', 'Got married', `${nf(paare)} couples`]];
  V.push(euro && RIIGILE9[euro] ? ['punkt12', 'Estonia’s top Eurovision points went to', RIIGILE9[euro]] : ['lumi', 'Snow in Tallinn on Christmas Eve', lumi ? `${nf(lumi)} cm` : 'no snow']); V.push(['palk', 'The average wage was', rahana(D.hinnad.palk[i], a)]);
  V.push(film ? ['film', 'New Estonian film in cinemas', `“${film}”`] : laul ? ['laul', 'Performers at the Song Festival', `${nf(laul)} people`] : ['voi', 'A kilo of butter cost', `${arvutatud ? 'about ' : ''}${rahana(HINNAD.voi[i], a)}`]); return V;
}
const RIIGILE9 = { IE: 'Ireland', FR: 'France', SE: 'Sweden', LV: 'Latvia', DK: 'Denmark', RU: 'Russia', UA: 'Ukraine', CH: 'Switzerland', FI: 'Finland', NO: 'Norway', DE: 'Germany', NL: 'the Netherlands', BG: 'Bulgaria', LT: 'Lithuania', IT: 'Italy', IL: 'Israel', AT: 'Austria', GB: 'the United Kingdom', ES: 'Spain', PL: 'Poland', HR: 'Croatia', AU: 'Australia', EL: 'Greece' };
const loe = v => String(v), kohad9 = r => { const m = MOB(), w = Math.min(r.w - (m ? 4 : 60), m ? 420 : 760), h = Math.min((r.h - (m ? 4 : 50)) / 5, m ? 64 : 112); return Array.from({ length: 5 }, (_, i) => [r.x + (r.w - w) / 2, r.y + (r.h - h * 5) / 2 + h * i, w, h - (m ? 6 : 12)]); }, avada = (x, y) => kohad9(vaba()).some(([a, b, w, h], i) => i === vihjeid && x > a && x < a + w && y > b && y < b + h), vihjelause = M => `Clues open: ${vihjeid} of 5. ${M.ajaga && vihjeid < 5 ? 'A new one opens every 12 seconds. ' : ''}The fewer clues, the more points.`;
/** Uus vihje. Paneeli me siin uuesti ei joonista, muidu kaoks liugur näpu alt. */
const ava9 = M => { if (vihjeid > 4) return; lahti9[vihjeid++] = performance.now(); if (!M.nr) $('alapealkiri').textContent = vihjelause(M); const b = $('info').querySelector('[data-vihje]'); if (b) b.disabled = vihjeid > 4; M.uuesti(); };
const otsusta = M => { const d = Math.abs(aasta - M.q[0]); M.vasta(d <= 1, [aasta, vihjeid], (1 - d / 12) * (1 - .1 * (vihjeid - 1))); };
function joonista(t, r, M) {
  mangutaust(...TAUST); const m = MOB(), V = vihjed(M.q), n = { v: 5, a: -1 }[M.olek] ?? vihjeid;
  kohad9(r).forEach(([x, y, w, h], i) => {
    const on = i < n, t0 = lahti9[i] ?? 0, e = rahulik.matches ? 1 : M.olek === 'v' && i >= vihjeid ? M.hoog(360, (i - vihjeid) * 110) : piir(0, 1, (performance.now() - t0) / 380), kk = Math.cos((1 - e) * Math.PI / 2); if (e < 1) M.uuesti(); c.save(); if (on) { c.translate(0, y + h / 2); c.scale(1, Math.max(.02, kk)); c.translate(0, -y - h / 2); } const kv = vastusekaart(x, y, w, h, on ? '' : i === n ? 'jargmine' : 'tyhi'); if (!on) { silt(i === n ? 'Open the next clue' : `Clue ${i + 1}`, x + w / 2, y + h / 2 + (m ? 5 : 8), { k: m ? 15 : 22, l: 0, v: kv }); return c.restore(); }
    const [ikoon, a, b] = V[i], s = h * .24, tx = x + h * 1.2, tw = w - h * 1.2 - 10; mummu(x + h * .62, y + h / 2, h * .38, '#dfe6ff'); c.save(); c.translate(x + h * .62, y + h / 2); VIHJEPILT[ikoon](s); c.restore(); let k = m ? 13 : 19, K = m ? 21 : 33; if (h < 47) { K = Math.min(17, h * .6); k = Math.min(12, h * .46); while (laius(a, k, 600) + laius(b, K, 800) > tw - 8 && k > 9) { k -= .5; K -= .5; } silt(a, tx, y + h / 2 + k * .36, { k, p: 600, v: '#c3cdea', l: 0, j: 'left' }); silt(b, x + w - 10, y + h / 2 + K * .36, { k: K, p: 800, v: '#fff', l: 0, j: 'right' }); return c.restore(); } while (laius(a, k, 600) > tw) k -= .5; while (laius(b, K, 800) > tw) K--; silt(a, tx, y + h / 2 - (m ? 7 : 13), { k, p: 600, v: '#c3cdea', l: 0, j: 'left' }); silt(b, tx, y + h / 2 + K * .76, { k: K, p: 800, v: '#fff', l: 0, j: 'left' }); c.restore();
  });
}
manglaadija(async () => {
  D = await andmed('mangud'); HINNAD = Object.fromEntries(D.hinnad.read); pakk = pakist(D.aastad); const a0 = D.aastad[0][0], a1 = D.aastad.at(-1)[0], kesk = Math.round((a0 + a1) / 2);
  mang({ taust: TAUST, uued: () => pakk(5), uus: () => { aasta = kesk; vihjeid = 1; lahti9 = [performance.now()]; }, joonista,
    aeg: 60, tunnus: q => `a${q[0]}`, ajaots: otsusta, tiks: M => { if (M.ajaga && M.kulunud > vihjeid * 12000) ava9(M); }, demo: () => {}, loe, liugur: v => { aasta = v; }, klops: (x, y, M) => { if (avada(x, y)) ava9(M); }, osutab: avada, vota: (d, M) => { if (d.vihje !== undefined) ava9(M); if (d.vasta !== undefined) otsusta(M); },
    kysi: M => ({ juhis: true, p: 'Which year was it?', a: vihjelause(M), html: `${mangliugur({ min: a0, max: a1, v: aasta, nimi: 'Year', loe })}<div class="mangnupud"><button type="button" class="nupp vaikne" data-vihje${vihjeid < 5 ? '' : ' disabled'}>Open a clue</button></div><p class="mut">An answer counts as right if it is off by one year or less.</p>` }),
    vastus(M) { const d = Math.abs(aasta - M.q[0]); return { p: `It was ${M.q[0]}`, a: d ? `You guessed ${aasta}. Off by ${d === 1 ? 'one year' : `${d} years`}.` : `Exactly right, with ${vihjeid} ${vihjeid === 1 ? 'clue' : 'clues'} open.`, leht: ['toiduhinnad', 'Prices over time'] }; },
    rida: (q, i, M) => [`${q[0]}`, `${vihjed(q).slice(3).map(([, a, b]) => `${a}: ${b}.`).join(' ')} You guessed ${M.P[i][0]}.`, null] });
});
