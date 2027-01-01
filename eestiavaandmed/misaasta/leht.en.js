// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis aasta: viis vihjet ühe aasta kohta, iga järgmine teeb arvamise lihtsamaks. Vihjed on failist mangud.json
let D, HINNAD, pakk, aasta = 2010, vihjeid = 1; const KROON = 15.6466, TAUST = ['#1a1540', '#3d2f63', '#ff9ac0'];
const VIHJEPILT = {
  laps(s) { mummu(0, 0, s * .8, '#ffe0c4'); mummu(-s * .28, -s * .05, s * .08, '#4a3550'); mummu(s * .28, -s * .05, s * .08, '#4a3550'); c.strokeStyle = '#4a3550'; c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); c.arc(0, s * .12, s * .3, .3, 2.84); c.stroke(); c.strokeStyle = '#b9743e'; c.beginPath(); c.arc(0, -s * .72, s * .18, 2.6, 6.4); c.stroke(); },
  sormus(s) { c.lineWidth = s * .2; c.strokeStyle = '#e0a63a'; for (const x of [-.34, .34]) { c.beginPath(); c.arc(x * s, s * .1, s * .5, 0, 7); c.stroke(); } },
  lumi(s) { c.strokeStyle = '#5b8fd6'; c.lineWidth = s * .13; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * s * .8, -Math.sin(a) * s * .8); c.lineTo(Math.cos(a) * s * .8, Math.sin(a) * s * .8); c.stroke(); } },
  punkt12(s) { taht(0, 0, s * .8, '#f0a43c'); },
  palk(s) { kast(-s * .9, -s * .5, s * 1.8, s * 1.05, s * .12, '#8fd6a8'); mummu(0, s * .02, s * .3, '#3f8f62'); mummu(-s * .62, s * .02, s * .09, '#3f8f62'); mummu(s * .62, s * .02, s * .09, '#3f8f62'); },
  voi(s) { c.save(); c.translate(0, -s * .1); c.scale(s * .9, s * .9); PILT.voi(); c.restore(); },
  film(s) { kast(-s * .85, -s * .35, s * 1.7, s * 1.05, s * .1, '#56629c'); c.save(); c.translate(-s * .85, -s * .4); c.rotate(-.2); kast(0, -s * .3, s * 1.7, s * .3, s * .06, '#2b3468'); for (let i = 0; i < 4; i++) kast(s * (.12 + i * .42), -s * .3, s * .18, s * .3, 0, '#dfe6ff'); c.restore(); },
  laul(s) { ovaal(-s * .28, s * .52, s * .32, s * .24, '#e0a63a'); kast(-s * .06, -s * .75, s * .12, s * 1.25, 0, '#e0a63a'); c.fillStyle = '#e0a63a'; c.beginPath(); c.moveTo(s * .02, -s * .75); c.quadraticCurveTo(s * .7, -s * .5, s * .5, s * .05); c.quadraticCurveTo(s * .45, -s * .3, s * .04, -s * .32); c.fill(); } };
const rahana = (v, a) => a < 2011 ? `${nf(v * KROON, 0)} krooni` : `${Number(v).toLocaleString('en-GB', v < 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 })} eurot`;
/** Viis vihjet raskemast kergemani: [ikoon, mis, vastus]. */
function vihjed([a, lapsi, paare, lumi, euro, laul, film]) {
  const i = a - D.hinnad.algus, arvutatud = D.hinnad.arvutatud.includes(a), V = [['laps', 'Eestis sündis', `${nf(lapsi)} last`], ['sormus', 'Abiellus', `${nf(paare)} paari`]];
  V.push(euro && RIIGILE9[euro] ? ['punkt12', 'Eurovisioonil andis Eesti kõige rohkem punkte', RIIGILE9[euro]] : ['lumi', 'Lumi Tallinnas jõululaupäeval', lumi ? `${nf(lumi)} cm` : 'lund ei olnud']); V.push(['palk', 'Keskmine palk oli', rahana(D.hinnad.palk[i], a)]);
  V.push(film ? ['film', 'Kinodesse jõudis uus Eesti film', `„${film}“`] : laul ? ['laul', 'Üldlaulupeol esines', `${nf(laul)} inimest`] : ['voi', 'Kilo võid maksis', `${arvutatud ? 'about ' : ''}${rahana(HINNAD.voi[i], a)}`]); return V;
}
const RIIGILE9 = { IE: 'Iirimaale', FR: 'to France', SE: 'to Sweden', LV: 'to Latvia', DK: 'to Denmark', RU: 'to Russia', UA: 'to Ukraine', CH: 'to Switzerland', FI: 'to Finland', NO: 'to Norway', DE: 'to Germany', NL: 'to the Netherlands', BG: 'Bulgaariale', LT: 'to Lithuania', IT: 'to Italy', IL: 'Iisraelile', AT: 'Austriale', GB: 'to the United Kingdom', ES: 'to Spain', PL: 'to Poland', HR: 'Horvaatiale', AU: 'Austraaliale', EL: 'Kreekale' };
const loe = v => `${v}. aasta`, kohad9 = r => { const m = MOB(), w = Math.min(r.w - (m ? 4 : 60), m ? 420 : 760), h = Math.min((r.h - (m ? 4 : 50)) / 5, m ? 64 : 112); return Array.from({ length: 5 }, (_, i) => [r.x + (r.w - w) / 2, r.y + (r.h - h * 5) / 2 + h * i, w, h - (m ? 6 : 12)]); }, avada = (x, y) => kohad9(vaba()).some(([a, b, w, h], i) => i === vihjeid && x > a && x < a + w && y > b && y < b + h), ava9 = M => { if (vihjeid < 5) { vihjeid++; M.naita(); } };
function joonista(t, r, M) {
  mangutaust(...TAUST); const m = MOB(), V = vihjed(M.q), n = M.olek === 'v' ? 5 : vihjeid;
  kohad9(r).forEach(([x, y, w, h], i) => {
    const on = i < n; kast(x, y, w, h, m ? 14 : 20, on ? 'rgba(251,248,255,.95)' : 'rgba(223,230,245,.1)'); if (!on) { servaga(x, y, w, h, m ? 14 : 20, i === n ? 'rgba(255,154,92,.8)' : 'rgba(223,230,245,.18)', i === n ? 2 : 1); return silt(i === n ? 'Ava järgmine vihje' : `${i + 1}. vihje`, x + w / 2, y + h / 2 + (m ? 5 : 8), { k: m ? 15 : 22, l: 0, v: i === n ? '#ffd2b0' : TUHM }); }
    const [ikoon, a, b] = V[i], s = h * .33, tx = x + h * 1.2, tw = w - h * 1.2 - 10; c.save(); c.translate(x + h * .62, y + h / 2); VIHJEPILT[ikoon](s); c.restore(); let k = m ? 13 : 19, K = m ? 21 : 33; while (laius(a, k, 600) > tw) k -= .5; while (laius(b, K, 800) > tw) K--; silt(a, tx, y + h / 2 - (m ? 7 : 13), { k, p: 600, v: '#56608a', l: 0, j: 'left' }); silt(b, tx, y + h / 2 + K * .76, { k: K, p: 800, v: '#1d1745', l: 0, j: 'left' });
  });
}
manglaadija(async () => {
  D = await andmed('mangud'); HINNAD = Object.fromEntries(D.hinnad.read); pakk = pakist(D.aastad); const a0 = D.aastad[0][0], a1 = D.aastad.at(-1)[0], kesk = Math.round((a0 + a1) / 2);
  mang({ taust: TAUST, uued: () => pakk(5), uus: () => { aasta = kesk; vihjeid = 1; }, joonista, loe, liugur: v => { aasta = v; }, klops: (x, y, M) => { if (avada(x, y)) ava9(M); }, osutab: avada, vota: (d, M) => { if (d.vihje !== undefined) ava9(M); if (d.vasta !== undefined) M.vasta(Math.abs(aasta - M.q[0]) <= 1, [aasta, vihjeid]); },
    kysi: () => ({ p: 'Mis aasta see oli?', a: `Avatud on ${vihjeid} ${vihjeid === 1 ? 'vihje' : 'vihjet'} viiest. Proovi hakkama saada võimalikult vähestega.`, html: `${mangliugur({ min: a0, max: a1, v: aasta, nimi: 'Year', loe })}<div class="mangnupud"><button type="button" class="nupp" data-vasta>Vasta</button><button type="button" class="nupp vaikne" data-vihje${vihjeid < 5 ? '' : ' disabled'}>Ava uus vihje</button></div><p class="mut">Õige on vastus, mis eksib kuni ühe aasta.</p>` }),
    vastus(M) { const d = Math.abs(aasta - M.q[0]); return { p: `See oli ${M.q[0]}. aasta`, a: d ? `Sina pakkusid: ${aasta}. Eksisid ${d === 1 ? 'ühe aastaga' : `${d} aastaga`}.` : `Arvasid täpselt ära, avatud oli ${vihjeid} ${vihjeid === 1 ? 'vihje' : 'vihjet'}.`, leht: ['toiduhinnad', 'Prices over time'] }; },
    rida: (q, i, M) => [`${q[0]}. aasta`, `${vihjed(q).slice(3).map(([, a, b]) => `${a} ${b}.`).join(' ')} Sina pakkusid: ${M.P[i][0]}.`, null] });
});
